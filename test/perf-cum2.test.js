import test from 'node:test';
import assert from 'node:assert/strict';
import { createCloudApp } from './cloud-env.js';
import { clearRevokeCache, syncRevocations } from '../src/cloud/session-cookie.js';

test('Cụm 2 Khách Hàng: sc_kh giảm 1 DB query & tamper tự fallback DB', async () => {
  const { db, app, pg, rawDb } = await createCloudApp({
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

    // Thu hồi phiên xuyên isolate: /internal/sync khóa admin -> POST chặn ngay 401, GET chặn sau sync
    await pg.exec('create table if not exists app_session_revokes (scope text not null, user_id int not null default 0, revoked_at bigint not null, primary key (scope, user_id))');
    const synRes = await app.handle(new Request('https://kh.test/internal/sync', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Sync-Secret': 'sec-kh-perf' },
      body: JSON.stringify({ branches: [], account: { username: 'admin', name: 'Admin', role: 'quanly', active: false } }),
    }), { db: rawDb });
    assert.equal(synRes.status, 200);
    clearRevokeCache();
    const postRev = await app.handle(new Request('https://kh.test/api/bookings', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: `${sidC}; ${scC}` },
      body: JSON.stringify({ branch_id: 1, date: '2026-12-26', time: '18:00', name: 'Khach', guests: 2 }),
    }), { db: rawDb });
    assert.equal(postRev.status, 401);
    await syncRevocations(rawDb, 'kh', { force: true });
    const getRev = await app.handle(new Request('https://kh.test/api/bookings?from=2026-12-01&to=2026-12-31', {
      headers: { Cookie: `${sidC}; ${scC}` },
    }), { db: rawDb });
    assert.equal(getRev.status, 401);
  } finally {
    await db.close();
  }
});
