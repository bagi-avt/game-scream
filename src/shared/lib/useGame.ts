import { useCallback, useEffect, useReducer, useRef } from 'react';

import type { ClientMessage, ServerMessage } from '@/shared/protocol';

import { gameReducer, initialState } from './gameState';
import { useHash } from './useHash';

const RETRY_MS = 1000;
const SOCKET_URL = new URL('/ws', import.meta.env.VITE_SERVER_URL || location.origin);
SOCKET_URL.protocol = SOCKET_URL.protocol.replace('http', 'ws');
const token = (sessionStorage.token ||= crypto.getRandomValues(new Uint32Array(4)).join('-')) as string;

export function useGame(nick: string) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const roomId = useHash();
  const socket = useRef<WebSocket | null>(null);
  const creating = useRef(false);

  const send = useCallback((msg: ClientMessage) => {
    if (socket.current?.readyState === WebSocket.OPEN) socket.current.send(JSON.stringify(msg));
  }, []);

  useEffect(() => {
    let retry: ReturnType<typeof setTimeout>;
    let stopped = false;

    const connect = () => {
      const ws = new WebSocket(SOCKET_URL);
      socket.current = ws;
      ws.onopen = () => dispatch({ t: 'online' });
      ws.onmessage = ({ data }) => {
        if (stopped) return;
        const msg: ServerMessage = JSON.parse(data);
        if (msg.t === 'room' && creating.current) {
          creating.current = false;
          location.hash = msg.id;
        }
        if (msg.t === 'error') location.replace('#');
        dispatch({ t: 'received', msg, at: performance.now() });
      };
      ws.onclose = () => {
        if (stopped) return;
        creating.current = false;
        dispatch({ t: 'lost' });
        retry = setTimeout(connect, RETRY_MS);
      };
    };

    connect();
    return () => {
      stopped = true;
      clearTimeout(retry);
      socket.current?.close();
    };
  }, []);

  const online = state.connection === 'online';
  useEffect(() => {
    if (!online || !nick) return;
    if (roomId) send({ t: 'join', id: roomId, nick, token });
    else send({ t: 'lobby' });
  }, [online, nick, roomId, send]);

  return {
    ...state,
    roomId,
    room: state.room?.id === roomId ? state.room : null,
    send,
    create: () => {
      creating.current = true;
      send({ t: 'create', nick, token });
    },
    notify: useCallback((text: string) => dispatch({ t: 'notice', text }), []),
    dismiss: useCallback(() => dispatch({ t: 'dismiss' }), []),
  };
}
