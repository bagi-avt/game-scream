export const SCREAM_DB = { min: -50, max: -5, initial: -26 };

export type RoomState = 'waiting' | 'countdown' | 'racing' | 'finished';

export interface RoomSummary {
  id: string;
  title: string;
  state: RoomState;
  count: number;
}

export interface PlayerView {
  n: number;
  nick: string;
  color: number;
  mic: boolean;
  pos: number;
  place: number;
}

export interface RoomsMessage {
  t: 'rooms';
  max: number;
  rooms: RoomSummary[];
}

export interface RoomMessage {
  t: 'room';
  id: string;
  title: string;
  state: RoomState;
  host: number;
  me: number;
  left: number;
  min: number;
  threshold: number;
  players: PlayerView[];
}

export interface TickMessage {
  t: 'tick';
  p: [n: number, pos: number, level: number][];
}

export interface ErrorMessage {
  t: 'error';
  text: string;
}

export type ServerMessage = RoomsMessage | RoomMessage | TickMessage | ErrorMessage;

export type ClientMessage =
  | { t: 'lobby' }
  | { t: 'create'; nick: string; token: string }
  | { t: 'join'; id: string; nick: string; token: string }
  | { t: 'start' }
  | { t: 'threshold'; v: number }
  | { t: 'mic'; on: boolean }
  | { t: 'level'; v: number };
