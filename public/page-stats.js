// Lazy Customer Stats Page (Zero external imports — receives shared ctx from app.js)
let stChartTab = 'rev', stSort = 'date', stSearch = '';

const loadXlsx = () => window.XLSX ? Promise.resolve() : new Promise((ok, fail) => {
  const s = document.createElement('script');
  s.src = '/vendor/xlsx.mini.min.js';
  s.onload = ok;
  s.onerror = () => fail(new Error('Không tải được bộ đọc Excel'));
  document.head.append(s);
});

export async function renderStatsPage(ctx, el, mySeq, signal) {
  const {
    $, $$, post, esc, vnd, num, today, dmy, dmyFull, dow, safe, ic, download, XLSX_T,
    swrGet, clearSwrCache, toast, me, f1, tr, showBranchCol, MAI_ICON, SPARK_ICON,
    CHEV_D, CHECK_SVG, ARR, moonGateEmptyHtml, dateWrapHtml, dlgHeadHtml, tetConfirm,
    rangeBar, barChart3D, branchVigSvg, stopLive, getRouteSeq, syncBranchBar,
    revealChars, syncAllSlidingPills, animateView, triggerVisualsNow, openTetDialog,
    shakeField, SoundFX, FW, setActiveRedraw,
  } = ctx;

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
      await loadXlsx(); const wb = window.XLSX.read(await f.arrayBuffer(), { type: 'array' }), sel = $('#sh', d), prev = $('#prev', d);
      sel.innerHTML = wb.SheetNames.map(n => `<option>${esc(n)}</option>`).join(''); $('#shw', d).hidden = wb.SheetNames.length < 2;
      const show = () => {
        const rows = window.XLSX.utils.sheet_to_json(wb.Sheets[sel.value], { header: 1, raw: false, defval: '' }).map(r => ({ date: toIso(r[0]), revenue: r[1], tables: r[2], guests: r[3], gender: r[4], crowd: r[5] })).filter(r => r.date && String(r.revenue).replace(/\D/g, ''));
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

  stopLive();
  const rb = rangeBar(() => renderStatsPage(ctx, el, mySeq, signal), el);
  const redraw = () => renderStatsPage(ctx, el, mySeq, signal);
  const stMed = (name, cls = '', opts = {}) => `<div class="kpi-medallion tilt-pop card-media-zoom ${cls}">${opts.ring ? '<span class="gong-ring"></span>' : ''}<span class="${opts.star ? 'kpi-star-svg' : ''}" style="display:inline-flex">${ic(name)}</span></div>`;
  let lastSig = '', painted = false, stMqCleanup = null;
  signal?.addEventListener('abort', () => { stMqCleanup?.(); stMqCleanup = null; }, { once: true });

  const renderStats = (d, quiet) => {
    if (mySeq !== getRouteSeq()) return;
    const t = d.total;
    const sig = JSON.stringify([d.list.length, t.revenue, t.guests, t.tables, d.list[0]?.date, d.list[0]?.revenue, d.list.at(-1)?.date]);
    if (painted && sig === lastSig) return;
    lastSig = sig;

    const byDayMap = d.list.reduce((o, r) => {
      const it = (o[r.date] ||= { label: dmy(r.date), date: r.date, rev: 0, guests: 0, tables: 0 });
      it.rev += r.revenue || 0; it.guests += r.guests || 0; it.tables += r.tables || 0;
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
        return { series, fmt: num, fullFmt: v => `${num(v)} khách`, peakTxt: peak && peak.v > 0 ? `${dow(peak.date)} ${peak.label} · ${num(peak.v)} khách` : '—', avgTxt: avgGuestsDay != null ? `${f1(avgGuestsDay)} khách/ngày` : '—' };
      }
      if (tab === 'tables') {
        const series = byDay.map(x => ({ label: x.label, date: x.date, v: x.tables }));
        const peak = series.reduce((m, x) => (x.v > (m?.v ?? -1) ? x : m), null);
        const avgTb = daysCount ? div(t.tables, daysCount, 1) : null;
        return { series, fmt: num, fullFmt: v => `${num(v)} bàn`, peakTxt: peak && peak.v > 0 ? `${dow(peak.date)} ${peak.label} · ${num(peak.v)} bàn` : '—', avgTxt: avgTb != null ? `${f1(avgTb)} bàn/ngày` : '—' };
      }
      const series = byDay.map(x => ({ label: x.label, date: x.date, v: x.rev }));
      const peak = series.reduce((m, x) => (x.v > (m?.v ?? -1) ? x : m), null);
      return { series, fmt: tr, fullFmt: vnd, peakTxt: peak && peak.v > 0 ? `${dow(peak.date)} ${peak.label} · ${tr(peak.v)}` : '—', avgTxt: avgRevDay != null ? `${tr(avgRevDay)}/ngày` : '—' };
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
              ${[['rev', 'Doanh thu'], ['guests', 'Số khách'], ['tables', 'Lượt bàn']].map(([k, l]) => `<button type="button" data-sttab="${k}" data-pill-active="${stChartTab === k}" class="pill-btn ${stChartTab === k ? 'on' : ''}">${l}</button>`).join('')}
            </div>
          </div>
          <div id="stChartStage">${buildChartHtml(stChartTab)}</div>
        </section>
        ${d.by_branch.length > 1 ? `<section data-scroll-scrub="unfold" class="panel-flat spotlight-card st-stage-card stagger-item">
          <div class="st-stage-head">
            <div class="st-stage-title-wrap">
              <span class="fb-fan-emblem">${ic('store')}</span>
              <div><h2 class="mb-0">Tỷ trọng theo chi nhánh</h2><div class="text-xs ink-muted tabular-nums">So sánh hiệu suất giữa ${d.by_branch.length} cơ sở</div></div>
            </div>
          </div>
          <div class="st-br-bars">
            ${d.by_branch.map((b, i) => {
              const share = brTotalRev ? Math.round(((b.revenue || 0) / brTotalRev) * 100) : 0;
              const brTone = `is-br-${(i % 3) + 1}`;
              return `<div class="st-br-row">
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

      <section class="panel-flat st-daily-panel stagger-item">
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

    const mqSt = window.matchMedia('(max-width: 760px)');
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
        $('#toggleAllStatsBtn', moreWrap)?.addEventListener('click', () => { statsExpanded = !statsExpanded; renderStatRows(); });
      }
    };
    stMqCleanup?.(); stMqCleanup = null;
    const onMqSt = () => {
      if (mySeq !== getRouteSeq() || !$('#statDailyBody', el)) { stMqCleanup?.(); stMqCleanup = null; return; }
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
      clearSwrCache(); localStorage.setItem('nv-branch', btn.dataset.statBr); syncBranchBar(); redraw();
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

  setActiveRedraw(() => swrGet(`/api/stats?from=${rb.from}&to=${rb.to}`, { freshMs: 0, signal, onData: d => renderStats(d, painted) }));
  await swrGet(`/api/stats?from=${rb.from}&to=${rb.to}`, { freshMs: 10_000, signal, onData: d => renderStats(d, painted) });
}
