// Pedidos: categoría de una lista + detalle libre; ofertas de otras mamás.
import * as api from '../api.js';
import { CATEGORIAS_PEDIDO, MODALIDADES, modalidadesTxt, label } from '../constants.js';
import { esc, icon, toast, errMsg, initial } from '../ui.js';

const MODS = [['prestamo', 'Préstamo'], ['alquiler', 'Alquiler'], ['regalo', 'Regalo']];
const RADIO = 3;
const st = { cat: '', mods: new Set(['prestamo']), detalle: '' };

export async function list(ctx) {
  const p = ctx.perfil;
  const [cerca, mios, ofertas, equipos] = await Promise.all([
    api.pedidosCercanos(p.lat_aprox, p.lng_aprox, RADIO), api.myPedidos(ctx.uid), api.myOfertas(ctx.uid), api.myEquipos(ctx.uid)
  ]);
  const ofrecidos = new Set(ofertas.map((o) => o.pedido_id));
  const ajenos = cerca.filter((x) => x.autora_id !== ctx.uid);
  const oferentes = await api.profilesByIds(mios.flatMap((m) => m.ofertas_pedido.map((o) => o.oferente_id)));
  const disponibles = equipos.filter((e) => e.disponible);
  // Pedidos viejos guardaban una sola modalidad (o ninguna = cualquiera)
  const modTxt = (x) => modalidadesTxt(x.modalidades?.length ? x.modalidades : x.modalidad ? [x.modalidad] : []);

  const html = `<main class="screen">
    <h1 class="h1">Pedí lo que necesitás</h1>
    <form id="f" class="card" style="gap:12px">
      <span class="h3">¿Qué estás buscando?</span>
      <div class="chips" id="cats">${CATEGORIAS_PEDIDO.map(([k, l]) => `<button type="button" class="chip" data-v="${k}" aria-pressed="${st.cat === k}">${l}</button>`).join('')}</div>
      <label class="field">Contá un poco más (opcional)
        <input id="det" maxlength="300" value="${esc(st.detalle)}" placeholder="Ej.: talle 6 a 9 meses, para invierno">
      </label>
      <span class="h3">¿Cómo lo preferís?</span>
      <div class="chips" id="mods">${MODS.map(([k, l]) => `<button type="button" class="chip" data-v="${k}" aria-pressed="${st.mods.has(k)}">${l}</button>`).join('')}</div>
      <span class="hint">Podés elegir más de una. Si marcás las tres, te sirve de cualquier forma.</span>
      <button class="btn" id="b" ${st.cat ? '' : 'disabled'}>Avisar a las mamás cerca</button>
      <p class="small">Las mamás a menos de ${RADIO} km ven tu pedido y pueden ofrecerte lo suyo.</p>
    </form>

    ${mios.length ? `<h2 class="h3">Mis pedidos</h2>${mios.map((m) => `<div class="card">
      <div class="between"><strong>Busco: ${esc(label(CATEGORIAS_PEDIDO, m.categoria))}</strong><span class="tag fund">${m.ofertas_pedido.length ? m.ofertas_pedido.length + ' oferta' + (m.ofertas_pedido.length > 1 ? 's' : '') : 'Esperando ofertas'}</span></div>
      ${m.detalle ? `<p>${esc(m.detalle)}</p>` : ''}
      <span class="small">${modTxt(m)}</span>
      ${m.ofertas_pedido.map((o) => `<div class="row" style="background:var(--sage-xl);border-radius:12px;padding:8px 10px">
        <span class="avatar" style="width:36px;height:36px;font-size:15px">${initial(oferentes[o.oferente_id]?.nombre_visible)}</span>
        <span style="flex:1;font-weight:700">${esc(oferentes[o.oferente_id]?.nombre_visible || 'Una mamá')} tiene uno</span>
        ${o.equipo_id ? `<a class="btn sm" style="width:auto" href="#/equipo/${esc(o.equipo_id)}">Ver</a>` : ''}
      </div>`).join('')}
      <button class="link" data-close="${m.id}">Ya lo conseguí, cerrar pedido</button>
    </div>`).join('')}` : ''}

    <h2 class="h3">Pedidos cerca tuyo</h2>
    ${ajenos.length ? ajenos.map((q) => `<div class="card">
      <div class="row">
        <span class="avatar">${initial(q.nombre_visible)}</span>
        <div class="stack" style="gap:1px;flex:1">
          <strong>${esc(q.nombre_visible)} busca: ${esc(label(CATEGORIAS_PEDIDO, q.categoria))}</strong>
          <span class="small">${modTxt(q)} · a ${String(q.distancia_km).replace('.', ',')} km</span>
        </div>
      </div>
      ${q.detalle ? `<p>${esc(q.detalle)}</p>` : ''}
      ${ofrecidos.has(q.id) ? `<span class="tag ok" style="align-self:flex-start">${icon('check', 14)} Ofrecido · le va a aparecer tu equipo</span>`
        : disponibles.length ? `<div class="stack offer" data-id="${q.id}" style="gap:8px">
            <label class="field">Elegí cuál ofrecer
              <select>${disponibles.map((e) => `<option value="${e.id}">${esc(e.titulo)}</option>`).join('')}</select>
            </label>
            <button class="btn sm">Tengo uno, ofrecer</button></div>`
        : `<a class="btn sm sec" href="#/publicar">Tengo uno: publicarlo para ofrecerlo</a>`}
    </div>`).join('') : `<div class="empty">${icon('hand', 36)}<p class="small">No hay pedidos abiertos cerca tuyo por ahora.</p></div>`}
  </main>`;

  const mount = (r) => {
    const b = r.querySelector('#b');
    const det = r.querySelector('#det');
    det.oninput = () => { st.detalle = det.value; };
    r.querySelectorAll('#cats .chip').forEach((c) => c.onclick = () => {
      st.cat = c.dataset.v;
      r.querySelectorAll('#cats .chip').forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      b.disabled = false;
    });
    r.querySelectorAll('#mods .chip').forEach((c) => c.onclick = () => {
      const k = c.dataset.v;
      if (st.mods.has(k)) { if (st.mods.size === 1) return; st.mods.delete(k); } // al menos una
      else st.mods.add(k);
      c.setAttribute('aria-pressed', String(st.mods.has(k)));
    });
    r.querySelector('#f').onsubmit = async (e) => {
      e.preventDefault();
      if (!st.cat) return;
      b.disabled = true;
      try {
        const modalidades = MODALIDADES.map(([k]) => k).filter((k) => st.mods.has(k));
        await api.createPedido({ autora_id: ctx.uid, categoria: st.cat, detalle: st.detalle.trim() || null,
          modalidades, modalidad: modalidades.length === 1 ? modalidades[0] : null });
        st.cat = ''; st.detalle = '';
        toast('¡Pedido publicado! Te avisamos cuando alguien te ofrezca.');
        ctx.refresh();
      } catch (err) { toast(errMsg(err), 'error'); b.disabled = false; }
    };
    r.querySelectorAll('.offer').forEach((o) => {
      const btn = o.querySelector('button');
      btn.onclick = async () => {
        btn.disabled = true;
        try { await api.offer(o.dataset.id, ctx.uid, o.querySelector('select').value); toast('¡Ofrecido! Ella va a poder ver tu equipo y escribirte.'); ctx.refresh(); }
        catch (err) { toast(errMsg(err), 'error'); btn.disabled = false; }
      };
    });
    r.querySelectorAll('[data-close]').forEach((x) => x.onclick = async () => {
      x.disabled = true;
      try { await api.closePedido(x.dataset.close); toast('¡Qué bueno! Pedido cerrado.'); ctx.refresh(); }
      catch (err) { toast(errMsg(err), 'error'); x.disabled = false; }
    });
  };
  return { html, mount };
}
