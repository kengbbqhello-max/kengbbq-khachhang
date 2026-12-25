// QL KHÁCH HÀNG (Kẻng BBQ): Ám Dạ Sơn Mài & Vàng Champagne · Real GSAP + ScrollTrigger + Flip
import { $, $$, api, post, esc, vnd, num, today, addDays, dmy, dmyFull, dow, toast, safe, modal, confirmBox, ic, gi, initials, download, XLSX_T, swrGet, clearSwrCache, clearAllClientCache, setSwrUser, bindNavPrefetch } from '/core.js';
import { getTetPrefs, setTetPrefs, SoundFX, syncMaiPetals, initTetAtmosphere, replayOpeningCurtain, strikeHeroGong, triggerVisualsNow, withFlip, animateView, cleanupViewMotion, bindSidebarLanternSway } from '/tet-motion.js';

const ST = { moi: 'Mới', xacnhan: 'Đã xác nhận', daden: 'Đã đến', khongden: 'Không đến', huy: 'Đã hủy' };
const ST_CLS = { moi: 'warn', xacnhan: 'accent', daden: 'ok', khongden: 'bad', huy: '' };
const KIND = { 'Khen': 'badge ok', 'Chê': 'badge bad', 'Đóng góp': 'badge accent' };
const ROLE = { quanly: 'Quản lý', cskh: 'NV', lead: 'Lead' };

const me = { user: null, chain: false, branches: [] };
const f1 = v => v == null ? '—' : Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
const tr = v => v >= 1e6 ? (v / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + 'tr' : v >= 1e3 ? Math.round(v / 1e3) + 'k' : String(v);
const fmtShortVnd = v => v >= 1e6 ? (v / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + 'tr' : v >= 1e3 ? Math.round(v / 1e3) + 'k' : String(v || 0);
const hm = ts => new Date(ts).toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const limited = () => me.user.role !== 'quanly';
const canBkCrud = () => me.user.role === 'quanly' || me.user.role === 'cskh';
const multi = () => me.branches.length > 1 && !me.user.branch_id;
const activeBranchName = () => {
  if (me.user.branch_id || !multi()) return me.branches[0]?.name || '';
  const cur = localStorage.getItem('nv-branch');
  return cur && cur !== 'all' ? (me.branches.find(x => String(x.id) === cur)?.name || 'Cả chuỗi') : 'Cả chuỗi';
};
const scoreChip = v => v == null ? '<span class="ink-dim">—</span>' : `<span class="sc s${Math.round(v)}">${f1(v)}</span>`;
const delta = (cur, prev, inverse = false) => {
  if (!prev || cur == null) return '';
  const p = Math.round((cur - prev) / prev * 100);
  if (!p) return '';
  const good = inverse ? p < 0 : p > 0;
  return `<span class="delta ${good ? 'up' : 'down'}">${p > 0 ? '▲' : '▼'} ${Math.abs(p)}%</span>`;
};
const notice = errs => errs?.length ? errs.map(e => `<div class="notice">${ic('alert')}<span>${esc(e)}</span></div>`).join('') : '';

// Zero-migration SVG micro icons (strict crisp strokes)
const MAI_ICON = (cls = '') => `<svg class="${cls}" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5.5" r="3.4" fill="#FBE085"/><circle cx="18.2" cy="10" r="3.4" fill="#F5C954"/><circle cx="15.8" cy="17.2" r="3.4" fill="#DF9F26"/><circle cx="8.2" cy="17.2" r="3.4" fill="#F0BC42"/><circle cx="5.8" cy="10" r="3.4" fill="#FFF0B8"/><circle cx="12" cy="12" r="2.2" fill="#9E1620"/></svg>`;
const SPARK_ICON = () => `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"/></svg>`;
const ENVELOPE_ICON = () => `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>`;

const revealWords = text => String(text).split(/\s+/).map(w => `<span class="reveal-word-wrap"><span class="reveal-word">${esc(w)}</span></span>`).join('');
const revealLine = html => `<span class="reveal-line">${html}</span>`;
const maiDivider = label => `<div class="mai-divider"><span class="mai-divider-pill">${MAI_ICON()}<span>${esc(label)}</span></span></div>`;

// ---------- Zero-migration Decor & Deposit Encoding in booking.note ----------
function parseBookingMeta(rawNote = '') {
  let text = String(rawNote || '');
  let hasDecor = false, decorNote = '', hasDeposit = false, depositAmount = 0, depositItem = '';
  const mDecor = text.match(/\[\[decor:([^\]]*)\]\]/);
  if (mDecor) { hasDecor = true; decorNote = mDecor[1].trim(); text = text.replace(mDecor[0], ''); }
  const mDep = text.match(/\[\[dep:(\d+)\|([^\]]*)\]\]/);
  if (mDep) { hasDeposit = true; depositAmount = Number(mDep[1]) || 0; depositItem = mDep[2].trim(); text = text.replace(mDep[0], ''); }
  return { note: text.trim(), hasDecor, decorNote, hasDeposit, depositAmount, depositItem };
}
function encodeBookingMeta({ note = '', hasDecor = false, decorNote = '', hasDeposit = false, depositAmount = 0, depositItem = '' }) {
  const tags = [];
  if (hasDecor) tags.push(`[[decor:${String(decorNote || '').replace(/[\[\]]/g, '').trim()}]]`);
  if (hasDeposit) tags.push(`[[dep:${Math.max(0, Math.round(Number(depositAmount) || 0))}|${String(depositItem || '').replace(/[\[\]|]/g, '').trim()}]]`);
  return [...tags, String(note || '').trim()].filter(Boolean).join(' ').slice(0, 500);
}

// ---------- Live Auto-Refresh ----------
let timer = 0, routeSeq = 0, routeAc = null;
const stopLive = () => clearInterval(timer);
const live = (fn, seq = routeSeq) => {
  stopLive();
  timer = setInterval(() => {
    if (seq === routeSeq && !document.querySelector('dialog[open]') && !document.hidden) fn().catch(() => {});
  }, 30000);
};
const clearSwr = () => clearSwrCache();

// ---------- 3D Red & Champagne-Gold Cylinder Bar Chart ----------
function barChart3D(items, { fmt = tr, fullFmt = fmt } = {}) {
  if (!items.length || !items.some(i => i.v)) return '<p class="empty">Chưa có dữ liệu.</p>';
  const W = 540, H = 212, padT = 36, padB = 34, padX = 12, chartH = H - padT - padB;
  const bw = (W - padX * 2) / items.length, max = Math.max(...items.map(i => i.v)) || 1;
  const every = Math.ceil(items.length / 10), showVal = items.length <= 14;
  const uid = 'kc' + Math.random().toString(36).slice(2, 7);
  const bars = items.map((it, i) => {
    const bh = Math.max(it.v ? 10 : 0, Math.round((it.v / max) * chartH));
    const w = Math.max(14, Math.min(44, bw * 0.56)), x = padX + i * bw + (bw - w) / 2, y = padT + (chartH - bh);
    const isPeak = it.v === max && items.length > 1;
    return `<g class="bar-pillar" style="--bd:${Math.min(i, 12) * 45}ms" data-tip-label="${esc(it.label)}${isPeak ? ' · Cao điểm' : ''}" data-tip-val="${esc(fullFmt(it.v))}">
      <ellipse cx="${x + w / 2}" cy="${padT + chartH + 2}" rx="${w * 0.58}" ry="4" fill="${isPeak ? '#E8BE67' : '#C6242E'}" opacity="${isPeak ? '0.26' : '0.16'}"/>
      ${it.v ? `<rect x="${x}" y="${y}" width="${w}" height="${bh}" rx="6" fill="url(#${uid}_${isPeak ? 'gC' : 'rC'})" stroke="${isPeak ? '#FCE9B8' : '#E04850'}" stroke-opacity="0.55" stroke-width="0.9"/>
        <rect x="${x + 3}" y="${y + 4}" width="${Math.max(3, w * 0.18)}" height="${Math.max(2, bh - 8)}" rx="3" fill="#FFFFFF" opacity="${isPeak ? '0.4' : '0.22'}"/>
        <ellipse cx="${x + w / 2}" cy="${y + 3}" rx="${w / 2 - 1}" ry="4.2" fill="url(#${uid}_${isPeak ? 'gT' : 'rT'})"/>
        ${isPeak ? `<path class="star-twinkle" transform="translate(${x + w / 2 - 6}, ${y - 31}) scale(0.5)" d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" fill="#FCE9B8"/>` : ''}
        ${showVal ? `<text x="${x + w / 2}" y="${y - 6}" text-anchor="middle" fill="${isPeak ? '#FCE9B8' : '#F3E3D0'}" font-size="12" font-weight="700">${fmt(it.v)}</text>` : ''}` : ''}
      ${i % every === 0 ? `<text x="${x + w / 2}" y="${H - 8}" text-anchor="middle" fill="#BFA895" font-size="12" font-weight="600">${esc(it.label)}</text>` : ''}
    </g>`;
  }).join('');
  return `<div data-scroll-chart class="table-wrap"><svg viewBox="0 0 ${W} ${H}" class="chart" style="min-width:300px" role="img">
    <defs>
      <linearGradient id="${uid}_rC" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#D9323B"/><stop offset="40%" stop-color="#A61822"/><stop offset="100%" stop-color="#5E0910"/></linearGradient>
      <linearGradient id="${uid}_rT" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F66E75"/><stop offset="100%" stop-color="#B51B25"/></linearGradient>
      <linearGradient id="${uid}_gC" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#FCE9B8"/><stop offset="42%" stop-color="#DDA63B"/><stop offset="100%" stop-color="#9B6612"/></linearGradient>
      <linearGradient id="${uid}_gT" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF7D0"/><stop offset="100%" stop-color="#E5AE44"/></linearGradient>
    </defs>
    <line x1="${padX}" y1="${padT + chartH}" x2="${W - padX}" y2="${padT + chartH}" stroke="rgba(232,190,103,0.28)" stroke-width="1.2"/>
    <line x1="${padX}" y1="${padT + chartH / 2}" x2="${W - padX}" y2="${padT + chartH / 2}" stroke="rgba(232,190,103,0.1)" stroke-dasharray="4 4" stroke-width="1"/>
    ${bars}</svg></div>`;
}

// ---------- Enlarged Silk Folding Fan Gauge ----------
function foldingFanHtml(score, happyPct) {
  const s = Number(score || 0);
  const ratio = Math.max(0, Math.min(1, s / 5)), segments = 10, litCount = Math.round(ratio * segments);
  const cx = 110, cy = 98, rOut = 84, rIn = 46, startDeg = -170, endDeg = -10, step = (endDeg - startDeg) / segments;
  const toRad = d => (d * Math.PI) / 180;
  const wedges = Array.from({ length: segments }, (_, i) => {
    const a1 = toRad(startDeg + i * step + 1.2), a2 = toRad(startDeg + (i + 1) * step - 1.2);
    const x1 = cx + rOut * Math.cos(a1), y1 = cy + rOut * Math.sin(a1), x2 = cx + rOut * Math.cos(a2), y2 = cy + rOut * Math.sin(a2);
    const x3 = cx + rIn * Math.cos(a2), y3 = cy + rIn * Math.sin(a2), x4 = cx + rIn * Math.cos(a1), y4 = cy + rIn * Math.sin(a1);
    const lit = i < litCount, fill = !lit ? '#2B1B19' : (i >= 7 ? '#2DC997' : i >= 4 ? '#E8BE67' : '#FF6B57');
    return `<line x1="${cx}" y1="${cy}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#E8BE67" stroke-opacity="0.22" stroke-width="0.8"/><path class="fan-blade" style="--fd:${i * 40}ms" d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${rOut} ${rOut} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L${x3.toFixed(1)} ${y3.toFixed(1)} A${rIn} ${rIn} 0 0 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z" fill="${fill}" stroke="#1B100F" stroke-width="1.2"/>`;
  }).join('');
  return `<div data-scroll-fan class="fan-box">
    <svg width="160" height="96" viewBox="0 0 220 112" style="flex-shrink:0" role="img" aria-label="Điểm khảo sát ${f1(s)} trên 5">
      <path d="M22 83 A89 89 0 0 1 198 83" fill="none" stroke="#E8BE67" stroke-opacity="0.32" stroke-width="1.2"/>
      ${wedges}
      <circle cx="${cx}" cy="${cy}" r="6.5" fill="#9E1620" stroke="#FCE9B8" stroke-width="1.8"/>
      <circle cx="${cx}" cy="${cy}" r="2.2" fill="#FCE9B8"/>
      <text x="${cx}" y="77" text-anchor="middle" fill="#FCE9B8" font-size="18" font-weight="800">${f1(s)}★</text>
    </svg>
    <div style="min-width:0">
      <div class="overline-label" style="color:var(--gold)">Hài lòng</div>
      <div class="text-xs ink-muted" style="margin-top:4px"><strong class="text-jade tabular-nums">${happyPct != null ? happyPct + '%' : '—'}</strong> đạt ≥ 4★</div>
    </div>
  </div>`;
}

const hbars = (list, max = 5) => list.length
  ? `<div data-scroll-hbars class="hbar-list">${list.map((c, i) => {
    const pct = Math.min(100, Math.round(((c.avg || 0) / max) * 100));
    const grad = c.avg >= 4.5 ? 'linear-gradient(90deg, #16805E, #2DC997)' : c.avg >= 4.0 ? 'linear-gradient(90deg, #B87B16, #E8BE67)' : 'linear-gradient(90deg, #A43528, #FF6B57)';
    return `<div class="survey-row"><div class="hbar-head"><span class="ink-main" title="${esc(c.name)}">${esc(c.name)}</span><strong class="${c.avg < 4 ? 'text-coral' : 'text-gold'} tabular-nums">${f1(c.avg)}</strong></div><div class="hbar-track"><div class="hbar-fill" style="--w:${pct}%;--hd:${i * 45}ms;background:${grad};"></div><span class="hbar-thresh" aria-hidden="true"></span></div></div>`;
  }).join('')}</div>`
  : '<p class="empty">Chưa có dữ liệu.</p>';

const avgOf = a => { const x = a.filter(v => v != null); return x.length ? Math.round(x.reduce((s, v) => s + v, 0) / x.length * 100) / 100 : null; };
const groups = crit => [...new Set(crit.map(c => c.group))].map(g => ({ name: g, avg: avgOf(crit.filter(c => c.group === g).map(c => c.avg)) })).filter(g => g.avg != null);

// ---------- Vector SVG Branch Vignettes ----------
function branchVigSvg(idx = 0, name = '', compact = false) {
  const isFirst = idx % 2 === 0;
  const sub = name || (isFirst ? 'Chi nhánh 1' : 'Chi nhánh 2');
  const bg = isFirst
    ? 'radial-gradient(circle at 78% 22%, rgba(252,233,184,0.22), transparent 52%), linear-gradient(155deg, #5A0B14 0%, #2A080C 58%, #140809 100%)'
    : 'radial-gradient(circle at 24% 34%, rgba(252,233,184,0.2), transparent 52%), linear-gradient(155deg, #43160E 0%, #240D0B 58%, #130808 100%)';
  const art = isFirst
    ? `<svg class="card-media-zoom" style="width:100%;height:100%" viewBox="0 0 280 96" preserveAspectRatio="xMidYMid slice">
        <circle cx="216" cy="28" r="15" fill="#FCE9B8" opacity="0.45"/>
        <path d="M0 78 Q58 46 124 66 T280 56 L280 96 L0 96 Z" fill="#2A080B"/>
        <path d="M22 66 Q80 42 138 66 L126 70 L34 70 Z" fill="#7C121B" stroke="#E8BE67" stroke-opacity="0.72" stroke-width="1.1"/>
        <rect x="44" y="70" width="72" height="26" fill="#46080E" stroke="#E8BE67" stroke-opacity="0.35" stroke-width="0.9"/>
        <rect x="64" y="78" width="32" height="10" rx="3" fill="#F5A623" opacity="0.82"/>
        <line x1="186" y1="0" x2="186" y2="20" stroke="#E8BE67" stroke-width="1.3"/><rect x="177" y="20" width="18" height="22" rx="6" fill="#C6242E" stroke="#FCE9B8" stroke-width="1.1"/><circle cx="186" cy="31" r="6" fill="#FFE89C" opacity="0.78"/>
        <line x1="242" y1="0" x2="242" y2="30" stroke="#E8BE67" stroke-width="1.1"/><rect x="235" y="30" width="14" height="18" rx="5" fill="#9E1620" stroke="#FCE9B8" stroke-width="1"/>
      </svg>`
    : `<svg class="card-media-zoom" style="width:100%;height:100%" viewBox="0 0 280 96" preserveAspectRatio="xMidYMid slice">
        <circle cx="68" cy="48" r="30" fill="none" stroke="#E8BE67" stroke-opacity="0.65" stroke-width="1.5"/>
        <circle cx="68" cy="48" r="24" fill="#FCE9B8" opacity="0.14"/>
        <path d="M0 78 Q66 56 138 70 T280 64 L280 96 L0 96 Z" fill="#2A0D0B"/>
        <path d="M126 16 Q178 32 224 20 T278 28" stroke="#E8BE67" stroke-width="1.6" fill="none" opacity="0.82"/>
        <circle cx="154" cy="24" r="4.5" fill="#F6C952"/><circle cx="188" cy="27" r="3.8" fill="#FCE9B8"/><circle cx="222" cy="21" r="4.2" fill="#F6C952"/>
        <line x1="204" y1="0" x2="204" y2="28" stroke="#E8BE67" stroke-width="1.2"/><rect x="196" y="28" width="16" height="20" rx="5.5" fill="#A61822" stroke="#FCE9B8" stroke-width="1.1"/>
        <line x1="128" y1="0" x2="128" y2="18" stroke="#E8BE67" stroke-width="1"/><rect x="122" y="18" width="12" height="15" rx="4" fill="#C6242E" stroke="#FCE9B8" stroke-width="0.9"/>
      </svg>`;
  return `<div class="card-media-frame br-vig ${compact ? 'is-compact' : ''}" style="background:${bg}">${art}<span class="br-vig-pill">${esc(sub)}</span></div>`;
}

// ---------- Double Counter-Scrolling Marquee ----------
function marqueeHtml() {
  const a = ['KẺNG BBQ · ĐÊM NƯỚNG SUM VẦY', 'ĐÓN KHÁCH VƯỢNG LỘC', 'THAN HOA KHAI XUÂN']
    .map(t => `<span class="marquee-item-a">${MAI_ICON()}<span>${t}</span></span>`).join('');
  const b = ['TẾT ĐOÀN VIÊN', 'PHỤC VỤ TẬN TÂM', 'KHÔNG GIAN ẤM CÚNG', 'ĐẮC TÀI ĐẮC LỘC']
    .map(t => `<span class="marquee-item-b">${SPARK_ICON()}<span>${t}</span></span>`).join('');
  return `<div id="kineticMarquee" class="double-marquee-wrap"><div id="marqueeTrackA" class="marquee-track">${a}${a}${a}</div><div id="marqueeTrackB" class="marquee-track">${b}${b}${b}</div></div>`;
}

// ---------- Pure-SVG Hero Right Scene (NO kim_ma_medallion raster!) ----------
function heroPureSvgScene() {
  return `<div class="hero-scene" aria-hidden="true">
    <div class="papercut-layer" data-depth="0.5" style="position:absolute;top:24px;right:48px;width:208px;height:208px;display:flex;flex-direction:column;align-items:center;justify-content:center;">
      <svg class="dongson-spin-med" style="position:absolute;width:208px;height:208px;opacity:0.65;" viewBox="0 0 200 200" fill="none">
        <circle cx="100" cy="100" r="95" stroke="#FCE9B8" stroke-width="1" stroke-dasharray="4 6"/>
        <circle cx="100" cy="100" r="82" stroke="#E8BE67" stroke-width="1.2"/>
        <circle cx="100" cy="100" r="70" stroke="#FCE9B8" stroke-width="0.8" stroke-dasharray="2 5"/>
        <path d="M100 6 L105 24 L100 31 L95 24 Z M100 194 L105 176 L100 169 L95 176 Z M6 100 L24 105 L31 100 L24 95 Z M194 100 L176 105 L169 100 L176 95 Z M33 33 L49 42 L46 49 L39 46 Z M167 33 L158 49 L151 46 L154 39 Z M33 167 L42 151 L49 154 L46 161 Z M167 167 L151 158 L154 151 L161 154 Z" fill="#FCE9B8"/>
      </svg>
      <span style="position:relative;width:112px;height:112px;border-radius:9999px;background:radial-gradient(circle,rgba(255,248,214,0.82) 0%,rgba(232,190,103,0.34) 52%,transparent 78%);box-shadow:0 0 42px rgba(252,233,184,0.28);"></span>
      <span style="position:relative;margin-top:-14px;padding:3px 13px;border-radius:999px;background:rgba(61,6,11,0.95);border:1px solid rgba(252,233,184,0.8);font-size:12px;font-weight:700;letter-spacing:0.16em;color:#FCE9B8;white-space:nowrap;">BÍNH NGỌ · 2026</span>
    </div>
    <svg class="papercut-layer" data-depth="0.7" style="position:absolute;left:0;right:0;bottom:0;width:100%;height:146px;" viewBox="0 0 460 160" preserveAspectRatio="none">
      <defs><radialGradient id="tetPagG" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#FFE899" stop-opacity="0.9"/><stop offset="60%" stop-color="#F5A623" stop-opacity="0.55"/><stop offset="100%" stop-color="#F5A623" stop-opacity="0"/></radialGradient></defs>
      <path d="M0 160 L0 120 Q80 76 168 108 T334 90 Q396 66 460 100 L460 160 Z" fill="#240306"/>
      <path d="M168 106 H308 V158 H168 Z" fill="#320408" stroke="#E8BE67" stroke-opacity="0.38" stroke-width="0.9"/>
      <circle cx="198" cy="128" r="18" fill="url(#tetPagG)" opacity="0.45"/><rect x="187" y="116" width="22" height="24" rx="4" fill="#FFE184" fill-opacity="0.82" stroke="#FCE9B8" stroke-width="1"/>
      <circle cx="238" cy="128" r="22" fill="url(#tetPagG)" opacity="0.55"/><path d="M224 142 V124 Q238 112 252 124 V142 Z" fill="#FFE89C" fill-opacity="0.9" stroke="#FCE9B8" stroke-width="1.1"/>
      <circle cx="278" cy="128" r="18" fill="url(#tetPagG)" opacity="0.45"/><rect x="267" y="116" width="22" height="24" rx="4" fill="#FFE184" fill-opacity="0.82" stroke="#FCE9B8" stroke-width="1"/>
      <path d="M138 108 Q238 72 338 108 L316 113 L160 113 Z" fill="#54080F" stroke="#FCE9B8" stroke-opacity="0.72" stroke-width="1.15"/>
      <path d="M174 88 Q238 56 302 88 L286 93 L190 93 Z" fill="#7D0E17" stroke="#FCE9B8" stroke-opacity="0.85" stroke-width="1.2"/>
      <path d="M0 132 Q112 96 232 120 T460 110" fill="none" stroke="#E8BE67" stroke-opacity="0.56" stroke-width="1.1"/>
    </svg>
    <div class="papercut-layer" data-depth="1.05" style="position:absolute;top:-4px;right:0;">
      <svg width="268" height="162" viewBox="0 0 268 162" style="overflow:visible"><g class="branch-sway">
        <path d="M270 16 Q210 26 154 54 Q118 70 76 62 Q48 56 26 68" stroke="#E8BE67" stroke-width="2.2" stroke-linecap="round" fill="none" opacity="0.9"/>
        <g transform="translate(154 54) scale(1.04)"><circle cx="0" cy="-7" r="4.2" fill="#FFF0B8"/><circle cx="6.7" cy="-2.2" r="4.2" fill="#F5C954"/><circle cx="4.1" cy="5.7" r="4.2" fill="#DF9F26"/><circle cx="-4.1" cy="5.7" r="4.2" fill="#F0BC42"/><circle cx="-6.7" cy="-2.2" r="4.2" fill="#FBE085"/><circle cx="0" cy="0" r="2.4" fill="#9E1620"/></g>
        <g transform="translate(108 64) scale(0.84)"><circle cx="0" cy="-7" r="4" fill="#FFF0B8"/><circle cx="6.7" cy="-2.2" r="4" fill="#F5C954"/><circle cx="4.1" cy="5.7" r="4" fill="#DF9F26"/><circle cx="-4.1" cy="5.7" r="4" fill="#F0BC42"/><circle cx="-6.7" cy="-2.2" r="4" fill="#FBE085"/><circle cx="0" cy="0" r="2.2" fill="#9E1620"/></g>
        <g transform="translate(212 30) scale(0.9)"><circle cx="0" cy="-7" r="4" fill="#FFF0B8"/><circle cx="6.7" cy="-2.2" r="4" fill="#F5C954"/><circle cx="4.1" cy="5.7" r="4" fill="#DF9F26"/><circle cx="-4.1" cy="5.7" r="4" fill="#F0BC42"/><circle cx="-6.7" cy="-2.2" r="4" fill="#FBE085"/><circle cx="0" cy="0" r="2.2" fill="#9E1620"/></g>
      </g></svg>
    </div>
    <div class="papercut-layer" data-depth="1.75" style="position:absolute;top:0;right:12px;">
      <svg width="102" height="148" viewBox="0 0 112 160" style="overflow:visible">
        <defs><radialGradient id="tetLanC" cx="46%" cy="44%" r="54%"><stop offset="0%" stop-color="#FFFBD6"/><stop offset="40%" stop-color="#FAC356"/><stop offset="78%" stop-color="#C6242E"/><stop offset="100%" stop-color="#630B12"/></radialGradient></defs>
        <g class="lantern-swing" style="transform-origin:62px 0px;">
          <line x1="62" y1="0" x2="62" y2="34" stroke="#FCE9B8" stroke-width="1.6"/>
          <polygon points="48,34 76,34 72,39 52,39" fill="#E8BE67"/>
          <path d="M49 39 L75 39 L83 64 L75 89 L49 89 L41 64 Z" fill="url(#tetLanC)" stroke="#FFF5CF" stroke-width="1.3"/>
          <polygon points="52,89 72,89 76,94 48,94" fill="#E8BE67"/>
          <g class="tassel-swing" style="transform-origin:62px 94px;"><line x1="62" y1="96" x2="62" y2="126" stroke="#FCE9B8" stroke-width="1.6"/></g>
        </g>
      </svg>
    </div>
  </div>`;
}

// ---------- Range Bar Helper ----------
let range = '30', rFrom = '', rTo = '';
const rangeOf = () => {
  const t = today(), mo = t.slice(0, 7);
  if (range === 'thang') return [mo + '-01', t];
  if (range === '7') return [addDays(t, -6), t];
  if (range === '30') return [addDays(t, -29), t];
  if (range === '90') return [addDays(t, -89), t];
  return [rFrom || addDays(t, -29), rTo || t];
};
const rangeBar = (redraw, box) => {
  const [from, to] = rangeOf();
  const html = `<div class="flex-row">
    <select id="rg" aria-label="Khoảng ngày" style="width:auto">${[['7', '7 ngày qua'], ['thang', 'Tháng này'], ['30', '30 ngày qua'], ['90', '90 ngày qua'], ['tuy', 'Tùy chọn']].map(([k, l]) => `<option value="${k}" ${range === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
    ${range === 'tuy' ? `<input type="date" id="f1" value="${from}" style="width:auto"><input type="date" id="f2" value="${to}" max="${today()}" style="width:auto">` : `<span class="text-xs ink-muted tabular-nums">${dmyFull(from)} – ${dmyFull(to)}</span>`}
  </div>`;
  return {
    html, from, to,
    bind: () => {
      $('#rg', box).onchange = e => { range = e.target.value; redraw(); };
      $('#f1', box)?.addEventListener('change', e => { rFrom = e.target.value; redraw(); });
      $('#f2', box)?.addEventListener('change', e => { rTo = e.target.value; redraw(); });
    },
  };
};

// ---------- Shared Booking Row Card (Decor + Conditional Deposit + Expandable Detail) ----------
const expandedBk = new Set();
let dashBkView = 'list', dashBkChip = 'all', dashBkSearch = '', dashShowAll = false, dashChartTab = 'rev', dashVoiceTab = 'che', dashDays = 7;
let heroPeakOpen = false, heroFortune = null;

function renderBkCard(b, showBranch = multi()) {
  const meta = parseBookingMeta(b.note);
  const isExp = expandedBk.has(b.id);
  const dim = b.status === 'huy' || b.status === 'khongden';
  return `<div class="bk-card row-scroll-item ${dim ? 'is-dim' : ''}" data-bk-id="${b.id}">
    <div class="bk-card-top">
      <div class="bk-time-pill ${dim || b.status === 'daden' ? 'is-done' : ''}">
        <div class="tm">${esc(b.time)}</div>
        <div class="gs">${b.guests} khách</div>
      </div>
      <div class="bk-body">
        <div class="bk-name-row">
          <span class="bk-name">${esc(b.name)}</span>
          ${b.status === 'daden' ? '<span class="stamp-mark">ĐÃ ĐÓN</span>' : `<span class="badge ${ST_CLS[b.status]}">${ST[b.status]}</span>`}
          ${showBranch && b.branch ? `<span class="badge">${esc(b.branch)}</span>` : ''}
        </div>
        <div class="bk-meta-row">
          ${b.phone ? `<a href="tel:${esc(b.phone)}" class="tabular-nums">${esc(b.phone)}</a>` : ''}
          ${meta.hasDecor ? `<span class="badge pill-decor">${MAI_ICON()}Decor</span>` : ''}
          ${meta.hasDeposit ? `<span class="badge pill-deposit">${ENVELOPE_ICON()}Cọc ${esc(fmtShortVnd(meta.depositAmount))}</span>` : ''}
        </div>
      </div>
      <div class="bk-actions">
        ${b.status === 'moi' ? `<button class="sm primary" data-s="${b.id}:xacnhan">Xác nhận</button>` : ''}
        ${['moi', 'xacnhan'].includes(b.status) ? `<button class="sm btn-jade" data-s="${b.id}:daden">Đã đến</button>` : `<button class="sm btn-secondary" data-s="${b.id}:moi">Mở lại</button>`}
        <button class="sm btn-secondary" type="button" data-exp="${b.id}">${isExp ? 'Thu gọn' : 'Chi tiết'}</button>
        ${canBkCrud() ? `<button class="sm btn-secondary" data-e="${b.id}">Sửa</button>` : ''}
      </div>
    </div>
    ${isExp ? `<div class="bk-detail">
      <div><span class="ink-dim">Số lượng:</span> <strong class="ink-main tabular-nums">${b.guests} khách</strong></div>
      <div><span class="ink-dim">Điện thoại:</span> <strong class="ink-main tabular-nums">${esc(b.phone || '—')}</strong></div>
      ${meta.hasDecor ? `<div style="grid-column:1/-1" class="text-gold">${MAI_ICON()} <strong>Decor:</strong> ${esc(meta.decorNote || 'Có chuẩn bị decor')}</div>` : ''}
      ${meta.hasDeposit ? `<div style="grid-column:1/-1" class="text-jade">${ENVELOPE_ICON()} <strong>Đặt cọc:</strong> ${vnd(meta.depositAmount)}${meta.depositItem ? ' · ' + esc(meta.depositItem) : ''}</div>` : ''}
      ${meta.note ? `<div style="grid-column:1/-1"><strong class="ink-main">Ghi chú:</strong> ${esc(meta.note)}</div>` : ''}
      <div style="grid-column:1/-1" class="flex-row">
        ${['moi', 'xacnhan'].includes(b.status) ? `<button class="sm btn-secondary" data-s="${b.id}:khongden">Không đến</button><button class="sm danger" data-s="${b.id}:huy">Hủy</button>` : ''}
      </div>
    </div>` : ''}
  </div>`;
}

function renderBkHCard(b) {
  const meta = parseBookingMeta(b.note);
  return `<div class="hscroll-card">
    <div class="flex-between">
      <span class="badge ${ST_CLS[b.status]}">${ST[b.status]}</span>
      <strong class="text-gold tabular-nums">${esc(b.time)}</strong>
    </div>
    <div>
      <div class="bk-name">${esc(b.name)}</div>
      <div class="text-xs ink-muted tabular-nums" style="margin-top:3px">${b.guests} khách${b.branch ? ' · ' + esc(b.branch) : ''}</div>
    </div>
    <div class="flex-row">
      ${meta.hasDecor ? `<span class="badge pill-decor">${MAI_ICON()}Decor</span>` : ''}
      ${meta.hasDeposit ? `<span class="badge pill-deposit">${ENVELOPE_ICON()}Cọc ${esc(fmtShortVnd(meta.depositAmount))}</span>` : ''}
    </div>
    <div class="flex-row" style="margin-top:auto">
      ${b.status === 'moi' ? `<button class="sm primary" data-s="${b.id}:xacnhan">Xác nhận</button>` : ''}
      ${['moi', 'xacnhan'].includes(b.status) ? `<button class="sm btn-jade" data-s="${b.id}:daden">Đã đến</button>` : ''}
      ${canBkCrud() ? `<button class="sm btn-secondary" data-e="${b.id}">Sửa</button>` : ''}
    </div>
  </div>`;
}

const bindBk = (el, all, redraw, optimisticRepaint = null) => {
  $$('[data-s]', el).forEach(x => x.onclick = safe(async () => {
    const [idStr, status] = x.dataset.s.split(':'), id = Number(idStr);
    const item = all.find(b => b.id === id), prev = item?.status;
    if (item && optimisticRepaint) { item.status = status; optimisticRepaint(all); }
    try {
      await post(`/api/bookings/${id}/status`, { status });
      if (status === 'daden') SoundFX.spark();
      if (!optimisticRepaint) redraw();
    } catch (e) {
      if (item && optimisticRepaint) { item.status = prev; optimisticRepaint(all); }
      throw e;
    }
  }));
  $$('[data-e]', el).forEach(x => x.onclick = () => form(all.find(b => b.id === Number(x.dataset.e)), redraw));
  $$('[data-exp]', el).forEach(x => x.onclick = () => {
    const id = Number(x.dataset.exp);
    if (expandedBk.has(id)) expandedBk.delete(id); else expandedBk.add(id);
    if (optimisticRepaint) optimisticRepaint(all); else redraw();
  });
};

// ================= TỔNG QUAN =================
async function tongQuan(el, mySeq = routeSeq, signal) {
  let draw, lastD = null, lastBk = null, firstPaint = true;
  const render = (d, todayBk) => {
    if (!d || !todayBk) return;
    const s = d.stats, sv = d.survey, b = d.booking, f = d.feedback, cur = s.cur, prev = s.prev;
    const activeToday = todayBk.filter(x => x.status !== 'huy');
    const filteredBk = activeToday.filter(bk => {
      const m = parseBookingMeta(bk.note);
      if (dashBkChip === 'moi' && bk.status !== 'moi') return false;
      if (dashBkChip === 'decor' && !m.hasDecor) return false;
      if (dashBkChip === 'deposit' && !m.hasDeposit) return false;
      if (dashBkSearch.trim()) {
        const q = dashBkSearch.trim().toLowerCase();
        if (!bk.name.toLowerCase().includes(q) && !(bk.phone || '').includes(q)) return false;
      }
      return true;
    });
    const visibleBk = dashShowAll ? filteredBk : filteredBk.slice(0, 4);
    const soonCount = activeToday.filter(x => x.status === 'moi' || x.status === 'xacnhan').length;
    const brGroups = groups(sv.cur.criteria);

    const kpiMed = (name, cls = '') => `<div class="kpi-medallion ${cls}">${ic(name)}</div>`;
    const voiceBody = () => {
      if (dashVoiceTab === 'che') {
        return f.recent_che.length
          ? f.recent_che.map(r => `<div class="quote is-bad"><div class="sub"><span>${dmy(r.date)} · ${esc(r.branch)}${r.author ? ' · ' + esc(r.author) : ''} · ${esc(r.category)}</span>${r.solution ? '<span class="badge ok">Đã xử lý</span>' : '<span class="badge bad">Chưa xử lý</span>'}</div>${esc(r.content)}</div>`).join('')
          : '<p class="empty">Không có lời chê.</p>';
      }
      if (dashVoiceTab === 'low') {
        return sv.low.length
          ? sv.low.map(r => `<div class="quote is-bad"><div class="sub"><span>${esc(r.ts)} · ${esc(r.branch)}</span>${scoreChip(r.overall)}</div>${esc(r.comment || '—')}</div>`).join('')
          : '<p class="empty">Không có phiếu ≤ 3★.</p>';
      }
      return sv.comments.length
        ? sv.comments.map(r => `<div class="quote"><div class="sub"><span>${esc(r.ts)} · ${esc(r.branch)}</span>${scoreChip(r.overall)}</div>${esc(r.comment)}</div>`).join('')
        : '<p class="empty">Chưa có góp ý.</p>';
    };

    el.innerHTML = `
      <div class="page-head-tet">
        <div>
          <h1 class="page-h1">${revealWords('Tổng quan')}</h1>
          <div class="hero-sub-line">${revealLine(`<span class="hero-sub-dot"></span><span>${dow(today())}, ${dmyFull(today())} · <strong class="text-gold tabular-nums">${soonCount} bàn sắp đến</strong></span>`)}</div>
        </div>
        <div class="pill-track" role="group" aria-label="Khoảng thời gian">
          ${[7, 30, 90].map(n => `<button type="button" data-n="${n}" class="pill-btn ${n === dashDays ? 'on' : ''}">${n}N</button>`).join('')}
        </div>
      </div>
      ${notice(d.errors)}

      <!-- PANORAMIC PURE-SVG LACQUER HERO -->
      <section id="heroPlaque3D" class="lacquer-hero-3d gold-beam-border spotlight-card stagger-item">
        <div id="heroGongMeter" aria-hidden="true"></div>
        <span class="gold-beam-track" aria-hidden="true"></span>
        <svg class="hero-flap-svg" viewBox="0 0 920 56" preserveAspectRatio="none"><path d="M0 0 L920 0 L920 12 Q460 52 0 12 Z" fill="#A81822" opacity="0.46"/><path d="M0 12 Q460 52 920 12" fill="none" stroke="#E8BE67" stroke-width="1.4" stroke-opacity="0.72"/></svg>
        <button id="heroGongBtn" type="button" class="gong-hit-wrap" aria-label="Gõ Kẻng"><span class="gong-seal-inner"><span class="font-editorial" style="font-size:14px;font-weight:800;color:#380509;line-height:1">K</span></span></button>
        <div class="lien-doc">XUÂN VƯỢNG</div>
        ${heroPureSvgScene()}
        <span class="ember-dot abs-deco" style="width:6px;height:6px;left:18%;bottom:8%;--dx:16px;animation-duration:4.8s;"></span>
        <span class="ember-dot abs-deco" style="width:8px;height:8px;left:42%;bottom:5%;--dx:-14px;animation-duration:5.8s;animation-delay:1.2s;"></span>
        <span class="ember-dot abs-deco" style="width:6px;height:6px;left:64%;bottom:10%;--dx:18px;animation-duration:5.1s;animation-delay:2.1s;"></span>

        <div class="hero-left">
          <div class="overline-label" style="color:rgba(252,233,184,0.9)">Doanh thu ${d.days} ngày · ${esc(activeBranchName())}</div>
          <div style="margin-top:8px"><span data-count="${cur.revenue || 0}" data-kind="vnd" class="hero-kpi-gold-shimmer">${vnd(cur.revenue)}</span></div>
          <div class="text-xs" style="color:#F3D8B8;margin-top:6px;">Bình quân <strong class="text-gold tabular-nums">${cur.per_guest_rev ? vnd(cur.per_guest_rev) : '—'}</strong> / khách ${delta(cur.revenue, prev.revenue)}</div>
          <button type="button" id="heroCueBtn" class="hero-cue-btn">${SPARK_ICON()}<span id="heroGongCueText">${heroFortune ? `Đã khai tiệc · ${esc(heroFortune.title)}` : 'Gõ Kẻng · Giờ vàng'}</span></button>

          <div class="accordion-body ${heroPeakOpen ? 'is-open' : ''}" id="heroPeakRibbon" style="margin-top:12px;">
            <div class="accordion-inner">
              <div style="padding:10px 14px;border-radius:12px;background:rgba(0,0,0,0.42);border:1px solid rgba(252,233,184,0.3);display:flex;flex-wrap:wrap;gap:14px;font-size:12px;color:var(--gold-hi);">
                <strong class="tabular-nums">Cao điểm 18:00–19:30</strong>
                <span class="tabular-nums">${b.today.guests} khách hôm nay</span>
                <span class="tabular-nums">${b.pending} chờ xác nhận</span>
              </div>
              ${heroFortune ? `<div style="margin-top:8px;padding:12px 14px;border-radius:12px;background:linear-gradient(90deg,rgba(91,10,18,0.92),rgba(58,8,12,0.92));border:1px solid rgba(232,190,103,0.52);display:flex;justify-content:space-between;gap:10px;align-items:flex-start;font-size:12px;">
                <div><div class="text-gold fw-bold" style="display:flex;align-items:center;gap:6px">${MAI_ICON()}<span>${esc(heroFortune.title)}</span></div><div style="margin-top:3px;color:rgba(250,242,230,0.92)">${esc(heroFortune.text)}</div></div>
                <button type="button" id="closeFortuneBtn" class="sm btn-secondary">Đóng</button>
              </div>` : ''}
            </div>
          </div>

          <div class="hero-caps">
            <a href="#/thong-ke" class="hero-cap" style="text-decoration:none"><span class="overline-label">Số khách</span><span data-count="${cur.guests || 0}" data-kind="num" class="val">${num(cur.guests)}</span></a>
            <a href="#/thong-ke" class="hero-cap" style="text-decoration:none"><span class="overline-label">Lượt bàn</span><span data-count="${cur.tables || 0}" data-kind="num" class="val">${num(cur.tables)}</span></a>
            <a href="#/thong-ke" class="hero-cap" style="text-decoration:none"><span class="overline-label">Khách / bàn</span><span class="val">${cur.tables ? f1(cur.guests / cur.tables) : '—'}</span></a>
          </div>
        </div>
      </section>

      <!-- 4-COLUMN FLOATING KPI PODIUM -->
      <div class="kpi-podium">
        <a href="#/booking" class="stagger-item card-interactive spotlight-card plaque-tet kpi-card" style="text-decoration:none">
          <span class="foil-glare" aria-hidden="true"></span>
          <div class="kpi-top"><div><div class="overline-label">Lượt đặt hôm nay</div><div data-count="${b.today.count || 0}" data-kind="num" class="kpi-num">${b.today.count}</div></div>${kpiMed('calendar')}</div>
          <div class="kpi-foot">${b.today.guests} khách · Mai: <strong class="text-gold">${b.tomorrow.count}</strong></div>
        </a>
        <a href="#/booking" data-go-pending="1" class="stagger-item card-interactive spotlight-card plaque-tet kpi-card ${b.pending ? 'signal-amber gold-beam-border gold-beam-amber' : 'signal-jade'}" style="text-decoration:none">
          <span class="foil-glare" aria-hidden="true"></span>${b.pending ? '<span class="gold-beam-track" aria-hidden="true"></span>' : ''}
          <div class="kpi-top"><div><div class="overline-label" style="color:${b.pending ? 'var(--amber-hi)' : 'var(--jade-hi)'}">Chờ xác nhận</div><div data-count="${b.pending || 0}" data-kind="num" class="kpi-num" style="color:${b.pending ? 'var(--amber-hi)' : 'var(--jade-hi)'}">${b.pending}</div></div>${kpiMed(b.pending ? 'bell' : 'checkc', b.pending ? 'kpi-medallion-amber' : 'kpi-medallion-jade')}</div>
          <div class="kpi-foot" style="color:${b.pending ? 'var(--amber-hi)' : 'var(--jade-hi)'};font-weight:600">${b.pending ? 'Xác nhận ngay →' : 'Đã xác nhận đủ'}</div>
        </a>
        <a href="#/feedback" data-go-sv="1" class="stagger-item card-interactive spotlight-card plaque-tet kpi-card" style="text-decoration:none">
          <span class="foil-glare" aria-hidden="true"></span>
          <div class="kpi-top"><div><div class="overline-label">Khảo sát hài lòng</div><div class="kpi-num" style="color:var(--jade)"><span data-count="${sv.cur.overall || 0}" data-kind="f1">${f1(sv.cur.overall)}</span><span style="font-size:14px;color:var(--gold)"> / 5★</span></div></div>${kpiMed('star')}</div>
          <div class="kpi-foot">${sv.cur.happy_pct != null ? sv.cur.happy_pct + '% đạt ≥ 4★ · ' : ''}${sv.cur.n} phiếu</div>
        </a>
        <a href="#/feedback" data-go-nv="1" class="stagger-item card-interactive spotlight-card plaque-tet kpi-card ${f.che_open ? 'signal-coral gold-beam-border gold-beam-coral' : ''}" style="text-decoration:none">
          <span class="foil-glare" aria-hidden="true"></span>${f.che_open ? '<span class="gold-beam-track" aria-hidden="true"></span>' : ''}
          <div class="kpi-top"><div><div class="overline-label" style="${f.che_open ? 'color:var(--coral-hi)' : ''}">Feedback nhân viên</div><div data-count="${(f.khen || 0) + (f.che || 0) + (f.dong_gop || 0)}" data-kind="num" class="kpi-num">${(f.khen || 0) + (f.che || 0) + (f.dong_gop || 0)}</div></div>${kpiMed('clipboard', f.che_open ? 'kpi-medallion-coral' : '')}</div>
          <div class="kpi-foot">${f.che_open ? `<span class="text-coral fw-bold">${f.che_open} chê chưa xử lý</span>` : `${f.khen} khen · ${f.che} chê · ${f.dong_gop} góp ý`}</div>
        </a>
      </div>

      ${maiDivider('Đón khách')}
      <div class="ch2-grid">
        <section class="panel-flat stagger-item" style="overflow:hidden">
          <div class="flex-between" style="padding:14px 16px;border-bottom:1px solid var(--line);background:rgba(18,9,9,0.6)">
            <div class="flex-row"><h2 class="mb-0">Booking hôm nay</h2><span class="badge accent tabular-nums">${activeToday.length}</span></div>
            <div class="flex-row">
              <div class="pill-track">
                <button type="button" data-bkview="list" class="pill-btn ${dashBkView === 'list' ? 'on' : ''}">Danh sách</button>
                <button type="button" data-bkview="cards" class="pill-btn ${dashBkView === 'cards' ? 'on' : ''}">Thẻ 3D</button>
              </div>
              <a href="#/booking" class="btn-link">Xem tất cả →</a>
            </div>
          </div>
          <div class="flex-row" style="padding:10px 14px;border-bottom:1px solid var(--line);background:#140B0A;">
            <div class="search-wrap"><span class="s-ico">${ic('search')}</span><input id="dashBkSearch" type="search" value="${esc(dashBkSearch)}" placeholder="Tìm tên, SĐT..."></div>
            <div class="pill-track">
              ${[['all', 'Tất cả'], ['moi', 'Chờ'], ['decor', 'Có decor'], ['deposit', 'Có cọc']].map(([k, l]) => `<button type="button" data-chip="${k}" class="pill-btn ${dashBkChip === k ? 'on' : ''}">${l}</button>`).join('')}
            </div>
          </div>
          <div id="dashBkBody">
            ${dashBkView === 'cards'
              ? (filteredBk.length ? `<div id="hScrollTrack" class="hscroll-track">${filteredBk.map(renderBkHCard).join('')}</div>` : '<p class="empty">Không có booking khớp bộ lọc.</p>')
              : `<div class="bk-list">${visibleBk.length ? visibleBk.map(x => renderBkCard(x)).join('') : '<p class="empty">Hôm nay chưa có booking khớp bộ lọc.</p>'}</div>
                 ${filteredBk.length > 4 ? `<div style="padding:10px;text-align:center;border-top:1px solid var(--line)"><button type="button" id="toggleDashAllBk" class="sm btn-secondary">${dashShowAll ? 'Thu gọn' : `Xem thêm ${filteredBk.length - 4} booking`}</button></div>` : ''}`}
          </div>
        </section>

        <div class="stack-4">
          <section class="panel-flat spotlight-card stagger-item" style="padding:18px">
            <div class="flex-between mb-3">
              <div class="pill-track">
                <button type="button" data-ctab="rev" class="pill-btn ${dashChartTab === 'rev' ? 'on' : ''}">Doanh thu</button>
                <button type="button" data-ctab="upcoming" class="pill-btn ${dashChartTab === 'upcoming' ? 'on' : ''}">Booking 7 ngày tới</button>
              </div>
              <a href="#/${dashChartTab === 'rev' ? 'thong-ke' : 'booking'}" class="btn-link">Chi tiết →</a>
            </div>
            ${dashChartTab === 'rev'
              ? barChart3D(s.series.map(x => ({ label: dmy(x.date), v: x.revenue })), { fmt: tr, fullFmt: vnd })
              : barChart3D(b.upcoming.map(x => ({ label: dow(x.date) + ' ' + dmy(x.date), v: x.count })), { fmt: String, fullFmt: v => v + ' lượt' })}
            <div class="flex-between text-xs ink-muted" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)">
              <span class="flex-row" style="gap:6px"><span style="width:10px;height:10px;border-radius:3px;background:#C6242E;display:inline-block"></span>Ngày thường</span>
              <span class="text-gold fw-bold" style="display:inline-flex;align-items:center;gap:5px">${SPARK_ICON()}<span>Cao điểm</span></span>
            </div>
          </section>

          ${d.compare.length ? `<section class="panel-flat stagger-item" style="padding:18px">
            <h2 class="mb-3">Theo chi nhánh (${d.days}N)</h2>
            <div class="branch-vignette-grid">
              ${d.compare.slice(0, 2).map((c, idx) => `<button type="button" data-pick-br="${esc(c.id || c.name)}" class="card-interactive spotlight-card plaque-tet br-vig-card">
                <span class="foil-glare" aria-hidden="true"></span>
                ${branchVigSvg(idx, c.name)}
                <div class="flex-between" style="width:100%"><strong class="ink-main text-xs">${esc(c.name)}</strong><span class="text-jade text-xs fw-bold tabular-nums">${c.survey_overall != null ? f1(c.survey_overall) + '★' : '—'}</span></div>
                <div class="text-gold fw-extra tabular-nums" style="font-size:20px;margin-top:4px">${tr(c.revenue)}</div>
                <div class="text-xs ink-muted tabular-nums">${c.upcoming} sắp tới</div>
              </button>`).join('')}
            </div>
          </section>` : ''}
        </div>
      </div>

      ${marqueeHtml()}
      ${maiDivider('Chất lượng')}
      <div class="ch3-grid">
        <section class="panel-flat spotlight-card stagger-item" style="padding:18px">
          <div class="flex-between mb-3"><h2 class="mb-0">Khảo sát theo nhóm</h2><a href="#/feedback" data-go-sv="1" class="btn-link">12 tiêu chí →</a></div>
          ${foldingFanHtml(sv.cur.overall, sv.cur.happy_pct)}${hbars(brGroups)}
        </section>
        <section class="panel-flat spotlight-card stagger-item" style="padding:18px">
          <div class="flex-between mb-3">
            <div class="pill-track">
              <button type="button" data-vtab="che" class="pill-btn ${dashVoiceTab === 'che' ? 'on' : ''}">Lời chê (${f.recent_che.length})</button>
              <button type="button" data-vtab="low" class="pill-btn ${dashVoiceTab === 'low' ? 'on' : ''}">Khảo sát ≤ 3★ (${sv.low.length})</button>
              <button type="button" data-vtab="cmt" class="pill-btn ${dashVoiceTab === 'cmt' ? 'on' : ''}">Góp ý (${sv.comments.length})</button>
            </div>
            <a href="#/feedback" class="btn-link">Tất cả →</a>
          </div>
          ${voiceBody()}
        </section>
      </div>`;

    const repaint = () => { render(lastD, lastBk); triggerVisualsNow(el); };
    bindBk(el, todayBk, draw, () => repaint());
    $$('[data-n]', el).forEach(x => x.onclick = () => { dashDays = Number(x.dataset.n); stopLive(); tongQuan(el, mySeq, signal); });
    $$('[data-bkview]', el).forEach(x => x.onclick = () => withFlip('.bk-card, .hscroll-card', () => { dashBkView = x.dataset.bkview; repaint(); }, el));
    $$('[data-chip]', el).forEach(x => x.onclick = () => withFlip('.bk-card, .hscroll-card', () => { dashBkChip = x.dataset.chip; repaint(); }, el));
    $$('[data-ctab]', el).forEach(x => x.onclick = () => { dashChartTab = x.dataset.ctab; repaint(); });
    $$('[data-vtab]', el).forEach(x => x.onclick = () => { dashVoiceTab = x.dataset.vtab; repaint(); });
    $('#toggleDashAllBk', el)?.addEventListener('click', () => { dashShowAll = !dashShowAll; repaint(); });
    $('#dashBkSearch', el)?.addEventListener('input', e => {
      dashBkSearch = e.target.value;
      const val = e.target.value, pos = e.target.selectionStart;
      repaint();
      const inp = $('#dashBkSearch', el); if (inp) { inp.focus(); inp.value = val; try { inp.setSelectionRange(pos, pos); } catch {} }
    });
    const onGong = () => {
      heroPeakOpen = true;
      $('#heroPeakRibbon', el)?.classList.add('is-open');
      strikeHeroGong($('#heroPlaque3D', el), pick => { heroFortune = pick; repaint(); toast(`Quẻ ${pick.title} · ${pick.text}`); });
    };
    $('#heroGongBtn', el)?.addEventListener('click', onGong);
    $('#heroCueBtn', el)?.addEventListener('click', onGong);
    $('#closeFortuneBtn', el)?.addEventListener('click', () => { heroFortune = null; repaint(); });
    $$('[data-go-pending]', el).forEach(a => a.addEventListener('click', () => { bkStatus = 'moi'; }));
    $$('[data-go-sv]', el).forEach(a => a.addEventListener('click', () => { fbTab = 'sv'; }));
    $$('[data-go-nv]', el).forEach(a => a.addEventListener('click', () => { fbTab = 'nv'; }));
    $$('[data-pick-br]', el).forEach(btn => btn.onclick = () => {
      const target = me.branches.find(x => String(x.id) === btn.dataset.pickBr || x.name === btn.dataset.pickBr);
      if (target) { clearSwrCache(); localStorage.setItem('nv-branch', String(target.id)); syncBranchBar(); tongQuan(el, mySeq, signal); }
    });

    animateView(el, { quiet: !firstPaint });
    firstPaint = false;
  };
  draw = async () => {
    await Promise.all([
      swrGet('/api/dashboard?days=' + dashDays, { freshMs: 10_000, signal, onData: d => { if (mySeq !== routeSeq) return; lastD = d; render(lastD, lastBk); } }),
      swrGet(`/api/bookings?from=${today()}&to=${today()}`, { freshMs: 0, signal, onData: b => { if (mySeq !== routeSeq) return; lastBk = b; render(lastD, lastBk); } }),
    ]);
  };
  await draw();
  if (mySeq === routeSeq) live(draw, mySeq);
}

// ================= BOOKING =================
let bkRange = 'homnay', bkFrom = addDays(today(), -7), bkTo = addDays(today(), 6), bkStatus = '', bkQuick = 'all', bkSearch = '', bkMinGuests = 1;
const bkDates = () => {
  const t = today();
  if (bkRange === 'homnay') return [t, t];
  if (bkRange === 'ngaymai') return [addDays(t, 1), addDays(t, 1)];
  if (bkRange === 'tuan') return [t, addDays(t, 6)];
  return [bkFrom || addDays(t, -7), bkTo || addDays(t, 6)];
};

async function booking(el, mySeq = routeSeq, signal) {
  let cachedAll = [], curFrom = '', curTo = '', firstPaint = true;
  let draw;
  const filterOf = all => all.filter(b => {
    const m = parseBookingMeta(b.note);
    if (bkStatus && b.status !== bkStatus) return false;
    if (bkQuick === 'decor' && !m.hasDecor) return false;
    if (bkQuick === 'deposit' && !m.hasDeposit) return false;
    if (bkMinGuests > 1 && b.guests < bkMinGuests) return false;
    if (bkSearch.trim()) {
      const q = bkSearch.trim().toLowerCase();
      if (!b.name.toLowerCase().includes(q) && !(b.phone || '').includes(q) && !m.decorNote.toLowerCase().includes(q) && !m.depositItem.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const paintBooking = all => {
    cachedAll = all;
    const list = filterOf(all), live_ = list.filter(b => b.status !== 'huy');
    const days = [...new Set(list.map(b => b.date))];
    el.innerHTML = `
      <div class="page-head-tet">
        <div>
          <h1 class="page-h1">${revealWords('Booking')}</h1>
          <div class="text-xs ink-muted tabular-nums" style="margin-top:4px"><strong class="text-gold">${list.length} lượt</strong> · ${live_.reduce((s, b) => s + b.guests, 0)} khách</div>
        </div>
        <div class="pill-track">
          ${[['homnay', 'Hôm nay'], ['ngaymai', 'Ngày mai'], ['tuan', '7 ngày tới'], ['tuy', 'Tùy chọn']].map(([k, l]) => `<button type="button" data-r="${k}" class="pill-btn ${bkRange === k ? 'on' : ''}">${l}</button>`).join('')}
        </div>
      </div>

      ${bkRange === 'tuy' ? `<div class="panel-flat flex-row" style="padding:12px 16px;margin-bottom:14px;">
        <div class="flex-row"><label for="bkF1" style="margin:0">Từ ngày</label><input type="date" id="bkF1" value="${curFrom}" style="width:auto"></div>
        <div class="flex-row"><label for="bkF2" style="margin:0">Đến ngày</label><input type="date" id="bkF2" value="${curTo}" style="width:auto"></div>
      </div>` : ''}

      <div class="panel-flat toolbar-tet" style="flex-direction:column;align-items:stretch;gap:12px;">
        <div class="flex-row">
          <div class="search-wrap"><span class="s-ico">${ic('search')}</span><input id="bkSearchInput" type="search" value="${esc(bkSearch)}" placeholder="Tìm tên, SĐT..."></div>
          <select id="st" aria-label="Lọc trạng thái" style="width:auto"><option value="">Mọi trạng thái</option>${Object.entries(ST).map(([k, l]) => `<option value="${k}" ${bkStatus === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <div class="pill-track">${[['all', 'Tất cả'], ['decor', 'Có decor'], ['deposit', 'Có cọc']].map(([k, l]) => `<button type="button" data-q="${k}" class="pill-btn ${bkQuick === k ? 'on' : ''}">${l}</button>`).join('')}</div>
        </div>
        <div class="flex-row" style="padding-top:10px;border-top:1px solid var(--line);gap:14px;">
          <span class="text-xs fw-bold ink-muted" style="white-space:nowrap">Khách tối thiểu:</span>
          <div class="keng-slider-wrap" style="flex:1;max-width:300px;--pct:${Math.round(((bkMinGuests - 1) / 14) * 100)}%;">
            <span id="bkMinBubble" class="slider-bubble">${bkMinGuests <= 1 ? 'Tất cả' : `≥ ${bkMinGuests} khách`}</span>
            <input id="bkMinSlider" type="range" min="1" max="15" step="1" value="${bkMinGuests}" class="keng-slider" aria-label="Khách tối thiểu">
          </div>
        </div>
      </div>

      ${days.length ? days.map((d, idx) => {
        const rows = list.filter(b => b.date === d);
        const tag = d === today() ? 'Hôm nay' : d === addDays(today(), 1) ? 'Ngày mai' : dow(d);
        return `${idx ? maiDivider(dmyFull(d)) : ''}
          <div class="mb-4">
            <div class="flex-between mb-3" style="padding:0 4px;">
              <div class="flex-row"><span class="badge ${d === today() ? 'accent' : ''}">${tag}</span><strong class="tabular-nums">${dmyFull(d)}</strong></div>
              <span class="text-xs ink-muted tabular-nums">${rows.filter(x => x.status !== 'huy').length} lượt · ${rows.filter(x => x.status !== 'huy').reduce((s, x) => s + x.guests, 0)} khách</span>
            </div>
            <div class="panel-flat" style="overflow:hidden"><div class="bk-list">${rows.map(b => renderBkCard(b)).join('')}</div></div>
          </div>`;
      }).join('') : `<div class="panel-flat empty">Không có booking khớp bộ lọc.</div>`}`;

    $$('[data-r]', el).forEach(x => x.onclick = () => { bkRange = x.dataset.r; draw(); });
    $('#bkF1', el)?.addEventListener('change', e => { bkFrom = e.target.value; draw(); });
    $('#bkF2', el)?.addEventListener('change', e => { bkTo = e.target.value; draw(); });
    $('#st', el).onchange = e => { bkStatus = e.target.value; paintBooking(cachedAll); };
    $$('[data-q]', el).forEach(x => x.onclick = () => withFlip('.bk-card', () => { bkQuick = x.dataset.q; paintBooking(cachedAll); }, el));
    $('#bkSearchInput', el).oninput = e => {
      bkSearch = e.target.value;
      const v = e.target.value, p = e.target.selectionStart;
      paintBooking(cachedAll);
      const inp = $('#bkSearchInput', el); if (inp) { inp.focus(); inp.value = v; try { inp.setSelectionRange(p, p); } catch {} }
    };
    const sl = $('#bkMinSlider', el), bb = $('#bkMinBubble', el);
    sl.oninput = () => {
      bkMinGuests = Number(sl.value);
      const pct = Math.round(((bkMinGuests - 1) / 14) * 100);
      sl.style.setProperty('--pct', pct + '%');
      sl.parentElement.style.setProperty('--pct', pct + '%');
      bb.textContent = bkMinGuests <= 1 ? 'Tất cả' : `≥ ${bkMinGuests} khách`;
    };
    sl.onchange = () => paintBooking(cachedAll);
    bindBk(el, all, draw, paintBooking);
    animateView(el, { quiet: !firstPaint });
    firstPaint = false;
  };
  draw = async () => {
    const [from, to] = bkDates(); curFrom = from; curTo = to;
    await swrGet(`/api/bookings?from=${from}&to=${to}`, { freshMs: 0, signal, onData: all => { if (mySeq === routeSeq) paintBooking(all); } });
  };
  await draw();
  if (mySeq === routeSeq) live(draw, mySeq);
}

function form(b, redraw) {
  const meta = parseBookingMeta(b?.note || '');
  const sel = localStorage.getItem('nv-branch'), need = !me.user.branch_id, def = b?.branch_id ?? (sel && sel !== 'all' ? Number(sel) : '');
  const d = modal(`<h2>${b ? 'Sửa booking' : 'Thêm booking'}</h2>
    <form id="f" class="stack-3">
      ${need ? `<div><label for="br">Chi nhánh</label><select id="br" required><option value="">— Chọn chi nhánh —</option>${me.branches.map(x => `<option value="${x.id}" ${x.id === def ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>` : `<div class="text-xs ink-muted">${esc(me.branches[0]?.name || '')}</div>`}
      <div class="form-2col">
        <div><label for="dt">Ngày</label><input type="date" id="dt" value="${b?.date || today()}" required></div>
        <div><label for="tm">Giờ</label><input type="time" id="tm" value="${b?.time || '19:00'}" required></div>
      </div>
      <div><label for="nm">Tên khách</label><input id="nm" value="${esc(b?.name || '')}" maxlength="80" required></div>
      <div class="form-2col">
        <div><label for="ph">Số điện thoại</label><input id="ph" inputmode="tel" value="${esc(b?.phone || '')}" maxlength="50" placeholder="09xx xxx xxx"></div>
        <div><label for="gs">Số khách</label><input id="gs" type="number" min="1" max="500" value="${b?.guests || 2}" required></div>
      </div>
      <div class="dlg-switch-box">
        <div class="text-xs ink-muted fw-bold">Số khách</div>
        <div class="keng-slider-wrap" style="--pct:${Math.round((((Math.min(40, b?.guests || 2)) - 1) / 39) * 100)}%">
          <span id="gsBubble" class="slider-bubble">${b?.guests || 2} khách</span>
          <input id="gsSlider" type="range" min="1" max="40" step="1" value="${Math.min(40, b?.guests || 2)}" class="keng-slider" aria-label="Số khách">
        </div>
      </div>
      <div class="dlg-switch-box">
        <div class="dlg-switch-head">
          <strong class="text-xs ink-main">Có decor bàn tiệc</strong>
          <button type="button" id="decTog" role="switch" aria-checked="${meta.hasDecor}" class="toggle-track"><span class="toggle-knob"></span></button>
        </div>
        <div id="decAcc" class="accordion-body ${meta.hasDecor ? 'is-open' : ''}">
          <div class="accordion-inner"><div style="padding-top:10px"><label for="decNote">Chi tiết decor</label><input id="decNote" value="${esc(meta.decorNote)}" placeholder="Sinh nhật, bóng bay..."></div></div>
        </div>
      </div>
      <div class="dlg-switch-box">
        <div class="dlg-switch-head">
          <strong class="text-xs ink-main">Khách có đặt cọc</strong>
          <button type="button" id="depTog" role="switch" aria-checked="${meta.hasDeposit}" class="toggle-track"><span class="toggle-knob"></span></button>
        </div>
        <div id="depAcc" class="accordion-body ${meta.hasDeposit ? 'is-open' : ''}">
          <div class="accordion-inner"><div class="stack-3" style="padding-top:10px">
            <div><label for="depAmt">Số tiền cọc (₫)</label><input id="depAmt" type="number" min="0" step="50000" value="${meta.depositAmount || 500000}"></div>
            <div><label for="depItem">Cọc cái gì?</label><input id="depItem" value="${esc(meta.depositItem)}" placeholder="Cọc bàn, món, decor...">
              <div class="deposit-chips">
                ${['Cọc giữ bàn', 'Cọc món', 'Cọc decor', 'Bàn + Decor'].map(c => `<button type="button" data-depchip="${c}" class="sm btn-secondary">${c}</button>`).join('')}
              </div>
            </div>
          </div></div>
        </div>
      </div>
      <div><label for="nt">Ghi chú</label><input id="nt" value="${esc(meta.note)}" maxlength="300" placeholder="Ghi chú thêm..."></div>
      <div class="row sticky-row">
        ${b && canBkCrud() ? '<button type="button" class="danger" id="del" style="margin-right:auto">Xóa</button>' : ''}
        <button type="button" class="btn-secondary" data-close>Hủy</button>
        <button class="primary">Lưu</button>
      </div>
    </form>`, 'dlg-sm dlg-bk');

  let hasDecor = meta.hasDecor, hasDeposit = meta.hasDeposit;
  const gs = $('#gs', d), sl = $('#gsSlider', d), bb = $('#gsBubble', d);
  const syncGs = n => {
    const val = Math.max(1, Math.min(500, parseInt(n, 10) || 1));
    const pct = Math.round(((Math.min(40, val) - 1) / 39) * 100);
    sl.value = Math.min(40, val);
    sl.style.setProperty('--pct', pct + '%');
    sl.parentElement.style.setProperty('--pct', pct + '%');
    bb.textContent = `${val} khách`;
  };
  sl.oninput = () => { gs.value = sl.value; syncGs(sl.value); };
  gs.oninput = () => syncGs(gs.value);
  $('#decTog', d).onclick = e => { hasDecor = !hasDecor; e.currentTarget.setAttribute('aria-checked', String(hasDecor)); $('#decAcc', d).classList.toggle('is-open', hasDecor); };
  $('#depTog', d).onclick = e => { hasDeposit = !hasDeposit; e.currentTarget.setAttribute('aria-checked', String(hasDeposit)); $('#depAcc', d).classList.toggle('is-open', hasDeposit); };
  $$('[data-depchip]', d).forEach(btn => btn.onclick = () => { $('#depItem', d).value = btn.dataset.depchip; });

  $('#f', d).onsubmit = safe(async e => {
    e.preventDefault();
    const packedNote = encodeBookingMeta({
      note: $('#nt', d).value,
      hasDecor, decorNote: $('#decNote', d).value,
      hasDeposit, depositAmount: $('#depAmt', d).value, depositItem: $('#depItem', d).value,
    });
    await post('/api/bookings', {
      id: b?.id, branch_id: $('#br', d)?.value, date: $('#dt', d).value, time: $('#tm', d).value,
      name: $('#nm', d).value, phone: $('#ph', d).value, guests: Number(gs.value), note: packedNote,
    });
    d.close(); SoundFX.spark(); toast('Đã lưu booking'); redraw();
  });
  $('#del', d)?.addEventListener('click', safe(async () => {
    if (await confirmBox('Xóa booking này?')) { await post(`/api/bookings/${b.id}/delete`); d.close(); toast('Đã xóa'); redraw(); }
  }));
}

// ================= FEEDBACK =================
let fbTab = 'nv', fbKind = '', fbOnly = '', showAllCrit = false;
async function feedback(el, mySeq = routeSeq, signal) {
  const draw = async () => {
    const rb = rangeBar(() => feedback(el, mySeq, signal), el);
    el.innerHTML = `
      <div class="page-head-tet">
        <h1 class="page-h1">${revealWords('Feedback khách')}</h1>
        ${rb.html}
      </div>
      <div class="pill-track mb-4">
        <button type="button" data-t="nv" class="pill-btn ${fbTab === 'nv' ? 'on' : ''}">Từ nhân viên</button>
        <button type="button" data-t="sv" class="pill-btn ${fbTab === 'sv' ? 'on' : ''}">Khảo sát khách (Google Sheet)</button>
      </div>
      <div id="body"><p class="ink-muted">Đang tải…</p></div>`;
    rb.bind();
    $$('[data-t]', el).forEach(x => x.onclick = () => { fbTab = x.dataset.t; feedback(el, mySeq, signal); });
    const box = $('#body', el), q = `from=${rb.from}&to=${rb.to}`;
    if (fbTab === 'nv') {
      const d = await api('/api/feedback?' + q, { signal });
      if (mySeq !== routeSeq) return;
      const n = k => d.list.filter(r => r.kind === k).length, open = d.list.filter(r => r.kind === 'Chê' && !r.solution).length;
      box.innerHTML = `${notice([d.error].filter(Boolean))}
        <div class="fb-kpis">
          <div class="panel-flat stats-kpi-card"><div class="overline-label">Khen</div><div class="stats-kpi-val text-jade">${n('Khen')}</div></div>
          <div class="panel-flat stats-kpi-card ${open ? 'signal-coral gold-beam-border gold-beam-coral' : ''}">${open ? '<span class="gold-beam-track" aria-hidden="true"></span>' : ''}<div class="overline-label" style="${open ? 'color:var(--coral-hi)' : ''}">Chê</div><div class="stats-kpi-val text-coral">${n('Chê')}</div><div class="text-xs ink-muted" style="margin-top:4px">${open ? `${open} chưa xử lý` : 'Đã xử lý'}</div></div>
          <div class="panel-flat stats-kpi-card"><div class="overline-label">Đóng góp</div><div class="stats-kpi-val text-gold">${n('Đóng góp')}</div></div>
          <div class="panel-flat stats-kpi-card"><div class="overline-label">Đã cảm ơn</div><div class="stats-kpi-val">${d.list.filter(r => r.thanked).length} / ${d.list.length}</div></div>
        </div>
        <div class="pill-track mb-4">${[['', 'Tất cả'], ['Khen', 'Khen'], ['Chê', 'Chê'], ['Đóng góp', 'Đóng góp']].map(([k, l]) => `<button type="button" data-fk="${k}" class="pill-btn ${fbKind === k ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div id="fbNvRows" class="stack-3"></div>`;
      const paintNv = () => {
        const list = fbKind ? d.list.filter(r => r.kind === fbKind) : d.list;
        $('#fbNvRows', box).innerHTML = list.length ? list.map(r => `<article class="panel-flat spotlight-card" style="padding:18px">
          <div class="flex-between mb-3"><div class="flex-row"><span class="${KIND[r.kind] || 'badge'}">${esc(r.kind)}</span><strong class="ink-main">${esc(r.category)}</strong>${multi() ? `<span class="badge">${esc(r.branch)}</span>` : ''}</div><span class="text-xs ink-dim tabular-nums">${dmyFull(r.date)}${r.author ? ' · ' + esc(r.author) : ''}</span></div>
          <p class="text-sm ink-main" style="margin:0 0 10px;line-height:1.55">${esc(r.content)}</p>
          <div class="flex-between text-xs" style="padding-top:10px;border-top:1px solid var(--line)"><span class="${r.solution ? 'text-jade fw-bold' : 'ink-dim'}">${r.solution ? 'Hướng xử lý: ' + esc(r.solution) : 'Chưa có hướng xử lý'}</span><span class="${r.thanked ? 'text-jade fw-bold' : 'text-amber fw-bold'}">${r.thanked ? 'Đã cảm ơn' : 'Chưa cảm ơn'}</span></div>
        </article>`).join('') : '<div class="panel-flat empty">Không có feedback.</div>';
      };
      paintNv();
      $$('[data-fk]', box).forEach(btn => btn.onclick = () => { fbKind = btn.dataset.fk; $$('[data-fk]', box).forEach(b => b.classList.toggle('on', b.dataset.fk === fbKind)); paintNv(); });
      animateView(el, { quiet: true });
      stopLive();
    } else {
      const d = await api('/api/survey?' + q, { signal }), s = d.summary;
      if (mySeq !== routeSeq) return;
      const critValid = s.criteria.filter(c => c.avg != null);
      const grp = groups(critValid);
      box.innerHTML = `${notice([d.error].filter(Boolean))}
        ${d.unmatched.length ? `<div class="notice">${ic('alert')}<span>Chi nhánh chưa ghép trong Sheet: <b>${d.unmatched.map(esc).join(', ')}</b> · <a href="#/cai-dat">Cài đặt</a></span></div>` : ''}
        <div class="fb-kpis">
          <div class="panel-flat stats-kpi-card"><div class="overline-label">Số phiếu</div><div class="stats-kpi-val">${s.n}</div></div>
          <div class="panel-flat stats-kpi-card"><div class="overline-label">Hài lòng</div><div class="stats-kpi-val text-jade">${f1(s.overall)} / 5</div><div class="text-xs ink-muted" style="margin-top:4px">${s.happy_pct != null ? s.happy_pct + '% đạt ≥ 4★' : ''}</div></div>
          <div class="panel-flat stats-kpi-card"><div class="overline-label">Quay lại</div><div class="stats-kpi-val text-gold">${f1(s.back)} / 5</div></div>
          <div class="panel-flat stats-kpi-card"><div class="overline-label">Giới thiệu</div><div class="stats-kpi-val text-gold">${f1(s.refer)} / 5</div></div>
        </div>
        <section class="panel-flat spotlight-card mb-4" style="padding:20px">
          <div class="flex-between mb-4">
            <div><h2 class="mb-0">${grp.length} nhóm tiêu chí</h2><div class="text-xs ink-muted tabular-nums" style="margin-top:3px">Cập nhật ${d.fetched_at ? hm(d.fetched_at) : '—'}</div></div>
            <button type="button" id="syncSvBtn" class="sm btn-secondary">${ic('undo')} Tải lại từ Sheet</button>
          </div>
          <div class="fb-crit-grid">
            <div>${foldingFanHtml(s.overall, s.happy_pct)}</div>
            <div>${hbars(grp)}</div>
          </div>
          ${critValid.length > 5 ? `<div style="text-align:center;margin-top:14px"><button type="button" id="togCritBtn" class="sm btn-secondary">${showAllCrit ? 'Thu gọn' : `Xem ${critValid.length} tiêu chí`}</button></div>
            <div id="critDrawer" class="accordion-body ${showAllCrit ? 'is-open' : ''}"><div class="accordion-inner"><div style="padding-top:14px;margin-top:12px;border-top:1px solid var(--line)">${hbars(critValid)}</div></div></div>` : ''}
        </section>
        <div class="flex-between mb-3">
          <div class="pill-track">${[['', 'Tất cả phiếu'], ['low', 'Chỉ phiếu ≤ 3★'], ['cmt', 'Có góp ý']].map(([k, l]) => `<button type="button" data-fo="${k}" class="pill-btn ${fbOnly === k ? 'on' : ''}">${l}</button>`).join('')}</div>
          <span class="text-xs ink-muted tabular-nums" id="foCount"></span>
        </div>
        <section class="panel-flat" style="overflow:hidden"><div class="table-wrap"><table><thead><tr><th>Thời gian</th><th>Chi nhánh</th><th>Khách đi cùng</th><th class="num">Tổng</th><th class="num">Quay lại</th><th class="num">Giới thiệu</th><th>Góp ý</th></tr></thead><tbody id="fbSvRows"></tbody></table></div></section>`;
      const paintSv = () => {
        const list = fbOnly === 'cmt' ? d.list.filter(r => r.comment) : fbOnly === 'low' ? d.list.filter(r => r.overall != null && r.overall <= 3) : d.list;
        $('#foCount', box).textContent = `${list.length} phiếu`;
        $('#fbSvRows', box).innerHTML = list.slice(0, 100).map(r => `<tr>
          <td class="tabular-nums">${esc(r.ts)}</td><td><strong>${esc(r.branch)}</strong></td><td class="ink-muted">${esc([r.who, r.age].filter(Boolean).join(' · '))}</td>
          <td class="num">${scoreChip(r.overall)}</td><td class="num">${scoreChip(r.back)}</td><td class="num">${scoreChip(r.refer)}</td>
          <td style="min-width:200px">${esc(r.comment || '—')}</td></tr>`).join('') || '<tr><td colspan="7" class="empty">Không có phiếu.</td></tr>';
      };
      paintSv();
      triggerVisualsNow(box);
      $('#syncSvBtn', box).onclick = () => draw();
      $('#togCritBtn', box)?.addEventListener('click', () => {
        showAllCrit = !showAllCrit;
        $('#critDrawer', box).classList.toggle('is-open', showAllCrit);
        $('#togCritBtn', box).textContent = showAllCrit ? 'Thu gọn' : `Xem ${critValid.length} tiêu chí`;
        triggerVisualsNow(box);
      });
      $$('[data-fo]', box).forEach(btn => btn.onclick = () => { fbOnly = btn.dataset.fo; $$('[data-fo]', box).forEach(b => b.classList.toggle('on', b.dataset.fo === fbOnly)); paintSv(); });
      animateView(el, { quiet: true });
      live(async () => { if (fbTab === 'sv') await draw(); }, mySeq);
    }
  };
  await draw();
}

// ================= THỐNG KÊ KHÁCH =================
const pickedBranch = () => me.user.branch_id || Number(localStorage.getItem('nv-branch')) || 0;
const branchField = def => me.user.branch_id ? '' : `<div><label for="br">Chi nhánh</label><select id="br" required><option value="">— Chọn chi nhánh —</option>${me.branches.map(x => `<option value="${x.id}" ${x.id === def ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>`;
function statForm(s, d0, done) {
  const opts = (list, cur) => `<option value="">Chưa chọn</option>${list.map(x => `<option ${cur === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}`, v = x => x ?? '';
  const d = modal(`<h2>Thống kê khách ngày</h2><form id="f" class="stack-3">${branchField(s.branch_id || pickedBranch())}
    <div><label for="d">Ngày</label><input id="d" type="date" max="${today()}" value="${s.date}" required></div>
    <div><label for="rv">Doanh thu (₫)</label><input id="rv" inputmode="numeric" value="${v(s.revenue)}" placeholder="11729150" required></div>
    <div class="form-2col"><div><label for="tb">Số lượt bàn</label><input id="tb" inputmode="numeric" value="${v(s.tables)}"></div><div><label for="gu">Số lượng khách</label><input id="gu" inputmode="numeric" value="${v(s.guests)}"></div></div>
    <div class="form-2col"><div><label for="ge">Tỉ lệ nam/nữ</label><select id="ge">${opts(d0.gender, s.gender)}</select></div><div><label for="cr">Phần đông khách</label><select id="cr">${opts(d0.crowd, s.crowd)}</select></div></div>
    <div class="row"><button type="button" class="btn-secondary" data-close>Hủy</button><button class="primary">Lưu</button></div></form>`, 'dlg-sm');
  $('#f', d).onsubmit = safe(async e => {
    e.preventDefault();
    await post('/api/stats/save', { branch_id: $('#br', d)?.value, date: $('#d', d).value, revenue: $('#rv', d).value, tables: $('#tb', d).value, guests: $('#gu', d).value, gender: $('#ge', d).value, crowd: $('#cr', d).value });
    d.close(); toast('Đã lưu'); done();
  });
}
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
  const d = modal(`<h2>Nhập từ Excel · ${esc(name)}</h2><div class="stack-3">
    <input type="file" id="fl" accept=".xlsx,.xls,.csv">
    <div id="shw" hidden><label for="sh">Sheet</label><select id="sh"></select></div>
    <div id="prev"></div>
    <button type="button" class="btn-secondary" data-close style="width:100%">Đóng</button></div>`, 'dlg-sm');
  $('#fl', d).onchange = safe(async e => {
    const f = e.target.files[0]; if (!f) return; await loadXlsx(); const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' }), sel = $('#sh', d), prev = $('#prev', d);
    sel.innerHTML = wb.SheetNames.map(n => `<option>${esc(n)}</option>`).join(''); $('#shw', d).hidden = wb.SheetNames.length < 2;
    const show = () => {
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[sel.value], { header: 1, raw: false, defval: '' }).map(r => ({ date: toIso(r[0]), revenue: r[1], tables: r[2], guests: r[3], gender: r[4], crowd: r[5] })).filter(r => r.date && String(r.revenue).replace(/\D/g, ''));
      prev.innerHTML = rows.length ? `<p class="text-sm"><strong>${rows.length}</strong> ngày · ${dmyFull(rows[0].date)} – ${dmyFull(rows.at(-1).date)}</p><button class="primary" id="go" style="width:100%">Nhập ${rows.length} ngày</button>` : '<p class="empty">Không đọc được dòng hợp lệ.</p>';
      $('#go', prev)?.addEventListener('click', safe(async () => {
        const tot = { imported: 0, updated: 0, invalid: 0 };
        for (let i = 0; i < rows.length; i += 200) { const r = await post('/api/stats/import', { branch_id: bid, rows: rows.slice(i, i + 200) }); for (const k in tot) tot[k] += r[k]; }
        d.close(); toast(`Đã nhập ${tot.imported} mới, cập nhật ${tot.updated}`); done();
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
  const top = key => Object.entries(d.list.reduce((o, r) => { if (r[key]) o[r[key]] = (o[r[key]] || 0) + 1; return o; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, c]) => `${esc(n)} (${c})`).join(', ') || '—';
  const money = v => v == null ? '—' : vnd(v), rowKey = r => `${r.branch_id}|${r.date}`;
  el.innerHTML = `
    <div class="page-head-tet">
      <div><h1 class="page-h1">${revealWords('Thống kê khách')}</h1><div style="margin-top:8px">${rb.html}</div></div>
      <div class="flex-row">
        <button class="sm btn-secondary" id="xl">${ic('upload')} Xuất Excel</button>
        ${me.user.role === 'quanly' ? `<button class="sm btn-secondary" id="imp">${ic('upload')} Nhập từ Excel</button>` : ''}
        <button class="sm primary" id="add">${ic('plus')} Nhập một ngày</button>
      </div>
    </div>
    <div class="stats-kpis">
      <div class="stagger-item panel-flat stats-kpi-card stats-kpi-wide"><div class="overline-label">Doanh thu</div><div class="stats-kpi-val stat-gold-num">${vnd(t.revenue)}</div></div>
      <div class="stagger-item panel-flat stats-kpi-card"><div class="overline-label">Số khách</div><div class="stats-kpi-val">${num(t.guests)}</div></div>
      <div class="stagger-item panel-flat stats-kpi-card"><div class="overline-label">Lượt bàn</div><div class="stats-kpi-val">${num(t.tables)}</div><div class="text-xs ink-dim tabular-nums" style="margin-top:4px">${div(t.guests, t.tables, 1) ? f1(div(t.guests, t.tables, 1)) + ' khách/bàn' : ''}</div></div>
      <div class="stagger-item panel-flat stats-kpi-card stats-kpi-wide"><div class="overline-label">Doanh thu / khách</div><div class="stats-kpi-val text-gold">${t.per_guest_rev ? vnd(t.per_guest_rev) : '—'}</div></div>
    </div>
    <div class="form-2col mb-4">
      <div class="panel-flat text-xs" style="padding:12px 16px"><span class="ink-dim">Phần đông khách:</span> <strong class="ink-main">${top('crowd')}</strong></div>
      <div class="panel-flat text-xs" style="padding:12px 16px"><span class="ink-dim">Tỉ lệ nam/nữ:</span> <strong class="ink-main">${top('gender')}</strong></div>
    </div>
    <div class="${d.by_branch.length > 1 ? 'stats-split-grid' : ''} mb-4">
      <section class="panel-flat stagger-item" style="padding:18px"><h2 class="mb-3">Doanh thu theo ngày</h2>${barChart3D(byDay, { fmt: tr, fullFmt: vnd })}</section>
      ${d.by_branch.length > 1 ? `<section class="panel-flat stagger-item" style="padding:18px"><h2 class="mb-3">Theo chi nhánh</h2>
        <div class="table-wrap mb-3"><table class="br-summary-table"><thead><tr><th>Chi nhánh</th><th class="num">Doanh thu</th><th class="num">Khách</th><th class="num">DT/khách</th></tr></thead><tbody>${d.by_branch.map(b => `<tr><td title="${esc(b.name)}"><strong>${esc(b.name)}</strong></td><td class="num text-gold fw-bold">${vnd(b.revenue)}</td><td class="num">${num(b.guests)}</td><td class="num">${money(b.per_guest_rev)}</td></tr>`).join('')}</tbody></table></div>
        <div class="branch-vignette-grid">${d.by_branch.slice(0, 2).map((b, i) => `<div>${branchVigSvg(i, b.name, true)}</div>`).join('')}</div>
      </section>` : ''}
    </div>
    <section class="panel-flat" style="overflow:hidden">
      <div style="padding:14px 16px;border-bottom:1px solid var(--line)"><h2 class="mb-0">Chi tiết theo ngày</h2></div>
      <div class="table-wrap"><table><thead><tr><th>Ngày</th>${multi() ? '<th>Chi nhánh</th>' : ''}<th class="num">Doanh thu</th><th class="num">Bàn</th><th class="num">Khách</th><th>Nam/nữ</th><th>Phần đông</th><th class="num">DT/bàn</th><th class="num">DT/khách</th><th></th></tr></thead>
        <tbody>${d.list.map(r => `<tr class="row-scroll-item"><td class="tabular-nums">${dow(r.date)} ${dmy(r.date)}</td>${multi() ? `<td>${esc(r.branch)}</td>` : ''}<td class="num text-gold fw-bold">${money(r.revenue)}</td><td class="num">${r.tables ?? '—'}</td><td class="num">${r.guests ?? '—'}</td><td>${esc(r.gender || '—')}</td><td>${esc(r.crowd || '—')}</td><td class="num">${money(div(r.revenue, r.tables))}</td><td class="num">${money(div(r.revenue, r.guests))}</td><td style="white-space:nowrap"><button class="sm btn-secondary" data-se="${rowKey(r)}">Sửa</button> <button class="sm danger" data-x="${rowKey(r)}" aria-label="Xóa">${ic('trash')}</button></td></tr>`).join('') || '<tr><td colspan="10" class="empty">Chưa có số liệu.</td></tr>'}</tbody></table></div>
    </section>`;
  rb.bind();
  const find = k => d.list.find(r => rowKey(r) === k);
  $('#add', el).onclick = () => statForm({ date: today() }, d, redraw);
  $('#imp', el)?.addEventListener('click', () => statImport(redraw));
  $$('[data-se]', el).forEach(b => b.onclick = () => statForm(find(b.dataset.se), d, redraw));
  $$('[data-x]', el).forEach(b => b.onclick = safe(async () => { const r = find(b.dataset.x); if (!await confirmBox(`Xóa số liệu ngày ${dmyFull(r.date)}?`)) return; await post('/api/stats/delete', { branch_id: r.branch_id, date: r.date }); toast('Đã xóa'); redraw(); }));
  $('#xl', el).onclick = safe(async () => {
    const { buildXlsx } = await import('/xlsx-lite.js');
    const cols = [['Ngày', 'text'], ['Chi nhánh', 'text'], ['Doanh thu', 'int'], ['Số lượt bàn', 'int'], ['Số lượng khách', 'int'], ['Tỉ lệ nam/nữ', 'text'], ['Phần đông khách', 'text']];
    download(new Blob([buildXlsx([{ name: 'Thong_ke_khach', columns: cols.map(([label, type]) => ({ label, type })), header: cols.map(c => c[0]), rows: d.list.map(r => [dmyFull(r.date), r.branch, r.revenue ?? '', r.tables ?? '', r.guests ?? '', r.gender, r.crowd]) }])], { type: XLSX_T }), `keng-kh_thong-ke-khach_${rb.from}_${rb.to}.xlsx`);
  });
  animateView(el, { quiet: false });
}

// ================= CÀI ĐẶT =================
async function caiDat(el) {
  stopLive();
  const d = await api('/api/branch-map');
  const prefs = getTetPrefs();
  const maiLbl = prefs.maiIntensity === 0 ? 'Tắt' : prefs.maiIntensity <= 30 ? `Nhẹ ${prefs.maiIntensity}%` : prefs.maiIntensity <= 70 ? `${prefs.maiIntensity}%` : `Rực rỡ ${prefs.maiIntensity}%`;
  el.innerHTML = `
    <div class="page-head-tet"><h1 class="page-h1">${revealWords('Cài đặt')}</h1></div>
    <section class="panel-flat stagger-item mb-4" style="padding:20px">
      <h2 class="mb-3">Ghép tên chi nhánh trong Sheet</h2>
      <div class="table-wrap"><table><thead><tr><th>Chi nhánh</th><th>Tên trong Google Sheet</th></tr></thead><tbody>${d.branches.map(b => `<tr><td><strong>${esc(b.name)}</strong></td><td><select data-b="${b.id}"><option value="">Tự nhận theo tên chi nhánh</option>${d.sheet_names.map(n => `<option ${b.sheet_name === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>
    </section>
    ${maiDivider('Hiệu ứng & Âm thanh')}
    <section class="panel-flat stagger-item stack-3" style="padding:20px">
      <div class="flex-between">
        <h2 class="mb-0">Hiệu ứng Tết &amp; Âm thanh</h2>
        <button type="button" id="replayBtn" class="sm btn-secondary">${SPARK_ICON()}<span>Xem lại khai màn</span></button>
      </div>
      <div class="dlg-switch-box" style="margin:0">
        <div class="text-xs fw-bold ink-main">Hoa mai rơi</div>
        <div class="keng-slider-wrap" style="--pct:${prefs.maiIntensity}%">
          <span id="maiBubble" class="slider-bubble">${maiLbl}</span>
          <input id="maiSlider" type="range" min="0" max="100" step="10" value="${prefs.maiIntensity}" class="keng-slider" aria-label="Hoa mai rơi">
        </div>
      </div>
      <div class="dlg-switch-box stack-3" style="margin:0">
        <div class="flex-between">
          <div class="flex-row"><button type="button" id="sndTog" role="switch" aria-checked="${prefs.soundEnabled}" class="toggle-track"><span class="toggle-knob"></span></button><span class="text-xs fw-bold ink-main">Âm thanh Kẻng &amp; Pháo hoa</span></div>
          <button type="button" id="testGongBtn" class="sm btn-secondary">Thử tiếng Kẻng</button>
        </div>
        <div style="padding-top:10px;border-top:1px solid var(--line)">
          <div class="text-xs fw-bold ink-muted">Âm lượng</div>
          <div class="keng-slider-wrap" style="--pct:${prefs.soundVolume}%">
            <span id="volBubble" class="slider-bubble">${prefs.soundVolume}%</span>
            <input id="volSlider" type="range" min="0" max="100" step="5" value="${prefs.soundVolume}" class="keng-slider" aria-label="Âm lượng">
          </div>
        </div>
      </div>
      <div class="dlg-switch-box" style="margin:0">
        <div class="flex-row"><button type="button" id="ambTog" role="switch" aria-checked="${prefs.ambientFxEnabled}" class="toggle-track"><span class="toggle-knob"></span></button><span class="text-xs fw-bold ink-main">Hiệu ứng lễ hội mở rộng</span></div>
      </div>
    </section>`;

  $$('[data-b]', el).forEach(s => {
    s.dataset.prev = s.value;
    s.onchange = safe(async () => {
      const prev = s.dataset.prev ?? '', next = s.value; s.dataset.prev = next;
      try { await post('/api/branch-map', { id: Number(s.dataset.b), sheet_name: next }); toast('Đã lưu'); }
      catch (e) { s.value = prev; s.dataset.prev = prev; throw e; }
    });
  });
  const maiSl = $('#maiSlider', el), maiBb = $('#maiBubble', el);
  maiSl.oninput = () => {
    const v = Number(maiSl.value);
    maiSl.style.setProperty('--pct', v + '%'); maiSl.parentElement.style.setProperty('--pct', v + '%');
    maiBb.textContent = v === 0 ? 'Tắt' : v <= 30 ? `Nhẹ ${v}%` : v <= 70 ? `${v}%` : `Rực rỡ ${v}%`;
    setTetPrefs({ maiIntensity: v }); syncMaiPetals(v);
  };
  const volSl = $('#volSlider', el), volBb = $('#volBubble', el);
  volSl.oninput = () => {
    const v = Number(volSl.value);
    volSl.style.setProperty('--pct', v + '%'); volSl.parentElement.style.setProperty('--pct', v + '%');
    volBb.textContent = `${v}%`; setTetPrefs({ soundVolume: v });
  };
  $('#sndTog', el).onclick = e => {
    const next = !getTetPrefs().soundEnabled; setTetPrefs({ soundEnabled: next });
    e.currentTarget.setAttribute('aria-checked', String(next));
    if (next) SoundFX.gong(true);
    toast(next ? 'Đã bật âm thanh' : 'Đã tắt âm thanh');
  };
  $('#ambTog', el).onclick = e => {
    const next = !getTetPrefs().ambientFxEnabled; setTetPrefs({ ambientFxEnabled: next });
    e.currentTarget.setAttribute('aria-checked', String(next));
    toast(next ? 'Đã bật hiệu ứng mở rộng' : 'Đã tắt hiệu ứng mở rộng');
  };
  $('#testGongBtn', el).onclick = () => SoundFX.gong(true);
  $('#replayBtn', el).onclick = () => replayOpeningCurtain();
  animateView(el, { quiet: false });
}

// ================= KHUNG TRANG, THANH CHI NHÁNH & ĐĂNG NHẬP =================
const ITEMS = [
  { id: 'tong-quan', label: 'Tổng quan', icon: 'chart', fn: tongQuan },
  { id: 'booking', label: 'Booking', icon: 'calendar', fn: booking },
  { id: 'feedback', label: 'Feedback khách', short: 'Feedback', icon: 'bell', fn: feedback },
  { id: 'thong-ke', label: 'Thống kê khách', short: 'Thống kê', icon: 'users', fn: thongKe },
  { id: 'cai-dat', label: 'Cài đặt', icon: 'gear', fn: caiDat, chain: true },
];

let syncBranchBar = () => {};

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

  const items = ITEMS.filter(i => limited() ? ['booking', 'feedback', ...(me.user.role === 'lead' ? ['thong-ke'] : [])].includes(i.id) : (!i.chain || me.chain));
  const ids = new Set(items.map(i => i.id)), tabs = items.slice(0, 4), tabMid = Math.ceil(tabs.length / 2), noMore = items.length <= 4;
  const link = i => `<a href="#/${i.id}" data-id="${i.id}"><span class="ic">${gi(i.icon)}</span><span class="lbl">${esc(i.short || i.label)}</span></a>`;
  const brand = `<a class="brand" href="#/"><span class="brand-seal">K</span><span><b>KẺNG BBQ</b><small>QL Khách Hàng</small></span></a>`;
  const meHtml = `<span class="av" aria-hidden="true">${esc(initials(me.user.name))}</span><div style="min-width:0"><b>${esc(me.user.name)}</b><small>${esc(ROLE[me.user.role] || 'Quản lý')}${me.branches.length > 1 ? ` · ${me.branches.length} chi nhánh` : ''}</small></div>`;
  const sideLantern = `<div id="sidebarLanternWrap" class="side-lantern" aria-hidden="true"><svg width="34" height="58" viewBox="0 0 34 58" style="overflow:visible"><g id="sidebarLanternGroup"><line x1="17" y1="0" x2="17" y2="14" stroke="#E8BE67" stroke-width="1.3"/><rect x="8" y="14" width="18" height="24" rx="7" fill="#C6242E" stroke="#FCE9B8" stroke-width="1.2"/><circle cx="17" cy="26" r="5" fill="#FFE89C" opacity="0.82"/><line x1="17" y1="38" x2="17" y2="52" stroke="#E8BE67" stroke-width="1.4"/></g></svg></div>`;
  const fabBtn = `<button type="button" class="fab-3d-add" data-add-bk aria-label="Thêm booking"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button>`;

  document.body.className = 'has-side' + (limited() ? ' limited' : '');
  document.body.innerHTML = `
    <aside class="side">${sideLantern}${brand}<div class="side-badge">${MAI_ICON()}<span>Đêm Nướng Sum Vầy</span></div><nav aria-label="Menu chính">${items.map(link).join('')}</nav><div class="me">${meHtml}<div class="btns"><button class="sm" data-pw>Đổi MK</button><button class="sm" data-logout>Đăng xuất</button></div></div></aside>
    <header class="topbar">${brand}<div class="top-act">${noMore ? `<button class="icon-btn" data-pw aria-label="Đổi mật khẩu">${ic('key')}</button>` : ''}<button class="icon-btn" data-logout aria-label="Đăng xuất">${ic('logout')}</button>${!noMore ? `<button class="icon-btn" data-pw aria-label="Đổi mật khẩu">${ic('key')}</button><a class="icon-btn" href="#/cai-dat" data-gear aria-label="Cài đặt">${ic('gear')}</a>` : ''}</div></header>
    <div id="branchBar" class="branch-bar"></div>
    <main id="view" aria-live="polite"></main>
    <nav class="tabbar" aria-label="Menu nhanh">${tabs.slice(0, tabMid).map(link).join('')}${fabBtn}${tabs.slice(tabMid).map(link).join('')}</nav>`;

  initTetAtmosphere();
  bindSidebarLanternSway();

  const bar = $('#branchBar');
  syncBranchBar = () => {
    const cur = localStorage.getItem('nv-branch') || 'all';
    if (multi() && !me.branches.some(b => String(b.id) === cur)) localStorage.setItem('nv-branch', 'all');
    const activeCur = localStorage.getItem('nv-branch') || 'all';
    const pills = multi()
      ? `<div class="pill-track">${[{ id: 'all', name: 'Cả chuỗi' }, ...me.branches].map(b => `<button type="button" data-br-pill="${b.id}" class="pill-btn ${String(b.id) === activeCur ? 'on' : ''}">${esc(b.name)}</button>`).join('')}</div>`
      : `<span class="badge accent">${esc(me.branches[0]?.name || 'Chi nhánh')}</span>`;
    bar.innerHTML = `<div class="bb-left"><span class="bb-label">Chi nhánh</span>${pills}</div><button type="button" data-add-bk class="primary bb-add-btn" data-magnetic>${ic('plus')}<span>Thêm booking</span></button>`;
    $$('[data-br-pill]', bar).forEach(btn => btn.onclick = () => {
      clearSwrCache();
      localStorage.setItem('nv-branch', btn.dataset.brPill);
      syncBranchBar();
      route();
    });
  };
  syncBranchBar();

  document.body.onclick = safe(async e => {
    const t = e.target.closest('[data-pw],[data-logout],[data-add-bk]');
    if (!t) return;
    if (t.hasAttribute('data-add-bk')) return form(null, () => route());
    if (t.hasAttribute('data-logout')) { removeEventListener('hashchange', route); stopLive(); routeAc?.abort(); clearAllClientCache(); await post('/api/auth/logout'); history.replaceState(null, '', '/'); location.reload(); return; }
    if (t.hasAttribute('data-pw')) changePassword();
  });

  async function route() {
    stopLive(); cleanupViewMotion();
    let id = location.hash.replace(/^#\/?/, '').split('?')[0];
    const home = items[0].id; if (!ids.has(id)) { if (id) return (location.hash = '#/' + home); id = home; }
    const mySeq = ++routeSeq;
    routeAc?.abort();
    routeAc = new AbortController();
    $$('[data-id]').forEach(a => a.classList.toggle('on', a.dataset.id === id));
    const view = $('#view'); view.innerHTML = '<p class="ink-muted">Đang tải…</p>';
    try { await items.find(i => i.id === id).fn(view, mySeq, routeAc.signal); }
    catch (e) { if (e?.name !== 'AbortError' && mySeq === routeSeq) view.innerHTML = `<div class="card empty">${esc(e.message)}</div>`; }
    if (mySeq === routeSeq) scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  route();
}

function changePassword() {
  const d = modal(`<h2>Đổi mật khẩu</h2><form id="f" class="stack-3">
    <div><label for="a">Mật khẩu hiện tại</label><input id="a" type="password" autocomplete="current-password" required></div>
    <div><label for="b">Mật khẩu mới</label><input id="b" type="password" autocomplete="new-password" minlength="6" required></div>
    <div class="row"><button type="button" class="btn-secondary" data-close>Hủy</button><button class="primary">Lưu</button></div></form>`, 'dlg-sm');
  $('#f', d).onsubmit = safe(async e => {
    e.preventDefault();
    await post('/api/auth/password', { old_password: $('#a', d).value, new_password: $('#b', d).value });
    d.close(); toast('Đã đổi mật khẩu');
  });
}

function renderAuth(hint) {
  clearAllClientCache();
  document.body.className = 'auth';
  document.body.innerHTML = `<div class="login-stage">
    <div class="lien-scroll-wrap"><div class="lien-scroll-rod"></div><div class="lien-scroll">XUÂN VƯỢNG · KHÁCH ĐÔNG</div><div class="lien-scroll-rod"></div><div class="lien-scroll-tassel"></div></div>
    <div class="login-envelope">
      <div class="login-flap">
        <div class="overline-label" style="color:rgba(252,233,184,0.9)">Kẻng BBQ · QL Khách Hàng</div>
        <h2 class="font-editorial" style="font-size:26px;color:#FFFDF8;margin:6px 0 4px;">Đêm Xuân Đón Lộc</h2>
        <div class="text-xs" style="color:rgba(252,233,184,0.78);letter-spacing:0.16em;text-transform:uppercase">Bính Ngọ · 2026</div>
        <div class="login-seal">K</div>
      </div>
      <form class="login-form" id="f">
        <div><label for="u" style="color:var(--gold-hi)">Tài khoản</label><input id="u" autocomplete="username" required autofocus></div>
        <div><label for="p" style="color:var(--gold-hi)">Mật khẩu</label><input id="p" type="password" autocomplete="current-password" required></div>
        <button class="login-submit">Mở phong bao · Đăng nhập</button>
        ${hint ? `<p class="demo-hint" style="background:rgba(0,0,0,0.35);border-color:rgba(252,233,184,0.3);color:var(--gold-hi);margin:4px 0 0">${ic('alert')} ${esc(String(hint).replace(/NV\s*CSKH/gi, 'Nhân viên'))}</p>` : ''}
      </form>
    </div>
    <div class="lien-scroll-wrap"><div class="lien-scroll-rod"></div><div class="lien-scroll">TẤN TÀI · ĐẮC LỘC</div><div class="lien-scroll-rod"></div><div class="lien-scroll-tassel"></div></div>
  </div>`;
  $('#f').onsubmit = safe(async e => {
    e.preventDefault();
    await post('/api/auth/login', { username: $('#u').value, password: $('#p').value });
    location.hash = ''; location.reload();
  });
}

boot();
