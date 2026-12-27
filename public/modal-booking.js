// Lazy Booking Add/Edit Modal (Zero external imports — receives shared ctx from app.js)
export function openBookingForm(ctx, b, redraw) {
  const {
    $, $$, post, esc, today, safe, ic, toast, me, canBkCrud, fmtShortVnd,
    parseBookingMeta, encodeBookingMeta, openTetDialog, dlgHeadHtml, tetConfirm,
    CHECK_SVG, MAI_ICON, LIXI_ICON, SoundFX, FW, shakeField, highlightSavedRow,
  } = ctx;
  const meta = parseBookingMeta(b?.note || '');
  const sel = localStorage.getItem('nv-branch'), need = !me.user.branch_id;
  const def = b?.branch_id ?? (sel && sel !== 'all' ? Number(sel) : (me.branches[0]?.id ?? ''));
  const initGuests = b?.guests || 4;
  const depInit = meta.depositAmount || 500000;
  const depPctInit = Math.round((Math.min(5000000, depInit) / 5000000) * 100);
  const depChips = [
    ['Giữ bàn', 'Cọc giữ bàn'],
    ['Cọc món', 'Cọc món đặt trước'],
    ['Cọc decor', 'Cọc decor'],
    ['Bàn + Decor', 'Cọc bàn + Decor'],
  ];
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
          <div><label for="ph">Số điện thoại</label><input id="ph" type="text" autocomplete="tel" value="${esc(b?.phone || '')}" maxlength="50" placeholder="09xx xxx xxx"></div>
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
            <div class="accordion-inner"><div style="padding-top:10px"><label for="decNote">Chi tiết decor</label><input id="decNote" value="${esc(meta.decorNote)}" placeholder="Sinh nhật, bóng bay..."></div></div>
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
              <div><label for="depItem">Cọc cái gì?<span class="req-star">*</span></label><input id="depItem" value="${esc(meta.depositItem)}" placeholder="Cọc bàn, món, decor...">
                <div class="deposit-chips">
                  ${depChips.map(([lbl, val]) => `<button type="button" data-depchip="${esc(val)}" class="sm btn-secondary ${meta.depositItem === val ? 'chip-active-gold' : ''}">${esc(lbl)}</button>`).join('')}
                </div>
              </div>
            </div></div>
          </div>
        </div>
        <div><label for="nt">Ghi chú</label><textarea id="nt" rows="2" maxlength="300" placeholder="Ghi chú thêm...">${esc(meta.note)}</textarea></div>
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

  $('#decTog', d).onclick = e => {
    hasDecor = !hasDecor;
    e.currentTarget.setAttribute('aria-checked', String(hasDecor));
    $('#decAcc', d).classList.toggle('is-open', hasDecor);
    const bx = $('#decBox', d);
    bx?.classList.toggle('is-on', hasDecor);
    if (hasDecor) setTimeout(() => bx?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 140);
  };
  $('#depTog', d).onclick = e => {
    hasDeposit = !hasDeposit;
    e.currentTarget.setAttribute('aria-checked', String(hasDeposit));
    $('#depAcc', d).classList.toggle('is-open', hasDeposit);
    const bx = $('#depBox', d);
    bx?.classList.toggle('is-on', hasDeposit);
    bx?.classList.toggle('is-on-jade', hasDeposit);
    if (hasDeposit) setTimeout(() => bx?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 140);
  };
  $$('.dlg-switch-head', d).forEach(hd => hd.addEventListener('click', e => {
    if (e.target.closest('button')) return;
    hd.querySelector('[role="switch"]')?.click();
  }));
  $$('[data-depchip]', d).forEach(btn => btn.onclick = () => {
    const inp = $('#depItem', d);
    inp.value = btn.dataset.depchip;
    inp.classList.remove('input-flash'); void inp.offsetWidth; inp.classList.add('input-flash');
    $$('[data-depchip]', d).forEach(x => x.classList.remove('chip-active-gold'));
    btn.classList.add('chip-active-gold');
  });

  $('#f', d).onsubmit = safe(async e => {
    e.preventDefault();
    const brEl = $('#br', d), dtEl = $('#dt', d), tmEl = $('#tm', d), nmEl = $('#nm', d), depEl = $('#depItem', d);
    if (brEl && !brEl.value) { shakeField(brEl); toast('Vui lòng chọn chi nhánh', true); return; }
    if (!dtEl.value) { shakeField(dtEl); toast('Vui lòng chọn ngày', true); return; }
    if (!tmEl.value) { shakeField(tmEl); toast('Vui lòng chọn giờ', true); return; }
    if (!nmEl.value.trim()) { shakeField(nmEl); toast('Vui lòng nhập tên khách', true); return; }
    if (hasDeposit && !depEl.value.trim()) {
      $('#depAcc', d).classList.add('is-open');
      shakeField(depEl); toast('Vui lòng ghi rõ khách cọc cái gì', true); return;
    }
    const saveBtn = $('#bkSaveBtn', d), origTxt = saveBtn.innerHTML;
    saveBtn.style.minWidth = saveBtn.offsetWidth + 'px';
    saveBtn.innerHTML = `<span class="keng-spinner"></span><span>${b ? 'Đang cập nhật...' : 'Đang giữ bàn...'}</span>`;
    d.classList.add('is-submitting');
    const packedNote = encodeBookingMeta({
      note: $('#nt', d).value,
      hasDecor, decorNote: $('#decNote', d).value,
      hasDeposit, depositAmount: da.value, depositItem: depEl.value,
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
