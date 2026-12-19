import assert from 'node:assert/strict';
import { test } from 'node:test';

import { client, isRoom } from './client.ts';

test('без игроков создатель не может дать старт', { timeout: 10_000 }, async () => {
  const host = await client('Аня');
  host.send({ t: 'create' });
  host.send({ t: 'start' });
  const { id } = await host.until(isRoom);
  const guest = await client('Вера');
  guest.send({ t: 'join', id });
  const { state } = await guest.until(isRoom);
  assert.equal(state, 'waiting');
});

test('соперник вышел во время забега, оставшийся получает первое место', { timeout: 20_000 }, async () => {
  const [host, player, rival] = await Promise.all([client('Глеб'), client('Боря'), client('Дина')]);
  host.send({ t: 'create' });
  const { id } = await host.until(isRoom);
  player.send({ t: 'join', id });
  const { me } = await player.until(isRoom);
  rival.send({ t: 'join', id });
  await host.until(isRoom, (m) => m.players.length === 2);
  host.send({ t: 'start' });
  await rival.until(isRoom, (m) => m.state === 'racing');

  rival.send({ t: 'lobby' });
  const shout = setInterval(() => player.send({ t: 'level', v: 1 }), 100);
  const { players } = await host.until(isRoom, (m) => m.state === 'finished');
  clearInterval(shout);
  assert.deepEqual(
    players.map((p) => [p.n, p.place]),
    [[me, 1]],
  );
});

test('создатель переподключается в свою сессию', { timeout: 10_000 }, async () => {
  const [host, player] = await Promise.all([client('Женя'), client('Зоя')]);
  host.send({ t: 'create' });
  const { id, me } = await host.until(isRoom);
  player.send({ t: 'join', id });
  await player.until(isRoom);
  host.close();

  const again = await client('Женя');
  again.send({ t: 'join', id });
  const room = await again.until(isRoom);
  assert.equal(room.me, me);
  assert.equal(room.host, me);
  assert.equal(room.players.length, 1);
});
