// ════════════════════════════════════════════════════════════
//  config.js — Constants (API URL, intervals, lists)
// ════════════════════════════════════════════════════════════

export const API_URL = 'https://script.google.com/macros/s/AKfycbw6PEP9B0uYrpqx-ohCGMgUtkdmRWQfCaVuqcQA5x3YStyeRbld4DFO2quxuOfnJ4e8/exec';

export const AUTO_REFRESH_INTERVAL = 180000; // 3 minutes

export const STATUS_LIST = ['W', 'B', 'O', 'F', 'H', 'C', 'N', 'W/O', 'S-O', 'S-B', 'S-W'];

export const ALL_STATUSES = ['W','B','O','F','H','C','N','W/O','S-O','S-B','S-W'];

export const STATUS_COLORS = {
  W:{bg:'#dbeafe',fg:'#1e40af'}, F:{bg:'#fef3c7',fg:'#92400e'},
  H:{bg:'#ffe4e6',fg:'#9f1239'}, C:{bg:'#d1fae5',fg:'#065f46'},
  'W/O':{bg:'#e0e7ff',fg:'#3730a3'}, B:{bg:'#fef9c3',fg:'#854d0e'},
  O:{bg:'#dcfce7',fg:'#166534'}, 'S-W':{bg:'#fef9c3',fg:'#854d0e'},
  'S-B':{bg:'#f3e8ff',fg:'#6b21a8'}, 'S-O':{bg:'#fee2e2',fg:'#991b1b'},
  N:{bg:'#f1f5f9',fg:'#475569'}
};

export const ROW_COLORS = [
  { val:'',  label:'بدون لون',           hex:'',        bg:'#f9fafb' },
  { val:'1', label:'لسه موصلتش',         hex:'#94A3B8', bg:'#f1f5f9' },
  { val:'2', label:'وصلت',               hex:'#60A5FA', bg:'#eff6ff' },
  { val:'3', label:'في انتظار سحب إذن', hex:'#FCD34D', bg:'#fffbeb' },
  { val:'4', label:'تم سحب الإذن',      hex:'#FB923C', bg:'#fff7ed' },
  { val:'5', label:'تحت العمل',          hex:'#A78BFA', bg:'#f5f3ff' },
  { val:'6', label:'خرجت',               hex:'#34D399', bg:'#ecfdf5' },
  { val:'7', label:'مع الناقل',          hex:'#2DD4BF', bg:'#f0fdfa' },
  { val:'8', label:'تم التسليم',         hex:'#4ADE80', bg:'#f0fdf4' },
  { val:'9', label:'مشكلة',              hex:'#F87171', bg:'#fef2f2' },
];

// Excel header → field mapping (Arabic/English)
export const EXCEL_HEADER_MAP = {
  'BL': 'bl', 'BL No': 'bl',
  'Ref': 'ref', 'Reference': 'ref',
  'SL': 'sl',
  'بضاعة': 'goods', 'Goods': 'goods', 'Description': 'goods',
  'عميل': 'client', 'Client': 'client',
  'مورد': 'supplier', 'Supplier': 'supplier',
  'بنك': 'bank', 'Bank': 'bank',
  'حاويات': 'cntr', 'Containers': 'cntr', 'Cntr': 'cntr',
  'مبلغ': 'amount', 'Amount': 'amount', '$': 'amount',
  'ETA': 'eta',
  'تخزين': 'storage', 'Storage': 'storage',
  'وصول': 'rcvd', 'Rcvd': 'rcvd',
  'حالة': 'status', 'Status': 'status',
  'Clearer': 'clearer',
  'ملاحظات': 'comment', 'Comment': 'comment',
};
