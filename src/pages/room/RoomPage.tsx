import type { Run } from '@/shared/lib/gameState';
import { getRoomStateRules } from '@/shared/lib/roomState';
import type { ClientMessage, PlayerView, RoomMessage } from '@/shared/protocol';
import { buttonStyle } from '@/shared/styles/components';
import { screenStyle } from '@/shared/styles/global';

import { Countdown } from './Countdown';
import { Lane } from './Lane';
import { MicPanel } from './MicPanel';
import { statusText } from './statusText';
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
import { useWakeLock } from './useWakeLock';

const CROWD = 10;

interface RoomPageProps {
  room: RoomMessage;
  runs: Record<number, Run>;
  deadline: number;
  send: (msg: ClientMessage) => void;
  notify: (text: string) => void;
}

export function RoomPage({ room, runs, deadline, send, notify }: RoomPageProps) {
  const { players, me, host, state, min } = room;
  const rules = getRoomStateRules(state);
  const hosting = host === me;
  const crowded = players.length > CROWD;
  const rank = (p: PlayerView) => (rules.ranked ? p.place || players.length + 1 : Number(p.n !== me));
  const lanes = players.toSorted((a, b) => rank(a) - rank(b) || a.n - b.n);

  useWakeLock(rules.counting || rules.racing);

  const leave = () => {
    location.hash = '';
  };

  const share = async () => {
    try {
      if (navigator.share) return await navigator.share({ title: document.title, url: location.href });
      await navigator.clipboard.writeText(location.href);
      notify('Ссылка скопирована');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      notify('Скопируй адрес страницы и отправь друзьям');
    }
  };

  return (
    <main css={screenStyle}>
      <header css={headerStyle}>
        <button css={buttonStyle} onClick={leave}>
          Выйти
        </button>
        <b>Игроков: {players.length}</b>
        <button css={buttonStyle} onClick={share}>
          Позвать друзей
        </button>
      </header>

      {hosting ? (
        <ThresholdPanel room={room} send={send} />
      ) : (
        <MicPanel room={room} racing={rules.racing} send={send} />
      )}

      <section css={statusStyle}>
        <p css={statusTextStyle} role="status">
          {statusText(room)}
        </p>
        {rules.canStart && hosting && (
          <button css={startStyle} disabled={players.length < min} onClick={() => send({ t: 'start' })}>
            {rules.ranked ? 'Ещё раз' : 'Старт'}
          </button>
        )}
      </section>

      {players.length > 0 && (
        <ol css={[trackStyle(players.length), crowded ? crowdedTrackStyle(players.length) : looseTrackStyle]}>
          {lanes.map((player) => (
            <Lane key={player.n} player={player} run={runs[player.n]} mine={player.n === me} crowded={crowded} />
          ))}
        </ol>
      )}

      {rules.counting && <Countdown deadline={deadline} />}
    </main>
  );
}
