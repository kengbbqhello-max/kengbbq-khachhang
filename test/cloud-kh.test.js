import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { parseCsv, surveyRows } from '../src/cloud/app.js';
import { createCloudApp } from './cloud-env.js';

const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10), ago = n => new Date(Date.parse(today) - n * 86400e3).toISOString().slice(0, 10);
const dmy = d => d.split('-').reverse().join('/');
const CSV = 'h\n' + [['Kẻng Hòa Hưng', 5, 'Ngon lắm'], ['Kẻng Hòa Hưng', 3, 'Hơi chậm, "xin lỗi"'], ['Kẻng Xô Viết', 4, ''], ['Kẻng Lạ', 5, '']]
  .map(([b, o, c]) => `"${dmy(ago(1))} 12:00:00","${b}",,Nam,25-35,${Array(12).fill(o).join(',')},${o},${o},${o},"${c.replace(/"/g, '""')}"`).join('\n');

async function boot() {
  const nv = { feedback: [{ branch_id: 1, date: ago(1), kind: 'Chê', category: 'Đồ ăn', content: 'Dai', solution: '', thanked: false, author: 'A' }, { branch_id: 1, date: ago(1), kind: 'Khen', category: 'Nhân viên', content: 'Tốt', solution: '', thanked: false, author: 'A' }, { branch_id: 2, date: ago(1), kind: 'Chê', category: 'Đồ ăn', content: 'Nhạt', solution: 'Đã xin lỗi', thanked: true, author: 'B' }],
    stats: [{ branch_id: 1, date: ago(1), revenue: 1000000, tables: 10, guests: 30 }, { branch_id: 2, date: ago(1), revenue: 500000, tables: 5, guests: 10 }, { branch_id: 1, date: ago(9), revenue: 200000, tables: 2, guests: 4 }] };
  const seen = [];
  const fakeNv = http.createServer((req, res) => { seen.push(req.headers['x-sync-secret']); res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(nv)); });
  await new Promise(r => fakeNv.listen(0, r));
  const seed = async ({ run, hashPw }) => { await run("insert into kh_branches (id, name, sheet_name) values (1, 'Kẻng BBQ Quận 1', 'Kẻng Hòa Hưng'), (2, 'Kẻng BBQ Quận 3', 'Kẻng Xô Viết')"); const pw = await hashPw('demo1234');
    for (const [u, r, b] of [['ql1', 'quanly', 1], ['ql2', 'quanly', 2], ['cskh', 'cskh', null], ['lead', 'lead', 1]]) await run('insert into kh_users (username, name, role, pass, branch_id) values (?,?,?,?,?)', u, u, r, pw, b); };
  const { server, db } = await createCloudApp({ seed, syncSecret: 'sec', nvUrl: `http://localhost:${fakeNv.address().port}`, sheetText: async () => CSV });
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}`;
  const client = () => { let cookie = ''; return async (method, p, body, headers = {}) => { const res = await fetch(base + p, { method, headers: { 'Content-Type': 'application/json', cookie, ...headers }, body: body ? JSON.stringify(body) : undefined }); const sc = res.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0]; return { status: res.status, data: await res.json().catch(() => ({})) }; }; };
  const sync = (body, secret = 'sec') => fetch(base + '/internal/sync', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Sync-Secret': secret }, body: JSON.stringify(body) });
  return { client, sync, seen, close: () => { server.closeAllConnections(); server.close(); fakeNv.closeAllConnections(); fakeNv.close(); db.close(); } };
}
const login = async (c, u) => c('POST', '/api/auth/login', { username: u, password: 'demo1234' });

test('đọc CSV có ngoặc kép, dòng thiếu ngày bị bỏ', () => {
  assert.deepEqual(parseCsv('a,"b,c"\n"x ""y""",z\n'), [['a', 'b,c'], ['x "y"', 'z']]);
  const rows = surveyRows(CSV); assert.equal(rows.length, 4); assert.equal(rows[1].comment, 'Hơi chậm, "xin lỗi"'); assert.equal(rows[0].scores.length, 12); assert.equal(rows[0].date, ago(1));
});

test('cần đăng nhập; quản lý chi nhánh chỉ thấy chi nhánh mình', async () => {
  const { client, close } = await boot(), ql = client(), admin = client();
  assert.equal((await ql('GET', '/api/auth/me')).status, 401);
  assert.equal((await ql('POST', '/api/auth/login', { username: 'ql1', password: 'sai' })).status, 401);
  await login(ql, 'ql1'); await login(admin, 'admin');
  const q = `from=${ago(30)}&to=${today}`;
  const mine = (await ql('GET', `/api/stats?${q}`, null, { 'X-Branch': '2' })).data; // cố xem chi nhánh khác: vẫn chỉ ra chi nhánh 1
  assert.deepEqual(mine.list.map(r => r.branch_id), [1, 1]); assert.equal(mine.total.revenue, 1200000);
  assert.deepEqual((await admin('GET', `/api/stats?${q}`)).data.list.map(r => r.branch_id).sort(), [1, 1, 2]);
  assert.equal((await admin('GET', `/api/stats?${q}`, null, { 'X-Branch': '2' })).data.total.revenue, 500000);
  assert.equal((await ql('GET', '/api/branch-map')).status, 403);
  close();
});

test('booking: thêm, sửa, đổi trạng thái; chi nhánh khác không đụng được; CSKH chỉ thêm', async () => {
  const { client, close } = await boot(), ql1 = client(), ql2 = client(), cskh = client(), admin = client();
  await login(ql1, 'ql1'); await login(ql2, 'ql2'); await login(cskh, 'cskh'); await login(admin, 'admin');
  const add = await ql1('POST', '/api/bookings', { branch_id: 2, date: today, time: '19:00', name: 'Khách A', phone: '0901234567', guests: 4 }); // branch_id bị bỏ qua, luôn là chi nhánh 1
  assert.equal(add.status, 200); const id = add.data.id;
  assert.equal((await ql1('GET', `/api/bookings?from=${today}&to=${today}`)).data.find(b => b.id === id).branch_id, 1);
  assert.equal((await ql2('POST', `/api/bookings/${id}/status`, { status: 'huy' })).status, 404);
  assert.equal((await ql1('POST', '/api/bookings', { date: today, time: '25:00', name: 'X', phone: '0901234567', guests: 2 })).status, 400);
  assert.equal((await ql1('POST', '/api/bookings', { date: today, time: '19:00', name: 'X', phone: 'abc', guests: 2 })).status, 400);
  assert.equal((await admin('POST', '/api/bookings', { date: today, time: '19:00', name: 'X', phone: '0901234567', guests: 2 })).status, 400); // chuỗi phải chọn chi nhánh
  const adm = await admin('POST', '/api/bookings', { branch_id: 2, date: today, time: '20:00', name: 'Khách B', phone: '0912345678', guests: 6 }); assert.equal(adm.status, 200);
  assert.equal((await cskh('POST', '/api/bookings', { branch_id: 1, id, date: today, time: '20:30', name: 'Khách A', phone: '0901234567', guests: 5 })).status, 403); // CSKH chỉ thêm, không sửa
  assert.equal((await cskh('POST', '/api/bookings', { branch_id: 1, date: today, time: '20:30', name: 'Khách C', phone: '0901234567', guests: 5 })).status, 200);
  assert.equal((await cskh('POST', `/api/bookings/${id}/status`, { status: 'daden' })).status, 200); // CSKH đổi được trạng thái
  assert.equal((await ql1('POST', `/api/bookings/${id}/status`, { status: 'xacnhan' })).status, 200);
  assert.equal((await cskh('POST', `/api/bookings/${id}/delete`)).status, 403);
  assert.equal((await ql1('POST', `/api/bookings/${id}/delete`)).status, 200);
  close();
});

test('tổng quan: gộp booking, thống kê, feedback, khảo sát theo chi nhánh', async () => {
  const { client, seen, close } = await boot(), admin = client(), ql1 = client();
  await login(admin, 'admin'); await login(ql1, 'ql1');
  await admin('POST', '/api/bookings', { branch_id: 1, date: today, time: '19:00', name: 'A', phone: '0901234567', guests: 4 });
  await admin('POST', '/api/bookings', { branch_id: 2, date: today, time: '19:00', name: 'B', phone: '0901234567', guests: 6 });
  const all = (await admin('GET', '/api/dashboard?days=7')).data;
  assert.ok(seen.every(s => s === 'sec')); assert.deepEqual(all.errors, []);
  assert.equal(all.stats.cur.revenue, 1500000); assert.equal(all.stats.cur.guests, 40); assert.equal(all.stats.prev.revenue, 200000);
  assert.equal(all.feedback.che, 2); assert.equal(all.feedback.che_open, 1); assert.equal(all.feedback.khen, 1);
  assert.equal(all.survey.cur.n, 3); assert.equal(all.survey.cur.overall, 4); // 5, 3, 4 (chi nhánh lạ không tính)
  assert.equal(all.booking.today.count, 2); assert.equal(all.booking.today.guests, 10); assert.equal(all.booking.pending, 2);
  assert.equal(all.compare.length, 2);
  const one = (await ql1('GET', '/api/dashboard?days=7')).data;
  assert.equal(one.stats.cur.revenue, 1000000); assert.equal(one.survey.cur.n, 2); assert.equal(one.compare.length, 0); assert.equal(one.survey.low.length, 1);
  const sv = (await admin('GET', `/api/survey?from=${ago(30)}&to=${today}`)).data; assert.deepEqual(sv.unmatched, ['Kẻng Lạ']);
  close();
});

test('đồng bộ từ hub: sai khóa bị chặn, tạo tài khoản CSKH, chi nhánh mới', async () => {
  const { client, sync, close } = await boot();
  assert.equal((await sync({ branches: [] }, 'sai')).status, 403);
  assert.equal((await sync({ branches: [{ id: 3, name: 'Kẻng BBQ Quận 7' }], account: { username: 'cs7', name: 'CS Q7', password: 'matkhau1', branch_id: 3, role: 'cskh' } })).status, 200);
  assert.equal((await sync({ branches: [], account: { username: 'cs8', name: 'X', password: '123', branch_id: 3 } })).status, 400);
  const c = client(); assert.equal((await c('POST', '/api/auth/login', { username: 'cs7', password: 'matkhau1' })).status, 200);
  const me = (await c('GET', '/api/auth/me')).data; assert.equal(me.user.role, 'cskh'); assert.equal(me.user.branch_id, 3);
  assert.equal((await sync({ branches: [], account: { username: 'ld7', name: 'Lead Q7', password: 'matkhau1', branch_id: 3, role: 'lead' } })).status, 200);
  const l = client(); await l('POST', '/api/auth/login', { username: 'ld7', password: 'matkhau1' }); assert.equal((await l('GET', '/api/auth/me')).data.user.role, 'lead');
  await sync({ branches: [], account: { username: 'cs7', name: 'CS Q7', active: false, branch_id: 3, role: 'cskh' } });
  assert.equal((await c('GET', '/api/auth/me')).status, 401);
  close();
});

test('CSKH và Lead: booking (xem, thêm) và feedback (xem); tổng quan, thống kê, cài đặt bị chặn', async () => {
  const { client, close } = await boot(); const q = `from=${ago(30)}&to=${today}`;
  for (const u of ['cskh', 'lead']) {
    const c = client(); await login(c, u);
    for (const p of ['/api/dashboard', `/api/stats?${q}`, '/api/branch-map']) assert.equal((await c('GET', p)).status, 403, u + ' ' + p);
    for (const p of [`/api/feedback?${q}`, `/api/survey?${q}`]) assert.equal((await c('GET', p)).status, 200, u + ' ' + p); // được xem feedback khách
    assert.equal((await c('POST', '/api/branch-map', { id: 1, sheet_name: 'x' })).status, 403);
    assert.equal((await c('GET', `/api/bookings?from=${today}&to=${today}`)).status, 200);
    assert.equal((await c('POST', '/api/bookings', { branch_id: 1, date: today, time: '19:00', name: 'K', phone: '0901234567', guests: 2 })).status, 200);
    assert.equal((await c('POST', '/api/bookings/1/status', { status: 'xacnhan' })).status, 200);
    assert.equal((await c('POST', '/api/bookings/1/delete')).status, 403);
  }
  const lead = client(); await login(lead, 'lead'); // Lead gắn chi nhánh 1: chỉ thấy booking chi nhánh 1
  assert.ok((await lead('GET', `/api/bookings?from=${today}&to=${today}`, null, { 'X-Branch': '2' })).data.every(b => b.branch_id === 1));
  close();
});
