import { getRoomStateRules } from '@/shared/lib/roomState';
import type { ClientMessage, RoomMessage } from '@/shared/protocol';
import { buttonStyle } from '@/shared/styles/components';

import { MicPanel } from './MicPanel';
import { hasWon, playerStatus } from './statusText';
import {
  headerStyle,
  hiddenStyle,
  playerBodyStyle,
  playerNickStyle,
  playerStatusStyle,
  raysStyle,
  trophyStyle,
  winnerHeaderStyle,
  winnerStatusStyle,
} from './style';
import { useWakeLock } from './useWakeLock';

interface PlayerScreenProps {
  room: RoomMessage;
  send: (msg: ClientMessage) => void;
  onLeave: () => void;
}

export function PlayerScreen({ room, send, onLeave }: PlayerScreenProps) {
  const mine = room.players.find((p) => p.n === room.me);
  const won = hasWon(room);

  useWakeLock(won);

  return (
    <>
      {won && <div css={raysStyle} aria-hidden="true" />}

      <header css={[headerStyle, won && winnerHeaderStyle]}>
        <button css={buttonStyle} onClick={onLeave}>
          Выйти
        </button>
        <b css={playerNickStyle}>{mine?.nick}</b>
      </header>

      <div css={playerBodyStyle}>
        {won && (
          <span css={trophyStyle} aria-hidden="true">
            🏆
          </span>
        )}
        <p css={[playerStatusStyle, won && winnerStatusStyle]} role="status">
          {playerStatus(room, mine)}
        </p>
        <div css={won && hiddenStyle}>
          <MicPanel room={room} racing={getRoomStateRules(room.state).racing} send={send} />
        </div>
      </div>
    </>
  );
}
