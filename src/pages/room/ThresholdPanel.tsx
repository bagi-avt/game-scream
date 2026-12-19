import { useEffect, useState } from 'react';

import { type ClientMessage, type RoomMessage, SCREAM_DB } from '@/shared/protocol';

import { meterHintStyle, meterStyle, micPanelStyle, thresholdStyle } from './style';

interface ThresholdPanelProps {
  room: RoomMessage;
  send: (msg: ClientMessage) => void;
}

export function ThresholdPanel({ room, send }: ThresholdPanelProps) {
  const [threshold, setThreshold] = useState(() => Number(localStorage.threshold ?? SCREAM_DB.initial));

  useEffect(() => {
    if (room.threshold !== threshold) send({ t: 'threshold', v: threshold });
  }, [room, threshold, send]);

  const changeThreshold = (value: number) => {
    localStorage.threshold = value;
    setThreshold(value);
  };

  return (
    <section css={micPanelStyle} aria-label="Порог крика">
      <div css={meterStyle}>
        <input
          css={thresholdStyle}
          type="range"
          min={SCREAM_DB.min}
          max={SCREAM_DB.max}
          value={threshold}
          onChange={({ target }) => changeThreshold(Number(target.value))}
          aria-label="Порог крика для всех игроков"
        />
      </div>
      <p css={meterHintStyle}>Порог крика для всех игроков. Чем правее ползунок, тем громче нужно кричать.</p>
    </section>
  );
}
