// ════════════════════════════════════════════════════════════
//  summary.js — Summary cards, status chips/cards, filter counters
// ════════════════════════════════════════════════════════════
import { state } from './state.js';
import { fmtAmt } from './helpers.js';
import { ALL_STATUSES, STATUS_COLORS, STATUS_LIST } from './config.js';

// re-render trigger injected from render.js to avoid circular import
let _renderFn = null;
export function registerRenderHandler(fn) { _renderFn = fn; }

// ── Summary Cards (totals per bank, in-port count) ──
export function updateSummary(filtered) {
  const total  = filtered.reduce((s,r) => s + Number(r.amount), 0);
  const byBank = { QNB:0, NBE:0, ATJ:0 };
  filtered.forEach(r => { if (byBank[r.bank] !== undefined) byBank[r.bank] += Number(r.amount) });
  const inPort = filtered.filter(r => r.status === 'W').length;
  document.getElementById('summary').innerHTML = `
    <div class="card"><div class="card-label">إجمالي المبالغ</div><div class="card-val">${fmtAmt(total)}</div><div class="card-sub">${filtered.length} شحنة</div></div>
    <div class="card"><div class="card-label">QNB</div><div class="card-val">${fmtAmt(byBank.QNB)}</div><div class="card-sub">${filtered.filter(r=>r.bank==='QNB').length} شحنة</div></div>
    <div class="card"><div class="card-label">NBE</div><div class="card-val">${fmtAmt(byBank.NBE)}</div><div class="card-sub">${filtered.filter(r=>r.bank==='NBE').length} شحنة</div></div>
    <div class="card"><div class="card-label">ATJ</div><div class="card-val">${fmtAmt(byBank.ATJ)}</div><div class="card-sub">${filtered.filter(r=>r.bank==='ATJ').length} شحنة</div></div>
    <div class="card"><div class="card-label">في الميناء</div><div class="card-val" style="color:#dc2626">${inPort}</div><div class="card-sub">شحنة نشطة</div></div>`;
  document.getElementById('headerInfo').textContent = `${filtered.length} شحنة — إجمالي ${fmtAmt(total)}`;
  document.getElementById('countInfo').textContent  = `عرض ${filtered.length} من ${state.rows.length}`;

  // ── Status count chips (legacy #statusBar) ──
  const activeStatus = document.getElementById('fStatus').value;
  const statusBar = document.getElementById('statusBar');
  if (statusBar) {
    statusBar.innerHTML = ALL_STATUSES.map(s => {
      const n = filtered.filter(r => r.status === s).length;
      if (!n && s !== activeStatus) return ''; // اخفِ الحالات اللي مفيهاش شحنات لتوفير مساحة
      const c = STATUS_COLORS[s] || STATUS_COLORS.N;
      return `<span class="stat-chip${s===activeStatus?' active':''}" style="background:${c.bg};color:${c.fg}" onclick="app.toggleStatusChip('${s}')">
        <span class="n">${n}</span> ${s}
      </span>`;
    }).join('');
  }
}

export function toggleStatusChip(s) {
  const sel = document.getElementById('fStatus');
  sel.value = (sel.value === s) ? '' : s;
  if (_renderFn) _renderFn();
}

// ── Status Cards (tag buttons with counts, main status filter UI) ──
export function renderStatusCards() {
  const currentStatus = document.getElementById('fStatus').value;
  const statusCounts = {};
  let totalCount = 0;

  state.rows.forEach(r => {
    statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;
    totalCount++;
  });

  const container = document.getElementById('statusCardsContainer');
  let html = `<button class="status-card all-btn ${!currentStatus ? 'active' : ''}" onclick="app.filterByStatus('')">الكل <span class="status-count">(${totalCount})</span></button>`;

  STATUS_LIST.forEach(s => {
    const count = statusCounts[s] || 0;
    const isActive = currentStatus === s;
    html += `<button class="status-card ${isActive ? 'active' : ''}" onclick="app.filterByStatus('${s}')" style="opacity: ${count > 0 ? '1' : '0.5'}">${s} <span class="status-count">(${count})</span></button>`;
  });

  container.innerHTML = html;
}

export function filterByStatus(status) {
  document.getElementById('fStatus').value = status;
  if (_renderFn) _renderFn();
}

// ── Filter counters (bank / supplier / clearer) ──
export function updateFilterCounts() {
  const bank     = document.getElementById('fBank').value;
  const supplier = document.getElementById('fSupplier').value;
  const clearer  = document.getElementById('fClearer').value;

  let bankCount = 0, supplierCount = 0, clearerCount = 0;

  state.rows.forEach(r => {
    if (!bank || r.bank === bank) bankCount++;
    if (!supplier || r.supplier === supplier) supplierCount++;
    if (!clearer || r.clearer === clearer) clearerCount++;
  });

  document.getElementById('bankCount').textContent = bankCount;
  document.getElementById('supplierCount').textContent = supplierCount;
  document.getElementById('clearerCount').textContent = clearerCount;

  // تحديث status cards
  renderStatusCards();
}
