// TỰ SINH từ server.js bằng cong-cu-chuyen-cloud/convert-kh.mjs rồi chỉnh tay; sửa nghiệp vụ ở đây, không sửa server.js (bản chạy trên máy).
// QL KHÁCH HÀNG v1 (Kẻng BBQ): web admin phụ của chuỗi. Có tài khoản riêng (do KẺNG BBQ TỔNG tạo, đẩy sang /internal/sync).
//   - Booking: dữ liệu của riêng trang này (bảng bookings).
//   - Feedback từ nhân viên + Thống kê khách: ĐỌC (chỉ đọc) từ QL Nhân Sự qua /internal/khach, không sửa dữ liệu bên đó.
//   - Khảo sát khách: đọc trực tiếp Google Sheet (xuất CSV), làm mới mỗi 30 giây.
//   node server.js           → dữ liệu thật ở data/khachhang.db
//   node server.js --demo    → dữ liệu mẫu trong bộ nhớ
import crypto from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import { verifySsoWeb, ssoFail } from './sso.js';
import { edgeCacheJson } from './pg.js';
import { signSession, verifySession, persistRevoke, syncRevocations, cookieStr } from './session-cookie.js';

const SHEET_ID = '1KeMEageu9iJCAmSPhafEpXieKpsPnEwFmSqTORJThJU'; // Google Sheet khảo sát (để chế độ ai có liên kết đều xem được)

// ---------- tiện ích ----------
class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
const bad = (m, s = 400) => new HttpError(s, m);
const str = (v, name, max = 100, req = true) => { const s = String(v ?? '').trim(); if (req && !s) throw bad(`Thiếu ${name}`); if (s.length > max) throw bad(`${name} quá dài`); return s; };
const int = (v, name, { min = 0, max = 1e12 } = {}) => { const n = Number(v); if (!Number.isInteger(n) || n < min || n > max) throw bad(`${name} không hợp lệ`); return n; };
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const date = (v, name = 'ngày') => { if (!DATE.test(String(v)) || Number.isNaN(Date.parse(v))) throw bad(`${name} không hợp lệ`); return String(v); };
const dateStr = d => new Date(d.getTime() + 7 * 3600e3).toISOString().slice(0, 10);
const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 86400e3).toISOString().slice(0, 10);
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

export function createApp({ demo = false, syncSecret = '', sessionSecret = '', nvUrl = 'https://kengbbq-nhansu.pages.dev', sheetText, directPg = false } = {}) {
  const scSecret = sessionSecret || syncSecret;
  const SC_SCOPE = 'kh';
  const als = new AsyncLocalStorage(), cur = () => als.getStore().db;
  const q = (sql, ...a) => cur().all(sql, ...a), q1 = (sql, ...a) => cur().get(sql, ...a);
  const ID_TABLES = new Set(['kh_users', 'kh_bookings']);
  const run = async (sql, ...a) => { // giống SQLite: trả { lastInsertRowid, changes }
    const m = /^\s*insert\s+into\s+(\w+)/i.exec(sql);
    if (m && ID_TABLES.has(m[1]) && !/on conflict/i.test(sql)) return { lastInsertRowid: await cur().insert(sql, ...a), changes: 1 };
    return cur().run(sql, ...a);
  };
  const tx = fn => { const st = als.getStore(); return st.inTx ? fn() : st.db.tx(t => als.run({ ...st, db: t, inTx: true }, fn)); };
  // Mật khẩu băm bcrypt ngay trong Postgres (Worker gói Free chỉ có 10ms CPU).
  const hashPw = async pw => (await q1("select extensions.crypt(?, extensions.gen_salt('bf', 10)) h", pw)).h;
  const checkPw = async (pw, h) => /^\$2[aby]\$/.test(String(h)) ? (await q1('select extensions.crypt(?, ?) = ? ok', pw, h, h)).ok : false;
  const now = () => new Date(), todayStr = () => dateStr(now());
  const tools = { run, q, q1, hashPw, addDays, get today() { return todayStr(); } };

  // ---------- nguồn dữ liệu ngoài, có nhớ tạm (Edge Cache API + SWR, không cache payload lỗi) ----------
  const cache = new Map();
  const cached = async (key, ttl, load, bypass = false, shouldCache = null) => {
    const c = cache.get(key);
    if (!bypass && c && c.at > 0 && Date.now() - c.at < ttl) return c.v;
    if (!bypass && c?.p) return c.p;
    const p = load().then(v => {
      if (!shouldCache || shouldCache(v)) cache.set(key, { at: Date.now(), v });
      else cache.delete(key);
      return v;
    }, e => { cache.delete(key); throw e; });
    cache.set(key, { ...(c || { at: 0, v: null }), p });
    return p;
  };
  const okPayload = x => !!x && !x.error;
  const nvData = async (from, to, bypass = false, singleId = 0) => {
    const st = als.getStore() || {};
    if (directPg) {
      try {
        const rows = singleId
          ? await q('select f.id, f.branch_id, f.date, f.kind, f.category, f.content, f.solution, f.thanked, u.name author from nv_cust_feedback f left join nv_users u on u.id = f.created_by where f.branch_id = ? and f.date between ? and ? order by f.date desc, f.id desc', singleId, from, to)
          : await q('select f.id, f.branch_id, f.date, f.kind, f.category, f.content, f.solution, f.thanked, u.name author from nv_cust_feedback f left join nv_users u on u.id = f.created_by where f.date between ? and ? order by f.date desc, f.id desc', from, to);
        return {
          feedback: rows.map(f => ({
            id: f.id, date: f.date, kind: f.kind, category: f.category,
            content: f.content, solution: f.solution, thanked: !!f.thanked,
            author: f.author || '', mine: false, branch_id: f.branch_id,
          })),
          error: '',
        };
      } catch (e) {
        if (e?.code !== '42P01') return { feedback: [], error: `Chưa đọc được dữ liệu QL Nhân Sự (${e.message || e}).` };
      }
    }
    const fetchNv = async () => {
      try {
        const res = await fetch(`${nvUrl.replace(/\/$/, '')}/internal/khach?from=${from}&to=${to}`, { headers: { 'X-Sync-Secret': syncSecret }, signal: AbortSignal.timeout(6000) });
        const d = await res.json().catch(() => ({})); if (!res.ok) throw new Error(d.error || res.status);
        return { feedback: d.feedback || [], error: '' };
      } catch (e) { return { feedback: [], error: `Chưa đọc được dữ liệu QL Nhân Sự (${e.message}). Kiểm tra trang QL Nhân Sự đang chạy và cùng khóa SYNC_SECRET.` }; }
    };
    if (st.request && typeof caches !== 'undefined') return edgeCacheJson(st.request, st.waitUntil, `kh:nv:${from}:${to}`, 300, fetchNv, { bypass, swrMs: 30_000, shouldCache: okPayload });
    return cached(`nv:${from}:${to}`, 30000, fetchNv, bypass, okPayload);
  };
  let sheetState = { rows: [], at: 0, error: '' };
  const fetchSheetOnce = async () => {
    try {
      const text = sheetText ? await sheetText() : await (async () => { const r = await fetch(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv`, { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })();
      sheetState = { rows: surveyRows(text), at: Date.now(), error: '' };
    } catch (e) { sheetState = { ...sheetState, error: `Chưa đọc được Google Sheet (${e.message}). Sheet cần để chế độ "Bất kỳ ai có đường liên kết đều xem được". Đang hiện dữ liệu lần đọc trước.` }; }
    return sheetState;
  };
  const sheet = async (bypass = false) => {
    const st = als.getStore() || {};
    if (!sheetText && st.request && typeof caches !== 'undefined') {
      return edgeCacheJson(st.request, st.waitUntil, 'kh:sheet:v1', 1800, fetchSheetOnce, { bypass, swrMs: 120_000, shouldCache: okPayload });
    }
    return cached('sheet', 30000, fetchSheetOnce, bypass, okPayload);
  };

  const statsBetween = async (from, to, singleId = 0) => (
    singleId
      ? await q('select * from kh_cust_stats where branch_id = ? and date between ? and ? order by date desc', singleId, from, to)
      : await q('select * from kh_cust_stats where date between ? and ? order by date desc', from, to)
  ).map(x => ({ branch_id: x.branch_id, date: x.date, revenue: x.revenue, tables: x.tables_n, guests: x.guests, gender: x.gender, crowd: x.crowd }));

  // ---------- phiên đăng nhập, quyền ----------
  const parseCookie = h => Object.fromEntries(String(h || '').split(';').map(s => s.trim().split('=')).filter(x => x[0]).map(([k, ...v]) => [k, v.join('=')]));
  const slimUser = u => ({ id: u.id, username: u.username, name: u.name, role: u.role, branch_id: u.branch_id ?? null });
  const userFrom = async (req, { forceDb = false, hdr = null } = {}) => {
    const ck = parseCookie(req.headers.cookie), t = ck.sid_kh, sc = ck.sc_kh;
    if (!t) return null;
    if (!forceDb && scSecret && sc) {
      const st = als.getStore();
      await syncRevocations(cur(), SC_SCOPE, { request: st?.request, waitUntil: st?.waitUntil });
      const cached = await verifySession(scSecret, SC_SCOPE, t, sc);
      if (cached) return cached;
    }
    const u = await q1('select u.* from kh_sessions s join kh_users u on u.id = s.user_id where s.token = ? and u.active = 1', t);
    if (u && scSecret && hdr) {
      const sv = await signSession(scSecret, SC_SCOPE, t, slimUser(u), 180);
      if (sv) {
        hdr.append('Set-Cookie', `sid_kh=${t}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${30 * 86400}`);
        hdr.append('Set-Cookie', cookieStr('sc_kh', sv, { maxAge: 180 }));
      }
    } else if (!u && sc && hdr) {
      hdr.append('Set-Cookie', cookieStr('sc_kh', '', { maxAge: 0 }));
    }
    return u;
  };
  const pub = u => ({ id: u.id, username: u.username, name: u.name, role: u.role, branch_id: u.branch_id ?? null });
  const activeBranches = async () => await q('select id, name, address, sheet_name from kh_branches where active = 1 order by id');
  // Chi nhánh được xem: tài khoản gắn chi nhánh chỉ thấy chi nhánh đó; tài khoản chuỗi chọn một chi nhánh hoặc "all".
  const scopeFrom = (branches, user, req, query) => {
    const all = branches.map(b => b.id); if (user.branch_id) return all.includes(user.branch_id) ? [user.branch_id] : [];
    const pick = String(req.headers['x-branch'] || query.branch || 'all'); if (pick === 'all') return all;
    const id = Number(pick); if (!all.includes(id)) throw bad('Chi nhánh không hợp lệ'); return [id];
  };
  const scopeIds = async (user, req, query) => scopeFrom(await activeBranches(), user, req, query);
  const writeBranch = async (user, body) => { const id = user.branch_id || Number(body.branch_id); if (!id || !await q1('select 1 from kh_branches where id = ? and active = 1', id)) throw bad('Hãy chọn chi nhánh'); return id; };
  const isChain = u => !u.branch_id && u.role === 'quanly';
  // CSKH: đầy đủ CRUD Booking và xem Feedback khách; Lead: xem/thêm/đổi trạng thái Booking, xem Feedback và CRUD Thống kê khách. Dữ liệu khác (tổng quan, cài đặt) chỉ Quản lý.
  const full = u => { if (u.role !== 'quanly') throw bad('Tài khoản này không có quyền truy cập mục này', 403); return u; };
  const canEditBooking = u => u.role === 'quanly' || u.role === 'cskh';
  // Thống kê khách: Quản lý và Lead được xem, nhập, sửa, xóa.
  const statUser = u => { if (u.role !== 'quanly' && u.role !== 'lead') throw bad('Tài khoản này không xem được thống kê khách', 403); return u; };
  const keyOf = b => branchKey(b.sheet_name || b.name);
  const surveyFor = (rows, branches, ids) => { const keys = new Set(branches.filter(b => ids.includes(b.id)).map(keyOf)); return rows.filter(r => keys.has(branchKey(r.branch))); };

  // ---------- tính toán ----------
  const sumStats = rows => { const full = rows.filter(r => r.revenue !== null && r.tables && r.guests); const fr = sum(full, 'revenue'), fg = sum(full, 'guests');
    return { days: rows.length, revenue: sum(rows, 'revenue'), tables: sum(rows, 'tables'), guests: sum(rows, 'guests'), per_guest_rev: fg ? Math.round(fr / fg) : null }; };
  const surveySummary = rows => ({ n: rows.length, overall: avg(rows.map(r => r.overall)), back: avg(rows.map(r => r.back)), refer: avg(rows.map(r => r.refer)),
    happy_pct: rows.filter(r => r.overall !== null).length ? Math.round(rows.filter(r => r.overall >= 4).length / rows.filter(r => r.overall !== null).length * 100) : null,
    low_n: rows.filter(r => r.overall !== null && r.overall <= 3).length,
    cmt_n: rows.filter(r => r.comment).length,
    criteria: CRITERIA.map(([name, group], i) => ({ name, group, avg: avg(rows.map(r => r.scores[i])) })) });
  const surveyItem = (r, bname = '') => ({ ts: r.ts, date: r.date, branch: bname || r.branch, who: r.who, age: r.age, overall: r.overall, back: r.back, refer: r.refer, comment: r.comment });
  const branchName = (branches, r) => branches.find(b => keyOf(b) === branchKey(r.branch))?.name || r.branch;
  const singleBranchId = (user, req, query) => {
    const pk = user.branch_id ? String(user.branch_id) : String(req.headers['x-branch'] || query.branch || 'all');
    return pk !== 'all' && Number.isInteger(Number(pk)) && Number(pk) > 0 ? Number(pk) : 0;
  };

  async function dashboard(user, req, query) {
    const days = [7, 30, 90].includes(Number(query.days)) ? Number(query.days) : 7, t = todayStr(), from = addDays(t, -(days - 1)), pFrom = addDays(from, -days), pTo = addDays(from, -1);
    const singleId = singleBranchId(user, req, query);
    const [branches, nv, sh, allStats, allBk] = await Promise.all([
      activeBranches(),
      nvData(from, t, false, singleId),
      sheet(),
      statsBetween(pFrom, t, singleId),
      singleId
        ? q('select * from kh_bookings where branch_id = ? and date between ? and ? order by date, time, id', singleId, from, addDays(t, 7))
        : q('select * from kh_bookings where date between ? and ? order by date, time, id', from, addDays(t, 7)),
    ]);
    const allIds = branches.map(b => b.id);
    let ids;
    if (user.branch_id) ids = allIds.includes(user.branch_id) ? [user.branch_id] : [];
    else { const pick = String(req.headers['x-branch'] || query.branch || 'all'); if (pick === 'all') ids = allIds; else { const id = Number(pick); if (!allIds.includes(id)) throw bad('Chi nhánh không hợp lệ'); ids = [id]; } }
    const inIds = b => ids.includes(b.id);
    const stats = allStats.filter(r => ids.includes(r.branch_id)), fb = nv.feedback.filter(r => ids.includes(r.branch_id));
    const cur = stats.filter(r => r.date >= from), prev = stats.filter(r => r.date <= pTo);
    const series = Array.from({ length: days }, (_, i) => { const d = addDays(from, i), rs = cur.filter(r => r.date === d); return { date: d, revenue: sum(rs, 'revenue'), guests: sum(rs, 'guests') }; });
    const fbCur = fb.filter(r => r.date >= from), che = fbCur.filter(r => r.kind === 'Chê');
    const bk = allBk.filter(b => ids.includes(b.branch_id));
    const day = d => { const r = bk.filter(b => b.date === d && b.status !== 'huy'); return { date: d, count: r.length, guests: sum(r, 'guests') }; };
    const upcoming = Array.from({ length: 7 }, (_, i) => day(addDays(t, i))), done = bk.filter(b => b.date >= from && b.date <= t && (b.status === 'daden' || b.status === 'khongden'));
    const allSurvey = surveyFor(sh.rows, branches, ids), sCur = allSurvey.filter(r => r.date >= from), sPrev = allSurvey.filter(r => r.date >= pFrom && r.date <= pTo);
    const compare = ids.length > 1 ? branches.filter(inIds).map(b => {
      const st = sumStats(stats.filter(r => r.branch_id === b.id && r.date >= from)), f = fbCur.filter(r => r.branch_id === b.id), sv = surveySummary(surveyFor(sh.rows, branches, [b.id]).filter(r => r.date >= from));
      return { id: b.id, name: b.name, revenue: st.revenue, guests: st.guests, per_guest_rev: st.per_guest_rev, upcoming: bk.filter(x => x.branch_id === b.id && x.date >= t && x.status !== 'huy').length,
        khen: f.filter(r => r.kind === 'Khen').length, che: f.filter(r => r.kind === 'Chê').length, che_open: f.filter(r => r.kind === 'Chê' && !r.solution).length, survey_n: sv.n, survey_overall: sv.overall };
    }) : [];
    const today_list = bk.filter(b => b.date === t).map(b => bookingOut(b, branches));
    return { days, from, to: t, errors: [nv.error, sh.error].filter(Boolean),
      booking: { today: day(t), tomorrow: day(addDays(t, 1)), upcoming, pending: bk.filter(b => b.date >= t && b.status === 'moi').length, no_show_pct: done.length ? Math.round(done.filter(b => b.status === 'khongden').length / done.length * 100) : null, today_list },
      stats: { cur: sumStats(cur), prev: sumStats(prev), series },
      feedback: { khen: fbCur.filter(r => r.kind === 'Khen').length, che: che.length, dong_gop: fbCur.filter(r => r.kind === 'Đóng góp').length, che_open: che.filter(r => !r.solution).length,
        recent_che: che.slice(0, 5).map(r => ({ ...r, branch: branches.find(b => b.id === r.branch_id)?.name || '' })) },
      survey: { cur: surveySummary(sCur), prev_overall: surveySummary(sPrev).overall, low: sCur.filter(r => r.overall !== null && r.overall <= 3).slice(-5).reverse().map(r => surveyItem(r, branchName(branches, r))),
        comments: sCur.filter(r => r.comment).slice(-5).reverse().map(r => surveyItem(r, branchName(branches, r))), fetched_at: sh.at },
      compare };
  }

  // ---------- API ----------
  const exactRoutes = new Map(), paramRoutes = [];
  const R = (method, pattern, fn, open = false) => {
    const item = { method, fn, open };
    if (pattern.includes(':')) paramRoutes.push({ ...item, re: new RegExp('^' + pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$') });
    else exactRoutes.set(method + ' ' + pattern, item);
  };
  const khHint = () => (demo ? 'Tài khoản demo: admin (cả chuỗi), ql1 (Quận 1), ql2 (Quận 3), cskh (NV CSKH, cả chuỗi), lead (Lead Quận 1) · Mật khẩu: demo1234' : '');
  const khMe = async user => ({ user: pub(user), chain: isChain(user), branches: user.branch_id ? (await activeBranches()).filter(b => b.id === user.branch_id) : await activeBranches() });
  R('GET', '/api/auth/hint', () => ({ hint: khHint() }), true);
  R('GET', '/api/auth/session', async ({ user }) => (user ? { authenticated: true, ...(await khMe(user)) } : { authenticated: false, user: null, hint: khHint() }), true);
  R('POST', '/api/auth/login', async ({ body }, res) => {
    const u = await q1('select * from kh_users where username = ?', String(body.username ?? '').trim().toLowerCase());
    if (!u || !u.active || !await checkPw(String(body.password ?? ''), u.pass)) throw bad('Sai tên đăng nhập hoặc mật khẩu', 401);
    const token = crypto.randomBytes(24).toString('hex'); await run('insert into kh_sessions values (?, ?, ?)', token, u.id, now().toISOString());
    res.setHeader('Set-Cookie', `sid_kh=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${30 * 86400}`);
    if (scSecret) {
      const sv = await signSession(scSecret, SC_SCOPE, token, slimUser(u), 180);
      if (sv) res.setHeader('Set-Cookie', cookieStr('sc_kh', sv, { maxAge: 180 }));
    }
    return { ok: true };
  }, true);
  R('POST', '/api/auth/logout', async ({ req }, res) => {
    const t = parseCookie(req.headers.cookie).sid_kh;
    if (t) {
      const row = await q1('delete from kh_sessions where token = ? returning user_id', t);
      if (row?.user_id) await persistRevoke(cur(), SC_SCOPE, row.user_id);
    }
    res.setHeader('Set-Cookie', 'sid_kh=; HttpOnly; Path=/; Max-Age=0');
    res.setHeader('Set-Cookie', cookieStr('sc_kh', '', { maxAge: 0 }));
    return { ok: true };
  }, true);
  R('GET', '/api/auth/me', async ({ user }) => khMe(user));
  R('POST', '/api/auth/password', async ({ req, user, body }, res) => {
    if (!await checkPw(String(body.old_password ?? ''), user.pass)) throw bad('Mật khẩu hiện tại không đúng', 403); const n = String(body.new_password ?? ''); if (n.length < 6) throw bad('Mật khẩu mới tối thiểu 6 ký tự');
    const curTok = parseCookie(req.headers.cookie).sid_kh;
    await run('update kh_users set pass = ? where id = ?', await hashPw(n), user.id);
    if (curTok) await run('delete from kh_sessions where user_id = ? and token <> ?', user.id, curTok);
    await persistRevoke(cur(), SC_SCOPE, user.id);
    if (scSecret && curTok) {
      const sv = await signSession(scSecret, SC_SCOPE, curTok, slimUser(user), 180);
      if (sv) res.setHeader('Set-Cookie', cookieStr('sc_kh', sv, { maxAge: 180 }));
    }
    return { ok: true };
  });
  R('GET', '/api/dashboard', async c => await dashboard(full(c.user), c.req, c.query));

  // Số liệu tổng hợp chỉ-đọc cho Dashboard Tổng của KẺNG BBQ TỔNG (GET /internal/summary, khóa SYNC_SECRET). Định dạng chung: kpis / charts / tables / alerts.
  async function khSummary(days, branch, bypass = false) {
    const today = todayStr(), from = addDays(today, -(days - 1));
    const [allBr, allBks, nv, sh, allStats] = await Promise.all([
      activeBranches(),
      q('select * from kh_bookings where date between ? and ?', from, addDays(today, 7)),
      nvData(from, today, bypass),
      sheet(bypass),
      statsBetween(from, today),
    ]);
    const brs = allBr.filter(b => !branch || b.id === branch), ids = brs.map(b => b.id), inIds = r => ids.includes(r.branch_id);
    const dates = Array.from({ length: days }, (_, i) => addDays(from, i)), bks = allBks.filter(inIds);
    const past = bks.filter(b => b.date <= today), todays = bks.filter(b => b.date === today), upcoming = bks.filter(b => b.date > today && b.status !== 'huy');
    const stats = allStats.filter(inIds), fb = nv.feedback.filter(inIds), sv = surveyFor(sh.rows, allBr, ids).filter(r => r.date >= from && r.date <= today);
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
        { title: 'Theo chi nhánh', cols: ['Chi nhánh', 'Booking', 'Lượt khách', 'Doanh thu', 'Điểm hài lòng'], rows: brs.map(b => [b.name, past.filter(x => x.branch_id === b.id).length, sum(stats.filter(x => x.branch_id === b.id), 'guests'), { v: sum(stats.filter(x => x.branch_id === b.id), 'revenue'), fmt: 'vnd' }, avg(surveyFor(sh.rows, allBr, [b.id]).filter(r => r.date >= from && r.date <= today).map(r => r.overall))]) }] };
  }

  // booking
  const bookingIn = b => ({ date: date(b.date), time: (/^([01]\d|2[0-3]):[0-5]\d$/.test(String(b.time)) ? String(b.time) : (() => { throw bad('Giờ không hợp lệ'); })()), name: str(b.name, 'tên khách', 80),
    phone: str(b.phone, 'số điện thoại', 50, false), guests: int(b.guests, 'số khách', { min: 1, max: 500 }), note: str(b.note, 'ghi chú', 2000, false) });
  const bookingOut = (b, branches) => ({ id: b.id, branch_id: b.branch_id, branch: branches.find(x => x.id === b.branch_id)?.name || '', date: b.date, time: b.time, name: b.name, phone: b.phone, guests: b.guests, note: b.note, status: b.status });
  const ownBooking = async (user, id) => { const b = await q1('select * from kh_bookings where id = ?', int(id, 'booking', { min: 1 })); if (!b || (user.branch_id && b.branch_id !== user.branch_id)) throw bad('Không tìm thấy booking', 404); return b; };
  R('GET', '/api/bookings', async ({ user, req, query }) => {
    const from = date(query.from, 'từ ngày'), to = date(query.to, 'đến ngày');
    const pick = user.branch_id ? String(user.branch_id) : String(req.headers['x-branch'] || query.branch || 'all');
    const singleId = pick !== 'all' && Number.isInteger(Number(pick)) && Number(pick) > 0 ? Number(pick) : 0;
    const [br, rows] = await Promise.all([
      activeBranches(),
      singleId
        ? q('select * from kh_bookings where branch_id = ? and date between ? and ? order by date, time, id', singleId, from, to)
        : q('select * from kh_bookings where date between ? and ? order by date, time, id', from, to),
    ]);
    const ids = scopeFrom(br, user, req, query);
    return rows.filter(b => ids.includes(b.branch_id)).map(b => bookingOut(b, br));
  });
  R('POST', '/api/bookings', async ({ user, body }) => {
    if (body.id && !canEditBooking(user)) throw bad('Tài khoản này chỉ được thêm booking, không sửa', 403);
    const bid = await writeBranch(user, body), f = bookingIn(body), id = Number(body.id) || 0;
    if (id) { await ownBooking(user, id); await run('update kh_bookings set branch_id = ?, date = ?, time = ?, name = ?, phone = ?, guests = ?, note = ? where id = ?', bid, f.date, f.time, f.name, f.phone, f.guests, f.note, id); return { id }; }
    return { id: Number((await run('insert into kh_bookings (branch_id, date, time, name, phone, guests, note, status, created_by, created_at) values (?,?,?,?,?,?,?,?,?,?)', bid, f.date, f.time, f.name, f.phone, f.guests, f.note, 'moi', user.id, now().toISOString())).lastInsertRowid) };
  });
  R('POST', '/api/bookings/:id/status', async ({ user, params, body }) => { const b = await ownBooking(user, params.id); if (!STATUS.includes(body.status)) throw bad('Trạng thái không hợp lệ'); await run('update kh_bookings set status = ? where id = ?', body.status, b.id); return { ok: true }; });
  R('POST', '/api/bookings/:id/delete', async ({ user, params }) => { if (!canEditBooking(user)) throw bad('Tài khoản này không có quyền xóa booking', 403); await run('delete from kh_bookings where id = ?', (await ownBooking(user, params.id)).id); return { ok: true }; });

  // feedback nhân viên, thống kê khách (đọc từ QL Nhân Sự) và khảo sát (Google Sheet)
  const range = query => { const from = date(query.from, 'từ ngày'), to = date(query.to, 'đến ngày'); if (from > to) throw bad('Khoảng ngày không hợp lệ'); return [from, to]; };
  R('GET', '/api/feedback', async ({ user, req, query }) => {
    const [from, to] = range(query), singleId = singleBranchId(user, req, query);
    const [br, nv] = await Promise.all([activeBranches(), nvData(from, to, false, singleId)]);
    const ids = scopeFrom(br, user, req, query);
    return { error: nv.error, list: nv.feedback.filter(r => ids.includes(r.branch_id)).map(r => ({ ...r, branch: br.find(b => b.id === r.branch_id)?.name || '' })) };
  });
  const GENDER = ['Nam nhiều hơn nữ', 'Nữ nhiều hơn Nam', 'Nam nữ cân bằng'], CROWD = ['HSSV', 'Nhân viên văn phòng', 'Cặp đôi', 'Gia đình', 'Khác'];
  const pick = (v, list, name) => { const t = String(v ?? '').trim(); if (!t) return ''; const f = list.find(x => plain(x) === plain(t)); if (!f) throw bad(`${name} không hợp lệ`); return f; };
  const csNum = (v, name) => { const t = String(v ?? '').replace(/[.,\s₫đ]/g, ''); return t === '' ? null : int(t, name); };
  const csIn = b => { const f = { date: date(b.date), revenue: csNum(b.revenue, 'doanh thu'), tables: csNum(b.tables, 'số lượt bàn'), guests: csNum(b.guests, 'số lượng khách'), gender: pick(b.gender, GENDER, 'tỉ lệ nam/nữ'), crowd: pick(b.crowd, CROWD, 'phần đông khách') };
    if (f.date > todayStr()) throw bad('Chưa ghi được cho ngày chưa tới'); if (f.revenue === null) throw bad('Thiếu doanh thu'); return f; };
  const csSave = async (bid, f, uid) => await run('insert into kh_cust_stats (branch_id, date, revenue, tables_n, guests, gender, crowd, created_by, created_at) values (?,?,?,?,?,?,?,?,?) on conflict(branch_id, date) do update set revenue = excluded.revenue, tables_n = excluded.tables_n, guests = excluded.guests, gender = excluded.gender, crowd = excluded.crowd, created_by = excluded.created_by, created_at = excluded.created_at', bid, f.date, f.revenue, f.tables, f.guests, f.gender, f.crowd, uid, now().toISOString());
  R('GET', '/api/stats', async ({ user, req, query }) => {
    statUser(user); const [from, to] = range(query), singleId = singleBranchId(user, req, query);
    const [br, allRows] = await Promise.all([activeBranches(), statsBetween(from, to, singleId)]);
    const ids = scopeFrom(br, user, req, query), rows = allRows.filter(r => ids.includes(r.branch_id));
    const by = br.filter(b => ids.includes(b.id)).map(b => ({ id: b.id, name: b.name, ...sumStats(rows.filter(r => r.branch_id === b.id)) }));
    return { gender: GENDER, crowd: CROWD, list: rows.map(r => ({ ...r, branch: br.find(b => b.id === r.branch_id)?.name || '' })), total: sumStats(rows), by_branch: by };
  });
  R('POST', '/api/stats/save', async ({ user, body }) => { statUser(user); await csSave(await writeBranch(user, body), csIn(body), user.id); return { ok: true }; });
  R('POST', '/api/stats/delete', async ({ user, body }) => { statUser(user); await run('delete from kh_cust_stats where branch_id = ? and date = ?', await writeBranch(user, body), date(body.date)); return { ok: true }; });
  R('POST', '/api/stats/import', async ({ user, body }) => {
    full(user); const bid = await writeBranch(user, body), rows = Array.isArray(body.rows) ? body.rows : []; if (rows.length > 500) throw bad('Mỗi lần nhập tối đa 500 dòng');
    let imported = 0, updated = 0, invalid = 0;
    const parsed = [], byDate = new Map();
    for (const row of rows) { let f; try { f = csIn(row); } catch { invalid++; continue; } parsed.push(f); byDate.set(f.date, f); }
    if (parsed.length) {
      const dates = [...byDate.keys()];
      await tx(async () => {
        const had = new Set((await q('select date from kh_cust_stats where branch_id = ? and date = any(?::text[])', bid, dates)).map(r => r.date));
        for (const f of parsed) { if (had.has(f.date)) updated++; else { imported++; had.add(f.date); } }
        const uniq = [...byDate.values()], ts = now().toISOString();
        await run(`insert into kh_cust_stats (branch_id, date, revenue, tables_n, guests, gender, crowd, created_by, created_at)
          select ?, u.d, u.rev, u.tb, u.gu, u.ge, u.cr, ?, ? from unnest(?::text[], ?::bigint[], ?::int[], ?::int[], ?::text[], ?::text[]) as u(d, rev, tb, gu, ge, cr)
          on conflict(branch_id, date) do update set revenue = excluded.revenue, tables_n = excluded.tables_n, guests = excluded.guests, gender = excluded.gender, crowd = excluded.crowd, created_by = excluded.created_by, created_at = excluded.created_at`,
          bid, user.id, ts, uniq.map(f => f.date), uniq.map(f => f.revenue), uniq.map(f => f.tables), uniq.map(f => f.guests), uniq.map(f => f.gender), uniq.map(f => f.crowd));
      });
    }
    return { imported, updated, invalid };
  });
  R('GET', '/api/survey', async ({ user, req, query }) => {
    const [from, to] = range(query);
    const [br, sh] = await Promise.all([activeBranches(), sheet()]);
    const ids = scopeFrom(br, user, req, query);
    const rows = surveyFor(sh.rows, br, ids).filter(r => r.date >= from && r.date <= to), known = new Set(br.map(keyOf));
    const fullRev = rows.slice().reverse().map(r => surveyItem(r, branchName(br, r)));
    const only = String(query.only || ''), qTxt = String(query.q || '').trim().toLowerCase();
    const filtered = (only || qTxt) ? fullRev.filter(r => {
      if (only === 'cmt' && !r.comment) return false;
      if (only === 'low' && !(r.overall != null && r.overall <= 3)) return false;
      if (qTxt && !`${r.comment || ''} ${r.who || ''} ${r.age || ''} ${r.branch || ''} ${r.ts || ''}`.toLowerCase().includes(qTxt)) return false;
      return true;
    }) : fullRev;
    const lim = query.limit !== undefined ? Math.max(1, Math.min(500, Number(query.limit) || 100)) : 0;
    const off = query.offset !== undefined ? Math.max(0, Number(query.offset) || 0) : 0;
    const list = lim ? filtered.slice(off, off + lim) : filtered;
    return { error: sh.error, fetched_at: sh.at, summary: surveySummary(rows), total_list: filtered.length, list,
      by_branch: br.filter(b => ids.includes(b.id)).map(b => { const s = surveySummary(rows.filter(r => branchKey(r.branch) === keyOf(b))); return { id: b.id, name: b.name, n: s.n, overall: s.overall, happy_pct: s.happy_pct }; }),
      unmatched: isChain(user) ? [...new Set(sh.rows.map(r => r.branch).filter(n => n && !known.has(branchKey(n))))] : [] };
  });
  // đặt tên chi nhánh như trong Google Sheet (chỉ tài khoản chuỗi)
  R('GET', '/api/branch-map', async ({ user }) => { if (!isChain(user)) throw bad('Chỉ quản lý chuỗi', 403); const [branches, sh] = await Promise.all([activeBranches(), sheet()]); return { branches, sheet_names: [...new Set(sh.rows.map(r => r.branch).filter(Boolean))].sort() }; });
  R('POST', '/api/branch-map', async ({ user, body }) => { if (!isChain(user)) throw bad('Chỉ quản lý chuỗi', 403); const id = int(body.id, 'chi nhánh', { min: 1 }); if (!await q1('select 1 from kh_branches where id = ?', id)) throw bad('Không tìm thấy chi nhánh', 404); await run('update kh_branches set sheet_name = ? where id = ?', str(body.sheet_name, 'tên trong sheet', 80, false), id); return { ok: true }; });

  // ---------- nhận chi nhánh + tài khoản từ KẺNG BBQ TỔNG ----------
  async function sync(body) {
    const branches = (Array.isArray(body.branches) ? body.branches : []).map(b => ({ id: int(b.id, 'chi nhánh', { min: 1 }), name: str(b.name, 'tên chi nhánh', 80), address: str(b.address, 'địa chỉ', 200, false), active: b.active !== false ? 1 : 0 })), a = body.account;
    let pwHash = null;
    if (a) {
      const username = str(a.username, 'tên đăng nhập', 30).toLowerCase(); if (!USERNAME.test(username)) throw bad('Tên đăng nhập 3 đến 30 ký tự, chỉ gồm chữ không dấu, số, . _ -');
      if (a.password) { if (String(a.password).length < 6) throw bad('Mật khẩu tối thiểu 6 ký tự'); pwHash = await hashPw(String(a.password)); }
    }
    let revokedId = null;
    await tx(async () => {
      if (branches.length) {
        await run(`insert into kh_branches (id, name, address, active)
          select * from unnest(?::int[], ?::text[], ?::text[], ?::int[])
          on conflict(id) do update set name = excluded.name, address = excluded.address, active = excluded.active
          where (kh_branches.name, kh_branches.address, kh_branches.active) is distinct from (excluded.name, excluded.address, excluded.active)`,
          branches.map(b => b.id), branches.map(b => b.name), branches.map(b => b.address), branches.map(b => b.active));
      }
      if (a) {
        const username = str(a.username, 'tên đăng nhập', 30).toLowerCase();
        const bid = a.branch_id ? int(a.branch_id, 'chi nhánh', { min: 1 }) : null; if (bid && !await q1('select 1 from kh_branches where id = ?', bid)) throw bad('Chi nhánh chưa có ở QL Khách Hàng');
        const role = ['cskh', 'lead'].includes(a.role) ? a.role : 'quanly', name = str(a.name, 'họ tên', 80), old = await q1('select * from kh_users where username = ?', username), active = a.active === false ? 0 : 1;
        if (old) {
          await run('update kh_users set name = ?, branch_id = ?, role = ?, active = ? where id = ?', name, bid, role, active, old.id);
          if (pwHash) await run('update kh_users set pass = ? where id = ?', pwHash, old.id);
          if (!active || pwHash) await run('delete from kh_sessions where user_id = ?', old.id);
          revokedId = old.id;
        } else {
          if (!pwHash) throw bad('Mật khẩu tối thiểu 6 ký tự');
          await run('insert into kh_users (username, name, role, pass, branch_id, active) values (?,?,?,?,?,?)', username, name, role, pwHash, bid, active);
        }
      }
    });
    if (revokedId) await persistRevoke(cur(), SC_SCOPE, revokedId);
    return { ok: true };
  }

  // ---------- Cloudflare: mỗi yêu cầu gọi handle(request, { db, assets }) ----------
  const json = (status, data, headers = {}) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
  const secretOk = request => {
    const got = Buffer.from(String(request.headers.get('x-sync-secret') || '')), want = Buffer.from(syncSecret);
    if (!syncSecret) throw bad('Chưa cài khóa bí mật SYNC_SECRET cho QL Khách Hàng', 503);
    if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) throw bad('Khóa bí mật không đúng', 403);
  };
  const readBody = async (request, max = 100e3) => {
    const text = await request.text(); if (text.length > max) throw bad('Dữ liệu quá lớn', 413);
    try { return text ? JSON.parse(text) : {}; } catch { throw bad('Dữ liệu gửi lên không đúng dạng'); }
  };
  async function handle(request, { db, assets, waitUntil }) {
    return als.run({ db, request, waitUntil }, async () => {
      const url = new URL(request.url), P = url.pathname, M = request.method, secure = url.protocol === 'https:' ? '; Secure' : '';
      try {
        if (P === '/sso' && M === 'GET') { // KẺNG BBQ TỔNG: đăng nhập một lần bằng mã 30 giây ký SYNC_SECRET; không có tên tài khoản trong mã thì vào bằng tài khoản quản lý chuỗi
          try {
            const p = await verifySsoWeb(url.searchParams.get('code'), syncSecret, 'khachhang');
            const token = crypto.randomBytes(24).toString('hex'), createdAt = now().toISOString();
            const wantsHtml = (request.headers.get('accept') || '').includes('text/html') && typeof assets === 'function';
            const uSql = p.a
              ? "with u as (select * from kh_users where username = ? and active = 1 limit 1), ins as (insert into kh_sessions (token, user_id, created_at) select ?, u.id, ? from u returning user_id) select u.* from u join ins on ins.user_id = u.id"
              : "with u as (select * from kh_users where branch_id is null and role = 'quanly' and active = 1 order by (username = 'admin') desc, id limit 1), ins as (insert into kh_sessions (token, user_id, created_at) select ?, u.id, ? from u returning user_id) select u.* from u join ins on ins.user_id = u.id";
            const uArgs = p.a ? [p.a, token, createdAt] : [token, createdAt];
            const [u, assetRes, allBr] = wantsHtml
              ? await Promise.all([
                  q1(uSql, ...uArgs),
                  Promise.resolve().then(() => assets(new Request(new URL('/', request.url)))).catch(() => null),
                  activeBranches(),
                ])
              : [await q1(uSql, ...uArgs), null, null];
            if (!u) throw Object.assign(new Error('Trang này chưa có tài khoản quản lý chuỗi'), { status: 403 });
            const cookie = `sid_kh=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${secure}`;
            const scVal = scSecret ? await signSession(scSecret, SC_SCOPE, token, slimUser(u), 180) : '';
            const ssoCookies = [cookie, ...(scVal ? [cookieStr('sc_kh', scVal, { maxAge: 180, secure: url.protocol === 'https:' })] : [])];
            if (wantsHtml && assetRes?.ok && (assetRes.headers.get('content-type') || '').includes('text/html')) {
              const html = await assetRes.text();
              if (html.includes('</head>')) {
                const branches = u.branch_id ? allBr.filter(b => b.id === u.branch_id) : allBr;
                const mePayload = { user: pub(u), chain: isChain(u), branches };
                const safeJson = v => JSON.stringify(v).replace(/[<>&\u2028\u2029]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
                const boot = `<script>history.replaceState(null,"","/");try{sessionStorage.setItem("me:v1",JSON.stringify(Object.assign(${safeJson(mePayload)},{_ssoAt:Date.now()})));}catch{}</script>`;
                const h = new Headers({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
                for (const c of ssoCookies) h.append('Set-Cookie', c);
                return new Response(html.replace('</head>', boot + '</head>'), { status: 200, headers: h });
              }
            }
            const rh = new Headers({ Location: '/', 'Cache-Control': 'no-store' });
            for (const c of ssoCookies) rh.append('Set-Cookie', c);
            return new Response(null, { status: 302, headers: rh });
          } catch (e) { return new Response(ssoFail(e.status ? e.message : 'Lỗi máy chủ'), { status: e.status || 500, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }); }
        }
        if (P === '/internal/sync' && M === 'POST') { secretOk(request); return json(200, await sync(await readBody(request))); }
        if (P === '/internal/summary' && M === 'GET') {
          secretOk(request);
          const days = Math.min(Math.max(Number(url.searchParams.get('days')) || 7, 1), 90), branch = Number(url.searchParams.get('branch')) || 0, fresh = url.searchParams.get('fresh') === '1';
          const out = await edgeCacheJson(request, waitUntil, `kh:sum:${days}:${branch}`, 300, () => khSummary(days, branch, fresh), {
            bypass: fresh,
            swrMs: 30_000,
            shouldCache: x => !x?.alerts?.some(a => a.text?.startsWith('Chưa đọc được')),
          });
          return json(200, out);
        }
        if (P === '/internal/bookings' && M === 'GET') { secretOk(request); // QL Nhân Sự gọi hộ web nhân viên
          const ids = String(url.searchParams.get('branches') || '').split(',').map(Number).filter(n => Number.isInteger(n) && n > 0);
          const [br, rows] = await Promise.all([activeBranches(), q(`select * from kh_bookings where branch_id in (${ids.join(',') || 0}) and date between ? and ? order by date, time, id`, date(url.searchParams.get('from'), 'từ ngày'), date(url.searchParams.get('to'), 'đến ngày'))]);
          return json(200, { list: rows.map(b => bookingOut(b, br)) }); }
        if (P === '/internal/booking-status' && M === 'POST') { secretOk(request); const body = await readBody(request);
          const b = await q1('select * from kh_bookings where id = ? and branch_id = ?', int(body.id, 'booking', { min: 1 }), int(body.branch_id, 'chi nhánh', { min: 1 }));
          if (!b) throw bad('Không tìm thấy booking', 404); if (!STATUS.includes(body.status)) throw bad('Trạng thái không hợp lệ');
          await run('update kh_bookings set status = ? where id = ?', body.status, b.id); return json(200, { ok: true }); }
        if (!P.startsWith('/api/')) return assets ? assets(request) : new Response('Không tìm thấy', { status: 404 });
        const exact = exactRoutes.get(M + ' ' + P);
        const route = exact ? { r: exact, m: { groups: {} } } : paramRoutes.map(r => r.method === M && { r, m: r.re.exec(P) }).find(x => x && x.m);
        if (!route) throw bad('Không tìm thấy', 404);
        let body = {};
        if (M === 'POST') { body = await readBody(request, P === '/api/stats/import' ? 1_000_000 : 100e3); const origin = request.headers.get('origin'); if (origin && new URL(origin).host !== url.host) throw bad('Nguồn gửi không hợp lệ', 403); }
        const hdr = new Headers(), res = { setHeader: (k, v) => hdr.append(k, v) };
        const isSession = P === '/api/auth/session' && M === 'GET';
        const forceDb = (M !== 'GET' && M !== 'HEAD') || P === '/api/auth/me' || isSession || P === '/api/auth/password';
        const req = { headers: Object.fromEntries(request.headers) }, user = (route.r.open && !isSession) ? null : await userFrom(req, { forceDb, hdr });
        if (!route.r.open && !user) {
          const eh = new Headers({ 'Cache-Control': 'no-store' });
          for (const c of hdr.getSetCookie()) eh.append('Set-Cookie', c + secure);
          return Response.json({ error: 'Vui lòng đăng nhập' }, { status: 401, headers: eh });
        }
        const out = await route.r.fn({ req, user, body, query: Object.fromEntries(url.searchParams), params: route.m.groups || {} }, res);
        const h = new Headers({ 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8' }); for (const c of hdr.getSetCookie()) h.append('Set-Cookie', c + secure);
        return new Response(JSON.stringify(out ?? { ok: true }), { status: 200, headers: h });
      } catch (e) {
        if (e instanceof HttpError) return json(e.status, { error: e.message });
        console.error(e); return json(500, { error: 'Lỗi máy chủ', code: String(e?.code ?? e?.name ?? '').slice(0, 40) });
      }
    });
  }
  return { handle, tools, withDb: (db, fn) => als.run({ db }, fn) };
}

