import { css } from '@emotion/react';

export const playerNickStyle = css`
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
