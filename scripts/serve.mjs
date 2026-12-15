import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const mediaTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.bin': 'application/octet-stream',
};

const builtSite = fileURLToPath(new URL('../dist/', import.meta.url));

export async function serveSite({ port = 8080, mount = '/', root = builtSite } = {}) {
  if (!mount.startsWith('/') || !mount.endsWith('/')) throw new Error('Use a mount such as / or /review/sky/.');
  const base = resolve(root);
  await stat(resolve(base, 'index.html'));
  const server = createServer(async (request, response) => {
    try {
      const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      if (!path.startsWith(mount)) throw new Error('Outside mount');
      const file = resolve(base, path.slice(mount.length) || 'index.html');
      const fromBase = relative(base, file);
      if (isAbsolute(fromBase) || fromBase === '..' || fromBase.startsWith(`..${sep}`)) throw new Error('Outside root');
      const info = await stat(file);
      if (!info.isFile()) throw new Error('Expected file');
      response.writeHead(200, {
        'Content-Type': mediaTypes[extname(file)] ?? 'text/plain; charset=utf-8',
        'Content-Length': info.size,
        'Cache-Control': 'no-cache',
      });
      if (request.method === 'HEAD') response.end();
      else createReadStream(file).on('error', () => response.destroy()).pipe(response);
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('File not found');
    }
  });
  await new Promise((ready, fail) => server.once('error', fail).listen(port, '127.0.0.1', ready));
  return { server, url: `http://localhost:${server.address().port}${mount}` };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { url } = await serveSite({
    port: Number(process.argv[2] ?? 8080), mount: process.argv[3] ?? '/', root: process.argv[4],
  });
  console.log(`Into the Paintings · ${url}`);
}
