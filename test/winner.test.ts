import assert from 'node:assert/strict';
import { test } from 'node:test';

import { hasWon, playerStatus } from '../src/pages/room/statusText.ts';
import type { PlayerView, RoomMessage } from '../src/shared/protocol.ts';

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
