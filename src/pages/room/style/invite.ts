import { css } from '@emotion/react';

import { border, colors } from '@/shared/styles/global';

export const inviteStyle = css`
  width: min(100% - 2rem, 32rem, 100dvh - 14rem);
  min-width: min(100% - 2rem, 16rem);
  margin: auto;
  padding: 1rem;
  border: ${border};
  border-radius: 0.75rem;
  background: ${colors.hazard};
  color: ${colors.ink};

  &[open] {
    display: grid;
    gap: 0.75rem;
  }

  &::backdrop {
    background: ${colors.ink};
    opacity: 0.6;
  }
`;

export const inviteTitleStyle = css`
  font-size: 1.75rem;
  font-weight: 800;
  line-height: 1;
  text-align: center;
  text-wrap: balance;
`;

export const qrStyle = css`
  display: block;
  width: 100%;
  height: auto;
  border-radius: 0.5rem;
`;
