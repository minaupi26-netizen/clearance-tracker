// ════════════════════════════════════════════════════════════
//  state.js — Global application state (single source of truth)
// ════════════════════════════════════════════════════════════
import { AUTO_REFRESH_INTERVAL } from './config.js';

export const state = {
  rows      : [],
  editMode  : false,
  editRowId : null,             // id الصف الـ edit فيه
  nextId    : Date.now(),       // base for new IDs (ms timestamp)
  saveTimer : null,             // debounce handle
  refreshCountdown : AUTO_REFRESH_INTERVAL / 1000,
  refreshInterval  : null,
  dragSrcId : null,             // drag & drop source row id
  cpOpenId  : null,             // currently open color-picker row id
};
