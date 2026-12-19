import assert from 'node:assert/strict';
import { test } from 'node:test';

import { client, isRoom, isRooms } from './client.ts';

test('сессия: вход, старт только от создателя, забег, финиш', { timeout: 20_000 }, async () => {
  const [host, guest] = await Promise.all([client('Аня'), client('Аня ')]);
  host.send({ t: 'create' });
  const { id, me } = await host.until(isRoom);

  guest.send({ t: 'lobby' });
  const { rooms } = await guest.until(isRooms, (m) => m.rooms.length);
  assert.deepEqual(rooms, [{ id, title: 'Аня', state: 'waiting', count: 1 }]);

  guest.send({ t: 'join', id, token: 'другой' });
  const joined = await guest.until(isRoom);
  assert.deepEqual(
    joined.players.map((p) => p.nick),
    ['Аня', 'Аня 2'],
  );
  guest.send({ t: 'start' });
  guest.send({ t: 'level', v: 'много' });
  guest.raw('{мусор');
  guest.raw('null');
  guest.raw('{"t":"constructor"}');
  guest.send({ t: 'mic', on: true });
  const still = await guest.until(isRoom, (m) => m.players[1]?.mic);
  assert.equal(still.state, 'waiting');

  host.send({ t: 'start' });
  await host.until(isRoom, (m) => m.state === 'racing');
  const shout = setInterval(() => host.send({ t: 'level', v: 99 }), 100);
  const win = await host.until(isRoom, (m) => m.players.some((p) => p.place));
  clearInterval(shout);
  assert.equal(win.players.find((p) => p.place === 1)?.n, me);

  const end = await guest.until(isRoom, (m) => m.state === 'finished');
  assert.deepEqual(
    end.players.map((p) => [p.place, p.pos]),
    [
      [1, 1],
      [2, 0],
    ],
  );
});
