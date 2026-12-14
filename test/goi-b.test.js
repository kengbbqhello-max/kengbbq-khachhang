import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { edgeCacheJson } from '../src/cloud/pg.js';
import { createApp } from '../src/cloud/app.js';
import { createCloudApp } from './cloud-env.js';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

test('P1-3: tongQuan khai báo draw trước khối SWR (không còn TDZ ReferenceError)', () => {
  const src = readFileSync(join(ROOT, 'public/app.js'), 'utf8');
  const idxDraw = src.indexOf('draw = async () =>');
  const idxSwr = src.indexOf('localStorage.getItem(swrKey)');
  assert.ok(idxDraw > 0 && idxSwr > 0);
  assert.ok(idxDraw < idxSwr, 'draw phải được gán trước khối đọc SWR localStorage');
});

test('P1-5: edgeCacheJson & khachhang không cache payload lỗi (cả lạnh và SWR nền)', async () => {
  const store = new Map();
  let puts = 0;
  const prevCaches = globalThis.caches;
  globalThis.caches = {
    async open() {
      return {
        async match(req) { const v = store.get(req.url); return v ? v.clone() : undefined; },
        async put(req, res) { puts++; store.set(req.url, res.clone()); },
      };
    },
  };
  try {
    const wait = [];
    const waitUntil = p => wait.push(Promise.resolve(p));
    const req = new Request('https://kh.test/api/dashboard');

    // 1. Cold miss trả về payload lỗi -> không gọi cache.put
    const errRes = await edgeCacheJson(req, waitUntil, 'k-err', 1800, async () => ({ rows: [], error: 'HTTP 502' }), {
      swrMs: 120_000, shouldCache: x => !!x && !x.error,
    });
    await Promise.all(wait.splice(0));
    assert.equal(errRes.error, 'HTTP 502');
    assert.equal(puts, 0, 'lỗi lạnh không được ghi cache.put');

    // 2. Cold miss thành công -> cache.put 1 lần
    const okRes = await edgeCacheJson(req, waitUntil, 'k-ok', 1800, async () => ({ rows: [1, 2], error: '' }), {
      swrMs: 1, shouldCache: x => !!x && !x.error,
    });
    await Promise.all(wait.splice(0));
    assert.equal(okRes.rows.length, 2);
    assert.equal(puts, 1);

    // 3. Chờ > 1ms để kích SWR nền, loader mới bị lỗi -> KHÔNG ghi đè bản khỏe trong cache!
    await new Promise(r => setTimeout(r, 10));
    const swrHit = await edgeCacheJson(req, waitUntil, 'k-ok', 1800, async () => ({ rows: [], error: 'timeout' }), {
      swrMs: 1, shouldCache: x => !!x && !x.error,
    });
    await Promise.all(wait.splice(0));
    assert.equal(swrHit.rows.length, 2);
    assert.equal(puts, 1, 'SWR nền bị lỗi không được ghi đè cache khỏe');

    // 4. kh:sum khi nvUrl lỗi không ghi Edge Cache
    const { db, rawDb } = await createCloudApp({ syncSecret: 'sec' });
    const prevFetch = globalThis.fetch;
    globalThis.fetch = async () => { throw new Error('down'); };
    try {
      const app = createApp({ syncSecret: 'sec', nvUrl: 'https://nv.invalid', sheetText: async () => 'h\n' });
      const beforePuts = puts;
      const r = await app.handle(new Request('https://kh.test/internal/summary?days=7', { headers: { 'X-Sync-Secret': 'sec' } }), { db: rawDb, waitUntil });
      await Promise.all(wait.splice(0));
      assert.equal(r.status, 200);
      assert.equal(puts, beforePuts, 'kh:sum có cảnh báo Chưa đọc được không được ghi Edge Cache');
    } finally {
      globalThis.fetch = prevFetch;
      await db.close();
    }
  } finally {
    globalThis.caches = prevCaches;
  }
});
