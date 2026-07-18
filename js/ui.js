// ════════════════════════════════════════════════════════════
//  ui.js — Spinner, Saving dot, Toast, Modal, Color-Picker UI
// ════════════════════════════════════════════════════════════
import { state } from './state.js';
import { ROW_COLORS } from './config.js';
import { apiUpdate, apiDelete } from './api.js';

// ── Spinner ──
export function showSpinner() { document.getElementById('spinnerOverlay').classList.add('active'); }
export function hideSpinner() { document.getElementById('spinnerOverlay').classList.remove('active'); }

// ── Saving indicator ──
export function showSaving() { document.getElementById('savingDot').classList.add('active'); }
export function hideSaving() { document.getElementById('savingDot').classList.remove('active'); }

// ── Toast ──
export function toast(msg, type = 'info', duration = 3000) {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  document.getElementById('toastContainer').appendChild(el);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => el.classList.add('show'));
  });
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 300);
  }, duration);
}

// ── F-status confirmation Modal ──
// deleteRow is injected via callback to avoid circular import with render.js
let _deleteRowFn = null;
export function registerDeleteHandler(fn) { _deleteRowFn = fn; }

export function fModalYes() {
  document.getElementById('fModal').classList.remove('active');
  if (window._fPendingId && _deleteRowFn) _deleteRowFn(window._fPendingId);
  window._fPendingId = null;
}

export function fModalNo() {
  document.getElementById('fModal').classList.remove('active');
  window._fPendingId = null;
}

// ════════════════════════════════════════════════════════════
//  COLOR PICKER (shared popup menu)
// ════════════════════════════════════════════════════════════

// زرار اللون — بس يعرض اللون الحالي
export function cpHtml(id, cur) {
  const cur2 = String(cur||""); const c = ROW_COLORS.find(x => x.val === cur2) || ROW_COLORS[0];
  return '<button class="cp-btn" data-cptoggle="' + id + '" title="لون الصف">' +
    '<span class="cp-dot-sm" style="background:' + (c.hex || '#e2e8f0') + '"></span>' +
    '<span class="cp-lbl">' + (c.val ? c.label : 'لون') + '</span>' +
  '</button>';
}

export function cpToggle(id) {
  if (state.cpOpenId === id) { cpClose(); return; }
  state.cpOpenId = id;

  const btn  = document.querySelector('[data-cptoggle="' + id + '"]');
  const menu = document.getElementById('sharedCpMenu');
  if (!btn || !menu) return;

  const cur = String((state.rows.find(r => String(r.id) === String(id)) || {}).rowColor || '');

  menu.innerHTML = ROW_COLORS.map(o =>
    '<div class="scp-opt' + (o.val === cur ? ' scp-sel' : '') + '"' +
    ' style="background:' + (o.bg||'#f9fafb') + '"' +
    ' data-cpid="' + id + '" data-cpval="' + o.val + '">' +
    '<span class="scp-dot" style="background:' + (o.hex || '#e2e8f0') + '"></span>' +
    o.label + '</div>'
  ).join('');

  const rect = btn.getBoundingClientRect();
  const menuW = 190;
  const left  = Math.min(rect.left, window.innerWidth - menuW - 8);
  menu.style.cssText = 'display:block;top:' + (rect.bottom + 4) + 'px;left:' + left + 'px;';
}

export function cpClose() {
  state.cpOpenId = null;
  const m = document.getElementById('sharedCpMenu');
  if (m) m.style.display = 'none';
}

// updateRowColor requires re-render — injected via callback to avoid circular import
let _renderFn = null;
export function registerRenderHandler(fn) { _renderFn = fn; }

export async function updateRowColor(id, val) {
  const r = state.rows.find(x => String(x.id) === String(id));
  if (!r) return;
  r.rowColor = val;
  if (_renderFn) _renderFn();
  showSaving();
  try { await apiUpdate(r); hideSaving(); toast('تم حفظ اللون ✓', 'success', 1500); }
  catch(err) { hideSaving(); toast('خطأ في حفظ اللون', 'error', 3000); }
}
