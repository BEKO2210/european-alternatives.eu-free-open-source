// Minimal static server for the test run: serves dist/ under the site's base
// path, the way GitHub Pages does. Stays in the foreground, unlike
// `astro preview`, which detaches when it has no terminal.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const base = '/european-alternatives.eu-free-open-source/';
const port = Number(process.argv[2] ?? 4329);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
};

createServer((req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');
  let file = null;
  if (pathname.startsWith(base)) {
    const relative = normalize(decodeURIComponent(pathname.slice(base.length)));
    if (!relative.startsWith('..')) {
      file = join(root, relative);
      if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    }
  }
  const found = file !== null && existsSync(file) && statSync(file).isFile();
  const target = found ? file : join(root, '404.html');
  res.writeHead(found ? 200 : 404, { 'Content-Type': types[extname(target)] ?? 'application/octet-stream' });
  createReadStream(target).pipe(res);
}).listen(port, () => console.log(`dist served at http://localhost:${port}${base}`));
