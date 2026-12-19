import assert from 'node:assert/strict';
import { test } from 'node:test';

import { client, isRoom } from './client.ts';

test('одиночный старт зависит от минимума игроков', { timeout: 10_000 }, async () => {
  const host = await client('Аня');
  host.send({ t: 'create' });
  host.send({ t: 'start' });
  host.send({ t: 'mic', on: true });
  const { state, min } = await host.until(isRoom, (m) => m.players[0]?.mic);
  assert.equal(state, min > 1 ? 'waiting' : 'countdown');
});

test('соперник вышел во время забега, оставшийся получает первое место', { timeout: 20_000 }, async () => {
  const [host, guest] = await Promise.all([client('Боря'), client('Вера')]);
  host.send({ t: 'create' });
  const { id, me } = await host.until(isRoom);
  guest.send({ t: 'join', id });
  await host.until(isRoom, (m) => m.players.length === 2);
  host.send({ t: 'start' });
  await guest.until(isRoom, (m) => m.state === 'racing');

  guest.send({ t: 'lobby' });
  const shout = setInterval(() => host.send({ t: 'level', v: 1 }), 100);
  const { players } = await host.until(isRoom, (m) => m.state === 'finished');
  clearInterval(shout);
  assert.deepEqual(
    players.map((p) => [p.n, p.place]),
    [[me, 1]],
  );
});
