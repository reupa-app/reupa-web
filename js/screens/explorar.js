// Explorar: una tarjeta por equipo, de lo más cercano a lo más lejano. Descartar o "me interesa".
import * as api from '../api.js';
import { CATEGORIAS, ESTADOS_EQUIPO, edadTxt, label } from '../constants.js';
import { RADIO_DEFAULT } from '../config.js';
import { esc, icon, money, photo } from '../ui.js';

const st = { cat: '', mod: '', radio: RADIO_DEFAULT, idx: 0, items: null, key: '', impacto: null, impactoBarrio: null };
const MODS = [['', 'Todo'], ['alquiler', 'Alquiler'], ['prestamo', 'Préstamo'], ['regalo', 'Regalo'], ['venta', 'Venta']];

const priceLine = (e) => {
  const parts = [];
  if (e.modalidades.includes('alquiler')) {
    if (e.precio_dia) parts.push(money(e.precio_dia) + '/día');
    if (e.precio_semana) parts.push(money(e.precio_semana) + '/sem');
    if (e.precio_mes) parts.push(money(e.precio_mes) + '/mes');
  }
  if (e.modalidades.includes('venta') && e.precio_venta) parts.push('Venta ' + money(e.precio_venta));
  if (e.modalidades.includes('prestamo')) parts.push('Préstamo gratis');
  if (e.modalidades.includes('regalo')) parts.push('Regalo');
  return parts.join(' · ');
};
// 0,8 km · 12 km · 1.250 km
const distTxt = (km) => (km < 10 ? String(km).replace('.', ',') : Math.round(km).toLocaleString('es-AR')) + ' km';
const modTag = (mods) => mods.map((m) => `<span class="tag ${m}">${label(MODS, m)}</span>`).join(' ');

export async function list(ctx) {
  const p = ctx.perfil;
  const key = [st.cat, st.radio, p.lat_aprox, p.lng_aprox].join('|');
  if (st.key !== key || !st.items) {
    const [otros, mios] = await Promise.all([
      api.nearby(p.lat_aprox, p.lng_aprox, st.radio, st.cat),
      api.myEquipos(ctx.uid).catch(() => [])
    ]);
    // Tus propios equipos publicados (no pausados) también aparecen, primero y marcados "Tuyo"
    const propios = mios.filter((e) => e.disponible && (!st.cat || e.categoria === st.cat))
      .map((e) => ({ ...e, tuyo: true, nombre_visible: p.nombre_visible, barrio: p.barrio }));
    st.items = [...propios, ...otros];
    st.key = key; st.idx = 0;
  }
  if (st.impactoBarrio !== p.barrio) {
    st.impacto = await api.impacto(p.barrio).catch(() => null);
    st.impactoBarrio = p.barrio;
  }
  const imp = st.impacto;
  // Solo para administradoras: números de la prueba, siempre frescos
  const nums = p.admin ? await api.numerosPrueba().catch(() => null) : null;
  const items = st.mod ? st.items.filter((x) => x.modalidades.includes(st.mod)) : st.items;
  const it = items[st.idx];
  const todas = !(st.radio > 0);
  const cats = [['', 'Todos'], ...CATEGORIAS];

  const card = it ? `
    <a class="swipe" href="#/equipo/${esc(it.id)}">
      <div class="pic">${photo(it.fotos)}
        <span class="tag dist">${it.tuyo ? 'Tuyo' : 'a ' + distTxt(it.distancia_km)}</span>
      </div>
      <div class="body">
        <div class="row" style="gap:6px;flex-wrap:wrap">${modTag(it.modalidades)}<span class="tag gray">${esc(label(ESTADOS_EQUIPO, it.estado))}</span></div>
        <h2 class="h2">${esc(it.titulo)}</h2>
        ${it.marca || edadTxt(it.edad_desde_meses, it.edad_hasta_meses) ? `<p class="small" style="font-weight:700">${esc([it.marca, edadTxt(it.edad_desde_meses, it.edad_hasta_meses)].filter(Boolean).join(' · '))}</p>` : ''}
        <p style="font-weight:800;color:var(--ink2)">${esc(priceLine(it))}</p>
        <p class="small">${esc(it.nombre_visible)}${it.barrio ? ' · ' + esc(it.barrio) : ''}</p>
      </div>
    </a>
    <div class="actions">
      <button class="act" id="skip" aria-label="Descartar">${icon('x', 28)}</button>
      ${it.tuyo ? `<a class="act like" href="#/publicar/${esc(it.id)}" aria-label="Editar tu publicación">${icon('edit', 28)}</a>`
        : `<a class="act like" href="#/equipo/${esc(it.id)}" aria-label="Me interesa">${icon('heart', 28)}</a>`}
    </div>
    ${it.tuyo ? '<p class="small" style="text-align:center">Es tu publicación: así la ven las demás mamás.</p>' : ''}
    <p class="small" style="text-align:center">${st.idx + 1} de ${items.length} ${todas ? 'publicados' : 'cerca tuyo'}</p>`
    : `<div class="empty">
        ${icon('search', 40)}
        <h2 class="h2">${items.length ? (todas ? '¡Ya viste todo lo publicado!' : '¡Ya viste todo lo cercano!') : (todas ? 'Todavía no hay equipos publicados' : 'Todavía no hay equipos acá')}</h2>
        <p class="small">${items.length ? (todas ? 'Volvé a verlos o probá otra categoría.' : 'Volvé a verlos o ampliá la distancia.') : (todas ? 'Probá con otra categoría u otra modalidad. Y si tenés algo que tu bebé ya no usa, ¡publicalo!' : 'Probá con más distancia, otra categoría u otra modalidad. Y si tenés algo que tu bebé ya no usa, ¡publicalo!')}</p>
        ${items.length ? '<button class="btn sec sm" id="again">Ver de nuevo</button>' : ''}
        <a class="btn sm" href="#/publicar">Publicar un equipo</a>
      </div>`;

  const panel = nums ? `<a class="card admin-nums" href="#/explorar" id="nums" title="Tocá para actualizar">
      <span class="admin-title">📊 Tu prueba · solo lo ves vos</span>
      <div class="admin-grid">
        <div><strong>${nums.registradas}</strong><span>registradas</span></div>
        <div><strong>${nums.mamas_que_publicaron}</strong><span>publicaron</span></div>
        <div><strong>${nums.equipos_publicados}</strong><span>equipos</span></div>
        <div><strong>${nums.pedidos_de_equipos}</strong><span>pedidos</span></div>
        <div><strong>${nums.concretados}</strong><span>concretados</span></div>
        <div><strong>${nums.busquedas_publicadas}</strong><span>búsquedas</span></div>
        <div><strong>${nums.agradecimientos}</strong><span>gracias</span></div>
        <div class="${Number(nums.reportes_nuevos) ? 'alert' : ''}"><strong>${nums.reportes_nuevos}</strong><span>reportes nuevos</span></div>
      </div>
    </a>` : '';

  const html = `<main class="screen">
    ${panel}
    <div class="between">
      <h1 class="h1">${todas ? 'Equipos publicados' : 'Cerca tuyo'}</h1>
      <label class="sr" for="radio">Distancia</label>
      <select id="radio" class="input" style="width:auto;height:44px;font-weight:700">
        <option value="0" ${todas ? 'selected' : ''}>Todas las distancias</option>
        ${[2, 5, 10, 20].map((k) => `<option value="${k}" ${st.radio === k ? 'selected' : ''}>hasta ${k} km</option>`).join('')}
      </select>
    </div>
    ${imp && Number(imp.equipos_reutilizados) > 0 ? `<div class="info">${icon('leaf', 20)}<span><strong>En ${esc(p.barrio)}:</strong> ${imp.equipos_reutilizados} ${Number(imp.equipos_reutilizados) === 1 ? 'equipo reutilizado' : 'equipos reutilizados'} y ${money(imp.ahorro)} ahorrados entre mamás (estimado).</span></div>` : ''}
    <div class="chips scroll" role="group" aria-label="Modalidad">
      ${MODS.map(([k, l]) => `<button class="chip" data-mod="${k}" aria-pressed="${st.mod === k}">${l}</button>`).join('')}
    </div>
    <div class="chips scroll" role="group" aria-label="Categorías">
      ${cats.map(([k, l]) => `<button class="chip" data-cat="${k}" aria-pressed="${st.cat === k}">${esc(l)}</button>`).join('')}
    </div>
    ${card}
  </main>`;

  const mount = (r) => {
    r.querySelectorAll('[data-cat]').forEach((b) => b.onclick = () => { st.cat = b.dataset.cat; ctx.refresh(); });
    r.querySelectorAll('[data-mod]').forEach((b) => b.onclick = () => { st.mod = b.dataset.mod; st.idx = 0; ctx.refresh(); });
    r.querySelector('#radio').onchange = (e) => { st.radio = Number(e.target.value); ctx.refresh(); };
    const s = r.querySelector('#skip'); if (s) s.onclick = () => { st.idx++; ctx.refresh(); };
    const n = r.querySelector('#nums'); if (n) n.onclick = (e) => { e.preventDefault(); ctx.refresh(); };
    const a = r.querySelector('#again'); if (a) a.onclick = () => { st.idx = 0; ctx.refresh(); };
  };
  return { html, mount };
}

// Para refrescar después de publicar
export const invalidate = () => { st.items = null; st.impactoBarrio = null; };
