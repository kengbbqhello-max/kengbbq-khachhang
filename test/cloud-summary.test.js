import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createCloudApp } from './cloud-env.js';

test('QL Khách Hàng /internal/summary: cần khóa, gộp booking + doanh thu + khảo sát, lọc chi nhánh, lỗi nguồn ngoài vẫn trả được', async () => {
  const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  const nv = { feedback: [{ branch_id: 1, date: today, kind: 'Chê', category: 'Đồ ăn', content: 'Dai' }], stats: [{ branch_id: 1, date: today, revenue: 1000000, tables: 10, guests: 30 }, { branch_id: 2, date: today, revenue: 500000, tables: 5, guests: 10 }] };
  const fakeNv = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(nv)); });
  await new Promise(r => fakeNv.listen(0, r));
  const seed = async ({ run }) => { for (const r of nv.stats) await run("insert into kh_cust_stats (branch_id, date, revenue, tables_n, guests, created_at) values (?,?,?,?,?,'x')", r.branch_id, r.date, r.revenue, r.tables, r.guests); await run("insert into kh_branches (id, name, sheet_name) values (1, 'Kẻng BBQ Quận 1', 'Q1'), (2, 'Kẻng BBQ Quận 3', 'Q3')");
    await run("insert into kh_bookings (branch_id, date, time, name, phone, guests, status, created_at) values (1, ?, '19:00', 'An', '0900000000', 4, 'moi', ?), (2, ?, '12:30', 'Bình', '0900000001', 2, 'khongden', ?)", today, today, today, today); };
  const { server, db } = await createCloudApp({ seed, syncSecret: 'sec', nvUrl: `http://localhost:${fakeNv.address().port}`, sheetText: async () => 'h\n' });
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}`, get = (p, secret) => fetch(base + p, { headers: secret ? { 'X-Sync-Secret': secret } : {} });
  try {
    assert.equal((await get('/internal/summary')).status, 403);
    const all = await (await get('/internal/summary?days=7', 'sec')).json(), kpi = k => all.kpis.find(x => x.label.startsWith(k)).value;
    assert.equal(all.site, 'khachhang'); assert.equal(kpi('Booking hôm nay'), 2); assert.equal(kpi('Khách đặt hôm nay'), 6); assert.equal(kpi('Doanh thu'), 1500000); assert.equal(kpi('Phản hồi'), 1);
    for (const c of all.charts) for (const s of c.series) assert.equal(s.data.length, c.labels.length);
    const one = await (await get('/internal/summary?days=7&branch=2', 'sec')).json();
    assert.equal(one.kpis.find(x => x.label.startsWith('Doanh thu')).value, 500000);
    assert.equal(one.kpis.find(x => x.label.startsWith('Tỉ lệ không đến')).value, 100);
    fakeNv.closeAllConnections(); fakeNv.close(); // QL Nhân Sự sập: vẫn trả số liệu booking, kèm cảnh báo
    const down = await (await get('/internal/summary?days=9', 'sec')).json(); // days khác nên không dính bộ nhớ tạm 15 giây
    assert.equal(down.kpis[0].value, 2); assert.ok(down.alerts.some(a => /QL Nhân Sự/.test(a.text)));
  } finally { server.closeAllConnections(); server.close(); db.close(); }
});
