// Mis reservas: lo que pedí y lo que compartí, con sus estados y reseñas.
import * as api from '../api.js';
import { ESTADOS_RESERVA, MODALIDADES, label } from '../constants.js';
import { esc, icon, money, toast, errMsg, photo, fecha } from '../ui.js';

const st = { tab: 'asked' };
const TAG = { pendiente: 'warn', aceptada: 'ok', en_curso: 'ok', finalizada: 'gray', rechazada: 'bad', cancelada: 'gray' };

export async function list(ctx) {
  const [all, reviews, gracias] = await Promise.all([api.myReservas(), api.myReviews(ctx.uid), api.myAgradecimientos(ctx.uid).catch(() => [])]);
  const reviewed = new Set(reviews.map((x) => x.reserva_id));
  const thanked = new Set(gracias.map((x) => x.reserva_id));
  const asked = all.filter((r) => r.solicitante_id === ctx.uid);
  const shared = all.filter((r) => r.proveedora_id === ctx.uid);
  const rows = st.tab === 'asked' ? asked : shared;
  const profs = await api.profilesByIds(rows.map((r) => (st.tab === 'asked' ? r.proveedora_id : r.solicitante_id)));
  const pendingShared = shared.filter((r) => r.estado === 'pendiente').length;

  const card = (r) => {
    const who = profs[st.tab === 'asked' ? r.proveedora_id : r.solicitante_id]?.nombre_visible || 'Mamá Co-madrear';
    const isProv = st.tab === 'shared';
    const when = r.fecha_fin ? `del ${fecha(r.fecha_inicio)} al ${fecha(r.fecha_fin)}` : `desde el ${fecha(r.fecha_inicio)}`;
    const btns = [];
    if (isProv && r.estado === 'pendiente') btns.push(['rechazada', 'Rechazar', 'light'], ['aceptada', 'Aceptar', '']);
    if (isProv && r.estado === 'aceptada') btns.push([['regalo', 'venta'].includes(r.modalidad) ? 'finalizada' : 'en_curso', 'Ya lo entregué', '']);
    if (isProv && r.estado === 'en_curso') btns.push(['finalizada', 'Confirmar devolución', '']);
    if (!isProv && ['pendiente', 'aceptada'].includes(r.estado)) btns.push(['cancelada', 'Cancelar solicitud', 'light']);
    const canReview = r.estado === 'finalizada' && !reviewed.has(r.id);
    const canThank = !isProv && ['aceptada', 'en_curso', 'finalizada'].includes(r.estado) && !thanked.has(r.id);
    return `<div class="card">
      <div class="row" style="align-items:flex-start">
        <div class="thumb">${photo(r.equipos?.fotos)}</div>
        <div class="stack" style="gap:3px;flex:1;min-width:0">
          <strong>${esc(r.equipos?.titulo || 'Equipo')}</strong>
          <span class="small">${label(MODALIDADES, r.modalidad)} ${isProv ? 'para' : 'de'} ${esc(who)} · ${when}</span>
          ${r.modalidad === 'venta' ? `<span class="small" style="font-weight:700">${money(r.precio_total)}</span>`
        : r.modalidad !== 'regalo' ? `<span class="small" style="font-weight:700">${r.precio_total > 0 ? money(r.precio_total) + ' · ' : ''}Depósito ${money(r.deposito)}</span>` : ''}
        </div>
        <span class="tag ${TAG[r.estado]}">${ESTADOS_RESERVA[r.estado]}</span>
      </div>
      ${btns.length ? `<div class="grid2" style="${btns.length === 1 ? 'grid-template-columns:1fr' : ''}">${btns.map(([e, l, k]) =>
        `<button class="btn sm ${k}" data-id="${r.id}" data-estado="${e}">${l}</button>`).join('')}</div>` : ''}
      ${canReview ? `<form class="stack review" data-id="${r.id}" data-to="${isProv ? r.solicitante_id : r.proveedora_id}" style="background:var(--coral-l);border-radius:12px;padding:10px 12px;gap:8px">
        <span style="font-weight:800;color:var(--coral-ink)">¿Cómo fue con ${esc(who)}?</span>
        <div class="row" style="gap:6px" role="radiogroup" aria-label="Puntaje">${[1, 2, 3, 4, 5].map((n) =>
          `<button type="button" class="round" data-star="${n}" aria-label="${n} de 5" style="border-radius:10px;color:var(--coral)">${icon('star', 24)}</button>`).join('')}</div>
        <input class="input" name="c" maxlength="500" placeholder="Un comentario (opcional)">
        <button class="btn sm coral" disabled>Publicar reseña</button>
      </form>` : ''}
      ${canThank ? `<form class="stack thank" data-id="${r.id}" style="background:var(--coral-l);border-radius:12px;padding:10px 12px;gap:8px">
        <span style="font-weight:800;color:var(--coral-ink)">Dejale un gracias a ${esc(who)}</span>
        <input class="input" name="t" maxlength="300" required placeholder="Se publica en el muro de la comunidad">
        <button class="btn sm coral">Publicar agradecimiento</button>
      </form>` : ''}
      ${r.estado === 'finalizada' && reviewed.has(r.id) ? '<span class="small" style="font-weight:700;color:var(--ink2)">¡Gracias! Ya dejaste tu reseña.</span>' : ''}
      ${r.conversacion_id ? `<a class="link" href="#/chat/${esc(r.conversacion_id)}">Abrir el chat con ${esc(who)}</a>` : ''}
    </div>`;
  };

  const html = `<main class="screen">
    <h1 class="h1">Mis reservas</h1>
    <div class="seg" role="tablist" aria-label="Tipo de reserva">
      <button role="tab" data-tab="asked" aria-selected="${st.tab === 'asked'}">Lo que pedí</button>
      <button role="tab" data-tab="shared" aria-selected="${st.tab === 'shared'}">Lo que compartí${pendingShared ? ` (${pendingShared})` : ''}</button>
    </div>
    ${rows.length ? rows.map(card).join('') : `<div class="empty">${icon('cal', 40)}
      <h2 class="h2">${st.tab === 'asked' ? 'Todavía no pediste nada' : 'Todavía nadie te pidió un equipo'}</h2>
      <a class="btn sm" href="#/${st.tab === 'asked' ? 'explorar' : 'publicar'}">${st.tab === 'asked' ? 'Explorar equipos' : 'Publicar un equipo'}</a></div>`}
    <p class="small">El depósito se devuelve completo cuando las dos confirman la devolución.</p>
  </main>`;

  const mount = (r) => {
    r.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { st.tab = b.dataset.tab; ctx.refresh(); });
    r.querySelectorAll('[data-estado]').forEach((b) => b.onclick = async () => {
      if (b.dataset.estado === 'cancelada' && !confirm('¿Seguro que querés cancelar esta solicitud?')) return;
      b.disabled = true;
      try { await api.setReservaEstado(b.dataset.id, b.dataset.estado); toast('Listo, actualizado.'); ctx.refresh(); }
      catch (e) { toast(errMsg(e), 'error'); b.disabled = false; }
    });
    r.querySelectorAll('form.thank').forEach((f) => {
      f.onsubmit = async (e) => {
        e.preventDefault();
        const t = f.elements.t.value.trim();
        if (!t) return;
        const b = f.querySelector('button'); b.disabled = true;
        try { await api.agradecer(f.dataset.id, ctx.uid, t); toast('¡Gracias! Ya está en el muro de la comunidad.'); ctx.refresh(); }
        catch (err) { toast(errMsg(err), 'error'); b.disabled = false; }
      };
    });
    r.querySelectorAll('form.review').forEach((f) => {
      let n = 0;
      const send = f.querySelector('button.coral');
      f.querySelectorAll('[data-star]').forEach((s) => s.onclick = () => {
        n = Number(s.dataset.star);
        f.querySelectorAll('[data-star]').forEach((x) => { const on = Number(x.dataset.star) <= n; x.querySelector('svg').setAttribute('fill', on ? 'currentColor' : 'none'); x.setAttribute('aria-pressed', String(on)); });
        send.disabled = false;
      });
      f.onsubmit = async (e) => {
        e.preventDefault();
        if (!n) return;
        send.disabled = true;
        try { await api.createReview(f.dataset.id, ctx.uid, f.dataset.to, n, f.elements.c.value.trim()); toast('¡Gracias por tu reseña!'); ctx.refresh(); }
        catch (err) { toast(errMsg(err), 'error'); send.disabled = false; }
      };
    });
  };
  return { html, mount };
}
