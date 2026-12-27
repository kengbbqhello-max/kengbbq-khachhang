// QL KHÁCH HÀNG (Kẻng BBQ): Ám Dạ Sơn Mài & Vàng Champagne · v7 Masterpiece Parity + Real GSAP
import { $, $$, api, post, esc, vnd, num, today, addDays, dmy, dmyFull, dow, safe, modal, confirmBox, ic, gi, initials, download, XLSX_T, swrGet, clearSwrCache, clearAllClientCache, setSwrUser, bindNavPrefetch } from '/core.js';
import {
  getTetPrefs, setTetPrefs, setFxLevel, SoundFX, FW, syncMaiPetals, initTetAtmosphere, initLoginAtmosphere,
  replayOpeningCurtain, strikeHeroGong, triggerVisualsNow, revealTimelineSilk, withFlip, animateView, cleanupViewMotion,
  bindSidebarLanternSway, playRouteTransition, syncAllSlidingPills, syncSidebarNavRail, switchSubPanel,
  highlightSavedRow, shakeField, showTetToast, setChapterRailVisible, bindHorizontalScroll3D, bindSurveyWave,
  applyShiftEmber, getPerfInfo, bindModalSheetDrag, openTetDialog, bindMagnetic, revealChars,
  celebrateCinemaLion, triggerCinemaBurst,
} from '/tet-motion.js';

const toast = showTetToast;
const ST = { moi: 'Chờ đón', xacnhan: 'Chờ đón', daden: 'Đã đến', khongden: 'Chưa đến', huy: 'Đã hủy' };
const ST_FILT = { cho: 'Chờ đón', daden: 'Đã đến', khongden: 'Chưa đến', huy: 'Đã hủy' };
const ST_CLS = { moi: 'warn', xacnhan: 'warn', daden: 'ok', khongden: 'bad', huy: '' };
const KIND = { 'Khen': 'badge ok', 'Chê': 'badge bad', 'Đóng góp': 'badge accent' };
const ROLE = { quanly: 'Quản lý', cskh: 'NV', lead: 'Lead' };

const me = { user: null, chain: false, branches: [] };
const f1 = v => v == null ? '—' : Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
const tr = v => v >= 1e6 ? (v / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + 'tr' : v >= 1e3 ? Math.round(v / 1e3) + 'k' : String(v);
const fmtShortVnd = v => v >= 1e6 ? (v / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + 'tr' : v >= 1e3 ? Math.round(v / 1e3) + 'k' : String(v || 0);
const hm = ts => new Date(ts).toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const nowHmVN = () => new Date().toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const hmMin = s => { const m = /^(\d{1,2}):(\d{2})/.exec(String(s || '')); return m ? Number(m[1]) * 60 + Number(m[2]) : -1; };
const getShiftGreeting = () => {
  const h = Number(nowHmVN().slice(0, 2));
  if (h < 11) return 'Chúc ca sáng thuận lợi!';
  if (h < 17) return 'Chúc ca trưa đông khách!';
  return 'Chúc đêm nướng bùng nổ!';
};
const limited = () => me.user.role !== 'quanly';
const canBkCrud = () => me.user.role === 'quanly' || me.user.role === 'cskh';
const multi = () => me.branches.length > 1 && !me.user.branch_id;
const showBranchCol = () => multi() && (localStorage.getItem('nv-branch') || 'all') === 'all';
const activeBranchName = () => {
  if (me.user.branch_id || !multi()) return me.branches[0]?.name || '';
  const cur = localStorage.getItem('nv-branch');
  return cur && cur !== 'all' ? (me.branches.find(x => String(x.id) === cur)?.name || 'Cả chuỗi') : 'Cả chuỗi';
};
const scoreChip = v => v == null ? '<span class="ink-dim">—</span>' : `<span class="sc s${Math.round(v)}">${f1(v)}</span>`;
const ARR = () => `<span class="ip" aria-hidden="true">${ic('arrow')}</span>`;
const delta = (cur, prev, inverse = false) => {
  if (!prev || cur == null) return '';
  const p = Math.round((cur - prev) / prev * 100);
  if (!p) return '';
  const good = inverse ? p < 0 : p > 0;
  return `<span class="delta ${good ? 'up' : 'down'}"><span class="ip" aria-hidden="true">${ic(p > 0 ? 'up' : 'down')}</span> ${Math.abs(p)}%</span>`;
};
const notice = errs => errs?.length ? errs.map(e => `<div class="notice">${ic('alert')}<span>${esc(e)}</span></div>`).join('') : '';

// Crisp 3D Glossy Lacquer & 24K Gold Micro Icons
const MAI_ICON = (cls = '') => `<svg class="i-3d ${cls}" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5.8" r="3.8" fill="url(#t3-gold)"/><circle cx="18" cy="10.2" r="3.8" fill="url(#t3-gold)"/><circle cx="15.7" cy="17.2" r="3.8" fill="url(#t3-gold)"/><circle cx="8.3" cy="17.2" r="3.8" fill="url(#t3-gold)"/><circle cx="6" cy="10.2" r="3.8" fill="url(#t3-gold)"/><circle cx="12" cy="12" r="2.8" fill="url(#t3-red)" stroke="#FFFCE6" stroke-width="0.7"/></svg>`;
const SPARK_ICON = () => `<svg class="i-3d" width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8L14.8 9.2L22.2 12L14.8 14.8L12 22.2L9.2 14.8L1.8 12L9.2 9.2L12 1.8Z" fill="url(#t3-fire)" stroke="#FFFCE6" stroke-opacity="0.6" stroke-width="0.6"/></svg>`;
const LIXI_ICON = () => `<svg class="i-3d" width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="3" y="2.2" width="14" height="15.6" rx="2.6" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.9"/><path d="M3 6.2 Q10 10.2 17 6.2" stroke="#FFFCE6" stroke-width="1.2"/><circle cx="10" cy="10" r="2.4" fill="url(#t3-gold)" stroke="#FFFCE6" stroke-width="0.4"/></svg>`;
const MORE_ICON = () => `<svg class="i-3d" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.2" cy="12" r="2.3" fill="url(#t3-gold)"/><circle cx="12" cy="12" r="2.6" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.7"/><circle cx="18.8" cy="12" r="2.3" fill="url(#t3-gold)"/></svg>`;
const CHEV_L = () => `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/><circle cx="15.5" cy="12" r="1.1" fill="currentColor" stroke="none"/></svg>`;
const CHEV_R = () => `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/><circle cx="8.5" cy="12" r="1.1" fill="currentColor" stroke="none"/></svg>`;
const CHEV_D = () => `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/><circle cx="12" cy="8.5" r="1.1" fill="currentColor" stroke="none"/></svg>`;
const CHECK_SVG = () => `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FFFDF8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline class="check-draw-path" points="20 6 9 17 4 12"/></svg>`;

const revealWords = text => String(text).split(/\s+/).map(w => `<span class="reveal-word-wrap"><span class="reveal-word">${esc(w)}</span></span>`).join('');
const revealLine = html => `<span class="reveal-line">${html}</span>`;
const maiDivider = (label = '') => `<div class="mai-divider"><span class="mai-divider-pill"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#E8BE67" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/><circle cx="12" cy="12" r="3" fill="#E8BE67"/></svg><span class="scroll-spin-ornament">${MAI_ICON()}</span>${label ? `<span>${esc(label)}</span>` : ''}</span></div>`;

// ---------- Royal Moon-Gate Illustrated Empty State (Cổng Nguyệt Môn Đêm Xuân) ----------
let mgUidSeq = 0;
function moonGateEmptyHtml(title, sub = '', btnHtml = '') {
  const u = `mg${++mgUidSeq}`;
  const blossom = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">
    <circle cy="-3.6" r="2.6" fill="url(#${u}-gold)"/><circle cx="3.4" cy="-1.1" r="2.6" fill="url(#${u}-gold)"/>
    <circle cx="2.1" cy="2.9" r="2.6" fill="url(#${u}-gold)"/><circle cx="-2.1" cy="2.9" r="2.6" fill="url(#${u}-gold)"/>
    <circle cx="-3.4" cy="-1.1" r="2.6" fill="url(#${u}-gold)"/><circle r="1.5" fill="#A61420"/>
    <circle r="0.6" fill="#FFFCE6"/>
  </g>`;
  return `<div class="moongate-empty">
    <div class="moongate-frame">
      <svg class="moongate-svg" viewBox="0 0 180 180" aria-hidden="true">
        <defs>
          <radialGradient id="${u}-sky" cx="68%" cy="28%" r="78%">
            <stop offset="0%" stop-color="#6B1B22"/>
            <stop offset="44%" stop-color="#3A0C12"/>
            <stop offset="82%" stop-color="#1E070A"/>
            <stop offset="100%" stop-color="#120406"/>
          </radialGradient>
          <radialGradient id="${u}-moon-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFF9DC" stop-opacity="0.72"/>
            <stop offset="45%" stop-color="#F6C85F" stop-opacity="0.24"/>
            <stop offset="100%" stop-color="#F6C85F" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="${u}-moon" cx="38%" cy="34%" r="68%">
            <stop offset="0%" stop-color="#FFFFF4"/>
            <stop offset="52%" stop-color="#FCE8B2"/>
            <stop offset="100%" stop-color="#DDA23B"/>
          </radialGradient>
          <radialGradient id="${u}-gold" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stop-color="#FFFCE6"/>
            <stop offset="42%" stop-color="#FDE078"/>
            <stop offset="100%" stop-color="#C9821A"/>
          </radialGradient>
          <radialGradient id="${u}-lantern" cx="44%" cy="38%" r="62%">
            <stop offset="0%" stop-color="#FFFFF2"/>
            <stop offset="28%" stop-color="#FFE174"/>
            <stop offset="64%" stop-color="#EE402A"/>
            <stop offset="100%" stop-color="#8A0814"/>
          </radialGradient>
          <radialGradient id="${u}-lhalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFD96E" stop-opacity="0.64"/>
            <stop offset="55%" stop-color="#E85332" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#E85332" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${u}-hill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#4A1418"/>
            <stop offset="100%" stop-color="#1D0608"/>
          </linearGradient>
          <linearGradient id="${u}-roof" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#6B141C"/>
            <stop offset="100%" stop-color="#28060A"/>
          </linearGradient>
          <clipPath id="${u}-clip"><circle cx="90" cy="90" r="80"/></clipPath>
        </defs>

        <!-- Circular Moon-Gate Scene -->
        <g clip-path="url(#${u}-clip)">
          <rect width="180" height="180" fill="url(#${u}-sky)"/>

          <!-- Subtle golden Dong Son moon halos & twinkling stars -->
          <circle cx="122" cy="54" r="46" fill="url(#${u}-moon-halo)"/>
          <circle cx="122" cy="54" r="34" fill="none" stroke="#FDE078" stroke-opacity="0.18" stroke-width="0.9" stroke-dasharray="3 4"/>
          <circle cx="38" cy="40" r="1.2" fill="#FFF8D2" opacity="0.8"/>
          <circle cx="88" cy="24" r="1.4" fill="#FDE078" opacity="0.7"/>
          <circle cx="152" cy="84" r="1.1" fill="#FFF8D2" opacity="0.65"/>
          <circle cx="30" cy="94" r="1" fill="#FDE078" opacity="0.5"/>

          <!-- Distant floating sky lanterns -->
          <g opacity="0.62">
            <rect x="92" y="42" width="5.5" height="7" rx="2" fill="url(#${u}-lantern)"/>
            <rect x="148" y="64" width="4.5" height="6" rx="1.6" fill="url(#${u}-lantern)"/>
          </g>

          <!-- Full Moon & Drifting Auspicious Clouds -->
          <circle cx="122" cy="54" r="21" fill="url(#${u}-moon)"/>
          <path d="M92 64 Q104 58 116 62 T142 60 T164 65" fill="none" stroke="#FFF4CC" stroke-opacity="0.42" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M106 72 Q122 67 136 72 T162 70" fill="none" stroke="#FDE078" stroke-opacity="0.28" stroke-width="1.5" stroke-linecap="round"/>

          <!-- Back Misty Mountain Ridge -->
          <path d="M4 134 Q44 106 86 122 T176 114 L176 178 L4 178 Z" fill="#320C10" stroke="#E8BE67" stroke-opacity="0.24" stroke-width="0.9"/>

          <!-- Traditional Vietnamese Curved Pagoda Roof Silhouette -->
          <g transform="translate(88,108)">
            <path d="M-4 14 Q24 9 42 -2 Q54 9 78 14 Q68 18 60 17 L14 17 Q4 18 -4 14 Z" fill="url(#${u}-roof)" stroke="#FDE078" stroke-opacity="0.55" stroke-width="0.9"/>
            <path d="M14 17 L60 17 L57 38 L17 38 Z" fill="#2A090C" stroke="#E8BE67" stroke-opacity="0.28" stroke-width="0.7"/>
            <rect x="26" y="22" width="8" height="10" rx="1.2" fill="#FFE282" opacity="0.88"/>
            <rect x="40" y="22" width="8" height="10" rx="1.2" fill="#FFE282" opacity="0.74"/>
            <line x1="30" y1="22" x2="30" y2="32" stroke="#5A1412" stroke-width="0.7"/>
            <line x1="44" y1="22" x2="44" y2="32" stroke="#5A1412" stroke-width="0.7"/>
          </g>

          <!-- Foreground Silk Hill & Reflections -->
          <path d="M4 146 Q48 128 96 144 T176 138 L176 178 L4 178 Z" fill="url(#${u}-hill)" stroke="#FDE078" stroke-opacity="0.45" stroke-width="1"/>
          <path d="M106 154 Q124 152 140 154" stroke="#FFE282" stroke-opacity="0.32" stroke-width="1.4" stroke-linecap="round"/>
          <path d="M112 160 Q124 159 134 160" stroke="#FFE282" stroke-opacity="0.22" stroke-width="1.1" stroke-linecap="round"/>

          <!-- Sweeping Golden Hoa Mai Branch -->
          <path class="svg-draw-line" d="M8 38 Q52 28 84 44 T122 52" fill="none" stroke="#9E6528" stroke-width="3.2" stroke-linecap="round"/>
          <path class="svg-draw-line" d="M8 38 Q52 28 84 44 T122 52" fill="none" stroke="#F6CA5E" stroke-opacity="0.68" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M76 41 Q92 31 106 33" fill="none" stroke="#B67930" stroke-width="1.8" stroke-linecap="round"/>
          ${blossom(32, 34, 0.9)}
          ${blossom(86, 44, 1.15)}
          ${blossom(105, 33, 0.85)}
          ${blossom(122, 52, 0.95)}
          ${blossom(17, 46, 0.7)}

          <!-- Swaying 3D Hoi An Silk Lantern -->
          <g class="lantern-swing" style="transform-origin:56px 35px;">
            <circle cx="56" cy="76" r="30" fill="url(#${u}-lhalo)"/>
            <line x1="56" y1="35" x2="56" y2="54" stroke="#FDE078" stroke-width="1.5"/>
            <rect x="47" y="53" width="18" height="4.2" rx="1.6" fill="url(#${u}-gold)"/>
            <ellipse cx="56" cy="75" rx="15" ry="18.5" fill="url(#${u}-lantern)" stroke="#FFF3BE" stroke-opacity="0.72" stroke-width="0.9"/>
            <path d="M49 58c-4.5 10-4.5 24 0 34M63 58c4.5 10 4.5 24 0 34M56 57v36" fill="none" stroke="#FFF4C2" stroke-opacity="0.48" stroke-width="0.9"/>
            <ellipse cx="50.5" cy="68" rx="4.2" ry="6.5" transform="rotate(-14 50.5 68)" fill="#FFFFFF" opacity="0.28"/>
            <rect x="48" y="92.5" width="16" height="4" rx="1.5" fill="url(#${u}-gold)"/>
            <path d="M56 96.5v16" stroke="#E02E35" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M56 96.5v15" stroke="#FDE078" stroke-width="0.9" stroke-dasharray="2 3" stroke-linecap="round"/>
            <circle cx="56" cy="100.5" r="2.2" fill="url(#${u}-gold)"/>
          </g>

          <!-- Floating Drifting Golden Petals -->
          <ellipse cx="96" cy="82" rx="2.6" ry="1.5" transform="rotate(-28 96 82)" fill="#FDE078" opacity="0.82"/>
          <ellipse cx="140" cy="96" rx="2.2" ry="1.3" transform="rotate(24 140 96)" fill="#FFF4C2" opacity="0.68"/>
          <ellipse cx="32" cy="116" rx="2" ry="1.2" transform="rotate(-18 32 116)" fill="#FDE078" opacity="0.6"/>
        </g>

        <!-- Ornate 24K Gold Double Moon-Gate Frame & 4 Cardinal Lotus Knots -->
        <circle cx="90" cy="90" r="80" fill="none" stroke="url(#${u}-gold)" stroke-width="2.4"/>
        <circle cx="90" cy="90" r="85.5" fill="none" stroke="#FDE078" stroke-opacity="0.34" stroke-width="1" stroke-dasharray="4 3"/>
        <path d="M90 1.5L94 6 90 10.5 86 6z M90 169.5L94 174 90 178.5 86 174z M1.5 90L6 94 10.5 90 6 86z M169.5 90L174 94 178.5 90 174 86z" fill="url(#${u}-gold)" stroke="#FFFCE6" stroke-width="0.6"/>
      </svg>
    </div>
    <div class="moongate-copy">
      <div class="moongate-orn-row" aria-hidden="true"><span></span>${MAI_ICON()}<span></span></div>
      <strong class="moongate-title">${esc(title)}</strong>
      ${sub ? `<div class="moongate-sub">${esc(sub)}</div>` : ''}
    </div>
    ${btnHtml}
  </div>`;
}

const CAL_GOLD_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/><circle cx="12" cy="15.5" r="1.4" fill="currentColor" stroke="none"/></svg>`;
const dateWrapHtml = (inputHtml, compact = false) => `<div class="dlg-picker-wrap${compact ? ' is-compact' : ''}">${inputHtml}<span class="dlg-picker-ico" aria-hidden="true">${CAL_GOLD_SVG}</span></div>`;

const dlgHeadHtml = title => `<div class="dlg-lacquer-head"><div class="dlg-head-title"><span class="dlg-head-med">${MAI_ICON()}</span><h2>${esc(title)}</h2></div><button type="button" class="dlg-close-x" data-close aria-label="Đóng">${ic('x')}</button></div>`;
const tetConfirm = ({ title = 'Xác nhận thao tác', message = '', confirmLabel = 'Đồng ý', cancelLabel = 'Quay lại', danger = false } = {}) => new Promise(resolve => {
  let settled = false;
  const finish = ok => { if (settled) return; settled = true; resolve(ok); };
  const d = openTetDialog(`<div class="sheet-handle" aria-hidden="true"></div>
    ${dlgHeadHtml(title)}
    <div class="dlg-scroll-body">
      <div style="display:flex;align-items:flex-start;gap:14px">
        <div class="tet-confirm-icon ${danger ? '' : 'is-gold'}">${ic('alert')}</div>
        <div style="min-width:0;line-height:1.55;font-size:13px;color:var(--ink-main)">${esc(message)}</div>
      </div>
    </div>
    <div class="dlg-foot-row">
      <button type="button" class="btn-secondary" data-close>${esc(cancelLabel)}</button>
      <button type="button" class="${danger ? 'primary' : 'primary'}" data-magnetic data-yes><span class="mag-inner">${esc(confirmLabel)}</span></button>
    </div>`, 'dlg-sm dlg-flex');
  d.querySelector('[data-yes]').onclick = () => { finish(true); d.closeSmooth(); };
  d.addEventListener('close', () => finish(false));
});

// ---------- Popover & Custom Lacquer Dropdown Helpers ----------
function shouldFlipUp(triggerEl, panelEl) {
  const r = triggerEl.getBoundingClientRect();
  const estH = Math.max(panelEl?.scrollHeight || 0, 150);
  const tabBar = document.querySelector('.tabbar');
  const tabH = tabBar && getComputedStyle(tabBar).display !== 'none' ? tabBar.getBoundingClientRect().height : 0;
  const topBar = document.querySelector('.branch-bar') || document.querySelector('.topbar');
  const topEdge = topBar ? Math.max(0, topBar.getBoundingClientRect().bottom) : 0;
  const spaceBelow = window.innerHeight - tabH - r.bottom - 10;
  const spaceAbove = r.top - topEdge - 10;
  return spaceBelow < estH && spaceAbove > spaceBelow;
}
function closeAllPopovers() {
  $$('.bk-menu-popover.is-open').forEach(p => {
    p.classList.remove('is-open', 'is-up');
    p.closest('.bk-card')?.classList.remove('z-front');
    p.closest('.bk-timeline-row')?.classList.remove('has-open-menu');
    p.parentElement?.querySelector('[aria-expanded]')?.setAttribute('aria-expanded', 'false');
  });
  $$('.keng-dd-wrap.is-open').forEach(w => {
    w.classList.remove('is-open');
    w.querySelector('.keng-dd-panel')?.classList.remove('is-open', 'is-up');
    w.querySelector('.keng-dd-btn')?.setAttribute('aria-expanded', 'false');
  });
}
function customDropdownHtml({ id, value, options, alignRight = false, ariaLabel = 'Chọn mục' }) {
  const cur = options.find(o => String(o.value) === String(value)) || options[0];
  return `<div id="dd-${id}" class="keng-dd-wrap">
    <button type="button" class="keng-dd-btn btn-secondary" aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(ariaLabel)}">
      <span class="dd-cur" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(cur?.label ?? '')}</span>
      <span class="keng-dd-chevron">${CHEV_D()}</span>
    </button>
    <div class="keng-dd-panel ${alignRight ? 'align-right' : ''}" role="listbox">
      ${options.map((o, idx) => `<button type="button" role="option" data-dd-val="${esc(o.value)}" aria-selected="${String(o.value) === String(value)}" style="--mi:${idx}"><span>${esc(o.label)}</span>${String(o.value) === String(value) ? ic('check') : ''}</button>`).join('')}
    </div>
  </div>`;
}
function bindCustomDropdown(root, id, onChange) {
  const wrap = root.querySelector('#dd-' + id);
  if (!wrap) return;
  const btn = wrap.querySelector('.keng-dd-btn');
  const panel = wrap.querySelector('.keng-dd-panel');
  const opts = [...panel.querySelectorAll('[role="option"]')];
  const toggle = force => {
    const open = force ?? !wrap.classList.contains('is-open');
    closeAllPopovers();
    if (open) {
      panel.classList.toggle('is-up', shouldFlipUp(btn, panel));
      wrap.classList.add('is-open');
      panel.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
    }
  };
  btn.onclick = e => { e.stopPropagation(); toggle(); };
  opts.forEach(opt => {
    opt.onclick = e => {
      e.stopPropagation();
      const val = opt.dataset.ddVal;
      toggle(false);
      wrap.querySelector('.dd-cur').textContent = opt.textContent.trim();
      opts.forEach(o => {
        const sel = o === opt;
        o.setAttribute('aria-selected', String(sel));
        const label = o.querySelector('span')?.textContent || '';
        o.innerHTML = `<span>${esc(label)}</span>${sel ? ic('check') : ''}`;
      });
      onChange(val);
    };
  });
  wrap.onkeydown = e => {
    const isOpen = wrap.classList.contains('is-open');
    if (e.key === 'Escape' && isOpen) { e.stopPropagation(); toggle(false); btn.focus(); return; }
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault(); toggle(true);
      (opts.find(o => o.getAttribute('aria-selected') === 'true') || opts[0])?.focus();
      return;
    }
    if (!isOpen || !opts.length) return;
    const i = opts.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); opts[(i + 1) % opts.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); opts[(i - 1 + opts.length) % opts.length].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); opts[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); opts[opts.length - 1].focus(); }
  };
}
document.addEventListener('click', e => {
  if (!e.target.closest?.('.bk-menu-anchor') && !e.target.closest?.('.keng-dd-wrap')) closeAllPopovers();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAllPopovers();
});

// ---------- Zero-migration Decor & Deposit Encoding in booking.note ----------
const DEP_CHIPS = [
  ['Giữ bàn', 'Cọc giữ bàn'],
  ['Cọc món', 'Cọc món'],
  ['Cọc decor', 'Cọc decor'],
  ['Bàn + Decor', 'Cọc bàn + Decor'],
];
const DEP_TYPE_MAP = new Map([
  ['cọc giữ bàn', 'Cọc giữ bàn'],
  ['giữ bàn', 'Cọc giữ bàn'],
  ['cọc món', 'Cọc món'],
  ['cọc món đặt trước', 'Cọc món'],
  ['món đặt trước', 'Cọc món'],
  ['cọc decor', 'Cọc decor'],
  ['decor', 'Cọc decor'],
  ['cọc bàn + decor', 'Cọc bàn + Decor'],
  ['bàn + decor', 'Cọc bàn + Decor'],
]);
const BK_NOTE_MAX = 2000;
const BK_DECOR_MAX = 500;
const BK_DEP_MAX = 1100;
const BK_FREE_NOTE_MAX = 1000;
const BK_DETAIL_PREVIEW = 4;
const expandedBkBlocks = new Set();

function cleanMultiline(raw = '', { stripPipes = false } = {}) {
  let s = String(raw || '').replace(/\r\n?/g, '\n').replace(/[\[\]]/g, '');
  if (stripPipes) s = s.replace(/\|/g, '/');
  return s
    .split('\n')
    .map(l => l.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
function parseDepositMeta(rawItem = '') {
  const cleaned = cleanMultiline(rawItem, { stripPipes: true });
  if (!cleaned) return { depositType: '', depositDetail: '' };
  const lines = cleaned.split('\n');
  const firstKey = lines[0].trim().toLowerCase();
  if (DEP_TYPE_MAP.has(firstKey)) {
    return {
      depositType: DEP_TYPE_MAP.get(firstKey),
      depositDetail: lines.slice(1).join('\n').trim(),
    };
  }
  return { depositType: '', depositDetail: cleaned };
}
function parseOrderLines(raw = '') {
  const text = cleanMultiline(raw);
  if (!text) return [];
  let lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length === 1) {
    const one = lines[0];
    const sepMatches = one.match(/\s+[-–—]\s+/g);
    if ((sepMatches && sepMatches.length >= 2) || (sepMatches && sepMatches.length === 1 && /^[-–—]\s*/.test(one))) {
      lines = one.split(/\s+[-–—]\s+/).map(l => l.trim()).filter(Boolean);
    }
  }
  return lines
    .map(l => l.replace(/^(?:[-–—•*+]\s*|\d+[.)]\s+)/, '').trim())
    .filter(l => l && !/^[.\-–—•*+]+$/.test(l))
    .map(line => {
      const mColon = line.match(/^(.+?)\s*[:：]\s*([^:]{1,28})$/);
      if (mColon && /\d/.test(mColon[2])) return { name: mColon[1].trim(), qty: mColon[2].trim() };
      const mMul = line.match(/^(.+?)\s+[x×]\s*(\d+(?:\s*[^\s]{1,12})?)$/i);
      if (mMul) return { name: mMul[1].trim(), qty: 'x' + mMul[2].trim() };
      const mDash = line.match(/^(.+?)\s+[-–—]\s+(\d+\s*(?:phần|dĩa|đĩa|nồi|lẩu|combo|set|kg|con|chai|lon|thùng|ly|tô|bát|suất|cái|miếng|bàn|x\d*)\b.*)$/i);
      if (mDash) return { name: mDash[1].trim(), qty: mDash[2].trim() };
      return { name: line, qty: '' };
    });
}
function parseBookingMeta(rawNote = '') {
  let text = String(rawNote || '').replace(/\r\n?/g, '\n');
  let hasDecor = false, decorNote = '', hasDeposit = false, depositAmount = 0, depositItem = '';
  const mDecor = text.match(/\[\[decor:([^\]]*)\]\]/);
  if (mDecor) { hasDecor = true; decorNote = cleanMultiline(mDecor[1]); text = text.replace(mDecor[0], ''); }
  const mDep = text.match(/\[\[dep:(\d+)\|([^\]]*)\]\]/);
  if (mDep) { hasDeposit = true; depositAmount = Number(mDep[1]) || 0; depositItem = cleanMultiline(mDep[2], { stripPipes: true }); text = text.replace(mDep[0], ''); }
  const { depositType, depositDetail } = parseDepositMeta(depositItem);
  return { note: cleanMultiline(text), hasDecor, decorNote, hasDeposit, depositAmount, depositItem, depositType, depositDetail };
}
function encodeBookingMeta({ note = '', hasDecor = false, decorNote = '', hasDeposit = false, depositAmount = 0, depositType = '', depositDetail, depositItem }) {
  const tags = [];
  if (hasDecor) {
    const dec = cleanMultiline(decorNote).slice(0, BK_DECOR_MAX).trim();
    tags.push(`[[decor:${dec}]]`);
  }
  if (hasDeposit) {
    const rawDep = depositDetail !== undefined
      ? [cleanMultiline(depositType, { stripPipes: true }), cleanMultiline(depositDetail, { stripPipes: true })].filter(Boolean).join('\n')
      : cleanMultiline(depositItem || depositType, { stripPipes: true });
    const dep = rawDep.slice(0, BK_DEP_MAX).trim();
    tags.push(`[[dep:${Math.max(0, Math.round(Number(depositAmount) || 0))}|${dep}]]`);
  }
  const prefix = tags.join(' ');
  const remain = Math.max(0, BK_NOTE_MAX - (prefix ? prefix.length + 1 : 0));
  const cleanNote = cleanMultiline(note).slice(0, remain).trim();
  return [prefix, cleanNote].filter(Boolean).join(' ');
}

// ---------- Live Auto-Refresh ----------
let timer = 0, routeSeq = 0, routeAc = null, prevRouteIdx = 0, loggingOut = false, logoutArmAt = 0;
const stopLive = () => clearInterval(timer);
const live = (fn, seq = routeSeq) => {
  stopLive();
  if (loggingOut) return;
  timer = setInterval(() => {
    if (!loggingOut && seq === routeSeq && !document.querySelector('dialog[open]') && !document.hidden) fn().catch(() => {});
  }, 30000);
};
const clearSwr = () => clearSwrCache();

// ---------- Imperial 3D Lacquer & 24K Gold Tết Pillar Bar Chart ----------
let chartUidSeq = 0;
function barChart3D(items, { fmt = tr, fullFmt = fmt } = {}) {
  if (!items.length || !items.some(i => i.v)) return moonGateEmptyHtml('Chưa có số liệu', 'Dữ liệu biểu đồ sẽ hiển thị ngay khi có phát sinh.');
  const W = 540, H = 228, padT = 46, padB = 34, padX = 16, chartH = H - padT - padB;
  const bw = (W - padX * 2) / items.length, max = Math.max(...items.map(i => i.v)) || 1;
  const every = Math.ceil(items.length / 10), showVal = items.length <= 14;
  const u = `kc${++chartUidSeq}`;
  const baseY = padT + chartH;

  // Build smooth golden trend spline connecting active pillars
  const activePts = items.map((it, i) => {
    if (!it.v) return null;
    const bh = Math.max(14, Math.round((it.v / max) * chartH));
    return { x: padX + i * bw + bw / 2, y: padT + (chartH - bh) };
  }).filter(Boolean);
  let trendPath = '', trendArea = '';
  if (activePts.length >= 2) {
    const segs = [`M${activePts[0].x.toFixed(1)} ${activePts[0].y.toFixed(1)}`];
    for (let i = 1; i < activePts.length; i++) {
      const p0 = activePts[i - 1], p1 = activePts[i], mx = (p0.x + p1.x) / 2;
      segs.push(`C${mx.toFixed(1)} ${p0.y.toFixed(1)} ${mx.toFixed(1)} ${p1.y.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`);
    }
    trendPath = segs.join(' ');
    trendArea = `${trendPath} L${activePts[activePts.length - 1].x.toFixed(1)} ${baseY} L${activePts[0].x.toFixed(1)} ${baseY} Z`;
  }

  const bars = items.map((it, i) => {
    const bh = it.v ? Math.max(14, Math.round((it.v / max) * chartH)) : 0;
    const w = Math.max(14, Math.min(40, bw * 0.54));
    const cx = padX + i * bw + bw / 2, x = cx - w / 2, y = padT + (chartH - bh);
    const isPeak = it.v === max && items.length > 1;
    const bandH = Math.max(3.5, Math.min(5.5, bh * 0.08));
    const showBands = bh >= 28;
    const showDiamond = w >= 22 && bh >= 52;
    const midY = y + bh / 2;
    const peakCrown = isPeak ? `<g transform="translate(${cx.toFixed(1)}, ${(y - 34).toFixed(1)})">
      <g class="star-twinkle">
        <circle r="10" fill="url(#${u}_glow)" opacity="0.72"/>
        <circle cy="-3.6" r="2.3" fill="url(#${u}_gT)"/><circle cx="3.4" cy="-1.1" r="2.3" fill="url(#${u}_gT)"/>
        <circle cx="2.1" cy="2.9" r="2.3" fill="url(#${u}_gT)"/><circle cx="-2.1" cy="2.9" r="2.3" fill="url(#${u}_gT)"/>
        <circle cx="-3.4" cy="-1.1" r="2.3" fill="url(#${u}_gT)"/><circle r="1.4" fill="#A61420"/>
        <circle r="0.55" fill="#FFFCE6"/>
      </g>
    </g>` : '';
    return `<g class="bar-pillar" style="--bd:${Math.min(i, 12) * 48}ms" data-tip-label="${esc(it.label)}${isPeak ? ' · Cao điểm' : ''}" data-tip-val="${esc(fullFmt(it.v))}">
      <rect x="${(x - 4).toFixed(1)}" y="12" width="${(w + 8).toFixed(1)}" height="${(baseY - 12).toFixed(1)}" fill="transparent" pointer-events="all"/>
      ${isPeak ? `<rect x="${(x - 10).toFixed(1)}" y="${(y - 10).toFixed(1)}" width="${(w + 20).toFixed(1)}" height="${(bh + 16).toFixed(1)}" rx="14" fill="url(#${u}_pAura)" pointer-events="none"/>` : ''}
      ${it.v ? `
        <ellipse cx="${cx.toFixed(1)}" cy="${baseY + 2}" rx="${(w * 0.62).toFixed(1)}" ry="4.5" fill="${isPeak ? '#F2BE4B' : '#C6242E'}" opacity="${isPeak ? '0.36' : '0.22'}"/>
        <ellipse cx="${cx.toFixed(1)}" cy="${baseY + 1}" rx="${(w * 0.5).toFixed(1)}" ry="2.6" fill="none" stroke="#FDE078" stroke-opacity="${isPeak ? '0.68' : '0.32'}" stroke-width="0.9"/>
        <!-- Main 3D Lacquer / 24K Gold Pillar Body -->
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${bh}" rx="6" fill="url(#${u}_${isPeak ? 'gC' : 'rC'})" stroke="${isPeak ? '#FFF5C4' : '#F27874'}" stroke-opacity="${isPeak ? '0.78' : '0.45'}" stroke-width="0.9"/>
        <!-- Ornate Embossed Collar Bands -->
        ${showBands ? `
          <rect x="${(x + 0.5).toFixed(1)}" y="${(y + 9).toFixed(1)}" width="${(w - 1).toFixed(1)}" height="${bandH.toFixed(1)}" fill="url(#${u}_${isPeak ? 'rBand' : 'gBand'})" opacity="0.92"/>
          <line x1="${(x + 1).toFixed(1)}" y1="${(y + 9).toFixed(1)}" x2="${(x + w - 1).toFixed(1)}" y2="${(y + 9).toFixed(1)}" stroke="#FFFCE6" stroke-opacity="0.52" stroke-width="0.6"/>
          <rect x="${(x + 0.5).toFixed(1)}" y="${(baseY - 10 - bandH).toFixed(1)}" width="${(w - 1).toFixed(1)}" height="${bandH.toFixed(1)}" fill="url(#${u}_${isPeak ? 'rBand' : 'gBand'})" opacity="0.88"/>
          <line x1="${(x + 1).toFixed(1)}" y1="${(baseY - 10 - bandH).toFixed(1)}" x2="${(x + w - 1).toFixed(1)}" y2="${(baseY - 10 - bandH).toFixed(1)}" stroke="#FFFCE6" stroke-opacity="0.42" stroke-width="0.6"/>
        ` : ''}
        <!-- Subtle Center Diamond Coin Filigree -->
        ${showDiamond ? `<g opacity="${isPeak ? '0.52' : '0.34'}">
          <path d="M${cx.toFixed(1)} ${(midY - 7).toFixed(1)} L${(cx + 6).toFixed(1)} ${midY.toFixed(1)} L${cx.toFixed(1)} ${(midY + 7).toFixed(1)} L${(cx - 6).toFixed(1)} ${midY.toFixed(1)} Z" fill="none" stroke="${isPeak ? '#7A1118' : '#FFF4C4'}" stroke-width="1"/>
          <rect x="${(cx - 2).toFixed(1)}" y="${(midY - 2).toFixed(1)}" width="4" height="4" rx="0.5" fill="${isPeak ? '#8C141C' : '#FDE078'}"/>
        </g>` : ''}
        <!-- Left Cylindrical Specular Sheen -->
        <rect x="${(x + 3.2).toFixed(1)}" y="${(y + 5).toFixed(1)}" width="${Math.max(3, w * 0.16).toFixed(1)}" height="${Math.max(3, bh - 10)}" rx="2.5" fill="#FFFFFF" opacity="${isPeak ? '0.46' : '0.24'}"/>
        <!-- 3D Beveled Cap & Rim Highlight -->
        <ellipse cx="${cx.toFixed(1)}" cy="${(y + 3.2).toFixed(1)}" rx="${(w / 2 - 0.8).toFixed(1)}" ry="4.4" fill="url(#${u}_${isPeak ? 'gT' : 'rT'})" stroke="#FFFCE6" stroke-opacity="${isPeak ? '0.85' : '0.42'}" stroke-width="0.7"/>
        ${peakCrown}
        ${showVal ? `<text x="${cx.toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" fill="${isPeak ? '#FFF3C4' : '#F5E4CF'}" font-size="${isPeak ? '13.5' : '12'}" font-weight="700" ${isPeak ? 'style="filter:drop-shadow(0 1px 4px rgba(0,0,0,0.85))"' : ''}>${fmt(it.v)}</text>` : ''}
      ` : `
        <ellipse cx="${cx.toFixed(1)}" cy="${baseY}" rx="${(w * 0.44).toFixed(1)}" ry="3.2" fill="rgba(232,190,103,0.06)" stroke="#E8BE67" stroke-opacity="0.34" stroke-dasharray="3 2.5" stroke-width="0.9"/>
        ${showVal ? `<text x="${cx.toFixed(1)}" y="${baseY - 10}" text-anchor="middle" fill="#8C7463" font-size="11">—</text>` : ''}
      `}
      ${i % every === 0 ? `<text x="${cx.toFixed(1)}" y="${H - 9}" text-anchor="middle" fill="${isPeak ? '#FCE9B8' : '#BFA895'}" font-size="12" font-weight="${isPeak ? '700' : '600'}">${esc(it.label)}</text>` : ''}
    </g>`;
  }).join('');

  return `<div data-scroll-chart class="table-wrap"><svg viewBox="0 0 ${W} ${H}" class="chart" style="min-width:300px" role="img">
    <defs>
      <linearGradient id="${u}_rC" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#F0464D"/><stop offset="28%" stop-color="#C61E29"/><stop offset="68%" stop-color="#8A0E17"/><stop offset="100%" stop-color="#4A050A"/></linearGradient>
      <linearGradient id="${u}_rT" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF8882"/><stop offset="55%" stop-color="#D42630"/><stop offset="100%" stop-color="#8A0E17"/></linearGradient>
      <linearGradient id="${u}_gC" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#FFFCE6"/><stop offset="26%" stop-color="#F9D56E"/><stop offset="66%" stop-color="#D18F20"/><stop offset="100%" stop-color="#7D4A08"/></linearGradient>
      <linearGradient id="${u}_gT" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFFFF2"/><stop offset="55%" stop-color="#FDE078"/><stop offset="100%" stop-color="#C9841A"/></linearGradient>
      <linearGradient id="${u}_gBand" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#FFF4BE"/><stop offset="45%" stop-color="#E5AE3C"/><stop offset="100%" stop-color="#7D4806"/></linearGradient>
      <linearGradient id="${u}_rBand" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#E83840"/><stop offset="50%" stop-color="#9E121C"/><stop offset="100%" stop-color="#4A040A"/></linearGradient>
      <radialGradient id="${u}_pAura" cx="50%" cy="46%" r="54%"><stop offset="0%" stop-color="#FDE078" stop-opacity="0.24"/><stop offset="100%" stop-color="#FDE078" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}_glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FFF4B8" stop-opacity="0.9"/><stop offset="100%" stop-color="#F2A93B" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}_area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F6C858" stop-opacity="0.16"/><stop offset="100%" stop-color="#9E1620" stop-opacity="0.01"/></linearGradient>
      <linearGradient id="${u}_rail" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#E8BE67" stop-opacity="0.15"/><stop offset="50%" stop-color="#FCE9B8" stop-opacity="0.65"/><stop offset="100%" stop-color="#E8BE67" stop-opacity="0.15"/></linearGradient>
    </defs>

    <!-- Distant Auspicious Clouds / Mountain Horizon -->
    <path d="M16 ${baseY} Q62 ${baseY - 20} 118 ${baseY - 9} T232 ${baseY - 14} T352 ${baseY - 18} T464 ${baseY - 10} T524 ${baseY} Z" fill="#E8BE67" opacity="0.07"/>
    <!-- Golden Reference Gridlines -->
    <line x1="${padX}" y1="${padT}" x2="${W - padX}" y2="${padT}" stroke="rgba(252,233,184,0.1)" stroke-dasharray="3 5" stroke-width="0.9"/>
    <line x1="${padX}" y1="${padT + chartH / 2}" x2="${W - padX}" y2="${padT + chartH / 2}" stroke="rgba(252,233,184,0.12)" stroke-dasharray="3 5" stroke-width="0.9"/>
    <!-- Smooth Golden Trend Ribbon Behind Pillars -->
    ${trendArea ? `<path d="${trendArea}" fill="url(#${u}_area)"/>` : ''}
    ${trendPath ? `<path d="${trendPath}" fill="none" stroke="#FDE078" stroke-opacity="0.34" stroke-width="1.3" stroke-dasharray="4 3"/>` : ''}
    <!-- 24K Gold Stage Rail & End Diamonds -->
    <line x1="${padX}" y1="${baseY}" x2="${W - padX}" y2="${baseY}" stroke="url(#${u}_rail)" stroke-width="1.4"/>
    <path d="M${padX} ${baseY - 3} L${padX + 3} ${baseY} L${padX} ${baseY + 3} L${padX - 3} ${baseY} Z M${W - padX} ${baseY - 3} L${W - padX + 3} ${baseY} L${W - padX} ${baseY + 3} L${W - padX - 3} ${baseY} Z" fill="#FDE078" opacity="0.65"/>
    ${bars}
  </svg></div>`;
}

// ---------- Royal Lacquer & 24K Gold Silk Folding Fan Gauge (Quạt Tết) ----------
let fanUidSeq = 0;
function foldingFanHtml(score, happyPct) {
  const uid = `tfan${++fanUidSeq}`;
  const s = Number(score || 0);
  const ratio = Math.max(0, Math.min(1, s / 5));
  const segments = 10;
  const litCount = Math.round(ratio * segments);
  const cx = 130, cy = 114, rOut = 95, rTrim = 88.5, rIn = 46, rGuard = 101;
  const startDeg = -168, endDeg = -12, span = endDeg - startDeg, step = span / segments;
  const toRad = d => (d * Math.PI) / 180;
  const pt = (r, deg) => [cx + r * Math.cos(toRad(deg)), cy + r * Math.sin(toRad(deg))];
  const f = v => v.toFixed(1);

  const tone = s >= 4.5 ? { lbl: 'Xuất sắc', cls: 'ok' } : s >= 4.0 ? { lbl: 'Rất tốt', cls: 'warn' } : s > 0 ? { lbl: 'Cần lưu ý', cls: 'bad' } : { lbl: 'Chưa có', cls: '' };

  // Build scalloped full fan clip path & outer gold embroidery rim
  const clipParts = [];
  const rimPts = [];
  const trimPts = [];
  for (let i = 0; i < segments; i++) {
    const d1 = startDeg + i * step, d2 = startDeg + (i + 1) * step, dM = (d1 + d2) / 2;
    const [x1, y1] = pt(rOut, d1), [x2, y2] = pt(rOut, d2), [xM, yM] = pt(rOut + 4.4, dM);
    const [t1x, t1y] = pt(rTrim, d1), [t2x, t2y] = pt(rTrim, d2), [tMx, tMy] = pt(rTrim + 3.2, dM);
    if (i === 0) {
      clipParts.push(`M${f(x1)} ${f(y1)}`);
      rimPts.push(`M${f(x1)} ${f(y1)}`);
      trimPts.push(`M${f(t1x)} ${f(t1y)}`);
    }
    clipParts.push(`Q${f(xM)} ${f(yM)} ${f(x2)} ${f(y2)}`);
    rimPts.push(`Q${f(xM)} ${f(yM)} ${f(x2)} ${f(y2)}`);
    trimPts.push(`Q${f(tMx)} ${f(tMy)} ${f(t2x)} ${f(t2y)}`);
  }
  const [inEndX, inEndY] = pt(rIn, endDeg), [inStartX, inStartY] = pt(rIn, startDeg);
  const fanLeafPath = `${clipParts.join(' ')} L${f(inEndX)} ${f(inEndY)} A${rIn} ${rIn} 0 0 0 ${f(inStartX)} ${f(inStartY)} Z`;
  const innerArchPath = `M${f(inStartX)} ${f(inStartY)} A${rIn} ${rIn} 0 0 1 ${f(inEndX)} ${f(inEndY)}`;

  // Inner carved bamboo ribs (behind silk leaf from pivot to rIn)
  const ribs = Array.from({ length: segments + 1 }, (_, i) => {
    const deg = startDeg + i * step;
    const [rx1, ry1] = pt(10, deg), [rx2, ry2] = pt(rIn + 2, deg);
    const [dotX, dotY] = pt(rIn - 8, deg);
    return `<line x1="${f(rx1)}" y1="${f(ry1)}" x2="${f(rx2)}" y2="${f(ry2)}" stroke="url(#${uid}-rib)" stroke-width="1.35" stroke-linecap="round"/><circle cx="${f(dotX)}" cy="${f(dotY)}" r="1.1" fill="#FDE078" opacity="0.55"/>`;
  }).join('');

  // 10 pleated silk folding blades (sunlit half + shaded accordion fold + crease gold line)
  const blades = Array.from({ length: segments }, (_, i) => {
    const d1 = startDeg + i * step, d2 = startDeg + (i + 1) * step, dM = (d1 + d2) / 2;
    const [x1, y1] = pt(rOut, d1), [x2, y2] = pt(rOut, d2), [xM, yM] = pt(rOut + 4.4, dM);
    const [x3, y3] = pt(rIn, d2), [x4, y4] = pt(rIn, d1), [xIm, yIm] = pt(rIn, dM);
    const lit = i < litCount;
    const gradId = !lit ? `${uid}-off` : (i >= 7 ? `${uid}-jade` : i >= 4 ? `${uid}-gold` : `${uid}-red`);
    const bladeD = `M${f(x1)} ${f(y1)} Q${f(xM)} ${f(yM)} ${f(x2)} ${f(y2)} L${f(x3)} ${f(y3)} A${rIn} ${rIn} 0 0 0 ${f(x4)} ${f(y4)} Z`;
    const shadeD = `M${f(xM)} ${f(yM)} L${f(x2)} ${f(y2)} L${f(x3)} ${f(y3)} L${f(xIm)} ${f(yIm)} Z`;
    const shineD = `M${f(x1)} ${f(y1)} L${f(xM)} ${f(yM)} L${f(xIm)} ${f(yIm)} L${f(x4)} ${f(y4)} Z`;
    const [rTopX, rTopY] = pt(rOut - 1, d1), [rBotX, rBotY] = pt(rIn, d1);
    return `<g class="fan-blade" style="--fd:${i * 44}ms">
      <path d="${bladeD}" fill="url(#${gradId})" stroke="${lit ? 'rgba(255,244,200,0.42)' : 'rgba(232,190,103,0.16)'}" stroke-width="0.7"/>
      <path d="${shineD}" fill="#FFF9E2" opacity="${lit ? '0.16' : '0.04'}"/>
      <path d="${shadeD}" fill="#090202" opacity="${lit ? '0.26' : '0.32'}"/>
      <line x1="${f(rBotX)}" y1="${f(rBotY)}" x2="${f(rTopX)}" y2="${f(rTopY)}" stroke="#FDE078" stroke-opacity="${lit ? '0.42' : '0.18'}" stroke-width="0.75"/>
    </g>`;
  }).join('');

  // Sculpted 3D wooden-gold outer guard sticks (Nan Cái)
  const makeGuard = (deg, side) => {
    const rad = toRad(deg), nx = -Math.sin(rad) * side, ny = Math.cos(rad) * side;
    const [bx, by] = pt(6, deg), [tx, ty] = pt(rGuard, deg);
    const w0 = 2.6, w1 = 4.2;
    const d = `M${f(bx - nx * w0)} ${f(by - ny * w0)} L${f(tx - nx * w1)} ${f(ty - ny * w1)} Q${f(tx + Math.cos(rad) * 4.5)} ${f(ty + Math.sin(rad) * 4.5)} ${f(tx + nx * w1)} ${f(ty + ny * w1)} L${f(bx + nx * w0)} ${f(by + ny * w0)} Z`;
    const [i1x, i1y] = pt(34, deg), [i2x, i2y] = pt(62, deg), [i3x, i3y] = pt(86, deg);
    return `<g class="fan-guard">
      <path d="${d}" fill="url(#${uid}-guard)" stroke="#FFF3BE" stroke-opacity="0.65" stroke-width="0.7"/>
      <circle cx="${f(i1x)}" cy="${f(i1y)}" r="1.4" fill="#FFF8D2" opacity="0.8"/>
      <circle cx="${f(i2x)}" cy="${f(i2y)}" r="1.6" fill="#9E1620" stroke="#FDE078" stroke-width="0.6"/>
      <circle cx="${f(i3x)}" cy="${f(i3y)}" r="1.5" fill="#FFF8D2" opacity="0.85"/>
    </g>`;
  };

  // Exact score pointer jewel on outer rim
  const scoreDeg = startDeg + ratio * span;
  const [jx, jy] = pt(rOut + 2.6, scoreDeg);
  const [jInX, jInY] = pt(rOut - 10, scoreDeg);

  // Miniature painted Hoa Mai cluster helper for silk leaf decoration
  const miniMai = (mx, my, sc = 1) => `<g transform="translate(${mx},${my}) scale(${sc})" opacity="0.62">
    <circle cy="-3.2" r="2.2" fill="#FFF2B8"/><circle cx="3" cy="-1" r="2.2" fill="#FDE078"/>
    <circle cx="1.9" cy="2.6" r="2.2" fill="#E8BE67"/><circle cx="-1.9" cy="2.6" r="2.2" fill="#FDE078"/>
    <circle cx="-3" cy="-1" r="2.2" fill="#FFF2B8"/><circle r="1.4" fill="#B81420"/>
  </g>`;

  return `<div data-scroll-fan class="fan-box">
    <svg class="tet-fan-svg" viewBox="0 0 260 166" role="img" aria-label="Điểm khảo sát ${f1(s)} trên 5">
      <defs>
        <radialGradient id="${uid}-aura" cx="50%" cy="74%" r="54%">
          <stop offset="0%" stop-color="#F6B948" stop-opacity="0.34"/>
          <stop offset="55%" stop-color="#C6242E" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="#0E0707" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${uid}-red" cx="50%" cy="100%" r="96%">
          <stop offset="0%" stop-color="#6B0A12"/>
          <stop offset="48%" stop-color="#C9282E"/>
          <stop offset="86%" stop-color="#FF7863"/>
          <stop offset="100%" stop-color="#FFB29B"/>
        </radialGradient>
        <radialGradient id="${uid}-gold" cx="50%" cy="100%" r="96%">
          <stop offset="0%" stop-color="#874F08"/>
          <stop offset="45%" stop-color="#D99B26"/>
          <stop offset="84%" stop-color="#F7CF63"/>
          <stop offset="100%" stop-color="#FFF5C4"/>
        </radialGradient>
        <radialGradient id="${uid}-jade" cx="50%" cy="100%" r="96%">
          <stop offset="0%" stop-color="#0A543B"/>
          <stop offset="46%" stop-color="#1D9E74"/>
          <stop offset="85%" stop-color="#3FE0AA"/>
          <stop offset="100%" stop-color="#A8FCE0"/>
        </radialGradient>
        <radialGradient id="${uid}-off" cx="50%" cy="100%" r="95%">
          <stop offset="0%" stop-color="#160909"/>
          <stop offset="70%" stop-color="#281413"/>
          <stop offset="100%" stop-color="#381E1B"/>
        </radialGradient>
        <linearGradient id="${uid}-guard" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFF6CC"/>
          <stop offset="28%" stop-color="#E5AD3E"/>
          <stop offset="68%" stop-color="#8A3E14"/>
          <stop offset="100%" stop-color="#4A1708"/>
        </linearGradient>
        <linearGradient id="${uid}-rib" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stop-color="#7A4414"/>
          <stop offset="55%" stop-color="#D8A03C"/>
          <stop offset="100%" stop-color="#FCE9B8"/>
        </linearGradient>
        <radialGradient id="${uid}-pivot" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stop-color="#FFFCE6"/>
          <stop offset="40%" stop-color="#F6C652"/>
          <stop offset="82%" stop-color="#B06C10"/>
          <stop offset="100%" stop-color="#5E3304"/>
        </radialGradient>
        <radialGradient id="${uid}-cab" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stop-color="#FF7A6B"/>
          <stop offset="42%" stop-color="#C6242E"/>
          <stop offset="100%" stop-color="#52040B"/>
        </radialGradient>
        <linearGradient id="${uid}-tassel" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#E8333C"/>
          <stop offset="65%" stop-color="#9E121B"/>
          <stop offset="100%" stop-color="#F2B84B"/>
        </linearGradient>
        <clipPath id="${uid}-clip"><path d="${fanLeafPath}"/></clipPath>
      </defs>

      <!-- Grounded static lacquer shadow + warm golden aura behind open fan -->
      <ellipse cx="${cx}" cy="126" rx="86" ry="18" fill="rgba(0,0,0,0.44)"/>
      <ellipse cx="${cx}" cy="84" rx="114" ry="70" fill="url(#${uid}-aura)"/>

      <!-- Bamboo ribs behind leaf -->
      <g class="fan-ribs">${ribs}</g>

      <!-- 10 Pleated Silk Fan Panels -->
      <g>${blades}</g>

      <!-- Traditional hand-painted clouds & Hoa Mai silk motif -->
      <g clip-path="url(#${uid}-clip)" pointer-events="none">
        <path d="M46 84 Q70 52 108 62 T168 54 T218 82" fill="none" stroke="#FFF6D1" stroke-opacity="0.22" stroke-width="1.3"/>
        <path d="M58 96 Q84 72 114 78" fill="none" stroke="#5E240E" stroke-opacity="0.34" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M168 68 Q190 58 208 78" fill="none" stroke="#5E240E" stroke-opacity="0.34" stroke-width="1.3" stroke-linecap="round"/>
        ${miniMai(72, 68, 0.85)}
        ${miniMai(92, 54, 0.68)}
        ${miniMai(184, 58, 0.82)}
        ${miniMai(201, 74, 0.65)}
        <path d="${trimPts.join(' ')}" fill="none" stroke="#FFF4C2" stroke-opacity="0.46" stroke-width="0.9" stroke-dasharray="3.2 2.6"/>
      </g>

      <!-- Scalloped 24K Gold Rim & Inner Filigree Arch -->
      <path d="${rimPts.join(' ')}" fill="none" stroke="url(#${uid}-pivot)" stroke-width="2.1" stroke-linecap="round"/>
      <path d="${innerArchPath}" fill="none" stroke="url(#${uid}-pivot)" stroke-width="1.6"/>

      <!-- Left & Right Carved Outer Guard Sticks -->
      ${makeGuard(startDeg - 1.5, -1)}
      ${makeGuard(endDeg + 1.5, 1)}

      <!-- Exact Score Jewel Pointer on Rim -->
      ${s > 0 ? `<g class="fan-jewel">
        <line x1="${f(jInX)}" y1="${f(jInY)}" x2="${f(jx)}" y2="${f(jy)}" stroke="#FFFCE6" stroke-width="1.4" stroke-linecap="round" opacity="0.88"/>
        <circle cx="${f(jx)}" cy="${f(jy)}" r="6.8" fill="#FDE078" opacity="0.28"/>
        <circle cx="${f(jx)}" cy="${f(jy)}" r="4.2" fill="url(#${uid}-pivot)" stroke="#FFFCE6" stroke-width="0.9"/>
        <circle cx="${f(jx)}" cy="${f(jy)}" r="1.6" fill="#C6242E"/>
      </g>` : ''}

      <!-- Central Dark Lacquer Half-Moon Medallion for Crisp Score -->
      <path d="M${cx - 43} ${cy} A43 43 0 0 1 ${cx + 43} ${cy} Z" fill="rgba(16,6,6,0.82)" stroke="rgba(232,190,103,0.28)" stroke-width="0.9"/>
      <text data-fan-score="${s.toFixed(2)}" x="${cx}" y="94" text-anchor="middle" fill="#FFF3C8" font-size="22" font-weight="700" style="filter:drop-shadow(0 2px 6px rgba(0,0,0,0.85))">${f1(s)}★</text>

      <!-- Hanging Silk Tassel (Tua Rua Quạt Tết) -->
      <g class="fan-tassel" style="transform-origin:${cx}px ${cy + 7}px">
        <line x1="${cx}" y1="${cy + 7}" x2="${cx}" y2="${cy + 16}" stroke="#F2BF49" stroke-width="1.6"/>
        <path d="M${cx} ${cy + 13} L${cx + 4.4} ${cy + 17.5} L${cx} ${cy + 22} L${cx - 4.4} ${cy + 17.5} Z" fill="url(#${uid}-cab)" stroke="#FDE078" stroke-width="0.8"/>
        <circle cx="${cx}" cy="${cy + 24.5}" r="2.6" fill="url(#${uid}-jade)" stroke="#FFF8D2" stroke-width="0.6"/>
        <rect x="${cx - 3.6}" y="${cy + 27}" width="7.2" height="3" rx="1.2" fill="url(#${uid}-pivot)"/>
        <path d="M${cx - 3} ${cy + 30} L${cx - 6.2} ${cy + 42} M${cx - 1.5} ${cy + 30} L${cx - 3} ${cy + 43.5} M${cx} ${cy + 30} L${cx} ${cy + 44} M${cx + 1.5} ${cy + 30} L${cx + 3} ${cy + 43.5} M${cx + 3} ${cy + 30} L${cx + 6.2} ${cy + 42}" stroke="url(#${uid}-tassel)" stroke-width="1.35" stroke-linecap="round"/>
      </g>

      <!-- Ornate 3D Cloisonné Pivot Rivet (Đinh Tán Đồng Xu) -->
      <circle cx="${cx}" cy="${cy}" r="9.4" fill="url(#${uid}-pivot)" stroke="#FFFCE6" stroke-opacity="0.7" stroke-width="0.8" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,0.75))"/>
      <circle cx="${cx}" cy="${cy}" r="6.6" fill="url(#${uid}-cab)"/>
      <rect x="${cx - 2.2}" y="${cy - 2.2}" width="4.4" height="4.4" rx="0.6" fill="#2A0506" stroke="#FDE078" stroke-width="0.9"/>
      <circle cx="${cx - 2.8}" cy="${cy - 3}" r="1.2" fill="#FFFCE6" opacity="0.72"/>
    </svg>
    <div class="fan-meta">
      <div class="flex-row" style="gap:6px"><span class="overline-label" style="color:var(--gold)">Hài lòng</span>${tone.cls ? `<span class="badge ${tone.cls}">${tone.lbl}</span>` : ''}</div>
      <div class="fan-pct"><strong class="text-jade tabular-nums">${happyPct != null ? happyPct + '%' : '—'}</strong> <span class="ink-muted">đạt ≥ 4★</span></div>
      <div class="text-xs ink-dim">Thang điểm 5★</div>
    </div>
  </div>`;
}

const hbars = (list, max = 5) => list.length
  ? `<div data-scroll-hbars class="hbar-list">${list.map((c, i) => {
    const pct = Math.min(100, Math.round(((c.avg || 0) / max) * 100));
    const grad = c.avg >= 4.5 ? 'linear-gradient(90deg, #16805E, #2DC997)' : c.avg >= 4.0 ? 'linear-gradient(90deg, #B87B16, #E8BE67)' : 'linear-gradient(90deg, #A43528, #FF6B57)';
    return `<div class="survey-row"><div class="hbar-head"><span class="ink-main" title="${esc(c.name)}">${esc(c.name)}</span><strong class="${c.avg < 4 ? 'text-coral' : 'text-gold'} tabular-nums">${f1(c.avg)}</strong></div><div class="hbar-track"><div class="hbar-fill" style="--w:${pct}%;--hd:${i * 52}ms;background:${grad};"></div><span class="hbar-thresh" aria-hidden="true"></span></div></div>`;
  }).join('')}</div>`
  : '<p class="empty">Chưa có dữ liệu.</p>';

const avgOf = a => { const x = a.filter(v => v != null); return x.length ? Math.round(x.reduce((s, v) => s + v, 0) / x.length * 100) / 100 : null; };
const groups = crit => [...new Set(crit.map(c => c.group))].map(g => ({ name: g, avg: avgOf(crit.filter(c => c.group === g).map(c => c.avg)) })).filter(g => g.avg != null);

// ---------- Museum-Grade Vietnamese Lacquer Painting Branch Vignettes ----------
let bvUidSeq = 0;
function branchVigSvg(idx = 0, name = '', compact = false) {
  const isFirst = idx % 2 === 0;
  const lc = String(name || '').toLowerCase();
  const qm = /qu[ậa]n\s*\d+/i.exec(String(name || ''));
  const sub = /h[òo]a\s*hưng/.test(lc) ? 'Quận 10' : /x[ôo]\s*viết/.test(lc) ? 'Bình Thạnh' : qm ? qm[0] : `Chi nhánh ${idx + 1}`;
  const u = `bv${++bvUidSeq}`;

  const mai = (x, y, s = 1, pink = false) => `<g transform="translate(${x},${y}) scale(${s})">
    <circle cy="-3.6" r="2.5" fill="${pink ? '#F9C0C9' : `url(#${u}-gold)`}"/>
    <circle cx="3.4" cy="-1.1" r="2.5" fill="${pink ? '#F295A5' : `url(#${u}-gold)`}"/>
    <circle cx="2.1" cy="2.9" r="2.5" fill="${pink ? '#E57A8E' : `url(#${u}-gold)`}"/>
    <circle cx="-2.1" cy="2.9" r="2.5" fill="${pink ? '#F295A5' : `url(#${u}-gold)`}"/>
    <circle cx="-3.4" cy="-1.1" r="2.5" fill="${pink ? '#F9C0C9' : `url(#${u}-gold)`}"/>
    <circle r="1.4" fill="${pink ? '#FCE9B8' : '#9E1620'}"/>
  </g>`;

  const lantern3d = (x, yTop, len, rx, ry, swing = false) => {
    const cy = yTop + len + ry;
    return `<g ${swing ? `class="lantern-swing" style="transform-origin:${x}px ${yTop}px"` : ''}>
      <circle cx="${x}" cy="${cy}" r="${(ry * 1.9).toFixed(1)}" fill="url(#${u}-lhalo)"/>
      <line x1="${x}" y1="${yTop}" x2="${x}" y2="${yTop + len}" stroke="#FDE078" stroke-width="1.3"/>
      <rect x="${x - rx * 0.6}" y="${yTop + len - 1}" width="${(rx * 1.2).toFixed(1)}" height="3" rx="1.2" fill="url(#${u}-gold)"/>
      <ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${u}-lantern)" stroke="#FFF4C2" stroke-opacity="0.72" stroke-width="0.8"/>
      <path d="M${(x - rx * 0.42).toFixed(1)} ${(cy - ry + 1).toFixed(1)} C${(x - rx * 0.72).toFixed(1)} ${cy} ${(x - rx * 0.72).toFixed(1)} ${cy} ${(x - rx * 0.42).toFixed(1)} ${(cy + ry - 1).toFixed(1)} M${(x + rx * 0.42).toFixed(1)} ${(cy - ry + 1).toFixed(1)} C${(x + rx * 0.72).toFixed(1)} ${cy} ${(x + rx * 0.72).toFixed(1)} ${cy} ${(x + rx * 0.42).toFixed(1)} ${(cy + ry - 1).toFixed(1)} M${x} ${(cy - ry).toFixed(1)} V${(cy + ry).toFixed(1)}" fill="none" stroke="#FFF6CC" stroke-opacity="0.45" stroke-width="0.75"/>
      <ellipse cx="${(x - rx * 0.34).toFixed(1)}" cy="${(cy - ry * 0.28).toFixed(1)}" rx="${(rx * 0.26).toFixed(1)}" ry="${(ry * 0.36).toFixed(1)}" fill="#FFFFFF" opacity="0.28"/>
      <rect x="${x - rx * 0.54}" y="${cy + ry - 1.5}" width="${(rx * 1.08).toFixed(1)}" height="2.8" rx="1.1" fill="url(#${u}-gold)"/>
      <line x1="${x}" y1="${cy + ry + 1.2}" x2="${x}" y2="${cy + ry + 12}" stroke="#E02D35" stroke-width="1.7" stroke-linecap="round"/>
      <circle cx="${x}" cy="${cy + ry + 4}" r="1.5" fill="url(#${u}-gold)"/>
    </g>`;
  };

  const sharedDefs = `<defs>
    <radialGradient id="${u}-gold" cx="32%" cy="28%" r="72%"><stop offset="0%" stop-color="#FFFCE6"/><stop offset="45%" stop-color="#FDE078"/><stop offset="100%" stop-color="#C8821A"/></radialGradient>
    <radialGradient id="${u}-moon" cx="38%" cy="34%" r="68%"><stop offset="0%" stop-color="#FFFFF4"/><stop offset="52%" stop-color="#FCE8B2"/><stop offset="100%" stop-color="#DDA23B"/></radialGradient>
    <radialGradient id="${u}-mhalo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FFF8D8" stop-opacity="0.62"/><stop offset="48%" stop-color="#F2B84B" stop-opacity="0.22"/><stop offset="100%" stop-color="#F2B84B" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}-lantern" cx="44%" cy="38%" r="62%"><stop offset="0%" stop-color="#FFFFF2"/><stop offset="28%" stop-color="#FFE174"/><stop offset="65%" stop-color="#EE402A"/><stop offset="100%" stop-color="#8A0814"/></radialGradient>
    <radialGradient id="${u}-lhalo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FFD96E" stop-opacity="0.58"/><stop offset="56%" stop-color="#E85332" stop-opacity="0.18"/><stop offset="100%" stop-color="#E85332" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}-warm" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FFBE55" stop-opacity="0.72"/><stop offset="55%" stop-color="#E85D28" stop-opacity="0.22"/><stop offset="100%" stop-color="#E85D28" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}-sky1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#6A101B"/><stop offset="52%" stop-color="#35080E"/><stop offset="100%" stop-color="#140406"/></linearGradient>
    <linearGradient id="${u}-sky2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#4F1810"/><stop offset="52%" stop-color="#290B0A"/><stop offset="100%" stop-color="#120405"/></linearGradient>
    <linearGradient id="${u}-roof" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#8C1822"/><stop offset="100%" stop-color="#36070B"/></linearGradient>
    <linearGradient id="${u}-hill" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#3E0E13"/><stop offset="100%" stop-color="#160406"/></linearGradient>
  </defs>`;

  const frameOverlay = `<rect x="4" y="4" width="312" height="116" rx="8" fill="none" stroke="#FDE078" stroke-opacity="0.26" stroke-width="0.9"/>
    <path d="M9 17V9h8 M311 17V9h-8 M9 107v8h8 M311 107v8h-8" fill="none" stroke="#FDE078" stroke-opacity="0.65" stroke-width="1.2"/>`;

  const art = isFirst
    ? `<svg class="card-media-zoom" style="width:100%;height:100%" viewBox="0 0 320 124" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        ${sharedDefs}
        <rect width="320" height="124" fill="url(#${u}-sky1)"/>
        <!-- Twinkling stars & distant floating sky lanterns -->
        <circle cx="144" cy="20" r="1.2" fill="#FFF8D2" opacity="0.8"/><circle cx="176" cy="34" r="1" fill="#FDE078" opacity="0.7"/><circle cx="294" cy="24" r="1.2" fill="#FFF8D2" opacity="0.75"/><circle cx="116" cy="36" r="0.9" fill="#FDE078" opacity="0.6"/>
        <rect x="160" y="22" width="4.5" height="6" rx="1.6" fill="url(#${u}-lantern)" opacity="0.68"/>
        <rect x="292" y="44" width="4" height="5.5" rx="1.5" fill="url(#${u}-lantern)" opacity="0.58"/>
        <!-- Harvest Full Moon + Dong Son Halo + Clouds -->
        <circle cx="250" cy="36" r="46" fill="url(#${u}-mhalo)"/>
        <circle cx="250" cy="36" r="29" fill="none" stroke="#FDE078" stroke-opacity="0.24" stroke-width="0.9" stroke-dasharray="3 4"/>
        <circle cx="250" cy="36" r="18" fill="url(#${u}-moon)"/>
        <path d="M214 48 Q232 41 252 46 T292 43" fill="none" stroke="#FFF4CC" stroke-opacity="0.4" stroke-width="2" stroke-linecap="round"/>
        <path d="M226 56 Q244 51 264 55 T296 52" fill="none" stroke="#FDE078" stroke-opacity="0.26" stroke-width="1.3" stroke-linecap="round"/>
        <!-- Misty Mountain Backdrop -->
        <path d="M0 92 Q66 64 146 82 T320 74 L320 124 L0 124 Z" fill="#2A070B" stroke="#E8BE67" stroke-opacity="0.2" stroke-width="0.8"/>
        <!-- Two-Tier Vietnamese Lacquer Pavilion (Lầu Nướng Đêm Xuân) -->
        <g transform="translate(22,40)">
          <circle cx="62" cy="54" r="44" fill="url(#${u}-warm)"/>
          <!-- Upper Roof Tier -->
          <path d="M24 22 Q48 16 62 6 Q76 16 100 22 Q90 26 82 25 L42 25 Q34 26 24 22 Z" fill="url(#${u}-roof)" stroke="#FDE078" stroke-opacity="0.72" stroke-width="1"/>
          <circle cx="62" cy="5" r="2.2" fill="url(#${u}-gold)"/>
          <!-- Lower Sweeping Curved Eaves -->
          <path d="M6 39 Q40 31 62 24 Q84 31 118 39 Q106 44 96 42 L28 42 Q18 44 6 39 Z" fill="url(#${u}-roof)" stroke="#FDE078" stroke-opacity="0.82" stroke-width="1.1"/>
          <!-- Pavilion Body & Warm Illuminated Windows -->
          <rect x="26" y="42" width="72" height="36" fill="#2B0609" stroke="#E8BE67" stroke-opacity="0.4" stroke-width="0.9"/>
          <rect x="36" y="49" width="12" height="14" rx="2" fill="#FFE38A" opacity="0.88"/>
          <rect x="76" y="49" width="12" height="14" rx="2" fill="#FFE38A" opacity="0.88"/>
          <path d="M54 78 V55 A8 8 0 0 1 70 55 V78 Z" fill="#FFD166" opacity="0.92"/>
          <line x1="42" y1="49" x2="42" y2="63" stroke="#5A1412" stroke-width="0.8"/>
          <line x1="82" y1="49" x2="82" y2="63" stroke="#5A1412" stroke-width="0.8"/>
          <line x1="62" y1="47" x2="62" y2="78" stroke="#6E1614" stroke-width="0.9"/>
        </g>
        <!-- Foreground Silk Water & Warm Reflections -->
        <path d="M0 106 Q74 96 154 106 T320 102 L320 124 L0 124 Z" fill="url(#${u}-hill)" stroke="#FDE078" stroke-opacity="0.4" stroke-width="0.9"/>
        <path d="M56 112 Q84 110 112 112 M68 117 Q84 116 100 117" stroke="#FFE282" stroke-opacity="0.42" stroke-width="1.6" stroke-linecap="round"/>
        <!-- Sweeping Hoa Mai Branch from Upper Left -->
        <path d="M0 16 Q46 12 88 26" fill="none" stroke="#9E6226" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M0 16 Q46 12 88 26" fill="none" stroke="#F6CA5E" stroke-opacity="0.65" stroke-width="1" stroke-linecap="round"/>
        ${mai(48, 16, 0.85)}${mai(86, 26, 0.72)}${mai(22, 13, 0.62)}
        <!-- Swaying 3D Hoi An Silk Lanterns -->
        ${lantern3d(206, 0, 22, 11, 14, true)}
        ${lantern3d(282, 0, 34, 8, 10.5, false)}
        ${frameOverlay}
      </svg>`
    : `<svg class="card-media-zoom" style="width:100%;height:100%" viewBox="0 0 320 124" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        ${sharedDefs}
        <rect width="320" height="124" fill="url(#${u}-sky2)"/>
        <!-- Illuminated Moon-Gate Medallion on Left -->
        <circle cx="78" cy="58" r="52" fill="url(#${u}-mhalo)"/>
        <circle cx="78" cy="58" r="34" fill="none" stroke="#FDE078" stroke-opacity="0.45" stroke-width="1.2"/>
        <circle cx="78" cy="58" r="39" fill="none" stroke="#FDE078" stroke-opacity="0.22" stroke-width="0.8" stroke-dasharray="3 4"/>
        <circle cx="78" cy="58" r="24" fill="url(#${u}-moon)" opacity="0.88"/>
        <path d="M36 68 Q62 60 88 66 T132 62" fill="none" stroke="#FFF4CC" stroke-opacity="0.45" stroke-width="2.1" stroke-linecap="round"/>
        <!-- Back Misty Ridge & Graceful Garden Pavilion Silhouette -->
        <path d="M0 90 Q80 68 172 84 T320 76 L320 124 L0 124 Z" fill="#2A0B0A" stroke="#E8BE67" stroke-opacity="0.22" stroke-width="0.8"/>
        <g transform="translate(34,62)">
          <path d="M4 22 Q26 16 44 8 Q62 16 84 22 Q74 26 66 25 L22 25 Q14 26 4 22 Z" fill="url(#${u}-roof)" stroke="#FDE078" stroke-opacity="0.68" stroke-width="1"/>
          <rect x="24" y="25" width="40" height="24" fill="#250708" stroke="#E8BE67" stroke-opacity="0.32" stroke-width="0.8"/>
          <rect x="33" y="30" width="8" height="11" rx="1.4" fill="#FFE282" opacity="0.85"/>
          <rect x="47" y="30" width="8" height="11" rx="1.4" fill="#FFE282" opacity="0.72"/>
        </g>
        <!-- Foreground Silk Hill & Shimmer -->
        <path d="M0 105 Q92 92 184 105 T320 98 L320 124 L0 124 Z" fill="url(#${u}-hill)" stroke="#FDE078" stroke-opacity="0.42" stroke-width="0.9"/>
        <!-- Lush Sweeping Hoa Mai & Hoa Dao Spring Canopy -->
        <path d="M126 10 Q188 32 246 18 T320 26" fill="none" stroke="#9E6226" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M126 10 Q188 32 246 18 T320 26" fill="none" stroke="#F6CA5E" stroke-opacity="0.7" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M210 24 Q236 38 264 36" fill="none" stroke="#A66A2A" stroke-width="1.6" stroke-linecap="round"/>
        ${mai(156, 20, 0.95, false)}${mai(192, 26, 0.85, true)}${mai(234, 19, 1.05, false)}${mai(262, 36, 0.78, true)}${mai(298, 22, 0.88, false)}
        <!-- 3 Staggered 3D Hoi An Lanterns -->
        ${lantern3d(172, 22, 14, 7.5, 9.5, false)}
        ${lantern3d(244, 0, 28, 10.5, 13.5, true)}
        ${lantern3d(294, 22, 18, 7, 9, false)}
        <!-- Drifting Golden Petals -->
        <ellipse cx="140" cy="56" rx="2.4" ry="1.3" transform="rotate(-24 140 56)" fill="#FDE078" opacity="0.78"/>
        <ellipse cx="206" cy="64" rx="2.1" ry="1.2" transform="rotate(20 206 64)" fill="#F9C0C9" opacity="0.72"/>
        ${frameOverlay}
      </svg>`;
  return `<div class="card-media-frame br-vig ${compact ? 'is-compact' : ''}"><span class="br-vig-pill">${MAI_ICON()}<span>${esc(sub)}</span></span>${art}</div>`;
}

// ---------- Imperial Lacquer Silk Scroll Double Marquee ----------
function marqueeHtml() {
  const rowA = [
    ['Kẻng BBQ · Đêm Nướng Sum Vầy', MAI_ICON()],
    ['Đón Khách Vượng Lộc', ic('chat')],
    ['Than Hoa Khai Xuân', MAI_ICON()],
    ['Đinh Mùi · Phú Quý Bình An', ic('trend')],
  ];
  const rowB = [
    ['Tết Đoàn Viên', LIXI_ICON()],
    ['Phục Vụ Tận Tâm', SPARK_ICON()],
    ['Không Gian Ấm Cúng', LIXI_ICON()],
    ['Đắc Tài Đắc Lộc', SPARK_ICON()],
    ['An Khang Thịnh Vượng', MAI_ICON()],
  ];
  const a = rowA.map(([t, ico]) => `<span class="marquee-item-a"><span class="mq-orn">${ico}</span><span class="mq-gold-text">${t}</span></span>`).join('');
  const b = rowB.map(([t, ico]) => `<span class="marquee-item-b">${ico}<span>${t}</span></span>`).join('');
  const cornerSvg = `<svg class="scroll-corner" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 22V6a4 4 0 014-4h16M7 22V10a3 3 0 013-3h12M12 15h4v-4h-4z" stroke="#FDE078" stroke-width="1.2" stroke-opacity="0.55"/></svg>`;
  return `<div id="kineticMarquee" class="double-marquee-wrap">
    <span class="scroll-rod scroll-rod-left" aria-hidden="true"><span class="rod-cap rod-cap-t"></span><span class="rod-cap rod-cap-b"></span></span>
    <span class="scroll-rod scroll-rod-right" aria-hidden="true"><span class="rod-cap rod-cap-t"></span><span class="rod-cap rod-cap-b"></span></span>
    <div class="scroll-silk-body">
      <span class="scroll-c-tl" aria-hidden="true">${cornerSvg}</span>
      <span class="scroll-c-tr" aria-hidden="true">${cornerSvg}</span>
      <span class="scroll-c-bl" aria-hidden="true">${cornerSvg}</span>
      <span class="scroll-c-br" aria-hidden="true">${cornerSvg}</span>
      <div class="scroll-viewport">
        <div id="marqueeTrackA" class="marquee-track">${a}${a}${a}</div>
        <div class="scroll-mid-seam" aria-hidden="true"><span class="seam-diamond"></span></div>
        <div id="marqueeTrackB" class="marquee-track">${b}${b}${b}</div>
      </div>
    </div>
  </div>`;
}

// ---------- Museum-Grade 6-Layer Royal Lacquer Hero Right Scene ----------
function heroPureSvgScene() {
  const b3d = (x, y, s = 1, pink = false) => `<g transform="translate(${x} ${y}) scale(${s})">
    <circle cx="0" cy="-6.2" r="4.1" fill="${pink ? '#F9C0C9' : 'url(#hMaiG)'}"/>
    <circle cx="5.9" cy="-1.9" r="4.1" fill="${pink ? '#F295A5' : 'url(#hMaiG)'}"/>
    <circle cx="3.6" cy="5" r="4.1" fill="${pink ? '#E3788C' : 'url(#hMaiG)'}"/>
    <circle cx="-3.6" cy="5" r="4.1" fill="${pink ? '#F295A5' : 'url(#hMaiG)'}"/>
    <circle cx="-5.9" cy="-1.9" r="4.1" fill="${pink ? '#F9C0C9' : 'url(#hMaiG)'}"/>
    <circle cx="0" cy="0" r="2.5" fill="${pink ? '#FCE9B8' : '#9E1620'}"/>
    <circle cx="0" cy="0" r="0.9" fill="#FFFCE6"/>
  </g>`;

  return `<div class="hero-scene" aria-hidden="true">
    <!-- Harvest Full Moon + Dong Son Halo + Clouds + Imperial Year Ribbon -->
    <div class="papercut-layer hero-moon-layer" data-depth="0.55" style="position:absolute;top:18px;right:78px;width:232px;height:232px;display:flex;flex-direction:column;align-items:center;justify-content:center;">
      <span style="position:absolute;width:214px;height:214px;border-radius:9999px;background:radial-gradient(circle,rgba(255,248,214,0.72) 0%,rgba(242,190,82,0.28) 44%,transparent 74%);"></span>
      <svg class="dongson-spin-med" style="position:absolute;width:232px;height:232px;opacity:0.82;" viewBox="0 0 200 200" fill="none">
        <circle cx="100" cy="100" r="95" stroke="#FCE9B8" stroke-opacity="0.7" stroke-width="0.9" stroke-dasharray="3 5"/>
        <circle cx="100" cy="100" r="84" stroke="#FDE078" stroke-opacity="0.88" stroke-width="1.3"/>
        <circle cx="100" cy="100" r="73" stroke="#FCE9B8" stroke-opacity="0.55" stroke-width="0.8" stroke-dasharray="2 5"/>
        <path d="M100 5 L105 24 L100 31 L95 24 Z M100 195 L105 176 L100 169 L95 176 Z M5 100 L24 105 L31 100 L24 95 Z M195 100 L176 105 L169 100 L176 95 Z M33 33 L49 42 L46 49 L39 46 Z M167 33 L158 49 L151 46 L154 39 Z M33 167 L42 151 L49 154 L46 161 Z M167 167 L151 158 L154 151 L161 154 Z" fill="#FFF3C4"/>
      </svg>
      <span style="position:relative;width:116px;height:116px;border-radius:9999px;background:radial-gradient(circle at 38% 34%,#FFFFF4 0%,#FCE8B2 48%,rgba(232,190,103,0.34) 76%,transparent 100%);box-shadow:0 0 48px rgba(252,233,184,0.38);"></span>
      <svg style="position:absolute;bottom:56px;width:190px;height:38px;pointer-events:none;" viewBox="0 0 190 38" fill="none">
        <path d="M10 24 Q42 10 78 19 T144 16 T182 24" stroke="#FFF6D4" stroke-opacity="0.46" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M28 32 Q62 24 98 30 T166 26" stroke="#FDE078" stroke-opacity="0.32" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
      <span class="hero-year-ribbon"><span class="yr-dia"></span><span>Đinh Mùi · 2027</span><span class="yr-dia"></span></span>
    </div>

    <!-- 3-Tier Traditional Royal Lacquer Pagoda & Silk Water Reflections (shifted cleanly left of 3D Lion!) -->
    <svg class="papercut-layer hero-pagoda-layer card-media-zoom" data-depth="0.75" style="position:absolute;left:0;right:0;bottom:0;width:100%;height:172px;" viewBox="0 0 500 172" preserveAspectRatio="none">
      <defs>
        <radialGradient id="tetPagG" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#FFF0A8" stop-opacity="0.95"/><stop offset="55%" stop-color="#F5A623" stop-opacity="0.58"/><stop offset="100%" stop-color="#F5A623" stop-opacity="0"/></radialGradient>
        <linearGradient id="tetRoofG" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#9A1722"/><stop offset="100%" stop-color="#3E060B"/></linearGradient>
        <linearGradient id="tetHillG" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#38090E"/><stop offset="100%" stop-color="#180305"/></linearGradient>
      </defs>
      <!-- Back Misty Mountain Ridge -->
      <path d="M0 172 L0 124 Q86 80 186 112 T364 94 Q432 72 500 106 L500 172 Z" fill="#2A0508" stroke="#E8BE67" stroke-opacity="0.22" stroke-width="0.9"/>
      <!-- Royal 3-Tier Lacquer Pavilion (Centered at x=196 so 3D Lion at far right has its own stage!) -->
      <g transform="translate(88, 22)">
        <ellipse cx="108" cy="134" rx="102" ry="18" fill="url(#tetPagG)" opacity="0.34"/>
        <!-- Ground Pavilion Hall -->
        <rect x="44" y="92" width="128" height="46" fill="#2D0408" stroke="#FDE078" stroke-opacity="0.45" stroke-width="1"/>
        <!-- Warm Illuminated Lattice Windows & Central Arch Doorway -->
        <g><circle cx="70" cy="114" r="18" fill="url(#tetPagG)" opacity="0.48"/><rect x="59" y="102" width="22" height="24" rx="3" fill="#FFE590" fill-opacity="0.86" stroke="#FCE9B8" stroke-width="0.9"/><line x1="70" y1="102" x2="70" y2="126" stroke="#54080F" stroke-width="1.1"/><line x1="59" y1="114" x2="81" y2="114" stroke="#54080F" stroke-width="1.1"/></g>
        <g><circle cx="108" cy="114" r="24" fill="url(#tetPagG)" opacity="0.64"/><path d="M93 132 V110 Q108 96 123 110 V132 Z" fill="#FFEEA8" fill-opacity="0.92" stroke="#FFF8D2" stroke-width="1.1"/><line x1="108" y1="102" x2="108" y2="132" stroke="#54080F" stroke-width="1.2"/></g>
        <g><circle cx="146" cy="114" r="18" fill="url(#tetPagG)" opacity="0.48"/><rect x="135" y="102" width="22" height="24" rx="3" fill="#FFE590" fill-opacity="0.86" stroke="#FCE9B8" stroke-width="0.9"/><line x1="146" y1="102" x2="146" y2="126" stroke="#54080F" stroke-width="1.1"/><line x1="135" y1="114" x2="157" y2="114" stroke="#54080F" stroke-width="1.1"/></g>
        <!-- Lower Sweeping Curved Eaves -->
        <path d="M10 92 Q68 78 108 64 Q148 78 206 92 Q188 99 172 97 L44 97 Q28 99 10 92 Z" fill="url(#tetRoofG)" stroke="#FCE9B8" stroke-opacity="0.82" stroke-width="1.2"/>
        <!-- Middle Upper Story -->
        <rect x="74" y="64" width="68" height="16" fill="#3B060B" stroke="#E8BE67" stroke-opacity="0.38" stroke-width="0.8"/>
        <rect x="92" y="68" width="10" height="8" rx="1.2" fill="#FFE590" opacity="0.78"/><rect x="114" y="68" width="10" height="8" rx="1.2" fill="#FFE590" opacity="0.78"/>
        <!-- Upper Sweeping Curved Eaves -->
        <path d="M40 66 Q80 54 108 40 Q136 54 176 66 Q160 72 146 70 L70 70 Q56 72 40 66 Z" fill="url(#tetRoofG)" stroke="#FFF5C8" stroke-opacity="0.92" stroke-width="1.3"/>
        <!-- Golden Finial Spire -->
        <path d="M108 26 L112 41 L104 41 Z" fill="#FDE078"/><circle cx="108" cy="24" r="3" fill="#FFFCE6"/>
      </g>
      <!-- Foreground Silk Hills & Golden Water Reflections -->
      <path d="M0 152 Q112 132 238 150 T500 138 L500 172 L0 172 Z" fill="url(#tetHillG)" stroke="#FDE078" stroke-opacity="0.46" stroke-width="1"/>
      <path class="svg-draw-line" d="M0 144 Q126 118 258 138 T500 128" fill="none" stroke="#E8BE67" stroke-opacity="0.52" stroke-width="1.1"/>
      <path d="M142 158 Q196 154 252 158 M164 165 Q196 163 230 165" stroke="#FFE590" stroke-opacity="0.45" stroke-width="1.8" stroke-linecap="round"/>
    </svg>

    <!-- Lush Sweeping Golden Hoa Mai & Hoa Dao Spring Branch -->
    <div class="papercut-layer hero-branch-layer card-media-zoom" data-depth="1.1" style="position:absolute;top:-4px;right:0;">
      <svg width="310" height="176" viewBox="0 0 310 176" style="overflow:visible">
        <defs><radialGradient id="hMaiG" cx="34%" cy="28%" r="72%"><stop offset="0%" stop-color="#FFFCE6"/><stop offset="44%" stop-color="#FDE078"/><stop offset="100%" stop-color="#D18E1E"/></radialGradient></defs>
        <g class="branch-sway">
          <path d="M312 14 Q244 22 182 48 Q134 68 88 56 Q52 48 20 64" stroke="#8C531E" stroke-width="3.2" stroke-linecap="round" fill="none"/>
          <path d="M312 14 Q244 22 182 48 Q134 68 88 56 Q52 48 20 64" stroke="#FDE078" stroke-width="1.3" stroke-linecap="round" fill="none" opacity="0.88"/>
          <path d="M214 34 Q188 16 160 12" stroke="#B6772C" stroke-width="1.7" stroke-linecap="round" fill="none"/>
          ${b3d(182, 48, 1.05, false)}
          ${b3d(130, 59, 0.86, true)}
          ${b3d(160, 12, 0.78, false)}
          ${b3d(82, 56, 0.74, false)}
          ${b3d(42, 56, 0.64, true)}
          ${b3d(118, 32, 0.68, false)}
          ${b3d(244, 26, 0.94, false)}
        </g>
      </svg>
    </div>

    <!-- Primary Verlet-Physics 3D Ribbed Hoi An Silk Lantern (y=34..94 bodyH=60 exact) -->
    <div class="papercut-layer hero-lantern-main" data-depth="1.95" style="position:absolute;top:0;right:14px;">
      <svg width="112" height="162" viewBox="0 0 112 162" style="overflow:visible">
        <defs>
          <radialGradient id="tetLanC" cx="44%" cy="38%" r="60%"><stop offset="0%" stop-color="#FFFFF2"/><stop offset="28%" stop-color="#FFE174"/><stop offset="68%" stop-color="#DF282D"/><stop offset="100%" stop-color="#6B0710"/></radialGradient>
          <radialGradient id="tetLanH" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FFE692" stop-opacity="0.72"/><stop offset="100%" stop-color="#FFE692" stop-opacity="0"/></radialGradient>
          <linearGradient id="tetLanCap" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#8C540B"/><stop offset="50%" stop-color="#FFF6CC"/><stop offset="100%" stop-color="#7D4806"/></linearGradient>
        </defs>
        <g id="heroLanternSwingGroup" style="transform-origin:62px 0px;">
          <path id="heroVerletCord" d="M 62 0 L 62 34" fill="none" stroke="#FCE9B8" stroke-width="1.6" stroke-linecap="round"/>
          <g id="heroVerletLantern">
            <circle cx="62" cy="64" r="48" fill="url(#tetLanH)" class="lantern-glow"/>
            <rect x="48" y="34" width="28" height="5.5" rx="2" fill="url(#tetLanCap)" stroke="#FFF8D2" stroke-opacity="0.55" stroke-width="0.6"/>
            <ellipse cx="62" cy="64" rx="21.5" ry="26" fill="url(#tetLanC)" stroke="#FFF5CF" stroke-opacity="0.82" stroke-width="1.2"/>
            <path d="M52 40c-6 14-6 34 0 48M72 40c6 14 6 34 0 48M62 38v52" fill="none" stroke="#FFF6CC" stroke-opacity="0.48" stroke-width="1"/>
            <ellipse cx="53.5" cy="54" rx="5.5" ry="9" transform="rotate(-14 53.5 54)" fill="#FFFFFF" opacity="0.28"/>
            <rect x="50" y="88.5" width="24" height="5.5" rx="2" fill="url(#tetLanCap)" stroke="#FFF8D2" stroke-opacity="0.55" stroke-width="0.6"/>
            <circle cx="62" cy="95.5" r="3" fill="url(#tetLanCap)"/>
          </g>
          <path id="heroVerletTassel" d="M 62 94 L 62 126" fill="none" stroke="#E8333B" stroke-width="2.6" stroke-linecap="round"/>
        </g>
      </svg>
    </div>

    <!-- Secondary Swaying 3D Silk Lantern -->
    <div class="papercut-layer hero-lantern-sub" data-depth="1.45" style="position:absolute;top:0;right:218px;opacity:0.92;">
      <svg width="64" height="96" viewBox="0 0 64 96" style="overflow:visible">
        <g class="lantern-swing" style="transform-origin:32px 0px;">
          <circle cx="32" cy="40" r="28" fill="url(#tetLanH)" class="lantern-glow"/>
          <line x1="32" y1="0" x2="32" y2="23" stroke="#FCE9B8" stroke-width="1.3"/>
          <rect x="24" y="22" width="16" height="3.2" rx="1.2" fill="url(#tetLanCap)"/>
          <ellipse cx="32" cy="39" rx="12" ry="15" fill="url(#tetLanC)" stroke="#FFF5CF" stroke-opacity="0.78" stroke-width="1"/>
          <path d="M27 25c-3 8-3 20 0 28M37 25c3 8 3 20 0 28M32 24v30" fill="none" stroke="#FFF6CC" stroke-opacity="0.42" stroke-width="0.8"/>
          <rect x="25" y="53" width="14" height="3" rx="1.1" fill="url(#tetLanCap)"/>
          <line x1="32" y1="56" x2="32" y2="74" stroke="#E8333B" stroke-width="2" stroke-linecap="round"/>
          <circle cx="32" cy="58.5" r="1.9" fill="url(#tetLanCap)"/>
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
  const opts = [['7', '7 ngày qua'], ['thang', 'Tháng này'], ['30', '30 ngày qua'], ['90', '90 ngày qua'], ['tuy', 'Tùy chọn']].map(([value, label]) => ({ value, label }));
  const html = `<div class="flex-row">
    ${customDropdownHtml({ id: 'rg', value: range, options: opts, alignRight: true, ariaLabel: 'Khoảng ngày' })}
    ${range === 'tuy' ? `${dateWrapHtml(`<input type="date" id="f1" value="${from}">`, true)}${dateWrapHtml(`<input type="date" id="f2" value="${to}" max="${today()}">`, true)}` : `<span class="text-xs ink-muted tabular-nums">${dmyFull(from)} – ${dmyFull(to)}</span>`}
  </div>`;
  return {
    html, from, to,
    bind: () => {
      bindCustomDropdown(box, 'rg', v => { range = v; redraw(); });
      $('#f1', box)?.addEventListener('change', e => { rFrom = e.target.value; redraw(); });
      $('#f2', box)?.addEventListener('change', e => { rTo = e.target.value; redraw(); });
    },
  };
};

// ---------- Shared Booking Row Card (Streamlined 1-Tap Actions + Popover + Live Rails + Chop Stamp) ----------
let justStampedId = null, justUpdatedBkId = null;
let dashBkView = 'list', dashBkChip = 'cho', dashBkSearch = '', dashShowAll = false, dashChartTab = 'rev', dashVoiceTab = 'che', dashDays = 7;
let heroPeakOpen = false, heroFortune = null;

function bkTimingInfo(b) {
  if (b.date !== today() || !['moi', 'xacnhan'].includes(b.status)) return { state: '', diff: 0 };
  const bm = hmMin(b.time), nm = hmMin(nowHmVN());
  if (bm < 0 || nm < 0) return { state: '', diff: 0 };
  const diff = bm - nm;
  if (diff < 0) return { state: 'late', diff: Math.abs(diff) };
  if (diff <= 45) return { state: 'soon', diff };
  return { state: '', diff };
}
function bkTimingState(b) { return bkTimingInfo(b).state; }

function renderBkCard(b, showBranch = showBranchCol(), { timeline = false } = {}) {
  const meta = parseBookingMeta(b.note);
  const dim = b.status === 'huy' || b.status === 'khongden';
  const tInfo = bkTimingInfo(b), timing = tInfo.state;
  const isActive = ['moi', 'xacnhan'].includes(b.status);
  const isSettled = !isActive;
  const slapCls = justStampedId === b.id ? 'chop-slap' : '';
  const updCls = justUpdatedBkId === b.id ? 'card-spring-bounce just-saved-pulse' : '';
  const popBtnCls = justUpdatedBkId === b.id ? 'btn-pop-in' : '';
  const brToneCls = b.branch_id ? `is-br-${((Number(b.branch_id) - 1) % 3) + 1}` : '';
  const railCls = timing === 'late' ? 'rail-late'
    : timing === 'soon' ? 'rail-soon'
    : isActive ? 'rail-new'
    : b.status === 'daden' ? 'rail-arrived' : '';
  const pillStateCls = timing === 'late' ? 'is-late'
    : timing === 'soon' ? 'is-soon'
    : isActive ? 'is-new'
    : b.status === 'daden' ? 'is-arrived'
    : 'is-done';

  const rawDepDetail = meta.depositDetail && !/^[.\-–—•*+]+$/.test(meta.depositDetail) ? meta.depositDetail : '';
  const depItems = parseOrderLines(rawDepDetail);
  const isDishList = meta.depositType === 'Cọc món' || depItems.some(x => x.qty) || depItems.length >= 2;
  const showDepBlock = meta.hasDeposit && depItems.length > 0 && (
    depItems.length >= 2
    || rawDepDetail.length > 28
    || (meta.depositType === 'Cọc món' && depItems.length >= 1)
  );
  const amtTxt = meta.depositAmount > 0 ? fmtShortVnd(meta.depositAmount) : '';
  let depPillText = 'Cọc';
  if (meta.hasDeposit) {
    if (showDepBlock) {
      const head = meta.depositType || (isDishList ? 'Cọc món' : 'Cọc');
      depPillText = head === 'Cọc'
        ? (amtTxt ? `Cọc ${amtTxt}` : 'Cọc')
        : [head, amtTxt].filter(Boolean).join(' · ');
    } else {
      const shortClean = rawDepDetail.replace(/^(?:đặt\s+)?cọc\s*[:\-–·]?\s*/i, '').trim();
      if (meta.depositType) {
        depPillText = [meta.depositType, shortClean, amtTxt].filter(Boolean).join(' · ');
      } else if (shortClean) {
        depPillText = 'Cọc ' + [shortClean, amtTxt].filter(Boolean).join(' · ');
      } else if (amtTxt) {
        depPillText = 'Cọc ' + amtTxt;
      }
    }
  }
  const depPill = meta.hasDeposit ? `<span class="badge pill-deposit">${LIXI_ICON()}${esc(depPillText)}</span>` : '';

  const cleanDecorNote = String(meta.decorNote || '').replace(/^decor\s*[:\-–·]?\s*/i, '').trim();
  const decLines = cleanDecorNote ? cleanDecorNote.split('\n').map(l => l.trim()).filter(Boolean) : [];
  const showDecorBlock = meta.hasDecor && (decLines.length >= 2 || cleanDecorNote.length > 32);
  const decPill = (meta.hasDecor && !showDecorBlock) ? `<span class="badge pill-decor">${MAI_ICON()}${cleanDecorNote ? 'Decor · ' + esc(cleanDecorNote) : 'Decor'}</span>` : '';

  const detailBlocks = [];
  if (showDepBlock) {
    const depKey = `${b.id}:dep`;
    const depOpen = expandedBkBlocks.has(depKey);
    const unit = isDishList ? 'món' : 'mục';
    detailBlocks.push(`<div class="bk-detail-box is-deposit is-collapsible ${depOpen ? 'is-expanded' : ''}">
      <button type="button" class="bk-detail-head bk-detail-toggle" data-bk-expand="${depKey}" data-more-label="Xem" aria-expanded="${depOpen}">
        <span class="bk-detail-title">${LIXI_ICON()}<span>${isDishList ? 'Món đặt trước' : 'Chi tiết cọc'}</span></span>
        <span class="bk-detail-right">
          <span class="bk-detail-count tabular-nums">${depItems.length} ${unit}</span>
          <span class="bk-detail-act"><span class="bk-detail-act-lbl">${depOpen ? 'Thu gọn' : 'Xem'}</span>${CHEV_D()}</span>
        </span>
      </button>
      <div class="bk-detail-body">
        <ul class="bk-order-list">${depItems.map(it => `<li class="bk-order-item"><span class="bk-order-dot" aria-hidden="true"></span><span class="bk-order-name">${esc(it.name)}</span>${it.qty ? `<span class="bk-order-qty tabular-nums">${esc(it.qty)}</span>` : ''}</li>`).join('')}</ul>
        ${depItems.length >= 5 ? `<button type="button" class="bk-detail-more" data-bk-expand="${depKey}" data-more-label="Xem" aria-expanded="${depOpen}"><span class="bk-detail-act-lbl">Thu gọn</span>${CHEV_D()}</button>` : ''}
      </div>
    </div>`);
  }
  if (showDecorBlock) {
    const decKey = `${b.id}:dec`;
    const decOpen = expandedBkBlocks.has(decKey);
    detailBlocks.push(`<div class="bk-detail-box is-decor is-collapsible ${decOpen ? 'is-expanded' : ''}">
      <button type="button" class="bk-detail-head bk-detail-toggle" data-bk-expand="${decKey}" data-more-label="Xem" aria-expanded="${decOpen}">
        <span class="bk-detail-title">${MAI_ICON()}<span>Chi tiết decor</span></span>
        <span class="bk-detail-right">
          ${decLines.length >= 2 ? `<span class="bk-detail-count is-decor tabular-nums">${decLines.length} dòng</span>` : ''}
          <span class="bk-detail-act"><span class="bk-detail-act-lbl">${decOpen ? 'Thu gọn' : 'Xem'}</span>${CHEV_D()}</span>
        </span>
      </button>
      <div class="bk-detail-body">
        <div class="bk-detail-text">${esc(cleanDecorNote)}</div>
        ${decLines.length >= 5 ? `<button type="button" class="bk-detail-more" data-bk-expand="${decKey}" data-more-label="Xem" aria-expanded="${decOpen}"><span class="bk-detail-act-lbl">Thu gọn</span>${CHEV_D()}</button>` : ''}
      </div>
    </div>`);
  }
  if (meta.note) {
    const noteKey = `${b.id}:note`;
    const noteOpen = expandedBkBlocks.has(noteKey);
    const noteLines = meta.note.split('\n');
    const noteOverflow = noteLines.length > BK_DETAIL_PREVIEW || meta.note.length > 220;
    const moreLbl = noteLines.length > BK_DETAIL_PREVIEW ? `Xem thêm ${noteLines.length - BK_DETAIL_PREVIEW} dòng` : 'Xem thêm';
    detailBlocks.push(`<div class="bk-detail-box is-note ${noteOpen ? 'is-expanded' : ''}">
      <div class="bk-note-row">${ic('clipboard')}<div class="bk-detail-text ${noteOverflow ? 'is-clamped' : ''}">${esc(meta.note)}</div></div>
      ${noteOverflow ? `<button type="button" class="bk-detail-more" data-bk-expand="${noteKey}" data-more-label="${esc(moreLbl)}" aria-expanded="${noteOpen}"><span class="bk-detail-act-lbl">${noteOpen ? 'Thu gọn' : esc(moreLbl)}</span>${CHEV_D()}</button>` : ''}
    </div>`);
  }
  const detailStackHtml = detailBlocks.length ? `<div class="bk-detail-stack">${detailBlocks.join('')}</div>` : '';

  const flipAttr = timeline ? '' : `data-flip-id="bk-${b.id}"`;
  const statusPillHtml = b.status === 'daden'
    ? `<span class="chop-stamp ${slapCls}">ĐÃ ĐÓN</span>`
    : (isActive && timing === 'late')
      ? `<span class="badge bad bk-st-live"><span class="bk-st-dot is-bad" aria-hidden="true"></span>Quá giờ${tInfo.diff > 0 && tInfo.diff <= 180 ? ` · Trễ ${tInfo.diff}p` : ''}</span>`
      : (isActive && timing === 'soon')
        ? `<span class="badge warn bk-st-live"><span class="bk-st-dot is-warn" aria-hidden="true"></span>Sắp đến${tInfo.diff > 0 ? ` · ${tInfo.diff}p` : ' · Đúng giờ'}</span>`
        : `<span class="badge ${ST_CLS[b.status]}">${ST[b.status]}</span>`;
  const metaParts = [
    showBranch && b.branch ? `<span class="bk-branch-tag ${brToneCls}"><span class="bk-branch-dot" aria-hidden="true"></span>${esc(b.branch)}</span>` : '',
    b.phone ? `<a href="tel:${esc(b.phone)}" class="bk-phone-tag tabular-nums">${ic('call')}<span>${esc(b.phone)}</span></a>` : '',
    decPill,
    depPill,
  ].filter(Boolean);

  const isVip = meta.hasDeposit || meta.hasDecor || b.guests >= 10;
  const cardInner = `<div class="bk-card row-scroll-item ${timeline ? 'is-timeline-card card-interactive spotlight-card' : ''} ${railCls} ${isVip && isActive ? 'is-vip-card' : ''} ${dim ? 'is-dim' : isSettled && timeline ? 'is-settled' : ''} ${timeline ? (justUpdatedBkId === b.id ? 'just-saved-pulse' : '') : updCls}" data-bk-id="${b.id}" ${flipAttr}>
    <div class="bk-card-top ${metaParts.length ? 'has-meta' : ''}">
      <div class="bk-time-pill ${pillStateCls} ${timeline ? 'hide-sm-up' : ''}">
        <span class="ln-cap ln-cap-top" aria-hidden="true"></span>
        <div class="ln-body">
          <span class="ln-ribs" aria-hidden="true"></span>
          <div class="tm">${esc(b.time)}</div>
          <span class="ln-sep" aria-hidden="true"></span>
          <div class="gs">${b.guests} khách</div>
        </div>
        <span class="ln-cap ln-cap-bot" aria-hidden="true"></span>
        <span class="ln-tassel" aria-hidden="true"></span>
      </div>
      <div class="bk-name-row">
        <span class="bk-name">${esc(b.name)}</span>
        ${statusPillHtml}
      </div>
      ${metaParts.length ? `<div class="bk-meta-row">${metaParts.join('')}</div>` : ''}
      <div class="bk-actions">
        ${isActive ? `<button class="sm btn-jade ${popBtnCls}" data-s="${b.id}:daden">${ic('check')}Đã đến</button>` : `<button class="sm btn-secondary ${popBtnCls}" data-s="${b.id}:moi">Mở lại</button>`}
        ${(canBkCrud() || isActive) ? `<div class="bk-menu-anchor">
          <button type="button" class="sm btn-secondary bk-menu-btn" data-menu-btn="${b.id}" aria-label="Thao tác khác" aria-expanded="false">${MORE_ICON()}</button>
          <div class="bk-menu-popover" role="menu">
            ${canBkCrud() ? `<button type="button" role="menuitem" style="--mi:0" data-e="${b.id}"><span class="ico-gold">${ic('pencil')}</span><span>Sửa booking</span></button>` : ''}
            ${isActive ? `<button type="button" role="menuitem" style="--mi:${canBkCrud() ? 1 : 0}" data-s="${b.id}:khongden"><span class="ico-amber">${ic('userx')}</span><span>Chưa đến</span></button>
              <button type="button" role="menuitem" style="--mi:${canBkCrud() ? 2 : 1}" class="is-danger" data-s="${b.id}:huy"><span class="ico-coral">${ic('trash')}</span><span>Hủy booking</span></button>` : ''}
          </div>
        </div>` : ''}
      </div>
    </div>
    ${detailStackHtml}
  </div>`;

  if (!timeline) return cardInner;
  return `<div class="bk-timeline-row ${justUpdatedBkId === b.id ? 'card-spring-bounce' : ''}" data-flip-id="bk-${b.id}">
    <div class="lantern-time-node ${pillStateCls}" title="${esc(b.time)} · ${b.guests} khách" aria-label="${esc(b.time)}, ${b.guests} khách">
      <span class="ln-cap ln-cap-top" aria-hidden="true"></span>
      <div class="ln-body">
        <span class="ln-ribs" aria-hidden="true"></span>
        <span class="tm">${esc(b.time)}</span>
        <span class="ln-sep" aria-hidden="true"></span>
        <span class="gs">${b.guests} khách</span>
      </div>
      <span class="ln-cap ln-cap-bot" aria-hidden="true"></span>
      <span class="ln-tassel" aria-hidden="true"></span>
      <span class="ln-pin" aria-hidden="true"></span>
    </div>
    ${cardInner}
  </div>`;
}

function renderBkHCard(b) {
  const meta = parseBookingMeta(b.note);
  const timing = bkTimingState(b);
  const isActive = ['moi', 'xacnhan'].includes(b.status);
  const accentCls = timing === 'late' ? 'accent-late' : timing === 'soon' ? 'accent-soon' : b.status === 'daden' ? 'accent-done' : 'accent-norm';
  const dim = b.status === 'huy' || b.status === 'khongden';
  const slapCls = justStampedId === b.id ? 'chop-slap' : '';
  const updCls = justUpdatedBkId === b.id ? 'card-spring-bounce just-saved-pulse' : '';
  const popBtnCls = justUpdatedBkId === b.id ? 'btn-pop-in' : '';
  const depItems = parseOrderLines(meta.depositDetail);
  const depHParts = [meta.depositAmount > 0 ? 'Cọc ' + fmtShortVnd(meta.depositAmount) : (meta.depositType || 'Cọc'), depItems.length >= 2 ? `${depItems.length} món` : ''].filter(Boolean);
  const depPill = meta.hasDeposit ? `<span class="badge pill-deposit">${LIXI_ICON()}${esc(depHParts.join(' · '))}</span>` : '';
  return `<article class="hscroll-card card-interactive card-media-frame ${accentCls} ${updCls}" data-bk-id="${b.id}" data-flip-id="bk-${b.id}" style="${dim ? 'opacity:0.58' : ''}">
    <span class="abs-deco card-media-zoom" aria-hidden="true" style="top:-22px;right:-22px;width:88px;height:88px;border-radius:9999px;background:radial-gradient(circle,rgba(232,190,103,0.18),transparent 70%)"></span>
    <div class="flex-between">
      <div style="display:flex;align-items:baseline;gap:5px"><span class="font-editorial text-gold fw-bold tabular-nums" style="font-size:20px;line-height:1">${esc(b.time)}</span><span class="text-xs ink-muted tabular-nums">· ${b.guests} khách</span></div>
      ${b.status === 'daden' ? `<span class="chop-stamp ${slapCls}">ĐÃ ĐÓN</span>` : `<span class="badge ${ST_CLS[b.status]}">${ST[b.status]}</span>`}
    </div>
    <div>
      <div class="bk-name" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(b.name)}</div>
      ${showBranchCol() && b.branch ? `<div class="text-xs ink-dim tabular-nums" style="margin-top:3px">${esc(b.branch)}</div>` : ''}
    </div>
    <div class="flex-row" style="min-height:24px">
      ${meta.hasDecor ? `<span class="badge pill-decor">${MAI_ICON()}Decor</span>` : ''}
      ${depPill}
      ${timing === 'late' ? '<span class="text-xs text-coral fw-bold">Quá giờ</span>' : timing === 'soon' ? '<span class="text-xs text-gold fw-bold">Sắp đến</span>' : ''}
    </div>
    <div class="flex-row" style="margin-top:auto;padding-top:10px;border-top:1px solid var(--line)">
      ${isActive ? `<button class="sm btn-jade ${popBtnCls}" style="flex:1" data-s="${b.id}:daden">${ic('check')}Đã đến</button>` : `<button class="sm btn-secondary ${popBtnCls}" style="flex:1" data-s="${b.id}:moi">Mở lại</button>`}
      ${canBkCrud() ? `<button class="sm btn-secondary" data-e="${b.id}">Sửa</button>` : ''}
    </div>
  </article>`;
}

const bindBk = (el, all, redraw, optimisticRepaint = null) => {
  $$('[data-s]', el).forEach(x => x.onclick = safe(async e => {
    e.stopPropagation();
    closeAllPopovers();
    const [idStr, status] = x.dataset.s.split(':'), id = Number(idStr);
    const btnRect = x.getBoundingClientRect();
    const item = all.find(b => b.id === id), prev = item?.status;
    const who = item ? `${item.name} (${item.time})` : 'booking này';
    if (status === 'huy' && !await tetConfirm({ title: 'Xác nhận hủy booking', message: `Bạn có chắc muốn hủy booking của ${who}?`, confirmLabel: 'Hủy booking', danger: true })) return;
    if (status === 'khongden' && !await tetConfirm({ title: 'Đánh dấu chưa đến', message: `Đánh dấu khách ${who} chưa đến?`, confirmLabel: 'Chưa đến', danger: true })) return;
    justUpdatedBkId = id;
    if (status === 'daden') {
      justStampedId = id;
      SoundFX.stamp();
      FW.burst(btnRect.left + btnRect.width / 2, btnRect.top + btnRect.height / 2, 1.12);
      triggerCinemaBurst('mai', btnRect.left + btnRect.width / 2, btnRect.top + btnRect.height / 2);
      celebrateCinemaLion();
      setTimeout(() => FW.burst(btnRect.left + btnRect.width / 2 + 28, btnRect.top - 16, 0.78), 140);
    } else if (status === 'xacnhan') {
      SoundFX.spark();
      FW.burst(btnRect.left + btnRect.width / 2, btnRect.top + btnRect.height / 2, 0.88);
    } else if (status === 'moi') {
      SoundFX.spark();
      FW.burst(btnRect.left + btnRect.width / 2, btnRect.top + btnRect.height / 2, 0.56);
    }
    const flipSel = el.querySelector('.bk-timeline-row') ? '.bk-timeline-row' : '.bk-card, .hscroll-card';
    if (item && optimisticRepaint) {
      item.status = status;
      withFlip(flipSel, () => optimisticRepaint(all), el);
    }
    justStampedId = null;
    justUpdatedBkId = null;
    try {
      await post(`/api/bookings/${id}/status`, { status });
      const pendingToday = all.filter(b => b.date === today() && ['moi', 'xacnhan'].includes(b.status)).length;
      const undoOpts = prev && prev !== status ? {
        onUndo: safe(async () => {
          if (item && optimisticRepaint) {
            item.status = prev;
            justUpdatedBkId = id;
            withFlip(flipSel, () => optimisticRepaint(all), el);
            justUpdatedBkId = null;
          }
          await post(`/api/bookings/${id}/status`, { status: prev });
          toast(`Đã hoàn tác ${item ? item.name : 'booking'} → ${ST[prev] || prev}`);
          if (!optimisticRepaint) redraw();
        }),
      } : null;
      if (status === 'daden' && item?.date === today() && pendingToday === 0) {
        FW.rocket(window.innerWidth * 0.36, window.innerHeight * 0.22);
        setTimeout(() => FW.rocket(window.innerWidth * 0.64, window.innerHeight * 0.25), 160);
        toast('Toàn bộ booking hôm nay đã hoàn tất!', false, undoOpts);
      } else {
        toast(`${item ? item.name + ' → ' : ''}${ST[status] || status}`, false, undoOpts);
      }
      if (!optimisticRepaint) redraw();
    } catch (err) {
      if (item && optimisticRepaint) { item.status = prev; optimisticRepaint(all); }
      throw err;
    }
  }));
  $$('[data-e]', el).forEach(x => x.onclick = e => {
    e.stopPropagation();
    closeAllPopovers();
    form(all.find(b => b.id === Number(x.dataset.e)), redraw);
  });
  $$('[data-bk-expand]', el).forEach(btn => btn.onclick = e => {
    e.stopPropagation();
    const key = btn.dataset.bkExpand;
    const box = btn.closest('.bk-detail-box');
    if (!box) return;
    const next = !box.classList.contains('is-expanded');
    box.classList.toggle('is-expanded', next);
    box.querySelectorAll('[data-bk-expand]').forEach(t => {
      t.setAttribute('aria-expanded', String(next));
      const lbl = t.querySelector('.bk-detail-act-lbl');
      if (lbl) lbl.textContent = next ? 'Thu gọn' : (t.dataset.moreLabel || 'Xem');
    });
    if (next) expandedBkBlocks.add(key); else expandedBkBlocks.delete(key);
  });
  // Staggered '...' popover menu toggle
  $$('[data-menu-btn]', el).forEach(btn => btn.onclick = e => {
    e.stopPropagation();
    const pop = btn.closest('.bk-menu-anchor')?.querySelector('.bk-menu-popover');
    if (!pop) return;
    const wasOpen = pop.classList.contains('is-open');
    closeAllPopovers();
    if (!wasOpen) {
      pop.classList.toggle('is-up', shouldFlipUp(btn, pop));
      pop.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      btn.closest('.bk-card')?.classList.add('z-front');
      btn.closest('.bk-timeline-row')?.classList.add('has-open-menu');
    }
  });
};

// ================= TỔNG QUAN (3-CHAPTER PARITY + NO SWR DOUBLE-RENDER WIPE) =================
async function tongQuan(el, mySeq = routeSeq, signal) {
  let draw, lastD = null, lastBk = null, lastSig = '', firstPaint = true;

  const filterTodayBk = list => list.filter(bk => {
    const m = parseBookingMeta(bk.note);
    if (dashBkChip === 'daden') {
      if (bk.status !== 'daden') return false;
    } else {
      if (!['moi', 'xacnhan'].includes(bk.status)) return false;
      if (dashBkChip === 'decor' && !m.hasDecor) return false;
      if (dashBkChip === 'deposit' && !m.hasDeposit) return false;
    }
    if (dashBkSearch.trim()) {
      const q = dashBkSearch.trim().toLowerCase();
      if (!bk.name.toLowerCase().includes(q) && !(bk.phone || '').includes(q) && !m.note.toLowerCase().includes(q) && !m.decorNote.toLowerCase().includes(q) && !m.depositItem.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const buildDashBkStage = todayBk => {
    const filteredBk = filterTodayBk(todayBk);
    if (dashBkView === 'cards') {
      if (!filteredBk.length) return moonGateEmptyHtml(dashBkChip === 'cho' && !dashBkSearch.trim() ? 'Đã đón xong hôm nay' : 'Không có thẻ khớp bộ lọc', dashBkChip === 'cho' && !dashBkSearch.trim() ? 'Hiện không còn lượt đặt nào đang chờ đón.' : 'Thử chuyển tab hoặc đặt lại bộ lọc.');
      return `<div class="hscroll-head"><span class="tabular-nums">${filteredBk.length} lượt</span><div class="flex-row" style="gap:6px"><button type="button" data-hscroll-dir="-1" class="btn-secondary hscroll-nav-btn" aria-label="Cuộn trái">${CHEV_L()}</button><button type="button" data-hscroll-dir="1" class="btn-secondary hscroll-nav-btn" aria-label="Cuộn phải">${CHEV_R()}</button></div></div>
        <div id="hScrollTrack" class="hscroll-track">${filteredBk.map(renderBkHCard).join('')}</div>
        <div class="hscroll-progress-wrap"><div id="hScrollProgress"></div></div>`;
    }
    const visibleBk = dashShowAll ? filteredBk : filteredBk.slice(0, 4);
    const hasFilter = dashBkChip !== 'cho' || dashBkSearch.trim() !== '';
    const chipLabel = { decor: 'Có decor', deposit: 'Có cọc', daden: 'Đã đón' };
    const filterBar = hasFilter ? `<div class="active-filter-bar" style="border-radius:0;border-left:0;border-right:0;border-top:0;margin:0"><div class="flex-row"><span class="ink-muted">Đang lọc:</span>${dashBkChip !== 'cho' ? `<span class="badge pill-decor">${chipLabel[dashBkChip] || ''}</span>` : ''}${dashBkSearch.trim() ? `<span class="badge pill-decor">"${esc(dashBkSearch.trim())}"</span>` : ''}<span class="ink-muted tabular-nums">· ${filteredBk.length} kết quả</span></div><button type="button" id="resetDashBkFilt" class="btn-link-gold">${ic('x')} Đặt lại</button></div>` : '';
    const emptyTitle = dashBkChip === 'cho' && !dashBkSearch.trim() && todayBk.some(x => x.status === 'daden')
      ? 'Đã đón xong hôm nay'
      : 'Bếp than đã sẵn sàng';
    const emptySub = dashBkChip === 'cho' && !dashBkSearch.trim() && todayBk.some(x => x.status === 'daden')
      ? 'Tất cả lượt đặt hôm nay đã đón xong — chọn "Đã đón" nếu muốn xem lại.'
      : 'Hôm nay chưa có booking khớp bộ lọc.';
    return `${filterBar}<div class="bk-list">${visibleBk.length ? visibleBk.map(x => renderBkCard(x)).join('') : moonGateEmptyHtml(emptyTitle, emptySub)}</div>
      ${filteredBk.length > 4 ? `<div class="dash-bk-more"><button type="button" id="toggleDashAllBk" class="sm btn-secondary dash-bk-more-btn">${MAI_ICON()}<span>${dashShowAll ? 'Thu gọn danh sách' : `Xem thêm ${filteredBk.length - 4} booking`}</span>${CHEV_D()}</button></div>` : ''}`;
  };

  const buildDashChartStage = d => dashChartTab === 'rev'
    ? barChart3D(d.stats.series.map(x => ({ label: dmy(x.date), v: x.revenue })), { fmt: tr, fullFmt: vnd })
    : barChart3D(d.booking.upcoming.map(x => ({ label: dow(x.date) + ' ' + dmy(x.date), v: x.count })), { fmt: String, fullFmt: v => v + ' lượt' });

  const buildVoiceStage = d => {
    const f = d.feedback, sv = d.survey, showBr = showBranchCol();
    if (dashVoiceTab === 'che') {
      return f.recent_che.length
        ? f.recent_che.map(r => `<div class="quote is-bad"><div class="sub"><span>${dmy(r.date)}${showBr && r.branch ? ' · ' + esc(r.branch) : ''}${r.author ? ' · ' + esc(r.author) : ''} · ${esc(r.category)}</span>${r.solution ? '<span class="badge ok">Đã xử lý</span>' : '<span class="badge bad">Chưa xử lý</span>'}</div>${esc(r.content)}</div>`).join('')
        : moonGateEmptyHtml('Ca trực trọn vẹn', 'Không có lời chê nào.');
    }
    if (dashVoiceTab === 'low') {
      return sv.low.length
        ? sv.low.map(r => `<div class="quote is-bad"><div class="sub"><span>${esc(r.ts)}${showBr && r.branch ? ' · ' + esc(r.branch) : ''}</span>${scoreChip(r.overall)}</div>${esc(r.comment || '—')}</div>`).join('')
        : moonGateEmptyHtml('Không có phiếu ≤ 3★', 'Khách khảo sát đều đánh giá hài lòng.');
    }
    return sv.comments.length
      ? sv.comments.map(r => `<div class="quote"><div class="sub"><span>${esc(r.ts)}${showBr && r.branch ? ' · ' + esc(r.branch) : ''}</span>${scoreChip(r.overall)}</div>${esc(r.comment)}</div>`).join('')
      : moonGateEmptyHtml('Chưa có góp ý mới', 'Các góp ý từ Google Sheet sẽ hiển thị tại đây.');
  };

  const wireDashBkStage = stage => {
    bindBk(stage, lastBk, () => draw(true), () => {
      const seal = $('#dashBkSeal', el);
      if (seal && Array.isArray(lastBk)) seal.textContent = String(lastBk.filter(x => x.status === 'moi' || x.status === 'xacnhan').length);
      stage.innerHTML = buildDashBkStage(lastBk);
      wireDashBkStage(stage);
      bindHorizontalScroll3D(stage);
    });
    $('#resetDashBkFilt', stage)?.addEventListener('click', () => {
      dashBkChip = 'cho'; dashBkSearch = '';
      const inp = $('#dashBkSearch', el); if (inp) inp.value = '';
      $$('[data-chip]', el).forEach(b => { const on = b.dataset.chip === 'cho'; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
      syncAllSlidingPills(el);
      stage.innerHTML = buildDashBkStage(lastBk);
      wireDashBkStage(stage);
    });
    $('#toggleDashAllBk', stage)?.addEventListener('click', () => withFlip('.bk-card', () => {
      dashShowAll = !dashShowAll;
      stage.innerHTML = buildDashBkStage(lastBk);
      wireDashBkStage(stage);
    }, stage));
    bindHorizontalScroll3D(stage);
  };

  const render = (d, todayBk, force = false) => {
    if (!d || !todayBk) return;
    applyShiftEmber();
    // Ignore volatile fetched_at timestamps so SWR cache+fresh with identical data never wipe GSAP animations!
    const sig = JSON.stringify([d, todayBk], (k, v) => (k === 'fetched_at' || k === 'ts_fetch' ? undefined : v));
    if (!force && sig === lastSig) return;
    lastSig = sig;

    const s = d.stats, sv = d.survey, b = d.booking, f = d.feedback, cur = s.cur, prev = s.prev;
    const activeToday = todayBk.filter(x => x.status !== 'huy');
    const soonCount = activeToday.filter(x => x.status === 'moi' || x.status === 'xacnhan').length;
    const brGroups = groups(sv.cur.criteria);
    const decorToday = activeToday.filter(x => parseBookingMeta(x.note).hasDecor).length;
    const depToday = activeToday.filter(x => parseBookingMeta(x.note).hasDeposit).length;

    const kpiMed = (name, cls = '', opts = {}) => `<div class="kpi-medallion tilt-pop card-media-zoom ${cls}">${opts.ring ? '<span class="gong-ring"></span>' : ''}<span class="${opts.bell ? 'bell-nudge' : opts.star ? 'kpi-star-svg' : ''}" style="display:inline-flex">${ic(name)}</span></div>`;

    el.innerHTML = `<div class="stack-4">
      <!-- CHƯƠNG 01 · KHAI CA -->
      <div id="chapter1" class="chapter-block" data-chapter="1">
        <div class="page-head-tet">
          <div>
            <h1 class="page-h1" aria-label="Tổng quan">${revealChars('Tổng quan')}</h1>
            <div class="hero-sub-line">${revealLine(`<span class="hero-sub-dot"></span><span>${dow(today())}, ${dmyFull(today())} · <strong class="text-gold tabular-nums">${soonCount} bàn sắp đến</strong></span>`)}</div>
          </div>
          <div class="pill-track" data-pill-group="dashDays" role="group" aria-label="Khoảng thời gian">
            ${[7, 30, 90].map(n => `<button type="button" data-n="${n}" data-pill-active="${n === dashDays}" class="pill-btn ${n === dashDays ? 'on' : ''}">${n}N</button>`).join('')}
          </div>
        </div>
        ${notice(d.errors)}

        <!-- PANORAMIC 3D ROYAL LACQUER HERO -->
        <section id="heroPlaque3D" class="lacquer-hero-3d gold-beam-border spotlight-card stagger-item">
          <div id="heroGongMeter" aria-hidden="true"></div>
          <span class="gold-beam-track" aria-hidden="true"></span>
          <svg class="hero-flap-svg" viewBox="0 0 920 62" preserveAspectRatio="none"><path d="M0 0 L920 0 L920 14 Q460 56 0 14 Z" fill="#A81822" opacity="0.54"/><path id="heroFlapSeam" class="svg-draw-line" d="M0 14 Q460 56 920 14" fill="none" stroke="#FDE078" stroke-width="1.6" stroke-opacity="0.82"/><path d="M0 10 Q460 51 920 10" fill="none" stroke="#FFF4C8" stroke-width="0.8" stroke-dasharray="5 4" stroke-opacity="0.45"/></svg>
          <button id="heroGongBtn" type="button" class="gong-hit-wrap" aria-label="Gõ Kẻng"><span class="gong-seal-inner"><img src="/favicon.svg" alt="" class="gong-logo-img"></span></button>
          <div class="lien-doc"><span class="lien-word">Xuân</span><span class="lien-dia" aria-hidden="true"></span><span class="lien-word">Vượng</span></div>
          ${heroPureSvgScene()}
          <div id="heroLion3D" class="hero-lion-slot"></div>
          <span class="ember-dot abs-deco" style="width:6px;height:6px;left:16%;bottom:8%;--dx:16px;animation-duration:4.8s;animation-delay:0.2s;"></span>
          <span class="ember-dot abs-deco" style="width:8px;height:8px;left:36%;bottom:4%;--dx:-16px;animation-duration:6s;animation-delay:1.4s;"></span>
          <span class="ember-dot abs-deco" style="width:6px;height:6px;left:58%;bottom:10%;--dx:20px;animation-duration:5.2s;animation-delay:2.6s;"></span>
          <span class="ember-dot abs-deco" style="width:6px;height:6px;left:74%;bottom:6%;--dx:-12px;animation-duration:4.4s;animation-delay:0.9s;"></span>
          <span class="ember-dot abs-deco" style="width:4px;height:4px;left:86%;bottom:12%;--dx:14px;animation-duration:5.5s;animation-delay:1.8s;"></span>

          <div class="hero-left">
            <div class="hero-kicker">${revealLine(`<span class="hero-kicker-in">${MAI_ICON()}<span>Doanh thu ${d.days} ngày · ${esc(activeBranchName())}</span></span>`)}</div>
            <div style="margin-top:6px">${revealLine(`<span data-count="${cur.revenue || 0}" data-kind="vnd" class="hero-kpi-gold-shimmer">${vnd(cur.revenue)}</span>`)}</div>
            <div class="hero-avg-line">${revealLine(`Bình quân <strong class="text-gold tabular-nums">${cur.per_guest_rev ? vnd(cur.per_guest_rev) : '—'}</strong> / khách ${delta(cur.revenue, prev.revenue)}`)}</div>
            <div class="flex-row" style="margin-top:13px;gap:10px">
              <button type="button" id="heroCueBtn" class="hero-cue-btn" style="margin-top:0">${SPARK_ICON()}<span id="heroGongCueText">${heroFortune ? `Đã khai tiệc · ${esc(heroFortune.title)}` : 'Gõ Kẻng · Giờ vàng'}</span></button>
              <button type="button" id="heroMorphBtn" class="hero-morph-btn" data-cursor-hint="BIẾN" title="Đổi hình thái biểu tượng Tết">
                <svg class="hero-morph-svg" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="mCrestG" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FFF5CF"/><stop offset="55%" stop-color="#E8BE67"/><stop offset="100%" stop-color="#C6242E"/></linearGradient></defs><path id="heroMorphPath" fill="url(#mCrestG)" stroke="#FCE9B8" stroke-width="2.5"/></svg>
                <span id="heroMorphLabel">Hoa Mai</span>
              </button>
            </div>

            <div class="accordion-body ${heroPeakOpen ? 'is-open' : ''}" id="heroPeakRibbon" style="margin-top:12px;">
              <div class="accordion-inner">
                <div style="padding:10px 14px;border-radius:12px;background:rgba(0,0,0,0.42);border:1px solid rgba(252,233,184,0.3);display:flex;flex-wrap:wrap;gap:14px;font-size:12px;color:var(--gold-hi);">
                  <strong class="tabular-nums">Cao điểm 18:00–19:30</strong>
                  <span class="tabular-nums">${b.today.guests} khách hôm nay</span>
                  <span class="tabular-nums">${decorToday} bàn decor</span>
                  <span class="tabular-nums">${depToday} bàn đã cọc</span>
                  <span class="tabular-nums">${soonCount} chờ đón</span>
                </div>
                <div id="heroFortuneBox" class="accordion-body ${heroFortune ? 'is-open' : ''}" style="margin-top:8px;">
                  <div class="accordion-inner">
                    <div style="padding:12px 14px;border-radius:12px;background:linear-gradient(90deg,rgba(91,10,18,0.92),rgba(58,8,12,0.92));border:1px solid rgba(232,190,103,0.52);display:flex;justify-content:space-between;gap:10px;align-items:flex-start;font-size:12px;">
                      <div><div class="text-gold fw-bold" style="display:flex;align-items:center;gap:6px">${MAI_ICON()}<span id="heroFortuneTitle">${heroFortune ? esc(heroFortune.title) : ''}</span></div><div id="heroFortuneText" style="margin-top:3px;color:rgba(250,242,230,0.92)">${heroFortune ? esc(heroFortune.text) : ''}</div></div>
                      <button type="button" id="closeFortuneBtn" class="sm btn-secondary">Đóng</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="hero-caps">
              <a href="#/thong-ke" data-magnetic class="hero-cap" style="text-decoration:none"><span class="mag-inner" style="flex-direction:column;align-items:flex-start;gap:4px;width:100%"><span class="hero-cap-head">${ic('users')}<span>Số khách</span></span><span data-count="${cur.guests || 0}" data-kind="num" class="val">${num(cur.guests)}</span></span></a>
              <a href="#/thong-ke" data-magnetic class="hero-cap" style="text-decoration:none"><span class="mag-inner" style="flex-direction:column;align-items:flex-start;gap:4px;width:100%"><span class="hero-cap-head">${ic('table')}<span>Lượt bàn</span></span><span data-count="${cur.tables || 0}" data-kind="num" class="val">${num(cur.tables)}</span></span></a>
              <a href="#/thong-ke" data-magnetic class="hero-cap" style="text-decoration:none"><span class="mag-inner" style="flex-direction:column;align-items:flex-start;gap:4px;width:100%"><span class="hero-cap-head">${MAI_ICON()}<span>Khách / bàn</span></span><span class="val">${cur.tables ? f1(cur.guests / cur.tables) : '—'}</span></span></a>
            </div>
          </div>
        </section>

        <!-- 4-COLUMN ROYAL LACQUER KPI PODIUM -->
        <div class="kpi-podium">
          <a href="#/booking" data-tilt-3d class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card kpi-tone-crimson" style="text-decoration:none">
            <span class="kpi-cap-line" aria-hidden="true"></span>
            <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.13" viewBox="0 0 100 100" fill="none" stroke="#E8BE67" stroke-width="1.8"><rect x="18" y="18" width="64" height="64" rx="10"/><path d="M18 50h64M50 18v64"/><path d="M50 38L62 50 50 62 38 50z"/></svg>
            <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl">Lượt đặt hôm nay</div><div data-count="${b.today.count || 0}" data-kind="num" class="kpi-num kpi-num-gold">${b.today.count}</div></div>${kpiMed('calendar', 'kpi-medallion-crimson')}</div>
            <div class="kpi-foot"><span class="tabular-nums">${b.today.guests} khách</span><span class="kpi-dot" aria-hidden="true">·</span><span class="tabular-nums">Mai: <strong class="text-gold">${b.tomorrow.count}</strong></span></div>
          </a>
          <a href="#/booking" data-tilt-3d data-go-pending="1" class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card ${soonCount ? 'kpi-tone-amber signal-amber gold-beam-border gold-beam-amber' : 'kpi-tone-jade signal-jade'}" style="text-decoration:none">
            <span class="kpi-cap-line" aria-hidden="true"></span>${soonCount ? '<span class="gold-beam-track" aria-hidden="true"></span>' : ''}
            <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.16" viewBox="0 0 100 100" fill="none" stroke="${soonCount ? '#F5A623' : '#2DC997'}" stroke-width="1.8"><circle cx="50" cy="50" r="36"/><circle cx="50" cy="50" r="24" stroke-dasharray="5 5"/><rect x="42" y="42" width="16" height="16" rx="2"/></svg>
            <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl" style="color:${soonCount ? 'var(--amber-hi)' : 'var(--jade-hi)'}">Chờ đón hôm nay</div><div data-count="${soonCount || 0}" data-kind="num" class="kpi-num" style="color:${soonCount ? 'var(--amber-hi)' : 'var(--jade-hi)'}">${soonCount}</div></div>${kpiMed(soonCount ? 'bell' : 'checkc', soonCount ? 'kpi-medallion-amber' : 'kpi-medallion-jade', { ring: soonCount > 0, bell: soonCount > 0 })}</div>
            <div class="kpi-foot">${soonCount ? `<span class="kpi-cta-pill">Đón khách ngay ${ARR()}</span>` : '<span class="text-jade fw-bold">Đã đón xong hôm nay</span>'}</div>
          </a>
          <a href="#/feedback" data-tilt-3d data-go-sv="1" class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card kpi-tone-jade" style="text-decoration:none">
            <span class="kpi-cap-line" aria-hidden="true"></span>
            <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.15" viewBox="0 0 100 100" fill="none" stroke="#2DC997" stroke-width="1.8"><circle cx="50" cy="24" r="14"/><circle cx="75" cy="42" r="14"/><circle cx="65" cy="72" r="14"/><circle cx="35" cy="72" r="14"/><circle cx="25" cy="42" r="14"/><circle cx="50" cy="50" r="9"/></svg>
            <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl" style="color:var(--jade-hi)">Khảo sát hài lòng</div><div class="kpi-num kpi-num-jade"><span data-count="${sv.cur.overall || 0}" data-kind="f1">${f1(sv.cur.overall)}</span><span class="kpi-unit"> / 5★</span></div></div>${kpiMed('star', 'kpi-medallion-jade', { star: true })}</div>
            <div class="kpi-foot"><span class="tabular-nums">${sv.cur.happy_pct != null ? `<strong class="text-jade">${sv.cur.happy_pct}%</strong> đạt ≥ 4★ · ` : ''}${sv.cur.n} phiếu</span></div>
          </a>
          <a href="#/feedback" data-tilt-3d data-go-nv="1" class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card ${f.che_open ? 'kpi-tone-coral signal-coral gold-beam-border gold-beam-coral' : 'kpi-tone-gold'}" style="text-decoration:none">
            <span class="kpi-cap-line" aria-hidden="true"></span>${f.che_open ? '<span class="gold-beam-track" aria-hidden="true"></span>' : ''}
            <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.15" viewBox="0 0 100 100" fill="none" stroke="${f.che_open ? '#FF6B57' : '#E8BE67'}" stroke-width="1.8"><ellipse cx="50" cy="48" rx="26" ry="28"/><path d="M50 12v8M36 20h28M50 20v56M38 76h24M50 76v14"/></svg>
            <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl" style="${f.che_open ? 'color:var(--coral-hi)' : ''}">Feedback nhân viên</div><div data-count="${(f.khen || 0) + (f.che || 0) + (f.dong_gop || 0)}" data-kind="num" class="kpi-num kpi-num-gold">${(f.khen || 0) + (f.che || 0) + (f.dong_gop || 0)}</div></div>${kpiMed('clipboard', f.che_open ? 'kpi-medallion-coral' : 'kpi-medallion-gold')}</div>
            <div class="kpi-foot">${f.che_open ? `<span class="kpi-cta-pill is-coral">${f.che_open} chê chưa xử lý ${ARR()}</span>` : `<span class="tabular-nums">${f.khen} khen · ${f.che} chê · ${f.dong_gop} góp ý</span>`}</div>
          </a>
        </div>
      </div>

      <!-- CHƯƠNG 02 · ĐÓN KHÁCH -->
      <div id="chapter2" class="chapter-block" data-chapter="2">
        ${maiDivider('Đón khách')}
        <div class="ch2-grid">
          <section data-scroll-scrub="unfold" class="panel-flat dash-bk-panel stagger-item" style="overflow:visible">
            <div class="dash-bk-head flex-between">
              <div class="flex-row" style="gap:10px"><span class="dash-bk-ico">${ic('calendar')}</span><h2 class="dash-bk-title mb-0">Booking hôm nay</h2><span id="dashBkSeal" class="dash-bk-seal tabular-nums">${soonCount}</span></div>
              <div class="flex-row">
                <div class="pill-track" data-pill-group="dashBkView">
                  <button type="button" data-bkview="list" data-pill-active="${dashBkView === 'list'}" class="pill-btn ${dashBkView === 'list' ? 'on' : ''}">${ic('list')}<span>Danh sách</span></button>
                  <button type="button" data-bkview="cards" data-pill-active="${dashBkView === 'cards'}" class="pill-btn ${dashBkView === 'cards' ? 'on' : ''}">${ic('cards')}<span>Thẻ 3D</span></button>
                </div>
                <a href="#/booking" class="btn-link">Timeline ${ARR()}</a>
              </div>
            </div>
            <div class="dash-bk-filters flex-row">
              <div class="search-wrap"><span class="s-ico">${ic('search')}</span><input id="dashBkSearch" type="search" enterkeyhint="search" value="${esc(dashBkSearch)}" placeholder="Tìm tên khách, SĐT..."></div>
              <div class="pill-track" data-pill-group="dashBkChip">
                ${[['cho', 'Chờ đón'], ['decor', 'Có decor'], ['deposit', 'Có cọc'], ['daden', 'Đã đón']].map(([k, l]) => `<button type="button" data-chip="${k}" data-pill-active="${dashBkChip === k}" class="pill-btn ${dashBkChip === k ? 'on' : ''}">${l}</button>`).join('')}
              </div>
            </div>
            <div id="dashBkBody" class="subpanel-stage">${buildDashBkStage(todayBk)}</div>
          </section>

          <div class="stack-4">
            <section data-scroll-scrub="unfold" data-reveal="right" class="panel-flat spotlight-card stagger-item clip-scroll-unroll" style="padding:18px">
              <div class="flex-between mb-3">
                <div class="pill-track" data-pill-group="dashChart">
                  <button type="button" data-ctab="rev" data-pill-active="${dashChartTab === 'rev'}" class="pill-btn ${dashChartTab === 'rev' ? 'on' : ''}">Doanh thu</button>
                  <button type="button" data-ctab="upcoming" data-pill-active="${dashChartTab === 'upcoming'}" class="pill-btn ${dashChartTab === 'upcoming' ? 'on' : ''}">Booking 7 ngày tới</button>
                </div>
                <a id="dashChartLink" href="#/${dashChartTab === 'rev' ? 'thong-ke' : 'booking'}" class="btn-link">Chi tiết ${ARR()}</a>
              </div>
              <div id="dashChartStage" class="subpanel-stage">${buildDashChartStage(d)}</div>
              <div class="flex-between text-xs ink-muted" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)">
                <span class="flex-row" style="gap:7px"><span style="width:12px;height:14px;border-radius:3px;background:linear-gradient(90deg,#F0464D,#8A0E17);border:1px solid rgba(253,224,120,0.65);box-shadow:inset 0 3px 0 rgba(253,224,120,0.55),inset 0 -3px 0 rgba(253,224,120,0.45);display:inline-block"></span><span>Ngày thường</span></span>
                <span class="text-gold fw-bold" style="display:inline-flex;align-items:center;gap:6px">${MAI_ICON()}<span>Ngày cao điểm</span></span>
              </div>
            </section>

            ${d.compare.length ? (() => {
              const brTotRev = d.compare.slice(0, 2).reduce((sum, x) => sum + Number(x.revenue || 0), 0) || 1;
              return `<section data-scroll-scrub="unfold" class="panel-flat stagger-item" style="padding:18px">
              <div class="flex-between mb-3"><h2 class="mb-0">Theo chi nhánh (${d.days}N)</h2><span class="text-xs ink-muted">Chọn xem nhanh</span></div>
              <div class="branch-vignette-grid">
                ${d.compare.slice(0, 2).map((c, idx) => {
                  const pct = Math.max(8, Math.min(100, Math.round((Number(c.revenue || 0) / brTotRev) * 100)));
                  return `<button type="button" data-tilt-3d data-pick-br="${esc(c.id || c.name)}" class="card-interactive spotlight-card plaque-tet br-vig-card">
                  ${branchVigSvg(idx, c.name)}
                  <div class="br-vig-body">
                    <div class="flex-between" style="width:100%;gap:6px">
                      <strong class="br-vig-name">${esc(c.name)}</strong>
                      <span class="br-vig-star tabular-nums">${c.survey_overall != null ? f1(c.survey_overall) + '★' : '—'}</span>
                    </div>
                    <div class="br-vig-rev-row">
                      <span class="br-vig-rev tabular-nums">${tr(c.revenue)}</span>
                      <span class="br-vig-share tabular-nums">${pct}%</span>
                    </div>
                    <div class="br-vig-meter" aria-hidden="true"><span style="width:${pct}%"></span></div>
                    <div class="br-vig-foot">
                      <span class="br-vig-up tabular-nums">${ic('calendar')}<span>${c.upcoming} sắp tới</span></span>
                      <span class="br-vig-go">Xem ${ARR()}</span>
                    </div>
                  </div>
                </button>`;
                }).join('')}
              </div>
            </section>`;
            })() : ''}
          </div>
        </div>
      </div>

      <!-- CHƯƠNG 03 · LẮNG NGHE -->
      <div id="chapter3" class="chapter-block" data-chapter="3">
        ${marqueeHtml()}
        ${maiDivider('Chất lượng')}
        <div class="ch3-grid">
          <section data-scroll-scrub="unfold" data-reveal="left" class="panel-flat spotlight-card stagger-item clip-scroll-unroll" style="padding:18px">
            <div class="flex-between mb-3"><h2 class="mb-0">Khảo sát theo nhóm</h2><a href="#/feedback" data-go-sv="1" class="btn-link">12 tiêu chí ${ARR()}</a></div>
            ${foldingFanHtml(sv.cur.overall, sv.cur.happy_pct)}${hbars(brGroups)}
          </section>
          <section data-scroll-scrub="unfold" class="panel-flat spotlight-card stagger-item" style="padding:18px">
            <div class="flex-between mb-3">
              <div class="pill-track" data-pill-group="dashVoice">
                <button type="button" data-vtab="che" data-pill-active="${dashVoiceTab === 'che'}" class="pill-btn ${dashVoiceTab === 'che' ? 'on' : ''}">Lời chê (${f.recent_che.length})</button>
                <button type="button" data-vtab="low" data-pill-active="${dashVoiceTab === 'low'}" class="pill-btn ${dashVoiceTab === 'low' ? 'on' : ''}">Khảo sát ≤ 3★ (${sv.low.length})</button>
                <button type="button" data-vtab="cmt" data-pill-active="${dashVoiceTab === 'cmt'}" class="pill-btn ${dashVoiceTab === 'cmt' ? 'on' : ''}">Góp ý (${sv.comments.length})</button>
              </div>
              <a href="#/feedback" class="btn-link">Tất cả ${ARR()}</a>
            </div>
            <div id="dashVoiceStage" class="subpanel-stage">${buildVoiceStage(d)}</div>
          </section>
        </div>
      </div>
    </div>`;

    const bkStage = $('#dashBkBody', el);
    wireDashBkStage(bkStage);

    $$('[data-n]', el).forEach(x => x.onclick = () => {
      const next = Number(x.dataset.n);
      if (next === dashDays) return;
      dashDays = next;
      $$('[data-n]', el).forEach(b => { const on = Number(b.dataset.n) === next; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
      syncAllSlidingPills(el);
      stopLive(); tongQuan(el, mySeq, signal).catch(e => { if (e?.name !== 'AbortError') toast(e.message, true); });
    });
    $$('[data-bkview]', el).forEach(x => x.onclick = () => {
      const next = x.dataset.bkview;
      if (next === dashBkView) return;
      const dir = next === 'cards' ? 1 : -1;
      $$('[data-bkview]', el).forEach(b => { const on = b.dataset.bkview === next; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
      syncAllSlidingPills(el);
      switchSubPanel('dashBkBody', dir, () => { dashBkView = next; }, () => buildDashBkStage(lastBk), st => wireDashBkStage(st), el);
    });
    $$('[data-chip]', el).forEach(x => x.onclick = () => {
      const order = ['cho', 'decor', 'deposit', 'daden'];
      const next = x.dataset.chip;
      if (next === dashBkChip) return;
      const dir = order.indexOf(next) >= order.indexOf(dashBkChip) ? 1 : -1;
      $$('[data-chip]', el).forEach(b => { const on = b.dataset.chip === next; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
      syncAllSlidingPills(el);
      switchSubPanel('dashBkBody', dir, () => { dashBkChip = next; }, () => buildDashBkStage(lastBk), st => wireDashBkStage(st), el);
    });
    $$('[data-ctab]', el).forEach(x => x.onclick = () => {
      const next = x.dataset.ctab;
      if (next === dashChartTab) return;
      const dir = next === 'upcoming' ? 1 : -1;
      $$('[data-ctab]', el).forEach(b => { const on = b.dataset.ctab === next; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
      const lnk = $('#dashChartLink', el); if (lnk) lnk.setAttribute('href', `#/${next === 'rev' ? 'thong-ke' : 'booking'}`);
      syncAllSlidingPills(el);
      switchSubPanel('dashChartStage', dir, () => { dashChartTab = next; }, () => buildDashChartStage(lastD).replace('data-scroll-chart class="table-wrap"', 'data-scroll-chart class="table-wrap chart-triggered"'), st => triggerVisualsNow(st), el);
    });
    $$('[data-vtab]', el).forEach(x => x.onclick = () => {
      const order = ['che', 'low', 'cmt'];
      const next = x.dataset.vtab;
      if (next === dashVoiceTab) return;
      const dir = order.indexOf(next) >= order.indexOf(dashVoiceTab) ? 1 : -1;
      $$('[data-vtab]', el).forEach(b => { const on = b.dataset.vtab === next; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
      syncAllSlidingPills(el);
      switchSubPanel('dashVoiceStage', dir, () => { dashVoiceTab = next; }, () => buildVoiceStage(lastD), null, el);
    });
    let dashSrT = 0;
    $('#dashBkSearch', el)?.addEventListener('input', e => {
      dashBkSearch = e.target.value;
      clearTimeout(dashSrT);
      dashSrT = setTimeout(() => {
        if (!bkStage.isConnected) return;
        bkStage.innerHTML = buildDashBkStage(lastBk);
        wireDashBkStage(bkStage);
      }, 90);
    });
    const onGong = () => {
      heroPeakOpen = true;
      $('#heroPeakRibbon', el)?.classList.add('is-open');
      strikeHeroGong($('#heroPlaque3D', el), pick => {
        heroFortune = pick;
        const tEl = $('#heroFortuneTitle', el), xEl = $('#heroFortuneText', el), box = $('#heroFortuneBox', el), cue = $('#heroGongCueText', el);
        if (tEl) tEl.textContent = pick.title;
        if (xEl) xEl.textContent = pick.text;
        if (cue) cue.textContent = `Đã khai tiệc · ${pick.title}`;
        box?.classList.add('is-open');
        toast(`Quẻ ${pick.title} · ${pick.text}`);
      });
    };
    $('#heroGongBtn', el)?.addEventListener('click', onGong);
    $('#heroCueBtn', el)?.addEventListener('click', onGong);
    $('#closeFortuneBtn', el)?.addEventListener('click', () => {
      heroFortune = null;
      $('#heroFortuneBox', el)?.classList.remove('is-open');
    });
    $$('[data-go-pending]', el).forEach(a => a.addEventListener('click', () => { bkStatus = 'cho'; }));
    $$('[data-go-sv]', el).forEach(a => a.addEventListener('click', () => { fbTab = 'sv'; }));
    $$('[data-go-nv]', el).forEach(a => a.addEventListener('click', () => { fbTab = 'nv'; }));
    $$('[data-pick-br]', el).forEach(btn => btn.onclick = () => {
      const target = me.branches.find(x => String(x.id) === btn.dataset.pickBr || x.name === btn.dataset.pickBr);
      if (target) { localStorage.setItem('nv-branch', String(target.id)); syncBranchBar(); tongQuan(el, mySeq, signal).catch(e => { if (e?.name !== 'AbortError') toast(e.message, true); }); }
    });

    animateView(el, { quiet: !firstPaint, routeId: 'tong-quan' });
    firstPaint = false;
  };
  draw = async (force = false) => {
    try {
      await swrGet('/api/dashboard?days=' + dashDays, {
        freshMs: force ? 0 : 10_000,
        signal,
        onData: d => {
          if (mySeq !== routeSeq) return;
          lastD = d;
          if (Array.isArray(d?.booking?.today_list)) {
            lastBk = d.booking.today_list;
            render(lastD, lastBk);
          } else {
            swrGet(`/api/bookings?from=${today()}&to=${today()}`, {
              freshMs: force ? 0 : 10_000,
              signal,
              onData: b => { if (mySeq !== routeSeq) return; lastBk = b; render(lastD, lastBk); },
            }).catch(() => {});
          }
        },
      });
    } catch (e) { if (e?.name !== 'AbortError') throw e; }
  };
  activeRedraw = () => draw(true);
  await draw(false);
  if (mySeq === routeSeq) live(() => draw(true), mySeq);
}

// ================= BOOKING (SILK LANTERN TIMELINE + PRIORITY SPLIT + WAVES + 1-TAP KPI) =================
let bkRange = 'homnay', bkFrom = addDays(today(), -7), bkTo = addDays(today(), 6), bkStatus = '', bkQuick = 'all', bkSearch = '';
const expandedSettledDays = new Set();
const bkDates = () => {
  const t = today();
  if (bkRange === 'homnay') return [t, t];
  if (bkRange === 'ngaymai') return [addDays(t, 1), addDays(t, 1)];
  if (bkRange === 'tuan') return [t, addDays(t, 6)];
  return [bkFrom || addDays(t, -7), bkTo || addDays(t, 6)];
};
const bkWaveOf = t => {
  const m = hmMin(t);
  if (m < 18 * 60) return { id: 'early', label: 'Trước 18:00', peak: false };
  if (m < 20 * 60) return { id: 'peak', label: 'Cao điểm 18:00–20:00', peak: true };
  return { id: 'late', label: 'Sau 20:00', peak: false };
};

async function booking(el, mySeq = routeSeq, signal) {
  let cachedAll = [], lastSig = '', curFrom = '', curTo = '', firstPaint = true;
  let draw;
  const filterOf = (all, ignoreStatus = false) => all.filter(b => {
    const m = parseBookingMeta(b.note);
    if (!ignoreStatus && bkStatus) {
      if (bkStatus === 'cho') { if (!['moi', 'xacnhan'].includes(b.status)) return false; }
      else if (b.status !== bkStatus) return false;
    }
    if (bkQuick === 'decor' && !m.hasDecor) return false;
    if (bkQuick === 'deposit' && !m.hasDeposit) return false;
    if (bkSearch.trim()) {
      const q = bkSearch.trim().toLowerCase();
      if (!b.name.toLowerCase().includes(q) && !(b.phone || '').includes(q) && !m.note.toLowerCase().includes(q) && !m.decorNote.toLowerCase().includes(q) && !m.depositItem.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const hasActiveFilter = () => !!(bkStatus || bkQuick !== 'all' || bkSearch.trim());

  const buildFilterBar = list => {
    const pills = [];
    if (bkStatus) pills.push(`Trạng thái: ${ST_FILT[bkStatus] || ST[bkStatus]}`);
    if (bkQuick === 'decor') pills.push('Có decor');
    if (bkQuick === 'deposit') pills.push('Có cọc');
    if (bkSearch.trim()) pills.push(`"${bkSearch.trim()}"`);
    if (!pills.length) return '';
    return `<div class="active-filter-bar"><div class="flex-row"><span class="ink-muted">Đang lọc:</span>${pills.map(p => `<span class="badge pill-decor">${esc(p)}</span>`).join('')}<span class="ink-muted tabular-nums">· ${list.length} kết quả</span></div><button type="button" id="resetBkFilt" class="btn-link-gold">${ic('x')} Xóa tất cả</button></div>`;
  };

  const buildSummaryChips = all => {
    const base = filterOf(all, true);
    const live_ = base.filter(b => b.status !== 'huy');
    const guests = live_.reduce((s, b) => s + b.guests, 0);
    const choN = base.filter(b => b.status === 'moi' || b.status === 'xacnhan').length;
    const dadenN = base.filter(b => b.status === 'daden').length;
    const chuaN = base.filter(b => b.status === 'khongden').length;
    return `<button type="button" class="bk-kpi-pill is-gold ${bkStatus === '' ? 'is-active' : ''}" data-kpi-status=""><strong>${base.length}</strong> lượt · <strong>${guests}</strong> khách</button>`
      + (choN || bkStatus === 'cho' ? `<button type="button" class="bk-kpi-pill is-amber ${bkStatus === 'cho' ? 'is-active' : ''}" data-kpi-status="cho"><span class="bk-kpi-dot is-pulse" aria-hidden="true"></span><strong>${choN}</strong> chờ đón</button>` : '')
      + (dadenN || bkStatus === 'daden' ? `<button type="button" class="bk-kpi-pill is-jade ${bkStatus === 'daden' ? 'is-active' : ''}" data-kpi-status="daden"><strong>${dadenN}</strong> đã đón</button>` : '')
      + (chuaN || bkStatus === 'khongden' ? `<button type="button" class="bk-kpi-pill is-crimson ${bkStatus === 'khongden' ? 'is-active' : ''}" data-kpi-status="khongden"><strong>${chuaN}</strong> chưa đến</button>` : '');
  };

  const buildProgressBar = all => {
    const live_ = all.filter(b => b.status !== 'huy');
    if (!live_.length) return '';
    const arrivedN = live_.filter(b => b.status === 'daden').length;
    const waitN = live_.filter(b => b.status === 'moi' || b.status === 'xacnhan').length;
    const totalN = live_.length;
    const pct = Math.round((arrivedN / totalN) * 100);
    const waitPct = Math.round((waitN / totalN) * 100);
    const totalGuests = live_.reduce((s, b) => s + b.guests, 0);
    const arrivedGuests = live_.filter(b => b.status === 'daden').reduce((s, b) => s + b.guests, 0);
    return `<div class="bk-shift-meter" aria-label="Tiến độ đón khách ${pct}%">
      <div class="bk-shift-bar" aria-hidden="true">
        <span class="bk-shift-fill is-jade" style="width:${pct}%"></span>
        <span class="bk-shift-fill is-amber" style="width:${waitPct}%"></span>
      </div>
      <div class="bk-shift-meta tabular-nums">
        <span class="bk-shift-label">Nhịp đón ca · <strong class="text-jade">${arrivedN}/${totalN}</strong> bàn (${pct}%)</span>
        <span class="bk-shift-guests">${arrivedGuests ? `<strong class="text-jade">${arrivedGuests}</strong>/` : ''}<strong class="text-gold">${totalGuests}</strong> khách</span>
      </div>
    </div>`;
  };

  const syncQuickCounts = all => {
    const decN = all.filter(b => parseBookingMeta(b.note).hasDecor).length;
    const depN = all.filter(b => parseBookingMeta(b.note).hasDeposit).length;
    const dEl = $('#bkCntDecor', el), pEl = $('#bkCntDep', el);
    if (dEl) { dEl.textContent = decN ? String(decN) : ''; dEl.hidden = !decN; }
    if (pEl) { pEl.textContent = depN ? String(depN) : ''; pEl.hidden = !depN; }
  };

  const renderTimelineRows = (rows, dayStr, showNowLine = false) => {
    const useWaves = rows.length >= 4;
    const waveTotals = {};
    if (useWaves) {
      rows.forEach(b => {
        const w = bkWaveOf(b.time).id;
        if (!waveTotals[w]) waveTotals[w] = { n: 0, g: 0 };
        waveTotals[w].n++;
        if (b.status !== 'huy') waveTotals[w].g += b.guests;
      });
    }
    const nowHm = nowHmVN(), nowMin = hmMin(nowHm);
    const canNow = showNowLine && dayStr === today() && nowMin >= 0 && rows.length > 0;
    let nowInserted = false, lastWave = '';
    const parts = [];
    rows.forEach(b => {
      const bm = hmMin(b.time);
      if (canNow && !nowInserted && bm >= nowMin) {
        nowInserted = true;
        parts.push(`<div class="bk-now-line" aria-label="Thời điểm hiện tại ${nowHm}"><span class="bk-now-orb" aria-hidden="true"></span><span class="bk-now-pill tabular-nums">Bây giờ · ${nowHm}</span><span class="bk-now-rule" aria-hidden="true"></span></div>`);
      }
      if (useWaves) {
        const w = bkWaveOf(b.time);
        if (w.id !== lastWave) {
          lastWave = w.id;
          const wt = waveTotals[w.id];
          parts.push(`<div class="bk-wave-hdr ${w.peak ? 'is-peak' : ''}"><span class="bk-wave-dot" aria-hidden="true"></span><span class="bk-wave-name">${w.peak ? SPARK_ICON() : ''}<span>${w.label}</span></span><span class="bk-wave-stat tabular-nums">${wt.n} lượt · ${wt.g} khách</span><span class="bk-wave-rule" aria-hidden="true"></span></div>`);
        }
      }
      parts.push(renderBkCard(b, showBranchCol(), { timeline: true }));
    });
    if (canNow && !nowInserted) {
      parts.push(`<div class="bk-now-line" aria-label="Thời điểm hiện tại ${nowHm}"><span class="bk-now-orb" aria-hidden="true"></span><span class="bk-now-pill tabular-nums">Bây giờ · ${nowHm}</span><span class="bk-now-rule" aria-hidden="true"></span></div>`);
    }
    return parts.join('');
  };

  const buildListStage = all => {
    const list = filterOf(all), days = [...new Set(list.map(b => b.date))];
    const flatMode = !!(bkStatus || bkSearch.trim());
    const emptyBtns = `<div class="flex-row" style="justify-content:center;gap:8px;margin-top:4px">${hasActiveFilter() ? `<button type="button" id="emptyResetBkFilt" class="sm btn-secondary">Đặt lại lọc</button>` : ''}<button type="button" data-add-bk data-magnetic class="sm primary"><span class="mag-inner">${ic('plus')} Thêm booking</span></button></div>`;
    return `${days.length ? days.map((d, idx) => {
      const rows = list.filter(b => b.date === d);
      const act = rows.filter(x => x.status !== 'huy');
      const tag = d === today() ? 'Hôm nay' : d === addDays(today(), 1) ? 'Ngày mai' : dow(d);
      const activeRows = flatMode ? rows : rows.filter(b => b.status === 'moi' || b.status === 'xacnhan');
      const settledRows = flatMode ? [] : rows.filter(b => b.status !== 'moi' && b.status !== 'xacnhan');
      const settledGuests = settledRows.filter(x => x.status !== 'huy').reduce((s, x) => s + x.guests, 0);
      const settledArrived = settledRows.filter(x => x.status === 'daden').length;
      const settledOpen = activeRows.length === 0 || expandedSettledDays.has(d);

      const activeHtml = activeRows.length
        ? `<div class="timeline-silk is-compact">${renderTimelineRows(activeRows, d, !flatMode)}</div>`
        : '';

      const settledHtml = settledRows.length ? `
        <div class="bk-settled-wrap ${activeRows.length ? 'has-active-above' : ''}">
          <button type="button" class="bk-settled-toggle ${settledOpen ? 'is-open' : ''}" data-toggle-settled="${d}" aria-expanded="${settledOpen}">
            <span class="bk-settled-left">
              <span class="bk-settled-dot" aria-hidden="true"></span>
              <span class="bk-settled-title">${activeRows.length === 0 ? 'Tất cả đã hoàn tất' : 'Đã đón & Đã đóng'}</span>
              <span class="bk-settled-meta tabular-nums"><strong>${settledRows.length}</strong> lượt · <strong>${settledGuests}</strong> khách${settledArrived && settledArrived < settledRows.length ? ` (${settledArrived} đã đón)` : ''}</span>
            </span>
            <span class="bk-settled-chev" aria-hidden="true">${CHEV_D()}</span>
          </button>
          <div class="bk-settled-drawer ${settledOpen ? 'is-open' : ''}">
            <div class="accordion-inner">
              <div class="timeline-silk is-settled-silk is-compact">${renderTimelineRows(settledRows, d, false)}</div>
            </div>
          </div>
        </div>` : '';

      return `${idx ? maiDivider() : ''}
        <div class="mb-4" data-reveal="up">
          <div class="bk-day-header">
            <div class="bk-day-left">
              <span class="bk-day-badge ${d === today() ? 'is-today' : ''}">${tag}</span>
              <strong class="bk-day-date tabular-nums">${dmyFull(d)}</strong>
            </div>
            <span class="bk-day-rule" aria-hidden="true"></span>
            <span class="bk-day-stat tabular-nums"><strong>${act.length}</strong> lượt · <strong>${act.reduce((s, x) => s + x.guests, 0)}</strong> khách</span>
          </div>
          ${activeHtml}${settledHtml}
        </div>`;
    }).join('') : `<div class="panel-flat">${moonGateEmptyHtml('Không có booking', 'Chưa có lượt đặt khớp bộ lọc.', emptyBtns)}</div>`}`;
  };

  const syncStatusDropdownUi = () => {
    const wrap = el.querySelector('#dd-bkStatus');
    if (!wrap) return;
    const lbl = wrap.querySelector('.dd-cur');
    if (lbl) lbl.textContent = bkStatus ? (ST_FILT[bkStatus] || ST[bkStatus] || 'Mọi trạng thái') : 'Mọi trạng thái';
    wrap.querySelectorAll('[role="option"]').forEach(o => o.setAttribute('aria-selected', String(o.dataset.ddVal === bkStatus)));
  };

  const wireKpiChips = () => {
    $$('[data-kpi-status]', el).forEach(btn => btn.onclick = () => {
      const next = btn.dataset.kpiStatus;
      bkStatus = (next && bkStatus === next) ? '' : next;
      syncStatusDropdownUi();
      withFlip('.bk-timeline-row', updateInPlace, el);
    });
  };

  const resetFilters = () => {
    bkStatus = ''; bkQuick = 'all'; bkSearch = '';
    withFlip('.bk-timeline-row', () => paintBooking(cachedAll, true), el);
  };

  const wireListAndFilter = () => {
    const st = $('#bkListStage', el);
    const af = $('#bkActiveFilterWrap', el);
    if (af) {
      af.innerHTML = buildFilterBar(filterOf(cachedAll));
      $('#resetBkFilt', af)?.addEventListener('click', resetFilters);
    }
    wireKpiChips();
    if (!st) return;
    $('#emptyResetBkFilt', st)?.addEventListener('click', resetFilters);
    $$('[data-toggle-settled]', st).forEach(btn => btn.onclick = () => {
      const day = btn.dataset.toggleSettled;
      const open = btn.getAttribute('aria-expanded') === 'true';
      if (open) expandedSettledDays.delete(day); else expandedSettledDays.add(day);
      btn.classList.toggle('is-open', !open);
      btn.setAttribute('aria-expanded', String(!open));
      const dr = btn.nextElementSibling;
      if (dr) {
        dr.classList.toggle('is-open', !open);
        if (!open) revealTimelineSilk(dr);
      }
    });
    bindBk(st, cachedAll, () => draw(true), updateInPlace);
    bindMagnetic(st);
    revealTimelineSilk(st);
  };

  const updateInPlace = () => {
    const readout = $('#bkReadout', el);
    if (readout) readout.innerHTML = buildSummaryChips(cachedAll);
    const meter = $('#bkShiftMeterWrap', el);
    if (meter) meter.innerHTML = buildProgressBar(cachedAll);
    syncQuickCounts(cachedAll);
    const st = $('#bkListStage', el);
    if (!st) return;
    st.innerHTML = buildListStage(cachedAll);
    wireListAndFilter();
  };

  const paintBooking = (all, force = false) => {
    const sig = JSON.stringify([all, bkRange, curFrom, curTo]);
    if (!force && sig === lastSig) return;
    lastSig = sig;
    cachedAll = all;
    const decCount = all.filter(b => parseBookingMeta(b.note).hasDecor).length;
    const depCount = all.filter(b => parseBookingMeta(b.note).hasDeposit).length;
    el.innerHTML = `
      <div class="bk-hero-banner bk-cmd-deck bk-royal-deck">
        <svg class="bk-deck-ornament" viewBox="0 0 360 150" fill="none" aria-hidden="true">
          <circle cx="304" cy="46" r="88" stroke="#F8D26A" stroke-opacity="0.16" stroke-width="1"/>
          <circle cx="304" cy="46" r="64" stroke="#F8D26A" stroke-opacity="0.22" stroke-width="0.9" stroke-dasharray="4 5"/>
          <circle cx="304" cy="46" r="36" fill="#E8BE67" fill-opacity="0.06" stroke="#FCE9B8" stroke-opacity="0.22" stroke-width="0.8"/>
          <path d="M210 132 Q256 96 304 114 T360 98" stroke="#E8BE67" stroke-opacity="0.2" stroke-width="1.1" stroke-linecap="round"/>
          <path d="M304 4v14M296 18h16l3 14-3 14h-16l-3-14 3-14ZM304 46v10" stroke="#FDE078" stroke-opacity="0.28" stroke-width="1.1" stroke-linejoin="round"/>
        </svg>
        <div class="bk-cmd-head">
          <div class="bk-hero-left">
            <div class="bk-hero-crest" aria-hidden="true">${ic('calendar')}</div>
            <div class="bk-hero-copy">
              <div class="bk-title-line">
                <h1 class="page-h1 bk-hero-h1" aria-label="Booking">${revealChars('Booking')}</h1>
                <span class="bk-branch-pill-sub">${esc(activeBranchName())}</span>
              </div>
              <div id="bkReadout" class="bk-kpi-strip tabular-nums">${buildSummaryChips(all)}</div>
            </div>
          </div>
          <div class="pill-track bk-range-track" data-pill-group="bkRange">
            ${[['homnay', 'Hôm nay'], ['ngaymai', 'Ngày mai'], ['tuan', '7 ngày tới'], ['tuy', 'Tùy chọn']].map(([k, l]) => `<button type="button" data-r="${k}" data-pill-active="${bkRange === k}" class="pill-btn ${bkRange === k ? 'on' : ''}">${l}</button>`).join('')}
          </div>
        </div>
        <div id="bkShiftMeterWrap">${buildProgressBar(all)}</div>
        ${bkRange === 'tuy' ? `<div class="bk-date-bar bk-cmd-dates">
          <div class="flex-row"><label for="bkF1" style="margin:0">Từ ngày</label>${dateWrapHtml(`<input type="date" id="bkF1" value="${curFrom}">`, true)}</div>
          <div class="flex-row"><label for="bkF2" style="margin:0">Đến ngày</label>${dateWrapHtml(`<input type="date" id="bkF2" value="${curTo}">`, true)}</div>
        </div>` : ''}
        <div class="bk-toolbar-top bk-cmd-filters">
          <div class="search-wrap"><span class="s-ico">${ic('search')}</span><input id="bkSearchInput" type="search" enterkeyhint="search" value="${esc(bkSearch)}" placeholder="Tìm tên, SĐT, món đặt..."></div>
          ${customDropdownHtml({ id: 'bkStatus', value: bkStatus, options: [{ value: '', label: 'Mọi trạng thái' }, ...Object.entries(ST_FILT).map(([value, label]) => ({ value, label }))], ariaLabel: 'Lọc trạng thái' })}
          <div class="pill-track" data-pill-group="bkQuick">
            <button type="button" data-q="all" data-pill-active="${bkQuick === 'all'}" class="pill-btn ${bkQuick === 'all' ? 'on' : ''}">Tất cả</button>
            <button type="button" data-q="decor" data-pill-active="${bkQuick === 'decor'}" class="pill-btn ${bkQuick === 'decor' ? 'on' : ''}"><span>Có decor</span><span id="bkCntDecor" class="bk-q-cnt tabular-nums" ${decCount ? '' : 'hidden'}>${decCount || ''}</span></button>
            <button type="button" data-q="deposit" data-pill-active="${bkQuick === 'deposit'}" class="pill-btn ${bkQuick === 'deposit' ? 'on' : ''}"><span>Có cọc</span><span id="bkCntDep" class="bk-q-cnt tabular-nums" ${depCount ? '' : 'hidden'}>${depCount || ''}</span></button>
          </div>
        </div>
      </div>

      <div id="bkActiveFilterWrap"></div>
      <div id="bkListStage">${buildListStage(all)}</div>`;

    $$('[data-r]', el).forEach(x => x.onclick = () => {
      const next = x.dataset.r;
      if (next === bkRange) return;
      bkRange = next;
      $$('[data-r]', el).forEach(b => { const on = b.dataset.r === next; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
      syncAllSlidingPills(el);
      draw(true);
    });
    $('#bkF1', el)?.addEventListener('change', e => { bkFrom = e.target.value; draw(true); });
    $('#bkF2', el)?.addEventListener('change', e => { bkTo = e.target.value; draw(true); });
    bindCustomDropdown(el, 'bkStatus', val => { bkStatus = val; withFlip('.bk-timeline-row', updateInPlace, el); });
    $$('[data-q]', el).forEach(x => x.onclick = () => {
      bkQuick = x.dataset.q;
      $$('[data-q]', el).forEach(b => { const on = b.dataset.q === bkQuick; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
      syncAllSlidingPills(el);
      withFlip('.bk-timeline-row', updateInPlace, el);
    });
    let bkSrT = 0;
    $('#bkSearchInput', el).oninput = e => {
      bkSearch = e.target.value;
      clearTimeout(bkSrT);
      bkSrT = setTimeout(updateInPlace, 90);
    };
    wireListAndFilter();
    animateView(el, { quiet: !firstPaint, routeId: 'booking' });
    firstPaint = false;
  };
  draw = async (force = false) => {
    const [from, to] = bkDates(); curFrom = from; curTo = to;
    try {
      await swrGet(`/api/bookings?from=${from}&to=${to}`, { freshMs: force ? 0 : 2_500, signal, onData: all => { if (mySeq === routeSeq) paintBooking(all); } });
    } catch (e) { if (e?.name !== 'AbortError') throw e; }
  };
  activeRedraw = () => draw(true);
  await draw(false);
  if (mySeq === routeSeq) live(() => draw(true), mySeq);
}

// ---------- Booking Modal (Fixed Header/Footer + Loading Bar + Jade Success Seal + Deposit Slider + Chips Flash) ----------
function form(b, redraw) {
  const meta = parseBookingMeta(b?.note || '');
  const sel = localStorage.getItem('nv-branch'), need = !me.user.branch_id;
  const def = b?.branch_id ?? (sel && sel !== 'all' ? Number(sel) : (me.branches[0]?.id ?? ''));
  const initGuests = b?.guests || 4;
  const depInit = meta.hasDeposit ? meta.depositAmount : 500000;
  const depPctInit = Math.round((Math.min(5000000, depInit) / 5000000) * 100);
  let selectedDepType = meta.depositType || '';
  const d = openTetDialog(`<div class="modal-loading-bar" aria-hidden="true"></div>
    <div class="form-success-overlay" aria-hidden="true"><div class="success-seal-ring">${CHECK_SVG()}</div><div class="font-editorial text-gold" style="font-size:20px;font-weight:700">${b ? 'Đã cập nhật booking' : 'Đã giữ bàn thành công'}</div></div>
    <div class="sheet-handle" aria-hidden="true"></div>
    ${dlgHeadHtml(b ? 'Sửa booking' : 'Thêm booking')}
    <form id="f" class="dlg-form-shell" novalidate>
      <div class="dlg-scroll-body stack-3">
        ${need ? `<div><label for="br">Chi nhánh<span class="req-star">*</span></label><select id="br" required><option value="">— Chọn chi nhánh —</option>${me.branches.map(x => `<option value="${x.id}" ${x.id === def ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>` : `<div class="text-xs ink-muted">${esc(me.branches[0]?.name || '')}</div>`}
        <div class="form-2col">
          <div><label for="dt">Ngày<span class="req-star">*</span></label><div class="dlg-picker-wrap"><input type="date" id="dt" value="${b?.date || today()}" required><span class="dlg-picker-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/><circle cx="12" cy="15.5" r="1.4" fill="currentColor" stroke="none"/></svg></span></div></div>
          <div><label for="tm">Giờ<span class="req-star">*</span></label><div class="dlg-picker-wrap"><input type="time" id="tm" value="${b?.time || '19:00'}" required><span class="dlg-picker-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg></span></div></div>
        </div>
        <div><label for="nm">Tên khách<span class="req-star">*</span></label><input id="nm" value="${esc(b?.name || '')}" maxlength="80" placeholder="VD: Chị Nguyễn Thảo Vy" required></div>
        <div class="form-2col">
          <div><label for="ph">Số điện thoại</label><input id="ph" type="text" inputmode="tel" autocomplete="tel" value="${esc(b?.phone || '')}" maxlength="50" placeholder="09xx xxx xxx"></div>
          <div><label for="gs">Số khách<span class="req-star">*</span></label><input id="gs" type="number" inputmode="numeric" min="1" max="500" value="${initGuests}" required></div>
        </div>
        <div class="dlg-switch-box dlg-slider-box">
          <div class="dlg-box-label">${ic('users')}<span>Chọn nhanh số khách</span></div>
          <div class="keng-slider-wrap" style="--pct:${Math.round((((Math.min(40, initGuests)) - 1) / 39) * 100)}%">
            <span id="gsBubble" class="slider-bubble">${initGuests} khách</span>
            <input id="gsSlider" type="range" min="1" max="40" step="1" value="${Math.min(40, initGuests)}" class="keng-slider" aria-label="Số khách">
          </div>
        </div>
        <div class="dlg-switch-box ${meta.hasDecor ? 'is-on' : ''}" id="decBox">
          <div class="dlg-switch-head">
            <span class="dlg-switch-title"><span class="dlg-sw-ico is-gold">${MAI_ICON()}</span><strong class="text-xs ink-main">Có decor bàn tiệc</strong></span>
            <button type="button" id="decTog" role="switch" aria-checked="${meta.hasDecor}" class="toggle-track"><span class="toggle-knob"></span></button>
          </div>
          <div id="decAcc" class="accordion-body ${meta.hasDecor ? 'is-open' : ''}">
            <div class="accordion-inner"><div style="padding-top:10px">
              <div class="dlg-field-head"><label for="decNote">Chi tiết decor</label><span class="dlg-field-meta tabular-nums" id="decMeta"></span></div>
              <textarea id="decNote" class="bk-autogrow" rows="2" maxlength="${BK_DECOR_MAX}" placeholder="Enter xuống dòng tự do...&#10;VD: Sinh nhật, bóng bay đỏ vàng, chữ HPBD">${esc(meta.decorNote)}</textarea>
            </div></div>
          </div>
        </div>
        <div class="dlg-switch-box ${meta.hasDeposit ? 'is-on is-on-jade' : ''}" id="depBox">
          <div class="dlg-switch-head">
            <span class="dlg-switch-title"><span class="dlg-sw-ico is-jade">${LIXI_ICON()}</span><strong class="text-xs ink-main">Khách có đặt cọc</strong></span>
            <button type="button" id="depTog" role="switch" aria-checked="${meta.hasDeposit}" class="toggle-track"><span class="toggle-knob"></span></button>
          </div>
          <div id="depAcc" class="accordion-body ${meta.hasDeposit ? 'is-open' : ''}">
            <div class="accordion-inner"><div class="stack-3" style="padding-top:10px">
              <div>
                <div class="dep-amt-row"><label for="depAmt" style="margin:0">Số tiền cọc (₫)</label><input id="depAmt" type="number" inputmode="numeric" min="0" step="50000" value="${depInit}"></div>
                <div class="keng-slider-wrap" style="--pct:${depPctInit}%">
                  <span id="depBubble" class="slider-bubble">${depInit ? fmtShortVnd(depInit) : '0₫'}</span>
                  <input id="depSlider" type="range" min="0" max="5000000" step="100000" value="${Math.min(5000000, depInit)}" class="keng-slider" aria-label="Số tiền cọc">
                </div>
              </div>
              <div>
                <label>Loại cọc</label>
                <div class="deposit-chips" role="group" aria-label="Loại cọc">
                  ${DEP_CHIPS.map(([lbl, val]) => `<button type="button" data-depchip="${esc(val)}" aria-pressed="${selectedDepType === val}" class="sm btn-secondary ${selectedDepType === val ? 'chip-active-gold' : ''}">${esc(lbl)}</button>`).join('')}
                </div>
              </div>
              <div>
                <div class="dlg-field-head"><label for="depItem">Chi tiết cọc / món đặt trước</label><span class="dlg-field-meta tabular-nums" id="depMeta"></span></div>
                <textarea id="depItem" class="bk-autogrow" rows="3" maxlength="${BK_DEP_MAX}" placeholder="Mỗi món 1 dòng hoặc dán thẳng từ Zalo...&#10;VD:&#10;- Cơm chiên dương châu: 5 phần&#10;- Lẩu kim chi: 2 lẩu">${esc(meta.depositDetail)}</textarea>
              </div>
            </div></div>
          </div>
        </div>
        <div>
          <div class="dlg-field-head"><label for="nt">Ghi chú</label><span class="dlg-field-meta tabular-nums" id="ntMeta"></span></div>
          <textarea id="nt" class="bk-autogrow" rows="2" maxlength="${BK_FREE_NOTE_MAX}" placeholder="Enter xuống dòng tự do (VD: Dãy giữa khu B, ghế trẻ em...)">${esc(meta.note)}</textarea>
        </div>
      </div>
      <div class="dlg-foot-row">
        ${b && canBkCrud() ? '<button type="button" class="danger" id="del" style="margin-right:auto">Xóa</button>' : ''}
        <button type="button" class="btn-secondary dlg-cancel-btn" data-close>Hủy</button>
        <button class="primary dlg-save-btn" data-magnetic id="bkSaveBtn"><span class="mag-inner">${MAI_ICON()}<span>${b ? 'Cập nhật' : 'Lưu'}</span></span></button>
      </div>
    </form>`, 'dlg-sm dlg-bk dlg-flex');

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

  const da = $('#depAmt', d), ds = $('#depSlider', d), db = $('#depBubble', d);
  const syncDep = n => {
    const val = Math.max(0, parseInt(n, 10) || 0);
    const pct = Math.round((Math.min(5000000, val) / 5000000) * 100);
    ds.value = Math.min(5000000, val);
    ds.style.setProperty('--pct', pct + '%');
    ds.parentElement.style.setProperty('--pct', pct + '%');
    db.textContent = val === 0 ? '0₫' : fmtShortVnd(val);
  };
  ds.oninput = () => { da.value = ds.value; syncDep(ds.value); };
  da.oninput = () => syncDep(da.value);

  const wireAutoGrow = (ta, maxH = 220, minH = 62) => {
    if (!ta) return () => {};
    const fit = () => {
      if (!ta.offsetParent) return;
      ta.style.height = 'auto';
      const sh = ta.scrollHeight + 2;
      ta.style.height = Math.min(maxH, Math.max(sh, minH)) + 'px';
      ta.style.overflowY = sh > maxH ? 'auto' : 'hidden';
    };
    ta.addEventListener('input', fit);
    requestAnimationFrame(fit);
    return fit;
  };
  const decEl = $('#decNote', d), depEl = $('#depItem', d), ntEl = $('#nt', d);
  const decMetaEl = $('#decMeta', d), depMetaEl = $('#depMeta', d), ntMetaEl = $('#ntMeta', d);
  const fitDec = wireAutoGrow(decEl, 180, 62);
  const fitDep = wireAutoGrow(depEl, 240, 84);
  const fitNt = wireAutoGrow(ntEl, 220, 62);
  const syncTextMeta = () => {
    const decLen = decEl.value.length;
    if (decMetaEl) decMetaEl.textContent = decLen ? `${decLen}/${BK_DECOR_MAX}` : '';
    const depLen = depEl.value.length;
    const depCount = parseOrderLines(depEl.value).length;
    if (depMetaEl) {
      depMetaEl.classList.toggle('is-jade', depCount >= 2);
      depMetaEl.textContent = depCount >= 2
        ? `${depCount} món · ${depLen}/${BK_DEP_MAX}`
        : (depLen ? `${depLen}/${BK_DEP_MAX}` : 'Tùy chọn');
    }
    const ntLen = ntEl.value.length;
    if (ntMetaEl) ntMetaEl.textContent = ntLen ? `${ntLen}/${BK_FREE_NOTE_MAX}` : '';
  };
  decEl.addEventListener('input', syncTextMeta);
  depEl.addEventListener('input', syncTextMeta);
  ntEl.addEventListener('input', syncTextMeta);
  syncTextMeta();

  $('#decTog', d).onclick = e => {
    hasDecor = !hasDecor;
    e.currentTarget.setAttribute('aria-checked', String(hasDecor));
    $('#decAcc', d).classList.toggle('is-open', hasDecor);
    const bx = $('#decBox', d);
    bx?.classList.toggle('is-on', hasDecor);
    if (hasDecor) {
      setTimeout(() => { fitDec(); bx?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 140);
    }
  };
  $('#depTog', d).onclick = e => {
    hasDeposit = !hasDeposit;
    e.currentTarget.setAttribute('aria-checked', String(hasDeposit));
    $('#depAcc', d).classList.toggle('is-open', hasDeposit);
    const bx = $('#depBox', d);
    bx?.classList.toggle('is-on', hasDeposit);
    bx?.classList.toggle('is-on-jade', hasDeposit);
    if (hasDeposit) {
      setTimeout(() => { fitDep(); bx?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 140);
    }
  };
  $$('.dlg-switch-head', d).forEach(hd => hd.addEventListener('click', e => {
    if (e.target.closest('button')) return;
    hd.querySelector('[role="switch"]')?.click();
  }));
  $$('[data-depchip]', d).forEach(btn => btn.onclick = () => {
    const val = btn.dataset.depchip;
    selectedDepType = selectedDepType === val ? '' : val;
    $$('[data-depchip]', d).forEach(x => {
      const on = x.dataset.depchip === selectedDepType;
      x.classList.toggle('chip-active-gold', on);
      x.setAttribute('aria-pressed', String(on));
    });
  });

  $('#f', d).onsubmit = safe(async e => {
    e.preventDefault();
    const brEl = $('#br', d), dtEl = $('#dt', d), tmEl = $('#tm', d), nmEl = $('#nm', d);
    if (brEl && !brEl.value) { shakeField(brEl); toast('Vui lòng chọn chi nhánh', true); return; }
    if (!dtEl.value) { shakeField(dtEl); toast('Vui lòng chọn ngày', true); return; }
    if (!tmEl.value) { shakeField(tmEl); toast('Vui lòng chọn giờ', true); return; }
    if (!nmEl.value.trim()) { shakeField(nmEl); toast('Vui lòng nhập tên khách', true); return; }
    const depAmountVal = Math.max(0, Math.round(Number(da.value) || 0));
    if (hasDeposit && depAmountVal <= 0 && !selectedDepType && !depEl.value.trim()) {
      $('#depAcc', d).classList.add('is-open');
      shakeField(depEl); toast('Vui lòng nhập số tiền cọc hoặc chi tiết cọc', true); return;
    }
    const rawEstLen = (hasDecor ? 10 + cleanMultiline(decEl.value).length : 0)
      + (hasDeposit ? 16 + String(depAmountVal).length + [selectedDepType, cleanMultiline(depEl.value, { stripPipes: true })].filter(Boolean).join('\n').length : 0)
      + cleanMultiline(ntEl.value).length + 4;
    if (rawEstLen > BK_NOTE_MAX) {
      toast(`Tổng Decor + Cọc + Ghi chú vượt quá ${BK_NOTE_MAX} ký tự, vui lòng rút gọn bớt`, true);
      return;
    }
    const saveBtn = $('#bkSaveBtn', d), origTxt = saveBtn.innerHTML;
    saveBtn.style.minWidth = saveBtn.offsetWidth + 'px';
    saveBtn.innerHTML = `<span class="keng-spinner"></span><span>${b ? 'Đang cập nhật...' : 'Đang giữ bàn...'}</span>`;
    d.classList.add('is-submitting');
    const packedNote = encodeBookingMeta({
      note: ntEl.value,
      hasDecor, decorNote: decEl.value,
      hasDeposit, depositAmount: depAmountVal, depositType: selectedDepType, depositDetail: depEl.value,
    });
    try {
      const res = await post('/api/bookings', {
        id: b?.id, branch_id: brEl?.value, date: dtEl.value, time: tmEl.value,
        name: nmEl.value.trim(), phone: $('#ph', d).value, guests: Number(gs.value), note: packedNote,
      });
      d.classList.remove('is-submitting');
      saveBtn.innerHTML = `<span style="display:inline-flex;align-items:center;gap:5px">${ic('check')}<span>Hoàn tất</span></span>`;
      $('.form-success-overlay', d)?.classList.add('is-visible');
      SoundFX.spark();
      if (!b) {
        FW.rocket(window.innerWidth * 0.42, window.innerHeight * 0.24);
        setTimeout(() => FW.rocket(window.innerWidth * 0.62, window.innerHeight * 0.28), 140);
      }
      await new Promise(r => setTimeout(r, 740));
      d.closeSmooth();
      toast(b ? 'Đã cập nhật booking' : `Đã giữ bàn cho ${nmEl.value.trim()}`);
      await redraw();
      const savedId = b?.id || res?.id;
      if (savedId) highlightSavedRow(`[data-bk-id="${savedId}"]`);
    } catch (err) {
      d.classList.remove('is-submitting');
      saveBtn.style.minWidth = '';
      saveBtn.innerHTML = origTxt;
      throw err;
    }
  });
  $('#del', d)?.addEventListener('click', safe(async () => {
    if (await tetConfirm({ title: 'Xóa booking', message: `Bạn có chắc muốn xóa vĩnh viễn booking của ${b.name} (${b.time})?`, confirmLabel: 'Xóa booking', danger: true })) {
      await post(`/api/bookings/${b.id}/delete`);
      d.closeSmooth();
      toast('Đã xóa booking');
      redraw();
    }
  }));
}

// ================= FEEDBACK (ROYAL LACQUER COMMAND + SENTIMENT PLAQUES + WAVE BARS) =================
let fbTab = 'nv', fbKind = '', fbFlag = '', fbSearch = '', fbOnly = '', fbSvSearch = '', showAllCrit = false;
const fbCatIcon = cat => {
  const s = String(cat || '').toLowerCase();
  if (/đồ ăn|món|thịt|nước|lẩu|nướng|ẩm thực/.test(s)) return 'utensils';
  if (/nhân viên|phục vụ|thái độ|tư vấn|cs/.test(s)) return 'users';
  if (/cơ sở|không gian|bàn|khói|máy lạnh|điều hòa|vật chất/.test(s)) return 'home';
  if (/vệ sinh|sạch|bẩn/.test(s)) return 'broom';
  if (/giá|tiền|hóa đơn|bill|cọc/.test(s)) return 'cash';
  return 'tag';
};
const fbScoreGrade = v => v == null ? 'Chưa có số liệu' : v >= 4.5 ? 'Xuất sắc · Khách rất ấn tượng' : v >= 4.0 ? 'Rất tốt · Đạt chuẩn Kẻng' : 'Cần chú ý cải thiện';

async function feedback(el, mySeq = routeSeq, signal) {
  let rb;
  const SV_PAGE = 50;
  let nvLastSig = '', nvPainted = false, svLastSig = '', svPainted = false, svMqCleanup = null;
  let svRows = [], svTotal = 0;
  signal?.addEventListener('abort', () => { svMqCleanup?.(); svMqCleanup = null; }, { once: true });
  const fbMed = (name, cls = '', opts = {}) => `<div class="kpi-medallion tilt-pop card-media-zoom ${cls}">${opts.ring ? '<span class="gong-ring"></span>' : ''}<span class="${opts.bell ? 'bell-nudge' : opts.star ? 'kpi-star-svg' : ''}" style="display:inline-flex">${ic(name)}</span></div>`;

  const loadTab = async (tab, stage, { force = false } = {}) => {
    const q = `from=${rb.from}&to=${rb.to}`;
    if (tab === 'nv') {
      svMqCleanup?.(); svMqCleanup = null;
      if (!$('#fbNvRows', stage)) { nvPainted = false; nvLastSig = ''; }
      const renderNv = (d, quiet) => {
        if (mySeq !== routeSeq || fbTab !== 'nv' || !stage.isConnected) return;
        const sig = JSON.stringify([d.error || '', d.list.length, d.list[0]?.id, d.list[0]?.solution, d.list[0]?.thanked, d.list.at(-1)?.id]);
        if (nvPainted && sig === nvLastSig) return;
        nvLastSig = sig;
        const total = d.list.length;
        const n = k => d.list.filter(r => r.kind === k).length;
        const khenN = n('Khen'), cheN = n('Chê'), gopN = n('Đóng góp');
        const openN = d.list.filter(r => r.kind === 'Chê' && !r.solution).length;
        const thankedN = d.list.filter(r => r.thanked).length;
        const unthankedN = total - thankedN;
        const pct = v => total ? Math.round((v / total) * 100) : 0;
        const khenPct = pct(khenN), chePct = pct(cheN), gopPct = Math.max(0, total ? 100 - khenPct - chePct : 0);
        const thankedPct = pct(thankedN);

        if (fbFlag === 'open' && !openN) fbFlag = '';
        if (fbFlag === 'unthanked' && !unthankedN) fbFlag = '';

        stage.innerHTML = `${notice([d.error].filter(Boolean))}
        <div class="fb-kpi-grid">
          <button type="button" data-tilt-3d data-kpi-fk="Khen" class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card kpi-tone-jade ${fbKind === 'Khen' ? 'is-selected' : ''}">
            <span class="kpi-cap-line" aria-hidden="true"></span>
            <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.15" viewBox="0 0 100 100" fill="none" stroke="#2DC997" stroke-width="1.8"><circle cx="50" cy="24" r="14"/><circle cx="75" cy="42" r="14"/><circle cx="65" cy="72" r="14"/><circle cx="35" cy="72" r="14"/><circle cx="25" cy="42" r="14"/><circle cx="50" cy="50" r="9"/></svg>
            <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl" style="color:var(--jade-hi)">Lời khen</div><div data-count="${khenN}" data-kind="num" class="kpi-num kpi-num-jade">${khenN}</div></div>${fbMed('star', 'kpi-medallion-jade', { star: true })}</div>
            <div class="kpi-foot"><span class="tabular-nums"><strong class="text-jade">${khenPct}%</strong> tổng phản hồi</span></div>
          </button>

          <button type="button" data-tilt-3d data-kpi-fk="Chê" class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card ${openN ? 'kpi-tone-coral signal-coral gold-beam-border gold-beam-coral' : 'kpi-tone-coral'} ${fbKind === 'Chê' ? 'is-selected' : ''}">
            <span class="kpi-cap-line" aria-hidden="true"></span>${openN ? '<span class="gold-beam-track" aria-hidden="true"></span>' : ''}
            <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.15" viewBox="0 0 100 100" fill="none" stroke="#FF6B57" stroke-width="1.8"><circle cx="50" cy="50" r="34"/><circle cx="50" cy="50" r="22" stroke-dasharray="5 5"/><path d="M50 32v20M50 62v4"/></svg>
            <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl" style="color:var(--coral-hi)">Góp ý chê</div><div data-count="${cheN}" data-kind="num" class="kpi-num kpi-num-coral">${cheN}</div></div>${fbMed(openN ? 'bell' : 'alert', 'kpi-medallion-coral', { ring: openN > 0, bell: openN > 0 })}</div>
            <div class="kpi-foot">${openN ? `<span class="kpi-cta-pill is-coral">${openN} chưa xử lý</span>` : `<span class="text-jade fw-bold" style="display:inline-flex;align-items:center;gap:5px">${ic('check')}<span>${cheN ? 'Đã xử lý hết' : 'Chưa có lời chê'}</span></span>`}</div>
          </button>

          <button type="button" data-tilt-3d data-kpi-fk="Đóng góp" class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card kpi-tone-gold ${fbKind === 'Đóng góp' ? 'is-selected' : ''}">
            <span class="kpi-cap-line" aria-hidden="true"></span>
            <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.14" viewBox="0 0 100 100" fill="none" stroke="#E8BE67" stroke-width="1.8"><ellipse cx="50" cy="48" rx="26" ry="28"/><path d="M50 12v8M36 20h28M50 20v56M38 76h24M50 76v14"/></svg>
            <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl">Đóng góp</div><div data-count="${gopN}" data-kind="num" class="kpi-num kpi-num-gold">${gopN}</div></div>${fbMed('send', 'kpi-medallion-gold')}</div>
            <div class="kpi-foot"><span class="tabular-nums"><strong class="text-gold">${gopPct}%</strong> đề xuất cải thiện</span></div>
          </button>

          <button type="button" data-tilt-3d data-kpi-flag="unthanked" class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card kpi-tone-crimson ${fbFlag === 'unthanked' ? 'is-selected' : ''}">
            <span class="kpi-cap-line" aria-hidden="true"></span>
            <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.14" viewBox="0 0 100 100" fill="none" stroke="#FCE9B8" stroke-width="1.8"><rect x="18" y="18" width="64" height="64" rx="12"/><path d="M34 52l11 11 22-24"/></svg>
            <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl">Đã cảm ơn</div><div class="kpi-num kpi-num-gold tabular-nums">${thankedN}<span class="kpi-unit"> / ${total}</span></div></div>${fbMed('checkc', 'kpi-medallion-crimson')}</div>
            <div class="kpi-foot fb-meter-foot">
              <div class="fb-meter-row"><span class="tabular-nums">${!total ? 'Chưa có ghi nhận' : unthankedN ? `${unthankedN} chưa cảm ơn` : 'Hoàn tất 100%'}</span><strong class="text-gold tabular-nums">${thankedPct}%</strong></div>
              <div class="fb-meter-track" aria-hidden="true"><span class="fb-meter-fill" style="width:${thankedPct}%"></span></div>
            </div>
          </button>
        </div>

        ${total ? `<div class="panel-flat fb-mood-ribbon stagger-item">
          <div class="fb-mood-head">
            <span class="fb-mood-title">${MAI_ICON()}<span>Sắc thái phản hồi</span></span>
            <div class="fb-mood-legend tabular-nums">
              <span class="is-jade"><i></i>Khen <strong>${khenPct}%</strong></span>
              <span class="is-gold"><i></i>Đóng góp <strong>${gopPct}%</strong></span>
              <span class="is-coral"><i></i>Chê <strong>${chePct}%</strong></span>
            </div>
          </div>
          <div class="fb-mood-bar" role="img" aria-label="Tỷ lệ ${khenPct}% khen, ${gopPct}% đóng góp, ${chePct}% chê">
            ${khenN ? `<span class="fb-mood-seg is-jade" style="flex:${khenN}"></span>` : ''}
            ${gopN ? `<span class="fb-mood-seg is-gold" style="flex:${gopN}"></span>` : ''}
            ${cheN ? `<span class="fb-mood-seg is-coral" style="flex:${cheN}"></span>` : ''}
          </div>
        </div>` : ''}

        <div class="panel-flat toolbar-tet fb-toolbar-royal stagger-item">
          <div class="search-wrap"><span class="s-ico">${ic('search')}</span><input id="fbNvSearch" type="search" enterkeyhint="search" value="${esc(fbSearch)}" placeholder="Tìm nội dung, hạng mục, nhân viên..."></div>
          <div class="pill-track" data-pill-group="fbKind">
            ${[['', 'Tất cả', total], ['Khen', 'Khen', khenN], ['Chê', 'Chê', cheN], ['Đóng góp', 'Đóng góp', gopN]].map(([k, l, cnt]) => `<button type="button" data-fk="${k}" data-pill-active="${fbKind === k}" class="pill-btn ${fbKind === k ? 'on' : ''}"><span>${l}</span><span class="fb-pill-cnt tabular-nums">${cnt}</span></button>`).join('')}
          </div>
          ${(openN || unthankedN) ? `<div class="fb-flag-chips">
            ${openN ? `<button type="button" data-ff="open" class="bk-kpi-pill is-crimson ${fbFlag === 'open' ? 'is-active' : ''}"><span class="bk-kpi-dot is-pulse" aria-hidden="true"></span><strong>${openN}</strong> chưa xử lý</button>` : ''}
            ${unthankedN ? `<button type="button" data-ff="unthanked" class="bk-kpi-pill is-amber ${fbFlag === 'unthanked' ? 'is-active' : ''}"><strong>${unthankedN}</strong> chưa cảm ơn</button>` : ''}
          </div>` : ''}
        </div>
        <div id="fbNvFilterBar"></div>
        <div id="fbNvRows" class="fb-card-grid"></div>`;

        const syncNvUi = () => {
          $$('[data-fk]', stage).forEach(b => { const on = b.dataset.fk === fbKind; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
          $$('[data-kpi-fk]', stage).forEach(b => b.classList.toggle('is-selected', b.dataset.kpiFk === fbKind));
          $$('[data-kpi-flag]', stage).forEach(b => b.classList.toggle('is-selected', b.dataset.kpiFlag === fbFlag));
          $$('[data-ff]', stage).forEach(b => b.classList.toggle('is-active', b.dataset.ff === fbFlag));
          syncAllSlidingPills(stage);
        };

        const paintNv = () => {
          const qTxt = fbSearch.trim().toLowerCase();
          const list = d.list.filter(r => {
            if (fbKind && r.kind !== fbKind) return false;
            if (fbFlag === 'open' && !(r.kind === 'Chê' && !r.solution)) return false;
            if (fbFlag === 'unthanked' && r.thanked) return false;
            if (qTxt) {
              const hay = `${r.category || ''} ${r.content || ''} ${r.solution || ''} ${r.author || ''} ${r.branch || ''}`.toLowerCase();
              if (!hay.includes(qTxt)) return false;
            }
            return true;
          });

          const hasF = Boolean(fbKind || fbFlag || qTxt);
          const fbBar = $('#fbNvFilterBar', stage);
          if (fbBar) {
            const tags = [];
            if (fbKind) tags.push(fbKind);
            if (fbFlag === 'open') tags.push('Chưa xử lý');
            if (fbFlag === 'unthanked') tags.push('Chưa cảm ơn');
            if (qTxt) tags.push(`"${fbSearch.trim()}"`);
            fbBar.innerHTML = hasF ? `<div class="active-filter-bar"><div class="flex-row"><span class="ink-muted">Đang lọc:</span>${tags.map(t => `<span class="badge pill-decor">${esc(t)}</span>`).join('')}<span class="ink-muted tabular-nums">· ${list.length} / ${total} ghi nhận</span></div><button type="button" id="resetFbNvBtn" class="btn-link-gold">${ic('x')} Đặt lại</button></div>` : '';
            $('#resetFbNvBtn', fbBar)?.addEventListener('click', () => {
              fbKind = ''; fbFlag = ''; fbSearch = '';
              const inp = $('#fbNvSearch', stage); if (inp) inp.value = '';
              syncNvUi();
              paintNv();
            });
          }

          const showBr = showBranchCol();
          const rowsEl = $('#fbNvRows', stage);
          if (!list.length) {
            rowsEl.className = 'fb-card-empty';
            rowsEl.innerHTML = `<div class="panel-flat">${moonGateEmptyHtml('Không có feedback', hasF ? 'Không có ghi nhận khớp bộ lọc hiện tại.' : 'Chưa có ghi nhận feedback nào trong khoảng ngày này.')}</div>`;
            return;
          }
          rowsEl.className = 'fb-card-grid';
          rowsEl.innerHTML = list.map(r => {
            const tone = r.kind === 'Khen' ? 'is-khen' : r.kind === 'Chê' ? 'is-che' : 'is-gop';
            const urgent = r.kind === 'Chê' && !r.solution;
            const brToneCls = r.branch_id ? `is-br-${((Number(r.branch_id) - 1) % 3) + 1}` : '';
            const solHtml = r.solution
              ? `<div class="fb-sol-pill is-done">${ic('checkc')}<span><strong>Hướng xử lý:</strong> ${esc(r.solution)}</span></div>`
              : urgent
                ? `<div class="fb-sol-pill is-warn">${ic('alert')}<span>Chưa có hướng xử lý</span></div>`
                : `<div class="fb-sol-pill is-muted">${ic('clipboard')}<span>Ghi nhận nội bộ</span></div>`;
            return `<article class="fb-card spotlight-card card-interactive ${tone} ${urgent ? 'is-urgent' : ''}">
            <span class="fb-card-rail" aria-hidden="true"></span>
            <div class="fb-card-head">
              <div class="fb-card-head-left">
                <span class="fb-cat-ico">${ic(fbCatIcon(r.category))}</span>
                <div class="fb-cat-copy">
                  <div class="fb-cat-row">
                    <strong class="fb-cat-title">${esc(r.category)}</strong>
                    <span class="${KIND[r.kind] || 'badge'}">${esc(r.kind)}</span>
                    ${showBr && r.branch ? `<span class="bk-branch-tag ${brToneCls}"><span class="bk-branch-dot" aria-hidden="true"></span>${esc(r.branch)}</span>` : ''}
                  </div>
                </div>
              </div>
              <span class="fb-date-pill tabular-nums">${dmyFull(r.date)}</span>
            </div>
            <div class="fb-quote-body">
              <span class="fb-quote-mark" aria-hidden="true">“</span>
              <p class="fb-quote-text">${esc(r.content)}</p>
            </div>
            <div class="fb-card-foot">
              ${solHtml}
              <div class="fb-card-meta">
                ${r.author ? `<span class="fb-author-chip"><span class="fb-author-av" aria-hidden="true">${esc(initials(r.author))}</span><span>${esc(r.author)}</span></span>` : ''}
                <span class="fb-thank-pill ${r.thanked ? 'is-ok' : 'is-wait'}">${r.thanked ? `${ic('check')}<span>Đã cảm ơn</span>` : `${ic('bell')}<span>Chưa cảm ơn</span>`}</span>
              </div>
            </div>
          </article>`;
          }).join('');
        };

        paintNv();
        $$('[data-fk]', stage).forEach(btn => btn.onclick = () => {
          fbKind = btn.dataset.fk;
          syncNvUi();
          paintNv();
        });
        $$('[data-kpi-fk]', stage).forEach(btn => btn.onclick = () => {
          const k = btn.dataset.kpiFk;
          fbKind = fbKind === k ? '' : k;
          if (k === 'Chê' && fbKind === 'Chê' && openN) fbFlag = '';
          syncNvUi();
          paintNv();
        });
        $$('[data-kpi-flag]', stage).forEach(btn => btn.onclick = () => {
          const f = btn.dataset.kpiFlag;
          if (f === 'unthanked' && !unthankedN) return;
          fbFlag = fbFlag === f ? '' : f;
          syncNvUi();
          paintNv();
        });
        $$('[data-ff]', stage).forEach(btn => btn.onclick = () => {
          const f = btn.dataset.ff;
          fbFlag = fbFlag === f ? '' : f;
          syncNvUi();
          paintNv();
        });
        let nvSrT = 0;
        $('#fbNvSearch', stage)?.addEventListener('input', e => {
          fbSearch = e.target.value;
          clearTimeout(nvSrT);
          nvSrT = setTimeout(paintNv, 90);
        });
        animateView(el, { quiet: quiet || nvPainted, routeId: 'feedback' });
        nvPainted = true;
      };
      if (force) renderNv(await api('/api/feedback?' + q, { signal }), false);
      else await swrGet('/api/feedback?' + q, { freshMs: 10_000, signal, onData: d => renderNv(d, nvPainted) });
      stopLive();
    } else {
      if (!$('#fbSvRows', stage)) { svPainted = false; svLastSig = ''; svMqCleanup?.(); svMqCleanup = null; }
      const buildSvUrl = (offset = 0) => {
        const params = new URLSearchParams({ from: rb.from, to: rb.to, limit: String(SV_PAGE), offset: String(offset) });
        if (fbOnly) params.set('only', fbOnly);
        if (fbSvSearch.trim()) params.set('q', fbSvSearch.trim());
        return '/api/survey?' + params.toString();
      };
      const rowHtml = (r, showBr) => {
        const isLow = r.overall != null && r.overall <= 3;
        return `<tr class="${isLow ? 'is-low-score' : ''}">
          <td class="tabular-nums fb-sv-ts">${esc(r.ts)}</td>${showBr ? `<td><strong class="text-gold">${esc(r.branch)}</strong></td>` : ''}<td class="ink-muted">${esc([r.who, r.age].filter(Boolean).join(' · ') || '—')}</td>
          <td class="num">${scoreChip(r.overall)}</td><td class="num">${scoreChip(r.back)}</td><td class="num">${scoreChip(r.refer)}</td>
          <td class="fb-sv-cmt">${r.comment ? `<span class="fb-sv-cmt-text">${esc(r.comment)}</span>` : '<span class="ink-dim">—</span>'}</td></tr>`;
      };
      const cardHtml = (r, showBr) => {
        const isLow = r.overall != null && r.overall <= 3;
        const guestMeta = [r.who, r.age].filter(Boolean).join(' · ');
        return `<article class="fb-sv-card ${isLow ? 'is-low-score' : ''}">
          <div class="fb-sv-card-top">
            <span class="fb-date-pill tabular-nums">${esc(r.ts)}</span>
            ${showBr && r.branch ? `<span class="bk-branch-tag is-br-1"><span class="bk-branch-dot" aria-hidden="true"></span>${esc(r.branch)}</span>` : ''}
          </div>
          ${guestMeta ? `<div class="fb-sv-guest">${ic('users')}<span>${esc(guestMeta)}</span></div>` : ''}
          <div class="fb-sv-scores">
            <div class="fb-sv-sc-box"><span>Tổng</span>${scoreChip(r.overall)}</div>
            <div class="fb-sv-sc-box"><span>Quay lại</span>${scoreChip(r.back)}</div>
            <div class="fb-sv-sc-box"><span>Giới thiệu</span>${scoreChip(r.refer)}</div>
          </div>
          ${r.comment ? `<div class="fb-quote-body is-compact"><span class="fb-quote-mark" aria-hidden="true">“</span><p class="fb-quote-text">${esc(r.comment)}</p></div>` : ''}
        </article>`;
      };

      let svReqSeq = 0;
      const renderSv = (d, quiet) => {
        if (mySeq !== routeSeq || fbTab !== 'sv' || !stage.isConnected) return;
        const s = d.summary;
        const lowN = s.low_n ?? d.list.filter(r => r.overall != null && r.overall <= 3).length;
        const cmtN = s.cmt_n ?? d.list.filter(r => r.comment).length;
        const ftEl = $('#svFetchedAt', stage);
        if (ftEl) ftEl.textContent = d.fetched_at ? hm(d.fetched_at) : '—';
        if (svPainted && document.activeElement?.id === 'fbSvSearch') return;
        const sig = JSON.stringify([d.error || '', s.n, s.overall, lowN, cmtN, d.total_list ?? d.list.length, d.list[0]?.ts || '']);
        if (svPainted && (sig === svLastSig || (quiet && svRows.length > SV_PAGE))) return;
        svLastSig = sig;
        svRows = d.list.slice();
        svTotal = d.total_list ?? d.list.length;
        const critValid = s.criteria.filter(c => c.avg != null);
        const grp = groups(critValid);
        const happyPct = s.happy_pct != null ? Math.round(s.happy_pct) : 0;

        stage.innerHTML = `${notice([d.error].filter(Boolean))}
        ${d.unmatched.length ? `<div class="notice">${ic('alert')}<span>Chi nhánh chưa ghép trong Sheet: <b>${d.unmatched.map(esc).join(', ')}</b> · <a href="#/cai-dat">Cài đặt</a></span></div>` : ''}
        <div class="fb-kpi-grid">
          <div data-tilt-3d class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card kpi-tone-crimson">
            <span class="kpi-cap-line" aria-hidden="true"></span>
            <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.14" viewBox="0 0 100 100" fill="none" stroke="#E8BE67" stroke-width="1.8"><rect x="18" y="16" width="64" height="68" rx="10"/><path d="M32 38h36M32 54h36M32 70h22"/></svg>
            <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl">Số phiếu</div><div data-count="${s.n || 0}" data-kind="num" class="kpi-num kpi-num-gold">${s.n}</div></div>${fbMed('clipboard', 'kpi-medallion-crimson')}</div>
            <div class="kpi-foot"><span class="tabular-nums"><strong class="text-gold">${cmtN}</strong> có góp ý</span><span class="kpi-dot" aria-hidden="true">·</span><span class="tabular-nums">${lowN ? `<strong class="text-coral">${lowN}</strong> ≤ 3★` : '<strong class="text-jade">0</strong> ≤ 3★'}</span></div>
          </div>

          <div data-tilt-3d class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card kpi-tone-jade">
            <span class="kpi-cap-line" aria-hidden="true"></span>
            <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.15" viewBox="0 0 100 100" fill="none" stroke="#2DC997" stroke-width="1.8"><circle cx="50" cy="24" r="14"/><circle cx="75" cy="42" r="14"/><circle cx="65" cy="72" r="14"/><circle cx="35" cy="72" r="14"/><circle cx="25" cy="42" r="14"/><circle cx="50" cy="50" r="9"/></svg>
            <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl" style="color:var(--jade-hi)">Hài lòng</div><div class="kpi-num kpi-num-jade"><span data-count="${s.overall || 0}" data-kind="f1">${f1(s.overall)}</span><span class="kpi-unit"> / 5★</span></div></div>${fbMed('star', 'kpi-medallion-jade', { star: true })}</div>
            <div class="kpi-foot fb-meter-foot">
              <div class="fb-meter-row"><span>Đạt ≥ 4★</span><strong class="text-jade tabular-nums">${s.happy_pct != null ? happyPct + '%' : '—'}</strong></div>
              <div class="fb-meter-track" aria-hidden="true"><span class="fb-meter-fill is-jade" style="width:${happyPct}%"></span></div>
            </div>
          </div>

          <div data-tilt-3d class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card kpi-tone-gold">
            <span class="kpi-cap-line" aria-hidden="true"></span>
            <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.14" viewBox="0 0 100 100" fill="none" stroke="#E8BE67" stroke-width="1.8"><circle cx="50" cy="50" r="32"/><path d="M36 50a14 14 0 1 1 6 11"/></svg>
            <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl">Quay lại</div><div class="kpi-num kpi-num-gold"><span data-count="${s.back || 0}" data-kind="f1">${f1(s.back)}</span><span class="kpi-unit"> / 5★</span></div></div>${fbMed('undo', 'kpi-medallion-gold')}</div>
            <div class="kpi-foot"><span>${fbScoreGrade(s.back)}</span></div>
          </div>

          <div data-tilt-3d class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card kpi-tone-amber">
            <span class="kpi-cap-line" aria-hidden="true"></span>
            <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.14" viewBox="0 0 100 100" fill="none" stroke="#F5A623" stroke-width="1.8"><path d="M50 16L62 40L88 50L62 60L50 84L38 60L12 50L38 40Z"/></svg>
            <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl" style="color:var(--amber-hi)">Giới thiệu</div><div class="kpi-num kpi-num-gold"><span data-count="${s.refer || 0}" data-kind="f1">${f1(s.refer)}</span><span class="kpi-unit"> / 5★</span></div></div>${fbMed('send', 'kpi-medallion-amber')}</div>
            <div class="kpi-foot"><span>${fbScoreGrade(s.refer)}</span></div>
          </div>
        </div>

        <section class="panel-flat spotlight-card fb-fan-stage stagger-item mb-4">
          <div class="fb-fan-head">
            <div class="fb-fan-head-left">
              <span class="fb-fan-emblem">${MAI_ICON()}</span>
              <div>
                <h2 class="mb-0">${grp.length} nhóm tiêu chí khảo sát</h2>
                <div class="text-xs ink-muted tabular-nums" style="margin-top:3px">Đồng bộ Google Sheet lúc <span id="svFetchedAt">${d.fetched_at ? hm(d.fetched_at) : '—'}</span> · Chuẩn vạch vàng 4,0★</div>
              </div>
            </div>
            <button type="button" id="syncSvBtn" class="sm btn-secondary fb-sync-btn">${ic('undo')}<span>Tải lại từ Sheet</span></button>
          </div>
          <div class="fb-crit-grid">
            <div class="fb-fan-pedestal">${foldingFanHtml(s.overall, s.happy_pct)}</div>
            <div class="fb-bars-col">${hbars(grp)}</div>
          </div>
          ${critValid.length > 5 ? `<div class="fb-crit-more-wrap"><button type="button" id="togCritBtn" class="sm btn-secondary fb-crit-toggle ${showAllCrit ? 'is-open' : ''}">${MAI_ICON()}<span>${showAllCrit ? 'Thu gọn chi tiết' : `Xem toàn bộ ${critValid.length} tiêu chí`}</span><span class="exp-chev">${CHEV_D()}</span></button></div>
            <div id="critDrawer" class="accordion-body ${showAllCrit ? 'is-open' : ''}"><div class="accordion-inner"><div class="crit-2col" style="padding-top:16px;margin-top:14px;border-top:1px solid rgba(240,203,123,0.16)">${hbars(critValid.slice(0, Math.ceil(critValid.length / 2)))}${hbars(critValid.slice(Math.ceil(critValid.length / 2)))}</div></div></div>` : ''}
        </section>

        <div class="panel-flat toolbar-tet fb-toolbar-royal stagger-item">
          <div class="search-wrap"><span class="s-ico">${ic('search')}</span><input id="fbSvSearch" type="search" enterkeyhint="search" value="${esc(fbSvSearch)}" placeholder="Tìm góp ý, khách đi cùng..."></div>
          <div class="pill-track" data-pill-group="fbOnly">
            ${[['', 'Tất cả phiếu', s.n], ['low', 'Phiếu ≤ 3★', lowN], ['cmt', 'Có góp ý', cmtN]].map(([k, l, cnt]) => `<button type="button" data-fo="${k}" data-pill-active="${fbOnly === k}" class="pill-btn ${fbOnly === k ? 'on' : ''}"><span>${l}</span><span class="fb-pill-cnt tabular-nums">${cnt}</span></button>`).join('')}
          </div>
          <span class="fb-sv-count tabular-nums" id="foCount"></span>
        </div>

        <section class="panel-flat fb-sv-table-wrap">
          <div class="table-wrap"><table class="fb-sv-table"><thead><tr><th>Thời gian</th>${showBranchCol() ? '<th>Chi nhánh</th>' : ''}<th>Khách đi cùng</th><th class="num">Tổng</th><th class="num">Quay lại</th><th class="num">Giới thiệu</th><th>Góp ý của khách</th></tr></thead><tbody id="fbSvRows"></tbody></table></div>
        </section>
        <div id="fbSvCards" class="fb-sv-cards"></div>
        <div id="fbSvMoreWrap"></div>`;

        const mqSv = window.matchMedia('(max-width: 1080px)');
        const paintSv = ({ append = null } = {}) => {
          const showBr = showBranchCol();
          const isMob = mqSv.matches;
          const cntEl = $('#foCount', stage);
          if (cntEl) cntEl.textContent = svTotal > svRows.length ? `${svRows.length} / ${svTotal} phiếu` : `${svTotal} phiếu`;
          const rowsEl = $('#fbSvRows', stage), cardsEl = $('#fbSvCards', stage);
          if (!isMob) {
            if (cardsEl) cardsEl.innerHTML = '';
            if (rowsEl) {
              if (append?.length && rowsEl.children.length) {
                rowsEl.insertAdjacentHTML('beforeend', append.map(r => rowHtml(r, showBr)).join(''));
              } else {
                rowsEl.innerHTML = svRows.length ? svRows.map(r => rowHtml(r, showBr)).join('') : `<tr><td colspan="${showBr ? 7 : 6}" class="empty">Không có phiếu phù hợp.</td></tr>`;
              }
            }
          } else {
            if (rowsEl) rowsEl.innerHTML = '';
            if (cardsEl) {
              if (append?.length && cardsEl.children.length) {
                cardsEl.insertAdjacentHTML('beforeend', append.map(r => cardHtml(r, showBr)).join(''));
              } else {
                cardsEl.innerHTML = svRows.length ? svRows.map(r => cardHtml(r, showBr)).join('') : `<div class="panel-flat">${moonGateEmptyHtml('Không có phiếu khảo sát', 'Không có phiếu phù hợp bộ lọc hiện tại.')}</div>`;
              }
            }
          }
          const moreWrap = $('#fbSvMoreWrap', stage);
          if (moreWrap) {
            const rem = svTotal - svRows.length;
            moreWrap.innerHTML = rem > 0
              ? `<div class="dash-bk-more"><button type="button" id="fbSvMoreBtn" class="sm btn-secondary dash-bk-more-btn">${MAI_ICON()}<span>Xem thêm ${Math.min(SV_PAGE, rem)} phiếu (còn ${rem})</span>${CHEV_D()}</button></div>`
              : '';
            $('#fbSvMoreBtn', moreWrap)?.addEventListener('click', safe(async e => {
              const btn = e.currentTarget;
              if (btn.dataset.busy === '1') return;
              btn.dataset.busy = '1';
              btn.innerHTML = `<span class="keng-spinner"></span><span>Đang tải thêm...</span>`;
              const reqId = ++svReqSeq;
              try {
                const next = await api(buildSvUrl(svRows.length), { signal });
                if (reqId !== svReqSeq || mySeq !== routeSeq || !stage.isConnected) return;
                const chunk = next.list || [];
                svRows.push(...chunk);
                svTotal = next.total_list ?? svRows.length;
                paintSv({ append: chunk });
              } catch (err) {
                if (err?.name !== 'AbortError') { btn.dataset.busy = '0'; paintSv(); throw err; }
              }
            }));
          }
        };
        const fetchSvFiltered = async () => {
          const reqId = ++svReqSeq;
          const cntEl = $('#foCount', stage);
          if (cntEl) cntEl.textContent = 'Đang lọc…';
          try {
            const res = await api(buildSvUrl(0), { signal });
            if (reqId !== svReqSeq || mySeq !== routeSeq || !stage.isConnected) return;
            svRows = (res.list || []).slice();
            svTotal = res.total_list ?? svRows.length;
            paintSv();
          } catch (err) {
            if (err?.name !== 'AbortError') toast(err.message, true);
          }
        };

        svMqCleanup?.();
        const onMqSv = () => {
          if (!stage.isConnected) { svMqCleanup?.(); svMqCleanup = null; return; }
          paintSv();
        };
        mqSv.addEventListener?.('change', onMqSv);
        svMqCleanup = () => mqSv.removeEventListener?.('change', onMqSv);
        paintSv();
        triggerVisualsNow(stage);
        bindSurveyWave(stage);
        $('#syncSvBtn', stage).onclick = async e => {
          const btn = e.currentTarget;
          if (btn.dataset.busy === '1') return;
          btn.dataset.busy = '1';
          btn.innerHTML = `<span class="spin-ico">${ic('undo')}</span><span>Đang đồng bộ...</span>`;
          try {
            svLastSig = '';
            await loadTab('sv', stage, { force: true });
            const nextBtn = $('#syncSvBtn', stage);
            if (nextBtn) {
              nextBtn.innerHTML = `<span class="text-jade" style="display:inline-flex;align-items:center;gap:5px">${ic('check')}Đã đồng bộ</span>`;
              setTimeout(() => { if (nextBtn.isConnected) nextBtn.innerHTML = `${ic('undo')}<span>Tải lại từ Sheet</span>`; }, 1400);
            }
            const r = nextBtn ? nextBtn.getBoundingClientRect() : btn.getBoundingClientRect();
            FW.burst(r.left + r.width / 2, r.top + r.height / 2, 0.65);
            SoundFX.spark();
            toast('Đã đồng bộ khảo sát mới nhất');
          } catch {
            btn.dataset.busy = '0';
            btn.innerHTML = `${ic('undo')}<span>Tải lại từ Sheet</span>`;
          }
        };
        $('#togCritBtn', stage)?.addEventListener('click', () => {
          showAllCrit = !showAllCrit;
          $('#critDrawer', stage).classList.toggle('is-open', showAllCrit);
          const tb = $('#togCritBtn', stage);
          tb.classList.toggle('is-open', showAllCrit);
          tb.querySelector('span:not(.exp-chev)').textContent = showAllCrit ? 'Thu gọn chi tiết' : `Xem toàn bộ ${critValid.length} tiêu chí`;
          triggerVisualsNow(stage);
          bindSurveyWave(stage);
        });
        $$('[data-fo]', stage).forEach(btn => btn.onclick = () => {
          fbOnly = btn.dataset.fo;
          $$('[data-fo]', stage).forEach(b => { const on = b.dataset.fo === fbOnly; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
          syncAllSlidingPills(stage);
          fetchSvFiltered();
        });
        let svSrT = 0;
        $('#fbSvSearch', stage)?.addEventListener('input', e => {
          fbSvSearch = e.target.value;
          clearTimeout(svSrT);
          svSrT = setTimeout(fetchSvFiltered, 180);
        });
        animateView(el, { quiet: quiet || svPainted, routeId: 'feedback' });
        svPainted = true;
      };
      const initUrl = buildSvUrl(0);
      if (force) renderSv(await api(initUrl, { signal }), false);
      else await swrGet(initUrl, { freshMs: 20_000, signal, onData: d => renderSv(d, svPainted) });
      live(async () => { if (fbTab === 'sv') await loadTab('sv', stage, { force: true }); }, mySeq);
    }
  };

  rb = rangeBar(() => feedback(el, mySeq, signal), el);
  el.innerHTML = `
    <div class="bk-hero-banner fb-hero-banner stagger-item">
      <div class="bk-hero-left">
        <span class="bk-hero-crest fb-hero-crest" aria-hidden="true">${ic('chat')}</span>
        <div class="bk-hero-copy">
          <h1 class="page-h1 bk-hero-h1" aria-label="Feedback khách">${revealChars('Feedback khách')}</h1>
          <div class="pill-track fb-tab-track" data-pill-group="fbTab">
            <button type="button" data-t="nv" data-pill-active="${fbTab === 'nv'}" class="pill-btn ${fbTab === 'nv' ? 'on' : ''}">${ic('clipboard')}<span>Từ nhân viên</span></button>
            <button type="button" data-t="sv" data-pill-active="${fbTab === 'sv'}" class="pill-btn ${fbTab === 'sv' ? 'on' : ''}">${ic('star')}<span>Khảo sát khách</span></button>
          </div>
        </div>
      </div>
      <div class="fb-hero-right">${rb.html}</div>
    </div>
    <div id="body" class="subpanel-stage"><p class="ink-muted">Đang tải…</p></div>`;
  rb.bind();
  syncAllSlidingPills(el);
  const bodyEl = $('#body', el);
  $$('[data-t]', el).forEach(x => x.onclick = () => {
    const next = x.dataset.t;
    if (next === fbTab) return;
    const dir = next === 'sv' ? 1 : -1;
    $$('[data-t]', el).forEach(b => { const on = b.dataset.t === next; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
    syncAllSlidingPills(el);
    switchSubPanel('body', dir, () => { fbTab = next; }, () => '<p class="ink-muted">Đang tải…</p>', st => loadTab(next, st), el);
  });
  activeRedraw = () => loadTab(fbTab, bodyEl, { force: true });
  await loadTab(fbTab, bodyEl);
}

// ================= THỐNG KÊ KHÁCH =================
const pickedBranch = () => me.user.branch_id || Number(localStorage.getItem('nv-branch')) || 0;
const branchField = def => me.user.branch_id ? '' : `<div><label for="br">Chi nhánh</label><select id="br" required><option value="">— Chọn chi nhánh —</option>${me.branches.map(x => `<option value="${x.id}" ${x.id === def ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>`;
function statForm(s, d0, done) {
  const opts = (list, cur) => `<option value="">Chưa chọn</option>${list.map(x => `<option ${cur === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}`, v = x => x ?? '';
  const d = openTetDialog(`<div class="modal-loading-bar" aria-hidden="true"></div>
    <div class="form-success-overlay" aria-hidden="true"><div class="success-seal-ring">${CHECK_SVG()}</div><div class="font-editorial text-gold" style="font-size:20px;font-weight:700">Đã lưu số liệu ngày</div></div>
    <div class="sheet-handle" aria-hidden="true"></div>
    ${dlgHeadHtml('Thống kê khách ngày')}<form id="f" class="dlg-form-shell" novalidate><div class="dlg-scroll-body stack-3">${branchField(s.branch_id || pickedBranch())}
    <div><label for="d">Ngày<span class="req-star">*</span></label>${dateWrapHtml(`<input id="d" type="date" max="${today()}" value="${s.date}" required>`)}</div>
    <div><label for="rv">Doanh thu (₫)<span class="req-star">*</span></label><input id="rv" inputmode="numeric" value="${v(s.revenue)}" placeholder="11729150" required></div>
    <div class="form-2col"><div><label for="tb">Số lượt bàn</label><input id="tb" inputmode="numeric" value="${v(s.tables)}"></div><div><label for="gu">Số lượng khách</label><input id="gu" inputmode="numeric" value="${v(s.guests)}"></div></div>
    <div class="form-2col"><div><label for="ge">Tỉ lệ nam/nữ</label><select id="ge">${opts(d0.gender, s.gender)}</select></div><div><label for="cr">Phần đông khách</label><select id="cr">${opts(d0.crowd, s.crowd)}</select></div></div></div>
    <div class="dlg-foot-row"><button type="button" class="btn-secondary" data-close>Hủy</button><button class="primary" data-magnetic id="statSaveBtn"><span class="mag-inner">Lưu</span></button></div></form>`, 'dlg-sm dlg-flex');
  $('#f', d).onsubmit = safe(async e => {
    e.preventDefault();
    const dtEl = $('#d', d), rvEl = $('#rv', d), saveBtn = $('#statSaveBtn', d), origTxt = saveBtn.innerHTML;
    if (!dtEl.value) { shakeField(dtEl); toast('Vui lòng chọn ngày', true); return; }
    if (!String(rvEl.value).trim()) { shakeField(rvEl); toast('Vui lòng nhập doanh thu', true); return; }
    saveBtn.innerHTML = `<span class="keng-spinner"></span><span>Đang lưu...</span>`;
    d.classList.add('is-submitting');
    try {
      await post('/api/stats/save', { branch_id: $('#br', d)?.value, date: dtEl.value, revenue: rvEl.value, tables: $('#tb', d).value, guests: $('#gu', d).value, gender: $('#ge', d).value, crowd: $('#cr', d).value });
      d.classList.remove('is-submitting');
      $('.form-success-overlay', d)?.classList.add('is-visible');
      SoundFX.spark();
      await new Promise(r => setTimeout(r, 480));
      d.closeSmooth(); toast('Đã lưu'); done();
    } catch (err) { d.classList.remove('is-submitting'); saveBtn.innerHTML = origTxt; throw err; }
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
  const d = openTetDialog(`<div class="sheet-handle" aria-hidden="true"></div>
    ${dlgHeadHtml('Nhập từ Excel · ' + name)}
    <div class="dlg-scroll-body stack-3">
      <label class="tet-file-drop" for="fl">
        <span class="tet-file-ico">${ic('upload')}</span>
        <span class="tet-file-meta">
          <span class="tet-file-title">Chọn tệp Excel (.xlsx, .xls, .csv)</span>
          <span class="tet-file-name" id="flName">Chưa chọn tệp nào</span>
        </span>
        <input type="file" id="fl" accept=".xlsx,.xls,.csv">
      </label>
      <div id="shw" hidden><label for="sh">Sheet</label><select id="sh"></select></div>
      <div id="prev"></div>
    </div>
    <div class="dlg-foot-row"><button type="button" class="btn-secondary dlg-cancel-btn" data-close>Đóng</button></div>`, 'dlg-sm dlg-flex');
  $('#fl', d).onchange = safe(async e => {
    const f = e.target.files[0]; if (!f) return;
    const nmEl = $('#flName', d); if (nmEl) { nmEl.textContent = f.name; nmEl.style.color = 'var(--gold-hi)'; }
    await loadXlsx(); const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' }), sel = $('#sh', d), prev = $('#prev', d);
    sel.innerHTML = wb.SheetNames.map(n => `<option>${esc(n)}</option>`).join(''); $('#shw', d).hidden = wb.SheetNames.length < 2;
    const show = () => {
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[sel.value], { header: 1, raw: false, defval: '' }).map(r => ({ date: toIso(r[0]), revenue: r[1], tables: r[2], guests: r[3], gender: r[4], crowd: r[5] })).filter(r => r.date && String(r.revenue).replace(/\D/g, ''));
      prev.innerHTML = rows.length ? `<p class="text-sm"><strong>${rows.length}</strong> ngày · ${dmyFull(rows[0].date)} – ${dmyFull(rows.at(-1).date)}</p><button class="primary" id="go" style="width:100%">Nhập ${rows.length} ngày</button>` : '<p class="empty">Không đọc được dòng hợp lệ.</p>';
      $('#go', prev)?.addEventListener('click', safe(async () => {
        const tot = { imported: 0, updated: 0, invalid: 0 };
        for (let i = 0; i < rows.length; i += 200) { const r = await post('/api/stats/import', { branch_id: bid, rows: rows.slice(i, i + 200) }); for (const k in tot) tot[k] += r[k]; }
        d.closeSmooth(); toast(`Đã nhập ${tot.imported} mới, cập nhật ${tot.updated}`); done();
      }));
    };
    sel.onchange = show; show();
  });
}

let stChartTab = 'rev', stSort = 'date', stSearch = '';
async function thongKe(el, mySeq = routeSeq, signal) {
  stopLive();
  const rb = rangeBar(() => thongKe(el, mySeq, signal), el);
  const redraw = () => thongKe(el, mySeq, signal);
  const stMed = (name, cls = '', opts = {}) => `<div class="kpi-medallion tilt-pop card-media-zoom ${cls}">${opts.ring ? '<span class="gong-ring"></span>' : ''}<span class="${opts.star ? 'kpi-star-svg' : ''}" style="display:inline-flex">${ic(name)}</span></div>`;
  let lastSig = '', painted = false, stMqCleanup = null;
  signal?.addEventListener('abort', () => { stMqCleanup?.(); stMqCleanup = null; }, { once: true });

  const renderStats = (d, quiet) => {
    if (mySeq !== routeSeq) return;
    const t = d.total;
    const sig = JSON.stringify([d.list.length, t.revenue, t.guests, t.tables, d.list[0]?.date, d.list[0]?.revenue, d.list.at(-1)?.date]);
    if (painted && sig === lastSig) return;
    lastSig = sig;

    const byDayMap = d.list.reduce((o, r) => {
      const it = (o[r.date] ||= { label: dmy(r.date), date: r.date, rev: 0, guests: 0, tables: 0 });
      it.rev += r.revenue || 0;
      it.guests += r.guests || 0;
      it.tables += r.tables || 0;
      return o;
    }, {});
    const byDay = Object.values(byDayMap).sort((a, b) => a.date.localeCompare(b.date));
    const daysCount = byDay.length;
    const div = (a, b, r = 0) => a != null && b ? (Math.round(a / b * 10 ** r) / 10 ** r) : null;
    const avgRevDay = daysCount ? Math.round((t.revenue || 0) / daysCount) : null;
    const avgGuestsDay = daysCount ? div(t.guests, daysCount, 1) : null;
    const guestsPerTable = div(t.guests, t.tables, 1);
    const perTableRev = div(t.revenue, t.tables);

    const topList = key => {
      const counts = d.list.reduce((o, r) => { if (r[key]) o[r[key]] = (o[r[key]] || 0) + 1; return o; }, {});
      const sum = Object.values(counts).reduce((a, b) => a + b, 0);
      return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name, count]) => ({
        name, count, pct: sum ? Math.round((count / sum) * 100) : 0,
      }));
    };
    const crowdTop = topList('crowd');
    const genderTop = topList('gender');
    const renderTopBars = (items, emptyTxt) => items.length
      ? `<div class="st-rank-list">${items.map((it, idx) => `<div class="st-rank-row">
          <div class="st-rank-head"><span class="st-rank-name"><span class="st-rank-idx">${idx + 1}</span>${esc(it.name)}</span><span class="st-rank-val tabular-nums"><strong>${it.pct}%</strong> · ${it.count} ngày</span></div>
          <div class="st-rank-track"><span class="st-rank-fill is-r${idx + 1}" style="width:${Math.max(8, it.pct)}%"></span></div>
        </div>`).join('')}</div>`
      : `<div class="text-xs ink-dim" style="padding:6px 0">${emptyTxt}</div>`;

    const chartSpec = tab => {
      if (tab === 'guests') {
        const series = byDay.map(x => ({ label: x.label, date: x.date, v: x.guests }));
        const peak = series.reduce((m, x) => (x.v > (m?.v ?? -1) ? x : m), null);
        return {
          series, fmt: num, fullFmt: v => `${num(v)} khách`,
          peakTxt: peak && peak.v > 0 ? `${dow(peak.date)} ${peak.label} · ${num(peak.v)} khách` : '—',
          avgTxt: avgGuestsDay != null ? `${f1(avgGuestsDay)} khách/ngày` : '—',
        };
      }
      if (tab === 'tables') {
        const series = byDay.map(x => ({ label: x.label, date: x.date, v: x.tables }));
        const peak = series.reduce((m, x) => (x.v > (m?.v ?? -1) ? x : m), null);
        const avgTb = daysCount ? div(t.tables, daysCount, 1) : null;
        return {
          series, fmt: num, fullFmt: v => `${num(v)} bàn`,
          peakTxt: peak && peak.v > 0 ? `${dow(peak.date)} ${peak.label} · ${num(peak.v)} bàn` : '—',
          avgTxt: avgTb != null ? `${f1(avgTb)} bàn/ngày` : '—',
        };
      }
      const series = byDay.map(x => ({ label: x.label, date: x.date, v: x.rev }));
      const peak = series.reduce((m, x) => (x.v > (m?.v ?? -1) ? x : m), null);
      return {
        series, fmt: tr, fullFmt: vnd,
        peakTxt: peak && peak.v > 0 ? `${dow(peak.date)} ${peak.label} · ${tr(peak.v)}` : '—',
        avgTxt: avgRevDay != null ? `${tr(avgRevDay)}/ngày` : '—',
      };
    };
    const buildChartHtml = tab => {
      const sp = chartSpec(tab);
      return `<div class="st-chart-meta">
        <span class="st-meta-chip is-gold">${SPARK_ICON()}<span>Đỉnh: <strong class="tabular-nums">${sp.peakTxt}</strong></span></span>
        <span class="st-meta-chip"><span>Trung bình: <strong class="tabular-nums">${sp.avgTxt}</strong></span></span>
      </div>${barChart3D(sp.series, { fmt: sp.fmt, fullFmt: sp.fullFmt })}`;
    };

    const money = v => v == null ? '—' : vnd(v), rowKey = r => `${r.branch_id}|${r.date}`;
    const brTotalRev = d.by_branch.reduce((s, b) => s + (b.revenue || 0), 0);
    const showBr = showBranchCol();

    el.innerHTML = `
      <div class="bk-hero-banner st-hero-banner stagger-item">
        <div class="bk-hero-left">
          <span class="bk-hero-crest st-hero-crest" aria-hidden="true">${ic('trend')}</span>
          <div class="bk-hero-copy">
            <h1 class="page-h1 bk-hero-h1" aria-label="Thống kê khách">${revealChars('Thống kê khách')}</h1>
            <div class="st-hero-range">${rb.html}</div>
          </div>
        </div>
        <div class="st-hero-actions">
          <button class="sm btn-secondary" id="xl">${ic('upload')}<span>Xuất Excel</span></button>
          ${me.user.role === 'quanly' ? `<button class="sm btn-secondary" id="imp">${ic('upload')}<span>Nhập Excel</span></button>` : ''}
          <button class="sm primary" data-magnetic id="add"><span class="mag-inner">${ic('plus')}<span>Nhập ngày</span></span></button>
        </div>
      </div>

      <div class="st-kpi-grid">
        <div data-tilt-3d class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card kpi-tone-crimson">
          <span class="kpi-cap-line" aria-hidden="true"></span>
          <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.14" viewBox="0 0 100 100" fill="none" stroke="#E8BE67" stroke-width="1.8"><circle cx="50" cy="50" r="34"/><rect x="38" y="38" width="24" height="24" rx="3"/></svg>
          <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl">Doanh thu</div><div data-count="${t.revenue || 0}" data-kind="vnd" class="st-kpi-val kpi-num-gold">${vnd(t.revenue)}</div></div>${stMed('cash', 'kpi-medallion-crimson')}</div>
          <div class="kpi-foot"><span class="tabular-nums">TB <strong class="text-gold">${avgRevDay ? tr(avgRevDay) + '/ngày' : '—'}</strong></span><span class="kpi-dot" aria-hidden="true">·</span><span class="tabular-nums">${daysCount} ngày</span></div>
        </div>

        <div data-tilt-3d class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card kpi-tone-jade">
          <span class="kpi-cap-line" aria-hidden="true"></span>
          <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.15" viewBox="0 0 100 100" fill="none" stroke="#2DC997" stroke-width="1.8"><circle cx="38" cy="36" r="12"/><circle cx="64" cy="40" r="10"/><path d="M18 76c2-14 14-20 20-20s18 6 20 20M54 76c1-10 8-15 14-15s13 5 14 15"/></svg>
          <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl" style="color:var(--jade-hi)">Số khách</div><div data-count="${t.guests || 0}" data-kind="num" class="st-kpi-val kpi-num-jade">${num(t.guests)}</div></div>${stMed('users', 'kpi-medallion-jade')}</div>
          <div class="kpi-foot"><span class="tabular-nums">TB <strong class="text-jade">${avgGuestsDay != null ? f1(avgGuestsDay) + ' khách/ngày' : '—'}</strong></span></div>
        </div>

        <div data-tilt-3d class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card kpi-tone-gold">
          <span class="kpi-cap-line" aria-hidden="true"></span>
          <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.14" viewBox="0 0 100 100" fill="none" stroke="#E8BE67" stroke-width="1.8"><rect x="18" y="34" width="64" height="14" rx="4"/><path d="M28 48v28M72 48v28M44 48v16M56 48v16"/></svg>
          <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl">Lượt bàn</div><div data-count="${t.tables || 0}" data-kind="num" class="st-kpi-val kpi-num-gold">${num(t.tables)}</div></div>${stMed('table', 'kpi-medallion-gold')}</div>
          <div class="kpi-foot"><span class="tabular-nums">${guestsPerTable ? `<strong class="text-gold">${f1(guestsPerTable)}</strong> khách/bàn` : 'Chưa có số bàn'}</span>${perTableRev ? `<span class="kpi-dot" aria-hidden="true">·</span><span class="tabular-nums">${tr(perTableRev)}/bàn</span>` : ''}</div>
        </div>

        <div data-tilt-3d class="stagger-item card-interactive card-media-frame spotlight-card plaque-tet kpi-card kpi-tone-amber">
          <span class="kpi-cap-line" aria-hidden="true"></span>
          <svg class="kpi-bg-wm card-media-zoom" style="opacity:0.15" viewBox="0 0 100 100" fill="none" stroke="#F5A623" stroke-width="1.8"><circle cx="50" cy="24" r="14"/><circle cx="75" cy="42" r="14"/><circle cx="65" cy="72" r="14"/><circle cx="35" cy="72" r="14"/><circle cx="25" cy="42" r="14"/><circle cx="50" cy="50" r="9"/></svg>
          <div class="kpi-top"><div class="tilt-pop"><div class="kpi-lbl" style="color:var(--amber-hi)">DT / khách</div><div data-count="${t.per_guest_rev || 0}" data-kind="vnd" class="st-kpi-val kpi-num-gold">${t.per_guest_rev ? vnd(t.per_guest_rev) : '—'}</div></div>${stMed('star', 'kpi-medallion-amber', { star: true })}</div>
          <div class="kpi-foot"><span class="tabular-nums">DT/bàn: <strong class="text-gold">${perTableRev ? vnd(perTableRev) : '—'}</strong></span></div>
        </div>
      </div>

      <div class="st-insight-grid mb-4">
        <section class="panel-flat spotlight-card st-insight-card stagger-item">
          <div class="st-insight-head">
            <span class="st-insight-ico">${ic('users')}</span>
            <div><h3 class="mb-0">Phần đông khách</h3><div class="text-xs ink-dim">Top nhóm khách ghé Kẻng trong kỳ</div></div>
          </div>
          ${renderTopBars(crowdTop, 'Chưa có ghi nhận nhóm khách.')}
        </section>
        <section class="panel-flat spotlight-card st-insight-card stagger-item">
          <div class="st-insight-head">
            <span class="st-insight-ico is-gold">${ic('chart')}</span>
            <div><h3 class="mb-0">Tỉ lệ nam / nữ</h3><div class="text-xs ink-dim">Cơ cấu thực khách theo ca trực</div></div>
          </div>
          ${renderTopBars(genderTop, 'Chưa có ghi nhận tỉ lệ nam/nữ.')}
        </section>
      </div>

      <div class="${d.by_branch.length > 1 ? 'stats-split-grid' : ''} mb-4">
        <section data-scroll-scrub="unfold" class="panel-flat spotlight-card st-stage-card stagger-item">
          <div class="st-stage-head">
            <div class="st-stage-title-wrap">
              <span class="fb-fan-emblem">${MAI_ICON()}</span>
              <div><h2 class="mb-0">Diễn biến theo ngày</h2><div class="text-xs ink-muted tabular-nums">${daysCount} ngày có ghi nhận doanh thu</div></div>
            </div>
            <div class="pill-track st-chart-pills" data-pill-group="stChart">
              ${[['rev', 'Doanh thu'], ['guests', 'Khách'], ['tables', 'Bàn']].map(([k, l]) => `<button type="button" data-sttab="${k}" data-pill-active="${stChartTab === k}" class="pill-btn ${stChartTab === k ? 'on' : ''}">${l}</button>`).join('')}
            </div>
          </div>
          <div id="stChartStage">${buildChartHtml(stChartTab)}</div>
        </section>

        ${d.by_branch.length > 1 ? `<section data-scroll-scrub="unfold" class="panel-flat spotlight-card st-stage-card stagger-item">
          <div class="st-stage-head">
            <div class="st-stage-title-wrap">
              <span class="fb-fan-emblem">${ic('store')}</span>
              <div><h2 class="mb-0">So sánh chi nhánh</h2><div class="text-xs ink-muted">Tỉ trọng doanh thu &amp; hiệu suất bàn</div></div>
            </div>
            <span class="fb-sv-count tabular-nums">${d.by_branch.length} chi nhánh</span>
          </div>
          <div class="st-br-list">
            ${d.by_branch.map((b, i) => {
              const share = brTotalRev ? Math.round(((b.revenue || 0) / brTotalRev) * 100) : 0;
              const brTone = `is-br-${(i % 3) + 1}`;
              return `<div class="st-br-item">
                <div class="st-br-top">
                  <div class="st-br-name-wrap"><span class="bk-branch-tag ${brTone}"><span class="bk-branch-dot" aria-hidden="true"></span>${esc(b.name)}</span><span class="st-br-share tabular-nums">${share}%</span></div>
                  <strong class="text-gold tabular-nums st-br-rev">${vnd(b.revenue)}</strong>
                </div>
                <div class="st-rank-track"><span class="st-rank-fill is-r${(i % 3) + 1}" style="width:${Math.max(6, share)}%"></span></div>
                <div class="st-br-sub tabular-nums">
                  <span><strong>${num(b.guests)}</strong> khách</span>
                  <span class="kpi-dot" aria-hidden="true">·</span>
                  <span><strong>${num(b.tables)}</strong> bàn</span>
                  <span class="kpi-dot" aria-hidden="true">·</span>
                  <span>DT/khách: <strong class="text-gold">${money(b.per_guest_rev)}</strong></span>
                </div>
              </div>`;
            }).join('')}
          </div>
          <div class="branch-vignette-grid">${d.by_branch.slice(0, 2).map((b, i) => `<button type="button" data-tilt-3d data-stat-br="${b.id}" class="card-interactive br-vig-card" style="padding:0;cursor:pointer;text-align:left">${branchVigSvg(i, b.name, true)}<div class="br-vig-body" style="padding:10px 12px"><div class="flex-between" style="width:100%;gap:6px"><strong class="br-vig-name" style="font-size:14.5px">${esc(b.name.replace(/^Kẻng\s+BBQ\s+/i, ''))}</strong><span class="br-vig-go">Xem chi tiết ${ARR()}</span></div></div></button>`).join('')}</div>
        </section>` : ''}
      </div>

      <section class="panel-flat st-daily-panel">
        <div class="st-daily-head">
          <div class="st-stage-title-wrap">
            <span class="fb-fan-emblem">${ic('calendar')}</span>
            <div><h2 class="mb-0">Chi tiết theo ngày</h2><div class="text-xs ink-muted tabular-nums" id="stDailySub">${d.list.length} bản ghi</div></div>
          </div>
          <div class="st-daily-controls">
            <div class="search-wrap"><span class="s-ico">${ic('search')}</span><input id="stSearchInput" type="search" enterkeyhint="search" value="${esc(stSearch)}" placeholder="Tìm ngày, nhóm khách..."></div>
            <div class="pill-track" data-pill-group="stSort">
              ${[['date', 'Mới nhất'], ['rev', 'Doanh thu'], ['guests', 'Đông khách']].map(([k, l]) => `<button type="button" data-stsort="${k}" data-pill-active="${stSort === k}" class="pill-btn ${stSort === k ? 'on' : ''}">${l}</button>`).join('')}
            </div>
          </div>
        </div>
        <div class="table-wrap st-table-wrap"><table class="fb-sv-table st-daily-table"><thead><tr><th>Ngày</th>${showBr ? '<th>Chi nhánh</th>' : ''}<th class="num">Doanh thu</th><th class="num">Bàn</th><th class="num">Khách</th><th>Nam/nữ</th><th>Phần đông</th><th class="num">DT/bàn</th><th class="num">DT/khách</th><th></th></tr></thead>
          <tbody id="statDailyBody"></tbody></table></div>
        <div id="statDailyCards" class="st-daily-cards"></div>
        <div id="stMoreWrap"></div>
      </section>`;

    rb.bind();
    syncAllSlidingPills(el);

    $$('[data-sttab]', el).forEach(btn => btn.onclick = () => {
      const next = btn.dataset.sttab;
      if (next === stChartTab) return;
      stChartTab = next;
      $$('[data-sttab]', el).forEach(b => { const on = b.dataset.sttab === stChartTab; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
      syncAllSlidingPills(el);
      const stage = $('#stChartStage', el);
      stage.innerHTML = buildChartHtml(stChartTab);
      triggerVisualsNow(stage);
    });

    const find = k => d.list.find(r => rowKey(r) === k);
    let statsExpanded = false;
    const bindRowActions = root => {
      $$('[data-se]', root).forEach(b => b.onclick = () => statForm(find(b.dataset.se), d, redraw));
      $$('[data-x]', root).forEach(b => b.onclick = safe(async () => {
        const r = find(b.dataset.x);
        if (!await tetConfirm({ title: 'Xóa số liệu ngày', message: `Bạn có chắc muốn xóa số liệu ngày ${dmyFull(r.date)}?`, confirmLabel: 'Xóa số liệu', danger: true })) return;
        await post('/api/stats/delete', { branch_id: r.branch_id, date: r.date });
        toast('Đã xóa');
        redraw();
      }));
    };

    const mqSt = window.matchMedia('(max-width: 1120px)');
    const renderStatRows = () => {
      const qTxt = stSearch.trim().toLowerCase();
      const filtered = d.list.filter(r => {
        if (!qTxt) return true;
        const hay = `${dow(r.date)} ${dmy(r.date)} ${dmyFull(r.date)} ${r.branch || ''} ${r.gender || ''} ${r.crowd || ''}`.toLowerCase();
        return hay.includes(qTxt);
      });
      const sorted = [...filtered].sort((a, b) => {
        if (stSort === 'rev') return (b.revenue || 0) - (a.revenue || 0);
        if (stSort === 'guests') return (b.guests || 0) - (a.guests || 0);
        return b.date.localeCompare(a.date);
      });
      const shown = statsExpanded ? sorted : sorted.slice(0, 15);
      const subEl = $('#stDailySub', el);
      if (subEl) subEl.textContent = qTxt ? `${filtered.length} / ${d.list.length} bản ghi` : `${d.list.length} bản ghi`;

      const body = $('#statDailyBody', el), cards = $('#statDailyCards', el);
      if (!mqSt.matches) {
        if (cards) cards.innerHTML = '';
        if (body) {
          body.innerHTML = shown.map(r => {
            const dw = dow(r.date), isWknd = dw === 'T7' || dw === 'CN';
            const brToneCls = r.branch_id ? `is-br-${((Number(r.branch_id) - 1) % 3) + 1}` : '';
            return `<tr class="row-scroll-item">
              <td class="tabular-nums st-date-cell"><span class="st-dow ${isWknd ? 'is-wknd' : ''}">${dw}</span><strong>${dmy(r.date)}</strong></td>
              ${showBr ? `<td><span class="bk-branch-tag ${brToneCls}"><span class="bk-branch-dot" aria-hidden="true"></span>${esc(r.branch)}</span></td>` : ''}
              <td class="num text-gold fw-bold tabular-nums">${money(r.revenue)}</td>
              <td class="num tabular-nums">${r.tables ?? '—'}</td>
              <td class="num tabular-nums">${r.guests ?? '—'}</td>
              <td>${r.gender ? `<span class="st-demo-chip">${esc(r.gender)}</span>` : '<span class="ink-dim">—</span>'}</td>
              <td>${r.crowd ? `<span class="st-demo-chip is-gold">${esc(r.crowd)}</span>` : '<span class="ink-dim">—</span>'}</td>
              <td class="num tabular-nums ink-muted">${money(div(r.revenue, r.tables))}</td>
              <td class="num tabular-nums text-gold">${money(div(r.revenue, r.guests))}</td>
              <td style="white-space:nowrap;text-align:right"><button class="sm btn-secondary" data-se="${rowKey(r)}">${ic('pencil')}<span>Sửa</span></button> <button class="sm danger" data-x="${rowKey(r)}" aria-label="Xóa">${ic('trash')}</button></td>
            </tr>`;
          }).join('') || `<tr><td colspan="${showBr ? 10 : 9}" class="empty">Chưa có số liệu phù hợp.</td></tr>`;
          bindRowActions(body);
        }
      } else {
        if (body) body.innerHTML = '';
        if (cards) {
          cards.innerHTML = shown.length ? shown.map(r => {
            const dw = dow(r.date), isWknd = dw === 'T7' || dw === 'CN';
            const brToneCls = r.branch_id ? `is-br-${((Number(r.branch_id) - 1) % 3) + 1}` : '';
            return `<article class="st-mcard">
              <div class="st-mcard-top">
                <div class="st-mcard-date"><span class="st-dow ${isWknd ? 'is-wknd' : ''}">${dw}</span><strong>${dmyFull(r.date)}</strong>${showBr && r.branch ? `<span class="bk-branch-tag ${brToneCls}"><span class="bk-branch-dot" aria-hidden="true"></span>${esc(r.branch)}</span>` : ''}</div>
                <strong class="st-mcard-rev tabular-nums">${money(r.revenue)}</strong>
              </div>
              <div class="st-mcard-grid">
                <div class="st-mcard-cell"><span>Khách</span><strong class="tabular-nums">${r.guests ?? '—'}</strong></div>
                <div class="st-mcard-cell"><span>Bàn</span><strong class="tabular-nums">${r.tables ?? '—'}</strong></div>
                <div class="st-mcard-cell"><span>DT/bàn</span><strong class="tabular-nums">${div(r.revenue, r.tables) != null ? tr(div(r.revenue, r.tables)) : '—'}</strong></div>
                <div class="st-mcard-cell"><span>DT/khách</span><strong class="tabular-nums text-gold">${div(r.revenue, r.guests) != null ? tr(div(r.revenue, r.guests)) : '—'}</strong></div>
              </div>
              <div class="st-mcard-foot">
                <div class="st-mcard-tags">
                  ${r.crowd ? `<span class="st-demo-chip is-gold">${esc(r.crowd)}</span>` : ''}
                  ${r.gender ? `<span class="st-demo-chip">${esc(r.gender)}</span>` : ''}
                </div>
                <div class="st-mcard-acts">
                  <button class="sm btn-secondary" data-se="${rowKey(r)}">${ic('pencil')}<span>Sửa</span></button>
                  <button class="sm danger" data-x="${rowKey(r)}" aria-label="Xóa">${ic('trash')}</button>
                </div>
              </div>
            </article>`;
          }).join('') : `<div style="padding:14px">${moonGateEmptyHtml('Chưa có số liệu', qTxt ? 'Không tìm thấy ngày khớp bộ lọc.' : 'Bấm "Nhập ngày" để ghi nhận doanh thu và lượng khách.')}</div>`;
          bindRowActions(cards);
        }
      }

      const moreWrap = $('#stMoreWrap', el);
      if (moreWrap) {
        moreWrap.innerHTML = sorted.length > 15 ? `<div class="dash-bk-more"><button type="button" id="toggleAllStatsBtn" class="sm btn-secondary dash-bk-more-btn ${statsExpanded ? 'is-open' : ''}">${MAI_ICON()}<span>${statsExpanded ? 'Thu gọn danh sách' : `Xem thêm ${sorted.length - 15} ngày`}</span><span class="exp-chev">${CHEV_D()}</span></button></div>` : '';
        $('#toggleAllStatsBtn', moreWrap)?.addEventListener('click', () => {
          statsExpanded = !statsExpanded;
          renderStatRows();
        });
      }
    };
    stMqCleanup?.();
    const onMqSt = () => {
      if (mySeq !== routeSeq || !$('#statDailyBody', el)) { stMqCleanup?.(); stMqCleanup = null; return; }
      renderStatRows();
    };
    mqSt.addEventListener?.('change', onMqSt);
    stMqCleanup = () => mqSt.removeEventListener?.('change', onMqSt);
    renderStatRows();

    $$('[data-stsort]', el).forEach(btn => btn.onclick = () => {
      const next = btn.dataset.stsort;
      if (next === stSort) return;
      stSort = next;
      $$('[data-stsort]', el).forEach(b => { const on = b.dataset.stsort === stSort; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
      syncAllSlidingPills(el);
      renderStatRows();
    });
    let stSrT = 0;
    $('#stSearchInput', el)?.addEventListener('input', e => {
      stSearch = e.target.value;
      clearTimeout(stSrT);
      stSrT = setTimeout(renderStatRows, 90);
    });

    $('#add', el).onclick = () => statForm({ date: today() }, d, redraw);
    $('#imp', el)?.addEventListener('click', () => statImport(redraw));
    $$('[data-stat-br]', el).forEach(btn => btn.onclick = () => {
      localStorage.setItem('nv-branch', btn.dataset.statBr); syncBranchBar(); redraw();
    });
    $('#xl', el).onclick = safe(async e => {
      const btn = e.currentTarget;
      btn.classList.add('btn-export-sweep');
      const r = btn.getBoundingClientRect();
      const { buildXlsx } = await import('/xlsx-lite.js');
      const cols = [['Ngày', 'text'], ['Chi nhánh', 'text'], ['Doanh thu', 'int'], ['Số lượt bàn', 'int'], ['Số lượng khách', 'int'], ['Tỉ lệ nam/nữ', 'text'], ['Phần đông khách', 'text']];
      download(new Blob([buildXlsx([{ name: 'Thong_ke_khach', columns: cols.map(([label, type]) => ({ label, type })), header: cols.map(c => c[0]), rows: d.list.map(r => [dmyFull(r.date), r.branch, r.revenue ?? '', r.tables ?? '', r.guests ?? '', r.gender, r.crowd]) }])], { type: XLSX_T }), `keng-kh_thong-ke-khach_${rb.from}_${rb.to}.xlsx`);
      SoundFX.spark();
      FW.burst(r.left + r.width / 2, r.top + r.height / 2, 0.65);
      setTimeout(() => btn.classList.remove('btn-export-sweep'), 420);
    });
    animateView(el, { quiet: quiet || painted, routeId: 'thong-ke' });
    painted = true;
  };

  activeRedraw = redraw;
  await swrGet(`/api/stats?from=${rb.from}&to=${rb.to}`, { freshMs: 10_000, signal, onData: d => renderStats(d, painted) });
}

// ================= CÀI ĐẶT =================
async function caiDat(el, mySeq = routeSeq, signal) {
  stopLive();
  const svPath = `/api/survey?from=${addDays(today(), -29)}&to=${today()}&limit=1`;
  let lastD = null, lastSv = null, lastSig = '', painted = false;
  const renderCd = () => {
    if (mySeq !== routeSeq || !lastD) return;
    const d = lastD, sv = lastSv;
    const sig = JSON.stringify([d.branches, d.sheet_names, sv?.fetched_at || '', sv?.error || '']);
    if (painted && sig === lastSig) return;
    lastSig = sig;
    const prefs = getTetPrefs();
    const perf = getPerfInfo();
    const tierLabel = { cinema: 'Cinema 3D', balanced: 'Cân bằng', lite: 'Tối giản', minimal: 'Tối giản' }[prefs.fxLevel || perf.tier] || 'Cinema 3D';
    const fpsLbl = perf.fps ? `${perf.fps}fps · ${tierLabel}` : tierLabel;
    const maiLbl = prefs.maiIntensity === 0 ? 'Tắt' : prefs.maiIntensity <= 30 ? `Nhẹ ${prefs.maiIntensity}%` : prefs.maiIntensity <= 70 ? `${prefs.maiIntensity}%` : `Rực rỡ ${prefs.maiIntensity}%`;
    const svOk = sv && !sv.error;
    el.innerHTML = `
      <div class="page-head-tet"><h1 class="page-h1" aria-label="Cài đặt">${revealChars('Cài đặt')}</h1></div>
      <section data-scroll-scrub="unfold" class="panel-flat spotlight-card stagger-item mb-4 stack-3" style="padding:20px">
        <div class="flex-between">
          <h2 class="mb-0">Khảo sát khách (Google Sheet)</h2>
          <span class="badge ${svOk ? 'ok' : 'warn'}">${svOk ? 'Đã kết nối' : 'Chưa đồng bộ'}</span>
        </div>
        <div class="text-xs ink-muted tabular-nums" id="setSvMeta">Cập nhật: <strong class="ink-main">${sv?.fetched_at ? hm(sv.fetched_at) : '—'}</strong>${sv?.error ? ` · <span class="text-coral">${esc(sv.error)}</span>` : ''}</div>
        <div><button type="button" id="setSyncSvBtn" class="sm btn-secondary">${ic('undo')} Tải lại dữ liệu khảo sát</button></div>
      </section>
      <section data-scroll-scrub="unfold" class="panel-flat spotlight-card stagger-item mb-4" style="padding:20px">
        <h2 class="mb-3">Ghép tên chi nhánh trong Sheet</h2>
        <div class="table-wrap"><table><thead><tr><th>Chi nhánh</th><th>Tên trong Google Sheet</th></tr></thead><tbody>${d.branches.map(b => `<tr><td><strong>${esc(b.name)}</strong></td><td><select data-b="${b.id}"><option value="">Tự nhận theo tên chi nhánh</option>${d.sheet_names.map(n => `<option ${b.sheet_name === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>
      </section>
      ${maiDivider('Hiệu ứng & Âm thanh')}
      <section data-scroll-scrub="unfold" class="panel-flat spotlight-card stagger-item stack-3" style="padding:20px">
        <div class="flex-between">
          <div class="flex-row"><h2 class="mb-0">Hiệu ứng Tết &amp; Âm thanh</h2><span class="perf-badge tabular-nums">${esc(fpsLbl)}</span></div>
          <button type="button" id="replayBtn" class="sm btn-secondary">${SPARK_ICON()}<span>Xem lại khai màn</span></button>
        </div>
        <div class="dlg-switch-box" style="margin:0">
          <div class="text-xs fw-bold ink-main">Hoa mai &amp; Hoa đào rơi</div>
          <div class="keng-slider-wrap" style="--pct:${prefs.maiIntensity}%">
            <span id="maiBubble" class="slider-bubble">${maiLbl}</span>
            <input id="maiSlider" type="range" min="0" max="100" step="10" value="${prefs.maiIntensity}" class="keng-slider" aria-label="Hoa mai &amp; Hoa đào rơi">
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
              <input id="volSlider" type="range" min="0" max="100" step="1" value="${prefs.soundVolume}" class="keng-slider" aria-label="Âm lượng">
            </div>
          </div>
        </div>
        <div class="dlg-switch-box" style="margin:0">
          <div class="flex-between">
            <div>
              <div class="text-xs fw-bold ink-main">Mức độ hiệu ứng 3D &amp; Motion</div>
              <div class="text-xs ink-dim" style="margin-top:2px">Cinema 3D bật đầy đủ Lân 3D, không gian đèn lồng 3D, vật lý Verlet &amp; morphing</div>
            </div>
            <div class="pill-track" data-pill-group="fxLevel">
              ${[['cinema', 'Cinema 3D'], ['balanced', 'Cân bằng'], ['minimal', 'Tối giản']].map(([k, l]) => `<button type="button" data-fxlvl="${k}" data-pill-active="${prefs.fxLevel === k}" class="pill-btn ${prefs.fxLevel === k ? 'on' : ''}">${l}</button>`).join('')}
            </div>
          </div>
        </div>
      </section>`;

    $('#setSyncSvBtn', el)?.addEventListener('click', safe(async e => {
      const btn = e.currentTarget, orig = btn.innerHTML;
      btn.innerHTML = `<span class="spin-ico">${ic('undo')}</span><span>Đang đồng bộ...</span>`;
      try {
        const fresh = await api(svPath, { signal });
        lastSv = fresh;
        const meta = $('#setSvMeta', el);
        if (meta) meta.innerHTML = `Cập nhật: <strong class="ink-main">${fresh?.fetched_at ? hm(fresh.fetched_at) : '—'}</strong>`;
        btn.innerHTML = `<span class="text-jade" style="display:inline-flex;align-items:center;gap:5px">${ic('check')}Đã đồng bộ</span>`;
        const r = btn.getBoundingClientRect();
        FW.burst(r.left + r.width / 2, r.top + r.height / 2, 0.65);
        SoundFX.spark();
        toast('Đã tải lại dữ liệu khảo sát');
        setTimeout(() => { if (btn.isConnected) btn.innerHTML = orig; }, 1400);
      } catch (err) { btn.innerHTML = orig; throw err; }
    }));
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
      if (next) { SoundFX.preload(); SoundFX.gong(true); }
      toast(next ? 'Đã bật âm thanh' : 'Đã tắt âm thanh');
    };
    $$('[data-fxlvl]', el).forEach(btn => btn.onclick = () => {
      const next = btn.dataset.fxlvl;
      setFxLevel(next);
      $$('[data-fxlvl]', el).forEach(b => { const on = b.dataset.fxlvl === next; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
      syncAllSlidingPills(el);
      const lbl = { cinema: 'Cinema 3D', balanced: 'Cân bằng', minimal: 'Tối giản' }[next];
      toast(`Đã chuyển chế độ hiệu ứng: ${lbl}`);
    });
    $('#testGongBtn', el).onclick = e => {
      const r = e.currentTarget.getBoundingClientRect();
      SoundFX.gong(true);
      setTimeout(() => SoundFX.firework(true), 120);
      FW.rocket(r.left + r.width / 2, Math.max(80, r.top - 120));
      FW.burst(r.left + r.width / 2, r.top + r.height / 2, 0.85);
    };
    $('#replayBtn', el).onclick = () => replayOpeningCurtain();
    animateView(el, { quiet: painted, routeId: 'cai-dat' });
    painted = true;
  };
  await Promise.all([
    swrGet('/api/branch-map', { freshMs: 30_000, signal, onData: d => { lastD = d; renderCd(); } }),
    swrGet(svPath, { freshMs: 30_000, signal, onData: sv => { lastSv = sv; renderCd(); } }).catch(() => null),
  ]);
}

// ================= KHUNG TRANG, THANH CHI NHÁNH & ĐĂNG NHẬP =================
const ITEMS = [
  { id: 'tong-quan', label: 'Tổng quan', icon: 'grid', fn: tongQuan },
  { id: 'booking', label: 'Booking', icon: 'calendar', fn: booking },
  { id: 'feedback', label: 'Feedback khách', short: 'Feedback', icon: 'chat', fn: feedback },
  { id: 'thong-ke', label: 'Thống kê khách', short: 'Thống kê', icon: 'trend', fn: thongKe },
  { id: 'cai-dat', label: 'Cài đặt', icon: 'cog', fn: caiDat, chain: true },
];

let syncBranchBar = () => {};
let activeRedraw = null;

async function boot() {
  let cachedMe = null;
  try { cachedMe = JSON.parse(sessionStorage.getItem('me:v1') || 'null'); } catch {}
  const skipMe = !!(cachedMe?._ssoAt && Date.now() - cachedMe._ssoAt < 5000);
  if (cachedMe?._ssoAt) {
    const { _ssoAt, ...cleanMe } = cachedMe;
    cachedMe = cleanMe;
    try { sessionStorage.setItem('me:v1', JSON.stringify(cleanMe)); } catch {}
  }
  const preMeP = window.__meP;
  window.__meP = null;
  const freshP = skipMe ? null : (preMeP ? preMeP.then(d => d ?? api('/api/auth/session')) : api('/api/auth/session')).then(d => {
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
      if (loggingOut) return;
      if (!d?.user) { try { sessionStorage.removeItem('me:v1'); } catch {} clearSwr(); location.reload(); return; }
      if (d.user?.id !== data.user?.id || d.user?.role !== data.user?.role) location.reload();
    }).catch(e => {
      if (loggingOut) return;
      if (e?.status === 401) { try { sessionStorage.removeItem('me:v1'); } catch {} clearSwr(); location.reload(); }
      else toast('Mất kết nối tạm thời, đang giữ phiên hiện tại', true);
    });
  }
  me.user = data.user; me.chain = data.chain; me.branches = data.branches;
  setSwrUser(me.user?.id);
  document.addEventListener('pointerdown', e => {
    if (e.target?.closest?.('[data-logout]')) logoutArmAt = Date.now();
  }, true);
  bindNavPrefetch(a => {
    if (loggingOut || Date.now() - logoutArmAt < 800) return null;
    const id = a.dataset.id, [f, to] = rangeOf();
    if (id === 'tong-quan') return { apis: ['/api/dashboard?days=' + dashDays] };
    if (id === 'booking') { const [bf, bt] = bkDates(); return { apis: [`/api/bookings?from=${bf}&to=${bt}`] }; }
    if (id === 'feedback') return { apis: [fbTab === 'sv' ? `/api/survey?from=${f}&to=${to}&limit=50&offset=0` : `/api/feedback?from=${f}&to=${to}`] };
    if (id === 'thong-ke') return { apis: [`/api/stats?from=${f}&to=${to}`] };
    if (id === 'cai-dat') return { apis: ['/api/branch-map'] };
  });

  const items = ITEMS.filter(i => limited() ? ['booking', 'feedback', ...(me.user.role === 'lead' ? ['thong-ke'] : [])].includes(i.id) : (!i.chain || me.chain));
  const ids = new Set(items.map(i => i.id)), tabs = items.slice(0, 4), tabMid = Math.ceil(tabs.length / 2), noMore = items.length <= 4;
  const sideLink = i => `<a href="#/${i.id}" data-id="${i.id}"><span class="ic">${gi(i.icon)}</span><span class="lbl">${esc(i.label)}</span></a>`;
  const tabLink = i => `<a href="#/${i.id}" data-id="${i.id}"><span class="ic">${gi(i.icon)}</span><span class="lbl">${esc(i.short || i.label)}</span></a>`;
  const brand = `<a class="brand" href="#/"><span class="brand-seal"><img src="/favicon.svg" alt="Kẻng BBQ" class="brand-logo-img"></span><span><b>Kẻng BBQ</b><small>QL Khách Hàng</small></span><span class="sidebar-seal-tip">${esc(getShiftGreeting())}</span></a>`;
  const meHtml = `<span class="av" aria-hidden="true">${esc(initials(me.user.name))}</span><div style="min-width:0"><b>${esc(me.user.name)}</b><small>${esc(ROLE[me.user.role] || 'Quản lý')}${me.branches.length > 1 ? ` · ${me.branches.length} chi nhánh` : ''}</small></div>`;
  const sideOrn = `<svg class="side-ornament" viewBox="0 0 240 240" fill="none" aria-hidden="true">
    <circle cx="176" cy="148" r="68" stroke="#FDE078" stroke-opacity="0.34" stroke-width="1.2"/>
    <circle cx="176" cy="148" r="52" stroke="#FDE078" stroke-opacity="0.24" stroke-width="0.9" stroke-dasharray="4 5"/>
    <circle cx="176" cy="148" r="34" fill="#FDE078" opacity="0.1"/>
    <path d="M18 198 Q78 156 140 174 T236 154" stroke="#FDE078" stroke-opacity="0.4" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M44 176 Q82 146 116 150" stroke="#FDE078" stroke-opacity="0.32" stroke-width="1.3" stroke-linecap="round"/>
    <circle cx="116" cy="150" r="4.5" fill="#FDE078" opacity="0.5"/><circle cx="76" cy="162" r="3.5" fill="#FDE078" opacity="0.42"/>
    <circle cx="152" cy="170" r="3.2" fill="#FDE078" opacity="0.36"/>
    <path d="M16 218 Q84 202 152 216 T238 206" stroke="#FDE078" stroke-opacity="0.24" stroke-width="1.1"/>
  </svg>`;
  const sideLantern = `<div id="sidebarLanternWrap" class="side-lantern" aria-hidden="true"><svg width="42" height="72" viewBox="0 0 44 74" style="overflow:visible"><defs><radialGradient id="sbLG" cx="44%" cy="38%" r="60%"><stop offset="0%" stop-color="#FFFFF2"/><stop offset="30%" stop-color="#FFE174"/><stop offset="68%" stop-color="#DF2A2E"/><stop offset="100%" stop-color="#6B0710"/></radialGradient><radialGradient id="sbLH" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FFDA78" stop-opacity="0.68"/><stop offset="100%" stop-color="#FFDA78" stop-opacity="0"/></radialGradient><linearGradient id="sbCap" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#A66712"/><stop offset="50%" stop-color="#FFF5C4"/><stop offset="100%" stop-color="#8A520A"/></linearGradient></defs><g id="sidebarLanternGroup" style="transform-origin:22px 0px;"><path id="sidebarVerletCord" d="M 22 0 L 22 14" fill="none" stroke="#FDE078" stroke-width="1.5" stroke-linecap="round"/><g id="sidebarVerletLantern"><circle cx="22" cy="29" r="24" fill="url(#sbLH)" class="lantern-glow"/><rect x="15" y="13" width="14" height="3.2" rx="1.2" fill="url(#sbCap)"/><ellipse cx="22" cy="29" rx="10.5" ry="13.2" fill="url(#sbLG)" stroke="#FFF3BE" stroke-opacity="0.78" stroke-width="0.9"/><path d="M17.5 16.5c-3 7.5-3 17.5 0 25M26.5 16.5c3 7.5 3 17.5 0 25M22 16v26" fill="none" stroke="#FFF6CC" stroke-opacity="0.45" stroke-width="0.8"/><ellipse cx="18.2" cy="24" rx="2.8" ry="4.5" transform="rotate(-14 18.2 24)" fill="#FFFFFF" opacity="0.28"/><rect x="16" y="41.5" width="12" height="3" rx="1.1" fill="url(#sbCap)"/><circle cx="22" cy="46.2" r="2" fill="url(#sbCap)"/></g><path id="sidebarVerletTassel" d="M 22 44 L 22 62" fill="none" stroke="#E02D35" stroke-width="2.1" stroke-linecap="round"/></g></svg></div>`;
  const topbarLantern = `<span class="topbar-lantern" aria-hidden="true"><svg width="26" height="44" viewBox="0 0 44 74" style="overflow:visible"><defs><radialGradient id="tbLG" cx="44%" cy="38%" r="60%"><stop offset="0%" stop-color="#FFFFF2"/><stop offset="32%" stop-color="#FFE174"/><stop offset="70%" stop-color="#DF2A2E"/><stop offset="100%" stop-color="#6B0710"/></radialGradient><radialGradient id="tbLH" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FFDA78" stop-opacity="0.52"/><stop offset="100%" stop-color="#FFDA78" stop-opacity="0"/></radialGradient><linearGradient id="tbCap" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#A66712"/><stop offset="50%" stop-color="#FFF5C4"/><stop offset="100%" stop-color="#8A520A"/></linearGradient></defs><circle cx="22" cy="30" r="20" fill="url(#tbLH)"/><line x1="22" y1="0" x2="22" y2="14" stroke="#FDE078" stroke-width="1.8"/><rect x="15" y="13" width="14" height="3.2" rx="1.2" fill="url(#tbCap)"/><ellipse cx="22" cy="29" rx="10.5" ry="13.2" fill="url(#tbLG)" stroke="#FFF3BE" stroke-opacity="0.82" stroke-width="1"/><path d="M17.5 16.5c-3 7.5-3 17.5 0 25M26.5 16.5c3 7.5 3 17.5 0 25M22 16v26" fill="none" stroke="#FFF6CC" stroke-opacity="0.48" stroke-width="0.9"/><rect x="16" y="41.5" width="12" height="3" rx="1.1" fill="url(#tbCap)"/><circle cx="22" cy="46.2" r="2" fill="url(#tbCap)"/><line x1="22" y1="48" x2="22" y2="64" stroke="#E02D35" stroke-width="2.2" stroke-linecap="round"/></svg></span>`;
  const fabBtn = `<button type="button" class="fab-3d-add" data-add-bk aria-label="Thêm booking">${ic('plus')}</button>`;

  document.body.className = 'has-side' + (limited() ? ' limited' : '');
  document.body.innerHTML = `
    <aside class="side">${sideOrn}${sideLantern}<div class="side-head">${brand}<div class="side-badge">${MAI_ICON()}<span>Đêm Nướng Sum Vầy</span></div></div><div class="side-nav-wrap"><nav aria-label="Điều hướng chính"><span id="sidebarNavRail" aria-hidden="true"></span>${items.map(sideLink).join('')}</nav></div><div class="me">${meHtml}<div class="btns"><button class="sm" data-pw>${ic('key')}<span>Đổi MK</span></button><button class="sm" data-logout>${ic('logout')}<span>Đăng xuất</span></button></div></div></aside>
    <header class="topbar">${brand}${topbarLantern}<div class="top-act">${noMore ? `<button class="icon-btn" data-pw aria-label="Đổi mật khẩu">${ic('key')}</button>` : ''}<button class="icon-btn" data-logout aria-label="Đăng xuất">${ic('logout')}</button>${!noMore ? `<button class="icon-btn" data-pw aria-label="Đổi mật khẩu">${ic('key')}</button><a class="icon-btn" href="#/cai-dat" data-gear aria-label="Cài đặt">${ic('gear')}</a>` : ''}</div></header>
    <div id="branchBar" class="branch-bar"></div>
    <main id="view" aria-live="polite"></main>
    <nav class="tabbar" aria-label="Menu nhanh">${tabs.slice(0, tabMid).map(tabLink).join('')}${fabBtn}${tabs.slice(tabMid).map(tabLink).join('')}</nav>`;

  initTetAtmosphere();
  bindSidebarLanternSway();

  const topbarEl = $('.topbar');
  if (topbarEl && typeof ResizeObserver !== 'undefined') {
    let lastTopbarH = 0;
    new ResizeObserver(() => {
      const h = Math.round(topbarEl.getBoundingClientRect().height);
      if (h > 0 && h !== lastTopbarH) {
        lastTopbarH = h;
        document.documentElement.style.setProperty('--topbar-h', h + 'px');
      }
    }).observe(topbarEl);
  }
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt >= 15_000 && !loggingOut && !document.querySelector('dialog[open]')) {
      activeRedraw?.()?.catch?.(() => {});
    }
    hiddenAt = 0;
  });
  window.addEventListener('online', () => {
    if (!loggingOut && !document.querySelector('dialog[open]')) activeRedraw?.()?.catch?.(() => {});
  });

  const bar = $('#branchBar');
  syncBranchBar = () => {
    const cur = localStorage.getItem('nv-branch') || 'all';
    if (multi() && !me.branches.some(b => String(b.id) === cur)) localStorage.setItem('nv-branch', 'all');
    const activeCur = localStorage.getItem('nv-branch') || 'all';
    const existing = $$('[data-br-pill]', bar);
    if (multi() && existing.length) {
      existing.forEach(btn => {
        const on = btn.dataset.brPill === activeCur;
        btn.classList.toggle('on', on);
        btn.setAttribute('data-pill-active', String(on));
      });
      syncAllSlidingPills(bar);
      return;
    }
    const pills = multi()
      ? `<div class="pill-track" data-pill-group="branch">${[{ id: 'all', name: 'Cả chuỗi' }, ...me.branches].map(b => `<button type="button" data-br-pill="${b.id}" data-pill-active="${String(b.id) === activeCur}" class="pill-btn ${String(b.id) === activeCur ? 'on' : ''}">${esc(b.name)}</button>`).join('')}</div>`
      : `<span class="badge pill-decor">${esc(me.branches[0]?.name || 'Chi nhánh')}</span>`;
    const addBtnHtml = `<button type="button" data-add-bk class="primary bb-add-btn" data-magnetic><span class="mag-inner"><span class="bb-add-ico">${ic('plus')}</span><span>Thêm booking</span></span></button>`;
    bar.innerHTML = `<div class="bb-left"><span class="bb-label"><span class="bb-label-med">${MAI_ICON()}</span><span>Chi nhánh</span><span class="bb-label-sep" aria-hidden="true"></span></span>${pills}</div>${addBtnHtml}`;
    syncAllSlidingPills(bar);
    bindMagnetic(bar);
    $$('[data-br-pill]', bar).forEach(btn => btn.onclick = () => {
      if (btn.dataset.brPill === (localStorage.getItem('nv-branch') || 'all')) return;
      localStorage.setItem('nv-branch', btn.dataset.brPill);
      syncBranchBar();
      reloadInPlace();
    });
  };
  syncBranchBar();

  document.body.onclick = safe(async e => {
    const t = e.target.closest('[data-pw],[data-logout],[data-add-bk]');
    if (!t) return;
    if (t.hasAttribute('data-add-bk')) return form(null, () => activeRedraw ? activeRedraw() : route());
    if (t.hasAttribute('data-logout')) {
      loggingOut = true;
      ++routeSeq;
      removeEventListener('hashchange', route);
      stopLive(); routeAc?.abort(); clearAllClientCache();
      try { sessionStorage.removeItem('keng_tet_curtain'); } catch {}
      await post('/api/auth/logout');
      history.replaceState(null, '', '/');
      location.reload();
      return;
    }
    if (t.hasAttribute('data-pw')) changePassword();
  });

  let routeFirst = true, currentRouteId = items[0].id;
  async function reloadInPlace() {
    if (loggingOut) return;
    stopLive(); activeRedraw = null;
    const item = items.find(i => i.id === currentRouteId) || items[0];
    const mySeq = ++routeSeq;
    routeAc?.abort();
    routeAc = new AbortController();
    const view = $('#view');
    try { await item.fn(view, mySeq, routeAc.signal); }
    catch (e) { if (e?.name !== 'AbortError' && mySeq === routeSeq) view.innerHTML = `<div class="card empty">${esc(e.message)}</div>`; }
  }
  async function route() {
    if (loggingOut) return;
    stopLive(); cleanupViewMotion(); activeRedraw = null;
    let id = location.hash.replace(/^#\/?/, '').split('?')[0];
    const home = items[0].id; if (!ids.has(id)) { if (id) return (location.hash = '#/' + home); id = home; }
    currentRouteId = id;
    const nextIdx = items.findIndex(i => i.id === id);
    const forward = nextIdx >= prevRouteIdx;
    prevRouteIdx = Math.max(0, nextIdx);
    const mySeq = ++routeSeq;
    routeAc?.abort();
    routeAc = new AbortController();
    $$('[data-id]').forEach(a => a.classList.toggle('on', a.dataset.id === id));
    $('[data-gear]')?.classList.toggle('on', id === 'cai-dat');
    syncSidebarNavRail();
    setChapterRailVisible(id === 'tong-quan', id);
    const view = $('#view');
    const runPage = async () => {
      view.innerHTML = '<p class="ink-muted">Đang tải…</p>';
      try { await items.find(i => i.id === id).fn(view, mySeq, routeAc.signal); }
      catch (e) { if (e?.name !== 'AbortError' && mySeq === routeSeq) view.innerHTML = `<div class="card empty">${esc(e.message)}</div>`; }
      if (mySeq === routeSeq) scrollTo(0, 0);
    };
    if (routeFirst) { routeFirst = false; await runPage(); }
    else { await playRouteTransition(forward, view, runPage); }
  }
  addEventListener('hashchange', route);
  route();
}

function changePassword() {
  const d = openTetDialog(`<div class="modal-loading-bar" aria-hidden="true"></div>
    <div class="form-success-overlay" aria-hidden="true"><div class="success-seal-ring">${CHECK_SVG()}</div><div class="font-editorial text-gold" style="font-size:20px;font-weight:700">Đã cập nhật mật khẩu</div></div>
    <div class="sheet-handle" aria-hidden="true"></div>
    ${dlgHeadHtml('Đổi mật khẩu')}<form id="f" class="dlg-form-shell" novalidate><div class="dlg-scroll-body stack-3">
    <div><label for="a">Mật khẩu hiện tại<span class="req-star">*</span></label><input id="a" type="password" autocomplete="current-password" required></div>
    <div><label for="b">Mật khẩu mới<span class="req-star">*</span></label><input id="b" type="password" autocomplete="new-password" minlength="6" required></div></div>
    <div class="dlg-foot-row"><button type="button" class="btn-secondary" data-close>Hủy</button><button class="primary" data-magnetic id="pwSaveBtn"><span class="mag-inner">Lưu</span></button></div></form>`, 'dlg-sm dlg-flex');
  $('#f', d).onsubmit = safe(async e => {
    e.preventDefault();
    const aEl = $('#a', d), bEl = $('#b', d), saveBtn = $('#pwSaveBtn', d), origTxt = saveBtn.innerHTML;
    if (!aEl.value) { shakeField(aEl); toast('Vui lòng nhập mật khẩu hiện tại', true); return; }
    if (!bEl.value || bEl.value.length < 6) { shakeField(bEl); toast('Mật khẩu mới tối thiểu 6 ký tự', true); return; }
    saveBtn.innerHTML = `<span class="keng-spinner"></span><span>Đang lưu...</span>`;
    d.classList.add('is-submitting');
    try {
      await post('/api/auth/password', { old_password: aEl.value, new_password: bEl.value });
      d.classList.remove('is-submitting');
      $('.form-success-overlay', d)?.classList.add('is-visible');
      SoundFX.spark();
      await new Promise(r => setTimeout(r, 480));
      d.closeSmooth(); toast('Đã đổi mật khẩu');
    } catch (err) { d.classList.remove('is-submitting'); saveBtn.innerHTML = origTxt; throw err; }
  });
}

function renderAuth(hint) {
  clearAllClientCache();
  document.body.className = 'auth';
  const authLantern = (gid) => `<svg class="auth-lantern-svg" viewBox="0 0 60 112" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="${gid}" cx="45%" cy="40%" r="58%"><stop offset="0%" stop-color="#FFF6C4"/><stop offset="32%" stop-color="#F6A23C"/><stop offset="72%" stop-color="#C21C25"/><stop offset="100%" stop-color="#5E080E"/></radialGradient>
      <linearGradient id="${gid}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#9A6616"/><stop offset="50%" stop-color="#FFF2BC"/><stop offset="100%" stop-color="#8C580E"/></linearGradient>
    </defs>
    <circle cx="30" cy="48" r="24" fill="url(#${gid})" opacity="0.32"/>
    <line x1="30" y1="0" x2="30" y2="18" stroke="#E8BE67" stroke-width="1.4"/>
    <circle cx="30" cy="17" r="3" fill="#FCE9B8"/>
    <rect x="20" y="19" width="20" height="5" rx="2" fill="url(#${gid}g)"/>
    <path d="M17 24 C7 35, 7 61, 17 72 L43 72 C53 61, 53 35, 43 24 Z" fill="url(#${gid})" stroke="#F5D07A" stroke-width="1.3"/>
    <path d="M23 24 C17 37, 17 59, 23 72 M37 24 C43 37, 43 59, 37 72 M30 24 L30 72" stroke="#FCE9B8" stroke-width="0.8" opacity="0.52"/>
    <path d="M30 42 L32 46 L36 48 L32 50 L30 54 L28 50 L24 48 L28 46 Z" fill="#FFF3C4" opacity="0.9"/>
    <rect x="20" y="72" width="20" height="5" rx="2" fill="url(#${gid}g)"/>
    <circle cx="30" cy="80" r="2.6" fill="#E8BE67"/>
    <path d="M30 82 L30 107 M27.5 83 L26 104 M32.5 83 L34 104" stroke="#E63946" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M28.8 83 L28.4 105 M31.2 83 L31.6 105" stroke="#F5CA6B" stroke-width="0.85" stroke-linecap="round" opacity="0.85"/>
  </svg>`;
  const authMaiL = `<svg class="auth-branch-svg" viewBox="0 0 180 120" fill="none" aria-hidden="true">
    <path d="M-6 12 C34 18, 66 36, 108 42 C132 46, 152 36, 172 26" stroke="#7E4E24" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M48 26 C66 12, 88 8, 110 14" stroke="#7E4E24" stroke-width="1.8" stroke-linecap="round"/>
    <g fill="#F8CD5C" stroke="#FFF2B8" stroke-width="0.5">
      <g transform="translate(38 22) scale(0.95)"><circle cx="0" cy="-6" r="4.4"/><circle cx="5.7" cy="-1.9" r="4.4"/><circle cx="3.5" cy="4.9" r="4.4"/><circle cx="-3.5" cy="4.9" r="4.4"/><circle cx="-5.7" cy="-1.9" r="4.4"/><circle cx="0" cy="0" r="2.5" fill="#B81D24" stroke="none"/></g>
      <g transform="translate(96 14) scale(0.78)"><circle cx="0" cy="-6" r="4.4"/><circle cx="5.7" cy="-1.9" r="4.4"/><circle cx="3.5" cy="4.9" r="4.4"/><circle cx="-3.5" cy="4.9" r="4.4"/><circle cx="-5.7" cy="-1.9" r="4.4"/><circle cx="0" cy="0" r="2.5" fill="#B81D24" stroke="none"/></g>
      <g transform="translate(104 42) scale(1)"><circle cx="0" cy="-6" r="4.4"/><circle cx="5.7" cy="-1.9" r="4.4"/><circle cx="3.5" cy="4.9" r="4.4"/><circle cx="-3.5" cy="4.9" r="4.4"/><circle cx="-5.7" cy="-1.9" r="4.4"/><circle cx="0" cy="0" r="2.5" fill="#B81D24" stroke="none"/></g>
      <g transform="translate(154 30) scale(0.72)"><circle cx="0" cy="-6" r="4.4"/><circle cx="5.7" cy="-1.9" r="4.4"/><circle cx="3.5" cy="4.9" r="4.4"/><circle cx="-3.5" cy="4.9" r="4.4"/><circle cx="-5.7" cy="-1.9" r="4.4"/><circle cx="0" cy="0" r="2.5" fill="#B81D24" stroke="none"/></g>
    </g>
  </svg>`;
  const authDaoR = `<svg class="auth-branch-svg" viewBox="0 0 180 120" fill="none" aria-hidden="true">
    <path d="M186 12 C146 18, 114 36, 72 42 C48 46, 28 36, 8 26" stroke="#72422B" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M132 26 C114 12, 92 8, 70 14" stroke="#72422B" stroke-width="1.8" stroke-linecap="round"/>
    <g fill="#F8A8BC" stroke="#FFE6ED" stroke-width="0.5">
      <g transform="translate(142 22) scale(0.95)"><circle cx="0" cy="-6" r="4.4"/><circle cx="5.7" cy="-1.9" r="4.4"/><circle cx="3.5" cy="4.9" r="4.4"/><circle cx="-3.5" cy="4.9" r="4.4"/><circle cx="-5.7" cy="-1.9" r="4.4"/><circle cx="0" cy="0" r="2.5" fill="#F6C84C" stroke="none"/></g>
      <g transform="translate(84 14) scale(0.78)"><circle cx="0" cy="-6" r="4.4"/><circle cx="5.7" cy="-1.9" r="4.4"/><circle cx="3.5" cy="4.9" r="4.4"/><circle cx="-3.5" cy="4.9" r="4.4"/><circle cx="-5.7" cy="-1.9" r="4.4"/><circle cx="0" cy="0" r="2.5" fill="#F6C84C" stroke="none"/></g>
      <g transform="translate(76 42) scale(1)"><circle cx="0" cy="-6" r="4.4"/><circle cx="5.7" cy="-1.9" r="4.4"/><circle cx="3.5" cy="4.9" r="4.4"/><circle cx="-3.5" cy="4.9" r="4.4"/><circle cx="-5.7" cy="-1.9" r="4.4"/><circle cx="0" cy="0" r="2.5" fill="#F6C84C" stroke="none"/></g>
      <g transform="translate(26 30) scale(0.72)"><circle cx="0" cy="-6" r="4.4"/><circle cx="5.7" cy="-1.9" r="4.4"/><circle cx="3.5" cy="4.9" r="4.4"/><circle cx="-3.5" cy="4.9" r="4.4"/><circle cx="-5.7" cy="-1.9" r="4.4"/><circle cx="0" cy="0" r="2.5" fill="#F6C84C" stroke="none"/></g>
    </g>
  </svg>`;
  document.body.innerHTML = `<svg class="login-backdrop-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <circle cx="720" cy="430" r="340" fill="none" stroke="#E8BE67" stroke-width="1" stroke-dasharray="6 10"/>
    <circle cx="720" cy="430" r="280" fill="#FCE9B8" fill-opacity="0.06"/>
    <path d="M0 780 Q240 660 480 735 T980 705 Q1220 665 1440 730 L1440 900 L0 900 Z" fill="#280508" stroke="#E8BE67" stroke-opacity="0.35" stroke-width="1.2"/>
  </svg>
  <div class="auth-corner auth-corner-l" aria-hidden="true">${authMaiL}<div class="auth-lantern auth-lantern-l">${authLantern('alL')}</div></div>
  <div class="auth-corner auth-corner-r" aria-hidden="true">${authDaoR}<div class="auth-lantern auth-lantern-r">${authLantern('alR')}</div></div>
  <div class="login-stage" id="loginStage">
    <div class="lien-scroll-wrap"><div class="lien-scroll-rod"></div><div class="lien-scroll">XUÂN VƯỢNG · KHÁCH ĐÔNG</div><div class="lien-scroll-rod"></div><div class="lien-scroll-tassel"></div></div>
    <div class="login-envelope">
      <div id="loginLion3D" class="login-lion-slot"></div>
      <div class="login-flap">
        <svg class="login-flap-filigree" viewBox="0 0 360 150" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <circle cx="180" cy="70" r="62" stroke="#FCE9B8" stroke-width="1" stroke-dasharray="4 5"/>
          <path d="M24 24 H60 M24 24 V56 M336 24 H300 M336 24 V56" stroke="#FCE9B8" stroke-width="1.2"/>
          <path d="M18 112 Q90 88 180 128 T342 112" stroke="#FCE9B8" stroke-width="1"/>
        </svg>
        <div class="font-calligraphy" style="font-size:30px;color:var(--gold-hi);line-height:1.08;position:relative;z-index:2;text-shadow:0 2px 14px rgba(0,0,0,0.45)">Kẻng BBQ</div>
        <div class="overline-label" style="color:rgba(252,233,184,0.82);margin-top:3px;position:relative;z-index:2">QL Khách Hàng</div>
        <h2 class="font-calligraphy" style="font-size:26px;color:#FFFDF8;margin:6px 0 4px;position:relative;z-index:2">Đêm Xuân Đón Lộc</h2>
        <div class="text-xs" style="color:rgba(252,233,184,0.78);letter-spacing:0.16em;text-transform:uppercase;position:relative;z-index:2">Đinh Mùi · 2027</div>
        <div class="login-seal seal-3d"><img src="/favicon.svg" alt="Kẻng BBQ" class="seal-logo-img"></div>
      </div>
      <form class="login-form" id="f" novalidate>
        <div><label for="u" style="color:var(--gold-hi)">Tài khoản</label><input id="u" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required></div>
        <div><label for="p" style="color:var(--gold-hi)">Mật khẩu</label><input id="p" type="password" autocomplete="current-password" required></div>
        <button class="login-submit" id="loginSub">Mở phong bao · Đăng nhập</button>
        <p class="login-foot">Kẻng Hòa Hưng · Kẻng Xô Viết</p>
        ${hint ? `<p class="demo-hint" style="background:rgba(0,0,0,0.35);border-color:rgba(252,233,184,0.3);color:var(--gold-hi);margin:4px 0 0">${ic('alert')} ${esc(String(hint).replace(/NV\s*CSKH/gi, 'Nhân viên'))}</p>` : ''}
      </form>
    </div>
    <div class="lien-scroll-wrap"><div class="lien-scroll-rod"></div><div class="lien-scroll">TẤN TÀI · ĐẮC LỘC</div><div class="lien-scroll-rod"></div><div class="lien-scroll-tassel"></div></div>
  </div>`;

  initLoginAtmosphere();
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) $('#u')?.focus();

  $('#f').onsubmit = safe(async e => {
    e.preventDefault();
    const uEl = $('#u'), pEl = $('#p'), btn = $('#loginSub'), stage = $('#loginStage');
    if (!uEl.value.trim()) { shakeField(uEl); toast('Vui lòng nhập tài khoản', true); return; }
    if (!pEl.value) { shakeField(pEl); toast('Vui lòng nhập mật khẩu', true); return; }
    const orig = btn.innerHTML;
    btn.innerHTML = `<span class="keng-spinner" style="border-color:rgba(45,4,8,0.28);border-top-color:#2D0408"></span><span>Đang mở phong bao...</span>`;
    try {
      await post('/api/auth/login', { username: uEl.value, password: pEl.value });
      SoundFX.gong();
      stage?.classList.add('envelope-opened');
      FW.rocket(window.innerWidth * 0.34, window.innerHeight * 0.24);
      setTimeout(() => FW.rocket(window.innerWidth * 0.66, window.innerHeight * 0.20), 160);
      await new Promise(r => setTimeout(r, 680));
      history.replaceState(null, '', '/');
      location.reload();
    } catch (err) {
      btn.innerHTML = orig;
      shakeField(pEl);
      toast(err?.message || 'Sai tài khoản hoặc mật khẩu', true);
    }
  });
}

window.addEventListener('unhandledrejection', e => {
  if (e?.reason?.name === 'AbortError') e.preventDefault();
});
boot();
