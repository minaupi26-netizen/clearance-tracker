// ════════════════════════════════════════════════════════════
//  excelImport.js — Excel/CSV parsing & mapping (SheetJS)
//  بيدور في الأعمدة (عربي أو إنجليزي) ويسجل كل البيانات لوحده،
//  ما عدا الملاحظات — دي المستخدم بيكتبها بنفسه ومتتلمسش.
// ════════════════════════════════════════════════════════════
import { state } from './state.js';
import { apiCreate, apiUpdate } from './api.js';
import { showSpinner, hideSpinner, toast } from './ui.js';
import { uniqueId } from './validation.js';
import { parseLocalDate } from './helpers.js';

// render() injected to avoid circular import with render.js
let _renderFn = null;
export function registerRenderHandler(fn) { _renderFn = fn; }

export function importExcel() {
  document.getElementById('excelFile').click();
}

function pickCol(norm, ...keys) {
  for (const k of keys) {
    const v = norm[k.toLowerCase()];
    if (v !== undefined && String(v).trim() !== '') return String(v).trim();
  }
  return '';
}

function mapExcelRow(row) {
  const norm = {};
  Object.keys(row).forEach(k => { norm[String(k).trim().toLowerCase()] = row[k]; });

  const rawAmount = pickCol(norm,'amount','مبلغ','المبلغ','value','قيمة','$');
  return {
    bl      : pickCol(norm,'bl','bl no','bl no.','bl number','رقم البوليصة','بوليصة'),
    ref     : pickCol(norm,'ref','reference','مرجع','ريف'),
    sl      : pickCol(norm,'sl','s/l','رقم sl'),
    goods   : pickCol(norm,'goods','بضاعة','البضاعة','item','description','صنف'),
    client  : pickCol(norm,'client','عميل','العميل','customer'),
    supplier: pickCol(norm,'supplier','مورد','المورد') || 'Navigator',
    bank    : (pickCol(norm,'bank','بنك','البنك') || 'NBE').toUpperCase(),
    amount  : parseFloat(String(rawAmount).replace(/[,$\s]/g,'')) || 0,
    cntr    : pickCol(norm,'cntr','container','containers','حاوية','حاويات','الحاويات'),
    eta     : parseLocalDate(pickCol(norm,'eta','تاريخ الوصول','وصول متوقع')),
    storage : parseLocalDate(pickCol(norm,'storage','تخزين','التخزين')),
    rcvd    : parseLocalDate(pickCol(norm,'rcvd','وصول من البنك','استلام البنك','استلام')),
    status  : (pickCol(norm,'status','حالة','الحالة') || 'N').toUpperCase(),
    clearer : pickCol(norm,'clearer','مخلص','المخلص','clearing agent'),
  };
}

export async function handleExcelImport(e) {
  const file = e.target.files[0];
  if (!file) return;
  showSpinner();
  try {
    const buf  = await file.arrayBuffer();
    const wb   = XLSX.read(buf, { type: 'array', cellDates: true });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const json  = XLSX.utils.sheet_to_json(sheet, { defval: '' });

    let added = 0, updated = 0, skipped = 0;

    for (const raw of json) {
      const mapped = mapExcelRow(raw);
      if (!mapped.bl) { skipped++; continue; }

      const existing = state.rows.find(r => String(r.bl||'').trim().toLowerCase() === mapped.bl.toLowerCase());

      if (existing) {
        // نحدّث كل حاجة إلا الملاحظات، اللون، والترتيب — دول بتاعين المستخدم
        Object.assign(existing, mapped, {
          id: existing.id, comment: existing.comment,
          rowColor: existing.rowColor, order: existing.order
        });
        await apiUpdate(existing);
        updated++;
      } else {
        mapped.id       = uniqueId();
        mapped.comment  = '';
        mapped.rowColor = '';
        mapped.order    = state.rows.length;
        state.rows.push(mapped);
        await apiCreate(mapped);
        added++;
      }
    }

    if (_renderFn) _renderFn();
    toast(`تم الاستيراد ✓ — ${added} شحنة جديدة، ${updated} تحديث${skipped ? `، ${skipped} تم تجاهلها (بدون BL)` : ''}`, 'success', 5000);
  } catch (err) {
    toast('خطأ في قراءة ملف الإكسل: ' + err.message, 'error', 6000);
    console.error('handleExcelImport error', err);
  } finally {
    hideSpinner();
    e.target.value = ''; // يسمح برفع نفس الملف تاني لو احتاج
  }
}
