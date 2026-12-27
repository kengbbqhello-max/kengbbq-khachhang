// QL KHÁCH HÀNG v1 (Kẻng BBQ): web admin phụ của chuỗi. Có tài khoản riêng (do KẺNG BBQ TỔNG tạo, đẩy sang /internal/sync).
//   - Booking: dữ liệu của riêng trang này (bảng bookings).
//   - Feedback từ nhân viên + Thống kê khách: ĐỌC (chỉ đọc) từ QL Nhân Sự qua /internal/khach, không sửa dữ liệu bên đó.
//   - Khảo sát khách: đọc trực tiếp Google Sheet (xuất CSV), làm mới mỗi 30 giây.
//   node server.js           → dữ liệu thật ở data/khachhang.db
//   node server.js --demo    → dữ liệu mẫu trong bộ nhớ
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { verifySso, ssoFail } from './sso.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url)), PUBLIC = path.join(ROOT, 'public');
const SHEET_ID = process.env.KH_SHEET_ID || '1KeMEageu9iJCAmSPhafEpXieKpsPnEwFmSqTORJThJU';

// ---------- tiện ích ----------
class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
const bad = (m, s = 400) => new HttpError(s, m);
const str = (v, name, max = 100, req = true) => { const s = String(v ?? '').trim(); if (req && !s) throw bad(`Thiếu ${name}`); if (s.length > max) throw bad(`${name} quá dài`); return s; };
const int = (v, name, { min = 0, max = 1e12 } = {}) => { const n = Number(v); if (!Number.isInteger(n) || n < min || n > max) throw bad(`${name} không hợp lệ`); return n; };
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const date = (v, name = 'ngày') => { if (!DATE.test(String(v)) || Number.isNaN(Date.parse(v))) throw bad(`${name} không hợp lệ`); return String(v); };
const dateStr = d => new Date(d.getTime() + 7 * 3600e3).toISOString().slice(0, 10);
const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 86400e3).toISOString().slice(0, 10);
const hashPw = pw => { const salt = crypto.randomBytes(16).toString('hex'); return salt + ':' + crypto.scryptSync(pw, salt, 32).toString('hex'); };
const checkPw = (pw, h) => { const [salt, key] = String(h).split(':'); if (!salt || !key) return false; const a = crypto.scryptSync(pw, salt, 32), b = Buffer.from(key, 'hex'); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const plain = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
const branchKey = s => plain(s).replace(/\b(keng|bbq)\b/g, '').replace(/[^a-z0-9]/g, ''); // "Kẻng Hòa Hưng" và "Kẻng BBQ Hòa Hưng" cùng khóa "hoahung"
const avg = (a, d = 2) => { const x = a.filter(v => v !== null && Number.isFinite(v)); return x.length ? Math.round(x.reduce((s, v) => s + v, 0) / x.length * 10 ** d) / 10 ** d : null; };
const sum = (rows, k) => rows.reduce((s, r) => s + (r[k] || 0), 0);
const USERNAME = /^[a-z0-9._-]{3,30}$/;
export const STATUS = ['moi', 'xacnhan', 'daden', 'khongden', 'huy'];

// ---------- khảo sát khách (Google Sheet): cột theo thứ tự của form ----------
// 0 thời gian, 1 chi nhánh, 2 đã ghé chưa, 3 giới tính, 4 độ tuổi, 5..16 mười hai tiêu chí, 17 hài lòng tổng thể, 18 quay lại, 19 giới thiệu, 20 góp ý
export const CRITERIA = [
  ['Nguyên liệu tươi ngon', 'Món ăn'], ['Hương vị đồng đều', 'Món ăn'], ['Định lượng xứng giá tiền', 'Món ăn'], ['Thực đơn đa dạng', 'Món ăn'],
  ['Nhân viên thân thiện', 'Phục vụ'], ['Chủ động hỗ trợ', 'Phục vụ'], ['Tốc độ order, lên món', 'Phục vụ'], ['Tư vấn món, khuyến mãi', 'Phục vụ'], ['Xử lý vấn đề', 'Phục vụ'],
  ['Vận hành chuyên nghiệp', 'Không gian, vận hành'], ['Không gian sạch, thoáng', 'Không gian, vận hành'], ['Bàn ghế, dụng cụ, nhà vệ sinh', 'Không gian, vận hành'],
];
export function parseCsv(text) {
  const rows = []; let row = [], c = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { row.push(c); c = ''; }
    else if (ch === '\n') { row.push(c); rows.push(row); row = []; c = ''; } else if (ch !== '\r') c += ch;
  }
  if (c || row.length) { row.push(c); rows.push(row); }
  return rows;
}
const score = v => { const n = Number(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n >= 1 && n <= 5 ? n : null; };
export function surveyRows(csv) {
  const out = [];
  for (const r of parseCsv(csv).slice(1)) {
    const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(r[0] ?? '').trim()); if (!m) continue;
    const d = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    out.push({ ts: String(r[0]).trim(), date: d, branch: String(r[1] ?? '').trim(), who: String(r[3] ?? '').trim(), age: String(r[4] ?? '').trim(), scores: CRITERIA.map((_, i) => score(r[5 + i])),
      overall: score(r[17]), back: score(r[18]), refer: score(r[19]), comment: String(r[20] ?? '').trim() });
  }
  return out;
}

export function createApp({ dbPath = ':memory:', demo = false, seed, syncSecret = '', nvUrl = 'http://localhost:3211', sheetText } = {}) {
  const db = new DatabaseSync(dbPath);
  db.exec(`create table if not exists users (id integer primary key autoincrement, username text unique not null, name text not null, role text not null default 'quanly', pass text not null, branch_id integer, active integer not null default 1);
    create table if not exists sessions (token text primary key, user_id integer not null, created_at text not null);
    create table if not exists branches (id integer primary key, name text not null, address text not null default '', active integer not null default 1, sheet_name text not null default '');
    create table if not exists bookings (id integer primary key autoincrement, branch_id integer not null, date text not null, time text not null, name text not null, phone text not null, guests integer not null, note text not null default '', status text not null default 'moi', created_by integer, created_at text not null);
    create index if not exists ix_bk on bookings (branch_id, date);
    create table if not exists cust_stats (branch_id integer not null, date text not null, revenue integer, tables_n integer, guests integer, gender text not null default '', crowd text not null default '', created_by integer, created_at text not null, primary key (branch_id, date));`);
  const q = (sql, ...a) => db.prepare(sql).all(...a), q1 = (sql, ...a) => db.prepare(sql).get(...a), run = (sql, ...a) => db.prepare(sql).run(...a);
  const now = () => new Date(), todayStr = () => dateStr(now());
  let firstAdminNote = '';
  if (!q1('select 1 from users')) {
    const pw = demo ? 'demo1234' : crypto.randomBytes(5).toString('hex');
    run("insert into users (username, name, role, pass) values ('admin', 'Quản lý chuỗi', 'quanly', ?)", hashPw(pw)); if (!demo) firstAdminNote = pw;
  }
  if (seed) seed({ run, q, q1, hashPw, addDays, today: todayStr() });

  // ---------- nguồn dữ liệu ngoài, có nhớ tạm ----------
  const cache = new Map();
  const cached = async (key, ttl, load) => { const c = cache.get(key); if (c && Date.now() - c.at < ttl) return c.v; if (c?.p) return c.p; const p = load().then(v => { cache.set(key, { at: Date.now(), v }); return v; }, e => { cache.delete(key); throw e; }); cache.set(key, { ...(c || { at: 0, v: null }), p }); return p; };
  const nvData = (from, to) => cached(`nv:${from}:${to}`, 15000, async () => {
    try {
      const res = await fetch(`${nvUrl.replace(/\/$/, '')}/internal/khach?from=${from}&to=${to}`, { headers: { 'X-Sync-Secret': syncSecret }, signal: AbortSignal.timeout(6000) });
      const d = await res.json().catch(() => ({})); if (!res.ok) throw new Error(d.error || res.status);
      return { feedback: d.feedback || [], error: '' };
    } catch (e) { return { feedback: [], error: `Chưa đọc được dữ liệu QL Nhân Sự (${e.message}). Kiểm tra trang QL Nhân Sự đang chạy và cùng khóa SYNC_SECRET.` }; }
  });
  let sheetState = { rows: [], at: 0, error: '' };
  const sheet = () => cached('sheet', 30000, async () => {
    try {
      const text = sheetText ? await sheetText() : await (async () => { const r = await fetch(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv`, { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })();
      sheetState = { rows: surveyRows(text), at: Date.now(), error: '' };
    } catch (e) { sheetState = { ...sheetState, error: `Chưa đọc được Google Sheet (${e.message}). Sheet cần để chế độ "Bất kỳ ai có đường liên kết đều xem được". Đang hiện dữ liệu lần đọc trước.` }; }
    return sheetState;
  });

  const statsBetween = (from, to) => q('select * from cust_stats where date between ? and ? order by date desc', from, to).map(x => ({ branch_id: x.branch_id, date: x.date, revenue: x.revenue, tables: x.tables_n, guests: x.guests, gender: x.gender, crowd: x.crowd }));

  // ---------- phiên đăng nhập, quyền ----------
  const parseCookie = h => Object.fromEntries(String(h || '').split(';').map(s => s.trim().split('=')).filter(x => x[0]).map(([k, ...v]) => [k, v.join('=')]));
  const userFrom = req => { const t = parseCookie(req.headers.cookie).sid_kh; return t ? q1('select u.* from sessions s join users u on u.id = s.user_id where s.token = ? and u.active = 1', t) : null; };
  const pub = u => ({ id: u.id, username: u.username, name: u.name, role: u.role, branch_id: u.branch_id ?? null });
  const activeBranches = () => q('select id, name, address, sheet_name from branches where active = 1 order by id');
  // Chi nhánh được xem: tài khoản gắn chi nhánh chỉ thấy chi nhánh đó; tài khoản chuỗi chọn một chi nhánh hoặc "all".
  const scopeIds = (user, req, query) => {
    const all = activeBranches().map(b => b.id); if (user.branch_id) return all.includes(user.branch_id) ? [user.branch_id] : [];
    const pick = String(req.headers['x-branch'] || query.branch || 'all'); if (pick === 'all') return all;
    const id = Number(pick); if (!all.includes(id)) throw bad('Chi nhánh không hợp lệ'); return [id];
  };
  const writeBranch = (user, body) => { const id = user.branch_id || Number(body.branch_id); if (!id || !q1('select 1 from branches where id = ? and active = 1', id)) throw bad('Hãy chọn chi nhánh'); return id; };
  const isChain = u => !u.branch_id && u.role === 'quanly';
  // CSKH và Lead: chỉ vào Booking (xem, thêm, đổi trạng thái; không sửa, không xóa) và Feedback khách (xem). Dữ liệu khác (tổng quan, thống kê, cài đặt) bị chặn ở máy chủ.
  const full = u => { if (u.role !== 'quanly') throw bad('Tài khoản này chỉ xem, thêm và đổi trạng thái booking, xem feedback khách', 403); return u; };
  // Thống kê khách: Quản lý và Lead được xem, nhập, sửa, xóa.
  const statUser = u => { if (u.role !== 'quanly' && u.role !== 'lead') throw bad('Tài khoản này không xem được thống kê khách', 403); return u; };
  const keyOf = b => branchKey(b.sheet_name || b.name);
  const surveyFor = (rows, branches, ids) => { const keys = new Set(branches.filter(b => ids.includes(b.id)).map(keyOf)); return rows.filter(r => keys.has(branchKey(r.branch))); };

  // ---------- tính toán ----------
  const sumStats = rows => { const full = rows.filter(r => r.revenue !== null && r.tables && r.guests); const fr = sum(full, 'revenue'), fg = sum(full, 'guests');
    return { days: rows.length, revenue: sum(rows, 'revenue'), tables: sum(rows, 'tables'), guests: sum(rows, 'guests'), per_guest_rev: fg ? Math.round(fr / fg) : null }; };
  const surveySummary = rows => ({ n: rows.length, overall: avg(rows.map(r => r.overall)), back: avg(rows.map(r => r.back)), refer: avg(rows.map(r => r.refer)),
    happy_pct: rows.filter(r => r.overall !== null).length ? Math.round(rows.filter(r => r.overall >= 4).length / rows.filter(r => r.overall !== null).length * 100) : null,
    criteria: CRITERIA.map(([name, group], i) => ({ name, group, avg: avg(rows.map(r => r.scores[i])) })) });
  const surveyItem = (r, bname = '') => ({ ts: r.ts, date: r.date, branch: bname || r.branch, who: r.who, age: r.age, overall: r.overall, back: r.back, refer: r.refer, comment: r.comment });
  const branchName = (branches, r) => branches.find(b => keyOf(b) === branchKey(r.branch))?.name || r.branch;

  async function dashboard(user, req, query) {
    const days = [7, 30, 90].includes(Number(query.days)) ? Number(query.days) : 7, t = todayStr(), from = addDays(t, -(days - 1)), pFrom = addDays(from, -days), pTo = addDays(from, -1);
    const ids = scopeIds(user, req, query), branches = activeBranches(), inIds = b => ids.includes(b.id);
    const [nv, sh] = await Promise.all([nvData(pFrom, t), sheet()]);
    const stats = statsBetween(pFrom, t).filter(r => ids.includes(r.branch_id)), fb = nv.feedback.filter(r => ids.includes(r.branch_id));
    const cur = stats.filter(r => r.date >= from), prev = stats.filter(r => r.date <= pTo);
    const series = Array.from({ length: days }, (_, i) => { const d = addDays(from, i), rs = cur.filter(r => r.date === d); return { date: d, revenue: sum(rs, 'revenue'), guests: sum(rs, 'guests') }; });
    const fbCur = fb.filter(r => r.date >= from), che = fbCur.filter(r => r.kind === 'Chê');
    const inQ = ids.length ? `(${ids.join(',')})` : '(0)', bk = q(`select * from bookings where branch_id in ${inQ} and date between ? and ? order by date, time`, pFrom, addDays(t, 7));
    const day = d => { const r = bk.filter(b => b.date === d && b.status !== 'huy'); return { date: d, count: r.length, guests: sum(r, 'guests') }; };
    const upcoming = Array.from({ length: 7 }, (_, i) => day(addDays(t, i))), done = bk.filter(b => b.date >= from && b.date <= t && (b.status === 'daden' || b.status === 'khongden'));
    const allSurvey = surveyFor(sh.rows, branches, ids), sCur = allSurvey.filter(r => r.date >= from), sPrev = allSurvey.filter(r => r.date >= pFrom && r.date <= pTo);
    const compare = ids.length > 1 ? branches.filter(inIds).map(b => {
      const st = sumStats(stats.filter(r => r.branch_id === b.id && r.date >= from)), f = fbCur.filter(r => r.branch_id === b.id), sv = surveySummary(surveyFor(sh.rows, branches, [b.id]).filter(r => r.date >= from));
      return { id: b.id, name: b.name, revenue: st.revenue, guests: st.guests, per_guest_rev: st.per_guest_rev, upcoming: bk.filter(x => x.branch_id === b.id && x.date >= t && x.status !== 'huy').length,
        khen: f.filter(r => r.kind === 'Khen').length, che: f.filter(r => r.kind === 'Chê').length, che_open: f.filter(r => r.kind === 'Chê' && !r.solution).length, survey_n: sv.n, survey_overall: sv.overall };
    }) : [];
    return { days, from, to: t, errors: [nv.error, sh.error].filter(Boolean),
      booking: { today: day(t), tomorrow: day(addDays(t, 1)), upcoming, pending: bk.filter(b => b.date >= t && b.status === 'moi').length, no_show_pct: done.length ? Math.round(done.filter(b => b.status === 'khongden').length / done.length * 100) : null },
      stats: { cur: sumStats(cur), prev: sumStats(prev), series },
      feedback: { khen: fbCur.filter(r => r.kind === 'Khen').length, che: che.length, dong_gop: fbCur.filter(r => r.kind === 'Đóng góp').length, che_open: che.filter(r => !r.solution).length,
        recent_che: che.slice(0, 5).map(r => ({ ...r, branch: branches.find(b => b.id === r.branch_id)?.name || '' })) },
      survey: { cur: surveySummary(sCur), prev_overall: surveySummary(sPrev).overall, low: sCur.filter(r => r.overall !== null && r.overall <= 3).slice(-5).reverse().map(r => surveyItem(r, branchName(branches, r))),
        comments: sCur.filter(r => r.comment).slice(-5).reverse().map(r => surveyItem(r, branchName(branches, r))), fetched_at: sh.at },
      compare };
  }

  // ---------- API ----------
  const routes = [];
  const R = (method, pattern, fn, open = false) => routes.push({ method, re: new RegExp('^' + pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), fn, open });
  const khHint = () => (demo ? 'Tài khoản demo: admin (cả chuỗi), ql1 (Quận 1), ql2 (Quận 3), cskh (NV CSKH, cả chuỗi), lead (Lead Quận 1) · Mật khẩu: demo1234' : '');
  const khMe = user => ({ user: pub(user), chain: isChain(user), branches: user.branch_id ? activeBranches().filter(b => b.id === user.branch_id) : activeBranches() });
  R('GET', '/api/auth/hint', () => ({ hint: khHint() }), true);
  R('GET', '/api/auth/session', ({ user }) => (user ? { authenticated: true, ...khMe(user) } : { authenticated: false, user: null, hint: khHint() }), true);
  R('POST', '/api/auth/login', ({ body }, res) => {
    const u = q1('select * from users where username = ?', String(body.username ?? '').trim().toLowerCase());
    if (!u || !u.active || !checkPw(String(body.password ?? ''), u.pass)) throw bad('Sai tên đăng nhập hoặc mật khẩu', 401);
    const token = crypto.randomBytes(24).toString('hex'); run('insert into sessions values (?, ?, ?)', token, u.id, now().toISOString());
    res.setHeader('Set-Cookie', `sid_kh=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${30 * 86400}`); return { ok: true };
  }, true);
  R('POST', '/api/auth/logout', ({ req }, res) => { const t = parseCookie(req.headers.cookie).sid_kh; if (t) run('delete from sessions where token = ?', t); res.setHeader('Set-Cookie', 'sid_kh=; HttpOnly; Path=/; Max-Age=0'); return { ok: true }; }, true);
  R('GET', '/api/auth/me', ({ user }) => khMe(user));
  R('POST', '/api/auth/password', ({ user, body }) => {
    if (!checkPw(String(body.old_password ?? ''), user.pass)) throw bad('Mật khẩu hiện tại không đúng', 403); const n = String(body.new_password ?? ''); if (n.length < 6) throw bad('Mật khẩu mới tối thiểu 6 ký tự');
    run('update users set pass = ? where id = ?', hashPw(n), user.id); return { ok: true };
  });
  R('GET', '/api/dashboard', c => dashboard(full(c.user), c.req, c.query));

  // Số liệu tổng hợp chỉ-đọc cho Dashboard Tổng của KẺNG BBQ TỔNG (GET /internal/summary, khóa SYNC_SECRET). Định dạng chung: kpis / charts / tables / alerts.
  async function khSummary(days, branch) {
    const today = todayStr(), from = addDays(today, -(days - 1)), brs = activeBranches().filter(b => !branch || b.id === branch), ids = brs.map(b => b.id), inIds = r => ids.includes(r.branch_id);
    const dates = Array.from({ length: days }, (_, i) => addDays(from, i)), bks = q('select * from bookings where date between ? and ?', from, addDays(today, 7)).filter(inIds);
    const past = bks.filter(b => b.date <= today), todays = bks.filter(b => b.date === today), upcoming = bks.filter(b => b.date > today && b.status !== 'huy');
    const [nv, sh] = await Promise.all([nvData(from, today), sheet()]), stats = statsBetween(from, today).filter(inIds), fb = nv.feedback.filter(inIds), sv = surveyFor(sh.rows, activeBranches(), ids).filter(r => r.date >= from && r.date <= today);
    const decided = past.filter(b => b.status === 'daden' || b.status === 'khongden'), noShow = decided.length ? Math.round(decided.filter(b => b.status === 'khongden').length / decided.length * 100) : null;
    const per = (rows, f) => dates.map(d => rows.filter(r => r.date === d).reduce((s, r) => s + f(r), 0)), overall = avg(sv.map(r => r.overall)), bad = fb.filter(f => f.kind === 'Chê');
    const hours = Array.from({ length: 14 }, (_, i) => i + 10), alerts = [];
    if (noShow !== null && noShow >= 20) alerts.push({ level: 'warn', text: `Tỉ lệ khách không đến ${noShow}% trong ${days} ngày` });
    if (overall !== null && overall < 4) alerts.push({ level: 'bad', text: `Điểm hài lòng khách ${overall}/5, dưới mức 4` });
    if (bad.length >= 3) alerts.push({ level: 'warn', text: `${bad.length} phản hồi "Chê" trong ${days} ngày` });
    if (nv.error) alerts.push({ level: 'warn', text: 'Chưa đọc được feedback từ QL Nhân Sự' });
    if (sh.error) alerts.push({ level: 'warn', text: 'Chưa đọc được khảo sát Google Sheet' });
    return { site: 'khachhang', alerts,
      kpis: [{ label: 'Booking hôm nay', value: todays.length }, { label: 'Khách đặt hôm nay', value: sum(todays, 'guests') }, { label: 'Booking 7 ngày tới', value: upcoming.length }, { label: 'Tỉ lệ không đến', value: noShow, fmt: '%' },
        { label: `Doanh thu (${days} ngày)`, value: sum(stats, 'revenue'), fmt: 'vnd' }, { label: `Lượt khách (${days} ngày)`, value: sum(stats, 'guests') }, { label: 'Điểm hài lòng', value: overall }, { label: 'Phản hồi "Chê"', value: bad.length }],
      charts: [
        { title: 'Doanh thu theo ngày', type: 'bar', labels: dates, series: [{ name: 'Doanh thu', data: per(stats, r => r.revenue || 0) }] },
        { title: 'Booking theo ngày', type: 'bar', labels: dates, series: [{ name: 'Booking', data: per(past, () => 1) }] },
        { title: 'Booking theo khung giờ', type: 'bar', labels: hours.map(h => h + 'h'), series: [{ name: 'Booking', data: hours.map(h => past.filter(b => Number(b.time.slice(0, 2)) === h).length) }] },
        { title: 'Điểm hài lòng theo ngày', type: 'line', labels: dates, series: [{ name: 'Điểm', data: dates.map(d => avg(sv.filter(r => r.date === d).map(r => r.overall)) ?? 0) }] }],
      tables: [
        { title: 'Booking hôm nay', cols: ['Giờ', 'Khách', 'Số khách', 'Chi nhánh', 'Trạng thái'], rows: todays.sort((a, b) => a.time.localeCompare(b.time)).map(b => [b.time, b.name, b.guests, brs.find(x => x.id === b.branch_id)?.name || '', { moi: 'Mới', xacnhan: 'Đã xác nhận', daden: 'Đã đến', khongden: 'Không đến', huy: 'Hủy' }[b.status] || b.status]) },
        { title: 'Phản hồi "Chê" gần đây', cols: ['Ngày', 'Chi nhánh', 'Phân loại', 'Nội dung'], rows: bad.slice(0, 10).map(f => [f.date, brs.find(x => x.id === f.branch_id)?.name || '', f.category, f.content]) },
        { title: 'Theo chi nhánh', cols: ['Chi nhánh', 'Booking', 'Lượt khách', 'Doanh thu', 'Điểm hài lòng'], rows: brs.map(b => [b.name, past.filter(x => x.branch_id === b.id).length, sum(stats.filter(x => x.branch_id === b.id), 'guests'), { v: sum(stats.filter(x => x.branch_id === b.id), 'revenue'), fmt: 'vnd' }, avg(surveyFor(sh.rows, activeBranches(), [b.id]).filter(r => r.date >= from && r.date <= today).map(r => r.overall))]) }] };
  }

  // booking
  const bookingIn = b => ({ date: date(b.date), time: (/^([01]\d|2[0-3]):[0-5]\d$/.test(String(b.time)) ? String(b.time) : (() => { throw bad('Giờ không hợp lệ'); })()), name: str(b.name, 'tên khách', 80),
    phone: (p => { if (!/^[0-9+ .-]{8,16}$/.test(p)) throw bad('Số điện thoại không hợp lệ'); return p; })(str(b.phone, 'số điện thoại', 20)), guests: int(b.guests, 'số khách', { min: 1, max: 500 }), note: str(b.note, 'ghi chú', 2000, false) });
  const bookingOut = (b, branches) => ({ id: b.id, branch_id: b.branch_id, branch: branches.find(x => x.id === b.branch_id)?.name || '', date: b.date, time: b.time, name: b.name, phone: b.phone, guests: b.guests, note: b.note, status: b.status });
  const ownBooking = (user, id) => { const b = q1('select * from bookings where id = ?', int(id, 'booking', { min: 1 })); if (!b || (user.branch_id && b.branch_id !== user.branch_id)) throw bad('Không tìm thấy booking', 404); return b; };
  R('GET', '/api/bookings', ({ user, req, query }) => {
    const ids = scopeIds(user, req, query), from = date(query.from, 'từ ngày'), to = date(query.to, 'đến ngày'), br = activeBranches();
    return q(`select * from bookings where branch_id in (${ids.join(',') || 0}) and date between ? and ? order by date, time, id`, from, to).map(b => bookingOut(b, br));
  });
  R('POST', '/api/bookings', ({ user, body }) => {
    if (body.id && user.role !== 'quanly') throw bad('Tài khoản này chỉ được thêm booking, không sửa', 403);
    const bid = writeBranch(user, body), f = bookingIn(body), id = Number(body.id) || 0;
    if (id) { ownBooking(user, id); run('update bookings set branch_id = ?, date = ?, time = ?, name = ?, phone = ?, guests = ?, note = ? where id = ?', bid, f.date, f.time, f.name, f.phone, f.guests, f.note, id); return { id }; }
    return { id: Number(run('insert into bookings (branch_id, date, time, name, phone, guests, note, status, created_by, created_at) values (?,?,?,?,?,?,?,?,?,?)', bid, f.date, f.time, f.name, f.phone, f.guests, f.note, 'moi', user.id, now().toISOString()).lastInsertRowid) };
  });
  R('POST', '/api/bookings/:id/status', ({ user, params, body }) => { const b = ownBooking(user, params.id); if (!STATUS.includes(body.status)) throw bad('Trạng thái không hợp lệ'); run('update bookings set status = ? where id = ?', body.status, b.id); return { ok: true }; });
  R('POST', '/api/bookings/:id/delete', ({ user, params }) => { full(user); run('delete from bookings where id = ?', ownBooking(user, params.id).id); return { ok: true }; });

  // feedback nhân viên, thống kê khách (đọc từ QL Nhân Sự) và khảo sát (Google Sheet)
  const range = query => { const from = date(query.from, 'từ ngày'), to = date(query.to, 'đến ngày'); if (from > to) throw bad('Khoảng ngày không hợp lệ'); return [from, to]; };
  R('GET', '/api/feedback', async ({ user, req, query }) => {
    const ids = scopeIds(user, req, query), [from, to] = range(query), nv = await nvData(from, to), br = activeBranches();
    return { error: nv.error, list: nv.feedback.filter(r => ids.includes(r.branch_id)).map(r => ({ ...r, branch: br.find(b => b.id === r.branch_id)?.name || '' })) };
  });
  const GENDER = ['Nam nhiều hơn nữ', 'Nữ nhiều hơn Nam', 'Nam nữ cân bằng'], CROWD = ['HSSV', 'Nhân viên văn phòng', 'Cặp đôi', 'Gia đình', 'Khác'];
  const pick = (v, list, name) => { const t = String(v ?? '').trim(); if (!t) return ''; const f = list.find(x => plain(x) === plain(t)); if (!f) throw bad(`${name} không hợp lệ`); return f; };
  const csNum = (v, name) => { const t = String(v ?? '').replace(/[.,\s₫đ]/g, ''); return t === '' ? null : int(t, name); };
  const csIn = b => { const f = { date: date(b.date), revenue: csNum(b.revenue, 'doanh thu'), tables: csNum(b.tables, 'số lượt bàn'), guests: csNum(b.guests, 'số lượng khách'), gender: pick(b.gender, GENDER, 'tỉ lệ nam/nữ'), crowd: pick(b.crowd, CROWD, 'phần đông khách') };
    if (f.date > todayStr()) throw bad('Chưa ghi được cho ngày chưa tới'); if (f.revenue === null) throw bad('Thiếu doanh thu'); return f; };
  const csSave = (bid, f, uid) => run('insert into cust_stats (branch_id, date, revenue, tables_n, guests, gender, crowd, created_by, created_at) values (?,?,?,?,?,?,?,?,?) on conflict(branch_id, date) do update set revenue = excluded.revenue, tables_n = excluded.tables_n, guests = excluded.guests, gender = excluded.gender, crowd = excluded.crowd, created_by = excluded.created_by, created_at = excluded.created_at', bid, f.date, f.revenue, f.tables, f.guests, f.gender, f.crowd, uid, now().toISOString());
  R('GET', '/api/stats', ({ user, req, query }) => {
    statUser(user); const ids = scopeIds(user, req, query), [from, to] = range(query), br = activeBranches(), rows = statsBetween(from, to).filter(r => ids.includes(r.branch_id));
    const by = br.filter(b => ids.includes(b.id)).map(b => ({ id: b.id, name: b.name, ...sumStats(rows.filter(r => r.branch_id === b.id)) }));
    return { gender: GENDER, crowd: CROWD, list: rows.map(r => ({ ...r, branch: br.find(b => b.id === r.branch_id)?.name || '' })), total: sumStats(rows), by_branch: by };
  });
  R('POST', '/api/stats/save', ({ user, body }) => { statUser(user); csSave(writeBranch(user, body), csIn(body), user.id); return { ok: true }; });
  R('POST', '/api/stats/delete', ({ user, body }) => { statUser(user); run('delete from cust_stats where branch_id = ? and date = ?', writeBranch(user, body), date(body.date)); return { ok: true }; });
  R('POST', '/api/stats/import', ({ user, body }) => {
    full(user); const bid = writeBranch(user, body), rows = Array.isArray(body.rows) ? body.rows : []; if (rows.length > 500) throw bad('Mỗi lần nhập tối đa 500 dòng');
    let imported = 0, updated = 0, invalid = 0;
    db.exec('begin');
    try {
      for (const row of rows) { let f; try { f = csIn(row); } catch { invalid++; continue; }
        const had = q1('select 1 from cust_stats where branch_id = ? and date = ?', bid, f.date); csSave(bid, f, user.id); had ? updated++ : imported++; }
      db.exec('commit');
    } catch (e) { db.exec('rollback'); throw e; }
    return { imported, updated, invalid };
  });
  R('GET', '/api/survey', async ({ user, req, query }) => {
    const ids = scopeIds(user, req, query), [from, to] = range(query), sh = await sheet(), br = activeBranches();
    const rows = surveyFor(sh.rows, br, ids).filter(r => r.date >= from && r.date <= to), known = new Set(br.map(keyOf));
    return { error: sh.error, fetched_at: sh.at, summary: surveySummary(rows), list: rows.slice().reverse().map(r => surveyItem(r, branchName(br, r))),
      by_branch: br.filter(b => ids.includes(b.id)).map(b => { const s = surveySummary(rows.filter(r => branchKey(r.branch) === keyOf(b))); return { id: b.id, name: b.name, n: s.n, overall: s.overall, happy_pct: s.happy_pct }; }),
      unmatched: isChain(user) ? [...new Set(sh.rows.map(r => r.branch).filter(n => n && !known.has(branchKey(n))))] : [] };
  });
  // đặt tên chi nhánh như trong Google Sheet (chỉ tài khoản chuỗi)
  R('GET', '/api/branch-map', async ({ user }) => { if (!isChain(user)) throw bad('Chỉ quản lý chuỗi', 403); const sh = await sheet(); return { branches: activeBranches(), sheet_names: [...new Set(sh.rows.map(r => r.branch).filter(Boolean))].sort() }; });
  R('POST', '/api/branch-map', ({ user, body }) => { if (!isChain(user)) throw bad('Chỉ quản lý chuỗi', 403); const id = int(body.id, 'chi nhánh', { min: 1 }); if (!q1('select 1 from branches where id = ?', id)) throw bad('Không tìm thấy chi nhánh', 404); run('update branches set sheet_name = ? where id = ?', str(body.sheet_name, 'tên trong sheet', 80, false), id); return { ok: true }; });

  // ---------- nhận chi nhánh + tài khoản từ KẺNG BBQ TỔNG ----------
  function sync(body) {
    const branches = (Array.isArray(body.branches) ? body.branches : []).map(b => ({ id: int(b.id, 'chi nhánh', { min: 1 }), name: str(b.name, 'tên chi nhánh', 80), address: str(b.address, 'địa chỉ', 200, false), active: b.active !== false ? 1 : 0 })), a = body.account;
    db.exec('begin');
    try {
      for (const b of branches) run('insert into branches (id, name, address, active) values (?,?,?,?) on conflict(id) do update set name = excluded.name, address = excluded.address, active = excluded.active', b.id, b.name, b.address, b.active);
      if (a) {
        const username = str(a.username, 'tên đăng nhập', 30).toLowerCase(); if (!USERNAME.test(username)) throw bad('Tên đăng nhập 3 đến 30 ký tự, chỉ gồm chữ không dấu, số, . _ -');
        const bid = a.branch_id ? int(a.branch_id, 'chi nhánh', { min: 1 }) : null; if (bid && !q1('select 1 from branches where id = ?', bid)) throw bad('Chi nhánh chưa có ở QL Khách Hàng');
        const role = ['cskh', 'lead'].includes(a.role) ? a.role : 'quanly', name = str(a.name, 'họ tên', 80), old = q1('select * from users where username = ?', username), active = a.active === false ? 0 : 1;
        if (old) {
          run('update users set name = ?, branch_id = ?, role = ?, active = ? where id = ?', name, bid, role, active, old.id);
          if (a.password) { if (String(a.password).length < 6) throw bad('Mật khẩu tối thiểu 6 ký tự'); run('update users set pass = ? where id = ?', hashPw(String(a.password)), old.id); }
          if (!active || a.password) run('delete from sessions where user_id = ?', old.id);
        } else { if (String(a.password ?? '').length < 6) throw bad('Mật khẩu tối thiểu 6 ký tự'); run('insert into users (username, name, role, pass, branch_id, active) values (?,?,?,?,?,?)', username, name, role, hashPw(String(a.password)), bid, active); }
      }
      db.exec('commit');
    } catch (e) { db.exec('rollback'); throw e; }
    return { ok: true };
  }

  const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    const send = (status, data) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(data)); };
    const readBody = async () => { const chunks = []; let size = 0; for await (const c of req) { size += c.length; if (size > 100e3) throw bad('Dữ liệu quá lớn', 413); chunks.push(c); } try { return chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {}; } catch { throw bad('Dữ liệu gửi lên không đúng dạng'); } };
    try {
      if (url.pathname === '/sso' && req.method === 'GET') { // KẺNG BBQ TỔNG: đăng nhập một lần bằng mã 30 giây ký SYNC_SECRET (xem sso.js); không có tên tài khoản trong mã thì vào bằng tài khoản quản lý chuỗi
        try {
          const p = verifySso(url.searchParams.get('code'), syncSecret, 'khachhang');
          const u = p.a ? q1("select * from users where username = ? and active = 1", p.a) : q1("select * from users where branch_id is null and role = 'quanly' and active = 1 order by (username = 'admin') desc, id limit 1");
          if (!u) throw Object.assign(new Error('Trang này chưa có tài khoản quản lý chuỗi'), { status: 403 });
          const token = crypto.randomBytes(24).toString('hex'); run('insert into sessions values (?, ?, ?)', token, u.id, now().toISOString());
          res.writeHead(302, { Location: '/', 'Set-Cookie': `sid_kh=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`, 'Cache-Control': 'no-store' }); return res.end();
        } catch (e) { res.writeHead(e.status || 500, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); return res.end(ssoFail(e.status ? e.message : 'Lỗi máy chủ')); }
      }
      if (url.pathname === '/internal/sync' && req.method === 'POST') {
        const got = Buffer.from(String(req.headers['x-sync-secret'] || '')), want = Buffer.from(syncSecret);
        if (!syncSecret) throw bad('Chưa cài khóa bí mật SYNC_SECRET cho QL Khách Hàng', 503);
        if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) throw bad('Khóa bí mật không đúng', 403);
        return send(200, sync(await readBody()));
      }
      if (url.pathname === '/internal/bookings' || url.pathname === '/internal/booking-status') { // QL Nhân Sự gọi hộ web nhân viên, cùng khóa SYNC_SECRET
        const got = Buffer.from(String(req.headers['x-sync-secret'] || '')), want = Buffer.from(syncSecret);
        if (!syncSecret) throw bad('Chưa cài khóa bí mật SYNC_SECRET cho QL Khách Hàng', 503);
        if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) throw bad('Khóa bí mật không đúng', 403);
        if (url.pathname === '/internal/bookings' && req.method === 'GET') {
          const ids = String(url.searchParams.get('branches') || '').split(',').map(Number).filter(n => Number.isInteger(n) && n > 0), br = activeBranches();
          const rows = q(`select * from bookings where branch_id in (${ids.join(',') || 0}) and date between ? and ? order by date, time, id`, date(url.searchParams.get('from'), 'từ ngày'), date(url.searchParams.get('to'), 'đến ngày'));
          return send(200, { list: rows.map(b => bookingOut(b, br)) });
        }
        if (url.pathname === '/internal/booking-status' && req.method === 'POST') {
          const body = await readBody(), b = q1('select * from bookings where id = ? and branch_id = ?', int(body.id, 'booking', { min: 1 }), int(body.branch_id, 'chi nhánh', { min: 1 }));
          if (!b) throw bad('Không tìm thấy booking', 404); if (!STATUS.includes(body.status)) throw bad('Trạng thái không hợp lệ');
          run('update bookings set status = ? where id = ?', body.status, b.id); return send(200, { ok: true });
        }
        throw bad('Không tìm thấy', 404);
      }
      if (url.pathname === '/internal/summary' && req.method === 'GET') {
        const got = Buffer.from(String(req.headers['x-sync-secret'] || '')), want = Buffer.from(syncSecret);
        if (!syncSecret) throw bad('Chưa cài khóa bí mật SYNC_SECRET cho QL Khách Hàng', 503);
        if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) throw bad('Khóa bí mật không đúng', 403);
        return send(200, await khSummary(Math.min(Math.max(Number(url.searchParams.get('days')) || 7, 1), 90), Number(url.searchParams.get('branch')) || 0));
      }
      if (!url.pathname.startsWith('/api/')) {
        const p = decodeURIComponent(url.pathname) === '/' ? '/index.html' : decodeURIComponent(url.pathname), file = path.join(PUBLIC, path.normalize(p));
        if (!file.startsWith(PUBLIC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('Không tìm thấy'); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' }); return fs.createReadStream(file).pipe(res);
      }
      const route = routes.map(r => r.method === req.method && { r, m: r.re.exec(url.pathname) }).find(x => x && x.m);
      if (!route) throw bad('Không tìm thấy', 404);
      let body = {};
      if (req.method === 'POST') { body = await readBody(); const origin = req.headers.origin; if (origin && new URL(origin).host !== req.headers.host) throw bad('Nguồn gửi không hợp lệ', 403); }
      const user = userFrom(req); if (!route.r.open && !user) throw bad('Vui lòng đăng nhập', 401);
      send(200, (await route.r.fn({ req, user, body, query: Object.fromEntries(url.searchParams), params: route.m.groups || {} }, res)) ?? { ok: true });
    } catch (e) { if (e instanceof HttpError) return send(e.status, { error: e.message }); console.error(e); send(500, { error: 'Lỗi máy chủ' }); }
  });
  return { server, db, firstAdminNote };
}

// ---------- chạy ----------
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const demo = process.argv.includes('--demo'), port = Number(process.env.PORT) || (demo ? 3401 : 3411);
  let dbPath = ':memory:'; if (!demo) { fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true }); dbPath = path.join(ROOT, 'data', 'khachhang.db'); }
  const { seedDemo } = demo ? await import('./demo-data.js') : {};
  const { server, firstAdminNote } = createApp({ dbPath, demo, seed: seedDemo, syncSecret: process.env.SYNC_SECRET || (demo ? 'demo-sync-secret' : ''), nvUrl: process.env.NV_URL || (demo ? 'http://localhost:3201' : 'http://localhost:3211') });
  if (firstAdminNote) { fs.writeFileSync(path.join(ROOT, 'data', 'MAT-KHAU-QUAN-LY.txt'), `Tài khoản: admin (quản lý tất cả chi nhánh)\nMật khẩu: ${firstAdminNote}\nĐăng nhập xong hãy đổi mật khẩu rồi xóa file này.\n`); console.log('Lần chạy đầu: mật khẩu admin nằm trong data/MAT-KHAU-QUAN-LY.txt'); }
  server.listen(port, () => console.log(`QL KHÁCH HÀNG${demo ? ' (DEMO)' : ''}: http://localhost:${port}`));
}
