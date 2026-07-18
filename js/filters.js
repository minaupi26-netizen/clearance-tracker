// ════════════════════════════════════════════════════════════
//  filters.js — Row filtering (dropdowns, status, search)
//
//  ملاحظة مهمة عن البحث:
//  لما يكون فيه نص مكتوب في خانة البحث، البحث بيدور في *كل* الشحنات
//  ويتجاهل باقي الفلاتر (بنك/حالة/مورد/Clearer) تمامًا — عشان تقدر
//  تكتب أي حاجة وتلاقيها على طول من غير ما تحتاج تفلتر الأول.
//  الفلاتر بترجع تشتغل تاني بس لما تمسح خانة البحث.
// ════════════════════════════════════════════════════════════
import { state } from './state.js';
import { fmtDateDisplay } from './helpers.js';

function rowMatchesQuery(r, words) {
  const haystack = [
    r.bl, r.ref, r.sl, r.goods, r.client, r.supplier, r.bank,
    r.cntr, r.status, r.clearer, r.comment,
    String(r.amount || ''),
    fmtDateDisplay(r.eta), fmtDateDisplay(r.storage), fmtDateDisplay(r.rcvd)
  ].join(' ').toLowerCase();

  // كل كلمة لازم تتلاقي في مكان ما (مش شرط تكون جنب بعض)
  return words.every(w => haystack.includes(w));
}

export function getFiltered() {
  const bank     = document.getElementById('fBank').value;
  const status   = document.getElementById('fStatus').value;
  const supplier = document.getElementById('fSupplier').value;
  const clearer  = document.getElementById('fClearer').value;
  const qRaw     = document.getElementById('fSearch').value.trim().toLowerCase();

  // ── لو فيه بحث: دور في كل الشحنات بغض النظر عن الفلاتر ──
  if (qRaw) {
    const words = qRaw.split(/\s+/).filter(Boolean);
    return state.rows.filter(r => rowMatchesQuery(r, words));
  }

  // ── مفيش بحث: طبّق الفلاتر العادية ──
  return state.rows.filter(r => {
    if (bank     && r.bank     !== bank)     return false;
    if (status   && r.status   !== status)   return false;
    if (supplier && r.supplier !== supplier) return false;
    if (clearer  && r.clearer  !== clearer)  return false;
    return true;
  });
}
