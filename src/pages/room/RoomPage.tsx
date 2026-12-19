import type { Run } from '@/shared/lib/gameState';
import { getRoomStateRules } from '@/shared/lib/roomState';
import type { ClientMessage, RoomMessage } from '@/shared/protocol';
import { screenStyle } from '@/shared/styles/global';

import { Countdown } from './Countdown';
import { HostScreen } from './HostScreen';
import { PlayerScreen } from './PlayerScreen';
import { useWakeLock } from './useWakeLock';

interface RoomPageProps {
  room: RoomMessage;
  runs: Record<number, Run>;
  deadline: number;
  send: (msg: ClientMessage) => void;
  notify: (text: string) => void;
}

export function RoomPage({ room, runs, deadline, send, notify }: RoomPageProps) {
  const rules = getRoomStateRules(room.state);

  useWakeLock(rules.counting || rules.racing);

  const leave = () => {
    location.hash = '';
  };

  return (
    <main css={screenStyle}>
      {room.host === room.me ? (
        <HostScreen room={room} runs={runs} send={send} notify={notify} onLeave={leave} />
      ) : (
        <PlayerScreen room={room} send={send} onLeave={leave} />
      )}
      {rules.counting && <Countdown deadline={deadline} />}
    </main>
  );
}
