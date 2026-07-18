// ════════════════════════════════════════════════════════════
//  validation.js — Row validation + unique ID generation
// ════════════════════════════════════════════════════════════
import { state } from './state.js';

export function validateRow(r) {
  const errors = [];
  if (!r.bl  || !String(r.bl).trim())      errors.push('BL No. مطلوب');
  if (!r.goods || !String(r.goods).trim()) errors.push('البضاعة مطلوبة');
  if (!r.client|| !String(r.client).trim())errors.push('العميل مطلوب');
  if (!r.bank)                     errors.push('البنك مطلوب');
  if (isNaN(parseFloat(r.amount))) errors.push('المبلغ يجب أن يكون رقمًا');
  return errors;
}

// DUPLICATE ID GUARD
export function uniqueId() {
  const existing = new Set(state.rows.map(r => Number(r.id)).filter(n => n < 100000));
  let id = 101;
  while (existing.has(id)) id++;
  return String(id);
}
