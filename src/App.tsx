import { useState } from 'react';

import { Global } from '@emotion/react';

import { LobbyPage } from '@/pages/lobby/LobbyPage';
import { NickPage } from '@/pages/nick/NickPage';
import { RoomPage } from '@/pages/room/RoomPage';
import { useGame } from '@/shared/lib/useGame';
import { baseStyle, screenStyle } from '@/shared/styles/global';
import { Notice } from '@/shared/ui/Notice';

const savedNick: string = localStorage.nick ?? '';

export function App() {
  const [nick, setNick] = useState(savedNick);
  const [renaming, setRenaming] = useState(!savedNick);
  const game = useGame(nick);

  const saveNick = (value: string) => {
    localStorage.nick = value;
    setNick(value);
    setRenaming(false);
  };

  const page = () => {
    if (renaming) return <NickPage initial={nick} onSubmit={saveNick} />;
    if (game.room) {
      return (
        <RoomPage room={game.room} runs={game.runs} deadline={game.deadline} send={game.send} notify={game.notify} />
      );
    }
    if (game.roomId) return <main css={screenStyle}>Заходим в сессию…</main>;
    return <LobbyPage nick={nick} lobby={game.lobby} onRename={() => setRenaming(true)} onCreate={game.create} />;
  };

  return (
    <>
      <Global styles={baseStyle} />
      {page()}
      <Notice lost={game.connection === 'lost'} notice={game.notice} onDismiss={game.dismiss} />
    </>
  );
}
