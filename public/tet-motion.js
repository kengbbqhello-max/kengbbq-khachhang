// Kẻng BBQ · Tet v7 Masterpiece Motion Engine (Zero-Dependency Native WAAPI + IntersectionObserver + FLIP)
const EASE_P3 = 'cubic-bezier(0.215, 0.61, 0.355, 1)';
const EASE_P2 = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)';
const activeViewObservers = [];
const activeTweens = new Set();

function waapi(targets, keyframes, { duration = 420, delay = 0, stagger = 0, easing = EASE_P3, fill = 'backwards' } = {}) {
  const list = targets instanceof Element ? [targets] : [...(targets || [])];
  if (!list.length) return;
  for (let i = 0; i < list.length; i++) {
    const el = list[i];
    if (!el || typeof el.animate !== 'function') continue;
    try { el.animate(keyframes, { duration, delay: delay + i * stagger, easing, fill }); } catch {}
  }
}

function observeScrollIn(els, onBatch, { rootMargin = '0px 0px -3% 0px' } = {}) {
  const list = [...(els || [])].filter(Boolean);
  if (!list.length) return;
  if (!('IntersectionObserver' in window)) { onBatch(list); return; }
  const io = new IntersectionObserver(entries => {
    const batch = [];
    for (let i = 0; i < entries.length; i++) {
      if (entries[i].isIntersecting) {
        batch.push(entries[i].target);
        io.unobserve(entries[i].target);
      }
    }
    if (batch.length) onBatch(batch);
  }, { threshold: 0, rootMargin });
  for (let i = 0; i < list.length; i++) io.observe(list[i]);
  activeViewObservers.push(io);
}

function tweenValue(start, target, durMs, delayMs, onUpdate, onComplete) {
  const rec = { raf: 0, t: 0, dead: false };
  activeTweens.add(rec);
  const run = () => {
    rec.t = 0;
    if (rec.dead) return;
    const t0 = performance.now();
    const step = now => {
      if (rec.dead) return;
      const u = Math.min(1, Math.max(0, (now - t0) / Math.max(1, durMs)));
      const e = 1 - Math.pow(1 - u, 3);
      onUpdate(start + (target - start) * e);
      if (u < 1) { rec.raf = requestAnimationFrame(step); }
      else { activeTweens.delete(rec); onComplete?.(); }
    };
    rec.raf = requestAnimationFrame(step);
  };
  if (delayMs > 0) rec.t = setTimeout(run, delayMs);
  else run();
}

const PREF_KEY = 'keng-tet-fx';
const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE = () => window.matchMedia('(pointer: coarse)').matches;
const IS_TOUCH_DEV = () => COARSE() || ('ontouchstart' in window && Math.min(window.innerWidth, window.innerHeight) <= 1024);
const DEFAULT_PREFS = { maiIntensity: 70, soundEnabled: true, soundVolume: 78, ambientFxEnabled: true, fxLevel: '', soundV: 2, petalV: 2 };

export function getTetPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(PREF_KEY) || 'null');
    const merged = { ...DEFAULT_PREFS, ...(raw && typeof raw === 'object' ? raw : {}) };
    let dirty = false;
    if (!raw || !raw.soundV || raw.soundV < 2) {
      merged.soundEnabled = true;
      merged.soundV = 2;
      dirty = true;
    }
    if (!raw || !raw.petalV || raw.petalV < 2) {
      if (!raw || raw.maiIntensity === undefined || raw.maiIntensity === 40) merged.maiIntensity = 70;
      merged.petalV = 2;
      dirty = true;
    }
    if (dirty) {
      try { localStorage.setItem(PREF_KEY, JSON.stringify(merged)); } catch {}
    }
    if (!merged.fxLevel) {
      merged.fxLevel = raw && raw.ambientFxEnabled === false ? 'balanced' : 'cinema';
    }
    merged.ambientFxEnabled = merged.fxLevel === 'cinema';
    return merged;
  } catch {
    return { ...DEFAULT_PREFS, fxLevel: 'cinema', ambientFxEnabled: true };
  }
}

export function setTetPrefs(patch) {
  const next = { ...getTetPrefs(), ...patch, soundV: 2, petalV: 2 };
  if (patch.fxLevel) next.ambientFxEnabled = patch.fxLevel === 'cinema';
  else if (typeof patch.ambientFxEnabled === 'boolean' && !patch.fxLevel) {
    next.fxLevel = patch.ambientFxEnabled ? 'cinema' : 'balanced';
  }
  try { localStorage.setItem(PREF_KEY, JSON.stringify(next)); } catch {}
  return next;
}

// ---------- Lazy Cinema Module Bridge (3D Env, 3D Lion, Verlet Physics, Morph, Context Bursts) ----------
let cinemaPromise = null;
let activeEnv3D = null, activeLion = null, activeMorph = null, sidebarRope = null, loginEnv3D = null, loginLion = null;
const activeRopes = [];
let lastNavOrigin = null;

function loadCinema() {
  if (!cinemaPromise) cinemaPromise = import('/tet-cinema.js').catch(() => null);
  return cinemaPromise;
}

export function setFxLevel(level) {
  const valid = ['cinema', 'balanced', 'minimal'].includes(level) ? level : 'balanced';
  const next = setTetPrefs({ fxLevel: valid });
  perfTier = valid === 'minimal' ? 'lite' : valid;
  document.documentElement.classList.toggle('perf-lite', valid === 'minimal');
  activeEnv3D?.setLevel(valid);
  loginEnv3D?.setLevel(valid);
  if (valid === 'minimal') syncMaiPetals(0);
  else syncMaiPetals(next.maiIntensity);
  return next;
}

export function celebrateCinemaLion() { activeLion?.celebrate(); loginLion?.celebrate(); }
export function cycleHeroMorph() { return activeMorph?.cycle(); }
export function triggerCinemaBurst(kind, x, y) {
  if (REDUCED() || getTetPrefs().fxLevel === 'minimal') return;
  loadCinema().then(c => {
    if (!c) return;
    if (kind === 'mai') c.emitMaiBurst(x, y);
    else c.emitEmberShockwave(x, y);
  });
}

// Vietnamese-safe per-character grapheme reveal helper
export function revealChars(text) {
  const str = String(text || '');
  const seg = (typeof Intl !== 'undefined' && Intl.Segmenter) ? new Intl.Segmenter('vi', { granularity: 'grapheme' }) : null;
  const escHtml = s => s.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const words = str.split(/\s+/);
  return `<span class="reveal-chars-root" aria-label="${escHtml(str)}">${words.map(w => {
    const chars = seg ? [...seg.segment(w)].map(x => x.segment) : [...w];
    return `<span class="reveal-word-wrap" aria-hidden="true">${chars.map(ch => `<span class="reveal-char">${escHtml(ch)}</span>`).join('')}</span>`;
  }).join('')}</span>`;
}

// ---------- Web Audio Engine (Kẻng đồng, Đóng dấu & Pháo hoa Fireworks 13 MP3) ----------
export const SoundFX = (() => {
  const FW_URL = '/audio/firework-13.mp3';
  let ac = null, rawP = null, blobUrl = '', fwBuf = null, decodeP = null, lastFwAt = 0, unlockArmed = false;
  const activeVoices = [];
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
  const fetchRaw = () => {
    if (!rawP) {
      rawP = fetch(FW_URL)
        .then(r => r.ok ? r.arrayBuffer() : null)
        .then(ab => {
          if (ab && !blobUrl) {
            try { blobUrl = URL.createObjectURL(new Blob([ab], { type: 'audio/mpeg' })); } catch {}
          }
          return ab;
        })
        .catch(() => null);
    }
    return rawP;
  };
  const ensureFwBuffer = c => {
    if (fwBuf) return Promise.resolve(fwBuf);
    if (!decodeP) {
      decodeP = fetchRaw().then(ab => {
        if (!ab || !c) return null;
        return c.decodeAudioData(ab.slice(0)).then(buf => {
          fwBuf = buf;
          rawP = null;
          if (blobUrl) { try { URL.revokeObjectURL(blobUrl); } catch {} blobUrl = ''; }
          return buf;
        }).catch(() => null);
      });
    }
    return decodeP;
  };
  const armAutoplayUnlock = (onUnlock) => {
    if (unlockArmed) return;
    unlockArmed = true;
    const expire = Date.now() + 20000;
    const fire = () => {
      unlockArmed = false;
      window.removeEventListener('pointerdown', fire, true);
      window.removeEventListener('keydown', fire, true);
      if (Date.now() <= expire) onUnlock();
    };
    window.addEventListener('pointerdown', fire, { capture: true, once: true });
    window.addEventListener('keydown', fire, { capture: true, once: true });
  };
  const playHtmlUrl = (url, vol, maxDur = 6, onBlocked = null) => {
    try {
      const a = new Audio(url);
      a.volume = Math.max(0, Math.min(1, vol));
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(() => { onBlocked?.(); });
      if (maxDur && maxDur < 5.8) {
        setTimeout(() => { try { a.pause(); a.src = ''; } catch {} }, maxDur * 1000);
      }
    } catch { onBlocked?.(); }
  };
  const playHtmlAudio = (vol, maxDur = 6, onBlocked = null) => {
    if (blobUrl) { playHtmlUrl(blobUrl, vol, maxDur, onBlocked); return; }
    // Single-fetch guarantee: reuse fetchRaw() blob instead of issuing a second <audio> network request
    fetchRaw().then(() => {
      if (blobUrl) playHtmlUrl(blobUrl, vol, maxDur, onBlocked);
      else onBlocked?.();
    });
  };
  const playSynthSpark = v => {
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
  };
  let preloadTimer = 0;
  const playDecodedBuf = (c, vol, maxDur) => {
    while (activeVoices.length >= 2) {
      const old = activeVoices.shift();
      try {
        old.g.gain.cancelScheduledValues(c.currentTime);
        old.g.gain.setValueAtTime(Math.max(0.001, old.g.gain.value), c.currentTime);
        old.g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.16);
        old.src.stop(c.currentTime + 0.18);
      } catch {}
    }
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = fwBuf;
    src.playbackRate.value = 0.97 + Math.random() * 0.06;
    const dur = Math.min(fwBuf.duration, maxDur || fwBuf.duration);
    const now = c.currentTime;
    g.gain.setValueAtTime(vol, now);
    if (dur < fwBuf.duration - 0.15) {
      g.gain.setValueAtTime(vol, now + Math.max(0.2, dur - 0.42));
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    }
    src.connect(g); g.connect(c.destination);
    const entry = { src, g };
    activeVoices.push(entry);
    src.onended = () => { const idx = activeVoices.indexOf(entry); if (idx >= 0) activeVoices.splice(idx, 1); };
    try { src.start(now, 0, dur + 0.04); } catch {}
  };
  const api = {
    preload(immediate = false) {
      const p = getTetPrefs();
      if (!p.soundEnabled || p.fxLevel === 'minimal' || fwBuf || rawP) return;
      if (!immediate && navigator.connection?.saveData) return;
      if (immediate) { fetchRaw(); return; }
      if (preloadTimer) return;
      const run = () => { preloadTimer = 0; if (getTetPrefs().soundEnabled && !fwBuf) fetchRaw(); };
      if (typeof requestIdleCallback === 'function') preloadTimer = requestIdleCallback(run, { timeout: 1800 });
      else preloadTimer = setTimeout(run, 1400);
    },
    // Detect whether the browser currently allows audio without a fresh gesture
    // (true after login/logout click-reload, false on a bare F5 / browser reload).
    async canAutoplay() {
      try {
        if (typeof navigator.getAutoplayPolicy === 'function') {
          const pol = navigator.getAutoplayPolicy('audiocontext');
          if (pol === 'allowed') return true;
          if (pol === 'disallowed') return false;
        }
        const c = ctx(); if (!c) return false;
        if (c.state === 'running') return true;
        await Promise.race([c.resume().catch(() => {}), new Promise(r => setTimeout(r, 90))]);
        return c.state === 'running';
      } catch { return false; }
    },
    warm() { const c = ctx(); if (c) ensureFwBuffer(c); else fetchRaw(); },
    firework(force = false, { scale = 1, maxDur = 6, armUnlock = false } = {}) {
      const p = getTetPrefs();
      if (!force && !p.soundEnabled) return;
      const v = gain(); if (v <= 0.01) return;
      const nowMs = performance.now();
      if (!force && nowMs - lastFwAt < 320) return;
      lastFwAt = nowMs;
      const vol = Math.max(0.02, Math.min(1, v * scale * 0.92));
      const onBlocked = armUnlock ? () => armAutoplayUnlock(() => {
        api.firework(false, { scale: 0.96, maxDur: 6, armUnlock: false });
        FW.burst(window.innerWidth * 0.28, window.innerHeight * 0.22, 1.35);
        setTimeout(() => FW.burst(window.innerWidth * 0.72, window.innerHeight * 0.20, 1.35), 180);
      }) : null;
      const c = ctx();
      if (!c) { playHtmlAudio(vol, maxDur, onBlocked); return; }
      if (fwBuf) {
        if (c.state === 'running') { playDecodedBuf(c, vol, maxDur); return; }
        c.resume().then(() => {
          if (c.state === 'running') playDecodedBuf(c, vol, maxDur);
          else playHtmlAudio(vol, maxDur, onBlocked);
        }).catch(() => playHtmlAudio(vol, maxDur, onBlocked));
        return;
      }
      if (c.state === 'running') {
        ensureFwBuffer(c).then(buf => {
          if (buf && c.state === 'running') playDecodedBuf(c, vol, maxDur);
          else if (!buf) playSynthSpark(v);
        });
        return;
      }
      playHtmlAudio(vol, maxDur, onBlocked);
      ensureFwBuffer(c);
    },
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
      setTimeout(() => api.firework(false, { scale: 0.85, maxDur: 2.8 }), 70);
    },
    spark() {
      api.firework(false, { scale: 0.78, maxDur: 2.4 });
    },
  };
  return api;
})();

// ---------- 120fps Delta-Normalized Two-Stage Golden Willow & Brocade Chrysanthemum Fireworks ----------
export const FW = (() => {
  let cv = null, ctx = null, raf = 0, prevT = 0, lastTrailAt = 0, sprBloom = null, active = false;
  const rockets = [], sparks = [], trails = [], blooms = [];
  const PALETTE = ['#FCE9B8', '#E8BE67', '#FF785A', '#D12C35', '#FFFDF0', '#F5B841'];

  function getBloomSprite() {
    if (sprBloom) return sprBloom;
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,244,200,1)');
    gr.addColorStop(0.45, 'rgba(232,190,103,0.4)');
    gr.addColorStop(1, 'rgba(232,190,103,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    sprBloom = c;
    return c;
  }
  function resize() {
    if (!cv || !active) return;
    const dpr = Math.min(COARSE() ? 1.5 : 2, window.devicePixelRatio || 1);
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
    if (!active) { cv.style.display = 'none'; cv.width = 1; cv.height = 1; }
    else resize();
    if (!cv._boundResize) {
      cv._boundResize = true;
      window.addEventListener('resize', resize, { passive: true });
    }
  }
  function start() {
    if (REDUCED() || !cv) return;
    if (!active) { active = true; cv.style.display = ''; resize(); }
    if (!raf) { prevT = 0; raf = requestAnimationFrame(tick); }
  }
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
  function rocket(targetX, targetY, { silent = false } = {}) {
    if (REDUCED() || !ctx) return;
    if (!silent) SoundFX.firework(false, { scale: 0.92, maxDur: 4.5 });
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
  function tick(now = performance.now()) {
    if (!ctx || document.hidden) { raf = 0; prevT = 0; return; }
    const step = prevT ? Math.min(2.2, Math.max(0.1, (now - prevT) / 16.667)) : 1;
    prevT = now;
    const trailScale = 1 / Math.max(0.42, Math.min(1, step));
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const bSpr = blooms.length ? getBloomSprite() : null;
    for (let i = blooms.length - 1; i >= 0; i--) {
      const b = blooms[i];
      b.r += (b.maxR - b.r) * (1 - Math.pow(0.8, step));
      b.life -= 0.058 * step;
      if (b.life <= 0) { blooms.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, b.alpha * b.life);
      ctx.drawImage(bSpr, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
    }
    for (let i = trails.length - 1; i >= 0; i--) {
      const t = trails[i]; t.x += t.vx * step; t.y += t.vy * step; t.life -= t.decay * step;
      if (t.life <= 0) { trails.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, t.life * 0.85); ctx.fillStyle = t.color;
      ctx.beginPath(); ctx.arc(t.x, t.y, t.size * t.life, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    const rTrailMax = Math.min(24, Math.round(10 * trailScale));
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]; r.x += r.vx * step; r.y += r.vy * step;
      r.trail.push({ x: r.x, y: r.y }); if (r.trail.length > rTrailMax) r.trail.shift();
      ctx.beginPath();
      for (let j = 0; j < r.trail.length; j++) { const pt = r.trail[j]; j ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y); }
      ctx.strokeStyle = 'rgba(252,233,184,0.92)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();
      ctx.fillStyle = '#FFFDF0'; ctx.beginPath(); ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2); ctx.fill();
      if (r.y <= r.targetY) { burst(r.x, r.y, 1.18, 1); rockets.splice(i, 1); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      const d = Math.pow(s.drag, step);
      s.vx *= d; s.vy = s.vy * d + s.grav * step;
      s.x += s.vx * step; s.y += s.vy * step; s.life -= s.decay * step;
      const sMax = Math.min(26, Math.round(s.trailMax * trailScale));
      s.trail.push({ x: s.x, y: s.y }); if (s.trail.length > sMax) s.trail.shift();
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, (s.twinkle ? s.life * (0.58 + 0.42 * Math.sin(s.life * 32)) : s.life) * (s.aScale || 1));
      ctx.beginPath();
      for (let j = 0; j < s.trail.length; j++) { const pt = s.trail[j]; j ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y); }
      ctx.strokeStyle = s.color; ctx.lineWidth = s.size * 0.85; ctx.lineCap = 'round'; ctx.stroke();
      ctx.fillStyle = '#FFFDF2'; ctx.beginPath(); ctx.arc(s.x, s.y, s.size * 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    if (rockets.length || sparks.length || trails.length || blooms.length) raf = requestAnimationFrame(tick);
    else {
      raf = 0; prevT = 0; active = false;
      cv.style.display = 'none';
      cv.width = 1; cv.height = 1;
    }
  }
  return { init, burst, ambientBurst, rocket, trail };
})();

// ---------- 120fps GPU-Compositor 3D Hoa Mai & Hoa Đào (0ms Main Thread, Full 3D Tumble & Glow) ----------
const PETAL_SPRITE_CLS = ['p-mai', 'p-dp', 'p-dao', 'p-mp'];
let maiResizeBound = false, lastMaiPct = 0;

export function syncMaiPetals(intensity) {
  let layer = document.getElementById('maiLayer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'maiLayer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
  }
  const pct = Math.max(0, Math.min(100, Number(intensity) || 0));
  lastMaiPct = pct;
  if (REDUCED() || pct <= 0) {
    layer.innerHTML = '';
    layer.dataset.petalCount = '0';
    return;
  }
  const isSmall = COARSE() || window.innerWidth < 768;
  const maxP = isSmall ? 34 : 46;
  const count = Math.max(10, Math.min(maxP, Math.round(maxP * (0.24 + 0.76 * (pct / 100)))));
  const out = [];
  for (let i = 0; i < count; i++) {
    const cls = PETAL_SPRITE_CLS[i % 4];
    const isFull = cls === 'p-mai' || cls === 'p-dao';
    const tier = i % 5; // 0 = foreground, 1..3 = midground, 4 = far depth
    const left = (2.5 + ((i * 38.196601) % 94.5)).toFixed(2);
    const dir = (i % 2 === 0) ? 1 : -1;
    const alt = (i % 3 === 0) ? ' mai-alt' : '';
    let size, dur, op, sway, drift;
    if (tier === 0) {
      size = isFull ? (25 + (i % 6)) : (18 + (i % 4));
      dur = +(8.8 + ((i * 0.73) % 2.4)).toFixed(2);
      op = +(0.88 + ((i % 3) * 0.04)).toFixed(2);
      sway = dir * (46 + ((i * 7) % 24));
      drift = dir * (22 + ((i * 5) % 20));
    } else if (tier === 4) {
      size = isFull ? (14 + (i % 3)) : (12 + (i % 3));
      dur = +(16.2 + ((i * 1.17) % 4.2)).toFixed(2);
      op = +(0.40 + ((i % 3) * 0.05)).toFixed(2);
      sway = dir * (18 + ((i * 5) % 14));
      drift = dir * (10 + ((i * 3) % 12));
    } else {
      size = isFull ? (19 + (i % 5)) : (15 + (i % 4));
      dur = +(11.6 + ((i * 0.91) % 3.6)).toFixed(2);
      op = +(0.68 + ((i % 4) * 0.04)).toFixed(2);
      sway = dir * (30 + ((i * 9) % 20));
      drift = dir * (14 + ((i * 7) % 16));
    }
    const delay = +((((i * 0.61803398875) + 0.13) % 1) * dur).toFixed(2);
    out.push(`<span class="mai-petal ${cls}${alt}" style="left:${left}%;width:${size}px;height:${size}px;animation-duration:${dur}s;animation-delay:-${delay}s;--sway:${sway}px;--drift:${drift}px;--peak-op:${op};"></span>`);
  }
  layer.innerHTML = out.join('');
  layer.dataset.petalCount = String(count);
  if (!maiResizeBound) {
    maiResizeBound = true;
    let wasSmall = isSmall, rTimer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(rTimer);
      rTimer = setTimeout(() => {
        const nowSmall = COARSE() || window.innerWidth < 768;
        if (nowSmall !== wasSmall) { wasSmall = nowSmall; syncMaiPetals(lastMaiPct); }
      }, 220);
    }, { passive: true });
  }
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
    <svg class="px-dongson-bg dongson-spin-slow" width="0" height="0" viewBox="0 0 400 400" fill="none">
      <circle cx="200" cy="200" r="192" stroke="#E8BE67" stroke-width="1.2"/>
      <circle cx="200" cy="200" r="168" stroke="#E8BE67" stroke-width="0.9" stroke-dasharray="6 8"/>
      <circle cx="200" cy="200" r="138" stroke="#FCE9B8" stroke-width="0.8"/>
      <circle cx="200" cy="200" r="96" stroke="#E8BE67" stroke-width="1.1" stroke-dasharray="3 5"/>
      <circle cx="200" cy="200" r="52" stroke="#E8BE67" stroke-width="0.8"/>
      <path d="M200 10 L212 188 L390 200 L212 212 L200 390 L188 212 L10 200 L188 188 Z" stroke="#E8BE67" stroke-width="0.9" opacity="0.65"/>
      <path d="M66 66 L191 186 L334 66 L214 191 L334 334 L209 214 L66 334 L186 209 Z" stroke="#FCE9B8" stroke-width="0.7" opacity="0.45"/>
    </svg>
    <div class="px-plane px-cloud-ridges" data-speed="0.28">
      <svg class="px-ridge-svg" width="0" height="0" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <path d="M0 240 Q180 150 390 215 T810 185 T1220 210 Q1350 175 1440 210 L1440 320 L0 320 Z" fill="#3A1113" stroke="#E8BE67" stroke-opacity="0.45" stroke-width="1.2"/>
        <path d="M0 278 Q240 210 520 258 T1040 238 Q1280 210 1440 264 L1440 320 L0 320 Z" fill="#21090A" stroke="#E8BE67" stroke-opacity="0.28" stroke-width="1"/>
      </svg>
      <svg class="px-cloud-svg" width="0" height="0" viewBox="0 0 280 90" fill="none">
        <path class="svg-draw-line" d="M12 68 Q44 38 78 52 Q104 20 142 36 Q168 18 198 44 Q236 32 268 68" stroke="#E8BE67" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M40 78 Q88 54 134 68 Q178 46 232 76" stroke="#FCE9B8" stroke-width="1" stroke-linecap="round"/>
      </svg>
    </div>
    <div class="px-plane px-moon-glow" data-speed="-0.18">
      <svg class="px-moon-svg" width="0" height="0" viewBox="0 0 200 200" fill="none">
        <circle cx="100" cy="100" r="78" stroke="#E8BE67" stroke-width="1" stroke-dasharray="6 6"/>
        <circle cx="100" cy="100" r="56" fill="#FCE9B8" fill-opacity="0.18"/>
      </svg>
    </div>
    <div class="px-plane px-side-lantern" data-speed="0.38">
      <svg class="px-side-lantern-svg lantern-swing" width="0" height="0" viewBox="0 0 44 84">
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
    const btn = e.target.closest?.('button:not(.toggle-track):not(.ch-btn):not(.gong-hit-wrap):not(.fab-3d-add):not(.bk-menu-btn):not(.icon-btn), .btn, a.sm');
    if (!btn || btn.disabled) return;
    const r = btn.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const size = Math.max(r.width, r.height) * 1.15;
    const sp = document.createElement('span');
    sp.className = 'btn-ripple';
    sp.style.width = `${size}px`; sp.style.height = `${size}px`;
    sp.style.left = `${e.clientX - r.left}px`; sp.style.top = `${e.clientY - r.top}px`;
    btn.appendChild(sp);
    sp.addEventListener('animationend', () => sp.remove());
  }, { passive: true });
  document.addEventListener('click', e => {
    const btn = e.target.closest?.('button:not(.ch-btn):not(.gong-hit-wrap), .btn, a.sm');
    if (!btn || btn.disabled) return;
    if (btn.classList.contains('toggle-track')) {
      const box = btn.closest('.dlg-switch-box');
      if (box) {
        box.classList.remove('card-spring-bounce');
        requestAnimationFrame(() => {
          box.classList.add('card-spring-bounce');
          box.addEventListener('animationend', () => box.classList.remove('card-spring-bounce'), { once: true });
        });
      }
      return;
    }
    btn.classList.remove('btn-spring-bounce');
    requestAnimationFrame(() => {
      btn.classList.add('btn-spring-bounce');
      btn.addEventListener('animationend', () => btn.classList.remove('btn-spring-bounce'), { once: true });
    });
  });
}

// Mouse-tracking magnetic disabled per user preference for calm pointer feel
function bindUniversalMagnetic() {}

// ---------- Live Atmosphere on Red-Envelope Login Stage ----------
let loginParallaxBound = false;
export function initLoginAtmosphere() {
  ensureParallaxBg();
  FW.init();
  SoundFX.preload();
  bindGlobalRipples();
  const prefs = getTetPrefs();
  syncMaiPetals(prefs.fxLevel === 'minimal' ? 0 : Math.max(70, prefs.maiIntensity));
  if (!REDUCED() && prefs.fxLevel !== 'minimal') {
    setTimeout(() => {
      SoundFX.firework(false, { scale: 0.95, maxDur: 6, armUnlock: true });
      FW.rocket(window.innerWidth * 0.24, Math.max(54, window.innerHeight * 0.16), { silent: true });
      setTimeout(() => FW.rocket(window.innerWidth * 0.76, Math.max(58, window.innerHeight * 0.14), { silent: true }), 180);
    }, 220);
  }
  if (loginEnv3D) { loginEnv3D.destroy(); loginEnv3D = null; }
  if (loginLion) { loginLion.destroy(); loginLion = null; }
  if (!REDUCED() && prefs.fxLevel !== 'minimal') {
    loadCinema().then(c => {
      if (!c || !document.body.classList.contains('auth')) return;
      loginEnv3D = c.mount3DEnvironment(document.body, {
        level: prefs.fxLevel, interactive: true, mode: 'login',
        onLanternLaunch: (x, y) => { SoundFX.spark(); FW.burst(x, y, 0.72); },
      });
      const lionSlot = document.getElementById('loginLion3D');
      if (lionSlot) {
        loginLion = c.mount3DLionMascot(lionSlot, {
          compact: true,
          onCelebrate: (x, y) => { SoundFX.gong(); FW.burst(x, y, 0.82); },
        });
      }
    });
  }
  if (!REDUCED()) {
    const env = document.querySelector('.login-envelope');
    if (env) waapi(env, [{ transform: 'translate3d(0, 20px, 0) scale(0.96)', opacity: 0 }, { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 }], { duration: 480, easing: EASE_P3 });
    const scrolls = document.querySelectorAll('.lien-scroll-wrap');
    if (scrolls.length) waapi(scrolls, [{ transform: 'translate3d(0, -18px, 0)', opacity: 0 }, { transform: 'translate3d(0, 0, 0)', opacity: 1 }], { duration: 480, stagger: 100, delay: 60, easing: EASE_P3 });
  }
}

// ---------- #01 Ceremonial Engraved Lacquer Doors ----------
let curtainTimerOpen = 0, curtainTimerDone = 0, curtainActiveUntil = 0;
function buildCurtainEl() {
  let c = document.getElementById('openingCurtain');
  if (c) return c;
  const cornerSvg = `<svg viewBox="0 0 44 44" fill="none" aria-hidden="true"><path d="M2 42V10C2 5.6 5.6 2 10 2H42" stroke="currentColor" stroke-width="1.6"/><path d="M8 38V14C8 10.7 10.7 8 14 8H38" stroke="currentColor" stroke-width="1" opacity="0.65"/><path d="M14 22V14H22" stroke="currentColor" stroke-width="1.2" opacity="0.85"/><circle cx="14" cy="14" r="2.2" fill="currentColor"/></svg>`;
  const lanternSvg = (gradId) => `
    <svg class="curtain-lantern-svg" viewBox="0 0 64 118" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="${gradId}" cx="45%" cy="42%" r="58%">
          <stop offset="0%" stop-color="#FFF4BE"/>
          <stop offset="32%" stop-color="#F6A23C"/>
          <stop offset="72%" stop-color="#C21C25"/>
          <stop offset="100%" stop-color="#5E080E"/>
        </radialGradient>
        <linearGradient id="${gradId}g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#A8741E"/>
          <stop offset="50%" stop-color="#FFF0B8"/>
          <stop offset="100%" stop-color="#9A6616"/>
        </linearGradient>
      </defs>
      <circle cx="32" cy="52" r="26" fill="url(#${gradId})" opacity="0.34"/>
      <line x1="32" y1="0" x2="32" y2="20" stroke="#E8BE67" stroke-width="1.4"/>
      <circle cx="32" cy="18" r="3.2" fill="#FCE9B8" stroke="#9A6616" stroke-width="0.8"/>
      <rect x="21" y="21" width="22" height="5.5" rx="2.2" fill="url(#${gradId}g)"/>
      <path d="M18 26.5 C8 38, 8 66, 18 77.5 L46 77.5 C56 66, 56 38, 46 26.5 Z" fill="url(#${gradId})" stroke="#F5D07A" stroke-width="1.3"/>
      <path d="M24 26.5 C18 40, 18 64, 24 77.5 M40 26.5 C46 40, 46 64, 40 77.5 M32 26.5 L32 77.5" stroke="#FCE9B8" stroke-width="0.85" opacity="0.55"/>
      <circle cx="32" cy="52" r="9.5" fill="rgba(255,244,190,0.16)" stroke="#FCE9B8" stroke-width="0.9" opacity="0.8"/>
      <path d="M32 45.5 L34.2 50 L39 52 L34.2 54 L32 58.5 L29.8 54 L25 52 L29.8 50 Z" fill="#FFF3C4" opacity="0.92"/>
      <rect x="21" y="77.5" width="22" height="5.5" rx="2.2" fill="url(#${gradId}g)"/>
      <circle cx="32" cy="86" r="2.8" fill="#E8BE67"/>
      <path d="M32 88.5 L32 114 M29 89 L27.5 111 M35 89 L36.5 111" stroke="#E63946" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M30.5 89 L30 112 M33.5 89 L34 112" stroke="#F5CA6B" stroke-width="0.9" stroke-linecap="round" opacity="0.85"/>
    </svg>`;
  const maiBranchSvg = `
    <svg class="curtain-branch-svg" viewBox="0 0 220 150" fill="none" aria-hidden="true">
      <path d="M-8 14 C36 22, 74 44, 118 52 C148 58, 174 46, 206 34" stroke="#7A4C24" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M56 32 C76 16, 102 10, 128 16" stroke="#7A4C24" stroke-width="2" stroke-linecap="round"/>
      <path d="M96 48 C114 68, 134 84, 162 88" stroke="#7A4C24" stroke-width="1.8" stroke-linecap="round"/>
      <g fill="#F8CD5C" stroke="#FFF2B8" stroke-width="0.6">
        <g transform="translate(46 28) scale(1.05)"><circle cx="0" cy="-7" r="5"/><circle cx="6.6" cy="-2.2" r="5"/><circle cx="4.1" cy="5.7" r="5"/><circle cx="-4.1" cy="5.7" r="5"/><circle cx="-6.6" cy="-2.2" r="5"/><circle cx="0" cy="0" r="3" fill="#B81D24" stroke="none"/></g>
        <g transform="translate(114 16) scale(0.85)"><circle cx="0" cy="-7" r="5"/><circle cx="6.6" cy="-2.2" r="5"/><circle cx="4.1" cy="5.7" r="5"/><circle cx="-4.1" cy="5.7" r="5"/><circle cx="-6.6" cy="-2.2" r="5"/><circle cx="0" cy="0" r="3" fill="#B81D24" stroke="none"/></g>
        <g transform="translate(118 53) scale(1.15)"><circle cx="0" cy="-7" r="5"/><circle cx="6.6" cy="-2.2" r="5"/><circle cx="4.1" cy="5.7" r="5"/><circle cx="-4.1" cy="5.7" r="5"/><circle cx="-6.6" cy="-2.2" r="5"/><circle cx="0" cy="0" r="3" fill="#B81D24" stroke="none"/></g>
        <g transform="translate(158 86) scale(0.9)"><circle cx="0" cy="-7" r="5"/><circle cx="6.6" cy="-2.2" r="5"/><circle cx="4.1" cy="5.7" r="5"/><circle cx="-4.1" cy="5.7" r="5"/><circle cx="-6.6" cy="-2.2" r="5"/><circle cx="0" cy="0" r="3" fill="#B81D24" stroke="none"/></g>
        <g transform="translate(196 37) scale(0.75)"><circle cx="0" cy="-7" r="5"/><circle cx="6.6" cy="-2.2" r="5"/><circle cx="4.1" cy="5.7" r="5"/><circle cx="-4.1" cy="5.7" r="5"/><circle cx="-6.6" cy="-2.2" r="5"/><circle cx="0" cy="0" r="3" fill="#B81D24" stroke="none"/></g>
      </g>
      <circle cx="80" cy="24" r="3.4" fill="#FCE588"/><circle cx="144" cy="48" r="3" fill="#FCE588"/><circle cx="132" cy="76" r="2.8" fill="#F29F3D"/>
    </svg>`;
  const daoBranchSvg = `
    <svg class="curtain-branch-svg" viewBox="0 0 220 150" fill="none" aria-hidden="true">
      <path d="M228 14 C184 22, 146 44, 102 52 C72 58, 46 46, 14 34" stroke="#6E3F28" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M164 32 C144 16, 118 10, 92 16" stroke="#6E3F28" stroke-width="2" stroke-linecap="round"/>
      <path d="M124 48 C106 68, 86 84, 58 88" stroke="#6E3F28" stroke-width="1.8" stroke-linecap="round"/>
      <g fill="#F8A8BC" stroke="#FFE6ED" stroke-width="0.6">
        <g transform="translate(174 28) scale(1.05)"><circle cx="0" cy="-7" r="5"/><circle cx="6.6" cy="-2.2" r="5"/><circle cx="4.1" cy="5.7" r="5"/><circle cx="-4.1" cy="5.7" r="5"/><circle cx="-6.6" cy="-2.2" r="5"/><circle cx="0" cy="0" r="3" fill="#F6C84C" stroke="none"/></g>
        <g transform="translate(106 16) scale(0.85)"><circle cx="0" cy="-7" r="5"/><circle cx="6.6" cy="-2.2" r="5"/><circle cx="4.1" cy="5.7" r="5"/><circle cx="-4.1" cy="5.7" r="5"/><circle cx="-6.6" cy="-2.2" r="5"/><circle cx="0" cy="0" r="3" fill="#F6C84C" stroke="none"/></g>
        <g transform="translate(102 53) scale(1.15)"><circle cx="0" cy="-7" r="5"/><circle cx="6.6" cy="-2.2" r="5"/><circle cx="4.1" cy="5.7" r="5"/><circle cx="-4.1" cy="5.7" r="5"/><circle cx="-6.6" cy="-2.2" r="5"/><circle cx="0" cy="0" r="3" fill="#F6C84C" stroke="none"/></g>
        <g transform="translate(62 86) scale(0.9)"><circle cx="0" cy="-7" r="5"/><circle cx="6.6" cy="-2.2" r="5"/><circle cx="4.1" cy="5.7" r="5"/><circle cx="-4.1" cy="5.7" r="5"/><circle cx="-6.6" cy="-2.2" r="5"/><circle cx="0" cy="0" r="3" fill="#F6C84C" stroke="none"/></g>
        <g transform="translate(24 37) scale(0.75)"><circle cx="0" cy="-7" r="5"/><circle cx="6.6" cy="-2.2" r="5"/><circle cx="4.1" cy="5.7" r="5"/><circle cx="-4.1" cy="5.7" r="5"/><circle cx="-6.6" cy="-2.2" r="5"/><circle cx="0" cy="0" r="3" fill="#F6C84C" stroke="none"/></g>
      </g>
      <circle cx="140" cy="24" r="3.4" fill="#FFD1DC"/><circle cx="76" cy="48" r="3" fill="#FFD1DC"/><circle cx="88" cy="76" r="2.8" fill="#F288A4"/>
    </svg>`;
  c = document.createElement('div');
  c.id = 'openingCurtain';
  c.innerHTML = `
    <div class="curtain-door curtain-left">
      <div class="curtain-frame">
        <span class="curtain-corner tl">${cornerSvg}</span>
        <span class="curtain-corner tr">${cornerSvg}</span>
        <span class="curtain-corner bl">${cornerSvg}</span>
        <span class="curtain-corner br">${cornerSvg}</span>
      </div>
      <div class="curtain-branch curtain-branch-l" aria-hidden="true">${maiBranchSvg}</div>
      <div class="curtain-lantern curtain-lantern-l" aria-hidden="true">${lanternSvg('clL')}</div>
      <div class="curtain-couplet curtain-couplet-l font-calligraphy" aria-hidden="true">
        <span class="curtain-couplet-cap"></span>
        <span class="curtain-couplet-text"><span>Khai</span><span>Xuân</span><span>Đắc</span><span>Lộc</span></span>
        <span class="curtain-couplet-cap"></span>
      </div>
      <div class="curtain-knocker curtain-knocker-l" aria-hidden="true"></div>
    </div>
    <div class="curtain-door curtain-right">
      <div class="curtain-frame">
        <span class="curtain-corner tl">${cornerSvg}</span>
        <span class="curtain-corner tr">${cornerSvg}</span>
        <span class="curtain-corner bl">${cornerSvg}</span>
        <span class="curtain-corner br">${cornerSvg}</span>
      </div>
      <div class="curtain-branch curtain-branch-r" aria-hidden="true">${daoBranchSvg}</div>
      <div class="curtain-lantern curtain-lantern-r" aria-hidden="true">${lanternSvg('clR')}</div>
      <div class="curtain-couplet curtain-couplet-r font-calligraphy" aria-hidden="true">
        <span class="curtain-couplet-cap"></span>
        <span class="curtain-couplet-text"><span>Sum</span><span>Vầy</span><span>Phát</span><span>Tài</span></span>
        <span class="curtain-couplet-cap"></span>
      </div>
      <div class="curtain-knocker curtain-knocker-r" aria-hidden="true"></div>
    </div>
    <div class="curtain-seam-glow"></div>
    <div class="curtain-center">
      <div class="curtain-spotlight" aria-hidden="true"></div>
      <div class="curtain-crest-wrap">
        <svg class="curtain-astrolabe dongson-spin-slow" viewBox="0 0 180 180" fill="none" aria-hidden="true">
          <circle cx="90" cy="90" r="84" stroke="rgba(232,190,103,0.34)" stroke-width="1" stroke-dasharray="2 5"/>
          <circle cx="90" cy="90" r="76" stroke="rgba(252,233,184,0.48)" stroke-width="1"/>
          <circle cx="90" cy="90" r="68" stroke="rgba(232,190,103,0.22)" stroke-width="0.9" stroke-dasharray="6 4"/>
          <g fill="#FCE9B8" opacity="0.88">
            <path d="M90 2 L93 12 L90 16 L87 12 Z"/>
            <path d="M90 178 L93 168 L90 164 L87 168 Z"/>
            <path d="M2 90 L12 93 L16 90 L12 87 Z"/>
            <path d="M178 90 L168 93 L164 90 L168 87 Z"/>
          </g>
          <g fill="#E8BE67" opacity="0.58">
            <circle cx="31" cy="31" r="2.2"/><circle cx="149" cy="31" r="2.2"/>
            <circle cx="31" cy="149" r="2.2"/><circle cx="149" cy="149" r="2.2"/>
          </g>
        </svg>
        <div class="curtain-gong">
          <span class="curtain-ring"></span>
          <span class="curtain-ring ring-2"></span>
          <svg class="dongson-spin-slow" width="98" height="98" viewBox="0 0 100 100" fill="none" style="position:absolute;opacity:0.42;" aria-hidden="true">
            <circle cx="50" cy="50" r="46" stroke="#380509" stroke-width="1" stroke-dasharray="3 4"/>
            <circle cx="50" cy="50" r="39" stroke="#5B0A12" stroke-width="0.9"/>
          </svg>
          <img src="/favicon.svg" alt="Kẻng BBQ" class="curtain-logo-img">
        </div>
      </div>
      <div class="curtain-title-block">
        <div class="curtain-year-pill">
          <span class="curtain-year-line"></span>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <g fill="#FCE48A"><circle cx="12" cy="6" r="3.4"/><circle cx="17.7" cy="10.1" r="3.4"/><circle cx="15.5" cy="16.9" r="3.4"/><circle cx="8.5" cy="16.9" r="3.4"/><circle cx="6.3" cy="10.1" r="3.4"/></g>
            <circle cx="12" cy="12" r="2.4" fill="#B81D24"/>
          </svg>
          <span>XUÂN ĐINH MÙI · 2027</span>
          <span class="curtain-year-line"></span>
        </div>
        <div class="curtain-brand-title font-calligraphy">Kẻng BBQ</div>
        <div class="curtain-brand-sub font-calligraphy">
          <span class="curtain-sub-gem">◆</span>
          <span>Đêm Nướng Sum Vầy</span>
          <span class="curtain-sub-gem">◆</span>
        </div>
      </div>
      <div class="curtain-await-hint font-calligraphy" aria-hidden="true">Chạm để khai xuân · Bùng tiếng pháo hoa</div>
    </div>`;
  document.body.appendChild(c);
  c.onclick = () => dismissCurtain();
  return c;
}
let curtainAwaitCleanup = null;
let curtainAwaitAbort = null;
function dismissCurtain() {
  const c = document.getElementById('openingCurtain');
  if (!c) return;
  if (curtainAwaitCleanup) { curtainAwaitCleanup(); return; }
  if (Date.now() - (Number(c.dataset.gestureAt) || 0) < 900) return;
  clearTimeout(curtainTimerOpen);
  clearTimeout(curtainTimerDone);
  SoundFX.firework(false, { scale: 0.95, maxDur: 5.5 });
  FW.rocket(window.innerWidth * 0.28, Math.max(48, window.innerHeight * 0.12));
  setTimeout(() => FW.rocket(window.innerWidth * 0.72, Math.max(52, window.innerHeight * 0.14)), 140);
  c.classList.add('is-opening');
  curtainTimerDone = setTimeout(() => { c.classList.add('curtain-done'); c.classList.remove('is-opening'); }, 900);
}
// Bare F5: browser blocks audio until a gesture. Hold the grand show on the closed doors
// (silent teaser sparks + pulsing "Vào trang"), then fire sound + show together on first tap.
function awaitCurtainGesture(c) {
  if (curtainAwaitAbort) curtainAwaitAbort();
  c.classList.add('curtain-await');
  curtainActiveUntil = Date.now() + 60000;
  SoundFX.warm();
  const W = () => window.innerWidth, H = () => window.innerHeight;
  FW.rocket(W() * 0.24, Math.max(64, H() * 0.18), { silent: true });
  let teaserTicks = 0;
  const teaser = setInterval(() => {
    if (document.hidden) return;
    if (++teaserTicks > 13) { clearInterval(teaser); return; }
    const x = W() * (0.14 + Math.random() * 0.72), y = Math.max(60, H() * (0.12 + Math.random() * 0.2));
    if (Math.random() < 0.5) FW.rocket(x, y, { silent: true }); else FW.burst(x, y, 0.55);
  }, 1500);
  let done = false;
  const detach = () => {
    clearInterval(teaser);
    c.removeEventListener('pointerdown', go, true);
    window.removeEventListener('keydown', go, true);
    curtainAwaitCleanup = null;
    curtainAwaitAbort = null;
    c.classList.remove('curtain-await');
  };
  const go = () => {
    if (done) return; done = true;
    detach();
    c.dataset.gestureAt = String(Date.now());
    runCurtainShow(c, true);
  };
  curtainAwaitCleanup = go;
  curtainAwaitAbort = () => { if (done) return; done = true; detach(); };
  c.addEventListener('pointerdown', go, true);
  window.addEventListener('keydown', go, true);
}
export function replayOpeningCurtain(fromLoad = false) {
  if (REDUCED()) return;
  const c = buildCurtainEl();
  if (curtainAwaitAbort) curtainAwaitAbort();
  clearTimeout(curtainTimerOpen);
  clearTimeout(curtainTimerDone);
  c.classList.remove('curtain-done', 'is-opening');
  void c.offsetWidth;
  if (!fromLoad) { runCurtainShow(c, false); return; }
  curtainActiveUntil = Date.now() + 60000;
  SoundFX.canAutoplay().then(ok => {
    if (ok || !getTetPrefs().soundEnabled) runCurtainShow(c, false);
    else awaitCurtainGesture(c);
  });
}
function runCurtainShow(c, viaGesture) {
  curtainActiveUntil = Date.now() + 1550;
  SoundFX.gong();
  SoundFX.firework(viaGesture, { scale: 1, maxDur: 6, armUnlock: !viaGesture });
  // Immediate grand firework show RIGHT ON TOP of the splitting lacquer doors (z-index: 108)
  const W = window.innerWidth, H = window.innerHeight;
  FW.burst(W * 0.50, Math.max(84, H * 0.28), 1.45);
  FW.rocket(W * 0.22, Math.max(64, H * 0.16), { silent: true });
  setTimeout(() => FW.rocket(W * 0.78, Math.max(68, H * 0.18), { silent: true }), 140);
  curtainTimerOpen = setTimeout(() => {
    c.classList.add('is-opening');
    FW.burst(W * 0.28, Math.max(76, H * 0.24), 1.4);
    setTimeout(() => FW.burst(W * 0.72, Math.max(72, H * 0.22), 1.4), 180);
    setTimeout(() => FW.rocket(W * 0.42, Math.max(62, H * 0.18), { silent: true }), 300);
    setTimeout(() => FW.rocket(W * 0.60, Math.max(66, H * 0.16), { silent: true }), 460);
    setTimeout(() => FW.burst(W * 0.50, Math.max(78, H * 0.20), 1.55), 680);
  }, 360);
  curtainTimerDone = setTimeout(() => { c.classList.add('curtain-done'); c.classList.remove('is-opening'); }, 1380);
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

export function bindModalSheetDrag(d, onClose = null) {
  const zones = [d?.querySelector?.('.sheet-handle'), d?.querySelector?.('.dlg-lacquer-head')].filter(Boolean);
  if (!zones.length) return;
  let startY = 0, curDy = 0, dragging = false;
  const onStart = e => {
    if (!e.touches.length || e.target.closest?.('button, a, input, select, textarea')) return;
    dragging = true; startY = e.touches[0].clientY; curDy = 0;
    d.style.transition = 'none';
  };
  const onMove = e => {
    if (!dragging || !e.touches.length) return;
    curDy = Math.max(0, e.touches[0].clientY - startY);
    d.style.transform = `translate3d(0, ${curDy}px, 0)`;
  };
  const onEnd = () => {
    if (!dragging) return;
    dragging = false;
    d.style.transition = 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)';
    if (curDy > 72) {
      d.style.transform = 'translate3d(0, 100%, 0)';
      setTimeout(() => { d.style.transform = ''; d.style.transition = ''; onClose ? onClose(true) : d.close(); }, 180);
    } else {
      d.style.transform = '';
      setTimeout(() => { d.style.transition = ''; }, 240);
    }
  };
  zones.forEach(z => {
    z.addEventListener('touchstart', onStart, { passive: true });
    z.addEventListener('touchmove', onMove, { passive: true });
    z.addEventListener('touchend', onEnd, { passive: true });
    z.addEventListener('touchcancel', onEnd, { passive: true });
  });
}

let openDlgCount = 0;
export function openTetDialog(html, cls = '') {
  const d = document.createElement('dialog');
  d.className = cls;
  d.innerHTML = html;
  let closing = false;
  const closeSmooth = (immediate = false) => {
    if (closing || !d.open) return;
    closing = true;
    if (immediate || REDUCED()) { d.close(); return; }
    d.classList.add('is-closing');
    setTimeout(() => { if (d.open) d.close(); }, 230);
  };
  d.closeSmooth = closeSmooth;
  d.addEventListener('click', e => {
    if (e.target.closest?.('[data-close]')) { closeSmooth(); return; }
    if (e.target === d) {
      const r = d.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) closeSmooth();
    }
  });
  const vv = window.visualViewport;
  const isTouchOrNarrow = () => window.innerWidth <= 1023 || IS_TOUCH_DEV();
  let openInitW = window.innerWidth;
  let openInitH = Math.max(window.innerHeight, vv?.height || 0);
  let lastVvh = 0, lastHasKb = null, vvTimer = 0;
  const syncDlgVh = (immediate = false) => {
    if (!d.isConnected) return;
    if (Math.abs(window.innerWidth - openInitW) > 40) {
      openInitW = window.innerWidth;
      openInitH = Math.max(window.innerHeight, vv?.height || 0);
    }
    if (isTouchOrNarrow()) {
      const vvh = Math.max(240, Math.round(vv ? Math.min(vv.height, window.innerHeight) : window.innerHeight));
      if (vvh > openInitH) openInitH = vvh;
      const vvDiff = vv ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0;
      const kb = Math.max(vvDiff, Math.max(0, Math.round(openInitH - vvh)));
      const hasKb = kb > 120;
      if (!immediate && hasKb === lastHasKb && Math.abs(vvh - lastVvh) < 12) return;
      lastVvh = vvh; lastHasKb = hasKb;
      if (window.innerWidth <= 640 || hasKb) {
        d.style.setProperty('--dlg-vh', `${vvh}px`);
        d.style.setProperty('--dlg-kb', `${kb}px`);
      } else {
        d.style.removeProperty('--dlg-vh');
        d.style.removeProperty('--dlg-kb');
      }
      d.classList.toggle('has-kb', hasKb);
    } else {
      lastVvh = 0; lastHasKb = false;
      d.style.removeProperty('--dlg-vh');
      d.style.removeProperty('--dlg-kb');
      d.classList.remove('has-kb');
    }
  };
  const onVvResize = () => {
    if (vvTimer) return;
    vvTimer = requestAnimationFrame(() => { vvTimer = 0; syncDlgVh(false); });
  };
  let focusScrollT = 0;
  const onFocusIn = e => {
    if (!isTouchOrNarrow()) return;
    const inp = e.target?.closest?.('input, textarea, select');
    if (!inp || !d.contains(inp)) return;
    clearTimeout(focusScrollT);
    focusScrollT = setTimeout(() => {
      syncDlgVh(true);
      try { inp.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch {}
    }, 220);
  };
  d.addEventListener('focusin', onFocusIn);
  vv?.addEventListener('resize', onVvResize);
  window.addEventListener('resize', onVvResize, { passive: true });
  d.addEventListener('cancel', e => { e.preventDefault(); closeSmooth(); });
  d.addEventListener('close', () => {
    clearTimeout(focusScrollT);
    if (vvTimer) { cancelAnimationFrame(vvTimer); vvTimer = 0; }
    vv?.removeEventListener('resize', onVvResize);
    window.removeEventListener('resize', onVvResize);
    openDlgCount = Math.max(0, openDlgCount - 1);
    if (openDlgCount === 0) {
      document.body.style.overflow = '';
      document.body.classList.remove('has-modal-focus');
      activeEnv3D?.setPaused?.(false);
      loginEnv3D?.setPaused?.(false);
      sidebarRope?.setPaused?.(false);
      activeRopes.forEach(r => r?.setPaused?.(false));
      activeLion?.setPaused?.(false);
      loginLion?.setPaused?.(false);
      marqueeSetPaused?.(false);
    }
    d.remove();
  });
  document.body.append(d);
  if (openDlgCount === 0) {
    activeEnv3D?.setPaused?.(true);
    loginEnv3D?.setPaused?.(true);
    sidebarRope?.setPaused?.(true);
    activeRopes.forEach(r => r?.setPaused?.(true));
    activeLion?.setPaused?.(true);
    loginLion?.setPaused?.(true);
    marqueeSetPaused?.(true);
  }
  openDlgCount++;
  document.body.style.overflow = 'hidden';
  document.body.classList.add('has-modal-focus');
  syncDlgVh(true);
  d.showModal();
  bindModalSheetDrag(d, closeSmooth);
  if (!COARSE()) bindMagnetic(d);
  return d;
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

  // 2. Scroll Progress + Glowing Spark Head + Route Line + Silk Veil + Moon-Gate Iris
  const pb = document.createElement('div'); pb.id = 'scrollProgressBar'; pb.setAttribute('aria-hidden', 'true');
  const ph = document.createElement('div'); ph.id = 'scrollProgressHead'; ph.setAttribute('aria-hidden', 'true');
  const rl = document.createElement('div'); rl.id = 'routeProgressLine'; rl.setAttribute('aria-hidden', 'true');
  const sv = document.createElement('div'); sv.id = 'pageSilkVeil'; sv.setAttribute('aria-hidden', 'true');
  const ir = document.createElement('div'); ir.id = 'routeIrisOverlay'; ir.setAttribute('aria-hidden', 'true');
  document.body.append(pb, ph, rl, sv, ir);
  document.addEventListener('pointerdown', e => {
    const nav = e.target.closest?.('.side a[data-id], .tabbar a[data-id], .btn-link, [data-go-pending], [data-go-sv], [data-go-nv]');
    if (nav) lastNavOrigin = { x: e.clientX, y: e.clientY };
  }, { passive: true });

  // 3. B2 Floating Chapter Rail (xl+ on Tổng quan) with SVG Progress Ring
  const rail = document.createElement('nav');
  rail.id = 'chapterRail';
  rail.setAttribute('aria-label', 'Chương nội dung');
  rail.innerHTML = [
    ['1', 'chapter1', '01 · Khai ca'],
    ['2', 'chapter2', '02 · Đón khách'],
    ['3', 'chapter3', '03 · Lắng nghe'],
  ].map(([n, target, lbl]) => `<button type="button" class="ch-btn ${n === '1' ? 'is-active' : ''}" data-ch="${n}" data-ch-target="${target}"><span class="ch-label">${lbl}</span><span class="ch-dot-wrap"><svg class="ch-ring" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" class="ch-ring-bg"/><circle cx="10" cy="10" r="8" class="ch-ring-fg"/></svg><span class="ch-dot"></span></span></button>`).join('');
  document.body.appendChild(rail);
  rail.querySelectorAll('.ch-btn').forEach(btn => { btn.onclick = () => scrollToChapter(btn.dataset.chTarget); });

  // Boot Shell Entrance Choreography + Sidebar Verlet Rope Physics
  const initLevel = getTetPrefs().fxLevel;
  perfTier = initLevel === 'minimal' ? 'lite' : initLevel;
  document.documentElement.classList.toggle('perf-lite', initLevel === 'minimal');
  if (!REDUCED() && initLevel !== 'minimal') {
    const sideLinks = document.querySelectorAll('.side nav a');
    if (sideLinks.length) waapi(sideLinks, [{ transform: 'translate3d(-16px, 0, 0)', opacity: 0 }, { transform: 'translate3d(0, 0, 0)', opacity: 1 }], { duration: 420, stagger: 45, delay: 120, easing: EASE_P3 });
    const bb = document.getElementById('branchBar');
    if (bb) waapi(bb, [{ transform: 'translate3d(0, -14px, 0)', opacity: 0 }, { transform: 'translate3d(0, 0, 0)', opacity: 1 }], { duration: 420, delay: 80, easing: EASE_P3 });
    const mqSide = window.matchMedia('(min-width: 1024px)');
    const syncSideRope = () => {
      if (!mqSide.matches || REDUCED() || getTetPrefs().fxLevel === 'minimal') {
        if (sidebarRope) { sidebarRope.destroy(); sidebarRope = null; }
        return;
      }
      if (sidebarRope) return;
      loadCinema().then(c => {
        if (!c || !mqSide.matches || sidebarRope) return;
        const cord = document.getElementById('sidebarVerletCord');
        const tas = document.getElementById('sidebarVerletTassel');
        const grp = document.getElementById('sidebarVerletLantern');
        if (cord && grp) {
          sidebarRope = c.createVerletRope({ cordPath: cord, tasselPath: tas, lanternGroup: grp, observeEl: document.querySelector('.side'), anchorX: 22, anchorY: 0, cordLen: 14, bodyH: 30, tLen: 6, segs: 4, gravity: 0.45 });
        }
      });
    };
    syncSideRope();
    mqSide.addEventListener?.('change', syncSideRope);
  }

  // 4. Fireworks Canvas + Preload Firework MP3 + 3-Depth Tumbling Hoa Mai / Đào
  FW.init();
  SoundFX.preload();
  syncMaiPetals(getTetPrefs().maiIntensity);

  // 5. Floating Chart Tooltip (safeTop clamp + click bar firework burst)
  const tip = document.createElement('div');
  tip.id = 'chartFloatTooltip';
  tip.setAttribute('aria-hidden', 'true');
  tip.innerHTML = '<div id="chartTipLabel"></div><div id="chartTipValue"></div>';
  document.body.appendChild(tip);
  const tipLbl = tip.querySelector('#chartTipLabel');
  const tipVal = tip.querySelector('#chartTipValue');
  let activeTipBar = null;
  const hideBarTip = () => { activeTipBar = null; tip.classList.remove('is-visible'); };
  document.addEventListener('pointerover', e => {
    const bar = e.target.closest?.('.bar-pillar[data-tip-val]');
    if (!bar) { if (activeTipBar) hideBarTip(); return; }
    if (bar === activeTipBar) return;
    activeTipBar = bar;
    tipLbl.textContent = bar.dataset.tipLabel || '';
    tipVal.textContent = bar.dataset.tipVal || '';
    const r = bar.getBoundingClientRect();
    const svgRect = bar.closest('svg')?.getBoundingClientRect();
    const safeTop = svgRect ? Math.max(r.top, svgRect.top + 38) : r.top;
    const clampedLeft = Math.max(92, Math.min(window.innerWidth - 92, r.left + r.width / 2));
    tip.style.left = `${clampedLeft}px`;
    tip.style.top = `${safeTop}px`;
    tip.classList.add('is-visible');
  }, { passive: true });
  document.addEventListener('pointerout', e => {
    if (!activeTipBar) return;
    if (!e.relatedTarget || !activeTipBar.contains(e.relatedTarget)) {
      if (!e.relatedTarget?.closest?.('.bar-pillar[data-tip-val]')) hideBarTip();
    }
  }, { passive: true });
  document.addEventListener('click', e => {
    const bar = e.target.closest?.('.bar-pillar[data-tip-val]');
    if (!bar) return;
    const r = bar.getBoundingClientRect();
    SoundFX.spark();
    FW.burst(r.left + r.width / 2, r.top + 8, 0.72);
  });
  document.addEventListener('scroll', hideBarTip, { passive: true });

  // 6. Global Tactile Click Ripples & Spring Click Bounce on buttons
  bindGlobalRipples();

  // 7. Continuous Inertial Scroll Choreography Engine (scroll-only parallax, calm pointer)
  bindScrollEngine();

  // 10. Ambient Distant Sky Fireworks (every 20s in Cinema mode on Tổng quan)
  if (!ambientTimer) {
    ambientTimer = setInterval(() => {
      const p = getTetPrefs();
      if (p.fxLevel !== 'cinema' || document.hidden || REDUCED() || perfTier === 'lite' || openDlgCount > 0) return;
      if (activeRouteId !== 'tong-quan' || window.scrollY > 320) return;
      FW.ambientBurst(window.innerWidth * (0.74 + Math.random() * 0.18), window.innerHeight * (0.08 + Math.random() * 0.08));
    }, 20000);
  }

  // 11. Adaptive FPS Watchdog (waits until opening curtain & fireworks fully finish; ignores iOS 30fps Low Power Mode)
  if (!REDUCED()) {
    const sampleFps = (applyDowngrade = true) => {
      if (document.hidden || openDlgCount > 0) return;
      let frames = 0; const t0 = performance.now();
      const probe = now => {
        if (document.hidden || openDlgCount > 0) return;
        frames++;
        if (frames < 90 && now - t0 < 2000) { requestAnimationFrame(probe); return; }
        const fps = Math.round(frames / Math.max(0.1, (now - t0) / 1000));
        measuredFps = Math.max(measuredFps, fps);
        if (!applyDowngrade) return;
        const isTouch = COARSE();
        if (fps < (isTouch ? 16 : 20)) {
          perfTier = 'lite';
          document.documentElement.classList.add('perf-lite');
          activeEnv3D?.setLevel('minimal');
          syncMaiPetals(Math.min(35, getTetPrefs().maiIntensity));
        } else if (fps < (isTouch ? 24 : 36) && getTetPrefs().fxLevel === 'cinema') {
          perfTier = 'balanced';
          activeEnv3D?.setLevel('balanced');
        }
      };
      requestAnimationFrame(probe);
    };
    const scheduleProbe = () => {
      const waitMs = Math.max(2600, curtainActiveUntil - Date.now() + 1400);
      setTimeout(() => {
        if (curtainActiveUntil - Date.now() > 1200) { scheduleProbe(); return; }
        sampleFps(true);
        setTimeout(() => sampleFps(false), 4500);
      }, Math.min(waitMs, 6000));
    };
    scheduleProbe();
  }

  // 12. Resize & webfont-load sync for sliding pill thumbs & sidebar active rail
  window.addEventListener('resize', () => {
    syncAllSlidingPills();
    syncSidebarNavRail();
  }, { passive: true });
  document.fonts?.ready?.then(() => requestAnimationFrame(() => {
    syncAllSlidingPills();
    syncSidebarNavRail();
  }));

  // 13. Ceremonial Opening Curtain on every page load / reload (unless Minimal or reduced motion)
  if (!REDUCED() && getTetPrefs().fxLevel !== 'minimal') {
    replayOpeningCurtain(true);
  }
}

let scrollRefreshTargets = null;
function bindScrollEngine() {
  const layer = document.getElementById('bgParallaxLayer');
  const planes = layer ? [...layer.querySelectorAll('.px-plane')].map(el => ({ el, sp: Number(el.dataset.speed || 0.14) })) : [];
  const bar = document.getElementById('scrollProgressBar');
  const head = document.getElementById('scrollProgressHead');
  const topbar = document.getElementById('branchBar');
  const rail = document.getElementById('chapterRail');
  const railBtns = rail ? [1, 2, 3].map(n => rail.querySelector(`.ch-btn[data-ch="${n}"]`)) : [];
  let chEls = [], chMetrics = [null, null, null], heroEl = null, spinEls = [], unfoldEls = [], unfoldDocTops = [], unfoldSettled = [];
  let lanternIO = null, lanternBand = new Map(), lastLitNode = null;
  let cachedVh = window.innerHeight, cachedVw = window.innerWidth, cachedDocH = 1;
  let targetY = window.scrollY || 0, currentY = targetY, lastY = targetY, raf = 0, prevT = 0, lastTopScrolled = false;
  let geoTimer = 0;

  const pickLitLantern = () => {
    if (REDUCED()) return;
    const mid = cachedVh * 0.45;
    let nextLit = null, bestD = Infinity;
    lanternBand.forEach((cy, node) => {
      if (!node.isConnected) { lanternBand.delete(node); return; }
      const d = Math.abs(cy - mid);
      if (d < bestD) { bestD = d; nextLit = node; }
    });
    if (nextLit !== lastLitNode) {
      if (lastLitNode && lastLitNode.isConnected) lastLitNode.classList.remove('lantern-center-lit');
      if (nextLit && nextLit.isConnected) nextLit.classList.add('lantern-center-lit');
      lastLitNode = nextLit;
    }
  };

  const measureScrollGeo = () => {
    const sy = window.scrollY || 0;
    cachedVh = window.innerHeight;
    cachedVw = window.innerWidth;
    cachedDocH = Math.max(1, document.documentElement.scrollHeight - cachedVh);
    chMetrics = chEls.map(chEl => {
      if (!chEl || !chEl.isConnected) return null;
      const r = chEl.getBoundingClientRect();
      return { top: r.top + sy, h: Math.max(180, r.height) };
    });
    unfoldDocTops = unfoldEls.map(el => (el && el.isConnected) ? (el.getBoundingClientRect().top + sy) : -999999);
  };

  scrollRefreshTargets = () => {
    chEls = [1, 2, 3].map(n => document.getElementById('chapter' + n));
    heroEl = document.getElementById('heroPlaque3D');
    spinEls = [...document.querySelectorAll('.scroll-spin-ornament')];
    unfoldEls = [...document.querySelectorAll('[data-scroll-scrub="unfold"]')];
    unfoldSettled = unfoldEls.map(() => false);
    lanternIO?.disconnect();
    lanternIO = null;
    lanternBand.clear();
    if (lastLitNode && lastLitNode.isConnected) lastLitNode.classList.remove('lantern-center-lit');
    lastLitNode = null;
    const lNodes = document.querySelectorAll('.lantern-time-node');
    if (lNodes.length && !REDUCED() && 'IntersectionObserver' in window) {
      lanternIO = new IntersectionObserver(entries => {
        for (let i = 0; i < entries.length; i++) {
          const en = entries[i];
          if (en.isIntersecting) {
            const r = en.boundingClientRect;
            lanternBand.set(en.target, r.top + r.height * 0.5);
          } else {
            lanternBand.delete(en.target);
          }
        }
        pickLitLantern();
      }, { rootMargin: '-34% 0px -34% 0px', threshold: 0 });
      lNodes.forEach(n => lanternIO.observe(n));
    }
    measureScrollGeo();
  };
  scrollRefreshTargets();

  // Keep cached doc-Y offsets fresh whenever view height changes (accordion expand, filter, resize)
  const scheduleGeoMeasure = () => {
    if (geoTimer) return;
    geoTimer = requestAnimationFrame(() => { geoTimer = 0; measureScrollGeo(); apply(); });
  };
  const viewEl = document.getElementById('view');
  if ('ResizeObserver' in window && viewEl) {
    new ResizeObserver(scheduleGeoMeasure).observe(viewEl);
  }

  function apply() {
    // ZERO DOM layout reads per frame! Pure arithmetic against cached doc-Y metrics.
    const vh = cachedVh;
    const vw = cachedVw;
    const pct = Math.max(0, Math.min(1, currentY / cachedDocH));
    const isReduced = REDUCED();

    let activeCh = '1';
    const chProgs = [0, 0, 0];
    if (rail && activeRouteId === 'tong-quan' && vw >= 1280) {
      const mid = vh * 0.36;
      for (let i = 0; i < 3; i++) {
        const m = chMetrics[i];
        if (!m) continue;
        const top = m.top - targetY;
        if (top <= mid) activeCh = String(i + 1);
        chProgs[i] = Math.max(0, Math.min(1, (mid - top) / m.h));
      }
    }

    // Batched GPU compositor writes (0 :root invalidation, 0 layout reflow!)
    if (bar) bar.style.transform = `scaleX(${pct.toFixed(4)})`;
    if (head) {
      head.style.transform = `translate3d(${(pct * vw - 3.5).toFixed(1)}px, -2px, 0)`;
      head.style.opacity = pct > 0.01 ? '1' : '0';
    }
    const scrolled = targetY > 20;
    if (topbar && scrolled !== lastTopScrolled) {
      lastTopScrolled = scrolled;
      topbar.classList.toggle('topbar-scrolled', scrolled);
    }

    if (rail && activeRouteId === 'tong-quan' && vw >= 1280) {
      for (let i = 0; i < 3; i++) {
        const btn = railBtns[i];
        if (!btn) continue;
        btn.style.setProperty('--ch-prog', chProgs[i].toFixed(3));
        btn.classList.toggle('is-active', String(i + 1) === activeCh);
      }
    }

    if (isReduced) return;
    const isTouch = IS_TOUCH_DEV();
    if (!isTouch && vw >= 1024) {
      const maxTravel = cachedVh * 0.092;
      for (let i = 0; i < planes.length; i++) {
        const py = Math.max(-maxTravel, Math.min(maxTravel, -currentY * planes[i].sp));
        planes[i].el.style.transform = `translate3d(0, ${py.toFixed(1)}px, 0)`;
      }
    }
    activeEnv3D?.setScroll(pct, scrollVel);
    if (currentY < 620) activeMorph?.scrubProgress(pct);

    if (heroEl && heroEl.isConnected) {
      if (currentY <= 2) {
        heroEl.style.transform = isTouch ? 'translate3d(0, 0px, 0)' : 'perspective(1100px) translate3d(0, 0px, 0) scale(1)';
      } else if (currentY < 560) {
        const t = Math.max(0, Math.min(1, currentY / 460));
        heroEl.style.transform = isTouch
          ? `translate3d(0, ${(t * 14).toFixed(1)}px, 0)`
          : `perspective(1100px) translate3d(0, ${(t * 18).toFixed(1)}px, 0) scale(${(1 - t * 0.035).toFixed(3)})`;
      }
    }
    for (let i = 0; i < spinEls.length; i++) {
      if (spinEls[i].isConnected) spinEls[i].style.transform = `rotate(${(currentY * 0.45).toFixed(1)}deg)`;
    }
    if (unfoldEls.length) {
      const span = vh * 0.58;
      for (let i = 0; i < unfoldEls.length; i++) {
        const docTop = unfoldDocTops[i];
        if (docTop === -999999) continue;
        const top = docTop - targetY;
        if (top > vh + 120) continue;
        const enter = Math.max(0, Math.min(1, (vh - top) / span));
        const inv = 1 - enter;
        if (inv <= 0.004) {
          if (!unfoldSettled[i]) {
            unfoldSettled[i] = true;
            unfoldEls[i].style.transform = isTouch
              ? 'translate3d(0, 0px, 0)'
              : 'perspective(1000px) translate3d(0, 0px, 0) rotateX(0deg) scale(1)';
          }
        } else {
          unfoldSettled[i] = false;
          unfoldEls[i].style.transform = isTouch
            ? `translate3d(0, ${(inv * 18).toFixed(1)}px, 0)`
            : `perspective(1000px) translate3d(0, ${(inv * 22).toFixed(1)}px, 0) rotateX(${(inv * 5.5).toFixed(2)}deg) scale(${(0.968 + enter * 0.032).toFixed(3)})`;
        }
      }
    }
  }
  function tick(now = performance.now()) {
    const step = prevT ? Math.min(2.4, Math.max(0.1, (now - prevT) / 16.667)) : 1;
    prevT = now;
    const lerp = 1 - Math.pow(1 - 0.14, step);
    const vDecay = Math.pow(0.85, step);
    currentY += (targetY - currentY) * lerp;
    scrollVel = scrollVel * vDecay + ((targetY - lastY) / Math.max(0.4, step)) * (1 - vDecay);
    lastY = targetY;
    apply();
    if (Math.abs(targetY - currentY) > 0.35 || Math.abs(scrollVel) > 0.15) raf = requestAnimationFrame(tick);
    else { currentY = targetY; scrollVel = 0; apply(); raf = 0; prevT = 0; }
  }
  window.addEventListener('scroll', () => { targetY = window.scrollY || 0; if (!raf) { prevT = 0; raf = requestAnimationFrame(tick); } }, { passive: true });
  window.addEventListener('resize', () => { targetY = window.scrollY || 0; scheduleGeoMeasure(); }, { passive: true });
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
  // Trigger Tier 3 Physics, 3D Lion Dance, SVG Morph & Ember Shockwave
  activeRopes.forEach(r => r.impulse(1.6));
  sidebarRope?.impulse(1.1);
  activeLion?.celebrate();
  activeMorph?.cycle();
  const hr = heroEl.getBoundingClientRect();
  activeEnv3D?.burst(hr.left + hr.width * 0.5, hr.top + 36);
  triggerCinemaBurst('ember', hr.left + hr.width * 0.5, hr.top + 36);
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
      if (Math.abs(nextL - prev.l) > 36) {
        thumb.classList.add('is-stretching');
        clearTimeout(thumb._st);
        thumb._st = setTimeout(() => thumb.classList.remove('is-stretching'), 240);
      }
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
  const iris = document.getElementById('routeIrisOverlay');
  if (REDUCED() || !viewEl) { await workFn(); return; }
  if (line) { line.classList.remove('is-done'); void line.offsetWidth; line.classList.add('is-running'); }
  if (iris && getTetPrefs().fxLevel !== 'minimal') {
    const ox = lastNavOrigin ? `${lastNavOrigin.x}px` : '50%';
    const oy = lastNavOrigin ? `${lastNavOrigin.y}px` : '20%';
    iris.style.setProperty('--ix', ox);
    iris.style.setProperty('--iy', oy);
    iris.classList.remove('iris-run'); void iris.offsetWidth; iris.classList.add('iris-run');
    clearTimeout(iris._t);
    iris._t = setTimeout(() => iris.classList.remove('iris-run'), 460);
  } else if (veil) {
    veil.classList.remove('sweep-fwd', 'sweep-back'); void veil.offsetWidth; veil.classList.add(forward ? 'sweep-fwd' : 'sweep-back');
  }
  viewEl.classList.add(forward ? 'view-exit-fwd' : 'view-exit-back');
  await new Promise(r => setTimeout(r, 95));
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

export function revealTimelineSilk(container = document) {
  scrollRefreshTargets?.();
  const els = [...container.querySelectorAll('.timeline-silk:not(.silk-drawn), .mai-divider:not(.is-in)')];
  if (!els.length) return;
  const fire = el => {
    if (el.classList.contains('timeline-silk')) el.classList.add('silk-drawn');
    if (el.classList.contains('mai-divider')) el.classList.add('is-in');
  };
  if (REDUCED()) { els.forEach(fire); return; }
  observeScrollIn(els, batch => batch.forEach(fire), { rootMargin: '0px 0px -4% 0px' });
}

export function withFlip(selector, mutateFn, root = document) {
  if (REDUCED()) { mutateFn(); return; }
  const prev = [...root.querySelectorAll(selector)];
  const prevRects = new Map();
  for (let i = 0; i < prev.length; i++) {
    const el = prev[i], key = el.dataset.flipId;
    if (key) prevRects.set(key, el.getBoundingClientRect());
  }
  mutateFn();
  const next = [...root.querySelectorAll(selector)];
  if (!prevRects.size || !next.length) return;
  const moves = [];
  const enters = [];
  for (let i = 0; i < next.length; i++) {
    const el = next[i], key = el.dataset.flipId;
    const oldR = key ? prevRects.get(key) : null;
    if (oldR) {
      const newR = el.getBoundingClientRect();
      const dx = oldR.left - newR.left, dy = oldR.top - newR.top;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) moves.push({ el, dx, dy });
    } else {
      enters.push(el);
    }
  }
  for (let i = 0; i < moves.length; i++) {
    const { el, dx, dy } = moves[i];
    try {
      el.animate(
        [{ transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
        { duration: 360, easing: EASE_P2 }
      );
    } catch {}
  }
  if (enters.length) {
    waapi(enters, [{ opacity: 0, transform: 'translate3d(0, 10px, 0) scale(0.98)' }, { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }], { duration: 280, easing: EASE_P2 });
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

export function showTetToast(msg, isError = false, opts = null) {
  const supportsPopover = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype;
  let box = document.getElementById('toastBox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toastBox';
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    if (supportsPopover) box.setAttribute('popover', 'manual');
    document.body.append(box);
  }
  // Re-promote popover to the top of the browser Top Layer (ABOVE any open native <dialog> & backdrop!)
  if (supportsPopover) {
    try { if (box.matches(':popover-open')) box.hidePopover(); box.showPopover(); } catch {}
  }
  while (box.children.length >= 2) box.firstElementChild.remove();
  const hasUndo = typeof opts?.onUndo === 'function';
  const life = isError || hasUndo ? 4800 : 2800;
  const el = document.createElement('div');
  el.className = 'tet-toast' + (isError ? ' err' : '');
  const mai = '<svg width="16" height="16" viewBox="0 0 24 24" style="flex-shrink:0" aria-hidden="true"><circle cx="12" cy="5.5" r="3.4" fill="#FBE085"/><circle cx="18.2" cy="10" r="3.4" fill="#F5C954"/><circle cx="15.8" cy="17.2" r="3.4" fill="#DF9F26"/><circle cx="8.2" cy="17.2" r="3.4" fill="#F0BC42"/><circle cx="5.8" cy="10" r="3.4" fill="#FFF0B8"/><circle cx="12" cy="12" r="2.2" fill="#9E1620"/></svg>';
  const span = document.createElement('span');
  const txt = String(msg ?? '');
  if (txt.includes('→')) {
    const parts = txt.split('→');
    parts.forEach((p, idx) => {
      if (p) span.append(document.createTextNode(p));
      if (idx < parts.length - 1) {
        const ip = document.createElement('span');
        ip.className = 'ip';
        ip.setAttribute('aria-hidden', 'true');
        ip.innerHTML = '<svg class="i i-3d" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="url(#t3-gold)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        span.append(ip);
      }
    });
  } else {
    span.textContent = txt;
  }
  const bar = document.createElement('span');
  bar.className = 'toast-bar';
  bar.style.animationDuration = `${life}ms`;
  el.innerHTML = mai;
  el.append(span);
  let timer = 0;
  const dismiss = () => {
    clearTimeout(timer);
    if (!el.isConnected) return;
    el.classList.remove('is-shown');
    setTimeout(() => {
      el.remove();
      if (supportsPopover && box.children.length === 0) {
        try { if (box.matches(':popover-open')) box.hidePopover(); } catch {}
      }
    }, 240);
  };
  if (hasUndo) {
    const undoBtn = document.createElement('button');
    undoBtn.type = 'button';
    undoBtn.className = 'tet-toast-undo';
    undoBtn.textContent = opts.undoLabel || 'Hoàn tác';
    undoBtn.onclick = () => { dismiss(); opts.onUndo(); };
    el.append(undoBtn);
  }
  el.title = 'Nhấn để đóng';
  el.addEventListener('click', e => {
    if (e.target.closest?.('.tet-toast-undo')) return;
    dismiss();
  });
  el.append(bar);
  box.appendChild(el);
  requestAnimationFrame(() => el.classList.add('is-shown'));
  timer = setTimeout(dismiss, life);
}

// ---------- Cleanup & Main View Native Motion Orchestration ----------
export function cleanupViewMotion() {
  while (activeViewObservers.length) activeViewObservers.pop().disconnect();
  for (const rec of activeTweens) {
    rec.dead = true;
    if (rec.t) clearTimeout(rec.t);
    if (rec.raf) cancelAnimationFrame(rec.raf);
  }
  activeTweens.clear();
  if (marqueeStop) { marqueeStop(); marqueeStop = null; }
  if (heroCleanup) { heroCleanup(); heroCleanup = null; }
  if (hScrollCleanup) { hScrollCleanup(); hScrollCleanup = null; }
  if (layeredTiltCleanup) { layeredTiltCleanup(); layeredTiltCleanup = null; }
  if (activeEnv3D) { activeEnv3D.destroy(); activeEnv3D = null; }
  if (activeLion) { activeLion.destroy(); activeLion = null; }
  if (activeMorph) { activeMorph.destroy(); activeMorph = null; }
  while (activeRopes.length) activeRopes.pop().destroy();
}

function mountViewCinema(root) {
  const level = getTetPrefs().fxLevel;
  if (REDUCED() || level === 'minimal' || !root) return;
  const hero = root.querySelector('#heroPlaque3D');
  if (!hero) return;
  loadCinema().then(c => {
    if (!c || !hero.isConnected) return;
    activeEnv3D = c.mount3DEnvironment(hero, {
      level, interactive: true, mode: 'hero',
      onLanternLaunch: (x, y) => { SoundFX.spark(); FW.burst(x, y, 0.72); },
    });
    const lionSlot = hero.querySelector('#heroLion3D');
    if (lionSlot) {
      activeLion = c.mount3DLionMascot(lionSlot, {
        compact: false,
        onCelebrate: (x, y) => { SoundFX.gong(); FW.burst(x, y, 0.92); },
      });
    }
    const morphPath = hero.querySelector('#heroMorphPath');
    const morphLbl = hero.querySelector('#heroMorphLabel');
    if (morphPath) {
      activeMorph = c.createSvgMorpher(morphPath, morphLbl);
      hero.querySelector('#heroMorphBtn')?.addEventListener('click', e => {
        e.stopPropagation();
        SoundFX.spark();
        activeMorph?.cycle();
      });
    }
    const cord = hero.querySelector('#heroVerletCord');
    const tas = hero.querySelector('#heroVerletTassel');
    const grp = hero.querySelector('#heroVerletLantern');
    if (cord && grp) {
      activeRopes.push(c.createVerletRope({ cordPath: cord, tasselPath: tas, lanternGroup: grp, observeEl: hero, anchorX: 62, anchorY: 0, cordLen: 34, segs: 5, gravity: 0.42 }));
    }
  });
}

function animateFanScore(container) {
  const el = container?.querySelector('[data-fan-score]');
  if (!el || REDUCED()) return;
  const target = Number(el.dataset.fanScore);
  if (!Number.isFinite(target) || target <= 0) return;
  tweenValue(0, target, 620, 0,
    v => { el.textContent = v.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '★'; },
    () => { el.textContent = target.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + '★'; }
  );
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

  // Compute curtain delay LIVE so scrolled-in cards after curtain opens never get delayed 650ms or re-hidden!
  const liveCurtainDelay = () => Math.max(0, Math.min(480, curtainActiveUntil - Date.now() - 350));
  const initDelayMs = liveCurtainDelay();
  const isTouch = COARSE();

  // 1. Character, Word & Line Masked Reveals (GPU WAAPI, zero main-thread tween overhead)
  if (!quiet) {
    const fastDelayMs = Math.min(200, initDelayMs);
    const chars = root.querySelectorAll('.reveal-char');
    if (chars.length) {
      waapi(chars, [{ transform: 'translate3d(0, 10px, 0)', opacity: 0 }, { transform: 'translate3d(0, 0, 0)', opacity: 1 }], { duration: 240, stagger: 10, delay: fastDelayMs, easing: EASE_P3 });
    }
    const words = root.querySelectorAll('.reveal-word');
    if (words.length) {
      waapi(words, [{ transform: 'translate3d(0, 95%, 0)', opacity: 0 }, { transform: 'translate3d(0, 0, 0)', opacity: 1 }], { duration: 380, stagger: 35, delay: fastDelayMs, easing: EASE_P3 });
    }
    const lines = root.querySelectorAll('.reveal-line');
    if (lines.length) {
      waapi(lines, [{ transform: 'translate3d(0, 10px, 0)', opacity: 0 }, { transform: 'translate3d(0, 0, 0)', opacity: 1 }], { duration: 340, stagger: 40, delay: fastDelayMs + 50, easing: EASE_P2 });
    }
    // Cinematic Opening Dolly-In on Hero (pure translate3d on touch -> zero 256x256 tile re-rasterization!)
    const hero = root.querySelector('#heroPlaque3D');
    if (hero && getTetPrefs().fxLevel !== 'minimal') {
      waapi(hero, isTouch
        ? [{ transform: 'translate3d(0, 14px, 0)', opacity: 0.78 }, { transform: 'translate3d(0, 0, 0)', opacity: 1 }]
        : [{ transform: 'translate3d(0, 14px, 0) scale(0.95)' }, { transform: 'translate3d(0, 0, 0) scale(1)' }],
        { duration: isTouch ? 420 : 600, delay: fastDelayMs, easing: EASE_P3 });
    }
  }

  // 2b. Directional Crisp Scroll Reveal via native IntersectionObserver (guarded against re-hiding entered cards!)
  const dirEls = [...root.querySelectorAll('[data-reveal]')];
  if (dirEls.length) {
    if (quiet || getTetPrefs().fxLevel === 'minimal') {
      dirEls.forEach(el => { el.style.opacity = ''; el.style.transform = ''; el.style.filter = ''; el.dataset.entered = '1'; });
    } else {
      dirEls.forEach(el => { el.style.opacity = '0'; el.dataset.entered = '0'; });
      observeScrollIn(dirEls, batch => {
        const d0 = liveCurtainDelay();
        batch.forEach((el, idx) => {
          if (el.dataset.entered === '1') return;
          el.dataset.entered = '1';
          el.style.opacity = '';
          if (el.hasAttribute('data-scroll-scrub')) {
            waapi(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 340, delay: d0 + idx * 30, easing: EASE_P2 });
            return;
          }
          const dir = el.dataset.reveal;
          const tf = dir === 'left' ? 'translate3d(-16px, 0, 0)' : dir === 'right' ? 'translate3d(16px, 0, 0)' : dir === 'scale' ? (isTouch ? 'translate3d(0, 8px, 0)' : 'translate3d(0, 8px, 0) scale(0.96)') : 'translate3d(0, 14px, 0)';
          waapi(el, [{ opacity: 0, transform: tf }, { opacity: 1, transform: 'translate3d(0, 0, 0)' }], { duration: 380, delay: d0 + idx * 32, easing: EASE_P3 });
        });
      }, { rootMargin: '0px 0px 80px 0px' });
    }
  }
  const unrollEls = [...root.querySelectorAll('.clip-scroll-unroll')];
  if (unrollEls.length) {
    if (quiet) unrollEls.forEach(el => el.classList.add('is-unrolled'));
    else observeScrollIn(unrollEls, batch => batch.forEach(el => el.classList.add('is-unrolled')), { rootMargin: '0px 0px 80px 0px' });
  }

  // Mount Lazy Tier-3 Cinema Engine (3D Env + 3D Lion + Verlet Rope + SVG Morph)
  mountViewCinema(root);

  // 2. Staggered Card Entrance — avoid double-animating [data-reveal] elements & skip scale() on touch
  const plainCards = [...root.querySelectorAll('.stagger-item:not([data-scroll-scrub="unfold"]):not([data-reveal])')];
  const unfoldCards = [...root.querySelectorAll('.stagger-item[data-scroll-scrub="unfold"]:not([data-reveal])')];
  if (plainCards.length) {
    if (quiet) {
      plainCards.forEach(el => { el.style.opacity = ''; el.dataset.entered = '1'; });
    } else {
      plainCards.forEach(el => { el.style.opacity = '0'; el.dataset.entered = '0'; });
      observeScrollIn(plainCards, batch => {
        const d0 = liveCurtainDelay();
        batch.forEach((el, idx) => {
          if (el.dataset.entered === '1') return;
          el.dataset.entered = '1';
          el.style.opacity = '';
          waapi(el, isTouch
            ? [{ opacity: 0, transform: 'translate3d(0, 16px, 0)' }, { opacity: 1, transform: 'translate3d(0, 0, 0)' }]
            : [{ opacity: 0, transform: 'translate3d(0, 20px, 0) scale(0.98)' }, { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }],
            { duration: 360, delay: d0 + idx * 32, easing: EASE_P3 });
        });
      }, { rootMargin: '0px 0px 80px 0px' });
    }
  }
  if (unfoldCards.length) {
    if (quiet) {
      unfoldCards.forEach(el => { el.style.opacity = ''; el.dataset.entered = '1'; });
    } else {
      unfoldCards.forEach(el => { el.style.opacity = '0'; el.dataset.entered = '0'; });
      observeScrollIn(unfoldCards, batch => {
        const d0 = liveCurtainDelay();
        batch.forEach((el, idx) => {
          if (el.dataset.entered === '1') return;
          el.dataset.entered = '1';
          el.style.opacity = '';
          waapi(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 340, delay: d0 + idx * 30, easing: EASE_P2 });
        });
      }, { rootMargin: '0px 0px 80px 0px' });
    }
  }

  // 3. Scroll-Triggered Charts, Silk Folding Fans, Horizontal Bars, Dividers & Silk Timeline
  const visEls = [...root.querySelectorAll('[data-scroll-chart], [data-scroll-fan], [data-scroll-hbars], .mai-divider, .timeline-silk')];
  const fireVis = el => {
    if (el.hasAttribute('data-scroll-chart')) el.classList.add('chart-triggered');
    if (el.hasAttribute('data-scroll-fan')) { el.classList.add('fan-triggered'); if (!quiet) animateFanScore(el); }
    if (el.hasAttribute('data-scroll-hbars')) el.classList.add('hbars-triggered');
    if (el.classList.contains('mai-divider')) el.classList.add('is-in');
    if (el.classList.contains('timeline-silk')) el.classList.add('silk-drawn');
  };
  if (visEls.length) {
    if (quiet) visEls.forEach(fireVis);
    else observeScrollIn(visEls, batch => batch.forEach(fireVis), { rootMargin: '0px 0px 60px 0px' });
  }
  // Zero-reflow safety net (sets dataset.entered='1' so IO can NEVER re-hide visible sections!)
  const safetyRec = { raf: 0, dead: false, t: 0 };
  activeTweens.add(safetyRec);
  safetyRec.t = setTimeout(() => {
    activeTweens.delete(safetyRec);
    if (safetyRec.dead) return;
    plainCards.forEach(el => { if (el.dataset.entered !== '1') { el.dataset.entered = '1'; el.style.opacity = ''; } });
    unfoldCards.forEach(el => { if (el.dataset.entered !== '1') { el.dataset.entered = '1'; el.style.opacity = ''; } });
    dirEls.forEach(el => { if (el.dataset.entered !== '1') { el.dataset.entered = '1'; el.style.opacity = ''; } });
    unrollEls.forEach(el => el.classList.add('is-unrolled'));
    triggerVisualsNow(root);
  }, Math.round(initDelayMs) + 640);

  // 4. Native rAF KPI Counters + Gold Landing Flash
  if (!quiet) {
    root.querySelectorAll('[data-count]').forEach(el => {
      const target = Number(el.dataset.count);
      const kind = el.dataset.kind || 'num';
      if (!Number.isFinite(target) || target === 0) return;
      const startVal = kind === 'f1' ? +(target * 0.78).toFixed(2) : (target > 20 ? Math.round(target * 0.55) : 0);
      el.classList.remove('num-land-flash');
      tweenValue(startVal, target, kind === 'vnd' ? 780 : 580, initDelayMs + 80,
        v => {
          if (kind === 'vnd') el.textContent = Math.round(v).toLocaleString('vi-VN') + ' ₫';
          else if (kind === 'f1') el.textContent = v.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
          else el.textContent = Math.round(v).toLocaleString('vi-VN');
        },
        () => {
          if (kind === 'vnd') el.textContent = Math.round(target).toLocaleString('vi-VN') + ' ₫';
          else if (kind === 'f1') el.textContent = target.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
          else el.textContent = Math.round(target).toLocaleString('vi-VN');
          el.classList.add('num-land-flash');
        }
      );
    });
  }

  // 5. Refresh cached scroll targets + Marquee, Horizontal 3D Coverflow & Survey Wave
  scrollRefreshTargets?.();
  bindMarquee(root);
  bindHorizontalScroll3D(root);
  bindSurveyWave(root);
}

// ---------- Magnetic Buttons (handled globally by delegated bindUniversalMagnetic) ----------
export function bindMagnetic() {
  bindUniversalMagnetic();
}

// ---------- #13 Double Counter-Scrolling Velocity Marquee (120fps Delta-Normalized + Cached Widths) ----------
let marqueeSetPaused = null;
function bindMarquee(root) {
  if (marqueeStop) { marqueeStop(); marqueeStop = null; }
  const wrap = root.querySelector('#kineticMarquee');
  const tA = root.querySelector('#marqueeTrackA');
  const tB = root.querySelector('#marqueeTrackB');
  if (!wrap || !tA || !tB || REDUCED()) return;
  let wA = Math.max(300, tA.scrollWidth / 3);
  let wB = Math.max(300, tB.scrollWidth / 3);
  const measure = () => {
    if (!tA.isConnected || !tB.isConnected) return;
    wA = Math.max(300, tA.scrollWidth / 3);
    wB = Math.max(300, tB.scrollWidth / 3);
  };
  document.fonts?.ready?.then(measure);
  const ro = ('ResizeObserver' in window) ? new ResizeObserver(measure) : null;
  ro?.observe(wrap);

  let xA = 0, xB = -wB, hovered = false, inView = true, paused = openDlgCount > 0, raf = 0, prevT = 0;
  const isTouch = COARSE();
  const onEnter = () => { hovered = true; };
  const onLeave = () => { hovered = false; };
  if (!isTouch) {
    wrap.addEventListener('mouseenter', onEnter);
    wrap.addEventListener('mouseleave', onLeave);
  }
  function tick(now) {
    if (paused || !inView || document.hidden) { raf = 0; prevT = 0; return; }
    const step = prevT ? Math.min(2.5, (now - prevT) / 16.667) : 1;
    prevT = now;
    const base = (hovered ? 0.12 : 0.6) * step;
    const boost = Math.max(-7, Math.min(7, scrollVel * 0.36)) * step;
    xA -= (base + boost); if (xA <= -wA) xA += wA; if (xA > 0) xA -= wA;
    xB += (base * 0.8 + boost * 0.85); if (xB >= 0) xB -= wB; if (xB < -wB * 2) xB += wB;
    tA.style.transform = `translate3d(${xA.toFixed(1)}px,0,0)`;
    tB.style.transform = `translate3d(${xB.toFixed(1)}px,0,0)`;
    raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (!paused && inView && !document.hidden && !raf) { prevT = 0; raf = requestAnimationFrame(tick); } };
  marqueeSetPaused = p => {
    paused = !!p;
    if (paused) { if (raf) { cancelAnimationFrame(raf); raf = 0; prevT = 0; } }
    else wake();
  };
  const io = ('IntersectionObserver' in window) ? new IntersectionObserver(en => {
    inView = en[0].isIntersecting;
    if (inView) wake();
  }, { threshold: 0 }) : null;
  io?.observe(wrap);
  const onVis = () => wake();
  document.addEventListener('visibilitychange', onVis);
  wake();
  marqueeStop = () => {
    marqueeSetPaused = null;
    if (raf) cancelAnimationFrame(raf);
    io?.disconnect();
    ro?.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    if (!isTouch) {
      wrap.removeEventListener('mouseenter', onEnter);
      wrap.removeEventListener('mouseleave', onLeave);
    }
  };
}

// ---------- #32 3D Coverflow Horizontal Scroll with Zero-Reflow Cache & 120Hz Momentum ----------
export function bindHorizontalScroll3D(root = document) {
  if (hScrollCleanup) { hScrollCleanup(); hScrollCleanup = null; }
  const track = root.querySelector('#hScrollTrack') || document.getElementById('hScrollTrack');
  const prog = root.querySelector('#hScrollProgress') || document.getElementById('hScrollProgress');
  if (!track) return;
  const cards = [...track.querySelectorAll('.hscroll-card')];
  let cardCenters = [], trackW = 1, scrollW = 1, maxS = 1, progRatio = 1, progTravel = 0;
  let lastClosest = null, scrollRaf = 0;
  if (prog) { prog.style.width = '100%'; prog.style.transformOrigin = 'left center'; }

  const measure = () => {
    trackW = Math.max(1, track.clientWidth);
    scrollW = Math.max(trackW, track.scrollWidth);
    maxS = Math.max(1, scrollW - trackW);
    progRatio = scrollW <= trackW ? 1 : Math.max(0.2, Math.min(1, trackW / scrollW));
    progTravel = (1 - progRatio) * 100;
    cardCenters = cards.map(c => c.offsetLeft + c.offsetWidth * 0.5);
  };
  measure();

  const update3D = () => {
    scrollRaf = 0;
    const sl = track.scrollLeft;
    const viewCenter = sl + trackW * 0.5;
    const denom = Math.max(170, trackW * 0.48);
    const reduced = REDUCED();
    let closest = null, best = Infinity;
    for (let i = 0; i < cards.length; i++) {
      const delta = cardCenters[i] - viewCenter;
      const d = Math.abs(delta);
      if (d < best) { best = d; closest = cards[i]; }
      if (!reduced) {
        const norm = Math.max(-1.4, Math.min(1.4, delta / denom));
        const absN = Math.abs(norm);
        cards[i].style.transform = `translateZ(${(18 - Math.min(34, absN * 28)).toFixed(1)}px) rotateY(${(-norm * 22).toFixed(2)}deg) scale(${(1.04 - Math.min(0.16, absN * 0.12)).toFixed(3)})`;
        cards[i].style.opacity = (1 - Math.min(0.36, absN * 0.25)).toFixed(2);
      }
    }
    if (closest !== lastClosest) {
      if (lastClosest) lastClosest.classList.remove('hcard-focused');
      if (closest) closest.classList.add('hcard-focused');
      lastClosest = closest;
    }
    if (prog) {
      const p = scrollW <= trackW ? 0 : Math.max(0, Math.min(1, sl / maxS));
      prog.style.transform = `translate3d(${(p * progTravel).toFixed(2)}%, 0, 0) scaleX(${progRatio.toFixed(4)})`;
    }
  };
  const onScroll = () => { if (!scrollRaf) scrollRaf = requestAnimationFrame(update3D); };

  let down = false, startX = 0, startLeft = 0, lastX = 0, vel = 0, momRaf = 0, momPrevT = 0, dragged = false;
  const momStep = (now = performance.now()) => {
    const step = momPrevT ? Math.min(2.4, Math.max(0.1, (now - momPrevT) / 16.667)) : 1;
    momPrevT = now;
    if (Math.abs(vel) < 0.35) { momRaf = 0; momPrevT = 0; return; }
    track.scrollLeft -= vel * step;
    vel *= Math.pow(0.92, step);
    momRaf = requestAnimationFrame(momStep);
  };
  const onDown = e => {
    if (e.target.closest('button, a')) return;
    if (momRaf) { cancelAnimationFrame(momRaf); momRaf = 0; momPrevT = 0; }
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
    if (Math.abs(vel) > 1.2) { momPrevT = 0; momRaf = requestAnimationFrame(momStep); }
  };
  const onWheel = e => { if (e.shiftKey && scrollW > trackW) { e.preventDefault(); track.scrollLeft += e.deltaY; } };
  const onClickCap = e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } };
  const ro = ('ResizeObserver' in window) ? new ResizeObserver(() => { measure(); onScroll(); }) : null;
  ro?.observe(track);
  track.addEventListener('scroll', onScroll, { passive: true });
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
    if (scrollRaf) cancelAnimationFrame(scrollRaf);
    ro?.disconnect();
    track.removeEventListener('scroll', onScroll);
    track.removeEventListener('mousedown', onDown);
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onUp);
    track.removeEventListener('wheel', onWheel);
    track.removeEventListener('click', onClickCap, true);
  };
}

// ---------- Survey Bar Wave Magnification ----------
export function bindSurveyWave(root = document) {
  if (REDUCED() || COARSE()) return;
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

// ---------- Sidebar Lantern Elastic Sway (GPU WAAPI Multi-Keyframe Spring) ----------
export function bindSidebarLanternSway() {
  const wrap = document.getElementById('sidebarLanternWrap');
  const grp = document.getElementById('sidebarLanternGroup');
  if (!wrap || !grp || COARSE() || REDUCED()) return;
  wrap.addEventListener('mouseenter', () => {
    try {
      grp.animate([
        { transform: 'rotate(8deg)' },
        { transform: 'rotate(-4.2deg)', offset: 0.24 },
        { transform: 'rotate(2.2deg)', offset: 0.46 },
        { transform: 'rotate(-1.05deg)', offset: 0.66 },
        { transform: 'rotate(0.42deg)', offset: 0.84 },
        { transform: 'rotate(0deg)' },
      ], { duration: 1350, easing: 'ease-in-out' });
    } catch {}
    sidebarRope?.impulse(0.95);
  });
}
