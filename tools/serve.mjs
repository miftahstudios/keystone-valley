// A tiny static server for playing on this computer: node tools/serve.mjs [port] [folder]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(process.argv[3] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..')), port = Number(process.argv[2] || process.env.PORT || 8420);
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
http.createServer((q, r) => {
  let p; try { p = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { r.writeHead(400).end(); return; }
  const f = path.join(root, p.endsWith('/') ? p + 'index.html' : p); if (f !== root && !f.startsWith(root + path.sep)) { r.writeHead(403).end(); return; }
  fs.readFile(f, (e, b) => e ? r.writeHead(404, { 'content-type': 'text/plain' }).end('Not found') : r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }).end(b));
}).listen(port, '127.0.0.1', () => console.log(`Keystone Valley is running. Open http://localhost:${port} in a browser. Close this window to stop.`));
