// ════════════════════════════════════════════════════════════
//  events.js — All DOM event listeners wiring
// ════════════════════════════════════════════════════════════
import { render } from './render.js';
import { handleExcelImport } from './excelImport.js';
import { cpToggle, cpClose, updateRowColor } from './ui.js';

export function initEventListeners() {
  // Filter dropdowns & search
  document.getElementById('fBank').addEventListener('change', render);
  document.getElementById('fStatus').addEventListener('change', render);
  document.getElementById('fSupplier').addEventListener('change', render);
  document.getElementById('fSearch').addEventListener('input', render);
  document.getElementById('fClearer').addEventListener('change', render);

  // Excel file input (single, consolidated listener)
  document.getElementById('excelFile').addEventListener('change', handleExcelImport);

  // Color picker: event delegation (one listener for the whole document)
  document.addEventListener('click', function(e) {
    const tb = e.target.closest('[data-cptoggle]');
    if (tb) { e.stopPropagation(); cpToggle(tb.dataset.cptoggle); return; }
    const op = e.target.closest('[data-cpid]');
    if (op) { e.stopPropagation(); updateRowColor(op.dataset.cpid, op.dataset.cpval); return; }
    cpClose();
  });

  document.addEventListener('scroll', cpClose, true);
}
