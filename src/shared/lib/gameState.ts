import type { RoomMessage, RoomsMessage, ServerMessage } from '@/shared/protocol';

export const CELLS = 100;

export interface Run {
  pos: number;
  level: number;
  marks: number[];
}

export interface GameState {
  connection: 'connecting' | 'online' | 'lost';
  lobby: RoomsMessage | null;
  room: RoomMessage | null;
  deadline: number;
  runs: Record<number, Run>;
  notice: { text: string } | null;
}

export type GameAction =
  | { t: 'online' }
  | { t: 'lost' }
  | { t: 'notice'; text: string }
  | { t: 'dismiss' }
  | { t: 'received'; msg: ServerMessage; at: number };

export const initialState: GameState = {
  connection: 'connecting',
  lobby: null,
  room: null,
  deadline: 0,
  runs: {},
  notice: null,
};

const moveRun = (run: Run | undefined, pos: number, level: number): Run => {
  const marks = run?.marks ?? [];
  const missing = Math.floor(pos * CELLS) - marks.length;
  const height = level ? 0.05 + 0.9 * level : (marks.at(-1) ?? 0.5);
  return { pos, level, marks: missing > 0 ? [...marks, ...Array<number>(missing).fill(height)] : marks };
};

function receive(state: GameState, msg: ServerMessage, at: number): GameState {
  switch (msg.t) {
    case 'rooms':
      return { ...state, lobby: msg, room: null, runs: {} };
    case 'room': {
      const restarted = msg.state === 'countdown' && state.room?.state !== 'countdown';
      const known = state.room?.id === msg.id && !restarted ? state.runs : {};
      const runs = Object.fromEntries(
        msg.players.map(({ n, pos }) => [n, moveRun(known[n], pos, known[n]?.level ?? 0)]),
      );
      return { ...state, room: msg, deadline: at + msg.left, runs };
    }
    case 'tick':
      return {
        ...state,
        runs: Object.fromEntries(msg.p.map(([n, pos, level]) => [n, moveRun(state.runs[n], pos, level)])),
      };
    case 'error':
      return { ...state, room: null, runs: {}, notice: { text: msg.text } };
  }
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.t) {
    case 'online':
    case 'lost':
      return { ...state, connection: action.t };
    case 'notice':
      return { ...state, notice: { text: action.text } };
    case 'dismiss':
      return { ...state, notice: null };
    case 'received':
      return receive(state, action.msg, action.at);
  }
}
