// Serves the finished web app from one folder, as a real host would.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';

const [folder = 'dist', port = '8099'] = process.argv.slice(2);
const root = resolve(folder);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.ttf': 'font/ttf',
  '.wasm': 'application/wasm',
};
const isFile = (path) => path.startsWith(root + sep) && existsSync(path) && statSync(path).isFile();

// Expo builds either one page for the whole app ("single") or one file for each page ("static").
// An address without its own file gets "+not-found.html" in a static app, and the app itself in a single one.
if (!existsSync(join(root, 'index.html'))) {
  console.error(`No index.html in ${root}. Build the app first: npm run e2e`);
  process.exit(1);
}
const fallback = ['+not-found.html', 'index.html'].map((name) => join(root, name)).find(isFile);

createServer((request, response) => {
  const path = join(root, decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname));
  const file = [path, `${path}.html`, join(path, 'index.html')].find(isFile) ?? fallback;
  response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
}).listen(Number(port), '127.0.0.1');
