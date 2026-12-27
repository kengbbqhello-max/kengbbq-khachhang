// Kẻng BBQ · Tet Cinema Engine (Lazy-loaded Tier 3: 3D Environment, 3D Rigged Lion, Verlet Physics, SVG Morphing & Context Bursts)
// Zero external dependencies, 60fps compositor-friendly, auto-pauses when hidden/offscreen/reduced-motion.

const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE = () => window.matchMedia('(pointer: coarse)').matches;

// ============================================================================
// 1. VERLET MULTI-NODE ROPE PHYSICS (Hanging Lantern Cord + Silk Tassel)
// ============================================================================
export function createVerletRope({ cordPath, tasselPath, lanternGroup, observeEl = null, anchorX = 62, anchorY = 0, cordLen = 34, bodyH = 60, tLen = 10, segs = 5, gravity = 0.42, damping = 0.965 } = {}) {
  if (!cordPath || REDUCED()) return { applyWind() {}, impulse() {}, setPaused() {}, destroy() {} };
  const segLen = cordLen / segs;
  const pts = Array.from({ length: segs + 1 }, (_, i) => ({
    x: anchorX, y: anchorY + i * segLen,
    ox: anchorX, oy: anchorY + i * segLen,
    pinned: i === 0,
  }));
  const tSegs = 3;
  const tPts = Array.from({ length: tSegs + 1 }, (_, i) => ({
    x: anchorX, y: anchorY + cordLen + bodyH + i * tLen,
    ox: anchorX, oy: anchorY + cordLen + bodyH + i * tLen,
    pinned: i === 0,
  }));
  const FIXED_DT = 16.667;
  let raf = 0, dead = false, paused = false, inView = true, idleFrames = 0, windX = 0, phase = Math.random() * 6.28, prevT = 0, acc = 0;

  const stepChain = (chain, sLen, grav, damp, wind) => {
    for (let i = 1; i < chain.length; i++) {
      const p = chain[i];
      const vx = (p.x - p.ox) * damp;
      const vy = (p.y - p.oy) * damp;
      p.ox = p.x; p.oy = p.y;
      p.x += vx + wind * (i / chain.length);
      p.y += vy + grav;
    }
    for (let iter = 0; iter < 4; iter++) {
      for (let i = 0; i < chain.length - 1; i++) {
        const a = chain[i], b = chain[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const diff = (d - sLen) / d;
        if (a.pinned) {
          b.x -= dx * diff; b.y -= dy * diff;
        } else {
          a.x += dx * diff * 0.5; a.y += dy * diff * 0.5;
          b.x -= dx * diff * 0.5; b.y -= dy * diff * 0.5;
        }
      }
    }
  };

  const interpX = (p, a) => p.pinned ? p.x : p.ox + (p.x - p.ox) * a;
  const interpY = (p, a) => p.pinned ? p.y : p.oy + (p.y - p.oy) * a;
  const toPath = (chain, a) => {
    let d = `M ${interpX(chain[0], a).toFixed(1)} ${interpY(chain[0], a).toFixed(1)}`;
    for (let i = 1; i < chain.length - 1; i++) {
      const x1 = interpX(chain[i], a), y1 = interpY(chain[i], a);
      const x2 = interpX(chain[i + 1], a), y2 = interpY(chain[i + 1], a);
      d += ` Q ${x1.toFixed(1)} ${y1.toFixed(1)} ${((x1 + x2) * 0.5).toFixed(1)} ${((y1 + y2) * 0.5).toFixed(1)}`;
    }
    const last = chain[chain.length - 1];
    return d + ` L ${interpX(last, a).toFixed(1)} ${interpY(last, a).toFixed(1)}`;
  };

  const stepPhysics = () => {
    phase += 0.024;
    const ambient = Math.sin(phase) * 0.045;
    windX *= 0.88;
    const totalWind = windX + ambient;
    stepChain(pts, segLen, gravity, damping, totalWind);
    const tip = pts[pts.length - 1], prev = pts[pts.length - 2];
    const ang = Math.atan2(tip.x - prev.x, tip.y - prev.y) * (180 / Math.PI);
    if (tasselPath) {
      const rad = (-ang * 0.85) * Math.PI / 180;
      tPts[0].ox = tPts[0].x; tPts[0].oy = tPts[0].y;
      tPts[0].x = tip.x - Math.sin(rad) * bodyH;
      tPts[0].y = tip.y + Math.cos(rad) * bodyH;
      stepChain(tPts, tLen, gravity * 0.72, 0.95, totalWind * 1.35);
    }
    const energy = Math.abs(tip.x - tip.ox) + Math.abs(windX);
    if (energy < 0.008) idleFrames++; else idleFrames = 0;
  };

  const tick = (now = performance.now()) => {
    if (dead || paused || !inView || document.hidden || !cordPath.isConnected) { raf = 0; prevT = 0; acc = 0; return; }
    // Fixed 60Hz Verlet accumulator + smooth sub-frame interpolation => identical serene sway at 60/120/240Hz
    const dt = prevT ? Math.min(50, Math.max(0, now - prevT)) : FIXED_DT;
    prevT = now;
    acc += dt;
    while (acc >= FIXED_DT) {
      stepPhysics();
      acc -= FIXED_DT;
    }
    const alpha = Math.max(0, Math.min(1, acc / FIXED_DT));
    const tip = pts[pts.length - 1], prev = pts[pts.length - 2];
    const tx = interpX(tip, alpha), ty = interpY(tip, alpha);
    const px = interpX(prev, alpha), py = interpY(prev, alpha);
    const ang = Math.atan2(tx - px, ty - py) * (180 / Math.PI);

    cordPath.setAttribute('d', toPath(pts, alpha));
    if (lanternGroup) {
      const dx = tx - anchorX, dy = ty - (anchorY + cordLen);
      lanternGroup.setAttribute('transform', `translate(${dx.toFixed(2)}, ${dy.toFixed(2)}) rotate(${(-ang * 0.85).toFixed(2)}, ${anchorX}, ${anchorY + cordLen})`);
    }
    if (tasselPath) tasselPath.setAttribute('d', toPath(tPts, alpha));

    if (idleFrames < 180) raf = requestAnimationFrame(tick);
    else { raf = 0; prevT = 0; acc = 0; }
  };

  const wake = () => {
    if (dead || paused || !inView || document.hidden) return;
    idleFrames = 0;
    if (!raf) { prevT = 0; raf = requestAnimationFrame(tick); }
  };
  const targetObs = observeEl || cordPath.closest?.('svg');
  const io = (targetObs && 'IntersectionObserver' in window) ? new IntersectionObserver(en => {
    inView = en[0].isIntersecting;
    if (inView) wake();
  }, { threshold: 0 }) : null;
  if (io && targetObs) io.observe(targetObs);
  const onVis = () => { if (!document.hidden && inView) wake(); };
  document.addEventListener('visibilitychange', onVis);
  wake();

  return {
    setPaused(p) {
      paused = !!p;
      if (paused) { if (raf) { cancelAnimationFrame(raf); raf = 0; prevT = 0; acc = 0; } }
      else wake();
    },
    applyWind(fx) { windX = Math.max(-1.6, Math.min(1.6, windX + fx * 0.028)); wake(); },
    impulse(fx = 1.2) {
      pts[pts.length - 1].ox -= fx * 5.2;
      if (tasselPath) tPts[tPts.length - 1].ox -= fx * 7.5;
      wake();
    },
    destroy() {
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    },
  };
}

// ============================================================================
// 2. CUBIC-BEZIER SVG PATH MORPHING ENGINE (Hoa Mai <-> Ngọn Lửa <-> Mây)
// ============================================================================
function buildNormalizedShapes() {
  // All shapes: 12 cubic segments around (50,50) => 12 anchors + 24 controls = 72 floats
  const samplePolar = (fn, n = 12) => {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const r = fn(a, i);
      pts.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r]);
    }
    const segs = [];
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1x = p1[0] + (p2[0] - p0[0]) / 6;
      const c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6;
      const c2y = p2[1] - (p3[1] - p1[1]) / 6;
      segs.push(p1[0], p1[1], c1x, c1y, c2x, c2y, p2[0], p2[1]);
    }
    return segs;
  };
  // Hoa Mai 5 cánh (5-lobe blossom)
  const mai = samplePolar(a => 24 + 13 * Math.cos(5 * (a + Math.PI / 2)) + 2.5 * Math.cos(10 * a));
  // Ngọn Lửa Than Nướng (sculpted flame crest pointing up)
  const flame = samplePolar(a => {
    const up = Math.max(0, -Math.sin(a));
    const side = Math.abs(Math.cos(a));
    return 19 + up * 23 + Math.sin(a * 3) * 5.5 + (1 - side) * 3.5;
  });
  // Mây Cát Tường (auspicious scalloped Tet cloud)
  const cloud = samplePolar(a => {
    const wide = 1 + 0.24 * Math.cos(2 * a);
    return (24 + 8.5 * Math.cos(6 * a) + 3 * Math.sin(3 * a)) * wide;
  });
  return { mai, flame, cloud };
}
const MORPH_SHAPES = buildNormalizedShapes();
const SHAPE_ORDER = ['mai', 'flame', 'cloud'];

function segsToPath(arr) {
  let d = `M ${arr[0].toFixed(2)} ${arr[1].toFixed(2)}`;
  for (let i = 0; i < arr.length; i += 8) {
    d += ` C ${arr[i + 2].toFixed(2)} ${arr[i + 3].toFixed(2)}, ${arr[i + 4].toFixed(2)} ${arr[i + 5].toFixed(2)}, ${arr[i + 6].toFixed(2)} ${arr[i + 7].toFixed(2)}`;
  }
  return d + ' Z';
}

export function createSvgMorpher(pathEl, labelEl = null) {
  if (!pathEl) return { morphTo() {}, scrubProgress() {}, cycle() {}, destroy() {} };
  const LABELS = { mai: 'Hoa Mai', flame: 'Lửa Kẻng', cloud: 'Vân Cát' };
  let cur = MORPH_SHAPES.mai.slice();
  let curIdx = 0, raf = 0, dead = false, manualLockUntil = 0, lastScrub = -1;
  pathEl.setAttribute('d', segsToPath(cur));
  if (labelEl) labelEl.textContent = LABELS.mai;

  const morphTo = (name, duration = 640) => {
    if (dead || !MORPH_SHAPES[name]) return;
    lastScrub = -1;
    curIdx = SHAPE_ORDER.indexOf(name);
    if (labelEl) labelEl.textContent = LABELS[name] || '';
    const target = MORPH_SHAPES[name];
    if (REDUCED()) { cur = target.slice(); pathEl.setAttribute('d', segsToPath(cur)); return; }
    if (raf) cancelAnimationFrame(raf);
    const start = cur.slice();
    const t0 = performance.now();
    const step = now => {
      if (dead) return;
      const u = Math.min(1, (now - t0) / duration);
      // Elastic smooth ease-in-out
      const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      for (let i = 0; i < cur.length; i++) cur[i] = start[i] + (target[i] - start[i]) * e;
      pathEl.setAttribute('d', segsToPath(cur));
      if (u < 1) raf = requestAnimationFrame(step); else raf = 0;
    };
    raf = requestAnimationFrame(step);
  };

  const scrubProgress = t => {
    if (dead || REDUCED() || performance.now() < manualLockUntil) return;
    const clamped = Math.max(0, Math.min(1, t));
    if (Math.abs(clamped - lastScrub) < 0.008) return;
    lastScrub = clamped;
    const scaled = clamped * (SHAPE_ORDER.length - 1);
    const idx = Math.min(SHAPE_ORDER.length - 2, Math.floor(scaled));
    const local = scaled - idx;
    const a = MORPH_SHAPES[SHAPE_ORDER[idx]];
    const b = MORPH_SHAPES[SHAPE_ORDER[idx + 1]];
    for (let i = 0; i < cur.length; i++) cur[i] = a[i] + (b[i] - a[i]) * local;
    pathEl.setAttribute('d', segsToPath(cur));
    const nearest = SHAPE_ORDER[Math.round(scaled)];
    if (labelEl && nearest) labelEl.textContent = LABELS[nearest];
  };

  const cycle = () => {
    manualLockUntil = performance.now() + 2600;
    const next = SHAPE_ORDER[(curIdx + 1) % SHAPE_ORDER.length];
    morphTo(next, 560);
    return next;
  };

  return {
    morphTo, scrubProgress, cycle,
    destroy() { dead = true; if (raf) cancelAnimationFrame(raf); },
  };
}

// ============================================================================
// 3. INTERACTIVE 3D ENVIRONMENT + CINEMATIC CAMERA + PARTICLE PHYSICS CANVAS
// ============================================================================
let envSpriteCache = null;
function getEnvSprites() {
  if (envSpriteCache) return envSpriteCache;
  const makeLanternSprite = hue => {
    const s = 192, c = document.createElement('canvas');
    c.width = s; c.height = s;
    const g = c.getContext('2d'), cx = s / 2, cy = s / 2, r = 32;
    const halo = g.createRadialGradient(cx, cy, 4, cx, cy, 84);
    halo.addColorStop(0, 'rgba(255, 240, 184, 0.55)');
    halo.addColorStop(0.45, hue === 'crimson' ? 'rgba(198, 36, 46, 0.28)' : 'rgba(245, 166, 35, 0.28)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, 84, 0, Math.PI * 2); g.fill();
    g.translate(cx, cy);
    const bg = g.createLinearGradient(0, -r, 0, r);
    if (hue === 'crimson') { bg.addColorStop(0, '#9E1620'); bg.addColorStop(0.55, '#D4353E'); bg.addColorStop(1, '#FFE69C'); }
    else { bg.addColorStop(0, '#C88920'); bg.addColorStop(0.55, '#F5B841'); bg.addColorStop(1, '#FFF6CE'); }
    g.fillStyle = bg; g.strokeStyle = 'rgba(252,233,184,0.75)'; g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(-r * 0.55, -r * 0.72); g.quadraticCurveTo(0, -r * 0.96, r * 0.55, -r * 0.72);
    g.lineTo(r * 0.42, r * 0.58); g.lineTo(-r * 0.42, r * 0.58); g.closePath();
    g.fill(); g.stroke();
    g.fillStyle = '#FFFDF0'; g.beginPath(); g.arc(0, r * 0.42, r * 0.2, 0, Math.PI * 2); g.fill();
    return c;
  };
  const makePetalSprite = kind => {
    const s = 48, c = document.createElement('canvas');
    c.width = s; c.height = s;
    const g = c.getContext('2d'), r = 18;
    g.translate(s / 2, s / 2);
    g.fillStyle = kind === 'mai' ? '#F8CF5C' : '#F9A6BC';
    g.beginPath();
    g.moveTo(0, -r);
    g.bezierCurveTo(r * 0.72, -r * 0.58, r * 0.68, r * 0.48, 0, r);
    g.bezierCurveTo(-r * 0.68, r * 0.48, -r * 0.72, -r * 0.58, 0, -r);
    g.fill();
    g.fillStyle = kind === 'mai' ? 'rgba(255,246,204,0.58)' : 'rgba(255,232,240,0.6)';
    g.beginPath();
    g.ellipse(0, -r * 0.12, r * 0.28, r * 0.45, 0, 0, Math.PI * 2);
    g.fill();
    return c;
  };
  const makeEmberSprite = color => {
    const s = 24, c = document.createElement('canvas');
    c.width = s; c.height = s;
    const g = c.getContext('2d'), gr = g.createRadialGradient(12, 12, 1, 12, 12, 11);
    gr.addColorStop(0, '#FFFFFF');
    gr.addColorStop(0.38, color);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
    return c;
  };
  const sprHearth = document.createElement('canvas'); sprHearth.width = 256; sprHearth.height = 128;
  const hg = sprHearth.getContext('2d');
  const hgr = hg.createRadialGradient(128, 128, 6, 128, 128, 126);
  hgr.addColorStop(0, 'rgba(218, 68, 36, 0.18)');
  hgr.addColorStop(0.5, 'rgba(232, 190, 103, 0.08)');
  hgr.addColorStop(1, 'rgba(0,0,0,0)');
  hg.fillStyle = hgr; hg.fillRect(0, 0, 256, 128);
  envSpriteCache = {
    sprLantern: { crimson: makeLanternSprite('crimson'), gold: makeLanternSprite('gold') },
    sprPetal: { mai: makePetalSprite('mai'), dao: makePetalSprite('dao') },
    sprEmber: { '#FCE9B8': makeEmberSprite('#FCE9B8'), '#FF8642': makeEmberSprite('#FF8642') },
    sprHearth,
  };
  return envSpriteCache;
}

export function mount3DEnvironment(container, { level = 'cinema', interactive = true, mode = 'hero', onLanternLaunch = null } = {}) {
  if (!container || REDUCED() || level === 'minimal') return { setPaused() {}, setWind() {}, setScroll() {}, setLevel() {}, burst() {}, destroy() {} };

  let cv = container.querySelector('canvas.tet-env-3d');
  if (!cv) {
    cv = document.createElement('canvas');
    cv.className = 'tet-env-3d';
    cv.setAttribute('aria-hidden', 'true');
    container.prepend(cv);
  }
  const ctx = cv.getContext('2d');
  if (!ctx) return { setPaused() {}, setWind() {}, setScroll() {}, setLevel() {}, burst() {}, destroy() {} };

  let w = 0, h = 0, dpr = 1, raf = 0, prevT = 0, dead = false, inView = true, curLevel = level;
  let camYaw = 0, camPitch = 0, tYaw = 0, tPitch = 0, camZ = 0, tCamZ = 0;
  let windVx = 0, windVy = 0;

  // Reuse module-cached 2x Retina sprites across mounts (0 re-allocation on route switches!)
  const { sprLantern, sprPetal, sprEmber, sprHearth } = getEnvSprites();

  const lanterns = [], embers = [], petals = [], rings = [];
  let rsRaf = 0;
  const resize = () => {
    const r = container.getBoundingClientRect();
    const nw = Math.max(120, Math.min(window.innerWidth, Math.floor(r.width)));
    const nh = Math.max(120, Math.min(window.innerHeight, Math.floor(r.height)));
    if (Math.abs(nw - w) <= 2 && Math.abs(nh - h) <= 2) return;
    w = nw; h = nh;
    const isTouch = window.matchMedia?.('(pointer: coarse)')?.matches || ('ontouchstart' in window && Math.min(window.innerWidth, window.innerHeight) <= 1024);
    const maxDpr = isTouch ? (nw * nh > 500000 ? 1 : 1.35) : 2;
    dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
    cv.width = Math.floor(w * dpr);
    cv.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const scheduleResize = () => {
    if (dead || rsRaf) return;
    rsRaf = requestAnimationFrame(() => { rsRaf = 0; if (!dead) resize(); });
  };
  resize();

  const seed = () => {
    lanterns.length = 0; embers.length = 0; petals.length = 0;
    const isBal = curLevel === 'balanced';
    const lCount = mode === 'login' ? (isBal ? 5 : 10) : (isBal ? 4 : 8);
    const eCount = mode === 'login' ? (isBal ? 12 : 24) : (isBal ? 10 : 20);
    const pCount = isBal ? 10 : 20;

    for (let i = 0; i < lCount; i++) {
      lanterns.push({
        x: (Math.random() - 0.5) * w * 1.15,
        y: (Math.random() - 0.5) * h * 1.15,
        z: 70 + Math.random() * 290,
        vy: -0.14 - Math.random() * 0.22,
        swayPhase: Math.random() * 6.28,
        size: 16 + Math.random() * 14,
        hue: Math.random() > 0.35 ? 'crimson' : 'gold',
        boost: 0,
      });
    }
    for (let i = 0; i < eCount; i++) {
      embers.push({
        x: (Math.random() - 0.5) * w * 1.1,
        y: (Math.random() - 0.5) * h * 1.1,
        z: 30 + Math.random() * 240,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -0.35 - Math.random() * 0.65,
        size: 1.6 + Math.random() * 2.4,
        life: Math.random(),
        color: Math.random() > 0.35 ? '#FCE9B8' : '#FF8642',
      });
    }
    for (let i = 0; i < pCount; i++) {
      petals.push({
        x: (Math.random() - 0.5) * w * 1.15,
        y: (Math.random() - 0.5) * h * 1.15,
        z: 40 + Math.random() * 260,
        vx: (Math.random() - 0.5) * 0.44,
        vy: 0.28 + Math.random() * 0.44,
        rx: Math.random() * 6.28, ry: Math.random() * 6.28,
        vrx: 0.02 + Math.random() * 0.028, vry: 0.018 + Math.random() * 0.022,
        size: 5.8 + Math.random() * 5.2,
        kind: i % 2 === 0 ? 'mai' : 'dao',
      });
    }
  };
  seed();

  const project = (x, y, z) => {
    const fov = 440;
    // Cinematic camera yaw/pitch orbit
    const cosY = Math.cos(camYaw), sinY = Math.sin(camYaw);
    const rx = x * cosY - (z - 180) * sinY;
    const rz = x * sinY + (z - 180) * cosY + 180 + camZ;
    const cosP = Math.cos(camPitch), sinP = Math.sin(camPitch);
    const ry = y * cosP - (rz - 180) * sinP;
    const fz = Math.max(40, y * sinP + (rz - 180) * cosP + 180);
    const scale = fov / (fov + fz);
    return { sx: w * 0.5 + rx * scale, sy: h * 0.5 + ry * scale, scale, fz };
  };

  const screenLanterns = [];
  let paused = false;
  const tick = (now = performance.now()) => {
    if (dead || paused || !inView || document.hidden) { raf = 0; prevT = 0; return; }
    // Full native 120fps / 60fps smooth rAF (delta-normalized for consistent serene motion!)
    const step = prevT ? Math.min(2.4, (now - prevT) / 16.667) : 1;
    prevT = now;
    const k = Math.min(1, 0.08 * step);
    camYaw += (tYaw - camYaw) * k;
    camPitch += (tPitch - camPitch) * k;
    camZ += (tCamZ - camZ) * k;
    const damp = Math.pow(0.92, step);
    windVx *= damp; windVy *= damp;

    ctx.clearRect(0, 0, w, h);

    // Subtle breathing charcoal hearth glow (pre-baked sprite — 0 per-frame gradient allocations!)
    const breath = 0.65 + 0.35 * Math.sin(now * 0.0014);
    ctx.globalAlpha = breath;
    const hw = Math.max(w * 0.9, 460);
    ctx.drawImage(sprHearth, w * 0.55 - hw * 0.5, h - hw * 0.45, hw, hw * 0.5);
    ctx.globalAlpha = 1;

    // 1. Update & depth-sort 3D Sky Lanterns (2x Retina pre-baked sprites!)
    screenLanterns.length = 0;
    for (const l of lanterns) {
      l.swayPhase += 0.018 * step;
      l.y += (l.vy - l.boost) * step;
      l.x += (Math.sin(l.swayPhase) * 0.24 + windVx * (180 / (l.z + 80))) * step;
      l.boost *= Math.pow(0.94, step);
      if (l.y < -h * 0.72) { l.y = h * 0.68; l.x = (Math.random() - 0.5) * w * 1.1; l.boost = 0; }
      if (l.x < -w * 0.7) l.x = w * 0.68;
      if (l.x > w * 0.7) l.x = -w * 0.68;
      const p = project(l.x, l.y, l.z);
      screenLanterns.push({ l, p });
    }
    screenLanterns.sort((a, b) => b.p.fz - a.p.fz);

    for (const { l, p } of screenLanterns) {
      const r = l.size * p.scale;
      const depthAlpha = Math.max(0.24, Math.min(0.92, 1.15 - p.fz / 420));
      const drawSize = r * (5.6 + l.boost * 0.6);
      ctx.save();
      ctx.globalAlpha = depthAlpha;
      ctx.translate(p.sx, p.sy);
      ctx.rotate(Math.sin(l.swayPhase) * 0.08 + windVx * 0.04);
      ctx.drawImage(sprLantern[l.hue], -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
      ctx.restore();
    }

    // 2. Rising BBQ Embers (pre-baked soft glow sprites — zero path tessellation!)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const e of embers) {
      e.life += 0.015 * step;
      e.x += (e.vx + Math.sin(e.life * 3.2) * 0.22 + windVx * 0.85) * step;
      e.y += (e.vy + windVy * 0.25) * step;
      if (e.y < -h * 0.62) { e.y = h * 0.58; e.x = (Math.random() - 0.5) * w * 1.1; }
      const p = project(e.x, e.y, e.z);
      ctx.globalAlpha = Math.max(0.14, (0.5 + 0.48 * Math.sin(e.life * 6)) * p.scale);
      const sz = Math.max(4, e.size * p.scale * 3.2);
      ctx.drawImage(sprEmber[e.color] || sprEmber['#FCE9B8'], p.sx - sz * 0.5, p.sy - sz * 0.5, sz, sz);
    }

    // 3. Click launch rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.r += (rg.maxR - rg.r) * Math.min(1, 0.16 * step);
      rg.life -= 0.04 * step;
      if (rg.life <= 0) { rings.splice(i, 1); continue; }
      ctx.globalAlpha = rg.life * 0.85;
      ctx.strokeStyle = '#FCE9B8';
      ctx.lineWidth = 2 * rg.life;
      ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();

    // 4. 3D Euler-Tumbling Petals (pre-baked Retina sprites — zero Bezier path tessellation!)
    for (const pt of petals) {
      pt.rx += pt.vrx * step; pt.ry += pt.vry * step;
      pt.x += (pt.vx + Math.sin(pt.rx) * 0.35 + windVx * 1.25) * step;
      pt.y += pt.vy * step;
      if (pt.y > h * 0.66) { pt.y = -h * 0.62; pt.x = (Math.random() - 0.5) * w * 1.15; }
      const p = project(pt.x, pt.y, pt.z);
      const sz = pt.size * p.scale * 2.55;
      ctx.save();
      ctx.translate(p.sx, p.sy);
      ctx.rotate(pt.ry);
      ctx.scale(Math.max(0.24, Math.abs(Math.cos(pt.rx))), 1);
      ctx.globalAlpha = Math.max(0.28, Math.min(0.88, p.scale * 0.96));
      ctx.drawImage(sprPetal[pt.kind], -sz * 0.5, -sz * 0.5, sz, sz);
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    raf = requestAnimationFrame(tick);
  };

  const wake = () => { if (!dead && !paused && inView && !document.hidden && !raf && curLevel !== 'minimal') raf = requestAnimationFrame(tick); };

  const onClick = e => {
    if (!interactive || e.target.closest?.('button, a, input, select')) return;
    const r = container.getBoundingClientRect();
    const cx = e.clientX - r.left, cy = e.clientY - r.top;
    // Hit test nearest 3D sky lantern
    let hit = null, best = 46;
    for (const item of screenLanterns) {
      const d = Math.hypot(item.p.sx - cx, item.p.sy - cy);
      if (d < best) { best = d; hit = item; }
    }
    if (hit) {
      hit.l.boost = 3.2;
      rings.push({ x: hit.p.sx, y: hit.p.sy, r: 8, maxR: 54, life: 1 });
      onLanternLaunch?.(e.clientX, e.clientY);
    }
  };

  if (interactive) container.addEventListener('click', onClick);
  const ro = ('ResizeObserver' in window) ? new ResizeObserver(scheduleResize) : null;
  ro?.observe(container);
  const io = ('IntersectionObserver' in window) ? new IntersectionObserver(en => {
    inView = en[0].isIntersecting;
    if (inView) wake();
  }, { threshold: 0 }) : null;
  io?.observe(container);
  const onVis = () => wake();
  document.addEventListener('visibilitychange', onVis);
  wake();

  return {
    setPaused(p) {
      paused = !!p;
      if (paused) {
        if (raf) { cancelAnimationFrame(raf); raf = 0; prevT = 0; }
      } else {
        wake();
      }
    },
    setWind(vx, vy = 0) {
      windVx = Math.max(-2.5, Math.min(2.5, windVx + vx * 0.04));
      windVy = Math.max(-1.5, Math.min(1.5, windVy + vy * 0.03));
    },
    setScroll(progress, vel = 0) {
      tCamZ = progress * 55;
      tPitch = Math.max(-0.24, Math.min(0.24, -progress * 0.14 + Math.max(-0.08, Math.min(0.08, vel * 0.002))));
    },
    setLevel(next) {
      curLevel = next;
      if (next === 'minimal') {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        ctx.clearRect(0, 0, w, h);
        cv.style.display = 'none';
      } else {
        cv.style.display = '';
        seed();
        wake();
      }
    },
    burst(screenX, screenY) {
      const r = container.getBoundingClientRect();
      rings.push({ x: screenX - r.left, y: screenY - r.top, r: 10, maxR: 84, life: 1 });
      lanterns.forEach(l => { l.boost = Math.max(l.boost, 1.4); });
    },
    destroy() {
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      if (rsRaf) cancelAnimationFrame(rsRaf);
      ro?.disconnect(); io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      container.removeEventListener('click', onClick);
      cv.remove();
    },
  };
}

// ============================================================================
// 4. 3D RIGGED CHARACTER ANIMATION (Đầu Lân Sư Rồng Sơn Mài & Vàng 24K 3D)
// ============================================================================
let lionUidSeq = 0;
export function mount3DLionMascot(container, { compact = false, onCelebrate = null } = {}) {
  if (!container) return { celebrate() {}, destroy() {} };
  const sz = compact ? 82 : 124;
  const u = `ln${++lionUidSeq}`;
  container.innerHTML = `<button type="button" class="lion-3d-btn" data-cursor-hint="MÚA" aria-label="Lân Đầu Xuân — bấm để múa chào" style="width:${sz}px;height:${sz}px">
    <div class="lion-3d-rig">
      <!-- Plane 1: Ambient Aura, Layered Cloud-Fluff Mane & Royal Brocade Collar -->
      <div class="lion-plane lion-mane" aria-hidden="true">
        <svg viewBox="0 0 140 140" fill="none">
          <defs>
            <radialGradient id="${u}Halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#FFE699" stop-opacity="0.42"/>
              <stop offset="56%" stop-color="#DF282D" stop-opacity="0.16"/>
              <stop offset="100%" stop-color="#C6242E" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="${u}Fur" cx="34%" cy="28%" r="74%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="48%" stop-color="#FFF2D2"/>
              <stop offset="86%" stop-color="#E8C688"/>
              <stop offset="100%" stop-color="#BA8E4A"/>
            </radialGradient>
            <linearGradient id="${u}Gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FFFCE6"/>
              <stop offset="45%" stop-color="#F6C858"/>
              <stop offset="100%" stop-color="#9A5E0D"/>
            </linearGradient>
            <linearGradient id="${u}Cape" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#C9222C"/>
              <stop offset="65%" stop-color="#870D16"/>
              <stop offset="100%" stop-color="#4A040A"/>
            </linearGradient>
          </defs>
          <circle cx="70" cy="70" r="66" fill="url(#${u}Halo)"/>
          <!-- Royal Crimson & Gold Embroidered Lion Cape Collar -->
          <path d="M36 96 Q70 112 104 96 L112 118 Q92 132 70 130 Q48 132 28 118 Z" fill="url(#${u}Cape)" stroke="url(#${u}Gold)" stroke-width="1.6"/>
          <path d="M36 113 Q53 123 70 120 Q87 123 104 113" stroke="#FDE078" stroke-opacity="0.72" stroke-width="1.2" stroke-dasharray="3 2.5"/>
          <circle cx="42" cy="118" r="2.6" fill="url(#${u}Gold)"/><circle cx="98" cy="118" r="2.6" fill="url(#${u}Gold)"/>
          <!-- Lush Fluffy Cloud-Mane Puffs Framing Head -->
          <g fill="url(#${u}Fur)" stroke="#DFB158" stroke-width="1.2">
            <circle cx="26" cy="54" r="11.5"/><circle cx="114" cy="54" r="11.5"/>
            <circle cx="22" cy="72" r="12.5"/><circle cx="118" cy="72" r="12.5"/>
            <circle cx="28" cy="90" r="11.5"/><circle cx="112" cy="90" r="11.5"/>
            <circle cx="42" cy="102" r="10"/><circle cx="98" cy="102" r="10"/>
            <circle cx="42" cy="34" r="9.5"/><circle cx="98" cy="34" r="9.5"/>
          </g>
        </svg>
      </div>

      <!-- Plane 2: Embroidered Curved Lion Ears with Fluffy Fur Cuffs -->
      <div class="lion-plane lion-ears" aria-hidden="true">
        <svg viewBox="0 0 140 140" fill="none">
          <defs>
            <radialGradient id="${u}Ear" cx="40%" cy="35%" r="70%"><stop offset="0%" stop-color="#F2464D"/><stop offset="65%" stop-color="#A8141E"/><stop offset="100%" stop-color="#5A060C"/></radialGradient>
            <radialGradient id="${u}EFur" cx="35%" cy="30%" r="72%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="65%" stop-color="#FBE8C2"/><stop offset="100%" stop-color="#D4A658"/></radialGradient>
          </defs>
          <!-- Left Ear -->
          <g class="lion-ear-l">
            <path d="M35 44 C14 38, 12 16, 30 16 C40 16, 46 28, 46 38 Z" fill="url(#${u}Ear)" stroke="#FFF3BE" stroke-width="1.6"/>
            <path d="M32 36 C22 33, 21 22, 30 22 C35 22, 38 29, 39 34 Z" fill="#F6C858" opacity="0.88"/>
            <ellipse cx="36" cy="40" rx="7.5" ry="5" transform="rotate(-28 36 40)" fill="url(#${u}EFur)" stroke="#DFB158" stroke-width="0.9"/>
          </g>
          <!-- Right Ear -->
          <g class="lion-ear-r">
            <path d="M105 44 C126 38, 128 16, 110 16 C100 16, 94 28, 94 38 Z" fill="url(#${u}Ear)" stroke="#FFF3BE" stroke-width="1.6"/>
            <path d="M108 36 C118 33, 119 22, 110 22 C105 22, 102 29, 101 34 Z" fill="#F6C858" opacity="0.88"/>
            <ellipse cx="104" cy="40" rx="7.5" ry="5" transform="rotate(28 104 40)" fill="url(#${u}EFur)" stroke="#DFB158" stroke-width="0.9"/>
          </g>
        </svg>
      </div>

      <!-- Plane 3: Sculpted Crimson-Lacquer Head Dome, Sacred Horn, Forehead Mirror & Cloud Filigree -->
      <div class="lion-plane lion-head-shell" aria-hidden="true">
        <svg viewBox="0 0 140 140" fill="none">
          <defs>
            <radialGradient id="${u}Head" cx="44%" cy="30%" r="72%">
              <stop offset="0%" stop-color="#FA5052"/>
              <stop offset="44%" stop-color="#C41A25"/>
              <stop offset="82%" stop-color="#7D0B14"/>
              <stop offset="100%" stop-color="#48040A"/>
            </radialGradient>
            <radialGradient id="${u}Horn" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stop-color="#FFFCE6"/><stop offset="48%" stop-color="#F6C858"/><stop offset="100%" stop-color="#9A5C0C"/>
            </radialGradient>
            <radialGradient id="${u}Mir" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#FFFFFF"/><stop offset="45%" stop-color="#E2F7FF"/><stop offset="85%" stop-color="#89C9DF"/><stop offset="100%" stop-color="#457D96"/>
            </radialGradient>
            <radialGradient id="${u}Brow" cx="36%" cy="28%" r="74%">
              <stop offset="0%" stop-color="#FFFFFF"/><stop offset="56%" stop-color="#FFF0CC"/><stop offset="100%" stop-color="#D4A454"/>
            </radialGradient>
          </defs>
          <!-- Sacred Spiral Lion Horn + Red Velvet Pom-Pom -->
          <path d="M61 32 Q63 14 70 7 Q77 14 79 32 Z" fill="url(#${u}Horn)" stroke="#FFFCE6" stroke-width="1.2"/>
          <path d="M64 26 Q70 23 76 26 M65.5 20 Q70 17.5 74.5 20" stroke="#9A5C0C" stroke-width="1.1" stroke-linecap="round"/>
          <circle cx="70" cy="8.5" r="4.6" fill="#E62C34" stroke="#FFF4C4" stroke-width="1.1"/>
          <circle cx="68.5" cy="7.2" r="1.4" fill="#FFACA6" opacity="0.8"/>

          <!-- Main Sculpted 3D Crimson Lion Cranium -->
          <path d="M32 62 C32 32, 50 25, 70 25 C90 25, 108 32, 108 62 C110 86, 98 102, 70 105 C42 102, 30 86, 32 62 Z" fill="url(#${u}Head)" stroke="#FCE9B8" stroke-width="2"/>
          <!-- Top Forehead Specular Gloss -->
          <ellipse cx="70" cy="36" rx="22" ry="7" fill="#FFFFFF" opacity="0.14"/>

          <!-- Hand-Painted 24K Gold Traditional Cloud Scrolls on Forehead & Cheeks -->
          <path d="M40 48 C44 37, 56 35, 60 42 M100 48 C96 37, 84 35, 80 42" stroke="#FDE078" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M36 74 C36 82, 43 86, 48 83 C51 81, 49 77, 45 78 M104 74 C104 82, 97 86, 92 83 C89 81, 91 77, 95 78" stroke="#FDE078" stroke-opacity="0.85" stroke-width="1.5" stroke-linecap="round"/>
          <!-- Ornamental Emerald-Gold Temple Scales -->
          <path d="M36 58 Q40 53 44 58 M104 58 Q100 53 96 58" stroke="#6CE8BF" stroke-width="1.5" stroke-linecap="round"/>

          <!-- Ornate Forehead Mirror (Gương Bát Quái) -->
          <circle cx="70" cy="40" r="8.6" fill="url(#${u}Horn)" stroke="#FFFCE6" stroke-width="0.9"/>
          <circle cx="70" cy="40" r="5.6" fill="url(#${u}Mir)" stroke="#8A111A" stroke-width="0.9"/>
          <ellipse cx="68.3" cy="38.2" rx="2" ry="1.2" transform="rotate(-30 68.3 38.2)" fill="#FFFFFF" opacity="0.9"/>

          <!-- Plush Arching Cream Lion Eyebrows -->
          <path d="M37 54 Q49 43 62 52 Q53 55 43 57 Z" fill="url(#${u}Brow)" stroke="#D9A64C" stroke-width="0.9"/>
          <path d="M103 54 Q91 43 78 52 Q87 55 97 57 Z" fill="url(#${u}Brow)" stroke="#D9A64C" stroke-width="0.9"/>
        </svg>
      </div>

      <!-- Plane 4: Joyful Expressive Shining Lion Eyes (Blinking + Jade-Gold Rim) -->
      <div class="lion-plane lion-eyes" aria-hidden="true">
        <svg viewBox="0 0 140 140" fill="none">
          <g class="lion-eye-group">
            <!-- Emerald-Jade Festive Eyeliner Accent -->
            <ellipse cx="52" cy="65" rx="11.5" ry="9.8" fill="#187858" stroke="#FDE078" stroke-width="1.3"/>
            <ellipse cx="88" cy="65" rx="11.5" ry="9.8" fill="#187858" stroke="#FDE078" stroke-width="1.3"/>
            <!-- Bright Sclera -->
            <ellipse cx="52" cy="65.5" rx="9.2" ry="8" fill="#FFFDF6"/>
            <ellipse cx="88" cy="65.5" rx="9.2" ry="8" fill="#FFFDF6"/>
            <!-- Expressive Obsidian Pupils with Warm Amber Iris Ring -->
            <circle class="lion-pupil-l" cx="53" cy="65.5" r="5.3" fill="#1A0908" stroke="#B86B1A" stroke-width="1"/>
            <circle class="lion-pupil-r" cx="87" cy="65.5" r="5.3" fill="#1A0908" stroke="#B86B1A" stroke-width="1"/>
            <!-- Dual Starlight Glints -->
            <circle class="lion-glint-l" cx="55.2" cy="63" r="2.1" fill="#FFFFFF"/>
            <circle class="lion-glint-r" cx="89.2" cy="63" r="2.1" fill="#FFFFFF"/>
            <circle cx="50.6" cy="67.8" r="1" fill="#FFF4C4" opacity="0.85"/>
            <circle cx="84.6" cy="67.8" r="1" fill="#FFF4C4" opacity="0.85"/>
          </g>
        </svg>
      </div>

      <!-- Plane 5: Laughing Lower Jaw, Cute Tongue & Sculpted Silky Cream Lion Beard -->
      <div class="lion-plane lion-jaw" aria-hidden="true">
        <svg viewBox="0 0 140 140" fill="none">
          <defs>
            <radialGradient id="${u}Beard" cx="40%" cy="25%" r="76%">
              <stop offset="0%" stop-color="#FFFFFF"/><stop offset="56%" stop-color="#FFF0CD"/><stop offset="100%" stop-color="#CFA052"/>
            </radialGradient>
            <linearGradient id="${u}Mouth" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#2E0407"/><stop offset="100%" stop-color="#6B0A12"/>
            </linearGradient>
          </defs>
          <!-- Laughing Mouth Cavity & Gold Lip Frame -->
          <path d="M46 84 Q70 96 94 84 Q88 106 70 107 Q52 106 46 84 Z" fill="url(#${u}Mouth)" stroke="#FDE078" stroke-width="2"/>
          <!-- Joyful Pink Tongue -->
          <path d="M58 98 Q70 91 82 98 Q76 105 70 105 Q64 105 58 98 Z" fill="#FF6E66"/>
          <!-- Bright Neat Upper Teeth -->
          <path d="M52 86 Q70 94 88 86 L85 91 Q70 97 55 91 Z" fill="#FFFDF6"/>
          <!-- Plush Layered Silky White Lion Beard (3 Sculpted Fur Locks) -->
          <path d="M47 100 Q44 114 52 122 Q58 114 60 104 Z" fill="url(#${u}Beard)" stroke="#D9A852" stroke-width="1"/>
          <path d="M93 100 Q96 114 88 122 Q82 114 80 104 Z" fill="url(#${u}Beard)" stroke="#D9A852" stroke-width="1"/>
          <path d="M58 103 Q60 122 70 128 Q80 122 82 103 Q70 108 58 103 Z" fill="url(#${u}Beard)" stroke="#D9A852" stroke-width="1.1"/>
        </svg>
      </div>

      <!-- Plane 6: Sculpted 3D Golden Cloud Snout, Rosy Whisker Cheeks & Brass Bell -->
      <div class="lion-plane lion-snout" aria-hidden="true">
        <svg viewBox="0 0 140 140" fill="none">
          <defs>
            <radialGradient id="${u}Nose" cx="38%" cy="28%" r="72%">
              <stop offset="0%" stop-color="#FFFCE6"/><stop offset="42%" stop-color="#F7CC5A"/><stop offset="85%" stop-color="#C9841A"/><stop offset="100%" stop-color="#7D4806"/>
            </radialGradient>
            <radialGradient id="${u}Cheek" cx="38%" cy="32%" r="70%">
              <stop offset="0%" stop-color="#FFFFFF"/><stop offset="55%" stop-color="#FCE5BC"/><stop offset="100%" stop-color="#D49D4C"/>
            </radialGradient>
          </defs>
          <!-- Puffy Cream Whisker Cheeks Framing the Smile -->
          <ellipse cx="52" cy="83" rx="11.5" ry="7.8" fill="url(#${u}Cheek)" stroke="#E5B252" stroke-width="1"/>
          <ellipse cx="88" cy="83" rx="11.5" ry="7.8" fill="url(#${u}Cheek)" stroke="#E5B252" stroke-width="1"/>
          <!-- Delicate Curled Gold Whiskers -->
          <path d="M44 82 C36 80, 32 84, 34 88 M96 82 C104 80, 108 84, 106 88" stroke="#FDE078" stroke-width="1.3" stroke-linecap="round"/>
          <!-- Iconic 3D Sculpted Ruyi / Cloud Golden Lion Nose -->
          <path d="M56 76 C56 69, 63 66, 70 66 C77 66, 84 69, 84 76 C84 82, 77 85, 70 84 C63 85, 56 82, 56 76 Z" fill="url(#${u}Nose)" stroke="#FFFCE6" stroke-width="1.2"/>
          <ellipse cx="67" cy="70.5" rx="6" ry="2.2" fill="#FFFFFF" opacity="0.52"/>
          <ellipse cx="64.2" cy="77.2" rx="2.4" ry="1.8" transform="rotate(-18 64.2 77.2)" fill="#6B0A12"/>
          <ellipse cx="75.8" cy="77.2" rx="2.4" ry="1.8" transform="rotate(18 75.8 77.2)" fill="#6B0A12"/>
          <!-- Small Jade-Gold Auspicious Nose Jewel -->
          <circle cx="70" cy="74" r="2.2" fill="#2DC997" stroke="#FFFCE6" stroke-width="0.7"/>
        </svg>
      </div>
    </div>
  </button>`;

  const btn = container.querySelector('.lion-3d-btn');
  const rig = container.querySelector('.lion-3d-rig');
  const eyeGroup = container.querySelector('.lion-eye-group');
  const jaw = container.querySelector('.lion-jaw');
  const ears = container.querySelector('.lion-ears');

  let tRy = 0, tRx = 0, cRy = 0, cRx = 0, vRy = 0, vRx = 0;
  let danceT = 0, raf = 0, prevT = 0, blinkTimer = 0, dead = false, paused = false;

  const scheduleBlink = () => {
    if (dead || REDUCED()) return;
    blinkTimer = setTimeout(() => {
      if (dead || !eyeGroup) return;
      if (!paused && !document.hidden && !document.body.classList.contains('has-modal-focus') && !document.body.classList.contains('has-curtain-cover')) {
        eyeGroup.style.transformOrigin = '70px 65px';
        eyeGroup.style.transform = 'scaleY(0.1)';
        setTimeout(() => { if (eyeGroup) eyeGroup.style.transform = 'scaleY(1)'; }, 125);
      }
      scheduleBlink();
    }, 3000 + Math.random() * 2800);
  };
  scheduleBlink();

  const step = (now = performance.now()) => {
    if (dead || paused || document.hidden) { raf = 0; prevT = 0; return; }
    // Delta-normalized 2nd-order spring-damper physics (identical playful tempo at 60Hz & 120Hz)
    const dt = prevT ? Math.min(2.2, Math.max(0.1, (now - prevT) / 16.667)) : 1;
    prevT = now;
    const danceY = danceT > 0 ? Math.sin(danceT * 0.42) * 24 * (danceT / 44) : 0;
    const danceX = danceT > 0 ? Math.cos(danceT * 0.28) * 14 * (danceT / 44) : 0;
    const targetY = tRy + danceY;
    const targetX = tRx + danceX;
    const damp = Math.pow(0.78, dt);
    vRy = (vRy + (targetY - cRy) * 0.12 * dt) * damp;
    vRx = (vRx + (targetX - cRx) * 0.12 * dt) * damp;
    cRy += vRy * dt; cRx += vRx * dt;

    if (rig) {
      const bob = danceT > 0 ? -Math.abs(Math.sin(danceT * 0.38)) * 7 : Math.sin(now * 0.0024) * 2;
      rig.style.transform = `perspective(520px) translateY(${bob.toFixed(2)}px) rotateX(${cRx.toFixed(2)}deg) rotateY(${cRy.toFixed(2)}deg)`;
    }
    if (jaw) {
      const chomp = danceT > 0 ? Math.abs(Math.sin(danceT * 0.48)) * 6 : 0;
      jaw.style.transform = `translateZ(13px) translateY(${chomp.toFixed(2)}px)`;
    }
    if (ears) {
      const earLag = -vRy * 1.4;
      ears.style.transform = `translateZ(9px) rotate(${Math.max(-14, Math.min(14, earLag)).toFixed(2)}deg)`;
    }
    if (danceT > 0) danceT = Math.max(0, danceT - dt);

    const active = danceT > 0 || Math.abs(targetY - cRy) + Math.abs(targetX - cRx) + Math.abs(vRy) + Math.abs(vRx) > 0.08;
    if (active) raf = requestAnimationFrame(step);
    else { raf = 0; prevT = 0; }
  };
  const wake = () => { if (!dead && !paused && !REDUCED() && !raf) { prevT = 0; raf = requestAnimationFrame(step); } };

  const celebrate = () => {
    if (REDUCED()) return;
    danceT = 44;
    vRy += (Math.random() > 0.5 ? 1 : -1) * 5;
    wake();
  };

  btn?.addEventListener('click', e => {
    e.stopPropagation();
    celebrate();
    const r = btn.getBoundingClientRect();
    emitMaiBurst(r.left + r.width * 0.5, r.top + r.height * 0.5);
    onCelebrate?.(r.left + r.width * 0.5, r.top + r.height * 0.5);
  });
  wake();

  return {
    setPaused(p) {
      paused = !!p;
      if (paused) { if (raf) { cancelAnimationFrame(raf); raf = 0; prevT = 0; } }
      else wake();
    },
    celebrate,
    destroy() {
      dead = true;
      clearTimeout(blinkTimer);
      if (raf) cancelAnimationFrame(raf);
    },
  };
}

// ============================================================================
// 5. CONTEXTUAL BURST PARTICLES (Pre-Baked 2x Retina Sprites: 3D Hoa Mai + Embers)
// ============================================================================
let burstCv = null, burstCtx = null, burstRaf = 0, burstPrevT = 0, burstActive = false;
const burstItems = [];
const burstSpriteCache = new Map();

function getBurstSprite(kind, color) {
  const key = `${kind}:${color}`;
  const hit = burstSpriteCache.get(key);
  if (hit) return hit;
  const s = 48, c = document.createElement('canvas');
  c.width = s; c.height = s;
  const g = c.getContext('2d'), mid = s / 2;
  g.translate(mid, mid);
  if (kind === 'mai') {
    const r = 16;
    g.fillStyle = color;
    for (let k = 0; k < 5; k++) {
      const a = (k * Math.PI * 2) / 5;
      g.beginPath();
      g.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.42, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#9E1620';
    g.beginPath(); g.arc(0, 0, r * 0.28, 0, Math.PI * 2); g.fill();
  } else {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(0, 0, 18, 8.2, 0, 0, Math.PI * 2);
    g.fill();
  }
  burstSpriteCache.set(key, c);
  return c;
}

function resizeBurstCanvas() {
  if (!burstCv || !burstCtx || !burstActive) return;
  const isTouch = window.matchMedia?.('(pointer: coarse)')?.matches || ('ontouchstart' in window && Math.min(window.innerWidth, window.innerHeight) <= 1024);
  const maxDpr = isTouch ? (window.innerWidth * window.innerHeight > 500000 ? 1 : 1.35) : 2;
  const dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
  burstCv.width = Math.floor(window.innerWidth * dpr);
  burstCv.height = Math.floor(window.innerHeight * dpr);
  burstCv.style.width = window.innerWidth + 'px';
  burstCv.style.height = window.innerHeight + 'px';
  burstCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function ensureBurstCanvas() {
  if (!burstCv || !burstCv.isConnected) {
    burstCv = document.getElementById('cinemaBurstCanvas');
    if (!burstCv) {
      burstCv = document.createElement('canvas');
      burstCv.id = 'cinemaBurstCanvas';
      burstCv.setAttribute('aria-hidden', 'true');
      document.body.appendChild(burstCv);
    }
    burstCtx = burstCv.getContext('2d');
    if (!burstCv._rs) { burstCv._rs = true; window.addEventListener('resize', resizeBurstCanvas, { passive: true }); }
  }
  if (!burstCtx) return false;
  if (!burstActive) {
    burstActive = true;
    burstCv.style.display = '';
    resizeBurstCanvas();
  }
  return true;
}

function tickBurst(now = performance.now()) {
  if (!burstCtx || document.hidden) { burstRaf = 0; burstPrevT = 0; return; }
  const step = burstPrevT ? Math.min(2.2, Math.max(0.1, (now - burstPrevT) / 16.667)) : 1;
  burstPrevT = now;
  burstCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  for (let i = burstItems.length - 1; i >= 0; i--) {
    const p = burstItems[i];
    const d = Math.pow(p.drag, step);
    p.vx *= d; p.vy = p.vy * d + p.grav * step;
    p.x += p.vx * step; p.y += p.vy * step;
    p.rot += p.vrot * step; p.flip += p.vflip * step;
    p.life -= p.decay * step;
    if (p.life <= 0) { burstItems.splice(i, 1); continue; }
    const sz = p.size * (p.kind === 'mai' ? 2.6 : 2.2);
    burstCtx.save();
    burstCtx.translate(p.x, p.y);
    burstCtx.rotate(p.rot);
    burstCtx.scale(1, Math.max(0.22, Math.abs(Math.cos(p.flip))));
    burstCtx.globalAlpha = Math.max(0, p.life);
    burstCtx.drawImage(p.spr, -sz * 0.5, -sz * 0.5, sz, sz);
    burstCtx.restore();
  }
  if (burstItems.length) burstRaf = requestAnimationFrame(tickBurst);
  else {
    burstRaf = 0; burstPrevT = 0; burstActive = false;
    burstCv.style.display = 'none';
    burstCv.width = 1; burstCv.height = 1;
  }
}

export function emitMaiBurst(x, y, count = 14) {
  if (REDUCED() || !ensureBurstCanvas()) return;
  const cols = ['#FCE9B8', '#F6CA5E', '#E8BE67', '#F7AEBC'];
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const sp = 2.4 + Math.random() * 4.2;
    const kind = i % 2 === 0 ? 'mai' : 'petal';
    const color = cols[i % cols.length];
    burstItems.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.8,
      grav: 0.11, drag: 0.96, rot: Math.random() * 6.28, vrot: (Math.random() - 0.5) * 0.18,
      flip: Math.random() * 6.28, vflip: 0.1 + Math.random() * 0.12,
      size: 5 + Math.random() * 3.5, life: 1, decay: 0.016 + Math.random() * 0.01,
      spr: getBurstSprite(kind, color), kind,
    });
  }
  if (!burstRaf) burstRaf = requestAnimationFrame(tickBurst);
}

export function emitEmberShockwave(x, y, count = 18) {
  if (REDUCED() || !ensureBurstCanvas()) return;
  const cols = ['#FFF7D6', '#FCE9B8', '#F5A623', '#FF785A'];
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count;
    const sp = 3.2 + Math.random() * 3.4;
    const color = cols[i % cols.length];
    burstItems.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.8,
      grav: 0.05, drag: 0.94, rot: a, vrot: 0.05, flip: 0, vflip: 0.08,
      size: 3.4 + Math.random() * 2.2, life: 1, decay: 0.022 + Math.random() * 0.012,
      spr: getBurstSprite('petal', color), kind: 'petal',
    });
  }
  if (!burstRaf) burstRaf = requestAnimationFrame(tickBurst);
}
