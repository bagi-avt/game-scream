import { css } from '@emotion/react';

import { border, colors } from '@/shared/styles/global';

export const nickFormStyle = css`
  display: grid;
  gap: 0.75rem;
`;

export const nickInputStyle = css`
  width: 100%;
  min-height: 3.5rem;
  padding: 0.25rem 1rem;
  border: ${border};
  border-radius: 0.5rem;
  background: ${colors.sheet};
  font-size: 1.625rem;
  font-weight: 700;
`;
