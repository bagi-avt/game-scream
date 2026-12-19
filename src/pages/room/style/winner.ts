import { css, keyframes } from '@emotion/react';

import { border, colors } from '@/shared/styles/global';

import type { Medal } from '../statusText';

const RAYS: Record<Medal, [string, string]> = {
  gold: [colors.red, colors.hazard],
  silver: [colors.silver, colors.white],
  bronze: [colors.bronze, colors.sheet],
};

const spin = keyframes`
  to {
    rotate: 1turn;
  }
`;

const pulse = keyframes`
  50% {
    scale: 1.15;
  }
`;

export const raysStyle = (medal: Medal) => css`
  position: fixed;
  z-index: -1;
  inset: 0;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: calc(50% - 100vmax);
    left: calc(50% - 100vmax);
    width: 200vmax;
    height: 200vmax;
    background: repeating-conic-gradient(${RAYS[medal][0]} 0 15deg, ${RAYS[medal][1]} 0 30deg);
    animation: ${spin} 24s linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &::before {
      animation: none;
    }
  }
`;

export const winnerHeaderStyle = css`
  padding: 0.5rem;
  padding-right: 1rem;
  border: ${border};
  border-radius: 0.75rem;
  background: ${colors.hazard};
`;

export const trophyStyle = css`
  font-size: min(50vw, 100dvh - 16rem);
  line-height: 1;
  animation: ${pulse} 1.2s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const winnerStatusStyle = css`
  padding: 1rem;
  border-radius: 0.75rem;
  background: ${colors.ink};
  color: ${colors.hazard};
`;

export const hiddenStyle = css`
  display: none;
`;
