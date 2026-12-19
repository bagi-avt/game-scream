import type { PlayerView, RoomMessage } from '@/shared/protocol';

const NO_PLAYERS = 'Ждём игроков. Позови друзей';
const COUNTDOWN = 'Набери воздуха';
const SILENCE = 'Никто не крикнул';
const WON = 'Ты громче всех!';

const winnerOf = ({ players }: RoomMessage) => players.find((p) => p.place === 1 && p.pos > 0);

export const hasWon = (room: RoomMessage): boolean => winnerOf(room)?.n === room.me;

function hostResult(room: RoomMessage) {
  if (!room.players.length) return NO_PLAYERS;
  const winner = winnerOf(room);
  return winner ? `Громче всех ${winner.nick}!` : SILENCE;
}

function playerResult(room: RoomMessage, mine: PlayerView | undefined) {
  if (!winnerOf(room)) return SILENCE;
  return mine?.place ? `Твоё место: ${mine.place}` : 'Ты в следующем забеге';
}

export function hostStatus(room: RoomMessage): string {
  return {
    waiting: room.players.length < room.min ? NO_PLAYERS : 'Все на месте? Запускай',
    countdown: COUNTDOWN,
    racing: 'Кричите и не останавливайтесь!',
    finished: hostResult(room),
  }[room.state];
}

export function playerStatus(room: RoomMessage, mine: PlayerView | undefined): string {
  if (hasWon(room)) return WON;
  return {
    waiting: `Старт даёт ${room.title}`,
    countdown: COUNTDOWN,
    racing: mine?.place ? `Финиш! Твоё место: ${mine.place}` : 'Кричи и не останавливайся!',
    finished: playerResult(room, mine),
  }[room.state];
}
