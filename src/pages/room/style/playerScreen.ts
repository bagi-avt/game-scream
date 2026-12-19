import { css } from '@emotion/react';

import { border, colors, playerColors } from '@/shared/styles/global';

export const playerNickStyle = (color: number) => css`
  flex: 1;
  padding: 0.4rem 1rem;
  border: ${border};
  border-radius: 0.5rem;
  background: ${playerColors[color]};
  color: ${colors.white};
  font-weight: 900;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const playerBodyStyle = css`
  --meter: 6rem;
  display: grid;
  flex: 1;
  align-content: center;
  gap: 2rem;
  width: min(100%, 36rem);
  margin-inline: auto;
  text-align: center;
`;

export const playerStatusStyle = css`
  font-size: clamp(2.75rem, 14vw, 4.5rem);
  font-weight: 900;
  line-height: 0.95;
  overflow-wrap: anywhere;
  text-wrap: balance;
`;
