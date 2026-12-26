// Chạy thử bản cloud của QL KHÁCH HÀNG ngay trên máy: npm run demo:cloud → http://localhost:3431  (admin, ql1, ql2, cskh / demo1234)
// Dùng ĐÚNG code của web thật (src/cloud) với Postgres giả lập trong bộ nhớ (PGlite); không đụng Supabase, tắt là mất.
import http from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { createCloudApp } from './test/cloud-env.js';
import { seedDemo } from './src/cloud/demo-data.js';

const { app, rawDb } = await createCloudApp({ seed: seedDemo, syncSecret: 'demo-sync-secret', nvUrl: 'http://localhost:3201' });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const assets = async r => { const p = new URL(r.url).pathname, f = join('public', normalize(p === '/' ? 'index.html' : decodeURIComponent(p)));
  return f.startsWith('public') && existsSync(f) && statSync(f).isFile() ? new Response(readFileSync(f), { headers: { 'content-type': TYPES[extname(f)] || 'application/octet-stream' } }) : new Response('Không tìm thấy', { status: 404 }); };
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const r = await app.handle(new Request('http://' + req.headers.host + req.url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }), { db: rawDb, assets });
  const headers = {}; r.headers.forEach((v, k) => { headers[k] = k === 'set-cookie' ? r.headers.getSetCookie() : v; });
  res.writeHead(r.status, headers); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(3431, () => console.log('QL KHÁCH HÀNG (bản cloud, DEMO): http://localhost:3431'));
