import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SCREAM_DB } from '../src/shared/protocol.ts';
import { client, isRoom } from './client.ts';

test('порог крика меняет только создатель, игроки получают новое значение', { timeout: 10_000 }, async () => {
  const [host, player] = await Promise.all([client('Ира'), client('Костя')]);
  host.send({ t: 'create' });
  const { id, threshold } = await host.until(isRoom);
  assert.equal(threshold, SCREAM_DB.initial);
  player.send({ t: 'join', id });
  await player.until(isRoom);

  player.send({ t: 'threshold', v: -10 });
  player.send({ t: 'mic', on: true });
  const untouched = await player.until(isRoom, (m) => m.players[0]?.mic);
  assert.equal(untouched.threshold, SCREAM_DB.initial);

  host.send({ t: 'threshold', v: 'громко' });
  host.send({ t: 'threshold', v: 100 });
  const changed = await player.until(isRoom, (m) => m.threshold !== SCREAM_DB.initial);
  assert.equal(changed.threshold, SCREAM_DB.max);
});
