import { readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { attachGame } from './game.ts';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

const files = new Map(
  readdirSync(DIST, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const path = join(entry.parentPath, entry.name);
      const url = `/${relative(DIST, path).split(sep).join('/')}`;
      return [url, { body: readFileSync(path), type: TYPES[extname(path)] ?? 'application/octet-stream' }];
    }),
);

const server = createServer((req, res) => {
  const url = (req.url ?? '/').split('?')[0] ?? '/';
  const file = files.get(url === '/' ? '/index.html' : url);
  if (!file) {
    res.writeHead(404).end();
    return;
  }
  const cache = url.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache';
  res.writeHead(200, { 'Content-Type': file.type, 'Cache-Control': cache }).end(file.body);
});

attachGame(server, Number(process.env.GAME_SPEED ?? 1));
server.listen(process.env.PORT ?? 3000, () => {
  const address = server.address();
  console.log(`http://localhost:${typeof address === 'object' ? address?.port : address}`);
});
