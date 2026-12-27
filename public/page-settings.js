// Lazy Settings Page (Zero external imports — receives shared ctx from app.js)
export async function renderSettingsPage(ctx, el, mySeq, signal) {
  const {
    $, $$, api, post, esc, today, addDays, safe, ic, swrGet, toast, hm,
    SPARK_ICON, maiDivider, stopLive, getRouteSeq, revealChars, syncAllSlidingPills,
    animateView, getTetPrefs, setTetPrefs, setFxLevel, getPerfInfo, syncMaiPetals,
    replayOpeningCurtain, SoundFX, FW,
  } = ctx;

  stopLive();
  const svPath = `/api/survey?from=${addDays(today(), -29)}&to=${today()}`;
  let lastD = null, lastSv = null, lastSig = '', painted = false;
  const renderCd = () => {
    if (mySeq !== getRouteSeq() || !lastD) return;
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
              <input id="volSlider" type="range" min="0" max="100" step="5" value="${prefs.soundVolume}" class="keng-slider" aria-label="Âm lượng">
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
      if (next) { SoundFX.preload(true); SoundFX.gong(true); }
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
