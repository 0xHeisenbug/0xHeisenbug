import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { resolveFromRoot } from '../profile/lib/helpers.mjs';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8'
};

const PORT = Number(process.env.PREVIEW_PORT || 4173);
const HOST = '127.0.0.1';
const ROOT = resolveFromRoot();

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://${HOST}:${PORT}`);
    let relPath = decodeURIComponent(reqUrl.pathname);

    if (relPath === '/') {
      relPath = '/preview/index.html';
    } else if (
      relPath === '/style.css' ||
      relPath === '/preview.js' ||
      relPath === '/index.html'
    ) {
      relPath = `/preview${relPath}`;
    }

    const absPath = path.resolve(ROOT, '.' + relPath);
    if (!absPath.startsWith(ROOT)) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('Forbidden');
      return;
    }

    const data = await fs.readFile(absPath);
    const ext = path.extname(absPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[preview] Local preview running at http://${HOST}:${PORT}`);
});
