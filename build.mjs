// Dựng dist cho Cloudflare Pages (project kengbbq-khachhang): node build.mjs.
// Bundle + tree-shake app.js (gộp core.js + icons.js, cắt dead code), gộp CSS, hash asset, sinh robots.txt & Service Worker (sw.js).
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync, readFileSync, readdirSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { extname, basename, join, resolve } from 'node:path';
import { build, transformSync } from 'esbuild';

rmSync('dist', { recursive: true, force: true }); mkdirSync('dist/assets', { recursive: true });
cpSync('public', 'dist', { recursive: true });

const hash8 = buf => createHash('sha256').update(buf).digest('hex').slice(0, 8);
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rootFiles = readdirSync('dist', { withFileTypes: true }).filter(d => d.isFile()).map(d => d.name);
const jsFiles = rootFiles.filter(f => f.endsWith('.js'));
const cssFiles = rootFiles.filter(f => f.endsWith('.css'));
const htmlFiles = rootFiles.filter(f => f.endsWith('.html'));

const bundledIn = new Set(['core.js', 'icons.js', 'tet-motion.js']);
const lazyJs = jsFiles.filter(f => f !== 'app.js' && !bundledIn.has(f));
const externalLazy = lazyJs.map(f => '/' + f);

const bundledRes = await build({
  entryPoints: [join('dist', 'app.js')],
  bundle: true, minify: true, format: 'esm', target: 'es2022', write: false,
  external: externalLazy,
  plugins: [{
    name: 'root-abs',
    setup(b) {
      b.onResolve({ filter: /^\/(core|icons|tet-motion)\.js$/ }, a => ({ path: resolve('dist', a.path.slice(1)) }));
    },
  }],
});

const contents = new Map([
  ['app.js', bundledRes.outputFiles[0].text],
  ...lazyJs.map(f => [f, transformSync(readFileSync(join('dist', f), 'utf8'), { loader: 'js', minify: true, target: 'es2022' }).code]),
]);
const outJsFiles = ['app.js', ...lazyJs];
const applyMap = (text, map) => {
  let out = text;
  for (const [oldUrl, newUrl] of map) {
    out = out.replace(new RegExp(`(['"\\(])${escRe(oldUrl)}(['"\\)])`, 'g'), `$1${newUrl}$2`);
  }
  return out;
};
let finalMap = new Map(outJsFiles.map(f => ['/' + f, '/' + f]));
let finalContents = new Map(contents);
let converged = false;
for (let pass = 0; pass < 8; pass++) {
  const nextContents = new Map();
  const nextMap = new Map();
  for (const f of outJsFiles) {
    const out = applyMap(contents.get(f), finalMap);
    const ext = extname(f), base = basename(f, ext);
    nextContents.set(f, out);
    nextMap.set('/' + f, `/assets/${base}.${hash8(out)}${ext}`);
  }
  const same = [...nextMap].every(([k, v]) => finalMap.get(k) === v);
  finalMap = nextMap;
  finalContents = nextContents;
  if (same) { converged = true; break; }
}
if (!converged) throw new Error('Không hội tụ hash asset sau 8 lượt (có import vòng tròn?)');

const writtenAssets = new Set();
for (const f of outJsFiles) {
  const newUrl = finalMap.get('/' + f);
  writeFileSync(join('dist', newUrl.slice(1)), finalContents.get(f));
  writtenAssets.add(newUrl);
}
for (const f of jsFiles) unlinkSync(join('dist', f));

const cssRaw = new Map(cssFiles.map(f => [f, readFileSync(join('dist', f), 'utf8')]));
const cssBundles = new Map();
const cssLinkRe = /(?:<link\s+rel=["']stylesheet["']\s+href=["']\/([^"'/?#]+\.css)["']\s*\/?>\s*)+/gi;
const bundleCssInHtml = (html, label) => html.replace(cssLinkRe, block => {
  const hrefs = [...block.matchAll(/href=["']\/([^"'/?#]+\.css)["']/gi)].map(m => m[1]);
  const key = hrefs.join('+');
  if (!cssBundles.has(key)) {
    for (const h of hrefs) if (!cssRaw.has(h)) throw new Error(`Thiếu file CSS /${h} trong ${label}`);
    const min = transformSync(hrefs.map(h => cssRaw.get(h)).join('\n'), { loader: 'css', minify: true }).code;
    const name = hrefs.length === 1 ? basename(hrefs[0], '.css') : 'app';
    const url = `/assets/${name}.${hash8(min)}.css`;
    writeFileSync(join('dist', url.slice(1)), min);
    writtenAssets.add(url);
    cssBundles.set(key, { url, css: min });
  }
  return `<link rel="stylesheet" href="${cssBundles.get(key).url}">\n`;
});

const swSnippet = `<script>(()=>{const fix=()=>{try{if(!navigator.onLine)return;const k='keng-css-fix',n=Date.now(),p=Number(sessionStorage.getItem(k)||0);if(n-p<15000)return;sessionStorage.setItem(k,String(n));const go=()=>location.reload();if('caches'in window)caches.keys().then(ks=>Promise.all(ks.filter(x=>x.startsWith('keng-kh-shell-')).map(x=>caches.delete(x)))).finally(go);else go();}catch{}};document.querySelectorAll('link[rel="stylesheet"][href^="/assets/"]').forEach(l=>l.addEventListener('error',fix,{once:true}));addEventListener('load',()=>{if(!getComputedStyle(document.documentElement).getPropertyValue('--bg').trim())fix();if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').then(r=>r.update().catch(()=>{})).catch(()=>{});});const show=on=>{let b=document.getElementById('keng-off');if(!on){if(!b){b=document.createElement('div');b.id='keng-off';b.setAttribute('role','status');b.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(var(--tabbar, 68px) + env(safe-area-inset-bottom, 0px) + 12px);z-index:9999;padding:10px 14px;border-radius:12px;background:#241a12;border:1px solid rgba(232,190,103,.42);color:#FAF2E6;font:600 13px/1.3 sans-serif;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.45)';b.textContent='Mất kết nối mạng — đang giữ giao diện tạm thời';document.body.appendChild(b);}}else if(b)b.remove();};addEventListener('offline',()=>show(false));addEventListener('online',()=>show(true));if(!navigator.onLine)show(false);})();</script>`;

const oldUrls = [...jsFiles.map(f => '/' + f), ...cssFiles.map(f => '/' + f)];
const verifyText = (label, text) => {
  for (const oldUrl of oldUrls) {
    if (new RegExp(`(['"\\(])${escRe(oldUrl)}(['"\\)])`).test(text)) {
      throw new Error(`Chưa đổi hết đường dẫn ${oldUrl} trong ${label}`);
    }
  }
  for (const m of text.matchAll(/\/assets\/[A-Za-z0-9_.-]+/g)) {
    if (!writtenAssets.has(m[0]) || !existsSync(join('dist', m[0].slice(1)))) {
      throw new Error(`Thiếu file đích ${m[0]} trong ${label}`);
    }
  }
  for (const m of text.matchAll(/\/(?:vendor|fonts|img)\/[A-Za-z0-9_./-]+\.(?:js|css|wasm|woff2?|png|webp|svg|jpg|jpeg|ico)/g)) {
    if (!existsSync(join('dist', m[0].slice(1)))) {
      throw new Error(`Thiếu tài nguyên tĩnh ${m[0]} trong ${label}`);
    }
  }
};

for (const f of htmlFiles) {
  const htmlPath = join('dist', f);
  let updated = readFileSync(htmlPath, 'utf8')
    .replace(/<link\s+rel=["']modulepreload["']\s+href=["']\/(?:core|icons|tet-motion)\.js["']\s*\/?>\s*/gi, '');
  updated = applyMap(bundleCssInHtml(updated, f), finalMap);
  updated = updated.replace(/<\/body>/i, swSnippet + '\n</body>');
  writeFileSync(htmlPath, updated);
  verifyText(f, updated);
}
for (const f of cssFiles) unlinkSync(join('dist', f));
// Dọn tài nguyên không còn dùng trong dist/
if (existsSync(join('dist', 'vendor', 'gsap-bundle.js'))) unlinkSync(join('dist', 'vendor', 'gsap-bundle.js'));
if (existsSync(join('dist', 'logo.png'))) unlinkSync(join('dist', 'logo.png'));
for (const { url, css } of cssBundles.values()) verifyText(url, css);
for (const f of outJsFiles) verifyText(finalMap.get('/' + f), finalContents.get(f));

const buildHash = hash8([...writtenAssets].sort().join('|'));
const cinemaUrl = finalMap.get('/tet-cinema.js');
const assetPrecache = ['/favicon.svg', '/fonts/charm-vietnamese-700.woff2', '/fonts/charm-latin-700.woff2', '/fonts/charm-vietnamese-400.woff2', '/fonts/charm-latin-400.woff2', finalMap.get('/app.js'), ...(cinemaUrl ? [cinemaUrl] : []), ...[...cssBundles.values()].map(x => x.url)];
const activeAssets = [...writtenAssets];
writeFileSync('dist/sw.js', `const PFX='keng-kh-',SHELL=PFX+'shell-${buildHash}',ASSETS=PFX+'assets-v1',AP=${JSON.stringify(assetPrecache)},KEEP=new Set(${JSON.stringify(activeAssets)});
const isHtml=res=>(res.headers.get('content-type')||'').toLowerCase().includes('text/html');
const validAsset=(p,res)=>{if(!res||!res.ok||res.type!=='basic')return false;const ct=(res.headers.get('content-type')||'').toLowerCase();if(ct.includes('text/html'))return false;if(p.endsWith('.css'))return ct.includes('text/css');if(p.endsWith('.js'))return ct.includes('javascript');return true;};
self.addEventListener('install',e=>{e.waitUntil(Promise.all([
  caches.open(SHELL).then(async c=>{const r=await fetch(new Request('/',{cache:'reload'}));if(r.ok&&r.type==='basic'&&isHtml(r))await c.put('/',r);}),
  caches.open(ASSETS).then(async c=>{for(const u of AP){const cur=await c.match(u);if(cur&&validAsset(u,cur))continue;const r=await fetch(new Request(u,{cache:'reload'}));if(validAsset(u,r))await c.put(u,r);}})
]).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(Promise.all([
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PFX)&&k!==SHELL&&k!==ASSETS).map(k=>caches.delete(k)))),
  caches.open(ASSETS).then(async c=>{const reqs=await c.keys();await Promise.all(reqs.map(async r=>{const p=new URL(r.url).pathname;const m=await c.match(r);if((p.startsWith('/assets/')&&!KEEP.has(p))||(m&&!validAsset(p,m)))await c.delete(r);}));})
]).then(()=>self.clients.claim()));});
const isStatic=p=>p.startsWith('/assets/')||p.startsWith('/fonts/')||p.startsWith('/audio/')||p.startsWith('/vendor/')||p==='/favicon.svg'||p==='/manifest.webmanifest'||p.startsWith('/icon-')||p==='/apple-touch-icon.png';
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;const p=u.pathname;if(p.startsWith('/api/')||p.startsWith('/internal/')||p==='/sso'||p==='/sw.js')return;
if(isStatic(p)){e.respondWith(caches.open(ASSETS).then(async ca=>{const c=await ca.match(r);if(c&&validAsset(p,c))return c;if(c)await ca.delete(r);const res=await fetch(r);if(validAsset(p,res)){ca.put(r,res.clone());return res;}if(p.startsWith('/assets/')&&isHtml(res))return new Response('',{status:404,statusText:'Not Found'});return res;}));return;}
if(r.mode==='navigate'){e.respondWith(caches.open(SHELL).then(async ca=>{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),4000);try{const res=await fetch(r,{cache:'no-cache',signal:ac.signal});clearTimeout(tm);if(res.ok&&res.type==='basic'&&!res.redirected&&isHtml(res))ca.put('/',res.clone());return res;}catch{clearTimeout(tm);return (await ca.match(r))||(await ca.match('/'))||Response.error();}}));}});
`);

writeFileSync('dist/robots.txt', 'User-agent: *\nDisallow: /\n');
writeFileSync('dist/_routes.json', JSON.stringify({ version: 1, include: ['/api/*', '/internal/*', '/sso'], exclude: [] }, null, 1));
writeFileSync('wrangler.toml', `# Tạo tự động bởi build.mjs (không sửa tay, không đưa lên GitHub)
name = "kengbbq-khachhang"
pages_build_output_dir = "dist"
compatibility_date = "2026-04-01"
compatibility_flags = ["nodejs_compat"]

# Cho code chạy gần database (Supabase Singapore), đỡ mỗi truy vấn một vòng xa
[placement]
mode = "smart"

[vars]
NV_URL = "https://kengbbq-nhansu.pages.dev"

# Hyperdrive nối tới Supabase (mã cấu hình, không phải bí mật)
[[hyperdrive]]
binding = "HYPERDRIVE"
id = "070088671a13463d8c348a61fa56b50b"
`);
writeFileSync('dist/_headers', `/*
  X-Robots-Tag: noindex, nofollow
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/vendor/*
  Cache-Control: public, max-age=2592000
/audio/*
  Cache-Control: public, max-age=2592000
/favicon.svg
  Cache-Control: public, max-age=2592000
/img/*
  Cache-Control: public, max-age=2592000
/logo.png
  Cache-Control: public, max-age=2592000
/icon-*.png
  Cache-Control: public, max-age=2592000
/apple-touch-icon.png
  Cache-Control: public, max-age=2592000
/sw.js
  Cache-Control: no-cache
/*.html
  Cache-Control: public, max-age=0, must-revalidate
/
  Cache-Control: public, max-age=0, must-revalidate
`);
console.log('Đã dựng dist (' + writtenAssets.size + ' assets đã bundle/tree-shake & hash + sw.js + robots.txt)');
