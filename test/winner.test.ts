import assert from 'node:assert/strict';
import { test } from 'node:test';

import { playerStatus, prizeOf } from '../src/pages/room/statusText.ts';
import type { PlayerView, RoomMessage } from '../src/shared/protocol.ts';
import { client, isRoom } from './client.ts';

const player = (n: number, place: number, pos: number): PlayerView => ({ n, nick: 'Аня', color: n, mic: true, pos, place });

const seenBy = (me: number, players: PlayerView[], state: RoomMessage['state'] = 'finished'): RoomMessage => ({
  t: 'room',
  id: 'abc',
  title: 'Аня',
  state,
  host: 1,
  me,
  left: 0,
  min: 1,
  threshold: -26,
  players,
});

test('заставка у первых трёх мест, у каждого своя', () => {
  const players = [player(2, 2, 0.8), player(3, 1, 1), player(4, 4, 0.5), player(5, 3, 0.6), player(6, 0, 0)];
  assert.deepEqual(
    players.map((p) => prizeOf(p)?.medal),
    ['silver', 'gold', undefined, 'bronze', undefined],
  );
  assert.deepEqual(
    players.map((p) => playerStatus(seenBy(p.n, players), p)),
    ['Второе место!', 'Ты громче всех!', 'Твоё место: 4', 'Третье место!', 'Ты в следующем забеге'],
  );
  assert.equal(playerStatus(seenBy(3, players, 'racing'), players[1]), 'Ты громче всех!');
});

test('кто не кричал, заставку не получает', () => {
  const silent = [player(2, 1, 0), player(3, 2, 0)];
  assert.deepEqual(silent.map(prizeOf), [undefined, undefined]);
  assert.equal(playerStatus(seenBy(2, silent), silent[0]), 'Никто не крикнул');
  const players = [player(2, 1, 1), player(3, 2, 0)];
  assert.equal(playerStatus(seenBy(3, players), players[1]), 'Твоё место: 2');
});

test('при одновременном финише каждая заставка только на одном телефоне', { timeout: 20_000 }, async () => {
  const [host, ...phones] = await Promise.all(Array.from({ length: 6 }, () => client('Аня')));
  assert.ok(host);
  host.send({ t: 'create' });
  const { id } = await host.until(isRoom);
  phones.forEach((phone, i) => phone.send({ t: 'join', id, token: `телефон ${i}` }));
  await host.until(isRoom, (m) => m.players.length === phones.length);
  host.send({ t: 'start' });
  await host.until(isRoom, (m) => m.state === 'racing');

  const shout = setInterval(() => phones.forEach((phone) => phone.send({ t: 'level', v: 1 })), 100);
  const results = await Promise.all(phones.map((phone) => phone.until(isRoom, (m) => m.state === 'finished')));
  clearInterval(shout);
  assert.deepEqual(
    results.map((room) => room.players.filter((p) => p.pos === 1).length),
    phones.map(() => phones.length),
  );
  const medals = results.map((room) => prizeOf(room.players.find((p) => p.n === room.me))?.medal);
  assert.deepEqual(medals.toSorted(), ['bronze', 'gold', 'silver', undefined, undefined]);
});
