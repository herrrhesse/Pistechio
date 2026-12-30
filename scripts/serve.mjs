// Tiny static server for local use: npm start, then open the printed address on any device on the same Wi-Fi.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { ROOT, RESORTS } from './lib/paths.mjs';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.pdf': 'application/pdf' };
export function serve(port = 8080, host = '0.0.0.0', resorts = RESORTS, tidy = false) { // tidy: send /index.html on to /, as many web hosts do
  const s = http.createServer((q, r) => {
    let f, home = ROOT; try { let u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (u.startsWith('/resorts/')) { home = resorts; u = u.slice(9); } f = path.normalize(path.join(home, u)); } catch { r.writeHead(400).end(); return; }
    if ((f !== home && !f.startsWith(home + path.sep)) || /(^|\/)(\.|node_modules)/.test(path.relative(home, f))) { r.writeHead(404).end(); return; }
    if (tidy && path.basename(f) === 'index.html' && fs.existsSync(f)) { r.writeHead(308, { location: './' }).end(); return; }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    fs.readFile(f, (e, b) => { if (e) return r.writeHead(404).end('Not found'); r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-cache' }).end(b); });
  });
  return new Promise((ok, no) => s.once('error', no).listen(port, host, () => ok(s)));
}
if (process.argv[1] && path.resolve(process.argv[1]).endsWith('serve.mjs')) {
  const port = +(process.env.PORT ?? 8080); await serve(port);
  console.log(`http://localhost:${port}`); for (const a of Object.values(os.networkInterfaces()).flat()) if (a.family === 'IPv4' && !a.internal) console.log(`http://${a.address}:${port}`);
}
