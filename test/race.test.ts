import assert from 'node:assert/strict';
import { test } from 'node:test';

import { client, isRoom, isRooms } from './client.ts';

test('сессия: создатель не в забеге, старт только от него, финиш', { timeout: 20_000 }, async () => {
  const [host, first, second] = await Promise.all([client('Аня'), client('Аня '), client('Аня  ')]);
  host.send({ t: 'create' });
  const { id, me, host: hostNumber, players } = await host.until(isRoom);
  assert.equal(me, hostNumber);
  assert.deepEqual(players, []);

  first.send({ t: 'lobby' });
  const { rooms } = await first.until(isRooms, (m) => m.rooms.length);
  assert.deepEqual(rooms, [{ id, title: 'Аня', state: 'waiting', count: 0 }]);

  first.send({ t: 'join', id });
  const { me: winner } = await first.until(isRoom);
  second.send({ t: 'join', id });
  const joined = await second.until(isRoom);
  assert.deepEqual(
    joined.players.map((p) => p.nick),
    ['Аня', 'Аня 2'],
  );
  second.send({ t: 'start' });
  second.send({ t: 'level', v: 'много' });
  second.raw('{мусор');
  second.raw('null');
  second.raw('{"t":"constructor"}');
  second.send({ t: 'mic', on: true });
  const still = await second.until(isRoom, (m) => m.players[1]?.mic);
  assert.equal(still.state, 'waiting');

  host.send({ t: 'start' });
  await host.until(isRoom, (m) => m.state === 'racing');
  const shout = setInterval(() => {
    host.send({ t: 'level', v: 99 });
    first.send({ t: 'level', v: 99 });
  }, 100);
  const win = await host.until(isRoom, (m) => m.players.some((p) => p.place));
  clearInterval(shout);
  assert.equal(win.players.find((p) => p.place === 1)?.n, winner);

  const end = await second.until(isRoom, (m) => m.state === 'finished');
  assert.deepEqual(
    end.players.map((p) => [p.place, p.pos]),
    [
      [1, 1],
      [2, 0],
    ],
  );
});
