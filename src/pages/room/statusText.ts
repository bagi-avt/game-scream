import type { PlayerView, RoomMessage } from '@/shared/protocol';

function waitingText({ players, min, me, host }: RoomMessage) {
  if (players.length < min) return 'Нужен хотя бы ещё один игрок. Отправь ссылку друзьям';
  if (host === me) return 'Все на месте? Запускай';
  return `Старт даёт ${players.find((p) => p.n === host)?.nick}`;
}

function resultText({ players, me }: RoomMessage, mine: PlayerView | undefined) {
  const winner = players.find((p) => p.place === 1 && p.pos > 0);
  if (!winner) return 'Никто не крикнул';
  if (winner.n === me) return 'Ты громче всех!';
  return `Громче всех ${winner.nick}. ${mine?.place ? `Твоё место: ${mine.place}` : 'Ты в следующем забеге'}`;
}

export function statusText(room: RoomMessage): string {
  const mine = room.players.find((p) => p.n === room.me);
  return {
    waiting: waitingText(room),
    countdown: 'Набери воздуха',
    racing: mine?.place ? `Финиш! Твоё место: ${mine.place}` : 'Кричи и не останавливайся!',
    finished: resultText(room, mine),
  }[room.state];
}
