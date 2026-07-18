// ════════════════════════════════════════════════════════════
//  keyboard.js — Keyboard shortcuts (Alt+S/N/E/R/P/F, Esc)
// ════════════════════════════════════════════════════════════
import { state } from './state.js';
import { apiUpdate } from './api.js';
import { showSaving, hideSaving, toast } from './ui.js';
import { toggleEdit, addRow } from './render.js';
import { loadData } from './init.js';

export function initKeyboardShortcuts() {
  document.addEventListener('keydown', async (e) => {
    const inInput = ['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName);
    const alt  = e.altKey;
    // نستخدم e.code عشان يشتغل بغض النظر عن اللغة
    const code = e.code; // 'KeyS', 'KeyN', etc.

    if (alt && code === 'KeyS') {
      e.preventDefault();
      showSaving();
      try {
        for (const r of state.rows) { await apiUpdate(r); }
        hideSaving();
        toast('تم حفظ كل التعديلات ✓', 'success');
      } catch(err) {
        hideSaving();
        toast('خطأ في الحفظ: ' + err.message, 'error', 4000);
      }
      return;
    }

    if (e.code === 'Escape' && state.editMode) { toggleEdit(); return; }
    if (inInput) return;

    if (alt && code === 'KeyN') { e.preventDefault(); addRow(); return; }
    if (alt && code === 'KeyE') { e.preventDefault(); toggleEdit(); return; }
    if (alt && code === 'KeyR') { e.preventDefault(); loadData(true); return; }
    if (alt && code === 'KeyP') { e.preventDefault(); window.print(); return; }
    if (alt && code === 'KeyF') { e.preventDefault(); document.getElementById('fSearch').focus(); return; }
  });
}
