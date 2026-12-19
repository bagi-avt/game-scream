import { css } from '@emotion/react';

import { buttonStyle } from '@/shared/styles/components';
import { border } from '@/shared/styles/global';

export const subtitleStyle = css`
  margin-top: 1rem;
  font-size: 1.75rem;
  font-weight: 800;
`;

export const roomListStyle = css`
  padding: 0;
  list-style: none;
`;

export const roomStyle = css`
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  column-gap: 1rem;
  padding: 0.75rem 0;
  border-top: ${border};
`;

export const roomTitleStyle = css`
  overflow: hidden;
  font-size: 1.625rem;
  font-weight: 800;
  line-height: 1.1;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const roomInfoStyle = css`
  grid-row: 2;
`;

export const fullStyle = css`
  grid-row: 1 / 3;
  grid-column: 2;
  font-weight: 700;
`;

export const joinStyle = css`
  ${buttonStyle};
  display: grid;
  grid-row: 1 / 3;
  grid-column: 2;
  place-items: center;
`;
