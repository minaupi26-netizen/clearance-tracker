// ════════════════════════════════════════════════════════════
//  api.js — Google Apps Script API layer
//  القراءة : fetch عادي — GAS بيرجع JSON صح
//  الكتابة : form POST داخل iframe مخفي — بيتجاوز CORS redirect تماماً
// ════════════════════════════════════════════════════════════
import { API_URL } from './config.js';

export async function apiGetAll() {
  const url = API_URL + '?action=read&t=' + Date.now();
  const res  = await fetch(url, { redirect: 'follow' });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); }
  catch(e) { throw new Error('GAS parse error'); }
  if (data && data.error) throw new Error(data.error);
  return Array.isArray(data) ? data : [];
}

// Form POST داخل iframe — بيتجاوز CORS تماماً
export function gasFormPost(params) {
  return new Promise((resolve) => {
    const iframeId = 'gas_iframe_' + Date.now();
    const formId   = 'gas_form_'   + Date.now();

    const iframe = document.createElement('iframe');
    iframe.id    = iframeId;
    iframe.name  = iframeId;
    iframe.style.display = 'none';
    document.body.appendChild(iframe);

    const form   = document.createElement('form');
    form.id      = formId;
    form.method  = 'POST';
    form.action  = API_URL;
    form.target  = iframeId;
    form.style.display = 'none';

    // كل parameter يتحط كـ hidden input
    Object.entries(params).forEach(([k, v]) => {
      const input = document.createElement('input');
      input.type  = 'hidden';
      input.name  = k;
      input.value = String(v);
      form.appendChild(input);
    });

    document.body.appendChild(form);

    // بعد الـ load أو 4 ثواني → نعتبره نجح
    const cleanup = () => {
      setTimeout(() => {
        iframe.remove();
        form.remove();
      }, 500);
      resolve(true);
    };

    iframe.onload = cleanup;
    setTimeout(cleanup, 4000);

    form.submit();
  });
}

export async function apiCreate(row) {
  await gasFormPost({ action: 'create', data: JSON.stringify(row) });
}

export async function apiUpdate(row) {
  await gasFormPost({ action: 'update', data: JSON.stringify(row) });
}

export async function apiDelete(id) {
  await gasFormPost({ action: 'delete', id: String(id) });
}
