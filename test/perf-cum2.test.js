import test from 'node:test';
import assert from 'node:assert/strict';
import { createCloudApp } from './cloud-env.js';

test('Cụm 2 Khách Hàng: sc_kh giảm 1 DB query & tamper tự fallback DB', async () => {
  const { db, app, rawDb } = await createCloudApp({
    syncSecret: 'sec-kh-perf',
    seed: async ({ run }) => {
      await run("insert into kh_branches (id, name) values (1, 'Kẻng Q1')");
    },
  });
  try {
    let qCount = 0;
    const countedDb = {
      all: (...a) => { qCount++; return rawDb.all(...a); },
      get: (...a) => { qCount++; return rawDb.get(...a); },
      run: (...a) => { qCount++; return rawDb.run(...a); },
      insert: (...a) => { qCount++; return rawDb.insert(...a); },
      tx: fn => rawDb.tx(fn),
    };
    const loginRes = await app.handle(new Request('https://kh.test/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'demo1234' }),
    }), { db: countedDb });
    assert.equal(loginRes.status, 200);
    const cookies = loginRes.headers.getSetCookie();
    const sidC = cookies.find(c => c.startsWith('sid_kh='))?.split(';')[0];
    const scC = cookies.find(c => c.startsWith('sc_kh='))?.split(';')[0];
    assert.ok(sidC && scC, 'login phải cấp cả sid_kh và sc_kh');

    qCount = 0;
    const b1 = await app.handle(new Request('https://kh.test/api/bookings?from=2026-12-01&to=2026-12-31', { headers: { Cookie: sidC } }), { db: countedDb });
    assert.equal(b1.status, 200);
    const qWithout = qCount;

    qCount = 0;
    const b2 = await app.handle(new Request('https://kh.test/api/bookings?from=2026-12-01&to=2026-12-31', { headers: { Cookie: `${sidC}; ${scC}` } }), { db: countedDb });
    assert.equal(b2.status, 200);
    const qWith = qCount;
    assert.equal(qWith, qWithout - 1, `có sc_kh phải giảm 1 DB query (${qWithout} -> ${qWith})`);

    const bTamper = await app.handle(new Request('https://kh.test/api/bookings?from=2026-12-01&to=2026-12-31', { headers: { Cookie: `${sidC}; sc_kh=bad.sig` } }), { db: countedDb });
    assert.equal(bTamper.status, 200);
  } finally {
    await db.close();
  }
});
