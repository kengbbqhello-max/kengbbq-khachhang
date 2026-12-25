// QL KHÁCH HÀNG (Kẻng BBQ): tổng quan, booking, feedback khách, thống kê khách. Giao diện dùng chung bộ style của Kẻng.
import { $, $$, api, post, esc, vnd, num, today, addDays, dmy, dmyFull, dow, toast, safe, modal, confirmBox, ic, gi, initials, download, XLSX_T, swrGet, clearSwrCache, clearAllClientCache, setSwrUser, bindNavPrefetch } from '/core.js';

const ST = { moi: 'Mới', xacnhan: 'Đã xác nhận', daden: 'Đã đến', khongden: 'Không đến', huy: 'Đã hủy' };
const ST_CLS = { moi: 'warn', xacnhan: 'accent', daden: 'ok', khongden: 'bad', huy: '' };
const me = { user: null, chain: false, branches: [] };
const f1 = v => v == null ? '—' : Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
const tr = v => v >= 1e6 ? (v / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + 'tr' : v >= 1e3 ? Math.round(v / 1e3) + 'k' : String(v);
const hm = ts => new Date(ts).toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
const limited = () => me.user.role !== 'quanly'; // CSKH: CRUD Booking + xem Feedback; Lead: xem/thêm Booking + Feedback + Thống kê khách
const canBkCrud = () => me.user.role === 'quanly' || me.user.role === 'cskh';
const ROLE = { quanly: 'Quản lý', cskh: 'NV CSKH', lead: 'Lead' };
const multi = () => me.branches.length > 1 && !me.user.branch_id;
const scoreChip = v => v == null ? '<span class="muted">—</span>' : `<span class="sc s${Math.round(v)}">${f1(v)}</span>`;
const delta = (cur, prev, inverse = false) => { if (!prev || cur == null) return ''; const p = Math.round((cur - prev) / prev * 100); if (!p) return ''; const good = inverse ? p < 0 : p > 0; return `<span class="delta ${good ? 'up' : 'down'}">${p > 0 ? '▲' : '▼'} ${Math.abs(p)}%</span>`; };
const notice = errs => errs?.length ? errs.map(e => `<div class="notice">${ic('alert')} ${esc(e)}</div>`).join('') : '';

// ---------- làm mới tự động (30 giây) cho trang đang xem ----------
let timer = 0, routeSeq = 0, routeAc = null;
const stopLive = () => clearInterval(timer);
const isEditingField = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
const live = (fn, seq = routeSeq) => { stopLive(); timer = setInterval(() => { if (seq === routeSeq && !document.querySelector('dialog[open]') && !document.hidden && !isEditingField()) fn().catch(() => {}); }, 30000); };
const clearSwr = () => clearSwrCache();

// ---------- hiệu ứng hoa mai rơi nhẹ (không cản thao tác) ----------
function initHoaMai() {
  if (document.querySelector('.keng-mai-layer')) return;
  const items = [
    { left: 6, dur: 13.5, delay: 0, size: 15, flower: true },
    { left: 17, dur: 16.5, delay: 4.2, size: 11, flower: false },
    { left: 29, dur: 14.5, delay: 2.1, size: 16, flower: true },
    { left: 42, dur: 18, delay: 7.3, size: 10, flower: false },
    { left: 55, dur: 15, delay: 1.4, size: 14, flower: true },
    { left: 68, dur: 14, delay: 5.8, size: 11, flower: false },
    { left: 80, dur: 17.5, delay: 3.2, size: 16, flower: true },
    { left: 92, dur: 15.5, delay: 8.4, size: 12, flower: false },
  ];
  const layer = document.createElement('div');
  layer.className = 'keng-mai-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = items.map(it => it.flower
    ? `<svg class="keng-mai-petal" style="left:${it.left}%;width:${it.size}px;height:${it.size}px;animation-duration:${it.dur}s;animation-delay:-${it.delay}s" viewBox="0 0 24 24"><g fill="#f3c13a" opacity=".82"><circle cx="12" cy="6" r="3.6"/><circle cx="17.7" cy="10.1" r="3.6"/><circle cx="15.5" cy="16.8" r="3.6"/><circle cx="8.5" cy="16.8" r="3.6"/><circle cx="6.3" cy="10.1" r="3.6"/></g><circle cx="12" cy="12" r="2.2" fill="#c97a10"/></svg>`
    : `<svg class="keng-mai-petal" style="left:${it.left}%;width:${it.size}px;height:${it.size}px;animation-duration:${it.dur}s;animation-delay:-${it.delay}s" viewBox="0 0 20 20"><path d="M10 1 C14 5,16 11,10 19 C4 11,6 5,10 1 Z" fill="#f4c44e" opacity=".72"/></svg>`
  ).join('');
  document.body.append(layer);
}

// ---------- biểu đồ ----------
function barChart(items, { fmt = tr, color = '#a81922', peakColor = '#d89c2e', h = 170 } = {}) {
  if (!items.length || !items.some(i => i.v)) return '<p class="empty">Chưa có dữ liệu.</p>';
  const W = 600, pad = 22, bw = (W - 10) / items.length, max = Math.max(...items.map(i => i.v)) || 1, every = Math.ceil(items.length / 12), vals = items.length <= 14;
  return `<svg class="chart" viewBox="0 0 ${W} ${h + 26}" role="img">${items.map((it, i) => { const bh = Math.round(it.v / max * (h - pad)), x = 5 + i * bw, fill = it.color || (it.v === max && items.length > 1 ? peakColor : color);
    return `<g class="bar"><title>${esc(it.label)}: ${fmt(it.v)}</title><rect x="${x + bw * .15}" y="${h - bh}" width="${bw * .7}" height="${Math.max(bh, it.v ? 2 : 0)}" rx="5" fill="${fill}"/>
      ${vals && it.v ? `<text class="val" x="${x + bw / 2}" y="${h - bh - 4}" text-anchor="middle">${fmt(it.v)}</text>` : ''}${i % every === 0 ? `<text x="${x + bw / 2}" y="${h + 16}" text-anchor="middle">${esc(it.label)}</text>` : ''}</g>`; }).join('')}</svg>`;
}
const hbars = (list, max = 5) => list.length ? `<div class="hbars crit">${list.map(c => `<div class="hb" title="${esc(c.name)}"><span>${esc(c.name)}</span><div class="track"><i style="width:${(c.avg || 0) / max * 100}%"></i></div><b>${f1(c.avg)}</b></div>`).join('')}</div>` : '<p class="empty">Chưa có dữ liệu.</p>';
const groups = crit => [...new Set(crit.map(c => c.group))].map(g => ({ name: g, avg: avgOf(crit.filter(c => c.group === g).map(c => c.avg)) }));
const avgOf = a => { const x = a.filter(v => v != null); return x.length ? Math.round(x.reduce((s, v) => s + v, 0) / x.length * 100) / 100 : null; };

// ---------- khoảng ngày dùng chung cho Feedback, Thống kê ----------
let range = '30', rFrom = '', rTo = '';
const rangeOf = () => { const t = today(), mo = t.slice(0, 7); if (range === 'thang') return [mo + '-01', t]; if (range === '7') return [addDays(t, -6), t]; if (range === '30') return [addDays(t, -29), t]; if (range === '90') return [addDays(t, -89), t]; return [rFrom || addDays(t, -29), rTo || t]; };
const rangeBar = (redraw, box) => { const [from, to] = rangeOf();
  const html = `<select id="rg" aria-label="Khoảng ngày">${[['7', '7 ngày qua'], ['thang', 'Tháng này'], ['30', '30 ngày qua'], ['90', '90 ngày qua'], ['tuy', 'Tùy chọn']].map(([k, l]) => `<option value="${k}" ${range === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
    ${range === 'tuy' ? `<input type="date" id="f1" value="${from}"><input type="date" id="f2" value="${to}" max="${today()}">` : `<span class="muted">${dmyFull(from)} – ${dmyFull(to)}</span>`}`;
  return { html, from, to, bind: () => { $('#rg', box).onchange = e => { range = e.target.value; redraw(); }; $('#f1', box)?.addEventListener('change', e => { rFrom = e.target.value; redraw(); }); $('#f2', box)?.addEventListener('change', e => { rTo = e.target.value; redraw(); }); } }; };

// ================= TỔNG QUAN =================
let dashDays = 7, dashBkAll = false;
async function tongQuan(el, mySeq = routeSeq, signal) {
  let draw, lastD = null, lastBk = null;
  const render = (d, todayBk) => {
    if (!d || !todayBk) return;
    const s = d.stats, sv = d.survey, b = d.booking, f = d.feedback, cur = s.cur, prev = s.prev;
    const kpi = (icon, label, val, note, cls = '') => `<div class="tile kpi ${cls}"><div class="kh">${gi(icon)}<span>${label}</span></div><div class="big">${val}</div><div class="muted">${note}</div></div>`;
    const weak = [...sv.cur.criteria].filter(c => c.avg != null).sort((x, y) => x.avg - y.avg).slice(0, 3);
    const branchTitle = me.user.branch_id || !multi() ? esc(me.branches[0]?.name || '') : (localStorage.getItem('nv-branch') && localStorage.getItem('nv-branch') !== 'all' ? esc(me.branches.find(x => String(x.id) === localStorage.getItem('nv-branch'))?.name || 'Cả chuỗi') : 'Cả chuỗi');
    const activeToday = todayBk.filter(x => x.status !== 'huy');
    const visibleBk = dashBkAll ? todayBk : todayBk.slice(0, 5);
    el.innerHTML = `<div class="page-head"><div><h1>Tổng quan khách hàng</h1><div class="upd">${branchTitle} · cập nhật lúc ${hm(Date.now())}, tự làm mới mỗi 30 giây</div></div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><div class="tabs">${[7, 30, 90].map(n => `<button data-n="${n}" class="${n === dashDays ? 'on' : ''}">${n} ngày</button>`).join('')}</div><button class="primary fab" id="addBk" aria-label="Thêm booking">${ic('plus')} Thêm booking</button></div></div>${notice(d.errors)}
      <div class="tet-ribbon"><div class="tet-ribbon-left"><div class="tet-ribbon-ic" aria-hidden="true">${ic('flame')}</div><div><div class="tet-ribbon-title">Xuân An Khang · ${branchTitle}</div><div class="tet-ribbon-sub">Hôm nay có <b>${activeToday.length} lượt booking</b> (${activeToday.reduce((a, x) => a + x.guests, 0)} khách) · <b>${b.pending}</b> chờ xác nhận${f.che_open ? ` · <b>${f.che_open}</b> lời chê chưa có phương án` : ''}</div></div></div><a class="tet-ribbon-cta" href="#/booking">Mở lịch Booking →</a></div>
      <div class="kpis-6">
        ${kpi('calendar', 'Booking hôm nay', `${b.today.count} <small>lượt</small>`, `${b.today.guests} khách · mai ${b.tomorrow.count} lượt, ${b.tomorrow.guests} khách`)}
        ${kpi('bell', 'Booking chờ xác nhận', b.pending, `<a href="#/booking">Mở booking</a>${b.no_show_pct != null ? ` · không đến ${b.no_show_pct}%` : ''}`, b.pending ? 'warn' : '')}
        ${kpi('cash', 'Doanh thu', vnd(cur.revenue) + delta(cur.revenue, prev.revenue), `${d.days} ngày qua so với ${d.days} ngày trước`)}
        ${kpi('users', 'Số khách', num(cur.guests) + delta(cur.guests, prev.guests), `${num(cur.tables)} lượt bàn${cur.per_guest_rev ? ' · ' + vnd(cur.per_guest_rev) + '/khách' : ''}`)}
        ${kpi('star', 'Khảo sát hài lòng', `${f1(sv.cur.overall)}<small>/5</small>` + delta(sv.cur.overall, sv.prev_overall), `${sv.cur.n} phiếu${sv.cur.happy_pct != null ? ' · ' + sv.cur.happy_pct + '% từ 4 sao' : ''}`)}
        ${kpi('clipboard', 'Feedback nhân viên', `${f.khen} khen · ${f.che} chê`, f.che_open ? `<b>${f.che_open}</b> lời chê chưa có phương án` : `${f.dong_gop} đóng góp`, f.che_open ? 'warn' : '')}</div>
      <div class="card"><div class="card-head"><h2>${gi('calendar')} Booking hôm nay <span class="bk-count-pill">${activeToday.length} lượt</span></h2><a href="#/booking" style="font-size:.85rem;font-weight:700">Xem các ngày khác →</a></div>${visibleBk.length ? visibleBk.map(bkRow).join('') : '<p class="empty">Hôm nay chưa có booking.</p>'}${todayBk.length > 5 ? `<div class="bk-more-bar"><span class="muted">Đang hiện ${visibleBk.length} / ${todayBk.length} lượt hôm nay</span><button type="button" class="bk-more-btn" id="toggleBkAll">${dashBkAll ? 'Thu gọn ↑' : `Xem tất cả (${todayBk.length}) ↓`}</button></div>` : ''}</div>
      <div class="grid2"><div class="card"><h2>${gi('cash')} Doanh thu theo ngày</h2>${barChart(s.series.map(x => ({ label: dmy(x.date), v: x.revenue })))}</div>
        <div class="card"><h2>${gi('calendar')} Lịch booking 7 ngày tới</h2>${barChart(b.upcoming.map(x => ({ label: dow(x.date) + ' ' + dmy(x.date), v: x.count })), { fmt: String, color: '#b84326', peakColor: '#d89c2e' })}<p class="muted" style="margin-bottom:0">${b.upcoming.reduce((a, x) => a + x.guests, 0)} khách đã đặt trong 7 ngày tới.</p></div></div>
      ${d.compare.length ? `<div class="card"><h2>${gi('store')} So sánh chi nhánh (${d.days} ngày)</h2><div class="table-wrap"><table><thead><tr><th>Chi nhánh</th><th class="num">Doanh thu</th><th class="num">Khách</th><th class="num">DT/khách</th><th class="num">Booking sắp tới</th><th class="num">Khảo sát</th><th class="num">Khen / Chê</th></tr></thead>
        <tbody>${d.compare.map(c => `<tr><td><b>${esc(c.name)}</b></td><td class="num">${vnd(c.revenue)}</td><td class="num">${num(c.guests)}</td><td class="num">${c.per_guest_rev ? vnd(c.per_guest_rev) : '—'}</td><td class="num">${c.upcoming}</td><td class="num">${scoreChip(c.survey_overall)} <span class="muted">(${c.survey_n})</span></td><td class="num">${c.khen} / ${c.che}${c.che_open ? ` <span class="badge bad">${c.che_open} chưa xử lý</span>` : ''}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
      <div class="grid2"><div class="card"><h2>${gi('star')} Khảo sát theo nhóm</h2>${hbars(groups(sv.cur.criteria))}
        ${weak.length ? `<h3 style="margin-bottom:6px">Cần cải thiện nhất</h3>${hbars(weak)}` : ''}</div>
        <div class="card"><h2>${gi('alert')} Lời chê gần đây</h2>${f.recent_che.length ? f.recent_che.map(r => `<div class="quote"><div class="sub">${dmy(r.date)} · ${esc(r.branch)}${r.author ? ' · ' + esc(r.author) : ''} · ${esc(r.category)} ${r.solution ? '<span class="badge ok">Đã có phương án</span>' : '<span class="badge bad">Chưa xử lý</span>'}</div>${esc(r.content)}</div>`).join('') : '<p class="empty">Không có lời chê nào trong kỳ.</p>'}
          <p style="margin-bottom:0"><a href="#/feedback">Xem tất cả feedback</a></p></div></div>
      <div class="grid2"><div class="card"><h2>${gi('bell')} Khảo sát điểm thấp (≤ 3 sao)</h2>${sv.low.length ? sv.low.map(r => `<div class="quote"><div class="sub">${esc(r.ts)} · ${esc(r.branch)} · ${scoreChip(r.overall)}</div>${esc(r.comment || '(không có góp ý)')}</div>`).join('') : '<p class="empty">Không có phiếu điểm thấp.</p>'}</div>
        <div class="card"><h2>${gi('send')} Góp ý mới từ khách</h2>${sv.comments.length ? sv.comments.map(r => `<div class="quote"><div class="sub">${esc(r.ts)} · ${esc(r.branch)} · ${scoreChip(r.overall)}</div>${esc(r.comment)}</div>`).join('') : '<p class="empty">Chưa có góp ý trong kỳ.</p>'}</div></div>`;
    $('#addBk', el).onclick = () => form(null, draw);
    $('#toggleBkAll', el)?.addEventListener('click', () => { dashBkAll = !dashBkAll; render(lastD, lastBk); });
    bindBk(el, todayBk, draw, () => render(lastD, lastBk));
    $$('[data-n]', el).forEach(x => x.onclick = () => { dashDays = Number(x.dataset.n); stopLive(); tongQuan(el, mySeq, signal); });
  };
  draw = async () => {
    await Promise.all([
      swrGet('/api/dashboard?days=' + dashDays, { freshMs: 10_000, signal, onData: d => { if (mySeq !== routeSeq) return; lastD = d; render(lastD, lastBk); } }),
      swrGet(`/api/bookings?from=${today()}&to=${today()}`, { freshMs: 0, signal, onData: b => { if (mySeq !== routeSeq) return; lastBk = b; render(lastD, lastBk); } }),
    ]);
  };
  await draw(); if (mySeq === routeSeq) live(draw, mySeq);
}

// ================= BOOKING =================
// Lưu Decor & Đặt cọc gọn trong trường note để tương thích 100% database hiện tại và hiển thị rõ bên Kẻng NV.
function parseBkNote(raw) {
  let s = String(raw || '').trim();
  let hasDecor = false, decorNote = '', hasDeposit = false, depositItem = '';
  s = s.replace(/\[Decor(?::\s*([^\]]*))?\]/i, (_, d) => { hasDecor = true; decorNote = (d || '').trim(); return ''; });
  s = s.replace(/\[Cọc:\s*([^\]]+)\]/i, (_, c) => { hasDeposit = true; depositItem = (c || '').trim(); return ''; });
  return { hasDecor, decorNote, hasDeposit, depositItem, plain: s.replace(/\s+/g, ' ').trim() };
}
function encodeBkNote({ hasDecor, decorNote, hasDeposit, depositItem, plain }) {
  const parts = [];
  if (hasDecor) parts.push(decorNote ? `[Decor: ${decorNote}]` : '[Decor]');
  if (hasDeposit && depositItem) parts.push(`[Cọc: ${depositItem}]`);
  if (plain) parts.push(plain);
  return parts.join(' ').slice(0, 500);
}
const bkRow = b => {
  const meta = parseBkNote(b.note);
  return `<div class="bk-row ${b.status === 'huy' || b.status === 'khongden' ? 'dim' : ''}"><div class="tm">${esc(b.time)}<small>${b.guests} khách</small></div>
        <div><div class="nm">${esc(b.name)} <span class="badge ${ST_CLS[b.status]}">${ST[b.status]}</span> ${multi() ? `<span class="badge">${esc(b.branch)}</span>` : ''}${meta.hasDecor ? ` <span class="badge decor">Có decor</span>` : ''}${meta.hasDeposit ? ` <span class="badge dep-ok">Có cọc: ${esc(meta.depositItem)}</span>` : ' <span class="badge dep-no">Không cọc</span>'}</div><div class="sub">${b.phone ? `<a class="bk-phone" href="tel:${esc(b.phone)}">${ic('call')} ${esc(b.phone)}</a>` : ''}${meta.hasDecor && meta.decorNote ? `<span>Decor: ${esc(meta.decorNote)}</span>` : ''}${meta.plain ? `<span>${esc(meta.plain)}</span>` : ''}</div></div>
        <div class="bk-act">${b.status === 'moi' ? `<button class="sm primary" data-s="${b.id}:xacnhan">Xác nhận</button>` : ''}${['moi', 'xacnhan'].includes(b.status) ? `<button class="sm" data-s="${b.id}:daden">Đã đến</button><button class="sm" data-s="${b.id}:khongden">Không đến</button><button class="sm danger" data-s="${b.id}:huy">Hủy</button>` : `<button class="sm" data-s="${b.id}:moi">Mở lại</button>`}
        ${canBkCrud() ? `<button class="sm" data-e="${b.id}">Sửa</button>` : ''}</div></div>`;
};
const bindBk = (el, all, redraw, optimisticRepaint = null) => {
  $$('[data-s]', el).forEach(x => x.onclick = safe(async () => {
    const [idStr, status] = x.dataset.s.split(':'), id = Number(idStr);
    const item = all.find(b => b.id === id), prev = item?.status;
    if (item && optimisticRepaint) { item.status = status; optimisticRepaint(all); }
    try {
      await post(`/api/bookings/${id}/status`, { status });
      if (!optimisticRepaint) redraw();
    } catch (e) {
      if (item && optimisticRepaint) { item.status = prev; optimisticRepaint(all); }
      throw e;
    }
  }));
  $$('[data-e]', el).forEach(x => x.onclick = () => form(all.find(b => b.id === Number(x.dataset.e)), redraw));
};
let bkRange = 'homnay', bkFrom = '', bkTo = '', bkStatus = '';
const bkDates = () => { const t = today(); return { homnay: [t, t], ngaymai: [addDays(t, 1), addDays(t, 1)], tuan: [t, addDays(t, 6)], qua: [addDays(t, -6), t], tuy: [bkFrom || t, bkTo || addDays(t, 6)] }[bkRange]; };
async function booking(el, mySeq = routeSeq, signal) {
  let cachedAll = [], curFrom = '', curTo = '';
  let draw;
  const paintBooking = all => {
    cachedAll = all;
    const list = bkStatus ? all.filter(b => b.status === bkStatus) : all, live_ = all.filter(b => b.status !== 'huy');
    const days = [...new Set(list.map(b => b.date))];
    el.innerHTML = `<div class="page-head"><div><h1>Booking</h1><div class="upd">${live_.length} lượt · ${live_.reduce((s, b) => s + b.guests, 0)} khách (không tính đã hủy)</div></div><button class="primary" id="add">${ic('plus')} Thêm booking</button></div>
      <div class="toolbar"><div class="tabs">${[['homnay', 'Hôm nay'], ['ngaymai', 'Ngày mai'], ['tuan', '7 ngày tới'], ['qua', '7 ngày qua'], ['tuy', 'Tùy chọn']].map(([k, l]) => `<button data-r="${k}" class="${bkRange === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      ${bkRange === 'tuy' ? `<input type="date" id="f1" value="${curFrom}"><input type="date" id="f2" value="${curTo}">` : ''}
      <select id="st" aria-label="Lọc trạng thái"><option value="">Mọi trạng thái</option>${Object.entries(ST).map(([k, l]) => `<option value="${k}" ${bkStatus === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      ${days.length ? days.map(d => `<div class="bk-day">${dow(d)} ${dmyFull(d)}${d === today() ? ' · Hôm nay' : ''}</div>${list.filter(b => b.date === d).map(b => `${bkRow(b)}`).join('')}`).join('') : '<div class="card empty">Không có booking nào trong khoảng này.</div>'}`;
    $$('[data-r]', el).forEach(x => x.onclick = () => { bkRange = x.dataset.r; draw(); });
    $('#f1', el)?.addEventListener('change', e => { bkFrom = e.target.value; draw(); }); $('#f2', el)?.addEventListener('change', e => { bkTo = e.target.value; draw(); });
    $('#st', el).onchange = e => { bkStatus = e.target.value; paintBooking(cachedAll); };
    bindBk(el, all, draw, paintBooking);
    $('#add', el).onclick = () => form(null, draw);
  };
  draw = async () => {
    const [from, to] = bkDates(); curFrom = from; curTo = to;
    await swrGet(`/api/bookings?from=${from}&to=${to}`, { freshMs: 0, signal, onData: all => { if (mySeq === routeSeq) paintBooking(all); } });
  };
  await draw(); if (mySeq === routeSeq) live(draw, mySeq);
}
function form(b, redraw) {
  const sel = localStorage.getItem('nv-branch'), need = !me.user.branch_id, def = b?.branch_id ?? (sel && sel !== 'all' ? Number(sel) : '');
  const meta = parseBkNote(b?.note);
  const d = modal(`<h2>${b ? 'Sửa booking' : 'Thêm booking'}</h2><form id="f">
    ${need ? `<p><label for="br">Chi nhánh</label><select id="br" required><option value="">— Chọn chi nhánh —</option>${me.branches.map(x => `<option value="${x.id}" ${x.id === def ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></p>` : `<p class="muted" style="margin-top:0">${gi('store')} ${esc(me.branches[0]?.name || '')}</p>`}
    <div class="grid2" style="gap:10px"><p><label for="dt">Ngày</label><input type="date" id="dt" value="${b?.date || today()}" required></p><p><label for="tm">Giờ</label><input type="time" id="tm" value="${b?.time || '19:00'}" required></p></div>
    <p><label for="nm">Tên khách</label><input id="nm" value="${esc(b?.name || '')}" maxlength="80" required></p>
    <div class="grid2" style="gap:10px"><p><label for="ph">Số điện thoại</label><input id="ph" inputmode="tel" value="${esc(b?.phone || '')}" maxlength="50"></p><p><label for="gs">Số khách</label><input id="gs" type="number" min="1" max="500" value="${b?.guests || 2}" required></p></div>
    <div class="grid2" style="gap:10px"><p><label for="dc">Decor</label><select id="dc"><option value="no" ${!meta.hasDecor ? 'selected' : ''}>Không decor</option><option value="yes" ${meta.hasDecor ? 'selected' : ''}>Có decor</option></select></p><p id="dcnWrap" ${meta.hasDecor ? '' : 'hidden'}><label for="dcn">Chi tiết decor</label><input id="dcn" value="${esc(meta.decorNote)}" maxlength="120" placeholder="VD: Sinh nhật, bóng bay..."></p></div>
    <div class="dep-box"><p style="margin:0"><label for="dp">Đặt cọc</label><select id="dp"><option value="no" ${!meta.hasDeposit ? 'selected' : ''}>Không cọc</option><option value="yes" ${meta.hasDeposit ? 'selected' : ''}>Có cọc</option></select></p>
      <div id="dpiWrap" ${meta.hasDeposit ? '' : 'hidden'} style="margin-top:10px"><label for="dpi">Cọc cái gì?</label><input id="dpi" value="${esc(meta.depositItem)}" maxlength="160" placeholder="VD: Cọc giữ bàn 500k, Cọc món, Cọc decor...">
      <div class="dep-chips"><button type="button" data-dep="Cọc giữ bàn">Giữ bàn</button><button type="button" data-dep="Cọc món đặt trước">Cọc món</button><button type="button" data-dep="Cọc decor">Cọc decor</button><button type="button" data-dep="Cọc bàn + Decor">Bàn + Decor</button></div></div></div>
    <p><label for="nt">Ghi chú (sinh nhật, ghế trẻ em, ...)</label><input id="nt" value="${esc(meta.plain)}" maxlength="300"></p>
    <div class="row">${b && canBkCrud() ? '<button type="button" class="danger" id="del">Xóa</button>' : ''}<button type="button" data-close>Hủy</button><button class="primary">Lưu</button></div></form>`, 'dlg-sm');
  const syncExtra = () => {
    $('#dcnWrap', d).hidden = $('#dc', d).value !== 'yes';
    const hasDep = $('#dp', d).value === 'yes';
    $('#dpiWrap', d).hidden = !hasDep;
    $('#dpi', d).required = hasDep;
  };
  syncExtra();
  $('#dc', d).onchange = syncExtra;
  $('#dp', d).onchange = syncExtra;
  $$('[data-dep]', d).forEach(btn => btn.onclick = () => { $('#dpi', d).value = btn.dataset.dep; $('#dpi', d).focus(); });
  $('#f', d).onsubmit = safe(async e => {
    e.preventDefault();
    const note = encodeBkNote({
      hasDecor: $('#dc', d).value === 'yes',
      decorNote: $('#dcn', d).value.trim(),
      hasDeposit: $('#dp', d).value === 'yes',
      depositItem: $('#dpi', d).value.trim(),
      plain: $('#nt', d).value.trim(),
    });
    await post('/api/bookings', { id: b?.id, branch_id: $('#br', d)?.value, date: $('#dt', d).value, time: $('#tm', d).value, name: $('#nm', d).value, phone: $('#ph', d).value, guests: Number($('#gs', d).value), note });
    d.close(); toast('Đã lưu booking'); redraw();
  });
  $('#del', d)?.addEventListener('click', safe(async () => { if (await confirmBox('Xóa booking này?')) { await post(`/api/bookings/${b.id}/delete`); d.close(); toast('Đã xóa'); redraw(); } }));
}

// ================= FEEDBACK =================
let fbTab = 'nv', fbKind = '', fbOnly = '';
const KIND = { 'Khen': 'badge ok', 'Chê': 'badge bad', 'Đóng góp': 'badge accent' };
async function feedback(el, mySeq = routeSeq, signal) {
  const draw = async () => {
    const rb = rangeBar(() => feedback(el, mySeq, signal), el);
    el.innerHTML = `<div class="page-head"><h1>Feedback khách hàng</h1></div><div class="toolbar"><div class="tabs"><button data-t="nv" class="${fbTab === 'nv' ? 'on' : ''}">Từ nhân viên</button><button data-t="sv" class="${fbTab === 'sv' ? 'on' : ''}">Khảo sát khách (Google Sheet)</button></div>${rb.html}</div><div id="body"><p class="muted">Đang tải…</p></div>`;
    rb.bind(); $$('[data-t]', el).forEach(x => x.onclick = () => { fbTab = x.dataset.t; feedback(el, mySeq, signal); });
    const box = $('#body', el), q = `from=${rb.from}&to=${rb.to}`;
    if (fbTab === 'nv') {
      const d = await api('/api/feedback?' + q, { signal });
      if (mySeq !== routeSeq) return;
      const n = k => d.list.filter(r => r.kind === k).length, open = d.list.filter(r => r.kind === 'Chê' && !r.solution).length;
      box.innerHTML = `${notice([d.error].filter(Boolean))}<div class="kpis"><div class="tile kpi"><div class="kh">${gi('checkc')}<span>Khen</span></div><div class="big">${n('Khen')}</div></div><div class="tile kpi"><div class="kh">${gi('alert')}<span>Chê</span></div><div class="big">${n('Chê')}</div></div>
        <div class="tile kpi"><div class="kh">${gi('send')}<span>Đóng góp</span></div><div class="big">${n('Đóng góp')}</div></div><div class="tile kpi ${open ? 'warn' : ''}"><div class="kh">${gi('bell')}<span>Chê chưa có phương án</span></div><div class="big">${open}</div></div></div>
        <div class="card"><div class="toolbar"><select id="fk" aria-label="Lọc loại feedback"><option value="">Mọi loại</option>${['Khen', 'Chê', 'Đóng góp'].map(k => `<option ${fbKind === k ? 'selected' : ''}>${k}</option>`).join('')}</select><span class="muted">Nhân viên nhập trên Kẻng NV; xử lý và sửa ở QL Nhân Sự. Trang này chỉ xem.</span></div>
        <div class="table-wrap"><table class="fb-table"><thead><tr><th>Ngày</th><th>Chi nhánh</th><th>Nhân viên</th><th>Loại</th><th>Phân loại</th><th>Nội dung</th><th>Phương án</th><th class="col-center">Cảm ơn</th></tr></thead><tbody id="fbNvRows"></tbody></table></div></div>`;
      const paintFbNv = () => {
        const list = fbKind ? d.list.filter(r => r.kind === fbKind) : d.list;
        $('#fbNvRows', box).innerHTML = list.map(r => `<tr><td>${dmy(r.date)}</td><td style="white-space:nowrap">${esc(r.branch)}</td><td style="white-space:nowrap">${esc(r.author) || '—'}</td><td><span class="${KIND[r.kind] || 'badge'}">${esc(r.kind)}</span></td><td>${esc(r.category)}</td><td class="col-content">${esc(r.content)}</td><td class="col-solution">${esc(r.solution) || (r.kind === 'Chê' ? '<span class="badge bad">Chưa có</span>' : '')}</td><td class="col-center">${r.thanked ? '✓' : ''}</td></tr>`).join('') || `<tr><td colspan="8" class="empty">Không có feedback.</td></tr>`;
      };
      paintFbNv();
      $('#fk', box).onchange = e => { fbKind = e.target.value; paintFbNv(); };
    } else {
      const d = await api('/api/survey?' + q, { signal }), s = d.summary;
      if (mySeq !== routeSeq) return;
      box.innerHTML = `${notice([d.error].filter(Boolean))}<div class="kpis">
        <div class="tile kpi"><div class="kh">${gi('clipboard')}<span>Số phiếu</span></div><div class="big">${s.n}</div></div>
        <div class="tile kpi"><div class="kh">${gi('star')}<span>Hài lòng tổng thể</span></div><div class="big">${f1(s.overall)}<small>/5</small></div><div class="muted">${s.happy_pct != null ? s.happy_pct + '% chấm từ 4 sao' : ''}</div></div>
        <div class="tile kpi"><div class="kh">${gi('undo')}<span>Sẵn sàng quay lại</span></div><div class="big">${f1(s.back)}<small>/5</small></div></div>
        <div class="tile kpi"><div class="kh">${gi('hand')}<span>Sẵn sàng giới thiệu</span></div><div class="big">${f1(s.refer)}<small>/5</small></div></div></div>
        <p class="upd">Đọc trực tiếp từ Google Sheet, cập nhật lúc ${d.fetched_at ? hm(d.fetched_at) : '—'}, tự làm mới mỗi 30 giây.</p>
        ${d.unmatched.length ? `<div class="notice">${ic('alert')} Có phiếu từ chi nhánh chưa nối với chi nhánh nào trong hệ thống: <b>${d.unmatched.map(esc).join(', ')}</b>. Vào <a href="#/cai-dat">Cài đặt</a> để nối.</div>` : ''}
        <div class="grid2"><div class="card"><h2>${gi('star')} Điểm theo tiêu chí</h2>${hbars(s.criteria.filter(c => c.avg != null))}</div>
        <div class="card"><h2>${gi('store')} Theo chi nhánh</h2>${d.by_branch.length ? `<div class="table-wrap"><table><thead><tr><th>Chi nhánh</th><th class="num">Phiếu</th><th class="num">Điểm</th><th class="num">≥ 4 sao</th></tr></thead><tbody>${d.by_branch.map(b => `<tr><td><b>${esc(b.name)}</b></td><td class="num">${b.n}</td><td class="num">${scoreChip(b.overall)}</td><td class="num">${b.happy_pct != null ? b.happy_pct + '%' : '—'}</td></tr>`).join('')}</tbody></table></div>` : ''}</div></div>
        <div class="card"><h2>${gi('send')} Phiếu khảo sát</h2><div class="toolbar"><select id="fo" aria-label="Lọc phiếu khảo sát"><option value="">Tất cả phiếu</option><option value="cmt" ${fbOnly === 'cmt' ? 'selected' : ''}>Có góp ý</option><option value="low" ${fbOnly === 'low' ? 'selected' : ''}>Điểm thấp (≤ 3)</option></select><span class="muted" id="foCount"></span></div>
        <div id="fbSvRows"></div></div>`;
      const paintFbSv = () => {
        const list = fbOnly === 'cmt' ? d.list.filter(r => r.comment) : fbOnly === 'low' ? d.list.filter(r => r.overall != null && r.overall <= 3) : d.list;
        $('#foCount', box).textContent = `${list.length} phiếu`;
        $('#fbSvRows', box).innerHTML = (list.slice(0, 100).map(r => `<div class="quote"><div class="sub">${esc(r.ts)} · ${esc(r.branch)} · ${esc([r.who, r.age].filter(Boolean).join(', '))} · tổng thể ${scoreChip(r.overall)} · quay lại ${scoreChip(r.back)}</div>${r.comment ? esc(r.comment) : '<span class="muted">(không có góp ý)</span>'}</div>`).join('') || '<p class="empty">Không có phiếu.</p>') + (list.length > 100 ? '<p class="muted">Chỉ hiện 100 phiếu mới nhất, thu hẹp khoảng ngày để xem thêm.</p>' : '');
      };
      paintFbSv();
      $('#fo', box).onchange = e => { fbOnly = e.target.value; paintFbSv(); };
      live(async () => { if (fbTab === 'sv') await draw(); }, mySeq);
      return;
    }
    stopLive();
  };
  await draw();
}

// ================= THỐNG KÊ KHÁCH (nhập tại đây: Quản lý và Lead; nhập Excel: Quản lý) =================
// Chi nhánh đang ghi: tài khoản gắn chi nhánh là chi nhánh đó; tài khoản chuỗi dùng chi nhánh chọn trên đầu trang.
const pickedBranch = () => me.user.branch_id || Number(localStorage.getItem('nv-branch')) || 0;
const branchField = def => me.user.branch_id ? '' : `<p><label for="br">Chi nhánh</label><select id="br" required><option value="">— Chọn chi nhánh —</option>${me.branches.map(x => `<option value="${x.id}" ${x.id === def ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></p>`;
function statForm(s, d0, done) {
  const opts = (list, cur) => `<option value="">Chưa chọn</option>${list.map(x => `<option ${cur === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}`, v = x => x ?? '';
  const d = modal(`<h2>${gi('users')} Thống kê khách ngày</h2><form id="f">${branchField(s.branch_id || pickedBranch())}
    <p><label for="d">Ngày</label><input id="d" type="date" max="${today()}" value="${s.date}" required></p>
    <p><label for="rv">Doanh thu (₫)</label><input id="rv" inputmode="numeric" value="${v(s.revenue)}" placeholder="11729150" required></p>
    <div class="grid2" style="gap:10px"><p><label for="tb">Số lượt bàn</label><input id="tb" inputmode="numeric" value="${v(s.tables)}"></p><p><label for="gu">Số lượng khách</label><input id="gu" inputmode="numeric" value="${v(s.guests)}"></p></div>
    <p><label for="ge">Tỉ lệ nam/nữ</label><select id="ge">${opts(d0.gender, s.gender)}</select></p><p><label for="cr">Phần đông khách</label><select id="cr">${opts(d0.crowd, s.crowd)}</select></p>
    <div class="row"><button type="button" data-close>Hủy</button><button class="primary">Lưu</button></div></form>`, 'dlg-sm');
  $('#f', d).onsubmit = safe(async e => { e.preventDefault(); await post('/api/stats/save', { branch_id: $('#br', d)?.value, date: $('#d', d).value, revenue: $('#rv', d).value, tables: $('#tb', d).value, guests: $('#gu', d).value, gender: $('#ge', d).value, crowd: $('#cr', d).value }); d.close(); toast('Đã lưu'); done(); });
}

// "20/10/2026", "20/10" (thiếu năm thì lấy năm nay, ra ngày chưa tới thì lùi một năm), hoặc "2026-10-20"
function toIso(v) {
  const s = String(v ?? '').trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{4}))?$/); if (!m) return null;
  const pad = n => String(n).padStart(2, '0'), y = m[3] || today().slice(0, 4), iso = `${y}-${pad(m[2])}-${pad(m[1])}`;
  return !m[3] && iso > today() ? `${y - 1}-${pad(m[2])}-${pad(m[1])}` : iso;
}
const loadXlsx = () => window.XLSX ? Promise.resolve() : new Promise((ok, fail) => { const s = document.createElement('script'); s.src = '/vendor/xlsx.mini.min.js'; s.onload = ok; s.onerror = () => fail(new Error('Không tải được bộ đọc Excel')); document.head.append(s); });
function statImport(done) {
  const bid = pickedBranch(); if (!bid) return toast('Chọn một chi nhánh ở đầu trang trước khi nhập', true);
  const name = me.branches.find(b => b.id === bid)?.name || '';
  const d = modal(`<h2>${gi('upload')} Nhập từ Excel · ${esc(name)}</h2><p class="muted">Google Sheets: Tệp → Tải xuống → .xlsx. Cột A ngày, B doanh thu, C lượt bàn, D khách, E nam/nữ, F phần đông khách. Ngày đã có số liệu sẽ được cập nhật.</p>
    <p><input type="file" id="fl" accept=".xlsx,.xls,.csv"></p><p id="shw" hidden><label>Chọn sheet</label><select id="sh"></select></p><div id="prev"></div><p><button type="button" data-close style="width:100%">Đóng</button></p>`, 'dlg-sm');
  $('#fl', d).onchange = safe(async e => {
    const f = e.target.files[0]; if (!f) return; await loadXlsx(); const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' }), sel = $('#sh', d), prev = $('#prev', d);
    sel.innerHTML = wb.SheetNames.map(n => `<option>${esc(n)}</option>`).join(''); $('#shw', d).hidden = wb.SheetNames.length < 2;
    const show = () => {
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[sel.value], { header: 1, raw: false, defval: '' }).map(r => ({ date: toIso(r[0]), revenue: r[1], tables: r[2], guests: r[3], gender: r[4], crowd: r[5] })).filter(r => r.date && String(r.revenue).replace(/\D/g, ''));
      prev.innerHTML = rows.length ? `<p><b>${rows.length}</b> ngày có doanh thu · từ ${dmyFull(rows[0].date)} đến ${dmyFull(rows.at(-1).date)}</p><p><button class="primary" id="go" style="width:100%">Nhập ${rows.length} ngày</button></p>` : '<p class="empty">Không đọc được dòng nào trong sheet này.</p>';
      $('#go', prev)?.addEventListener('click', safe(async () => {
        const tot = { imported: 0, updated: 0, invalid: 0 };
        for (let i = 0; i < rows.length; i += 200) { const r = await post('/api/stats/import', { branch_id: bid, rows: rows.slice(i, i + 200) }); for (const k in tot) tot[k] += r[k]; }
        d.close(); toast(`Đã nhập ${tot.imported} ngày mới, cập nhật ${tot.updated}${tot.invalid ? `, bỏ ${tot.invalid} dòng lỗi` : ''}`); done();
      }));
    };
    sel.onchange = show; show();
  });
}

async function thongKe(el) {
  stopLive();
  const rb = rangeBar(() => thongKe(el), el), d = await api(`/api/stats?from=${rb.from}&to=${rb.to}`), t = d.total, redraw = () => thongKe(el);
  const byDay = Object.values(d.list.reduce((o, r) => { (o[r.date] ||= { label: dmy(r.date), date: r.date, v: 0 }).v += r.revenue || 0; return o; }, {})).sort((a, b) => a.date.localeCompare(b.date));
  const div = (a, b, r = 0) => a != null && b ? (Math.round(a / b * 10 ** r) / 10 ** r) : null;
  const top = key => Object.entries(d.list.reduce((o, r) => { if (r[key]) o[r[key]] = (o[r[key]] || 0) + 1; return o; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, c]) => `${esc(n.replace(/nữ$/i, 'Nữ'))} (${c} ngày)`).join(', ') || '—';
  const money = v => v == null ? '—' : vnd(v), rowKey = r => `${r.branch_id}|${r.date}`;
  el.innerHTML = `<div class="page-head"><h1>Thống kê khách</h1><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="sm" id="xl">${ic('download')} Xuất Excel</button>${me.user.role === 'quanly' ? `<button class="sm" id="imp">${ic('upload')} Nhập từ Excel</button>` : ''}<button class="primary sm" id="add">${ic('plus')} Nhập một ngày</button></div></div><div class="toolbar">${rb.html}</div>
    <div class="kpis"><div class="tile kpi"><div class="kh">${gi('cash')}<span>Doanh thu</span></div><div class="big">${vnd(t.revenue)}</div><div class="muted">${d.list.length} dòng số liệu</div></div>
      <div class="tile kpi"><div class="kh">${gi('users')}<span>Số khách</span></div><div class="big">${num(t.guests)}</div></div>
      <div class="tile kpi"><div class="kh">${gi('table')}<span>Lượt bàn</span></div><div class="big">${num(t.tables)}</div><div class="muted">${div(t.guests, t.tables, 1) ? f1(div(t.guests, t.tables, 1)) + ' khách/bàn' : ''}</div></div>
      <div class="tile kpi"><div class="kh">${gi('wallet')}<span>Doanh thu / khách</span></div><div class="big">${t.per_guest_rev ? vnd(t.per_guest_rev) : '—'}</div></div></div>
    <p class="muted">Phần đông khách: ${top('crowd')}. Tỉ lệ nam/nữ hay gặp: ${top('gender')}.</p>
    <div class="card"><h2>${gi('chart')} Doanh thu theo ngày</h2>${barChart(byDay)}</div>
    ${d.by_branch.length > 1 ? `<div class="card"><h2>${gi('store')} Theo chi nhánh</h2><div class="table-wrap"><table><thead><tr><th>Chi nhánh</th><th class="num">Doanh thu</th><th class="num">Lượt bàn</th><th class="num">Khách</th><th class="num">DT/khách</th></tr></thead><tbody>${d.by_branch.map(b => `<tr><td>${esc(b.name)}</td><td class="num">${vnd(b.revenue)}</td><td class="num">${num(b.tables)}</td><td class="num">${num(b.guests)}</td><td class="num">${money(b.per_guest_rev)}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
    <div class="card"><h2>${gi('table')} Theo ngày</h2><div class="table-wrap"><table><thead><tr><th>Ngày</th>${multi() ? '<th>Chi nhánh</th>' : ''}<th class="num">Doanh thu</th><th class="num">Bàn</th><th class="num">Khách</th><th>Nam/nữ</th><th>Phần đông</th><th class="num">DT/bàn</th><th class="num">DT/khách</th><th></th></tr></thead>
      <tbody>${d.list.map(r => `<tr><td>${dow(r.date)} ${dmy(r.date)}</td>${multi() ? `<td>${esc(r.branch)}</td>` : ''}<td class="num">${money(r.revenue)}</td><td class="num">${r.tables ?? '—'}</td><td class="num">${r.guests ?? '—'}</td><td>${esc(r.gender)}</td><td>${esc(r.crowd)}</td><td class="num">${money(div(r.revenue, r.tables))}</td><td class="num">${money(div(r.revenue, r.guests))}</td>
        <td><button class="sm" data-se="${rowKey(r)}">Sửa</button> <button class="sm danger" data-x="${rowKey(r)}" aria-label="Xóa">${ic('trash')}</button></td></tr>`).join('') || '<tr><td colspan="10" class="empty">Chưa có số liệu trong khoảng này.</td></tr>'}</tbody></table></div></div>`;
  rb.bind();
  const find = k => d.list.find(r => rowKey(r) === k);
  $('#add', el).onclick = () => statForm({ date: today() }, d, redraw);
  $('#imp', el)?.addEventListener('click', () => statImport(redraw));
  $$('[data-se]', el).forEach(b => b.onclick = () => statForm(find(b.dataset.se), d, redraw));
  $$('[data-x]', el).forEach(b => b.onclick = safe(async () => { const r = find(b.dataset.x); if (!await confirmBox(`Xóa số liệu ngày ${dmyFull(r.date)}?`)) return; await post('/api/stats/delete', { branch_id: r.branch_id, date: r.date }); toast('Đã xóa'); redraw(); }));
  $('#xl', el).onclick = safe(async () => { const { buildXlsx } = await import('/xlsx-lite.js'); const cols = [['Ngày', 'text'], ['Chi nhánh', 'text'], ['Doanh thu', 'int'], ['Số lượt bàn', 'int'], ['Số lượng khách', 'int'], ['Tỉ lệ nam/nữ', 'text'], ['Phần đông khách', 'text']];
    download(new Blob([buildXlsx([{ name: 'Thong_ke_khach', columns: cols.map(([label, type]) => ({ label, type })), header: cols.map(c => c[0]), rows: d.list.map(r => [dmyFull(r.date), r.branch, r.revenue ?? '', r.tables ?? '', r.guests ?? '', r.gender, r.crowd]) }])], { type: XLSX_T }), `keng-kh_thong-ke-khach_${rb.from}_${rb.to}.xlsx`); });
}

// ================= CÀI ĐẶT (quản lý chuỗi) =================
async function caiDat(el) {
  stopLive();
  const d = await api('/api/branch-map');
  el.innerHTML = `<div class="page-head"><h1>Cài đặt</h1></div><div class="card"><h2>${gi('store')} Nối chi nhánh với tên trong Google Sheet khảo sát</h2>
    <p class="muted" style="margin-top:0">Hệ thống tự nối khi tên giống nhau (bỏ chữ "Kẻng", "BBQ"). Nếu tên khác, chọn tên đúng trong sheet cho từng chi nhánh.</p>
    <div class="table-wrap"><table class="map-table"><thead><tr><th>Chi nhánh</th><th>Tên trong Google Sheet</th></tr></thead><tbody>${d.branches.map(b => `<tr><td><label for="bm_${b.id}" style="margin:0;color:var(--text);font-size:.92rem"><b>${esc(b.name)}</b></label></td><td><select id="bm_${b.id}" data-b="${b.id}" aria-label="Tên trong Google Sheet cho ${esc(b.name)}"><option value="">Tự nhận theo tên chi nhánh</option>${d.sheet_names.map(n => `<option ${b.sheet_name === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div></div>
    <div class="card"><h2>${gi('gear')} Nguồn dữ liệu</h2><ul class="list"><li><div><b>Booking</b><div class="muted">Lưu riêng ở QL Khách Hàng; quản lý chuỗi, quản lý chi nhánh và NV CSKH nhập tay.</div></div></li>
      <li><div><b>Thống kê khách</b><div class="muted">Nhập và lưu tại QL Khách Hàng.</div></div></li><li><div><b>Feedback nhân viên</b><div class="muted">Đọc từ QL Nhân Sự (chỉ đọc, không sửa dữ liệu bên đó).</div></div></li><li><div><b>Khảo sát khách</b><div class="muted">Đọc trực tiếp từ Google Sheet, làm mới mỗi 30 giây.</div></div></li></ul></div>`;
  $$('[data-b]', el).forEach(s => {
    s.dataset.prev = s.value;
    s.onchange = safe(async () => {
      const prev = s.dataset.prev ?? '', next = s.value;
      s.dataset.prev = next;
      try { await post('/api/branch-map', { id: Number(s.dataset.b), sheet_name: next }); toast('Đã lưu'); }
      catch (e) { s.value = prev; s.dataset.prev = prev; throw e; }
    });
  });
}

// ================= KHUNG TRANG, ĐĂNG NHẬP =================
const ITEMS = [{ id: 'tong-quan', label: 'Tổng quan', icon: 'chart', fn: tongQuan }, { id: 'booking', label: 'Booking', icon: 'calendar', fn: booking }, { id: 'feedback', label: 'Feedback khách', short: 'Feedback', icon: 'bell', fn: feedback },
  { id: 'thong-ke', label: 'Thống kê khách', short: 'Thống kê', icon: 'users', fn: thongKe }, { id: 'cai-dat', label: 'Cài đặt', icon: 'gear', fn: caiDat, chain: true }];

async function boot() {
  let cachedMe = null;
  try { cachedMe = JSON.parse(sessionStorage.getItem('me:v1') || 'null'); } catch {}
  const skipMe = !!(cachedMe?._ssoAt && Date.now() - cachedMe._ssoAt < 5000);
  if (cachedMe?._ssoAt) {
    const { _ssoAt, ...cleanMe } = cachedMe;
    cachedMe = cleanMe;
    try { sessionStorage.setItem('me:v1', JSON.stringify(cleanMe)); } catch {}
  }
  const freshP = skipMe ? null : api('/api/auth/session').then(d => {
    if (d?.authenticated) { const { authenticated, ...clean } = d; try { sessionStorage.setItem('me:v1', JSON.stringify(clean)); } catch {} return clean; }
    return d;
  });
  let data = cachedMe;
  if (!data) {
    try {
      const r = await freshP;
      if (!r?.user) return renderAuth(r?.hint);
      data = r;
    } catch { return renderAuth((await api('/api/auth/hint').catch(() => ({}))).hint); }
  } else if (freshP) {
    freshP.then(d => {
      if (!d?.user) { try { sessionStorage.removeItem('me:v1'); } catch {} clearSwr(); location.reload(); return; }
      if (d.user?.id !== data.user?.id || d.user?.role !== data.user?.role) location.reload();
    }).catch(e => {
      if (e?.status === 401) { try { sessionStorage.removeItem('me:v1'); } catch {} clearSwr(); location.reload(); }
      else toast('Mất kết nối tạm thời, đang giữ phiên hiện tại', true);
    });
  }
  me.user = data.user; me.chain = data.chain; me.branches = data.branches;
  setSwrUser(me.user?.id);
  bindNavPrefetch(a => {
    const id = a.dataset.id, t = today(), [f, to] = rangeOf();
    if (id === 'tong-quan') return { apis: ['/api/dashboard?days=' + dashDays, `/api/bookings?from=${t}&to=${t}`] };
    if (id === 'booking') { const [bf, bt] = bkDates(); return { apis: [`/api/bookings?from=${bf}&to=${bt}`] }; }
    if (id === 'feedback') return { apis: [`/api/${fbTab === 'sv' ? 'survey' : 'feedback'}?from=${f}&to=${to}`] };
    if (id === 'thong-ke') return { apis: [`/api/stats?from=${f}&to=${to}`] };
    if (id === 'cai-dat') return { apis: ['/api/branch-map'] };
  });
  const items = ITEMS.filter(i => limited() ? ['booking', 'feedback', ...(me.user.role === 'lead' ? ['thong-ke'] : [])].includes(i.id) : (!i.chain || me.chain)), ids = new Set(items.map(i => i.id)), tabs = items.slice(0, 4), noMore = items.length <= 4;
  const link = i => `<a href="#/${i.id}" data-id="${i.id}"><span class="ic">${gi(i.icon)}</span><span class="lbl">${esc(i.short || i.label)}</span></a>`;
  const brand = `<a class="brand" href="#/"><img src="/logo.png" width="46" height="46" alt="Logo Kẻng BBQ"><span><b>QL KHÁCH HÀNG</b><small>Kẻng BBQ · ${limited() ? ROLE[me.user.role] : me.chain ? 'Quản lý chuỗi' : 'Quản lý chi nhánh'}</small></span></a>`;
  const meHtml = `<span class="av" aria-hidden="true">${esc(initials(me.user.name))}</span><div><b>${esc(me.user.name)}</b><small style="display:block;opacity:.8">${ROLE[me.user.role] || 'Quản lý'}</small></div>`;
  document.body.className = 'has-side' + (limited() ? ' limited' : '');
  document.body.innerHTML = `<aside class="side">${brand}<nav aria-label="Menu chính">${items.map(link).join('')}</nav><div class="me">${meHtml}<div class="btns"><button class="sm" data-pw>Đổi mật khẩu</button><button class="sm" data-logout>Đăng xuất</button></div></div></aside>
    <header class="topbar">${brand}<div class="top-act">${noMore ? `<button class="icon-btn" data-pw aria-label="Đổi mật khẩu">${ic('key')}</button>` : ''}<button class="icon-btn" data-logout aria-label="Đăng xuất">${ic('logout')}</button></div></header><div id="branchBar" class="branch-bar"></div><main id="view" aria-live="polite"></main>
    <nav class="tabbar" aria-label="Menu nhanh">${tabs.map(link).join('')}${noMore ? '' : `<button type="button" data-more><span class="ic">${gi('menu')}</span><span class="lbl">Thêm</span></button>`}</nav>
    ${noMore ? '' : `<dialog class="sheet"><div style="display:flex;gap:12px;align-items:center">${meHtml}</div><nav>${items.map(link).join('')}</nav><div class="row"><button data-pw>${ic('key')} Đổi mật khẩu</button><button data-logout class="danger">Đăng xuất</button></div><p style="margin-bottom:0"><button data-close style="width:100%">Đóng</button></p></dialog>`}`;
  initHoaMai();
  const sheet = $('.sheet'), bar = $('#branchBar');
  if (multi()) { const cur = localStorage.getItem('nv-branch') || 'all';
    bar.innerHTML = `<label class="bb-label" for="branchSel">${gi('store')} Chi nhánh</label><select id="branchSel" aria-label="Chọn chi nhánh"><option value="all">Cả chuỗi</option>${me.branches.map(b => `<option value="${b.id}" ${String(b.id) === cur ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>`;
    if (!me.branches.some(b => String(b.id) === cur)) localStorage.setItem('nv-branch', 'all');
    $('#branchSel').onchange = e => { clearSwrCache(); localStorage.setItem('nv-branch', e.target.value); route(); };
  } else bar.innerHTML = `<span class="bb-label">${gi('store')} <b>${esc(me.branches[0]?.name || 'Chưa có chi nhánh')}</b></span>`;
  document.body.onclick = safe(async e => {
    const t = e.target.closest('[data-pw],[data-logout],[data-more],[data-close]'); if (!t) return;
    if (t.hasAttribute('data-more')) return sheet.showModal();
    if (t.hasAttribute('data-close') && t.closest('.sheet')) return sheet.close();
    if (t.hasAttribute('data-logout')) { clearAllClientCache(); await post('/api/auth/logout'); location.hash = ''; location.reload(); return; }
    if (t.hasAttribute('data-pw')) { sheet?.open && sheet.close(); changePassword(); }
  });
  sheet?.addEventListener('click', e => { if (e.target.closest('a')) sheet.close(); });
  async function route() {
    stopLive(); let id = location.hash.replace(/^#\/?/, '').split('?')[0];
    const home = items[0].id; if (!ids.has(id)) { if (id) return (location.hash = '#/' + home); id = home; }
    const mySeq = ++routeSeq;
    routeAc?.abort();
    routeAc = new AbortController();
    $$('[data-id]').forEach(a => {
      const on = a.dataset.id === id;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    $('.tabbar [data-more]')?.classList.toggle('on', !$$('.tabbar a').some(a => a.dataset.id === id));
    const view = $('#view'); view.innerHTML = '<p class="muted">Đang tải…</p>';
    try { await items.find(i => i.id === id).fn(view, mySeq, routeAc.signal); }
    catch (e) { if (e?.name !== 'AbortError' && mySeq === routeSeq) view.innerHTML = `<div class="card empty">${esc(e.message)}</div>`; }
    if (mySeq === routeSeq) scrollTo(0, 0);
  }
  addEventListener('hashchange', route); route();
}

function changePassword() {
  const d = modal(`<h2>Đổi mật khẩu</h2><form id="f"><p><label for="a">Mật khẩu hiện tại</label><input id="a" type="password" autocomplete="current-password" required></p><p><label for="b">Mật khẩu mới (tối thiểu 6 ký tự)</label><input id="b" type="password" autocomplete="new-password" minlength="6" required></p><div class="row"><button type="button" data-close>Hủy</button><button class="primary">Lưu</button></div></form>`, 'dlg-sm');
  $('#f', d).onsubmit = safe(async e => { e.preventDefault(); await post('/api/auth/password', { old_password: $('#a', d).value, new_password: $('#b', d).value }); d.close(); toast('Đã đổi mật khẩu'); });
}
function renderAuth(hint) {
  clearAllClientCache();
  document.body.className = 'auth';
  document.body.innerHTML = `<section class="auth-hero"><img src="/logo.png" width="46" height="46" alt="Logo Kẻng BBQ"><div class="name">QL KHÁCH HÀNG</div><div class="sub">Kẻng BBQ · booking, feedback và thống kê khách của cả chuỗi và từng chi nhánh</div>
    <ul><li>${gi('calendar')} Booking đặt bàn theo chi nhánh</li><li>${gi('bell')} Feedback từ nhân viên và khảo sát khách</li><li>${gi('chart')} Tổng quan tình hình khách hàng</li></ul></section>
    <section class="auth-pane"><div style="width:min(400px,100%)"><form class="card" id="f" style="padding:30px"><h1>Đăng nhập</h1><p class="muted" style="margin-top:0">Dành cho quản lý và nhân viên chăm sóc khách hàng</p>
    <p><label for="u">Tên đăng nhập</label><input id="u" autocomplete="username" required autofocus></p><p><label for="p">Mật khẩu</label><input id="p" type="password" autocomplete="current-password" required></p>
    <button class="primary" style="width:100%;padding:14px;margin-top:6px">Đăng nhập</button>${hint ? `<p class="demo-hint">${ic('alert')} ${esc(hint)}</p>` : ''}</form></div></section>`;
  initHoaMai();
  $('#f').onsubmit = safe(async e => { e.preventDefault(); await post('/api/auth/login', { username: $('#u').value, password: $('#p').value }); location.hash = ''; location.reload(); });
}
boot();
