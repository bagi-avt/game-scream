import type { PlayerView, RoomMessage } from '@/shared/protocol';

const NO_PLAYERS = 'Ждём игроков. Отправь ссылку друзьям';

function waitingText({ players, min, me, host, title }: RoomMessage) {
  if (players.length < min) return NO_PLAYERS;
  if (host === me) return 'Все на месте? Запускай';
  return `Старт даёт ${title}`;
}

function racingText({ me, host }: RoomMessage, mine: PlayerView | undefined) {
  if (host === me) return 'Кричите и не останавливайтесь!';
  return mine?.place ? `Финиш! Твоё место: ${mine.place}` : 'Кричи и не останавливайся!';
}

function resultText({ players, me, host }: RoomMessage, mine: PlayerView | undefined) {
  if (!players.length) return NO_PLAYERS;
  const winner = players.find((p) => p.place === 1 && p.pos > 0);
  if (!winner) return 'Никто не крикнул';
  if (winner.n === me) return 'Ты громче всех!';
  if (host === me) return `Громче всех ${winner.nick}!`;
  return `Громче всех ${winner.nick}. ${mine?.place ? `Твоё место: ${mine.place}` : 'Ты в следующем забеге'}`;
}

export function statusText(room: RoomMessage): string {
  const mine = room.players.find((p) => p.n === room.me);
  return {
    waiting: waitingText(room),
    countdown: 'Набери воздуха',
    racing: racingText(room, mine),
    finished: resultText(room, mine),
  }[room.state];
}
