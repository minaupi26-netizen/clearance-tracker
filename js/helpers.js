// ════════════════════════════════════════════════════════════
//  helpers.js — Formatting & small utility functions
// ════════════════════════════════════════════════════════════

// ════════════════════════════════════════════════════════════
//  DATE PARSING — نقطة واحدة مركزية لفهم أي شكل تاريخ جاي
//  من Google Sheets (ممكن يرجع بأشكال مختلفة حسب تنسيق الخلية):
//    - "2026-05-09"                                    (YYYY-MM-DD)
//    - "2026-05-09T20:59:59.000Z"                       (ISO timestamp)
//    - "Sat May 09 2026 23:59:51 GMT+0300 (...)"        (JS Date.toString())
//    - "09/05/2026"                                     (dd/mm/yyyy)
//  بترجع {y, m, d} أو null لو مقدرتش تفهم الشكل.
// ════════════════════════════════════════════════════════════
const MONTH_NAMES = { Jan:1, Feb:2, Mar:3, Apr:4, May:5, Jun:6, Jul:7, Aug:8, Sep:9, Oct:10, Nov:11, Dec:12 };

function extractYMD(v) {
  if (!v) return null;
  const s = String(v).trim();

  // شكل JS Date.toString(): "Sat May 09 2026 23:59:51 GMT+0300 (...)"
  const toStringMatch = s.match(/^\w{3}\s+(\w{3})\s+(\d{1,2})\s+(\d{4})/);
  if (toStringMatch) {
    const mo = MONTH_NAMES[toStringMatch[1]];
    if (mo) return { y: Number(toStringMatch[3]), m: mo, d: Number(toStringMatch[2]) };
  }

  // شكل dd/mm/yyyy
  const slashMatch = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slashMatch) return { y: Number(slashMatch[3]), m: Number(slashMatch[2]), d: Number(slashMatch[1]) };

  // شكل YYYY-MM-DD أو ISO timestamp (نقتطع أول 10 حروف بعد فصل T)
  const raw = s.includes('T') ? s.split('T')[0] : s.slice(0,10);
  const dashMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (dashMatch) return { y: Number(dashMatch[1]), m: Number(dashMatch[2]), d: Number(dashMatch[3]) };

  return null;
}

export function fmtAmt(v) {
  return '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits:2, maximumFractionDigits:2 });
}

export function bankCls(b) {
  return b === 'QNB' ? 'bank-QNB' : b === 'NBE' ? 'bank-NBE' : b === 'ATJ' ? 'bank-ATJ' : 'bank-QNB';
}

export function statusCls(s) {
  const m = {'W':'s-W','B':'s-B','O':'s-O','S-B':'s-SB','S-O':'s-SO','S-W':'s-SW','F':'s-F','H':'s-H','C':'s-C','N':'s-N','W/O':'s-WO'};
  return m[s] || 's-N';
}

export function daysCls(d) {
  d = Number(d);
  if (d <= 0) return 'days-neg';
  if (d > 10) return 'days-danger';
  if (d > 4)  return 'days-warn';
  return 'days-ok';
}

// حساب الأيام من اليوم لحد ETA
export function calcDays(eta) {
  const ymd = extractYMD(eta);
  if (!ymd) return null;
  // نبني التاريخ بـ local time مباشرة بدون UTC
  const etaDate = new Date(ymd.y, ymd.m - 1, ymd.d);
  if (isNaN(etaDate)) return null;
  const today = new Date();
  today.setHours(0,0,0,0);
  etaDate.setHours(0,0,0,0);
  return Math.round((etaDate - today) / (1000 * 60 * 60 * 24));
}

export function statusOpts(cur) {
  return ['W','B','O','F','H','C','N','W/O','S-O','S-B','S-W']
    .map(s => `<option value="${s}"${s===cur?' selected':''}>${s}</option>`).join('');
}

export function bankOpts(cur) {
  return ['QNB','NBE','ATJ'].map(b => `<option${b===cur?' selected':''}>${b}</option>`).join('');
}

export function suppOpts(cur) {
  return ['Zaurak','Navigator'].map(s => `<option${s===cur?' selected':''}>${s}</option>`).join('');
}

export function clearerOpts(cur) {
  return ['','Relan','Mahaba','El Badry'].map(c => `<option value="${c}"${c===cur?' selected':''}>${c||'—'}</option>`).join('');
}

export function rowColorOpts(cur, ROW_COLORS) {
  return ROW_COLORS.map(c =>
    `<option value="${c.val}"${c.val===cur?' selected':''}>${c.label}</option>`
  ).join('');
}

export function getRowClass(rc) {
  return rc ? 'row-color-'+rc : '';
}

// Parse any date format → YYYY-MM-DD for <input type="date">
// تحويل dd/mm/yyyy → YYYY-MM-DD نص بحت بدون أي Date object
export function parseLocalDate(v) {
  if (!v) return '';
  v = String(v).trim();
  // لو دخل YYYY-MM-DD يرجعه مباشرة
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  // لو دخل dd/mm/yyyy
  const parts = v.split('/');
  if (parts.length === 3) {
    const dd = parts[0].padStart(2,'0');
    const mm = parts[1].padStart(2,'0');
    const yyyy = parts[2].length === 2 ? '20'+parts[2] : parts[2];
    return yyyy+'-'+mm+'-'+dd;
  }
  return v;
}

// تنسيق التاريخ لخانة <input type="date"> — لازم دايمًا YYYY-MM-DD
export function fmtDateInput(v) {
  const ymd = extractYMD(v);
  if (!ymd) return '';
  return String(ymd.y).padStart(4,'0') + '-' + String(ymd.m).padStart(2,'0') + '-' + String(ymd.d).padStart(2,'0');
}

// عرض التاريخ كـ dd/mm/yyyy بس — بيشيل أي وقت أو تايم زون تلقائيًا
export function fmtDateDisplay(v) {
  const ymd = extractYMD(v);
  if (!ymd) return v ? String(v) : '—';
  return String(ymd.d).padStart(2,'0') + '/' + String(ymd.m).padStart(2,'0') + '/' + ymd.y;
}

// XSS escape
export function esc(v) {
  return String(v || '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
