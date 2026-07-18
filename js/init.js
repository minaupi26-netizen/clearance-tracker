// ════════════════════════════════════════════════════════════
//  init.js — loadData, auto-refresh, startup sequence
// ════════════════════════════════════════════════════════════
import { state } from './state.js';
import { AUTO_REFRESH_INTERVAL } from './config.js';
import { apiGetAll } from './api.js';
import { showSpinner, hideSpinner, toast } from './ui.js';

// render() injected to avoid circular import with render.js
let _renderFn = null;
export function registerRenderHandler(fn) { _renderFn = fn; }

// ════════════════════════════════════════════════════════════
//  LOAD DATA
// ════════════════════════════════════════════════════════════
export async function loadData(manual = false) {
  if (manual) showSpinner();
  try {
    const data = await apiGetAll();
    if (Array.isArray(data)) {
      state.rows = data.map(r => ({
        ...r,
        amount : parseFloat(r.amount) || 0,
        days   : parseInt(r.days)     || 0,
        order  : (r.order !== '' && r.order !== null && r.order !== undefined && !isNaN(parseInt(r.order))) ? parseInt(r.order) : 9999,
      })).sort((a, b) => a.order - b.order);
      if (_renderFn) _renderFn();
      if (manual) toast('تم تحديث البيانات ✓', 'success');
    }
  } catch (err) {
    toast('خطأ في تحميل البيانات: ' + err.message, 'error', 5000);
    console.error('loadData error', err);
  } finally {
    if (manual) hideSpinner();
  }
}

// ════════════════════════════════════════════════════════════
//  AUTO REFRESH
// ════════════════════════════════════════════════════════════
export function startAutoRefresh() {
  if (state.refreshInterval) clearInterval(state.refreshInterval);
  state.refreshCountdown = AUTO_REFRESH_INTERVAL / 1000;

  state.refreshInterval = setInterval(async () => {
    // لو في صف مفتوح للتعديل أو في حفظ لسه شغال — منأجلش أي refresh عشان منضيعش الكتابة
    if (state.editRowId !== null || state.saveTimer !== null) {
      document.getElementById('refreshInfo').textContent = `⏸ تعديل جاري`;
      return;
    }
    state.refreshCountdown--;
    document.getElementById('refreshInfo').textContent = `🔁 ${state.refreshCountdown}s`;
    if (state.refreshCountdown <= 0) {
      state.refreshCountdown = AUTO_REFRESH_INTERVAL / 1000;
      await loadData(false);
    }
  }, 1000);
}

// ════════════════════════════════════════════════════════════
//  STARTUP
// ════════════════════════════════════════════════════════════
export async function init() {
  document.getElementById('today').textContent = new Date().toLocaleDateString('en-GB');
  showSpinner();
  await loadData(false);
  hideSpinner();
  startAutoRefresh();
}
