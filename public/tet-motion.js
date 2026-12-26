// Kẻng BBQ · Tet v7 Masterpiece Motion Engine (Real GSAP + ScrollTrigger + Flip + Full Prototype Choreography)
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

// ---------- Web Audio Synth (Kẻng đồng, Đóng dấu & Pháo hoa) ----------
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
      const now = c.currentTime;
      [196, 392, 587, 812].forEach((freq, i) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + 1.5);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime([0.2, 0.1, 0.06, 0.03][i] * v, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
        osc.connect(g); g.connect(c.destination);
        osc.start(now); osc.stop(now + 1.65);
      });
    },
    stamp() {
      const p = getTetPrefs();
      if (!p.soundEnabled) return;
      const v = gain(); if (v <= 0.01) return;
      const c = ctx(); if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.11);
      g.gain.setValueAtTime(0.24 * v, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(g); g.connect(c.destination);
      osc.start(now); osc.stop(now + 0.15);
      setTimeout(() => this.spark(), 70);
    },
    spark() {
      const p = getTetPrefs();
      if (!p.soundEnabled) return;
      const v = gain(); if (v <= 0.01) return;
      const c = ctx(); if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.12);
      g.gain.setValueAtTime(0.08 * v, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(g); g.connect(c.destination);
      osc.start(now); osc.stop(now + 0.24);
    },
  };
})();

// ---------- 60fps Two-Stage Golden Willow & Brocade Chrysanthemum Fireworks ----------
export const FW = (() => {
  let cv = null, ctx = null, raf = 0, lastTrailAt = 0;
  const rockets = [], sparks = [], trails = [], blooms = [];
  const PALETTE = ['#FCE9B8', '#E8BE67', '#FF785A', '#D12C35', '#FFFDF0', '#F5B841'];

  function resize() {
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.floor(window.innerWidth * dpr);
    cv.height = Math.floor(window.innerHeight * dpr);
    cv.style.width = window.innerWidth + 'px';
    cv.style.height = window.innerHeight + 'px';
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
    if (!cv._boundResize) {
      cv._boundResize = true;
      window.addEventListener('resize', resize, { passive: true });
    }
  }
  function start() { if (!raf && !REDUCED()) raf = requestAnimationFrame(tick); }
  function burst(x, y, scale = 1, alphaScale = 1) {
    if (REDUCED() || !ctx) return;
    blooms.push({ x, y, r: 8 * scale, maxR: 72 * scale, life: 1, alpha: 0.42 * alphaScale });
    const outerCount = Math.round(28 * scale);
    for (let i = 0; i < outerCount; i++) {
      const ang = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.18;
      const spd = (2.6 + Math.random() * 4.2) * scale;
      sparks.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.7,
        grav: 0.125, drag: 0.968, life: 1, decay: 0.010 + Math.random() * 0.008,
        color: i % 3 === 0 ? '#FFF7D6' : '#E8BE67', size: 1.9 + Math.random() * 1.4,
        trailMax: 11, trail: [{ x, y }], twinkle: true, aScale: alphaScale,
      });
    }
    const innerCount = Math.round(18 * scale);
    for (let i = 0; i < innerCount; i++) {
      const ang = (Math.PI * 2 * i) / innerCount + (Math.random() - 0.5) * 0.25;
      const spd = (1.1 + Math.random() * 2.4) * scale;
      sparks.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.4,
        grav: 0.075, drag: 0.955, life: 1, decay: 0.016 + Math.random() * 0.01,
        color: PALETTE[i % PALETTE.length], size: 2.2 + Math.random() * 1.6,
        trailMax: 6, trail: [{ x, y }], twinkle: Math.random() > 0.3, aScale: alphaScale,
      });
    }
    start();
  }
  function ambientBurst(x, y) { burst(x, y, 0.9, 0.52); }
  function rocket(targetX, targetY) {
    if (REDUCED() || !ctx) return;
    const startX = targetX + (Math.random() - 0.5) * 80;
    const startY = window.innerHeight + 10;
    const frames = 22 + Math.random() * 8;
    rockets.push({
      x: startX, y: startY,
      vx: (targetX - startX) / frames, vy: (targetY - startY) / frames,
      targetY: Math.max(40, Math.min(window.innerHeight * 0.45, targetY)),
      trail: [{ x: startX, y: startY }],
    });
    start();
  }
  function trail(x, y) {
    if (REDUCED() || perfTier !== 'cinema' || !ctx) return;
    const now = performance.now();
    if (now - lastTrailAt < 22) return;
    lastTrailAt = now;
    if (trails.length >= 48) trails.shift();
    trails.push({
      x: x + (Math.random() - 0.5) * 6, y: y + (Math.random() - 0.5) * 6,
      vx: (Math.random() - 0.5) * 0.55, vy: -0.45 - Math.random() * 0.9,
      size: 1.5 + Math.random() * 1.9, life: 1, decay: 0.036 + Math.random() * 0.018,
      color: Math.random() > 0.35 ? '#FCE9B8' : '#F59E3F',
    });
    start();
  }
  function tick() {
    if (!ctx || document.hidden) { raf = 0; return; }
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = blooms.length - 1; i >= 0; i--) {
      const b = blooms[i]; b.r += (b.maxR - b.r) * 0.2; b.life -= 0.058;
      if (b.life <= 0) { blooms.splice(i, 1); continue; }
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      g.addColorStop(0, `rgba(255,244,200,${(b.alpha * b.life).toFixed(3)})`);
      g.addColorStop(0.45, `rgba(232,190,103,${(b.alpha * b.life * 0.4).toFixed(3)})`);
      g.addColorStop(1, 'rgba(232,190,103,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = trails.length - 1; i >= 0; i--) {
      const t = trails[i]; t.x += t.vx; t.y += t.vy; t.life -= t.decay;
      if (t.life <= 0) { trails.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, t.life * 0.85); ctx.fillStyle = t.color;
      ctx.beginPath(); ctx.arc(t.x, t.y, t.size * t.life, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]; r.x += r.vx; r.y += r.vy;
      r.trail.push({ x: r.x, y: r.y }); if (r.trail.length > 10) r.trail.shift();
      ctx.beginPath();
      for (let j = 0; j < r.trail.length; j++) { const pt = r.trail[j]; j ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y); }
      ctx.strokeStyle = 'rgba(252,233,184,0.92)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();
      ctx.fillStyle = '#FFFDF0'; ctx.beginPath(); ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2); ctx.fill();
      if (r.y <= r.targetY) { burst(r.x, r.y, 1.18, 1); rockets.splice(i, 1); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.vx *= s.drag; s.vy = s.vy * s.drag + s.grav;
      s.x += s.vx; s.y += s.vy; s.life -= s.decay;
      s.trail.push({ x: s.x, y: s.y }); if (s.trail.length > s.trailMax) s.trail.shift();
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, (s.twinkle ? s.life * (0.58 + 0.42 * Math.sin(s.life * 32)) : s.life) * (s.aScale || 1));
      ctx.beginPath();
      for (let j = 0; j < s.trail.length; j++) { const pt = s.trail[j]; j ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y); }
      ctx.strokeStyle = s.color; ctx.lineWidth = s.size * 0.85; ctx.lineCap = 'round'; ctx.stroke();
      ctx.fillStyle = '#FFFDF2'; ctx.beginPath(); ctx.arc(s.x, s.y, s.size * 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    if (rockets.length || sparks.length || trails.length || blooms.length) raf = requestAnimationFrame(tick);
    else { raf = 0; ctx.clearRect(0, 0, window.innerWidth, window.innerHeight); }
  }
  return { init, burst, ambientBurst, rocket, trail };
})();

// ---------- 3-Depth Tumbling 3D Hoa Mai & Hoa Đào ----------
export function syncMaiPetals(intensity) {
  let layer = document.getElementById('maiLayer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'maiLayer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
  }
  const pct = Math.max(0, Math.min(100, Number(intensity) || 0));
  if (REDUCED() || pct <= 0) { layer.innerHTML = ''; return; }
  const maxPetals = COARSE() ? 6 : 10;
  const count = Math.max(4, Math.min(maxPetals, Math.round(pct / 8)));
  const items = [
    { left: 4, dur: 13.5, delay: 0.4, size: 18, kind: 'mai', sway: '24px', op: 0.78, blur: 0 },
    { left: 94, dur: 14.5, delay: 3.8, size: 18, kind: 'mai', sway: '-26px', op: 0.78, blur: 0 },
    { left: 24, dur: 15.8, delay: 7.2, size: 14, kind: 'petal', sway: '30px', op: 0.56, blur: 0 },
    { left: 52, dur: 17.5, delay: 5.5, size: 13, kind: 'dao', sway: '-20px', op: 0.52, blur: 0 },
    { left: 78, dur: 16.0, delay: 2.0, size: 14, kind: 'petal', sway: '-24px', op: 0.58, blur: 0 },
    { left: 11, dur: 18.2, delay: 3.2, size: 14, kind: 'mai', sway: '34px', op: 0.48, blur: 0 },
    { left: 38, dur: 17.8, delay: 1.6, size: 12, kind: 'petal', sway: '26px', op: 0.44, blur: 0 },
    { left: 66, dur: 16.8, delay: 9.4, size: 14, kind: 'mai', sway: '-22px', op: 0.52, blur: 0 },
    { left: 88, dur: 22.0, delay: 6.0, size: 10, kind: 'petal', sway: '18px', op: 0.28, blur: 0.8 },
    { left: 18, dur: 21.5, delay: 11.2, size: 10, kind: 'petal', sway: '-18px', op: 0.28, blur: 0.8 },
  ].slice(0, count);
  layer.innerHTML = items.map(it => {
    const s = `left:${it.left}%;width:${it.size}px;height:${it.size}px;animation-duration:${it.dur}s;animation-delay:-${it.delay}s;--sway:${it.sway};--peak-op:${it.op};${it.blur ? 'filter:blur(' + it.blur + 'px);' : 'filter:drop-shadow(0 0 6px rgba(232,190,103,0.45));'}`;
    if (it.kind === 'mai') return `<svg class="mai-petal" style="${s}" viewBox="0 0 24 24"><g><circle cx="12" cy="5.8" r="3.6" fill="#FFF0B8"/><circle cx="17.8" cy="10" r="3.6" fill="#F6C952"/><circle cx="15.6" cy="16.8" r="3.6" fill="#E0A126"/><circle cx="8.4" cy="16.8" r="3.6" fill="#F0BC40"/><circle cx="6.2" cy="10" r="3.6" fill="#FBE085"/></g><circle cx="12" cy="12" r="2.2" fill="#9E1620"/></svg>`;
    if (it.kind === 'dao') return `<svg class="mai-petal" style="${s}" viewBox="0 0 24 24"><g><circle cx="12" cy="6" r="3.4" fill="#F9C0C9"/><circle cx="17.5" cy="10.2" r="3.4" fill="#F295A5"/><circle cx="15.4" cy="16.6" r="3.4" fill="#DF7287"/><circle cx="8.6" cy="16.6" r="3.4" fill="#EC8A9C"/><circle cx="6.5" cy="10.2" r="3.4" fill="#F7AEBC"/></g><circle cx="12" cy="12" r="2" fill="#FCE9B8"/></svg>`;
    return `<svg class="mai-petal" style="${s}" viewBox="0 0 20 20"><path d="M10 1 C14.5 5, 16 11.5, 10 19 C4 11.5, 5.5 5, 10 1 Z" fill="#E8BE67"/></svg>`;
  }).join('');
}

// ---------- #10 5-Layer True Depth Parallax Backdrop ----------
function ensureParallaxBg() {
  if (document.getElementById('bgParallaxLayer')) return;
  const el = document.createElement('div');
  el.id = 'bgParallaxLayer';
  el.className = 'bg-parallax-layer';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `
    <div class="px-plane px-starfield" data-speed="0.06"></div>
    <div class="px-plane px-coin-lattice" data-speed="0.14"></div>
    <svg class="px-dongson-bg dongson-spin-slow" viewBox="0 0 400 400" fill="none">
      <circle cx="200" cy="200" r="192" stroke="#E8BE67" stroke-width="1.2"/>
      <circle cx="200" cy="200" r="168" stroke="#E8BE67" stroke-width="0.9" stroke-dasharray="6 8"/>
      <circle cx="200" cy="200" r="138" stroke="#FCE9B8" stroke-width="0.8"/>
      <circle cx="200" cy="200" r="96" stroke="#E8BE67" stroke-width="1.1" stroke-dasharray="3 5"/>
      <circle cx="200" cy="200" r="52" stroke="#E8BE67" stroke-width="0.8"/>
      <path d="M200 10 L212 188 L390 200 L212 212 L200 390 L188 212 L10 200 L188 188 Z" stroke="#E8BE67" stroke-width="0.9" opacity="0.65"/>
      <path d="M66 66 L191 186 L334 66 L214 191 L334 334 L209 214 L66 334 L186 209 Z" stroke="#FCE9B8" stroke-width="0.7" opacity="0.45"/>
    </svg>
    <div class="px-plane px-cloud-ridges" data-speed="0.28">
      <svg class="px-ridge-svg" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <path d="M0 240 Q180 150 390 215 T810 185 T1220 210 Q1350 175 1440 210 L1440 320 L0 320 Z" fill="#3A1113" stroke="#E8BE67" stroke-opacity="0.45" stroke-width="1.2"/>
        <path d="M0 278 Q240 210 520 258 T1040 238 Q1280 210 1440 264 L1440 320 L0 320 Z" fill="#21090A" stroke="#E8BE67" stroke-opacity="0.28" stroke-width="1"/>
      </svg>
      <svg class="px-cloud-svg" viewBox="0 0 280 90" fill="none">
        <path class="svg-draw-line" d="M12 68 Q44 38 78 52 Q104 20 142 36 Q168 18 198 44 Q236 32 268 68" stroke="#E8BE67" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M40 78 Q88 54 134 68 Q178 46 232 76" stroke="#FCE9B8" stroke-width="1" stroke-linecap="round"/>
      </svg>
    </div>
    <div class="px-plane px-moon-glow" data-speed="-0.18">
      <svg class="px-moon-svg" viewBox="0 0 200 200" fill="none">
        <circle cx="100" cy="100" r="78" stroke="#E8BE67" stroke-width="1" stroke-dasharray="6 6"/>
        <circle cx="100" cy="100" r="56" fill="#FCE9B8" fill-opacity="0.18"/>
      </svg>
    </div>
    <div class="px-plane px-side-lantern" data-speed="0.38">
      <svg class="px-side-lantern-svg lantern-swing" viewBox="0 0 44 84">
        <line x1="22" y1="0" x2="22" y2="16" stroke="#E8BE67" stroke-width="1.3"/>
        <path d="M14 16 L30 16 L34 32 L30 48 L14 48 L10 32 Z" fill="#A61822" stroke="#FCE9B8" stroke-width="1"/>
        <circle cx="22" cy="32" r="8" fill="#FFE89C" opacity="0.55"/>
        <line x1="22" y1="48" x2="22" y2="74" stroke="#E8BE67" stroke-width="1.3"/>
      </svg>
    </div>`;
  document.body.prepend(el);
}

let ripplesBound = false;
function bindGlobalRipples() {
  if (ripplesBound || REDUCED()) return;
  ripplesBound = true;
  document.addEventListener('pointerdown', e => {
    const btn = e.target.closest?.('button:not(.toggle-track):not(.ch-btn):not(.gong-hit-wrap):not(.fab-3d-add), .btn, a.sm');
    if (!btn || btn.disabled) return;
    const r = btn.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const size = Math.max(r.width, r.height) * 1.1;
    const sp = document.createElement('span');
    sp.className = 'btn-ripple';
    sp.style.width = `${size}px`; sp.style.height = `${size}px`;
    sp.style.left = `${e.clientX - r.left}px`; sp.style.top = `${e.clientY - r.top}px`;
    btn.appendChild(sp);
    sp.addEventListener('animationend', () => sp.remove());
  });
}

// ---------- Live Atmosphere on Red-Envelope Login Stage ----------
let loginParallaxBound = false;
export function initLoginAtmosphere() {
  ensureParallaxBg();
  FW.init();
  bindGlobalRipples();
  syncMaiPetals(Math.max(45, getTetPrefs().maiIntensity));
  if (!REDUCED()) {
    const env = document.querySelector('.login-envelope');
    if (env) gsap.from(env, { y: 24, scale: 0.96, opacity: 0, duration: 0.56, ease: 'power3.out', clearProps: 'transform,opacity' });
    const scrolls = document.querySelectorAll('.lien-scroll-wrap');
    if (scrolls.length) gsap.from(scrolls, { y: -22, opacity: 0, duration: 0.55, stagger: 0.12, delay: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' });
  }
  if (!loginParallaxBound && !COARSE() && !REDUCED()) {
    loginParallaxBound = true;
    let tx = 0, ty = 0, cx = 0, cy = 0, pRaf = 0;
    const step = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      if (document.body.classList.contains('auth')) {
        document.querySelectorAll('#bgParallaxLayer .px-plane').forEach(p => {
          const sp = Number(p.dataset.speed || 0.14);
          p.style.transform = `translate3d(${(cx * sp * 36).toFixed(1)}px, ${(cy * sp * 36).toFixed(1)}px, 0)`;
        });
      }
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.004) pRaf = requestAnimationFrame(step);
      else pRaf = 0;
    };
    document.addEventListener('pointermove', e => {
      if (!document.body.classList.contains('auth')) return;
      tx = (e.clientX / window.innerWidth) - 0.5;
      ty = (e.clientY / window.innerHeight) - 0.5;
      if (!pRaf) pRaf = requestAnimationFrame(step);
    }, { passive: true });
  }
}

// ---------- #01 Ceremonial Engraved Lacquer Doors ----------
let curtainTimerOpen = 0, curtainTimerDone = 0, curtainActiveUntil = 0;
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
        <span class="curtain-ring"></span>
        <span class="curtain-ring ring-2"></span>
        <svg class="dongson-spin-slow" width="92" height="92" viewBox="0 0 100 100" fill="none" style="position:absolute;opacity:0.45;">
          <circle cx="50" cy="50" r="46" stroke="#380509" stroke-width="1" stroke-dasharray="3 4"/>
          <circle cx="50" cy="50" r="39" stroke="#5B0A12" stroke-width="0.9"/>
          <path d="M50 4 L52 10 L50 14 L48 10 Z M50 96 L52 90 L50 86 L48 90 Z M4 50 L10 52 L14 50 L10 48 Z M96 50 L90 52 L86 50 L90 48 Z" fill="#5B0A12"/>
        </svg>
        <span class="font-editorial" style="font-size:34px;font-weight:800;color:#380509;position:relative;z-index:2;">K</span>
      </div>
      <div>
        <div class="font-editorial" style="font-size:22px;font-weight:700;color:#FCE9B8;letter-spacing:0.22em;">KẺNG BBQ</div>
        <div style="font-size:12px;color:rgba(232,190,103,0.92);letter-spacing:0.18em;text-transform:uppercase;margin-top:4px;">Đêm Nướng Sum Vầy · Xuân Bính Ngọ</div>
      </div>
      <button type="button" class="curtain-skip" id="curtainSkipBtn">Vào trang</button>
    </div>`;
  document.body.appendChild(c);
  c.querySelector('#curtainSkipBtn').onclick = () => dismissCurtain();
  return c;
}
function dismissCurtain() {
  const c = document.getElementById('openingCurtain');
  if (!c) return;
  clearTimeout(curtainTimerOpen);
  clearTimeout(curtainTimerDone);
  c.classList.add('is-opening');
  curtainTimerDone = setTimeout(() => { c.classList.add('curtain-done'); c.classList.remove('is-opening'); }, 900);
}
export function replayOpeningCurtain() {
  if (REDUCED()) return;
  const c = buildCurtainEl();
  clearTimeout(curtainTimerOpen);
  clearTimeout(curtainTimerDone);
  c.classList.remove('curtain-done', 'is-opening');
  void c.offsetWidth;
  curtainActiveUntil = Date.now() + 1400;
  SoundFX.gong();
  curtainTimerOpen = setTimeout(() => {
    c.classList.add('is-opening');
    FW.rocket(window.innerWidth * 0.28, Math.max(46, window.innerHeight * 0.10));
    setTimeout(() => FW.rocket(window.innerWidth * 0.72, Math.max(52, window.innerHeight * 0.12)), 160);
  }, 480);
  curtainTimerDone = setTimeout(() => { c.classList.add('curtain-done'); c.classList.remove('is-opening'); }, 1400);
}

// ---------- Persistent Global State ----------
let atmoReady = false, scrollVel = 0, perfTier = 'cinema', measuredFps = 0, ambientTimer = 0;
let activeRouteId = 'tong-quan';
let heroCleanup = null, hScrollCleanup = null, layeredTiltCleanup = null, marqueeStop = null;
const pillRectMemory = {};

export function getPerfInfo() { return { fps: measuredFps, tier: perfTier }; }

export function applyShiftEmber() {
  const h = Number(new Date().toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', hourCycle: 'h23' }));
  const alpha = h < 11 ? '0.18' : h < 17 ? '0.24' : '0.34';
  document.documentElement.style.setProperty('--ember-alpha', alpha);
}

export function bindModalSheetDrag(d) {
  const handle = d?.querySelector?.('.sheet-handle');
  if (!handle) return;
  let startY = 0, curDy = 0, dragging = false;
  handle.addEventListener('touchstart', e => {
    if (!e.touches.length) return;
    dragging = true; startY = e.touches[0].clientY; curDy = 0;
    d.style.transition = 'none';
  }, { passive: true });
  handle.addEventListener('touchmove', e => {
    if (!dragging || !e.touches.length) return;
    curDy = Math.max(0, e.touches[0].clientY - startY);
    d.style.transform = `translate3d(0, ${curDy}px, 0)`;
  }, { passive: true });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    d.style.transition = 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)';
    if (curDy > 90) { d.style.transform = 'translate3d(0, 100%, 0)'; setTimeout(() => { d.style.transform = ''; d.style.transition = ''; d.close(); }, 180); }
    else { d.style.transform = ''; setTimeout(() => { d.style.transition = ''; }, 240); }
  };
  handle.addEventListener('touchend', end, { passive: true });
  handle.addEventListener('touchcancel', end, { passive: true });
}

// ---------- Scroll Chapter Rail ----------
export function scrollToChapter(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
export function setChapterRailVisible(show, routeId = '') {
  if (routeId) activeRouteId = routeId;
  const rail = document.getElementById('chapterRail');
  if (rail) rail.style.visibility = show ? 'visible' : 'hidden';
}

// ---------- Persistent Global Atmosphere Setup (idempotent) ----------
export function initTetAtmosphere() {
  if (atmoReady) return;
  atmoReady = true;
  applyShiftEmber();

  // 1. 5-layer depth parallax backdrop
  ensureParallaxBg();

  // 2. Scroll Progress + Glowing Spark Head + Route Line + Silk Veil
  const pb = document.createElement('div'); pb.id = 'scrollProgressBar'; pb.setAttribute('aria-hidden', 'true');
  const ph = document.createElement('div'); ph.id = 'scrollProgressHead'; ph.setAttribute('aria-hidden', 'true');
  const rl = document.createElement('div'); rl.id = 'routeProgressLine'; rl.setAttribute('aria-hidden', 'true');
  const sv = document.createElement('div'); sv.id = 'pageSilkVeil'; sv.setAttribute('aria-hidden', 'true');
  document.body.append(pb, ph, rl, sv);

  // 3. B2 Floating Chapter Rail (xl+ on Tổng quan)
  const rail = document.createElement('nav');
  rail.id = 'chapterRail';
  rail.setAttribute('aria-label', 'Chương nội dung');
  rail.innerHTML = [
    ['1', 'chapter1', '01 · Khai ca'],
    ['2', 'chapter2', '02 · Đón khách'],
    ['3', 'chapter3', '03 · Lắng nghe'],
  ].map(([n, target, lbl]) => `<button type="button" class="ch-btn ${n === '1' ? 'is-active' : ''}" data-ch="${n}" data-ch-target="${target}"><span class="ch-label">${lbl}</span><span class="ch-dot"></span></button>`).join('');
  document.body.appendChild(rail);
  rail.querySelectorAll('.ch-btn').forEach(btn => { btn.onclick = () => scrollToChapter(btn.dataset.chTarget); });

  // 4. Fireworks Canvas + 3-Depth Tumbling Hoa Mai / Đào
  FW.init();
  syncMaiPetals(getTetPrefs().maiIntensity);

  // 5. Floating Chart Tooltip (safeTop clamp + click bar firework burst)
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

  // 6. Global Card Spotlight Tracking (--sx / --sy) for iridescent foil glare
  if (!COARSE() && !REDUCED()) {
    document.addEventListener('pointermove', e => {
      const card = e.target.closest?.('.spotlight-card, .card-interactive');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--sx', `${(e.clientX - r.left).toFixed(1)}px`);
      card.style.setProperty('--sy', `${(e.clientY - r.top).toFixed(1)}px`);
    }, { passive: true });
  }

  // 7. Global Tactile Click Ripples on buttons
  bindGlobalRipples();

  // 8. Continuous Inertial Scroll Choreography Engine
  bindScrollEngine();

  // 9. Custom Contextual Gold Cursor + Smoothed Mai Wind Breeze
  if (!COARSE() && !REDUCED()) {
    const ring = document.createElement('div');
    ring.id = 'customCursorRing';
    ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring);
    let rx = -100, ry = -100, tx = -100, ty = -100, cRaf = 0;
    let breezeTarget = 0, breezeCur = 0, bRaf = 0;
    const stepCursor = () => {
      rx += (tx - rx) * 0.2; ry += (ty - ry) * 0.2;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (Math.abs(tx - rx) + Math.abs(ty - ry) > 0.2) cRaf = requestAnimationFrame(stepCursor);
      else cRaf = 0;
    };
    const stepBreeze = () => {
      breezeCur += (breezeTarget - breezeCur) * 0.08;
      const ml = document.getElementById('maiLayer');
      if (ml) ml.style.transform = `translate3d(${breezeCur.toFixed(1)}px, 0, 0)`;
      if (Math.abs(breezeTarget - breezeCur) > 0.1) bRaf = requestAnimationFrame(stepBreeze);
      else bRaf = 0;
    };
    document.addEventListener('pointermove', e => {
      const p = getTetPrefs();
      if (p.ambientFxEnabled && perfTier === 'cinema') {
        FW.trail(e.clientX, e.clientY);
        tx = e.clientX; ty = e.clientY;
        ring.classList.add('is-active');
        if (e.target.closest?.('#heroGongBtn')) { ring.textContent = 'KẺNG'; ring.classList.add('cursor-pill'); ring.classList.remove('cursor-hover'); }
        else if (e.target.closest?.('#hScrollTrack') && !e.target.closest?.('button, a')) { ring.textContent = 'KÉO'; ring.classList.add('cursor-pill'); ring.classList.remove('cursor-hover'); }
        else if (e.target.closest?.('[data-magnetic], button, a, select, input')) { ring.textContent = ''; ring.classList.remove('cursor-pill'); ring.classList.add('cursor-hover'); }
        else { ring.textContent = ''; ring.classList.remove('cursor-pill', 'cursor-hover'); }
        if (!cRaf) cRaf = requestAnimationFrame(stepCursor);
      } else {
        ring.classList.remove('is-active');
      }
      breezeTarget = ((e.clientX / window.innerWidth) - 0.5) * -28;
      if (!bRaf) bRaf = requestAnimationFrame(stepBreeze);
    }, { passive: true });
    document.addEventListener('mouseleave', () => ring.classList.remove('is-active'));
  }

  // 10. Ambient Distant Sky Fireworks (every 20s when ambientFxEnabled on Tổng quan)
  if (!ambientTimer) {
    ambientTimer = setInterval(() => {
      const p = getTetPrefs();
      if (!p.ambientFxEnabled || document.hidden || REDUCED() || perfTier !== 'cinema') return;
      if (activeRouteId !== 'tong-quan' || window.scrollY > 320) return;
      FW.ambientBurst(window.innerWidth * (0.74 + Math.random() * 0.18), window.innerHeight * (0.08 + Math.random() * 0.08));
    }, 20000);
  }

  // 11. Adaptive FPS Watchdog
  if (!REDUCED()) {
    setTimeout(() => {
      let frames = 0; const t0 = performance.now();
      const probe = now => {
        frames++;
        if (frames < 90 && now - t0 < 2200) { requestAnimationFrame(probe); return; }
        const fps = Math.round(frames / Math.max(0.1, (now - t0) / 1000));
        measuredFps = fps;
        if (fps < 35) {
          perfTier = 'lite';
          document.documentElement.classList.add('perf-lite');
          syncMaiPetals(Math.min(40, getTetPrefs().maiIntensity));
        }
      };
      requestAnimationFrame(probe);
    }, 1500);
  }

  // 12. Resize sync for sliding pill thumbs & sidebar active rail
  window.addEventListener('resize', () => {
    syncAllSlidingPills();
    syncSidebarNavRail();
  }, { passive: true });

  // 13. Ceremonial Opening Curtain once per session
  try {
    if (!REDUCED() && !sessionStorage.getItem('keng_tet_curtain')) {
      sessionStorage.setItem('keng_tet_curtain', '1');
      replayOpeningCurtain();
    }
  } catch {}
}

function bindScrollEngine() {
  const layer = document.getElementById('bgParallaxLayer');
  const planes = layer ? [...layer.querySelectorAll('.px-plane')] : [];
  const bar = document.getElementById('scrollProgressBar');
  const head = document.getElementById('scrollProgressHead');
  const topbar = document.getElementById('branchBar');
  let targetY = window.scrollY || 0, currentY = targetY, lastY = targetY, raf = 0;

  function apply() {
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.max(0, Math.min(1, currentY / docH));
    if (bar) bar.style.transform = `scaleX(${pct.toFixed(4)})`;
    if (head) { head.style.left = `${(pct * 100).toFixed(2)}%`; head.style.opacity = pct > 0.01 ? '1' : '0'; }
    if (topbar) topbar.classList.toggle('topbar-scrolled', targetY > 20);

    const rail = document.getElementById('chapterRail');
    if (rail && activeRouteId === 'tong-quan') {
      const mid = window.innerHeight * 0.36;
      let activeCh = '1';
      [1, 2, 3].forEach(n => {
        const chEl = document.getElementById('chapter' + n);
        if (chEl && chEl.getBoundingClientRect().top <= mid) activeCh = String(n);
      });
      rail.querySelectorAll('.ch-btn').forEach(b => b.classList.toggle('is-active', b.dataset.ch === activeCh));
    }

    if (REDUCED()) return;
    planes.forEach(p => { p.style.transform = `translate3d(0, ${(-currentY * Number(p.dataset.speed || 0.14)).toFixed(1)}px, 0)`; });

    const hero = document.getElementById('heroPlaque3D');
    if (hero && currentY < 560 && !hero.matches(':hover')) {
      const t = Math.max(0, Math.min(1, currentY / 460));
      hero.style.transform = `perspective(1100px) translate3d(0, ${(t * 18).toFixed(1)}px, 0) scale(${(1 - t * 0.035).toFixed(3)})`;
    }
    document.querySelectorAll('.scroll-spin-ornament').forEach(el => {
      el.style.transform = `rotate(${(currentY * 0.45).toFixed(1)}deg)`;
    });

    const vh = window.innerHeight;
    document.querySelectorAll('[data-scroll-scrub="unfold"]').forEach(el => {
      const r = el.getBoundingClientRect();
      const enter = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.58)));
      const inv = 1 - enter;
      el.style.transform = `perspective(1000px) translate3d(0, ${(inv * 22).toFixed(1)}px, 0) rotateX(${(inv * 5.5).toFixed(2)}deg) scale(${(0.968 + enter * 0.032).toFixed(3)})`;
    });

    const nodes = [...document.querySelectorAll('.lantern-time-node')];
    if (nodes.length) {
      let best = null, bestD = Infinity;
      const mid = vh * 0.45;
      nodes.forEach(n => {
        const r = n.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bestD) { bestD = d; best = n; }
      });
      nodes.forEach(n => n.classList.toggle('lantern-center-lit', n === best && bestD < vh * 0.28));
    }
  }
  function tick() {
    currentY += (targetY - currentY) * 0.14;
    scrollVel = scrollVel * 0.85 + (targetY - lastY) * 0.15; lastY = targetY;
    apply();
    if (Math.abs(targetY - currentY) > 0.35 || Math.abs(scrollVel) > 0.15) raf = requestAnimationFrame(tick);
    else { currentY = targetY; scrollVel = 0; apply(); raf = 0; }
  }
  window.addEventListener('scroll', () => { targetY = window.scrollY || 0; if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  window.addEventListener('resize', () => { targetY = window.scrollY || 0; apply(); }, { passive: true });
  apply();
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

// ---------- UI Helpers: Sliding Pills, Sidebar Rail, Route Sweep, Sub-Panel, Toast, Shake, Highlight ----------
export function syncAllSlidingPills(root = document) {
  root.querySelectorAll('[data-pill-group]').forEach(track => {
    const key = track.dataset.pillGroup;
    const activeBtn = track.querySelector('[data-pill-active="true"], .pill-btn.on');
    if (!activeBtn) return;
    track.classList.add('has-thumb');
    let thumb = track.querySelector('.pill-thumb');
    if (!thumb) {
      thumb = document.createElement('span');
      thumb.className = 'pill-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      track.prepend(thumb);
    }
    const nextL = activeBtn.offsetLeft, nextW = activeBtn.offsetWidth;
    if (!nextW) return;
    const prev = pillRectMemory[key];
    if (prev && !REDUCED() && (prev.l !== nextL || prev.w !== nextW)) {
      thumb.style.transition = 'none';
      thumb.style.transform = `translate3d(${prev.l}px, 0, 0)`;
      thumb.style.width = `${prev.w}px`;
      void thumb.offsetWidth;
      thumb.style.transition = '';
    }
    thumb.style.transform = `translate3d(${nextL}px, 0, 0)`;
    thumb.style.width = `${nextW}px`;
    pillRectMemory[key] = { l: nextL, w: nextW };
  });
}

export function syncSidebarNavRail() {
  const rail = document.getElementById('sidebarNavRail');
  const nav = document.querySelector('.side nav');
  if (!rail || !nav) return;
  const active = nav.querySelector('a.on');
  if (!active) { rail.style.opacity = '0'; return; }
  rail.style.opacity = '1';
  rail.style.transform = `translate3d(0, ${active.offsetTop + 8}px, 0)`;
  rail.style.height = `${Math.max(20, active.offsetHeight - 16)}px`;
}

export async function playRouteTransition(forward, viewEl, workFn) {
  const line = document.getElementById('routeProgressLine');
  const veil = document.getElementById('pageSilkVeil');
  if (REDUCED() || !viewEl) { await workFn(); return; }
  if (line) { line.classList.remove('is-done'); void line.offsetWidth; line.classList.add('is-running'); }
  if (veil) { veil.classList.remove('sweep-fwd', 'sweep-back'); void veil.offsetWidth; veil.classList.add(forward ? 'sweep-fwd' : 'sweep-back'); }
  viewEl.classList.add(forward ? 'view-exit-fwd' : 'view-exit-back');
  await new Promise(r => setTimeout(r, 140));
  await workFn();
  viewEl.classList.remove('view-exit-fwd', 'view-exit-back');
  if (line) { line.classList.remove('is-running'); line.classList.add('is-done'); }
}

export function switchSubPanel(stageId, dir, mutateFn, htmlFn, afterFn, root = document) {
  const stage = root.querySelector('#' + stageId) || document.getElementById(stageId);
  if (!stage) { mutateFn(); afterFn?.(); return; }
  if (REDUCED()) {
    mutateFn();
    stage.innerHTML = htmlFn();
    syncAllSlidingPills(root);
    afterFn?.(stage);
    return;
  }
  const exitCls = dir >= 0 ? 'stage-exit-left' : 'stage-exit-right';
  const enterCls = dir >= 0 ? 'stage-enter-right' : 'stage-enter-left';
  stage.classList.remove('stage-exit-left', 'stage-exit-right', 'stage-enter-left', 'stage-enter-right');
  stage.classList.add(exitCls);
  setTimeout(() => {
    mutateFn();
    stage.innerHTML = htmlFn();
    stage.querySelectorAll('.timeline-silk').forEach(el => el.classList.add('silk-drawn'));
    stage.classList.remove(exitCls);
    stage.classList.add(enterCls);
    void stage.offsetWidth;
    requestAnimationFrame(() => {
      stage.classList.remove(enterCls);
      syncAllSlidingPills(root);
      afterFn?.(stage);
    });
  }, 150);
}

export function triggerVisualsNow(container = document) {
  container.querySelectorAll('[data-scroll-chart]').forEach(el => el.classList.add('chart-triggered'));
  container.querySelectorAll('[data-scroll-fan]').forEach(el => el.classList.add('fan-triggered'));
  container.querySelectorAll('[data-scroll-hbars]').forEach(el => el.classList.add('hbars-triggered'));
  container.querySelectorAll('.mai-divider').forEach(el => el.classList.add('is-in'));
  container.querySelectorAll('.timeline-silk').forEach(el => el.classList.add('silk-drawn'));
}

export function withFlip(selector, mutateFn, root = document) {
  if (REDUCED()) { mutateFn(); return; }
  const targets = root.querySelectorAll(selector);
  const state = targets.length ? Flip.getState(targets) : null;
  mutateFn();
  if (state) {
    Flip.from(state, { duration: 0.34, ease: 'power2.out', absolute: false, simple: true });
  }
}

export function highlightSavedRow(selector) {
  requestAnimationFrame(() => {
    const el = document.querySelector(selector);
    if (!el) return;
    try { el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch {}
    el.classList.remove('just-saved-pulse');
    void el.offsetWidth;
    el.classList.add('just-saved-pulse');
    setTimeout(() => el.classList.remove('just-saved-pulse'), 1700);
  });
}

export function shakeField(el) {
  if (!el) return;
  el.classList.remove('field-shake');
  void el.offsetWidth;
  el.classList.add('field-shake');
  try { el.focus(); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch {}
  setTimeout(() => el.classList.remove('field-shake'), 650);
}

export function showTetToast(msg, isError = false) {
  let box = document.getElementById('toastBox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toastBox';
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    document.body.append(box);
  }
  while (box.children.length >= 2) box.firstElementChild.remove();
  const life = isError ? 4800 : 2800;
  const el = document.createElement('div');
  el.className = 'tet-toast' + (isError ? ' err' : '');
  const mai = '<svg width="16" height="16" viewBox="0 0 24 24" style="flex-shrink:0" aria-hidden="true"><circle cx="12" cy="5.5" r="3.4" fill="#FBE085"/><circle cx="18.2" cy="10" r="3.4" fill="#F5C954"/><circle cx="15.8" cy="17.2" r="3.4" fill="#DF9F26"/><circle cx="8.2" cy="17.2" r="3.4" fill="#F0BC42"/><circle cx="5.8" cy="10" r="3.4" fill="#FFF0B8"/><circle cx="12" cy="12" r="2.2" fill="#9E1620"/></svg>';
  const span = document.createElement('span');
  span.textContent = msg;
  const bar = document.createElement('span');
  bar.className = 'toast-bar';
  bar.style.animationDuration = `${life}ms`;
  el.innerHTML = mai;
  el.append(span, bar);
  box.appendChild(el);
  requestAnimationFrame(() => el.classList.add('is-shown'));
  setTimeout(() => {
    if (!el.isConnected) return;
    el.classList.remove('is-shown');
    setTimeout(() => el.remove(), 240);
  }, life);
}

// ---------- Cleanup & Main View GSAP Orchestration ----------
export function cleanupViewMotion() {
  ScrollTrigger.getAll().forEach(t => t.kill());
  if (marqueeStop) { marqueeStop(); marqueeStop = null; }
  if (heroCleanup) { heroCleanup(); heroCleanup = null; }
  if (hScrollCleanup) { hScrollCleanup(); hScrollCleanup = null; }
  if (layeredTiltCleanup) { layeredTiltCleanup(); layeredTiltCleanup = null; }
}

function animateFanScore(container) {
  const el = container?.querySelector('[data-fan-score]');
  if (!el || REDUCED()) return;
  const target = Number(el.dataset.fanScore);
  if (!Number.isFinite(target) || target <= 0) return;
  const obj = { v: 0 };
  gsap.to(obj, {
    v: target, duration: 0.62, ease: 'power2.out',
    onUpdate: () => { el.textContent = obj.v.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '★'; },
    onComplete: () => { el.textContent = target.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + '★'; },
  });
}

export function animateView(root, { quiet = false, routeId = '' } = {}) {
  if (!root) return;
  cleanupViewMotion();
  if (routeId) activeRouteId = routeId;

  syncAllSlidingPills(document);
  syncSidebarNavRail();

  if (REDUCED()) {
    root.querySelectorAll('.stagger-item').forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
    triggerVisualsNow(root);
    return;
  }

  // Wait if the ceremonial opening doors are currently parting so reveals play visibly!
  const curtainDelay = Math.max(0, Math.min(0.65, (curtainActiveUntil - Date.now() - 350) / 1000));

  // 1. Word & Line Masked Reveals
  if (!quiet) {
    const words = root.querySelectorAll('.reveal-word');
    if (words.length) {
      gsap.from(words, {
        yPercent: 115, rotation: 2, opacity: 0, duration: 0.62,
        stagger: 0.055, delay: curtainDelay, ease: 'power3.out', clearProps: 'transform,opacity',
      });
    }
    const lines = root.querySelectorAll('.reveal-line');
    if (lines.length) {
      gsap.from(lines, {
        y: 14, rotation: 0.8, opacity: 0, duration: 0.48,
        stagger: 0.06, delay: curtainDelay + 0.1, ease: 'power2.out', clearProps: 'transform,opacity',
      });
    }
  }

  // 2. Staggered Card Entrance — keep scroll-scrub="unfold" elements free of GSAP transform overrides!
  const plainCards = [...root.querySelectorAll('.stagger-item:not([data-scroll-scrub="unfold"])')];
  const unfoldCards = [...root.querySelectorAll('.stagger-item[data-scroll-scrub="unfold"]')];
  if (plainCards.length) {
    if (quiet) {
      gsap.set(plainCards, { opacity: 1, y: 0 });
    } else {
      gsap.set(plainCards, { opacity: 0, y: 22, scale: 0.98 });
      ScrollTrigger.batch(plainCards, {
        start: 'top 96%',
        once: true,
        onEnter: batch => gsap.to(batch, {
          opacity: 1, y: 0, scale: 1, duration: 0.54,
          stagger: 0.055, delay: curtainDelay, ease: 'power3.out', clearProps: 'transform,opacity',
        }),
      });
    }
  }
  if (unfoldCards.length) {
    if (quiet) {
      gsap.set(unfoldCards, { opacity: 1 });
    } else {
      gsap.set(unfoldCards, { opacity: 0 });
      ScrollTrigger.batch(unfoldCards, {
        start: 'top 96%',
        once: true,
        onEnter: batch => gsap.to(batch, {
          opacity: 1, duration: 0.52,
          stagger: 0.055, delay: curtainDelay, ease: 'power2.out', clearProps: 'opacity',
        }),
      });
    }
  }

  // 3. Scroll-Triggered Charts, Silk Folding Fans, Horizontal Bars, Dividers & Silk Timeline
  root.querySelectorAll('[data-scroll-chart], [data-scroll-fan], [data-scroll-hbars], .mai-divider, .timeline-silk').forEach(el => {
    const fire = () => {
      if (el.hasAttribute('data-scroll-chart')) el.classList.add('chart-triggered');
      if (el.hasAttribute('data-scroll-fan')) { el.classList.add('fan-triggered'); if (!quiet) animateFanScore(el); }
      if (el.hasAttribute('data-scroll-hbars')) el.classList.add('hbars-triggered');
      if (el.classList.contains('mai-divider')) el.classList.add('is-in');
      if (el.classList.contains('timeline-silk')) el.classList.add('silk-drawn');
    };
    if (quiet) { fire(); return; }
    ScrollTrigger.create({ trigger: el, start: 'top 96%', once: true, onEnter: fire });
  });
  setTimeout(() => {
    plainCards.forEach(el => {
      const stuck = parseFloat(getComputedStyle(el).opacity) < 0.9;
      el.style.opacity = '1';
      if (stuck && !el.matches(':hover')) el.style.transform = '';
    });
    unfoldCards.forEach(el => { el.style.opacity = '1'; });
    triggerVisualsNow(root);
  }, Math.round(curtainDelay * 1000) + 560);

  // 4. GSAP KPI Counters + Gold Landing Flash
  if (!quiet) {
    root.querySelectorAll('[data-count]').forEach(el => {
      const target = Number(el.dataset.count);
      const kind = el.dataset.kind || 'num';
      if (!Number.isFinite(target) || target === 0) return;
      const startVal = kind === 'f1' ? +(target * 0.78).toFixed(2) : (target > 20 ? Math.round(target * 0.55) : 0);
      const obj = { v: startVal };
      el.classList.remove('num-land-flash');
      gsap.to(obj, {
        v: target, duration: kind === 'vnd' ? 0.78 : 0.58, delay: curtainDelay + 0.08, ease: 'power3.out',
        onUpdate: () => {
          if (kind === 'vnd') el.textContent = Math.round(obj.v).toLocaleString('vi-VN') + ' ₫';
          else if (kind === 'f1') el.textContent = obj.v.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
          else el.textContent = Math.round(obj.v).toLocaleString('vi-VN');
        },
        onComplete: () => {
          if (kind === 'vnd') el.textContent = Math.round(target).toLocaleString('vi-VN') + ' ₫';
          else if (kind === 'f1') el.textContent = target.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
          else el.textContent = Math.round(target).toLocaleString('vi-VN');
          el.classList.add('num-land-flash');
        },
      });
    });
  }

  // 5. Desktop Inertial 3D Hero Tilt, Card 3D Tilt, Magnetic Buttons, Coverflow & Survey Wave
  if (!COARSE()) {
    bindInertialHero3D(root);
    bindLayeredTilt3D(root);
    bindMagnetic(document);
  }
  bindMarquee(root);
  bindHorizontalScroll3D(root);
  bindSurveyWave(root);
}

// ---------- Inertial 3D Hero Plaque + Pendulum Lantern + 6-Layer Parallax ----------
function bindInertialHero3D(root) {
  if (heroCleanup) { heroCleanup(); heroCleanup = null; }
  const card = root.querySelector('#heroPlaque3D');
  if (!card) return;
  const layers = [...card.querySelectorAll('.papercut-layer')];
  const lantern = card.querySelector('#heroLanternSwingGroup');
  let tRotX = 0, tRotY = 0, cRotX = 0, cRotY = 0, tLift = 0, cLift = 0, tDx = 0, tDy = 0, cDx = 0, cDy = 0;
  let lastPx = 0.5, lanternAng = 0, lanternVel = 0, raf = 0;
  const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
  function step() {
    cRotX += (tRotX - cRotX) * 0.12; cRotY += (tRotY - cRotY) * 0.12; cLift += (tLift - cLift) * 0.14;
    cDx += (tDx - cDx) * 0.12; cDy += (tDy - cDy) * 0.12;
    lanternVel += -lanternAng * 0.032; lanternVel *= 0.92; lanternAng += lanternVel;
    card.style.transform = `perspective(1100px) rotateX(${cRotX.toFixed(2)}deg) rotateY(${cRotY.toFixed(2)}deg) translateY(${cLift.toFixed(2)}px)`;
    layers.forEach(l => {
      const d = Number(l.dataset.depth || 1);
      l.style.transform = `translate3d(${(cDx * d * 16).toFixed(1)}px, ${(cDy * d * 12).toFixed(1)}px, 0)`;
    });
    if (lantern) lantern.style.transform = `rotate(${lanternAng.toFixed(2)}deg)`;
    if (Math.abs(tRotX - cRotX) + Math.abs(tRotY - cRotY) + Math.abs(lanternAng) + Math.abs(lanternVel) > 0.025) raf = requestAnimationFrame(step);
    else raf = 0;
  }
  const onMove = e => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    const vx = px - lastPx; lastPx = px;
    tDx = px - 0.5; tDy = py - 0.5; tRotY = tDx * 7.4; tRotX = -tDy * 5.8; tLift = -4;
    lanternVel += Math.max(-2.8, Math.min(2.8, -vx * 40));
    card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    wake();
  };
  const onLeave = () => { tRotX = 0; tRotY = 0; tLift = 0; tDx = 0; tDy = 0; wake(); };
  card.addEventListener('pointermove', onMove, { passive: true });
  card.addEventListener('pointerleave', onLeave);
  heroCleanup = () => {
    card.removeEventListener('pointermove', onMove);
    card.removeEventListener('pointerleave', onLeave);
    if (raf) cancelAnimationFrame(raf);
  };
}

// ---------- Layered 3D Card Tilt ([data-tilt-3d]) ----------
function bindLayeredTilt3D(root) {
  if (layeredTiltCleanup) { layeredTiltCleanup(); layeredTiltCleanup = null; }
  const removers = [...root.querySelectorAll('[data-tilt-3d]')].map(card => {
    const onMove = e => {
      const r = card.getBoundingClientRect();
      const rx = -((e.clientY - r.top) / r.height - 0.5) * 9.5;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 10.5;
      card.style.transform = `perspective(760px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
    };
    const onLeave = () => { card.style.transform = ''; };
    card.addEventListener('pointermove', onMove, { passive: true });
    card.addEventListener('pointerleave', onLeave);
    return () => { card.removeEventListener('pointermove', onMove); card.removeEventListener('pointerleave', onLeave); };
  });
  layeredTiltCleanup = () => removers.forEach(fn => fn());
}

// ---------- Magnetic Buttons (Smooth rAF Spring Lerp + .mag-inner Parallax) ----------
export function bindMagnetic(root = document) {
  if (COARSE() || REDUCED()) return;
  root.querySelectorAll('[data-magnetic]').forEach(btn => {
    if (btn.dataset.magBound === '1') return;
    btn.dataset.magBound = '1';
    const inner = btn.querySelector('.mag-inner');
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const step = () => {
      cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
      btn.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      if (inner) inner.style.transform = `translate3d(${(cx * 0.45).toFixed(2)}px, ${(cy * 0.45).toFixed(2)}px, 0)`;
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.08) raf = requestAnimationFrame(step);
      else {
        raf = 0;
        if (!tx && !ty) { btn.style.transform = ''; if (inner) inner.style.transform = ''; }
      }
    };
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 10;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 8;
      if (!raf) raf = requestAnimationFrame(step);
    }, { passive: true });
    btn.addEventListener('pointerleave', () => {
      tx = 0; ty = 0;
      if (!raf) raf = requestAnimationFrame(step);
    });
  });
}

// ---------- #13 Double Counter-Scrolling Velocity Marquee ----------
function bindMarquee(root) {
  if (marqueeStop) { marqueeStop(); marqueeStop = null; }
  const wrap = root.querySelector('#kineticMarquee');
  const tA = root.querySelector('#marqueeTrackA');
  const tB = root.querySelector('#marqueeTrackB');
  if (!wrap || !tA || !tB || REDUCED()) return;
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
    const base = hovered ? 0.12 : 0.6;
    const boost = Math.max(-7, Math.min(7, scrollVel * 0.36));
    xA -= (base + boost); if (xA <= -wA) xA += wA; if (xA > 0) xA -= wA;
    xB += (base * 0.8 + boost * 0.85); if (xB >= 0) xB -= wB; if (xB < -wB * 2) xB += wB;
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

// ---------- #32 3D Coverflow Horizontal Scroll with Momentum & Progress ----------
export function bindHorizontalScroll3D(root = document) {
  if (hScrollCleanup) { hScrollCleanup(); hScrollCleanup = null; }
  const track = root.querySelector('#hScrollTrack') || document.getElementById('hScrollTrack');
  const prog = root.querySelector('#hScrollProgress') || document.getElementById('hScrollProgress');
  if (!track) return;
  const cards = [...track.querySelectorAll('.hscroll-card')];
  const update3D = () => {
    const tRect = track.getBoundingClientRect(), center = tRect.left + tRect.width / 2;
    let closest = null, best = Infinity;
    cards.forEach(c => {
      const r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - center);
      if (d < best) { best = d; closest = c; }
      if (!REDUCED()) {
        const norm = Math.max(-1.4, Math.min(1.4, (r.left + r.width / 2 - center) / Math.max(170, tRect.width * 0.48)));
        c.style.transform = `translateZ(${(18 - Math.min(34, Math.abs(norm) * 28)).toFixed(1)}px) rotateY(${(-norm * 22).toFixed(2)}deg) scale(${(1.04 - Math.min(0.16, Math.abs(norm) * 0.12)).toFixed(3)})`;
        c.style.opacity = (1 - Math.min(0.36, Math.abs(norm) * 0.25)).toFixed(2);
      }
    });
    cards.forEach(c => c.classList.toggle('hcard-focused', c === closest));
    if (prog) {
      const maxS = Math.max(1, track.scrollWidth - track.clientWidth);
      const ratio = track.scrollWidth <= track.clientWidth ? 1 : Math.max(0.2, Math.min(1, track.clientWidth / track.scrollWidth));
      const p = track.scrollWidth <= track.clientWidth ? 0 : track.scrollLeft / maxS;
      prog.style.width = `${(ratio * 100).toFixed(1)}%`;
      prog.style.transform = `translateX(${(p * ((1 / ratio) - 1) * 100).toFixed(1)}%)`;
    }
  };
  let down = false, startX = 0, startLeft = 0, lastX = 0, vel = 0, momRaf = 0, dragged = false;
  const momStep = () => {
    if (Math.abs(vel) < 0.35) { momRaf = 0; return; }
    track.scrollLeft -= vel; vel *= 0.92; momRaf = requestAnimationFrame(momStep);
  };
  const onDown = e => {
    if (e.target.closest('button, a')) return;
    if (momRaf) { cancelAnimationFrame(momRaf); momRaf = 0; }
    down = true; dragged = false; startX = e.pageX; lastX = e.pageX; startLeft = track.scrollLeft; vel = 0;
    track.classList.add('is-dragging');
  };
  const onMove = e => {
    if (!down) return;
    const dx = e.pageX - startX; vel = e.pageX - lastX; lastX = e.pageX;
    if (Math.abs(dx) > 4) dragged = true;
    track.scrollLeft = startLeft - dx * 1.15;
  };
  const onUp = () => {
    if (!down) return;
    down = false; track.classList.remove('is-dragging');
    if (Math.abs(vel) > 1.2) momRaf = requestAnimationFrame(momStep);
  };
  const onWheel = e => { if (e.shiftKey && track.scrollWidth > track.clientWidth) { e.preventDefault(); track.scrollLeft += e.deltaY; } };
  const onClickCap = e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } };
  track.addEventListener('scroll', update3D, { passive: true });
  track.addEventListener('mousedown', onDown);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  track.addEventListener('wheel', onWheel, { passive: false });
  track.addEventListener('click', onClickCap, true);
  root.querySelectorAll('[data-hscroll-dir]').forEach(btn => {
    btn.onclick = () => track.scrollBy({ left: Number(btn.dataset.hscrollDir) * 276, behavior: 'smooth' });
  });
  update3D();
  hScrollCleanup = () => {
    if (momRaf) cancelAnimationFrame(momRaf);
    track.removeEventListener('scroll', update3D);
    track.removeEventListener('mousedown', onDown);
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onUp);
    track.removeEventListener('wheel', onWheel);
    track.removeEventListener('click', onClickCap, true);
  };
}

// ---------- Survey Bar Wave Magnification ----------
export function bindSurveyWave(root = document) {
  if (REDUCED()) return;
  root.querySelectorAll('[data-scroll-hbars]').forEach(group => {
    const rows = [...group.querySelectorAll('.survey-row')];
    rows.forEach((row, idx) => {
      row.onmouseenter = () => rows.forEach((r, j) => {
        r.classList.toggle('wave-active', j === idx);
        r.classList.toggle('wave-near', Math.abs(j - idx) === 1);
      });
      row.onmouseleave = () => rows.forEach(r => r.classList.remove('wave-active', 'wave-near'));
    });
  });
}

// ---------- Sidebar Lantern Elastic Sway ----------
export function bindSidebarLanternSway() {
  const wrap = document.getElementById('sidebarLanternWrap');
  const grp = document.getElementById('sidebarLanternGroup');
  if (!wrap || !grp || COARSE() || REDUCED()) return;
  wrap.addEventListener('mouseenter', () => {
    gsap.fromTo(grp, { rotation: 8 }, { rotation: 0, duration: 1.4, ease: 'elastic.out(1, 0.3)', transformOrigin: 'top center' });
  });
}
