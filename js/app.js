// ════════════════════════════════════════════════════════════
//  app.js — Main entry point
//  Imports every module, wires cross-module callbacks (to avoid
//  circular imports), exposes the small "app" bridge object that
//  the HTML templates (inline onclick="app.xxx()") call into,
//  and boots the application.
// ════════════════════════════════════════════════════════════

import { state } from './state.js';

import * as api        from './api.js';
import * as validation  from './validation.js';
import * as ui          from './ui.js';
import * as filters     from './filters.js';
import * as summary     from './summary.js';
import * as render_     from './render.js';
import * as dragdrop    from './dragdrop.js';
import * as excelImport from './excelImport.js';
import * as keyboard    from './keyboard.js';
import * as events      from './events.js';
import * as init_       from './init.js';

// ── Wire up cross-module callbacks (breaks circular import chains) ──
ui.registerDeleteHandler(render_.deleteRow);
ui.registerRenderHandler(render_.render);
summary.registerRenderHandler(render_.render);
dragdrop.registerRenderHandler(render_.render);
excelImport.registerRenderHandler(render_.render);
init_.registerRenderHandler(render_.render);

// ════════════════════════════════════════════════════════════
//  window.app — bridge for inline onclick="" handlers used in
//  index.html and in the dynamically-generated row templates
//  (render.js viewRow/editRow, summary.js status chips/cards).
//  This keeps the original markup-driven event wiring 100%
//  functional while all real logic lives in ES module files.
// ════════════════════════════════════════════════════════════
window.app = {
  // row actions (render.js)
  addRow        : render_.addRow,
  deleteRow     : render_.deleteRow,
  manualSave    : render_.manualSave,
  openEditRow   : render_.openEditRow,
  toggleEdit    : render_.toggleEdit,
  updateField   : render_.updateField,
  updateComment : render_.updateComment,

  // excel import
  importExcel   : excelImport.importExcel,

  // data refresh
  refreshData   : (manual = true) => init_.loadData(manual),

  // status filters (summary.js)
  toggleStatusChip : summary.toggleStatusChip,
  filterByStatus   : summary.filterByStatus,

  // F-status confirmation modal (ui.js)
  fModalYes : ui.fModalYes,
  fModalNo  : ui.fModalNo,
};

// ════════════════════════════════════════════════════════════
//  BOOT
// ════════════════════════════════════════════════════════════
events.initEventListeners();
keyboard.initKeyboardShortcuts();
init_.init();
