import { getRoomStateRules } from '@/shared/lib/roomState';
import type { ClientMessage, RoomMessage } from '@/shared/protocol';
import { buttonStyle } from '@/shared/styles/components';

import { MicPanel } from './MicPanel';
import { playerStatus } from './statusText';
import { headerStyle, playerBodyStyle, playerNickStyle, playerStatusStyle } from './style';

interface PlayerScreenProps {
  room: RoomMessage;
  send: (msg: ClientMessage) => void;
  onLeave: () => void;
}

export function PlayerScreen({ room, send, onLeave }: PlayerScreenProps) {
  const mine = room.players.find((p) => p.n === room.me);

  return (
    <>
      <header css={headerStyle}>
        <button css={buttonStyle} onClick={onLeave}>
          Выйти
        </button>
        <b css={playerNickStyle}>{mine?.nick}</b>
      </header>

      <div css={playerBodyStyle}>
        <p css={playerStatusStyle} role="status">
          {playerStatus(room, mine)}
        </p>
        <MicPanel room={room} racing={getRoomStateRules(room.state).racing} send={send} />
      </div>
    </>
  );
}
