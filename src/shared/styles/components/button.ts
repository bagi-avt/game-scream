import { css } from '@emotion/react';

import { border, colors } from '@/shared/styles/global';

export const buttonStyle = css`
  min-height: 2.75rem;
  padding: 0.25rem 1rem;
  border: ${border};
  border-radius: 0.5rem;
  background: none;
  color: inherit;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${colors.ink};
    color: ${colors.hazard};
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  @media (max-width: 30rem) {
    padding-inline: 0.75rem;
  }
`;

export const primaryButtonStyle = css`
  ${buttonStyle};
  min-height: 3.5rem;
  background: ${colors.ink};
  color: ${colors.hazard};
  font-size: 1.625rem;

  &:hover:not(:disabled) {
    background: ${colors.red};
    color: ${colors.white};
  }
`;

export const linkButtonStyle = css`
  padding: 0;
  border: 0;
  background: none;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 0.2em;
  cursor: pointer;

  &:hover {
    color: ${colors.red};
  }
`;
