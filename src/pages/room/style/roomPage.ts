import { css } from '@emotion/react';

import { primaryButtonStyle } from '@/shared/styles/components';
import { border, colors } from '@/shared/styles/global';

export const headerStyle = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
`;

export const statusStyle = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  min-height: 3.5rem;
`;

export const statusTextStyle = css`
  flex: 1 1 14rem;
  font-size: clamp(1.75rem, 5vw, 2.5rem);
  font-weight: 800;
  line-height: 1;
  text-wrap: balance;
`;

export const startStyle = css`
  ${primaryButtonStyle};
  padding-inline: 2.5rem;
  background: ${colors.red};
  color: ${colors.white};
  font-size: 1.75rem;
  font-weight: 900;

  &:hover:not(:disabled) {
    background: ${colors.ink};
    color: ${colors.hazard};
  }

  @media (max-width: 30rem) {
    width: 100%;
  }
`;

export const trackStyle = (count: number) => css`
  --rows: ${count};
  --lane: clamp(1.25rem, calc((100dvh - 20rem) / var(--rows)), 8rem);
  display: grid;
  grid-auto-rows: var(--lane);
  padding: 0;
  border: ${border};
  border-radius: 0.75rem;
  background: ${colors.sheet};
  list-style: none;
  overflow: hidden;
`;

export const looseTrackStyle = css`
  @media (max-width: 40rem) {
    --lane: clamp(5rem, calc((100dvh - 22rem) / var(--rows)), 7rem);
  }
`;

export const crowdedTrackStyle = (count: number) => css`
  @media (min-width: 64rem) {
    --rows: ${Math.ceil(count / 2)};
    grid-template-rows: repeat(${Math.ceil(count / 2)}, var(--lane));
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
  }
`;

export const countdownStyle = css`
  position: fixed;
  inset: 0;
  z-index: 2;
  display: grid;
  place-items: center;
  color: ${colors.red};
  font-size: min(70vh, 90vw);
  font-weight: 900;
  line-height: 1;
  pointer-events: none;
  -webkit-text-stroke: 0.04em ${colors.hazard};
  paint-order: stroke fill;
`;
