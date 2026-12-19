import { getRoomStateRules } from '@/shared/lib/roomState';
import type { RoomsMessage } from '@/shared/protocol';
import { linkButtonStyle, primaryButtonStyle } from '@/shared/styles/components';
import { narrowScreenStyle, screenStyle } from '@/shared/styles/global';
import { Masthead } from '@/shared/ui/Masthead';

import { fullStyle, joinStyle, roomInfoStyle, roomListStyle, roomStyle, roomTitleStyle, subtitleStyle } from './style';

interface LobbyPageProps {
  nick: string;
  lobby: RoomsMessage | null;
  onRename: () => void;
  onCreate: () => void;
}

export function LobbyPage({ nick, lobby, onRename, onCreate }: LobbyPageProps) {
  return (
    <main css={[screenStyle, narrowScreenStyle]}>
      <Masthead />
      <p>
        Ты в игре как <b>{nick}</b>{' '}
        <button css={linkButtonStyle} onClick={onRename}>
          Сменить ник
        </button>
      </p>
      <button css={primaryButtonStyle} disabled={!lobby} onClick={onCreate}>
        Создать сессию
      </button>
      <p>
        Создатель не кричит: его экран показывает забег и даёт старт. Чтобы играть, войди в сессию с другого устройства.
      </p>
      <h2 css={subtitleStyle}>Открытые сессии</h2>
      {!lobby && <p>Подключаемся к серверу…</p>}
      {lobby?.rooms.length === 0 && <p>Пока никто не кричит. Создай сессию и позови остальных.</p>}
      <ul css={roomListStyle}>
        {lobby?.rooms.map(({ id, title, state, count }) => (
          <li key={id} css={roomStyle}>
            <b css={roomTitleStyle}>{title}</b>
            <span css={roomInfoStyle}>
              {count} из {lobby.max}, {getRoomStateRules(state).label}
            </span>
            {count < lobby.max ? (
              <a css={joinStyle} href={`#${id}`}>
                Войти
              </a>
            ) : (
              <span css={fullStyle}>Мест нет</span>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
