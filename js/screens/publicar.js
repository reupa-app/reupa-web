// Publicar o editar un equipo: fotos, datos, modalidades, precios con tope y depósito.
import * as api from '../api.js';
import { CATEGORIAS, ESTADOS_EQUIPO, MODALIDADES, CARACTERISTICAS, CARACTERISTICAS_GENERALES, GUIA_FOTOS, EDADES } from '../constants.js';
import { esc, icon, money, toast, errMsg, compressImage } from '../ui.js';
import { invalidate } from './explorar.js';

const MAX_FOTOS = 6;
const MIN_FOTOS = 3;

export async function form(ctx, id) {
  // Con id: editar una publicación propia
  let e = null;
  if (id) {
    e = await api.getEquipo(id);
    if (!e || e.proveedora_id !== ctx.uid) {
      return { html: `<main class="screen center"><div class="empty"><h2 class="h2">No encontramos esta publicación</h2><a class="btn sm" href="#/perfil">Ir a mi perfil</a></div></main>` };
    }
  }
  const html = `<main class="screen">
    ${e ? `<div class="row"><a class="round" href="#/equipo/${esc(e.id)}" aria-label="Volver">${icon('back')}</a><h1 class="h1">Editar publicación</h1></div>`
      : '<h1 class="h1">Publicar un equipo</h1>'}
    <form id="f" class="stack" style="gap:18px" novalidate>
      <div class="stack" style="gap:8px">
        <span class="h3">Fotos <span class="small">(mínimo ${MIN_FOTOS}, hasta ${MAX_FOTOS})</span></span>
        <div class="photos" id="photos"></div>
        <span class="hint" id="guia">Mostralo bien: de frente, de costado y algún detalle. Luz natural, fondo liso, fotos propias. Sin caras de chicos.</span>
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

      <div class="grid2">
        <label class="field">Marca<input id="marca" maxlength="60" placeholder="Ej.: Avanti"></label>
        <label class="field">Modelo<input id="modelo" maxlength="60" placeholder="Opcional"></label>
      </div>

      <div class="stack" style="gap:8px">
        <span class="h3">¿Para qué edad?</span>
        <div class="grid2">
          <label class="field">Desde<select id="edad-d"><option value="">—</option>${EDADES.map(([m, l]) => `<option value="${m}">${l}</option>`).join('')}</select></label>
          <label class="field">Hasta<select id="edad-h"><option value="">—</option>${EDADES.filter(([m]) => m > 0).map(([m, l]) => `<option value="${m}">${l}</option>`).join('')}</select></label>
        </div>
      </div>

      <div class="stack" id="butaca" style="gap:10px;display:none">
        <span class="h3">Seguridad de la butaca</span>
        <div class="grid2">
          <label class="field">Fecha de fabricación<input type="month" id="fab"><span class="hint">Está en la etiqueta.</span></label>
          <label class="field">Vence<input type="month" id="venc"><span class="hint">Si la etiqueta lo dice.</span></label>
        </div>
        <label class="check"><input type="checkbox" id="choques"><span>Declaro que esta butaca <strong>nunca tuvo un choque</strong>, ni siquiera uno leve.</span></label>
      </div>

      <div class="stack" style="gap:8px">
        <span class="h3">Lo que ofrece este equipo</span>
        <div class="chips" id="carac"></div>
        <span class="hint">Tocá todo lo que tenga. Aparece en tu publicación y ayuda a que te encuentren.</span>
      </div>

      <div class="stack" style="gap:8px">
        <span class="h3">Estado</span>
        <div class="chips" id="estado">${ESTADOS_EQUIPO.map(([k, l]) => `<button type="button" class="chip" data-v="${k}" aria-pressed="${k === 'como_nuevo'}">${l}</button>`).join('')}</div>
      </div>

      <label class="field">Descripción
        <textarea id="desc" maxlength="1000" placeholder="Qué incluye, cuánto se usó, cómo está. Si tiene algún detalle, contalo: suma confianza."></textarea>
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

      <label class="field" id="venta-box">Precio de venta
        <input id="pventa" inputmode="numeric" placeholder="$">
        <span class="hint" id="venta-hint">Nunca puede ser más que un equipo nuevo similar.</span>
      </label>

      <div class="stack" id="dep" style="gap:6px">
        <div class="between"><span class="h3">Depósito</span><strong id="dep-v">30% del valor nuevo</strong></div>
        <input type="range" id="pct" min="10" max="100" step="5" value="30" aria-label="Porcentaje del depósito">
        <span class="hint">Lo deja quien alquila o pide prestado, y se le devuelve al terminar. Para equipos muy caros podés pedir hasta el 100%.</span>
      </div>

      <p class="err" id="error" style="display:none"></p>
      <button class="btn" id="pub">${e ? 'Guardar cambios' : 'Publicar'}</button>
      ${e ? '' : '<p class="small" style="text-align:center;color:var(--coral);font-weight:800">Etapa de lanzamiento: publicar no tiene comisión.</p>'}
    </form>
  </main>`;

  const mount = (r) => {
    const fotos = (e?.fotos || []).map((url) => ({ url })); // { blob, url } nuevas · { url } ya subidas
    const $ = (s) => r.querySelector(s);
    const num = (s) => Number(($(s).value || '').replace(/\D/g, '')) || 0;
    const fmtInput = (el) => { const n = Number(el.value.replace(/\D/g, '')); el.value = n ? n.toLocaleString('es-AR') : ''; };

    const drawPhotos = () => {
      $('#photos').innerHTML = fotos.map((f, i) => `<div class="slot"><img src="${f.url}" alt="Foto ${i + 1}"><button type="button" data-del="${i}" aria-label="Quitar foto ${i + 1}">${icon('x', 16)}</button></div>`).join('')
        + (fotos.length < MAX_FOTOS ? `<label class="add">${icon('camera', 26)}Agregar<input type="file" accept="image/*" multiple class="sr" id="file"></label>` : '');
      r.querySelectorAll('[data-del]').forEach((b) => b.onclick = () => { const f = fotos[b.dataset.del]; if (f.blob) URL.revokeObjectURL(f.url); fotos.splice(Number(b.dataset.del), 1); drawPhotos(); });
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

    const elegidas = new Set();

    // Editar: completar el formulario con lo que ya estaba publicado
    if (e) {
      const setNum = (s, n) => { $(s).value = Number(n) ? Math.round(Number(n)).toLocaleString('es-AR') : ''; };
      const mes = (d) => (d ? String(d).slice(0, 7) : '');
      $('#titulo').value = e.titulo || '';
      $('#categoria').value = e.categoria || '';
      $('#marca').value = e.marca || '';
      $('#modelo').value = e.modelo || '';
      $('#edad-d').value = e.edad_desde_meses ?? '';
      $('#edad-h').value = e.edad_hasta_meses ?? '';
      $('#fab').value = mes(e.fecha_fabricacion);
      $('#venc').value = mes(e.fecha_vencimiento);
      $('#choques').checked = !!e.sin_choques;
      $('#desc').value = e.descripcion || '';
      (e.caracteristicas || []).forEach((k) => elegidas.add(k));
      if (r.querySelector(`#estado .chip[data-v="${e.estado}"]`)) {
        r.querySelectorAll('#estado .chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === e.estado)));
      }
      const mm = (e.modalidades || []).filter((m) => r.querySelector(`#mods .chip[data-v="${m}"]`));
      if (mm.length) r.querySelectorAll('#mods .chip').forEach((b) => b.setAttribute('aria-pressed', String(mm.includes(b.dataset.v))));
      setNum('#valor', e.valor_nuevo);
      setNum('#dia', e.precio_dia); setNum('#sem', e.precio_semana); setNum('#mes', e.precio_mes);
      setNum('#pventa', e.precio_venta);
      if (e.deposito_pct != null) $('#pct').value = e.deposito_pct;
    }
    const drawCarac = () => {
      const cat = $('#categoria').value;
      const lista = [...(CARACTERISTICAS[cat] || []), ...CARACTERISTICAS_GENERALES];
      [...elegidas].forEach((k) => { if (!lista.some(([x]) => x === k)) elegidas.delete(k); });
      $('#carac').innerHTML = lista.map(([k, l]) => `<button type="button" class="chip" data-c="${k}" aria-pressed="${elegidas.has(k)}">${esc(l)}</button>`).join('');
      r.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => {
        const k = b.dataset.c;
        if (elegidas.has(k)) elegidas.delete(k); else elegidas.add(k);
        b.setAttribute('aria-pressed', String(elegidas.has(k)));
      });
      $('#butaca').style.display = ['butaca', 'huevito'].includes(cat) ? 'flex' : 'none';
      $('#guia').textContent = (GUIA_FOTOS[cat] ? 'Fotos sugeridas: ' + GUIA_FOTOS[cat] + ' ' : '') + 'Luz natural, fondo liso, fotos propias. Sin caras de chicos.';
    };
    $('#categoria').onchange = drawCarac;
    drawCarac();
    const mods = () => [...r.querySelectorAll('#mods .chip[aria-pressed="true"]')].map((b) => b.dataset.v);
    const sync = () => {
      const m = mods();
      $('#precios').style.display = m.includes('alquiler') ? 'flex' : 'none';
      $('#dep').style.display = m.includes('alquiler') || m.includes('prestamo') ? 'flex' : 'none';
      $('#venta-box').style.display = m.includes('venta') ? 'flex' : 'none';
      $('#valor-hint').textContent = m.includes('alquiler') ? 'Sirve para el tope del alquiler y para calcular el depósito.'
        : m.includes('prestamo') ? 'Sirve para calcular el depósito.'
        : m.includes('venta') ? 'Sirve para el tope: en Co-madrear nada se vende más caro que nuevo.'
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
    ['#valor', '#dia', '#sem', '#mes', '#pventa'].forEach((s) => $(s).addEventListener('input', () => { fmtInput($(s)); sync(); }));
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
      const m = mods(), v = num('#valor'), d = num('#dia'), s = num('#sem'), me = num('#mes'), pv = num('#pventa');
      if (titulo.length < 3) return fail('Poné un título (mínimo 3 letras).');
      if (!categoria) return fail('Elegí una categoría.');
      const ed = $('#edad-d').value, eh = $('#edad-h').value;
      if (ed !== '' && eh !== '' && Number(eh) < Number(ed)) return fail('La edad "hasta" tiene que ser mayor que la edad "desde".');
      const esButaca = ['butaca', 'huevito'].includes(categoria);
      const fab = $('#fab').value, venc = $('#venc').value;
      if (esButaca) {
        if (!fab) return fail('Completá la fecha de fabricación de la butaca. Está en la etiqueta.');
        if (fab > new Date().toISOString().slice(0, 7)) return fail('La fecha de fabricación no puede ser futura.');
        if (venc && venc < new Date().toISOString().slice(0, 7)) return fail('Esta butaca está vencida. Por seguridad no se puede publicar.');
        if (!$('#choques').checked) return fail('Solo se pueden publicar butacas que nunca tuvieron un choque.');
      }
      if (fotos.length < MIN_FOTOS) return fail(`Agregá al menos ${MIN_FOTOS} fotos: de frente, de costado y algún detalle. Te faltan ${MIN_FOTOS - fotos.length}.`);
      if (!v) return fail('Completá el valor de un equipo nuevo similar.');
      if (m.includes('alquiler')) {
        if (!d && !s && !me) return fail('Para alquilar, completá al menos un precio.');
        if ([d, s, me].some((x) => x > v)) return fail('Un precio supera el valor del equipo nuevo. En Co-madrear un alquiler nunca puede costar más que comprarlo.');
      }
      if (m.includes('venta')) {
        if (!pv) return fail('Para vender, completá el precio de venta.');
        if (pv > v) return fail('El precio de venta supera el valor de un equipo nuevo. En Co-madrear nada se vende más caro que nuevo.');
      }
      const btn = $('#pub'); btn.disabled = true;
      if (fotos.some((f) => f.blob)) btn.textContent = 'Subiendo fotos…';
      try {
        const urls = [];
        for (const f of fotos) urls.push(f.blob ? await api.uploadFoto(ctx.uid, f.blob) : f.url);
        btn.textContent = e ? 'Guardando…' : 'Publicando…';
        const rent = m.includes('alquiler');
        const campos = {
          titulo, categoria, estado, descripcion: $('#desc').value.trim() || null,
          valor_nuevo: v, modalidades: m, fotos: urls, deposito_pct: Number($('#pct').value),
          precio_dia: rent && d ? d : null, precio_semana: rent && s ? s : null, precio_mes: rent && me ? me : null,
          marca: $('#marca').value.trim() || null, modelo: $('#modelo').value.trim() || null,
          edad_desde_meses: ed === '' ? null : Number(ed), edad_hasta_meses: eh === '' ? null : Number(eh),
          caracteristicas: [...elegidas],
          precio_venta: m.includes('venta') ? pv : null,
          fecha_fabricacion: esButaca && fab ? fab + '-01' : null,
          fecha_vencimiento: esButaca && venc ? venc + '-01' : null,
          sin_choques: esButaca ? true : null
        };
        let equipoId;
        if (e) {
          await api.editEquipo(e.id, campos);
          equipoId = e.id;
        } else {
          equipoId = (await api.publishEquipo({ proveedora_id: ctx.uid, ...campos })).id;
        }
        fotos.forEach((f) => { if (f.blob) URL.revokeObjectURL(f.url); });
        invalidate();
        await ctx.reloadProfile();
        toast(e ? 'Cambios guardados.' : '¡Listo! Tu equipo ya está publicado.');
        ctx.go('/equipo/' + equipoId);
      } catch (e2) { fail(errMsg(e2)); btn.disabled = false; btn.textContent = e ? 'Guardar cambios' : 'Publicar'; }
    };
  };
  return { html, mount };
}
