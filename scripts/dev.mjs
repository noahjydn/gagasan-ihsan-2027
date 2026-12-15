import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';

const build = spawnSync(process.execPath,['scripts/build.mjs'],{ stdio:'inherit' });
if (build.status !== 0) process.exit(build.status ?? 1);
const dist = resolve('dist');
const prefix = '/gagasan-ihsan-2027';
const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.mjs':'text/javascript; charset=utf-8',
  '.png':'image/png', '.webp':'image/webp', '.avif':'image/avif', '.jpg':'image/jpeg',
  '.jpeg':'image/jpeg', '.xml':'application/xml', '.txt':'text/plain; charset=utf-8',
};
const server = createServer(async (request,response) => {
  const url = new URL(request.url, 'http://localhost');
  try {
    if (url.pathname === '/') {
      response.writeHead(302,{ Location:prefix + '/' }).end();
      return;
    }
    if (url.pathname !== prefix && !url.pathname.startsWith(prefix + '/')) throw new Error('Outside preview mount');
    let path = resolve(dist, '.' + decodeURIComponent(url.pathname.slice(prefix.length) || '/'));
    if (path !== dist && !path.startsWith(dist + sep)) throw new Error('Outside preview mount');
    if ((await stat(path)).isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        response.writeHead(308, { Location:url.pathname + '/' + url.search }).end();
        return;
      }
      path = resolve(path,'index.html');
    }
    const bytes = await readFile(path);
    response.writeHead(200,{'Content-Type':types[extname(path)] ?? 'application/octet-stream'}).end(bytes);
  } catch {
    response.writeHead(404,{'Content-Type':types['.html']}).end(await readFile(resolve(dist,'404.html')));
  }
});
const port = Number(process.env.IHSAN_PORT ?? 4173);
server.listen(port, '127.0.0.1', () => console.log('Preview: http://localhost:' + port + prefix + '/'));
