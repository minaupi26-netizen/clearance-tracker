// ════════════════════════════════════════════════════════════
//  render.js — Row templates (view/edit), main render(),
//               and row-level actions bound to those templates
//               (updateField, addRow, deleteRow, manualSave, etc.)
// ════════════════════════════════════════════════════════════
import { state } from './state.js';
import {
  fmtAmt, bankCls, statusCls, daysCls, calcDays,
  statusOpts, bankOpts, suppOpts, clearerOpts,
  fmtDateInput, fmtDateDisplay, esc, getRowClass
} from './helpers.js';
import { cpHtml } from './ui.js';
import { apiCreate, apiUpdate, apiDelete } from './api.js';
import { showSpinner, hideSpinner, showSaving, hideSaving, toast } from './ui.js';
import { validateRow, uniqueId } from './validation.js';
import { getFiltered } from './filters.js';
import { updateSummary, updateFilterCounts } from './summary.js';
import { initDrag } from './dragdrop.js';

// ════════════════════════════════════════════════════════════
//  ROW TEMPLATES
// ════════════════════════════════════════════════════════════

export function viewRow(r) {
  const d = calcDays(r.eta);
  return `
    <td class="drag-handle" draggable="false" title="اسحب لتغيير الترتيب">⠿</td>
    <td><div style="font-weight:600;font-size:11px">${r.bl}</div><div class="sub-text">${r.ref}</div></td>
    <td style="font-size:11px">${r.sl||'—'}</td>
    <td>${r.goods}</td>
    <td><div>${r.client}</div><div class="sub-text">${r.supplier}</div></td>
    <td><span class="badge ${bankCls(r.bank)}">${r.bank}</span></td>
    <td>${r.cntr}</td>
    <td style="font-weight:600">${fmtAmt(r.amount)}</td>
    <td>${fmtDateDisplay(r.eta)}</td>
    <td style="font-size:11px">${fmtDateDisplay(r.storage)}</td>
    <td style="font-size:11px">${fmtDateDisplay(r.rcvd)}</td>
    <td class="${d===null?'days-neg':daysCls(d)}">${d===null?'—':d}</td>
    <td><span class="badge ${statusCls(r.status)}">${r.status}</span></td>
    <td style="text-align:center;width:75px;min-width:75px;max-width:75px"><span class="badge ${r.clearer==='Relan'?'c-RELAN':r.clearer==='Mahaba'?'c-MAHABA':r.clearer==='El Badry'?'c-BADRY':'s-N'}">${r.clearer||'—'}</span></td>
    <td style="min-width:220px"><textarea class="notes-live" placeholder="اكتب ملاحظة..." oninput="app.updateField('${r.id}','comment',this.value)" style="width:100%;min-height:34px;font-size:11px;padding:4px 6px;border:1px solid transparent;border-radius:4px;background:transparent;color:#444;resize:vertical;font-family:inherit" onfocus="this.style.background='#fffef8';this.style.borderColor='#c7d2e0'" onblur="this.style.background='transparent';this.style.borderColor='transparent'">${esc(r.comment)}</textarea></td>
    <td style="text-align:center">${cpHtml(r.id, r.rowColor||'')}</td>
    <td><button class="icon-btn" onclick="app.openEditRow('${r.id}')" title="تعديل هذا الصف — اضغط لفتح حقول التعديل">✏️</button></td>`;
}

export function editRow(r) {
  const id = r.id;
  return `
    <td class="drag-handle">⠿</td>
    <td class="edit-cell">
      <input value="${esc(r.bl)}"    oninput="app.updateField('${id}','bl',this.value)"    style="margin-bottom:2px"/>
      <input value="${esc(r.ref)}"   oninput="app.updateField('${id}','ref',this.value)"   placeholder="Ref..."/>
    </td>
    <td class="edit-cell"><input value="${esc(r.sl||'')}" oninput="app.updateField('${id}','sl',this.value)" placeholder="SL..."/></td>
    <td class="edit-cell"><input value="${esc(r.goods)}"   oninput="app.updateField('${id}','goods',this.value)"/></td>
    <td class="edit-cell">
      <input value="${esc(r.client)}" oninput="app.updateField('${id}','client',this.value)" style="margin-bottom:2px"/>
      <select onchange="app.updateField('${id}','supplier',this.value)">${suppOpts(r.supplier)}</select>
    </td>
    <td class="edit-cell"><select onchange="app.updateField('${id}','bank',this.value)">${bankOpts(r.bank)}</select></td>
    <td class="edit-cell"><input value="${esc(r.cntr)}"    oninput="app.updateField('${id}','cntr',this.value)"/></td>
    <td class="edit-cell"><input type="number" value="${r.amount}" oninput="app.updateField('${id}','amount',this.value)" step="0.01"/></td>
    <td class="edit-cell" style="width:90px;min-width:90px"><input type="date" value="${fmtDateInput(r.eta)}" onchange="app.updateField('${id}','eta',this.value)" style="width:88px;font-size:10px;padding:1px"/></td>
    <td class="edit-cell" style="width:90px;min-width:90px"><input type="date" value="${fmtDateInput(r.storage)}" onchange="app.updateField('${id}','storage',this.value)" style="width:88px;font-size:10px;padding:1px"/></td>
    <td class="edit-cell" style="width:90px;min-width:90px"><input type="date" value="${fmtDateInput(r.rcvd)}" onchange="app.updateField('${id}','rcvd',this.value)" style="width:88px;font-size:10px;padding:1px"/></td>
    <td style="text-align:center;color:#94a3b8;font-size:11px">${calcDays(r.eta)}d</td>
    <td class="edit-cell"><select onchange="app.updateField('${id}','status',this.value)">${statusOpts(r.status)}</select></td>
    <td class="edit-cell" style="text-align:center;min-width:75px"><select style="width:100%" onchange="app.updateField('${id}','clearer',this.value)">${clearerOpts(r.clearer||'')}</select></td>
    <td class="edit-cell" style="min-width:300px"><textarea oninput="app.updateField('${id}','comment',this.value)" style="width:100%;height:60px">${esc(r.comment)}</textarea></td>
    <td style="text-align:center">${cpHtml(r.id, r.rowColor||'')}</td>
    <td style="white-space:nowrap"><button class="icon-btn save" onclick="app.manualSave('${id}')" title="حفظ">💾</button><button class="icon-btn del" onclick="app.deleteRow('${id}')" title="حذف">🗑</button></td>`;
}

// ════════════════════════════════════════════════════════════
//  MAIN RENDER
// ════════════════════════════════════════════════════════════
export function render() {
  const filtered = getFiltered();
  updateSummary(filtered);
  updateFilterCounts();
  const tbody = document.getElementById('tbody');
  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="13" class="empty">لا توجد نتائج</td></tr>';
    return;
  }
  tbody.innerHTML = filtered.map(r => {
    const isEditing = state.editRowId === String(r.id);
    const cls = getRowClass(r.rowColor) + (isEditing ? ' row-active-edit' : '');
    return `<tr data-id="${r.id}" class="${cls}">${isEditing ? editRow(r) : viewRow(r)}</tr>`;
  }).join('');
  initDrag();
}

// ════════════════════════════════════════════════════════════
//  TOGGLE EDIT MODE / OPEN ROW FOR EDIT
// ════════════════════════════════════════════════════════════
export function openEditRow(id) {
  // لو نفس الصف — قفله
  if (state.editRowId === String(id)) {
    state.editRowId = null;
  } else {
    state.editRowId = String(id);
    state.editMode  = true; // عشان يظهر زرار Add
  }
  render();
}

export function toggleEdit() {
  state.editMode = !state.editMode;
  const badge = document.getElementById('modeBadge');
  const btn   = document.getElementById('btnToggleEdit');
  if (state.editMode) {
    badge.textContent = 'Edit Mode';
    badge.className   = 'mode-badge mode-edit';
    if (btn) btn.textContent = '👁 View Mode';
    document.getElementById('modeHint').textContent = 'عدّل أي خلية — يتحفظ تلقائيًا في Google Sheets';
  } else {
    badge.textContent = 'View Mode';
    badge.className   = 'mode-badge mode-view';
    if (btn) btn.textContent = '✏️ Edit Mode';
    document.getElementById('modeHint').textContent = 'اضغط Edit Mode لتفعيل التعديل';
    state.editRowId = null; // اقفل أي صف كان مفتوح للتعديل
  }
  render();
}

// ════════════════════════════════════════════════════════════
//  FIELD UPDATE  (debounced → auto-save)
// ════════════════════════════════════════════════════════════
export function updateField(id, field, val) {
  const r = state.rows.find(x => String(x.id) === String(id));
  if (!r) return;

  // لو الحالة بقت F — اعرض modal
  if (field === 'status' && val === 'F') {
    window._fPendingId = id;
    window._fPendingRow = r;
    r[field] = val;
    updateSummary(getFiltered());
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(() => persistUpdate(r), 300);
    document.getElementById('fModal').classList.add('active');
    return;
  }

  if (field === 'amount') r[field] = parseFloat(val) || 0;
  else if (field === 'days') r[field] = parseInt(val) || 0;
  else if (['eta','storage','rcvd'].includes(field)) {
    r[field] = val ? String(val).slice(0,10) : '';
  }
  else r[field] = val;

  // ── تنبيه لو BL مكرر في شحنة تانية ──
  if (field === 'bl') {
    const blNorm = String(val || '').trim().toLowerCase();
    if (blNorm) {
      const dup = state.rows.find(x => String(x.id) !== String(id) && String(x.bl || '').trim().toLowerCase() === blNorm);
      if (dup) toast(`⚠️ تنبيه: رقم البوليصة "${val}" مستخدم قبل كده في شحنة تانية (${dup.client || dup.goods || 'شحنة أخرى'})`, 'error', 6000);
    }
  }

  updateSummary(getFiltered());
  updateFilterCounts();

  clearTimeout(state.saveTimer);
  // للحقول العادية: debounce قصير (300ms)
  // للملاحظات والنصوص الطويلة: debounce أطول (800ms)
  const debounceTime = field === 'comment' ? 800 : 300;
  state.saveTimer = setTimeout(() => persistUpdate(r), debounceTime);
}

// ════════════════════════════════════════════════════════════
//  UPDATE COMMENT FIELD (real-time auto-save)
// ════════════════════════════════════════════════════════════
export function updateComment(id, val) {
  const r = state.rows.find(x => String(x.id) === String(id));
  if (!r) return;
  r.comment = val;
  clearTimeout(state.saveTimer);
  state.saveTimer = setTimeout(() => persistUpdate(r), 500);
}

export async function persistUpdate(r) {
  state.saveTimer = null; // الـ debounce خلص وبدأ الحفظ فعليًا
  showSaving();
  try {
    await apiUpdate(r);
    hideSaving();
  } catch (err) {
    hideSaving();
    toast('خطأ في الحفظ: ' + err.message, 'error', 5000);
    console.error('persistUpdate error', err);
  }
}

// Manual save button
export async function manualSave(id) {
  const r = state.rows.find(x => String(x.id) === String(id));
  if (!r) return;
  clearTimeout(state.saveTimer); // cancel any pending debounce
  const btn = document.querySelector(`button.save[onclick*="${id}"]`);
  if (btn) { btn.textContent = "⏳"; btn.disabled = true; }
  showSaving();
  try {
    await apiUpdate(r);
    hideSaving();
    toast("تم الحفظ ✓", "success");
    state.editRowId = null;
    render();
  } catch (err) {
    hideSaving();
    toast("خطأ في الحفظ: " + err.message, "error", 5000);
  } finally {
    if (btn) { btn.textContent = "💾"; btn.disabled = false; }
  }
}

// ════════════════════════════════════════════════════════════
//  DELETE
// ════════════════════════════════════════════════════════════
export async function deleteRow(id) {
  if (!confirm('تأكيد حذف الشحنة؟ لا يمكن التراجع.')) return;
  showSpinner();
  try {
    await apiDelete(id);
    state.rows = state.rows.filter(r => String(r.id) !== String(id));
    render();
    toast('تم حذف الشحنة ✓', 'success');
  } catch (err) {
    toast('خطأ في الحذف: ' + err.message, 'error', 5000);
    console.error('deleteRow error', err);
  } finally {
    hideSpinner();
  }
}

// ════════════════════════════════════════════════════════════
//  ADD ROW
// ════════════════════════════════════════════════════════════
export async function addRow() {
  const newRow = {
    id      : uniqueId(),
    bl      : 'BL-NEW',
    sl      : '',
    ref     : '',
    goods   : '',
    supplier: 'Navigator',
    client  : '',
    bank    : 'NBE',
    amount  : 0,
    cntr    : '1x40',
    eta     : '',
    storage : '',
    rcvd    : '',
    days    : 0,
    status  : 'N',
    clearer : '',
    comment : '',
    rowColor: ''
  };

  showSpinner();
  try {
    await apiCreate(newRow);
    state.rows.push(newRow);
    render();
    toast('تمت إضافة شحنة جديدة ✓', 'success');
    document.getElementById('tbody').lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (err) {
    toast('خطأ في الإضافة: ' + err.message, 'error', 5000);
    console.error('addRow error', err);
  } finally {
    hideSpinner();
  }
}
