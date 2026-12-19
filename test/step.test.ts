import assert from 'node:assert/strict';
import { test } from 'node:test';

import { step } from '../server/step.ts';

const run = (level: (tick: number) => number, seconds: number) => {
  const runner = { level: 0, streak: 0, pos: 0 };
  for (let tick = 0; tick < seconds * 10; tick++) {
    runner.level = level(tick);
    step(runner, 0.1);
  }
  return runner.pos;
};

test('крик двигает, тишина нет, громкость и непрерывность ускоряют', () => {
  const steady = run(() => 0.5, 6);
  assert.equal(
    run(() => 0, 6),
    0,
  );
  assert.ok(steady > 0);
  assert.ok(run(() => 1, 6) > steady);
  assert.ok(run((tick) => (tick % 10 < 5 ? 0.5 : 0), 12) < steady);
});
