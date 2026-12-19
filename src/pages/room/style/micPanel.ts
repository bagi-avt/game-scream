import { css } from '@emotion/react';

import { border, colors } from '@/shared/styles/global';

const thumbStyle = css`
  width: var(--thumb);
  height: var(--meter, 2.75rem);
  border: solid ${colors.ink};
  border-width: 0 3px;
  border-radius: 0;
  background: ${colors.hazard};
`;

export const micPanelStyle = css`
  display: grid;
  gap: 0.5rem;
`;

export const meterStyle = css`
  --thumb: 0.75rem;
  position: relative;
  height: var(--meter, 2.75rem);
  border: ${border};
  border-radius: 0.5rem;
  background: ${colors.sheet};
  overflow: hidden;
`;

export const levelStyle = css`
  position: absolute;
  inset: 0 auto 0 0;
  width: calc(var(--thumb) / 2 + (100% - var(--thumb)) * var(--level, 0));
  background: ${colors.ink};
  transition: width 0.1s linear;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const loudLevelStyle = css`
  background: ${colors.red};
`;

export const thresholdStyle = css`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  appearance: none;
  background: none;
  cursor: ew-resize;

  &::-webkit-slider-thumb {
    appearance: none;
    ${thumbStyle};
  }

  &::-moz-range-thumb {
    ${thumbStyle};
  }
`;

export const thresholdMarkStyle = css`
  ${thumbStyle};
  position: absolute;
  top: 0;
  left: calc((100% - var(--thumb)) * var(--threshold, 0));
`;

export const meterHintStyle = css`
  font-size: 1.125rem;
  line-height: 1.2;
`;
