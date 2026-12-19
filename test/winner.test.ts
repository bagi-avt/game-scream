import assert from 'node:assert/strict';
import { test } from 'node:test';

import { hasWon, playerStatus } from '../src/pages/room/statusText.ts';
import type { PlayerView, RoomMessage } from '../src/shared/protocol.ts';
import { client, isRoom } from './client.ts';

const player = (n: number, place: number, pos: number): PlayerView => ({ n, nick: 'Аня', mic: true, pos, place });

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

test('заставка победителя только у первого места, даже если ники одинаковые', () => {
  const players = [player(2, 2, 0.5), player(3, 1, 1), player(4, 0, 0)];
  assert.deepEqual(
    [1, 2, 3, 4].map((me) => hasWon(seenBy(me, players))),
    [false, false, true, false],
  );
  assert.equal(playerStatus(seenBy(2, players), players[0]), 'Твоё место: 2');
  assert.equal(hasWon(seenBy(3, players, 'racing')), true);
});

test('без крика победителя нет', () => {
  const players = [player(2, 1, 0), player(3, 2, 0)];
  assert.equal(hasWon(seenBy(2, players)), false);
  assert.equal(playerStatus(seenBy(2, players), players[0]), 'Никто не крикнул');
});

test('при одновременном финише заставка только на одном телефоне', { timeout: 20_000 }, async () => {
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
  assert.equal(results.filter(hasWon).length, 1);
});
