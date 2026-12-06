// Tiny local server for PSL Council (Node.js only, NOT for Cloudflare). No dependencies: run `node server.js`.
// It only serves the files in ./public; the page talks to OpenRouter directly.
// On Cloudflare the same ./public folder is served by wrangler.jsonc instead.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const ROOT = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
let port = Number(process.env.PORT) || 8787;

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, path.normalize(p));
  if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE' && port < 8800) { port++; server.listen(port, 'localhost'); }
  else { console.error(e.message); process.exit(1); }
});

server.on('listening', () => {
  const url = `http://localhost:${port}/`;
  console.log(`PSL Council is running at ${url}`);
  console.log('Keep this window open while you use it. Press Ctrl+C to stop.');
  if (!process.argv.includes('--no-open')) {
    const cmd = process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
    exec(cmd);
  }
});

server.listen(port, 'localhost');
