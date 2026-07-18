// ════════════════════════════════════════════════════════════
//  dragdrop.js — Drag & drop row reordering, order persistence
// ════════════════════════════════════════════════════════════
import { state } from './state.js';
import { apiUpdate } from './api.js';
import { showSaving, hideSaving, toast } from './ui.js';

// render() is injected to avoid circular import with render.js
let _renderFn = null;
export function registerRenderHandler(fn) { _renderFn = fn; }

export function initDrag() {
  const tbody = document.getElementById('tbody');
  const trs   = tbody.querySelectorAll('tr');

  trs.forEach(tr => {
    const handle = tr.querySelector('.drag-handle');
    if (!handle) return;

    handle.addEventListener('mousedown', () => { tr.draggable = true; });
    handle.addEventListener('mouseup',   () => { tr.draggable = false; });

    tr.addEventListener('dragstart', e => {
      state.dragSrcId = tr.dataset.id;
      tr.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
    });

    tr.addEventListener('dragend', () => {
      tr.draggable = false;
      tr.classList.remove('dragging');
      tbody.querySelectorAll('tr').forEach(r => r.classList.remove('drag-over'));
    });

    tr.addEventListener('dragover', e => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      tbody.querySelectorAll('tr').forEach(r => r.classList.remove('drag-over'));
      tr.classList.add('drag-over');
    });

    tr.addEventListener('drop', async e => {
      e.preventDefault();
      const targetId = tr.dataset.id;
      if (!state.dragSrcId || state.dragSrcId === targetId) return;

      const srcIdx = state.rows.findIndex(r => String(r.id) === String(state.dragSrcId));
      const tgtIdx = state.rows.findIndex(r => String(r.id) === String(targetId));
      if (srcIdx === -1 || tgtIdx === -1) return;

      const [moved] = state.rows.splice(srcIdx, 1);
      state.rows.splice(tgtIdx, 0, moved);
      // حفظ الـ order
      state.rows.forEach((r, i) => { r.order = i; });
      if (_renderFn) _renderFn();
      // حفظ في الشيت
      showSaving();
      try {
        for (const r of state.rows) { await apiUpdate(r); }
        hideSaving();
        toast('تم حفظ الترتيب ✓', 'success');
      } catch(err) {
        hideSaving();
        toast('خطأ في حفظ الترتيب', 'error', 3000);
      }
    });
  });
}
