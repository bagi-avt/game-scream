import { randomBytes } from "node:crypto";
import type { Server } from "node:http";

import { WebSocket, WebSocketServer } from "ws";

import type {
  ClientMessage,
  RoomMessage,
  RoomState,
  RoomsMessage,
  ServerMessage,
} from "../src/shared/protocol.ts";
import { type Runner, step } from "./step.ts";

const MIN_PLAYERS = 1;
const MAX_PLAYERS = 50;
const TICK_MS = 100;
const COUNTDOWN_MS = 3000;
const RACE_MS = 90_000;
const AFTER_WINNER_MS = 15_000;
const SILENT_AFTER_MS = 500;
const RECONNECT_MS = 5000;
const PING_MS = 15_000;

interface Player extends Runner {
  n: number;
  nick: string;
  token: string;
  room: Room;
  ws: Socket | null;
  mic: boolean;
  heard: number;
  place: number;
  removal?: NodeJS.Timeout;
}

interface Room {
  id: string;
  title: string;
  state: RoomState;
  until: number;
  placed: number;
  players: Set<Player>;
}

interface Identity {
  nick: string;
  token: string;
}

type Incoming = Record<string, unknown>;

class Socket extends WebSocket {
  player: Player | null = null;
  alive = true;
}

const round = (value: number) => Math.round(value * 1000) / 1000;

const hostOf = (room: Room) => [...room.players][0];

const send = (ws: Socket | null, msg: ServerMessage | string) => {
  if (ws?.readyState === WebSocket.OPEN)
    ws.send(typeof msg === "string" ? msg : JSON.stringify(msg));
};

const identify = (msg: Incoming): Identity | null => {
  const nick =
    typeof msg.nick === "string"
      ? msg.nick.replace(/\s+/g, " ").trim().slice(0, 16)
      : "";
  const token = typeof msg.token === "string" ? msg.token.slice(0, 64) : "";
  return nick && token ? { nick, token } : null;
};

const uniqueNick = (room: Room, nick: string) => {
  const taken = new Set([...room.players].map((p) => p.nick));
  let result = nick;
  for (let i = 2; taken.has(result); i++) result = `${nick} ${i}`;
  return result;
};

export function attachGame(server: Server, speed = 1): void {
  const wss = new WebSocketServer<typeof Socket>({
    noServer: true,
    maxPayload: 1024,
    WebSocket: Socket,
  });
  const rooms = new Map<string, Room>();
  let nextNumber = 1;

  const roomList = (): RoomsMessage => ({
    t: "rooms",
    max: MAX_PLAYERS,
    rooms: [...rooms.values()].map(({ id, title, state, players }) => ({
      id,
      title,
      state,
      count: players.size,
    })),
  });

  const pushRooms = () => {
    const msg = JSON.stringify(roomList());
    for (const ws of wss.clients) if (!ws.player) send(ws, msg);
  };

  const pushRoom = (room: Room) => {
    const msg: Omit<RoomMessage, "me"> = {
      t: "room",
      id: room.id,
      state: room.state,
      host: hostOf(room)?.n ?? 0,
      left: Math.max(0, room.until - performance.now()),
      min: MIN_PLAYERS,
      players: [...room.players].map(({ n, nick, mic, pos, place }) => ({
        n,
        nick,
        mic,
        pos: round(Math.min(1, pos)),
        place,
      })),
    };
    for (const p of room.players) send(p.ws, { ...msg, me: p.n });
  };

  const setState = (room: Room, state: RoomState, ms = 0) => {
    room.state = state;
    room.until = performance.now() + ms / speed;
    pushRoom(room);
    pushRooms();
  };

  const removePlayer = (player: Player) => {
    const { room } = player;
    clearTimeout(player.removal);
    room.players.delete(player);
    if (player.ws) player.ws.player = null;
    if (room.players.size) pushRoom(room);
    else rooms.delete(room.id);
    pushRooms();
  };

  const enter = (ws: Socket, room: Room, { nick, token }: Identity) => {
    let player = [...room.players].find((p) => p.token === token);
    if (player) {
      clearTimeout(player.removal);
      if (player.ws) {
        player.ws.player = null;
        send(player.ws, { t: "error", text: "Игра открыта в другой вкладке" });
      }
      player.ws = ws;
    } else if (room.players.size >= MAX_PLAYERS) {
      return send(ws, {
        t: "error",
        text: `В этой сессии уже ${MAX_PLAYERS} игроков`,
      });
    } else {
      player = {
        n: nextNumber++,
        nick: uniqueNick(room, nick),
        token,
        room,
        ws,
        mic: false,
        level: 0,
        heard: 0,
        streak: 0,
        pos: 0,
        place: 0,
      };
      room.players.add(player);
    }
    ws.player = player;
    pushRoom(room);
    pushRooms();
  };

  const tick = (room: Room, now: number, dt: number) => {
    if (room.state === "countdown" && now >= room.until)
      setState(room, "racing", RACE_MS);
    if (room.state !== "racing") return;

    const running = [...room.players].filter((p) => !p.place);
    for (const p of running) {
      if (now - p.heard > SILENT_AFTER_MS) p.level = 0;
      step(p, dt);
    }
    running.sort((a, b) => b.pos - a.pos);
    const finished = running.filter((p) => p.pos >= 1);
    const over = now >= room.until || room.players.size < MIN_PLAYERS;
    for (const p of over ? running : finished) p.place = ++room.placed;

    const msg = JSON.stringify({
      t: "tick",
      p: [...room.players].map((p) => [
        p.n,
        round(Math.min(1, p.pos)),
        p.place ? 0 : round(p.level),
      ]),
    } satisfies ServerMessage);
    for (const p of room.players) send(p.ws, msg);

    if (over || finished.length === running.length) setState(room, "finished");
    else if (finished.length) {
      room.until = Math.min(room.until, now + AFTER_WINNER_MS / speed);
      pushRoom(room);
    }
  };

  const handlers: Record<
    ClientMessage["t"],
    (ws: Socket, msg: Incoming) => void
  > = {
    lobby(ws) {
      if (ws.player) removePlayer(ws.player);
      send(ws, roomList());
    },
    create(ws, msg) {
      const who = identify(msg);
      if (!who) return;
      if (ws.player) removePlayer(ws.player);
      let id: string;
      do id = randomBytes(3).toString("hex");
      while (rooms.has(id));
      const room: Room = {
        id,
        title: who.nick,
        state: "waiting",
        until: 0,
        placed: 0,
        players: new Set(),
      };
      rooms.set(id, room);
      enter(ws, room, who);
    },
    join(ws, msg) {
      const who = identify(msg);
      if (!who) return;
      const room = rooms.get(String(msg.id));
      if (ws.player && ws.player.room !== room) removePlayer(ws.player);
      if (!room)
        return send(ws, { t: "error", text: "Эта сессия уже закрыта" });
      if (!ws.player) enter(ws, room, who);
    },
    start({ player }) {
      const room = player?.room;
      if (!room || hostOf(room) !== player || room.players.size < MIN_PLAYERS)
        return;
      if (room.state !== "waiting" && room.state !== "finished") return;
      for (const p of room.players)
        Object.assign(p, { level: 0, streak: 0, pos: 0, place: 0 });
      room.placed = 0;
      setState(room, "countdown", COUNTDOWN_MS);
    },
    mic({ player }, { on }) {
      if (!player || player.mic === !!on) return;
      player.mic = !!on;
      pushRoom(player.room);
    },
    level({ player }, { v }) {
      if (!player || typeof v !== "number" || !Number.isFinite(v)) return;
      player.level = Math.min(1, Math.max(0, v));
      player.heard = performance.now();
    },
  };

  const isKnown = (t: unknown): t is ClientMessage["t"] =>
    typeof t === "string" && Object.hasOwn(handlers, t);

  wss.on("connection", (ws) => {
    ws.on("pong", () => {
      ws.alive = true;
    });
    ws.on("error", () => ws.terminate());
    ws.on("message", (data) => {
      let msg: Incoming | null;
      try {
        msg = JSON.parse(String(data));
      } catch {
        return;
      }
      if (msg && isKnown(msg.t)) handlers[msg.t](ws, msg);
    });
    ws.on("close", () => {
      const { player } = ws;
      if (!player) return;
      player.ws = null;
      player.removal = setTimeout(removePlayer, RECONNECT_MS, player).unref();
    });
  });

  server.on("upgrade", (req, socket, head) => {
    if (req.url === "/ws")
      wss.handleUpgrade(req, socket, head, (ws) =>
        wss.emit("connection", ws, req),
      );
  });

  let last = performance.now();
  const ticking = setInterval(() => {
    const now = performance.now();
    const dt = Math.min(0.5, (now - last) / 1000) * speed;
    last = now;
    for (const room of rooms.values()) tick(room, now, dt);
  }, TICK_MS);

  const pinging = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.alive) ws.terminate();
      ws.alive = false;
      ws.ping();
    }
  }, PING_MS);

  server.on("close", () => {
    clearInterval(ticking);
    clearInterval(pinging);
  });
}
