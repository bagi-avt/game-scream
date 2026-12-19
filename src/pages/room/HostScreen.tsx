import type { Run } from '@/shared/lib/gameState';
import { getRoomStateRules } from '@/shared/lib/roomState';
import type { ClientMessage, PlayerView, RoomMessage } from '@/shared/protocol';
import { buttonStyle } from '@/shared/styles/components';

import { Invite } from './Invite';
import { Lane } from './Lane';
import { hostStatus } from './statusText';
import {
  crowdedTrackStyle,
  headerStyle,
  looseTrackStyle,
  startStyle,
  statusStyle,
  statusTextStyle,
  trackStyle,
} from './style';
import { ThresholdPanel } from './ThresholdPanel';

const CROWD = 10;

interface HostScreenProps {
  room: RoomMessage;
  runs: Record<number, Run>;
  send: (msg: ClientMessage) => void;
  notify: (text: string) => void;
  onLeave: () => void;
}

export function HostScreen({ room, runs, send, notify, onLeave }: HostScreenProps) {
  const { players, state, min } = room;
  const rules = getRoomStateRules(state);
  const crowded = players.length > CROWD;
  const rank = (p: PlayerView) => (rules.ranked ? p.place || players.length + 1 : 0);
  const lanes = players.toSorted((a, b) => rank(a) - rank(b) || a.n - b.n);

  return (
    <>
      <header css={headerStyle}>
        <button css={buttonStyle} onClick={onLeave}>
          Выйти
        </button>
        <b>Игроков: {players.length}</b>
        <Invite notify={notify} />
      </header>

      <ThresholdPanel room={room} send={send} />

      <section css={statusStyle}>
        <p css={statusTextStyle} role="status">
          {hostStatus(room)}
        </p>
        {rules.canStart && (
          <button css={startStyle} disabled={players.length < min} onClick={() => send({ t: 'start' })}>
            {rules.ranked ? 'Ещё раз' : 'Старт'}
          </button>
        )}
      </section>

      {players.length > 0 && (
        <ol css={[trackStyle(players.length), crowded ? crowdedTrackStyle(players.length) : looseTrackStyle]}>
          {lanes.map((player) => (
            <Lane key={player.n} player={player} run={runs[player.n]} crowded={crowded} />
          ))}
        </ol>
      )}
    </>
  );
}
