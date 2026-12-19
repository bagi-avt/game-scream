import { css } from '@emotion/react';

import { colors } from '@/shared/styles/global';

export const noticeStyle = css`
  position: fixed;
  z-index: 3;
  inset: auto 1rem max(1rem, env(safe-area-inset-bottom));
  width: fit-content;
  max-width: calc(100% - 2rem);
  margin-inline: auto;
  padding: 0.6rem 1.25rem;
  border-radius: 0.5rem;
  background: ${colors.ink};
  color: ${colors.hazard};
  font-weight: 700;
`;
