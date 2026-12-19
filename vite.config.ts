import type { Server } from 'node:http';
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

import { attachGame } from './server/game.ts';

export default defineConfig({
  base: './',
  plugins: [
    react({ jsxImportSource: '@emotion/react' }),
    {
      name: 'game-server',
      configureServer: ({ httpServer }) => {
        if (httpServer) attachGame(httpServer as Server);
      },
    },
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
