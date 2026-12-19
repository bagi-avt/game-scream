import { getRoomStateRules } from '@/shared/lib/roomState';
import type { ClientMessage, RoomMessage } from '@/shared/protocol';
import { buttonStyle } from '@/shared/styles/components';

import { MicPanel } from './MicPanel';
import { playerStatus, prizeOf } from './statusText';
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
  const prize = prizeOf(mine);

  useWakeLock(!!prize);

  return (
    <>
      {prize && <div css={raysStyle(prize.medal)} aria-hidden="true" />}

      <header css={[headerStyle, prize && winnerHeaderStyle]}>
        <button css={buttonStyle} onClick={onLeave}>
          Выйти
        </button>
        {mine && <b css={playerNickStyle(mine.color)}>{mine.nick}</b>}
      </header>

      <div css={playerBodyStyle}>
        {prize && (
          <span css={trophyStyle} aria-hidden="true">
            {prize.icon}
          </span>
        )}
        <p css={[playerStatusStyle, prize && winnerStatusStyle]} role="status">
          {playerStatus(room, mine)}
        </p>
        <div css={prize && hiddenStyle}>
          <MicPanel room={room} racing={getRoomStateRules(room.state).racing} send={send} />
        </div>
      </div>
    </>
  );
}
