// Utilidades de interfaz: escape de texto, formatos, íconos, avisos y fotos.

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const money = (n) => n == null || n === '' ? '' : '$ ' + Math.round(Number(n)).toLocaleString('es-AR');

export const fecha = (d) => {
  if (!d) return '';
  const x = typeof d === 'string' && d.length === 10 ? new Date(d + 'T12:00:00') : new Date(d);
  return x.toLocaleDateString('es-AR', { day: 'numeric', month: 'numeric' });
};
export const hora = (d) => new Date(d).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
export const isoDate = (d) => d.toISOString().slice(0, 10);
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

const P = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  hand: '<path d="M4 5h16v11H9l-5 4z"/><path d="M9 10h6"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  send: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'
};
export const icon = (name, size = 22, extra = '') =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${P[name] || ''}</svg>`;

export const LOGO = `<svg viewBox="0 0 120 120" fill="none" role="img" aria-label="Logo de Re-UPA">
<path d="M60 12a48 48 0 0 1 46 34" stroke="#7E9C7A" stroke-width="7" stroke-linecap="round"/>
<path d="M98 40l8 7 4-10" stroke="#7E9C7A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M108 66a48 48 0 0 1-62 41" stroke="#7E9C7A" stroke-width="7" stroke-linecap="round"/>
<path d="M52 98l-7 10 11 3" stroke="#7E9C7A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M27 92A48 48 0 0 1 40 20" stroke="#7E9C7A" stroke-width="7" stroke-linecap="round"/>
<path d="M33 24l9-5-2-10" stroke="#7E9C7A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M34 62h52c0 14-11 22-26 22s-26-8-26-22z" fill="#E8826A"/>
<path d="M36 62c0-14 10-24 24-24v24" fill="#F3B3A2"/>
<path d="M40 84l-4 8M80 84l4 8" stroke="#E8826A" stroke-width="5" stroke-linecap="round"/>
</svg>`;

export function toast(msg, kind = 'ok') {
  const t = document.createElement('div');
  t.className = 'toast ' + kind;
  t.setAttribute('role', 'status');
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('out'), 3200);
  setTimeout(() => t.remove(), 3700);
}

// Mensaje de error legible (los errores de la base ya vienen en castellano)
export const errMsg = (e) => {
  const m = (e && (e.message || e.error_description)) || String(e);
  if (/Failed to fetch|NetworkError/i.test(m)) return 'No hay conexión. Probá de nuevo en un momento.';
  if (/rate limit/i.test(m)) return 'Demasiados intentos seguidos. Esperá unos minutos y probá de nuevo.';
  return m;
};

// Achica una foto a 1280 px de lado como máximo y la convierte a JPEG
export function compressImage(file, max = 1280, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('No se pudo procesar la foto'))), 'image/jpeg', quality);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('No se pudo leer la foto')); };
    img.src = url;
  });
}

export const initial = (name) => esc((name || '?').trim().charAt(0).toUpperCase());

export const photo = (fotos, cls = 'ph') => fotos && fotos.length
  ? `<img class="${cls}" src="${esc(fotos[0])}" alt="" loading="lazy">`
  : `<div class="${cls} ph-empty">${icon('camera', 34)}</div>`;

export const stars = (avg, count) => count
  ? `<span class="stars">★ ${avg.toFixed(1).replace('.', ',')} <small>(${count})</small></span>`
  : '<span class="stars muted">Sin reseñas aún</span>';
