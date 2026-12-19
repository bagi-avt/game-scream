import { css } from '@emotion/react';

import { colors } from './colors';

export const border = `3px solid ${colors.ink}`;

export const baseStyle = css`
  @font-face {
    font-family: 'Sofia Sans Extra Condensed';
    font-weight: 400 900;
    font-display: swap;
    src: url('${import.meta.env.BASE_URL}font-cyrillic.woff2') format('woff2');
    unicode-range: U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116;
  }

  @font-face {
    font-family: 'Sofia Sans Extra Condensed';
    font-weight: 400 900;
    font-display: swap;
    src: url('${import.meta.env.BASE_URL}font-latin.woff2') format('woff2');
    unicode-range:
      U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2212;
  }

  :root {
    color-scheme: light;
    background: ${colors.hazard};
    color: ${colors.ink};
  }

  * {
    box-sizing: border-box;
    margin: 0;
  }

  body {
    font:
      500 1.375rem/1.3 'Sofia Sans Extra Condensed',
      'Arial Narrow',
      sans-serif;
  }

  button,
  input {
    font: inherit;
    color: inherit;
  }

  :focus-visible {
    outline: 3px solid ${colors.ink};
    outline-offset: 3px;
  }
`;

export const screenStyle = css`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-height: 100dvh;
  padding: max(1rem, env(safe-area-inset-top)) max(1rem, env(safe-area-inset-right))
    max(1rem, env(safe-area-inset-bottom)) max(1rem, env(safe-area-inset-left));
`;

export const narrowScreenStyle = css`
  width: min(100%, 36rem);
  margin-inline: auto;
`;
