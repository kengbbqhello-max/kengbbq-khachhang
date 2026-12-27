// Lazy Feedback Page (Zero external imports — receives shared ctx from app.js)
let fbKind = '', fbFlag = '', fbSearch = '', fbOnly = '', fbSvSearch = '', showAllCrit = false;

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

export async function renderFeedbackPage(ctx, el, mySeq, signal) {
  const {
    $, $$, api, esc, dmyFull, ic, initials, swrGet, toast, KIND, hm, f1,
    showBranchCol, scoreChip, notice, MAI_ICON, CHEV_D, moonGateEmptyHtml,
    rangeBar, groups, foldingFanHtml, hbars, stopLive, live, getRouteSeq,
    revealChars, syncAllSlidingPills, switchSubPanel, animateView, triggerVisualsNow,
    bindSurveyWave, SoundFX, FW, getFbTab, setFbTab, setActiveRedraw,
  } = ctx;

  let rb;
  const fbMed = (name, cls = '', opts = {}) => `<div class="kpi-medallion tilt-pop card-media-zoom ${cls}">${opts.ring ? '<span class="gong-ring"></span>' : ''}<span class="${opts.bell ? 'bell-nudge' : opts.star ? 'kpi-star-svg' : ''}" style="display:inline-flex">${ic(name)}</span></div>`;
  let nvLastSig = '', nvPainted = false, svLastSig = '', svPainted = false, svShownCount = 50, svMqCleanup = null;
  signal?.addEventListener('abort', () => { svMqCleanup?.(); svMqCleanup = null; }, { once: true });

  const loadTab = async (tab, stage, { force = false } = {}) => {
    const q = `from=${rb.from}&to=${rb.to}`;
    if (tab === 'nv') {
      const renderNv = (d, quiet) => {
        if (mySeq !== getRouteSeq() || getFbTab() !== 'nv' || !stage.isConnected) return;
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
        $$('[data-fk]', stage).forEach(btn => btn.onclick = () => { fbKind = btn.dataset.fk; syncNvUi(); paintNv(); });
        $$('[data-kpi-fk]', stage).forEach(btn => btn.onclick = () => {
          const k = btn.dataset.kpiFk;
          fbKind = fbKind === k ? '' : k;
          if (k === 'Chê' && fbKind === 'Chê' && openN) fbFlag = '';
          syncNvUi(); paintNv();
        });
        $$('[data-kpi-flag]', stage).forEach(btn => btn.onclick = () => {
          const f = btn.dataset.kpiFlag;
          if (f === 'unthanked' && !unthankedN) return;
          fbFlag = fbFlag === f ? '' : f;
          syncNvUi(); paintNv();
        });
        $$('[data-ff]', stage).forEach(btn => btn.onclick = () => { fbFlag = fbFlag === btn.dataset.ff ? '' : btn.dataset.ff; syncNvUi(); paintNv(); });
        let nvSrT = 0;
        $('#fbNvSearch', stage)?.addEventListener('input', e => {
          fbSearch = e.target.value;
          clearTimeout(nvSrT);
          nvSrT = setTimeout(paintNv, 90);
        });
        animateView(el, { quiet: quiet || nvPainted, routeId: 'feedback' });
        nvPainted = true;
      };
      if (force) renderNv(await api('/api/feedback?' + q, { signal }), nvPainted);
      else await swrGet('/api/feedback?' + q, { freshMs: 10_000, signal, onData: d => renderNv(d, nvPainted) });
      stopLive();
    } else {
      const renderSv = (d, quiet) => {
        if (mySeq !== getRouteSeq() || getFbTab() !== 'sv' || !stage.isConnected) return;
        const s = d.summary;
        const sig = JSON.stringify([d.error || '', s.n, s.overall, s.back, s.refer, d.list.length, d.list[0]?.ts, d.list[0]?.comment, d.list.at(-1)?.ts]);
        const tsEl = $('#svFetchedAt', stage);
        if (svPainted && (sig === svLastSig || document.activeElement?.id === 'fbSvSearch')) {
          if (tsEl) tsEl.textContent = d.fetched_at ? hm(d.fetched_at) : '—';
          return;
        }
        svLastSig = sig;
        svMqCleanup?.(); svMqCleanup = null;
        const critValid = s.criteria.filter(c => c.avg != null);
        const grp = groups(critValid);
        const lowN = s.low_n ?? d.list.filter(r => r.overall != null && r.overall <= 3).length;
        const cmtN = s.cmt_n ?? d.list.filter(r => r.comment).length;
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

        const mqSv = window.matchMedia('(max-width: 760px)');
        const paintSv = () => {
          const qTxt = fbSvSearch.trim().toLowerCase();
          const list = d.list.filter(r => {
            if (fbOnly === 'cmt' && !r.comment) return false;
            if (fbOnly === 'low' && !(r.overall != null && r.overall <= 3)) return false;
            if (qTxt) {
              const hay = `${r.comment || ''} ${r.who || ''} ${r.age || ''} ${r.branch || ''} ${r.ts || ''}`.toLowerCase();
              if (!hay.includes(qTxt)) return false;
            }
            return true;
          });
          const showBr = showBranchCol();
          const isMob = mqSv.matches;
          $('#foCount', stage).textContent = `${list.length} phiếu`;
          const sliced = list.slice(0, svShownCount);
          const rowsEl = $('#fbSvRows', stage), cardsEl = $('#fbSvCards', stage);
          if (!isMob) {
            if (cardsEl) cardsEl.innerHTML = '';
            if (rowsEl) rowsEl.innerHTML = sliced.map(r => {
              const isLow = r.overall != null && r.overall <= 3;
              return `<tr class="${isLow ? 'is-low-score' : ''}">
              <td class="tabular-nums fb-sv-ts">${esc(r.ts)}</td>${showBr ? `<td><strong class="text-gold">${esc(r.branch)}</strong></td>` : ''}<td class="ink-muted">${esc([r.who, r.age].filter(Boolean).join(' · ') || '—')}</td>
              <td class="num">${scoreChip(r.overall)}</td><td class="num">${scoreChip(r.back)}</td><td class="num">${scoreChip(r.refer)}</td>
              <td class="fb-sv-cmt">${r.comment ? `<span class="fb-sv-cmt-text">${esc(r.comment)}</span>` : '<span class="ink-dim">—</span>'}</td></tr>`;
            }).join('') || `<tr><td colspan="${showBr ? 7 : 6}" class="empty">Không có phiếu phù hợp.</td></tr>`;
          } else {
            if (rowsEl) rowsEl.innerHTML = '';
            if (cardsEl) cardsEl.innerHTML = sliced.length ? sliced.map(r => {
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
            }).join('') : `<div class="panel-flat">${moonGateEmptyHtml('Không có phiếu khảo sát', 'Không có phiếu phù hợp bộ lọc hiện tại.')}</div>`;
          }
          const moreEl = $('#fbSvMoreWrap', stage);
          if (moreEl) {
            const rem = list.length - sliced.length;
            moreEl.innerHTML = rem > 0
              ? `<div class="dash-bk-more"><button type="button" id="fbSvMoreBtn" class="sm btn-secondary dash-bk-more-btn">${MAI_ICON()}<span>Xem thêm ${Math.min(50, rem)} phiếu (còn ${rem})</span>${CHEV_D()}</button></div>`
              : (list.length > 50 ? `<div class="dash-bk-more"><button type="button" id="fbSvLessBtn" class="sm btn-secondary dash-bk-more-btn is-open">${MAI_ICON()}<span>Thu gọn danh sách</span><span class="exp-chev">${CHEV_D()}</span></button></div>` : '');
            $('#fbSvMoreBtn', moreEl)?.addEventListener('click', () => { svShownCount += 50; paintSv(); });
            $('#fbSvLessBtn', moreEl)?.addEventListener('click', () => { svShownCount = 50; paintSv(); });
          }
        };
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
          svShownCount = 50;
          $$('[data-fo]', stage).forEach(b => { const on = b.dataset.fo === fbOnly; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
          syncAllSlidingPills(stage);
          paintSv();
        });
        let svSrT = 0;
        $('#fbSvSearch', stage)?.addEventListener('input', e => {
          fbSvSearch = e.target.value;
          svShownCount = 50;
          clearTimeout(svSrT);
          svSrT = setTimeout(paintSv, 90);
        });
        animateView(el, { quiet: quiet || svPainted, routeId: 'feedback' });
        svPainted = true;
      };
      if (force) renderSv(await api('/api/survey?' + q, { signal }), svPainted);
      else await swrGet('/api/survey?' + q, { freshMs: 20_000, signal, onData: d => renderSv(d, svPainted) });
      live(async () => { if (getFbTab() === 'sv') await loadTab('sv', stage, { force: true }); }, mySeq);
    }
  };

  rb = rangeBar(() => renderFeedbackPage(ctx, el, mySeq, signal), el);
  const curTab = getFbTab();
  el.innerHTML = `
    <div class="bk-hero-banner fb-hero-banner stagger-item">
      <div class="bk-hero-left">
        <span class="bk-hero-crest fb-hero-crest" aria-hidden="true">${ic('chat')}</span>
        <div class="bk-hero-copy">
          <h1 class="page-h1 bk-hero-h1" aria-label="Feedback khách">${revealChars('Feedback khách')}</h1>
          <div class="pill-track fb-tab-track" data-pill-group="fbTab">
            <button type="button" data-t="nv" data-pill-active="${curTab === 'nv'}" class="pill-btn ${curTab === 'nv' ? 'on' : ''}">${ic('clipboard')}<span>Từ nhân viên</span></button>
            <button type="button" data-t="sv" data-pill-active="${curTab === 'sv'}" class="pill-btn ${curTab === 'sv' ? 'on' : ''}">${ic('star')}<span>Khảo sát khách</span></button>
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
    if (next === getFbTab()) return;
    const dir = next === 'sv' ? 1 : -1;
    $$('[data-t]', el).forEach(b => { const on = b.dataset.t === next; b.classList.toggle('on', on); b.setAttribute('data-pill-active', String(on)); });
    syncAllSlidingPills(el);
    switchSubPanel('body', dir, () => {
      setFbTab(next);
      nvLastSig = ''; nvPainted = false;
      svLastSig = ''; svPainted = false; svShownCount = 50;
      svMqCleanup?.(); svMqCleanup = null;
    }, () => '<p class="ink-muted">Đang tải…</p>', st => loadTab(next, st), el);
  });
  setActiveRedraw(() => loadTab(getFbTab(), $('#body', el), { force: true }));
  await loadTab(getFbTab(), bodyEl);
}
