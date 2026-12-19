import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after } from 'node:test';

import { attachGame } from '../server/game.ts';
import type { RoomMessage, RoomsMessage, ServerMessage } from '../src/shared/protocol.ts';

const server = createServer();
attachGame(server, 5);
await once(server.listen(0), 'listening');
const { port } = server.address() as AddressInfo;
const sockets: WebSocket[] = [];

after(() => {
  for (const ws of sockets) ws.close();
  server.close();
});

export const isRoom = (msg: ServerMessage): msg is RoomMessage => msg.t === 'room';
export const isRooms = (msg: ServerMessage): msg is RoomsMessage => msg.t === 'rooms';

export async function client(nick: string) {
  const ws = new WebSocket(`ws://localhost:${port}/ws`);
  const log: ServerMessage[] = [];
  const waiting = new Set<() => void>();
  sockets.push(ws);
  ws.onmessage = ({ data }) => {
    log.push(JSON.parse(data));
    for (const check of waiting) check();
  };
  await once(ws, 'open');

  return {
    raw: (data: string) => ws.send(data),
    close: () => ws.close(),
    send: (msg: object) => ws.send(JSON.stringify({ nick, token: nick, ...msg })),
    until: <T extends ServerMessage>(is: (msg: ServerMessage) => msg is T, test: (msg: T) => unknown = () => true) =>
      new Promise<T>((resolve) => {
        const check = () => {
          const found = log.filter(is).findLast(test);
          if (!found) return;
          waiting.delete(check);
          resolve(found);
        };
        waiting.add(check);
        check();
      }),
  };
}
