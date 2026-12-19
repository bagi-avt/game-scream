import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CELLS, gameReducer, initialState } from '../src/shared/lib/gameState.ts';

const graph = (ticks: [pos: number, level: number][]) =>
  ticks.reduce(
    (state, [pos, level]) => gameReducer(state, { t: 'received', msg: { t: 'tick', p: [[1, pos, level]] }, at: 0 }),
    initialState,
  ).runs[1]?.marks ?? [];

test('график растёт вместе с дорожкой и повторяет громкость', () => {
  const [quiet = 0, loud = 0] = graph([
    [1 / CELLS, 0.2],
    [2 / CELLS, 0.9],
    [2 / CELLS, 0],
  ]);
  assert.ok(0 < quiet && quiet < loud && loud < 1);
  assert.equal(graph([[2 / CELLS, 0.9], [2 / CELLS, 0]]).length, 2);
});

test('на финише график не проваливается', () => {
  const marks = graph([
    [0.95, 1],
    [1, 0],
  ]);
  assert.equal(marks.length, CELLS);
  assert.equal(marks.at(-1), marks[0]);
});
