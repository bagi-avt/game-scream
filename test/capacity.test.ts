import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { ErrorMessage, ServerMessage } from '../src/shared/protocol.ts';
import { client, isRoom } from './client.ts';

const isError = (msg: ServerMessage): msg is ErrorMessage => msg.t === 'error';

test('в сессии не больше 50 игроков, уход создателя передаёт старт', { timeout: 10_000 }, async () => {
  const [host, second, late, ...rest] = await Promise.all([
    client('создатель'),
    client('второй'),
    client('опоздавший'),
    ...Array.from({ length: 48 }, (_, i) => client(`игрок ${i}`)),
  ]);
  host.send({ t: 'create' });
  const { id, me } = await host.until(isRoom);
  for (const player of [second, ...rest]) player.send({ t: 'join', id });
  await host.until(isRoom, (m) => m.players.length === 50);

  late.send({ t: 'join', id });
  await late.until(isError);

  host.send({ t: 'lobby' });
  const after = await second.until(isRoom, (m) => m.host !== me);
  assert.equal(after.players.length, 49);
});
