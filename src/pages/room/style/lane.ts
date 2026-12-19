import { css } from '@emotion/react';

import { colors, playerColors } from '@/shared/styles/global';

export const laneStyle = css`
  display: grid;
  grid-template-columns: clamp(5.5rem, 22%, 12rem) 1.75rem 1fr;
  align-items: center;
  min-height: 0;
  padding-left: 0.6rem;

  li + & {
    border-top: 1px solid ${colors.shade};
  }
`;

export const laneColorStyle = (color: number) => css`
  color: ${playerColors[color]};
`;

export const looseLaneStyle = css`
  @media (max-width: 40rem) {
    grid-template: auto 1fr / 1fr auto;
    padding-top: 0.4rem;
  }
`;

export const nameStyle = css`
  overflow: hidden;
  font-size: min(1.5rem, calc(var(--lane) * 0.85));
  font-weight: 700;
  line-height: 1;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const mutedNameStyle = css`
  opacity: 0.65;
`;

export const placeStyle = css`
  font-size: min(2rem, calc(var(--lane) * 0.95));
  font-weight: 900;
  line-height: 1;
  text-align: center;
`;

export const loosePlaceStyle = css`
  @media (max-width: 40rem) {
    padding-right: 1.25rem;
    font-size: 1.5rem;
  }
`;

export const runStyle = css`
  align-self: stretch;
  min-height: 0;
  container-type: size;
  background: conic-gradient(${colors.ink} 25%, #0000 0 50%, ${colors.ink} 0 75%, #0000 0) right / 12px 12px repeat-y;
`;

export const looseRunStyle = css`
  @media (max-width: 40rem) {
    grid-column: 1 / -1;
  }
`;

export const pathStyle = css`
  --face: min(100cqh, 3rem);
  position: relative;
  height: 100%;
  margin-right: var(--face);
`;

export const graphStyle = css`
  display: block;
  width: 100%;
  height: 100%;
`;

export const graphAreaStyle = css`
  fill: currentColor;
  opacity: 0.25;
`;

export const graphLineStyle = css`
  fill: none;
  stroke: currentColor;
  stroke-width: 3px;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
`;

export const faceStyle = css`
  position: absolute;
  top: calc(50% - var(--face) / 2);
  left: calc(var(--pos, 0) * 100%);
  width: var(--face);
  height: var(--face);
  border-radius: 50%;
  background:
    radial-gradient(circle at 32% 32%, ${colors.sheet} 9%, #0000 10%),
    radial-gradient(circle at 68% 32%, ${colors.sheet} 9%, #0000 10%), currentColor;
  transform: scale(calc(0.8 + 0.2 * var(--level, 0)));
  transition:
    left 0.1s linear,
    transform 0.1s linear;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const mouthStyle = css`
  position: absolute;
  top: 50%;
  left: 32%;
  width: 36%;
  height: 42%;
  border-radius: 50%;
  background: ${colors.sheet};
  transform: scaleY(calc(0.15 + 0.85 * var(--level, 0)));
  transform-origin: top;
  transition: transform 0.1s linear;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;
