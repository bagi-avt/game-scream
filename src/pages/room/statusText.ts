import type { PlayerView, RoomMessage } from '@/shared/protocol';

const NO_PLAYERS = 'Ждём игроков. Позови друзей';
const COUNTDOWN = 'Набери воздуха';
const SILENCE = 'Никто не крикнул';

const winnerOf = ({ players }: RoomMessage) => players.find((p) => p.place === 1 && p.pos > 0);

function hostResult(room: RoomMessage) {
  if (!room.players.length) return NO_PLAYERS;
  const winner = winnerOf(room);
  return winner ? `Громче всех ${winner.nick}!` : SILENCE;
}

function playerResult(room: RoomMessage, mine: PlayerView | undefined) {
  const winner = winnerOf(room);
  if (!winner) return SILENCE;
  if (winner === mine) return 'Ты громче всех!';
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
  return {
    waiting: `Старт даёт ${room.title}`,
    countdown: COUNTDOWN,
    racing: mine?.place ? `Финиш! Твоё место: ${mine.place}` : 'Кричи и не останавливайся!',
    finished: playerResult(room, mine),
  }[room.state];
}
