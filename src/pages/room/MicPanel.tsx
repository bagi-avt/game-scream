import { useEffect, useEffectEvent, useState } from 'react';

import { clamp } from '@/shared/lib/clamp';
import { useCssVars } from '@/shared/lib/useCssVars';
import { type ClientMessage, type RoomMessage, SCREAM_DB } from '@/shared/protocol';
import { primaryButtonStyle } from '@/shared/styles/components';

import { levelStyle, loudLevelStyle, meterHintStyle, meterStyle, micPanelStyle, thresholdMarkStyle } from './style';
import { useMic } from './useMic';

const LOUDEST_DB = -4;
const QUIETEST_SCREAM = 0.01;
const MEASURE_MS = 100;

const onScale = (db: number) => clamp((db - SCREAM_DB.min) / (SCREAM_DB.max - SCREAM_DB.min));

const loudness = (db: number, threshold: number) =>
  db < threshold ? 0 : Math.max(QUIETEST_SCREAM, clamp((db - threshold) / (LOUDEST_DB - threshold)));

interface MicPanelProps {
  room: RoomMessage;
  racing: boolean;
  send: (msg: ClientMessage) => void;
}

export function MicPanel({ room, racing, send }: MicPanelProps) {
  const { threshold } = room;
  const { status, hint, enable, readDb } = useMic();
  const [db, setDb] = useState(-Infinity);
  const meter = useCssVars<HTMLDivElement>({ '--level': onScale(db), '--threshold': onScale(threshold) });
  const on = status === 'on';

  const measure = useEffectEvent(() => {
    const current = readDb();
    setDb(current);
    if (racing) send({ t: 'level', v: loudness(current, threshold) });
  });

  useEffect(() => {
    const timer = setInterval(() => measure(), MEASURE_MS);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const known = room.players.find((p) => p.n === room.me)?.mic;
    if (known !== on) send({ t: 'mic', on });
  }, [room, on, send]);

  if (!on) {
    return (
      <section css={micPanelStyle} aria-label="Микрофон">
        {status === 'off' && (
          <button css={primaryButtonStyle} onClick={enable}>
            Включить микрофон
          </button>
        )}
        {hint && <p>{hint}</p>}
      </section>
    );
  }

  return (
    <section css={micPanelStyle} aria-label="Микрофон">
      <div ref={meter} css={meterStyle}>
        <div css={[levelStyle, db >= threshold && loudLevelStyle]} />
        <div css={thresholdMarkStyle} />
      </div>
      <p css={meterHintStyle}>Крик засчитывается правее отметки. Её двигает {room.title}.</p>
    </section>
  );
}
