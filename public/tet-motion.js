// Kẻng BBQ · Tet Production Motion Engine (Real GSAP + ScrollTrigger + Flip)
import { gsap, ScrollTrigger, Flip } from '/vendor/gsap-bundle.js';

gsap.registerPlugin(ScrollTrigger, Flip);

const PREF_KEY = 'keng-tet-fx';
const DEFAULT_PREFS = { maiIntensity: 40, soundEnabled: false, soundVolume: 70, ambientFxEnabled: false };
const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE = () => window.matchMedia('(pointer: coarse)').matches;

export function getTetPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(PREF_KEY) || 'null');
    return { ...DEFAULT_PREFS, ...(raw && typeof raw === 'object' ? raw : {}) };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function setTetPrefs(patch) {
  const next = { ...getTetPrefs(), ...patch };
  try { localStorage.setItem(PREF_KEY, JSON.stringify(next)); } catch {}
  return next;
}

// ---------- Web Audio Synth (Kẻng đồng & Pháo hoa) ----------
export const SoundFX = (() => {
  let ac = null;
  const ctx = () => {
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      return ac;
    } catch { return null; }
  };
  const gain = () => {
    const p = getTetPrefs();
    return Math.max(0, Math.min(1, (Number(p.soundVolume) || 0) / 100));
  };
  return {
    gong(force = false) {
      const p = getTetPrefs();
      if (!force && !p.soundEnabled) return;
      const v = gain(); if (v <= 0.01) return;
      const c = ctx(); if (!c) return;
      const t = c.currentTime;
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.22 * v, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 1.55);
      g.connect(c.destination);
      [293.66, 440, 587.33].forEach((f, i) => {
        const o = c.createOscillator();
        o.type = i === 0 ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * 0.992, t + 1.4);
        o.connect(g); o.start(t); o.stop(t + 1.6);
      });
    },
    spark() {
      const p = getTetPrefs();
      if (!p.soundEnabled) return;
      const v = gain(); if (v <= 0.01) return;
      const c = ctx(); if (!c) return;
      const t = c.currentTime;
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.09 * v, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.24);
      g.connect(c.destination);
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(980 + Math.random() * 480, t);
      o.frequency.exponentialRampToValueAtTime(420, t + 0.22);
      o.connect(g); o.start(t); o.stop(t + 0.25);
    },
  };
})();

// ---------- Golden Willow & Brocade Chrysanthemum Firework Canvas ----------
export const FW = (() => {
  let cv = null, ctx = null, raf = 0;
  const rockets = [], sparks = [], trails = [], blooms = [];
  const COLORS = ['#FFF7D6', '#FCE9B8', '#E8BE67', '#F5A623', '#FF6B57'];

  function resize() {
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.floor(window.innerWidth * dpr);
    cv.height = Math.floor(window.innerHeight * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function init() {
    cv = document.getElementById('fireworkCanvas');
    if (!cv) {
      cv = document.createElement('canvas');
      cv.id = 'fireworkCanvas';
      cv.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cv);
    }
    ctx = cv.getContext('2d');
    resize();
    window.addEventListener('resize', resize, { passive: true });
  }
  function start() { if (!raf && !REDUCED()) raf = requestAnimationFrame(tick); }
  function burst(x, y, scale = 1, alpha = 1) {
    if (!ctx || REDUCED()) return;
    blooms.push({ x, y, r: 4, maxR: 54 * scale, life: 1, alpha: 0.42 * alpha });
    const count = Math.round(34 * scale);
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const spd = (1.6 + Math.random() * 3.8) * scale;
      const isWillow = i % 2 === 0;
      sparks.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        drag: isWillow ? 0.962 : 0.948,
        grav: isWillow ? 0.085 : 0.055,
        life: 0.9 + Math.random() * 0.35,
        decay: isWillow ? 0.015 : 0.022,
        size: isWillow ? 2.1 : 1.7,
        color: isWillow ? COLORS[Math.floor(Math.random() * 3)] : COLORS[2 + Math.floor(Math.random() * 3)],
        trail: [], trailMax: isWillow ? 6 : 3, aScale: alpha,
      });
    }
    start();
  }
  function rocket(targetX, targetY) {
    if (!ctx || REDUCED()) return;
    rockets.push({
      x: targetX + (Math.random() - 0.5) * 40,
      y: window.innerHeight + 12,
      vx: (Math.random() - 0.5) * 1.1,
      vy: -(9.5 + Math.random() * 3.2),
      targetY: Math.max(40, Math.min(window.innerHeight * 0.42, targetY)),
      trail: [],
    });
    start();
  }
  function trail(x, y) {
    if (!ctx || REDUCED() || trails.length > 48) return;
    trails.push({
      x, y, vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6 - 0.25,
      size: 2.8 + Math.random() * 1.8, life: 1, decay: 0.045,
      color: COLORS[Math.floor(Math.random() * 3)],
    });
    start();
  }
  function tick() {
    if (!ctx || document.hidden) { raf = 0; return; }
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = blooms.length - 1; i >= 0; i--) {
      const b = blooms[i]; b.r += (b.maxR - b.r) * 0.2; b.life -= 0.06;
      if (b.life <= 0) { blooms.splice(i, 1); continue; }
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      g.addColorStop(0, `rgba(255,244,200,${(b.alpha * b.life).toFixed(3)})`);
      g.addColorStop(0.5, `rgba(232,190,103,${(b.alpha * b.life * 0.35).toFixed(3)})`);
      g.addColorStop(1, 'rgba(232,190,103,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = trails.length - 1; i >= 0; i--) {
      const t = trails[i]; t.x += t.vx; t.y += t.vy; t.life -= t.decay;
      if (t.life <= 0) { trails.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, t.life * 0.72);
      ctx.fillStyle = t.color;
      ctx.beginPath(); ctx.arc(t.x, t.y, t.size * t.life, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]; r.x += r.vx; r.y += r.vy;
      r.trail.push({ x: r.x, y: r.y }); if (r.trail.length > 8) r.trail.shift();
      ctx.beginPath();
      r.trail.forEach((p, idx) => idx ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.strokeStyle = 'rgba(252,233,184,0.88)'; ctx.lineWidth = 2.2; ctx.stroke();
      if (r.y <= r.targetY) { burst(r.x, r.y, 1.08, 0.92); rockets.splice(i, 1); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.vx *= s.drag; s.vy = s.vy * s.drag + s.grav;
      s.x += s.vx; s.y += s.vy; s.life -= s.decay;
      s.trail.push({ x: s.x, y: s.y }); if (s.trail.length > s.trailMax) s.trail.shift();
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, s.life * (s.aScale || 1));
      ctx.beginPath();
      s.trail.forEach((p, idx) => idx ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.strokeStyle = s.color; ctx.lineWidth = s.size * 0.85; ctx.stroke();
      ctx.fillStyle = '#FFFDF2'; ctx.beginPath(); ctx.arc(s.x, s.y, s.size * 0.45, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    if (rockets.length || sparks.length || trails.length || blooms.length) raf = requestAnimationFrame(tick);
    else { raf = 0; ctx.clearRect(0, 0, window.innerWidth, window.innerHeight); }
  }
  return { init, burst, rocket, trail };
})();

// ---------- Mai Petals Layer ----------
export function syncMaiPetals(intensity) {
  const layer = document.getElementById('maiLayer');
  if (!layer) return;
  if (REDUCED() || intensity <= 0) { layer.innerHTML = ''; return; }
  const maxPetals = COARSE() ? 10 : 18;
  const count = Math.round((Math.max(0, Math.min(100, Number(intensity) || 0)) / 100) * maxPetals);
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'mai-petal';
    const size = 9 + Math.random() * 8;
    const dur = 9 + Math.random() * 8;
    const delay = -Math.random() * dur;
    el.style.left = `${Math.random() * 100}%`;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.animationDuration = `${dur.toFixed(1)}s`;
    el.style.animationDelay = `${delay.toFixed(1)}s`;
    el.style.setProperty('--drift', `${(Math.random() - 0.5) * 70}px`);
    el.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="#F6CA5E"><path d="M12 2C9.5 6 7 9 7 13a5 5 0 0010 0c0-4-2.5-7-5-11z" opacity="0.88"/></svg>`;
    frag.appendChild(el);
  }
  layer.innerHTML = '';
  layer.appendChild(frag);
}

// ---------- Opening Curtain (once per session + replayable) ----------
let curtainTimer = 0;
function buildCurtainEl() {
  let c = document.getElementById('openingCurtain');
  if (c) return c;
  c = document.createElement('div');
  c.id = 'openingCurtain';
  c.innerHTML = `
    <div class="curtain-door curtain-left"></div>
    <div class="curtain-door curtain-right"></div>
    <div class="curtain-seam-glow"></div>
    <div class="curtain-center">
      <div class="curtain-gong">
        <svg class="dongson-spin-slow" width="84" height="84" viewBox="0 0 100 100" fill="none" style="position:absolute;opacity:0.45;">
          <circle cx="50" cy="50" r="46" stroke="#380509" stroke-width="1.2" stroke-dasharray="3 4"/>
          <circle cx="50" cy="50" r="36" stroke="#380509" stroke-width="1"/>
        </svg>
        <span class="font-editorial" style="font-size:32px;font-weight:800;color:#380509;">K</span>
      </div>
      <div class="font-editorial" style="font-size:22px;font-weight:700;color:#FCE9B8;letter-spacing:0.22em;">KẺNG BBQ</div>
      <div style="font-size:12px;color:#E8BE67;letter-spacing:0.2em;text-transform:uppercase;">Xuân Bính Ngọ · 2026</div>
      <button type="button" class="curtain-skip" id="curtainSkipBtn">Vào trang</button>
    </div>`;
  document.body.appendChild(c);
  c.querySelector('#curtainSkipBtn').onclick = () => dismissCurtain();
  return c;
}
function dismissCurtain() {
  const c = document.getElementById('openingCurtain');
  if (!c) return;
  clearTimeout(curtainTimer);
  c.classList.add('is-opening');
  setTimeout(() => { c.classList.add('curtain-done'); c.classList.remove('is-opening'); }, 960);
}
export function replayOpeningCurtain() {
  if (REDUCED()) return;
  const c = buildCurtainEl();
  c.classList.remove('curtain-done', 'is-opening');
  void c.offsetWidth;
  SoundFX.gong();
  [0.24, 0.5, 0.76].forEach((xr, i) => {
    setTimeout(() => FW.rocket(window.innerWidth * xr, Math.max(50, window.innerHeight * 0.14)), i * 160);
  });
  curtainTimer = setTimeout(dismissCurtain, 1050);
}

// ---------- Persistent Global Atmosphere Setup (idempotent) ----------
let atmoReady = false, scrollVel = 0, lastY = 0;
export function initTetAtmosphere() {
  if (atmoReady) return;
  atmoReady = true;

  // Scroll Progress Bar
  const pb = document.createElement('div');
  pb.id = 'scrollProgressBar';
  pb.innerHTML = '<div id="scrollProgressFill"><span id="scrollProgressHead"></span></div>';
  document.body.appendChild(pb);
  const pf = pb.querySelector('#scrollProgressFill');
  let sRaf = 0;
  window.addEventListener('scroll', () => {
    if (sRaf) return;
    sRaf = requestAnimationFrame(() => {
      sRaf = 0;
      const y = window.scrollY || 0;
      scrollVel = scrollVel * 0.65 + (y - lastY) * 0.35;
      lastY = y;
      const h = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      pf.style.width = `${Math.min(100, Math.max(0, (y / h) * 100)).toFixed(1)}%`;
    });
  }, { passive: true });

  // Firework Canvas + Mai Petals
  FW.init();
  const ml = document.createElement('div');
  ml.id = 'maiLayer';
  ml.setAttribute('aria-hidden', 'true');
  document.body.appendChild(ml);
  syncMaiPetals(getTetPrefs().maiIntensity);

  // Floating Chart Tooltip (safeTop clamp so peak bar never overlaps tab buttons!)
  const tip = document.createElement('div');
  tip.id = 'chartFloatTooltip';
  tip.setAttribute('aria-hidden', 'true');
  tip.innerHTML = '<div id="chartTipLabel"></div><div id="chartTipValue"></div>';
  document.body.appendChild(tip);
  const tipLbl = tip.querySelector('#chartTipLabel');
  const tipVal = tip.querySelector('#chartTipValue');
  document.addEventListener('pointermove', e => {
    const bar = e.target.closest?.('.bar-pillar[data-tip-val]');
    if (!bar) { tip.classList.remove('is-visible'); return; }
    tipLbl.textContent = bar.dataset.tipLabel || '';
    tipVal.textContent = bar.dataset.tipVal || '';
    const r = bar.getBoundingClientRect();
    const svgRect = bar.closest('svg')?.getBoundingClientRect();
    const safeTop = svgRect ? Math.max(r.top, svgRect.top + 42) : r.top;
    tip.style.left = `${r.left + r.width / 2}px`;
    tip.style.top = `${safeTop}px`;
    tip.classList.add('is-visible');
  }, { passive: true });
  document.addEventListener('click', e => {
    const bar = e.target.closest?.('.bar-pillar[data-tip-val]');
    if (!bar) return;
    const r = bar.getBoundingClientRect();
    SoundFX.spark();
    FW.burst(r.left + r.width / 2, r.top + 8, 0.72);
  });
  document.addEventListener('scroll', () => tip.classList.remove('is-visible'), { passive: true });

  // Custom Cursor & Breeze Parallax (Desktop + non-reduced motion)
  if (!COARSE() && !REDUCED()) {
    const ring = document.createElement('div');
    ring.id = 'customCursorRing';
    ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring);
    let rx = -100, ry = -100, tx = -100, ty = -100, cRaf = 0;
    const stepCursor = () => {
      rx += (tx - rx) * 0.22; ry += (ty - ry) * 0.22;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (Math.abs(tx - rx) + Math.abs(ty - ry) > 0.2) cRaf = requestAnimationFrame(stepCursor);
      else cRaf = 0;
    };
    document.addEventListener('pointermove', e => {
      const p = getTetPrefs();
      if (p.ambientFxEnabled) {
        FW.trail(e.clientX, e.clientY);
        tx = e.clientX; ty = e.clientY;
        ring.classList.add('is-active');
        if (e.target.closest?.('#heroGongBtn')) { ring.textContent = 'KẺNG'; ring.classList.add('cursor-pill'); ring.classList.remove('cursor-hover'); }
        else if (e.target.closest?.('button, a, select, input')) { ring.textContent = ''; ring.classList.remove('cursor-pill'); ring.classList.add('cursor-hover'); }
        else { ring.textContent = ''; ring.classList.remove('cursor-pill', 'cursor-hover'); }
        if (!cRaf) cRaf = requestAnimationFrame(stepCursor);
      } else {
        ring.classList.remove('is-active');
      }
      const breeze = ((e.clientX / window.innerWidth) - 0.5) * -22;
      ml.style.transform = `translate3d(${breeze.toFixed(1)}px, 0, 0)`;
    }, { passive: true });
    document.addEventListener('mouseleave', () => ring.classList.remove('is-active'));
  }

  // Adaptive FPS Watchdog
  if (!REDUCED()) {
    let frames = 0, t0 = performance.now();
    const probe = now => {
      frames++;
      if (now - t0 >= 1200) {
        const fps = Math.round((frames * 1000) / (now - t0));
        if (fps < 28) document.documentElement.classList.add('perf-lite');
        return;
      }
      requestAnimationFrame(probe);
    };
    setTimeout(() => requestAnimationFrame(probe), 1400);
  }

  // Opening Curtain once per session
  try {
    if (!REDUCED() && !sessionStorage.getItem('keng_tet_curtain')) {
      sessionStorage.setItem('keng_tet_curtain', '1');
      replayOpeningCurtain();
    }
  } catch {}
}

// ---------- Hero 5-Tap Gong Interaction ----------
let gongCount = 0, gongReset = 0;
const GONG_FORTUNES = [
  { title: 'Đại Cát Khai Lửa', text: 'Bếp than rực hồng, khách đặt nối tiếp cả buổi tối!' },
  { title: 'Sum Vầy Đắc Lộc', text: 'Khách vui vẻ, tỷ lệ quay lại tăng cao.' },
  { title: 'Hòa Khí Sinh Tài', text: 'Đội ngũ ăn ý, món lên nhanh khách khen nức nở.' },
  { title: 'Xuân Vượng Full Bàn', text: 'Khung 18:30–20:00 rộn ràng, giữ nhịp thay vỉ thật khéo.' },
  { title: 'Tấn Tài Đắc Ý', text: 'Khảo sát hôm nay hứa hẹn nhiều điểm 5★ rực rỡ.' },
  { title: 'Vạn Sự Hanh Thông', text: 'Đón khách đúng giờ, cọc gọn gàng, chốt ca nhẹ nhàng.' },
];
export function strikeHeroGong(heroEl, onFortune) {
  if (!heroEl) return;
  SoundFX.gong();
  [0, 140].forEach(d => {
    setTimeout(() => {
      const ring = document.createElement('span');
      ring.className = 'hero-shockwave';
      heroEl.appendChild(ring);
      ring.addEventListener('animationend', () => ring.remove());
    }, d);
  });
  gongCount = Math.min(5, gongCount + 1);
  clearTimeout(gongReset);
  const meter = heroEl.querySelector('#heroGongMeter');
  const cue = heroEl.querySelector('#heroGongCueText');
  if (meter) { meter.style.opacity = '1'; meter.style.width = `${gongCount * 20}%`; }
  if (gongCount >= 5) {
    gongCount = 0;
    const pick = GONG_FORTUNES[Math.floor(Math.random() * GONG_FORTUNES.length)];
    if (cue) cue.textContent = `Đã khai tiệc · ${pick.title}`;
    heroEl.classList.remove('hero-easter-glow'); void heroEl.offsetWidth; heroEl.classList.add('hero-easter-glow');
    [0.18, 0.34, 0.5, 0.66, 0.82].forEach((xr, i) => {
      setTimeout(() => FW.rocket(window.innerWidth * xr, Math.max(44, window.innerHeight * (0.09 + (i % 2) * 0.05))), i * 130);
    });
    gongReset = setTimeout(() => { if (meter) { meter.style.opacity = '0'; meter.style.width = '0%'; } }, 1600);
    onFortune?.(pick);
  } else {
    if (cue) cue.textContent = `Gõ Kẻng · ${gongCount}/5`;
    const r = heroEl.getBoundingClientRect();
    FW.rocket(Math.max(60, Math.min(window.innerWidth - 60, r.left + r.width * 0.5)), Math.max(44, window.innerHeight * 0.1));
    gongReset = setTimeout(() => {
      gongCount = 0;
      if (meter) { meter.style.opacity = '0'; meter.style.width = '0%'; }
      if (cue) cue.textContent = 'Gõ Kẻng · Giờ vàng';
    }, 4500);
  }
}

// ---------- Instant Sub-Tab Visual Trigger ----------
export function triggerVisualsNow(container = document) {
  container.querySelectorAll('[data-scroll-chart]').forEach(el => el.classList.add('chart-triggered'));
  container.querySelectorAll('[data-scroll-fan]').forEach(el => el.classList.add('fan-triggered'));
  container.querySelectorAll('[data-scroll-hbars]').forEach(el => el.classList.add('hbars-triggered'));
}

// ---------- Real GSAP Flip Helper ----------
export function withFlip(selector, mutateFn, root = document) {
  if (REDUCED()) { mutateFn(); return; }
  const targets = root.querySelectorAll(selector);
  const state = targets.length ? Flip.getState(targets) : null;
  mutateFn();
  if (state) {
    Flip.from(state, { duration: 0.34, ease: 'power2.out', absolute: false, simple: true });
  }
}

// ---------- Main View GSAP Orchestration ----------
let marqueeStop = null;
export function cleanupViewMotion() {
  ScrollTrigger.getAll().forEach(t => t.kill());
  if (marqueeStop) { marqueeStop(); marqueeStop = null; }
}

export function animateView(root, { quiet = false } = {}) {
  if (!root) return;
  cleanupViewMotion();

  if (REDUCED()) {
    root.querySelectorAll('.stagger-item').forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
    triggerVisualsNow(root);
    return;
  }

  // 1. Text reveal (headline words + subtitle line)
  if (!quiet) {
    const words = root.querySelectorAll('.reveal-word');
    if (words.length) {
      gsap.from(words, { yPercent: 110, opacity: 0, duration: 0.55, stagger: 0.055, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
    const lines = root.querySelectorAll('.reveal-line');
    if (lines.length) {
      gsap.from(lines, { y: 12, opacity: 0, duration: 0.45, stagger: 0.06, delay: 0.08, ease: 'power2.out', clearProps: 'transform,opacity' });
    }
  }

  // 2. Staggered card entrance (NEVER applied to table rows or booking rows!)
  const cards = root.querySelectorAll('.stagger-item');
  if (cards.length) {
    if (quiet) {
      gsap.set(cards, { opacity: 1, y: 0 });
    } else {
      gsap.set(cards, { opacity: 0, y: 18 });
      ScrollTrigger.batch(cards, {
        start: 'top 96%',
        once: true,
        onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, duration: 0.48, stagger: 0.05, ease: 'power2.out', clearProps: 'transform,opacity' }),
      });
    }
  }

  // 3. Scroll-triggered Charts, Silk Folding Fans & Horizontal Bars (+ 450ms safety sweep)
  const triggerables = root.querySelectorAll('[data-scroll-chart], [data-scroll-fan], [data-scroll-hbars]');
  triggerables.forEach(el => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 96%',
      once: true,
      onEnter: () => {
        if (el.hasAttribute('data-scroll-chart')) el.classList.add('chart-triggered');
        if (el.hasAttribute('data-scroll-fan')) el.classList.add('fan-triggered');
        if (el.hasAttribute('data-scroll-hbars')) el.classList.add('hbars-triggered');
      },
    });
  });
  setTimeout(() => {
    root.querySelectorAll('.stagger-item').forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
    triggerVisualsNow(root);
  }, 460);

  // 4. GSAP KPI Counters
  if (!quiet) {
    root.querySelectorAll('[data-count]').forEach(el => {
      const target = Number(el.dataset.count);
      const kind = el.dataset.kind || 'num';
      if (!Number.isFinite(target) || target === 0) return;
      const obj = { v: 0 };
      gsap.to(obj, {
        v: target, duration: 0.72, ease: 'power2.out',
        onUpdate: () => {
          if (kind === 'vnd') el.textContent = Math.round(obj.v).toLocaleString('vi-VN') + ' ₫';
          else if (kind === 'f1') el.textContent = obj.v.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
          else el.textContent = Math.round(obj.v).toLocaleString('vi-VN');
        },
        onComplete: () => {
          if (kind === 'vnd') el.textContent = Math.round(target).toLocaleString('vi-VN') + ' ₫';
          else if (kind === 'f1') el.textContent = target.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
          else el.textContent = Math.round(target).toLocaleString('vi-VN');
        },
      });
    });
  }

  // 5. Desktop pointer-driven 6-layer Hero Parallax, Card Spotlight/3D Tilt & Magnetic Buttons
  if (!COARSE()) {
    bindHeroParallax(root);
    bindCardSpotlight(root);
    bindMagnetic(root);
  }
  bindMarquee(root);
  bindHorizontalScroll3D(root);
}

function bindHeroParallax(root) {
  const hero = root.querySelector('#heroPlaque3D');
  if (!hero) return;
  const layers = [...hero.querySelectorAll('.papercut-layer')].map(el => ({
    depth: Number(el.dataset.depth || 0.8),
    qx: gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power2.out' }),
    qy: gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power2.out' }),
  }));
  const spec = hero.querySelector('.hero-specular');
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    if (spec) { hero.style.setProperty('--mx', `${((nx + 0.5) * 100).toFixed(1)}%`); hero.style.setProperty('--my', `${((ny + 0.5) * 100).toFixed(1)}%`); }
    layers.forEach(l => { l.qx(nx * -18 * l.depth); l.qy(ny * -12 * l.depth); });
  }, { passive: true });
  hero.addEventListener('pointerleave', () => {
    layers.forEach(l => { l.qx(0); l.qy(0); });
  });
}

function bindCardSpotlight(root) {
  root.querySelectorAll('.spotlight-card').forEach(card => {
    if (card.dataset.spotBound === '1') return;
    card.dataset.spotBound = '1';
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
      card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
    }, { passive: true });
  });
}

function bindMagnetic(root) {
  root.querySelectorAll('[data-magnetic]').forEach(btn => {
    if (btn.dataset.magBound === '1') return;
    btn.dataset.magBound = '1';
    const qx = gsap.quickTo(btn, 'x', { duration: 0.3, ease: 'power2.out' });
    const qy = gsap.quickTo(btn, 'y', { duration: 0.3, ease: 'power2.out' });
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      qx(((e.clientX - r.left) / r.width - 0.5) * 8);
      qy(((e.clientY - r.top) / r.height - 0.5) * 6);
    }, { passive: true });
    btn.addEventListener('pointerleave', () => { qx(0); qy(0); });
  });
}

function bindMarquee(root) {
  const wrap = root.querySelector('#kineticMarquee');
  const tA = root.querySelector('#marqueeTrackA');
  const tB = root.querySelector('#marqueeTrackB');
  if (!wrap || !tA || !tB) return;
  let xA = 0, xB = null, hovered = false, inView = true, raf = 0;
  const onEnter = () => { hovered = true; };
  const onLeave = () => { hovered = false; };
  wrap.addEventListener('mouseenter', onEnter);
  wrap.addEventListener('mouseleave', onLeave);
  function tick() {
    if (!inView || document.hidden) { raf = 0; return; }
    const wA = Math.max(300, tA.scrollWidth / 3);
    const wB = Math.max(300, tB.scrollWidth / 3);
    if (xB === null) xB = -wB;
    const base = hovered ? 0.14 : 0.58;
    const boost = Math.max(-5, Math.min(5, scrollVel * 0.25));
    xA -= (base + boost); if (xA <= -wA) xA += wA; if (xA > 0) xA -= wA;
    xB += (base * 0.8 + boost * 0.65); if (xB >= 0) xB -= wB; if (xB < -wB * 2) xB += wB;
    tA.style.transform = `translate3d(${xA.toFixed(1)}px,0,0)`;
    tB.style.transform = `translate3d(${xB.toFixed(1)}px,0,0)`;
    raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (inView && !document.hidden && !raf) raf = requestAnimationFrame(tick); };
  const io = ('IntersectionObserver' in window) ? new IntersectionObserver(en => {
    inView = en[0].isIntersecting;
    if (inView) wake();
  }, { threshold: 0 }) : null;
  io?.observe(wrap);
  const onVis = () => wake();
  document.addEventListener('visibilitychange', onVis);
  raf = requestAnimationFrame(tick);
  marqueeStop = () => {
    if (raf) cancelAnimationFrame(raf);
    io?.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    wrap.removeEventListener('mouseenter', onEnter);
    wrap.removeEventListener('mouseleave', onLeave);
  };
}

function bindHorizontalScroll3D(root) {
  const track = root.querySelector('#hScrollTrack');
  if (!track) return;
  let down = false, startX = 0, startLeft = 0;
  track.addEventListener('pointerdown', e => {
    if (e.target.closest('button, a')) return;
    down = true; startX = e.clientX; startLeft = track.scrollLeft;
    track.classList.add('is-dragging');
  });
  window.addEventListener('pointermove', e => {
    if (!down) return;
    track.scrollLeft = startLeft - (e.clientX - startX);
  }, { passive: true });
  window.addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    track.classList.remove('is-dragging');
  });
}

export function bindSidebarLanternSway() {
  const wrap = document.getElementById('sidebarLanternWrap');
  const grp = document.getElementById('sidebarLanternGroup');
  if (!wrap || !grp || COARSE() || REDUCED()) return;
  wrap.addEventListener('mouseenter', () => {
    gsap.fromTo(grp, { rotation: 8 }, { rotation: 0, duration: 1.4, ease: 'elastic.out(1, 0.3)', transformOrigin: 'top center' });
  });
}
