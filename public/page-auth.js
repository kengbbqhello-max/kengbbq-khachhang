// Lazy Red-Envelope Auth Stage (Zero external imports — receives shared ctx from app.js)
export function renderAuthPage(ctx, hint) {
  const { $, post, esc, safe, ic, clearAllClientCache, toast, initLoginAtmosphere, shakeField, SoundFX, FW } = ctx;
  clearAllClientCache();
  document.body.className = 'auth';
  const authLantern = gid => `<svg class="auth-lantern-svg" viewBox="0 0 60 112" fill="none" aria-hidden="true">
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
  if (window.matchMedia('(pointer: fine)').matches) { try { $('#u')?.focus({ preventScroll: true }); } catch {} }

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
