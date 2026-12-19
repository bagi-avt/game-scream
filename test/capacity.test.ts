import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { ErrorMessage, ServerMessage } from '../src/shared/protocol.ts';
import { client, isRoom, isRooms } from './client.ts';

const isError = (msg: ServerMessage): msg is ErrorMessage => msg.t === 'error';

test('в сессии не больше 50 игроков без создателя, его уход закрывает сессию', { timeout: 10_000 }, async () => {
  const [host, late, ...players] = await Promise.all([
    client('создатель'),
    client('опоздавший'),
    ...Array.from({ length: 50 }, (_, i) => client(`игрок ${i}`)),
  ]);
  host.send({ t: 'create' });
  const { id } = await host.until(isRoom);
  for (const player of players) player.send({ t: 'join', id });
  await host.until(isRoom, (m) => m.players.length === 50);

  late.send({ t: 'join', id });
  await late.until(isError, (m) => m.text.includes('50'));

  host.send({ t: 'lobby' });
  await Promise.all(players.map((player) => player.until(isError, (m) => m.text === 'Создатель закрыл сессию')));
  const { rooms } = await host.until(isRooms);
  assert.deepEqual(rooms, []);
});
