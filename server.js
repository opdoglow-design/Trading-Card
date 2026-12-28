/* =========================================================
   PITCH KINGS — Localhost-only static server (zero dependencies)
   Run with: node server.js   (or npm start)
   ========================================================= */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  try {
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    if (urlPath === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, name: 'Pitch Kings' }));
      return;
    }

    let rel = urlPath === '/' ? '/index.html' : urlPath;
    const filePath = path.resolve(ROOT, '.' + rel);
    if (!filePath.startsWith(ROOT + path.sep) && filePath !== ROOT) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('Forbidden');
      return;
    }

    fs.stat(filePath, (err, stat) => {
      if (err || !stat.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-store'
      });
      fs.createReadStream(filePath).pipe(res);
    });
  } catch (e) {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('Bad request');
  }
});

server.on('error', err => {
  console.error('Server error:', err.message);
  process.exit(1);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('');
  console.log('  ⚽ PITCH KINGS — Football Card Vault');
  console.log(`  ▶ Play here: http://localhost:${PORT}`);
  console.log('  🔒 Localhost only (bound to 127.0.0.1 — not exposed to your network)');
  console.log('  Press Ctrl+C to stop.');
  console.log('');
});

// Also listen on IPv6 loopback if available so "localhost" always resolves here.
try {
  const server6 = http.createServer(server.listeners('request')[0]);
  server6.on('error', () => { /* IPv6 loopback not available — IPv4 is fine */ });
  server6.listen(PORT, '::1');
} catch (_) { /* ignore */ }
