import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT || 4174);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const server = http.createServer(async (request,response) => {
  try {
    if (!['GET','HEAD'].includes(request.method)) { response.writeHead(405,{'Allow':'GET, HEAD'}).end('Method not allowed'); return; }
    const pathname = decodeURIComponent(new URL(request.url,'http://localhost').pathname);
    const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    if (!/^(?:index\.html|styles\.css|favicon\.svg|(?:src|vendor)\/.+)$/.test(relative) || relative.split(/[\\/]/).includes('..')) { response.writeHead(404).end('Not found'); return; }
    const target = path.resolve(root,relative);
    if (!target.startsWith(root+path.sep) || !(await stat(target)).isFile()) { response.writeHead(404).end('Not found'); return; }
    response.writeHead(200,{'Content-Type':types[path.extname(target)] || 'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
    response.end(await readFile(target));
  } catch { response.writeHead(404).end('Not found'); }
});
server.listen(port,'127.0.0.1', () => console.log(`المعمل الكيميائي: http://localhost:${server.address().port}`));
