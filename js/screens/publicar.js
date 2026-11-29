// Publicar un equipo: fotos, datos, modalidades, precios con tope y depósito.
import * as api from '../api.js';
import { CATEGORIAS, ESTADOS_EQUIPO, MODALIDADES } from '../constants.js';
import { esc, icon, money, toast, errMsg, compressImage } from '../ui.js';
import { invalidate } from './explorar.js';

const MAX_FOTOS = 6;
const MIN_FOTOS = 3;

export async function form(ctx) {
  const html = `<main class="screen">
    <h1 class="h1">Publicar un equipo</h1>
    <form id="f" class="stack" style="gap:18px" novalidate>
      <div class="stack" style="gap:8px">
        <span class="h3">Fotos <span class="small">(mínimo ${MIN_FOTOS}, hasta ${MAX_FOTOS})</span></span>
        <div class="photos" id="photos"></div>
        <span class="hint">Mostralo bien: de frente, de costado y algún detalle. Sin caras de chicos.</span>
      </div>

      <label class="field">Título
        <input id="titulo" maxlength="80" required placeholder="Ej.: Cochecito travel system con huevito">
      </label>

      <label class="field">Categoría
        <select id="categoria" required>
          <option value="">Elegí una categoría</option>
          ${CATEGORIAS.map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}
        </select>
      </label>

      <div class="stack" style="gap:8px">
        <span class="h3">Estado</span>
        <div class="chips" id="estado">${ESTADOS_EQUIPO.map(([k, l]) => `<button type="button" class="chip" data-v="${k}" aria-pressed="${k === 'como_nuevo'}">${l}</button>`).join('')}</div>
      </div>

      <label class="field">Descripción
        <textarea id="desc" maxlength="1000" placeholder="Marca, edad recomendada, qué incluye, cómo está. Ej.: plegado con una mano, hogar sin humo."></textarea>
      </label>

      <div class="stack" style="gap:8px">
        <span class="h3">¿Cómo lo querés compartir?</span>
        <div class="chips" id="mods">${MODALIDADES.map(([k, l]) => `<button type="button" class="chip" data-v="${k}" aria-pressed="${k === 'alquiler'}">${l}</button>`).join('')}</div>
        <span class="hint">Podés elegir más de una.</span>
      </div>

      <label class="field">Valor de un equipo nuevo similar
        <input id="valor" inputmode="numeric" placeholder="$ 0">
        <span class="hint" id="valor-hint">Sirve para el tope del alquiler y para calcular el depósito.</span>
      </label>

      <div class="stack" id="precios" style="gap:10px">
        <div class="between"><span class="h3">Precios del alquiler</span><button type="button" class="chip" id="sug" style="min-height:36px">Usar sugeridos</button></div>
        <div class="grid3">
          <label class="field">Por día<input id="dia" inputmode="numeric" placeholder="$"></label>
          <label class="field">Por semana<input id="sem" inputmode="numeric" placeholder="$"></label>
          <label class="field">Por mes<input id="mes" inputmode="numeric" placeholder="$"></label>
        </div>
        <span class="hint" id="tope">Completá al menos un precio. Ninguno puede superar el valor del equipo nuevo.</span>
      </div>

      <div class="stack" id="dep" style="gap:6px">
        <div class="between"><span class="h3">Depósito</span><strong id="dep-v">30% del valor nuevo</strong></div>
        <input type="range" id="pct" min="10" max="100" step="5" value="30" aria-label="Porcentaje del depósito">
        <span class="hint">Lo deja quien alquila o pide prestado, y se le devuelve al terminar. Para equipos muy caros podés pedir hasta el 100%.</span>
      </div>

      <p class="err" id="error" style="display:none"></p>
      <button class="btn" id="pub">Publicar</button>
      <p class="small" style="text-align:center;color:var(--coral);font-weight:800">Etapa de lanzamiento: publicar no tiene comisión.</p>
    </form>
  </main>`;

  const mount = (r) => {
    const fotos = []; // { blob, url }
    const $ = (s) => r.querySelector(s);
    const num = (s) => Number(($(s).value || '').replace(/\D/g, '')) || 0;
    const fmtInput = (el) => { const n = Number(el.value.replace(/\D/g, '')); el.value = n ? n.toLocaleString('es-AR') : ''; };

    const drawPhotos = () => {
      $('#photos').innerHTML = fotos.map((f, i) => `<div class="slot"><img src="${f.url}" alt="Foto ${i + 1}"><button type="button" data-del="${i}" aria-label="Quitar foto ${i + 1}">${icon('x', 16)}</button></div>`).join('')
        + (fotos.length < MAX_FOTOS ? `<label class="add">${icon('camera', 26)}Agregar<input type="file" accept="image/*" multiple class="sr" id="file"></label>` : '');
      r.querySelectorAll('[data-del]').forEach((b) => b.onclick = () => { URL.revokeObjectURL(fotos[b.dataset.del].url); fotos.splice(Number(b.dataset.del), 1); drawPhotos(); });
      const file = $('#file');
      if (file) file.onchange = async () => {
        for (const f of [...file.files].slice(0, MAX_FOTOS - fotos.length)) {
          try { const blob = await compressImage(f); fotos.push({ blob, url: URL.createObjectURL(blob) }); }
          catch (e) { toast(errMsg(e), 'error'); }
        }
        drawPhotos();
      };
    };
    drawPhotos();

    const single = (box) => box.querySelectorAll('.chip').forEach((b) => b.onclick = () => {
      box.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
    single($('#estado'));
    const mods = () => [...r.querySelectorAll('#mods .chip[aria-pressed="true"]')].map((b) => b.dataset.v);
    const sync = () => {
      const m = mods();
      $('#precios').style.display = m.includes('alquiler') ? 'flex' : 'none';
      $('#dep').style.display = m.includes('alquiler') || m.includes('prestamo') ? 'flex' : 'none';
      $('#valor-hint').textContent = m.includes('alquiler') ? 'Sirve para el tope del alquiler y para calcular el depósito.'
        : m.includes('prestamo') ? 'Sirve para calcular el depósito.'
        : 'Nos sirve para calcular cuánto ahorran las mamás de la comunidad. Un número aproximado alcanza.';
      const v = num('#valor'), pct = Number($('#pct').value);
      $('#dep-v').textContent = pct + '% del valor nuevo' + (v ? ' · ' + money(v * pct / 100) : '');
      $('#tope').textContent = v ? `Tope: el cobro total de un alquiler nunca va a superar ${money(v)}, aunque dure muchos meses.` : 'Completá al menos un precio. Ninguno puede superar el valor del equipo nuevo.';
    };
    r.querySelectorAll('#mods .chip').forEach((b) => b.onclick = () => {
      const on = b.getAttribute('aria-pressed') === 'true';
      if (on && mods().length === 1) return; // al menos una
      b.setAttribute('aria-pressed', String(!on)); sync();
    });
    ['#valor', '#dia', '#sem', '#mes'].forEach((s) => $(s).addEventListener('input', () => { fmtInput($(s)); sync(); }));
    $('#pct').oninput = sync;
    $('#sug').onclick = () => {
      const v = num('#valor');
      if (!v) { toast('Primero cargá el valor del equipo nuevo', 'error'); return; }
      const r100 = (n) => Math.max(100, Math.round(n / 100) * 100);
      $('#dia').value = r100(v * 0.015).toLocaleString('es-AR');
      $('#sem').value = r100(v * 0.06).toLocaleString('es-AR');
      $('#mes').value = r100(v * 0.15).toLocaleString('es-AR');
    };
    sync();

    $('#f').onsubmit = async (ev) => {
      ev.preventDefault();
      const err = $('#error'); err.style.display = 'none';
      const fail = (m) => { err.textContent = m; err.style.display = 'block'; err.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
      const titulo = $('#titulo').value.trim(), categoria = $('#categoria').value;
      const estado = r.querySelector('#estado .chip[aria-pressed="true"]').dataset.v;
      const m = mods(), v = num('#valor'), d = num('#dia'), s = num('#sem'), me = num('#mes');
      if (titulo.length < 3) return fail('Poné un título (mínimo 3 letras).');
      if (!categoria) return fail('Elegí una categoría.');
      if (fotos.length < MIN_FOTOS) return fail(`Agregá al menos ${MIN_FOTOS} fotos: de frente, de costado y algún detalle. Te faltan ${MIN_FOTOS - fotos.length}.`);
      if (!v) return fail('Completá el valor de un equipo nuevo similar.');
      if (m.includes('alquiler')) {
        if (!d && !s && !me) return fail('Para alquilar, completá al menos un precio.');
        if ([d, s, me].some((x) => x > v)) return fail('Un precio supera el valor del equipo nuevo. En Co-madrear un alquiler nunca puede costar más que comprarlo.');
      }
      const btn = $('#pub'); btn.disabled = true; btn.textContent = 'Subiendo fotos…';
      try {
        const urls = [];
        for (const f of fotos) urls.push(await api.uploadFoto(ctx.uid, f.blob));
        btn.textContent = 'Publicando…';
        const rent = m.includes('alquiler');
        const row = await api.publishEquipo({
          proveedora_id: ctx.uid, titulo, categoria, estado, descripcion: $('#desc').value.trim() || null,
          valor_nuevo: v, modalidades: m, fotos: urls, deposito_pct: Number($('#pct').value),
          precio_dia: rent && d ? d : null, precio_semana: rent && s ? s : null, precio_mes: rent && me ? me : null
        });
        fotos.forEach((f) => URL.revokeObjectURL(f.url));
        invalidate();
        await ctx.reloadProfile();
        toast('¡Listo! Tu equipo ya está publicado.');
        ctx.go('/equipo/' + row.id);
      } catch (e2) { fail(errMsg(e2)); btn.disabled = false; btn.textContent = 'Publicar'; }
    };
  };
  return { html, mount };
}
