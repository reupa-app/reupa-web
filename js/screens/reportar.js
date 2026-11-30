// Reportar una publicación o a una usuaria, y bloquear.
import * as api from '../api.js';
import { MOTIVOS_REPORTE } from '../constants.js';
import { esc, icon, toast, errMsg } from '../ui.js';
import { invalidate } from './explorar.js';

// tipo: 'equipo' (id = equipo) o 'chat' (id = conversación)
export async function form(ctx, tipo, id) {
  let equipoId = null, usuariaId = null, conversacionId = null, sobre = '';
  if (tipo === 'equipo') {
    const e = await api.getEquipo(id);
    if (!e) return { html: '<main class="screen center"><p class="err">Esta publicación ya no existe.</p></main>', chrome: 'none' };
    equipoId = e.id; usuariaId = e.proveedora_id; sobre = `la publicación “${esc(e.titulo)}”`;
  } else {
    const c = await api.getConversation(id);
    if (!c) return { html: '<main class="screen center"><p class="err">Esta conversación no existe.</p></main>', chrome: 'none' };
    conversacionId = c.id; equipoId = c.equipo_id;
    usuariaId = c.interesada_id === ctx.uid ? c.proveedora_id : c.interesada_id;
  }
  const profs = await api.profilesByIds([usuariaId]);
  const quien = esc(profs[usuariaId]?.nombre_visible || 'esta usuaria');
  if (!sobre) sobre = quien;
  const esMia = usuariaId === ctx.uid;

  const html = `<main class="screen full">
    <div class="row"><button class="round" id="back" aria-label="Volver">${icon('back')}</button><h1 class="h1">Reportar</h1></div>
    <p class="lead">Contanos qué pasó con ${sobre}. Lo revisa el equipo de Co-madrear; la otra persona no se entera de que fuiste vos.</p>
    <form id="f" class="stack" style="gap:16px">
      <div class="chips" id="motivos" role="radiogroup" aria-label="Motivo">${MOTIVOS_REPORTE.map(([k, l]) =>
        `<button type="button" class="chip" data-m="${k}" aria-pressed="false">${esc(l)}</button>`).join('')}</div>
      <label class="field">Contanos más (opcional)
        <textarea id="det" maxlength="500" placeholder="Qué pasó y cuándo."></textarea>
      </label>
      <button class="btn" id="send" disabled>Enviar reporte</button>
    </form>
    ${esMia ? '' : `<div class="card" style="background:var(--coral-l);margin-top:8px">
      <strong style="color:var(--coral-ink)">¿No querés tener más contacto con ${quien}?</strong>
      <p class="small" style="color:var(--coral-ink)">Si la bloqueás, no van a poder escribirse ni reservarse equipos, y dejan de verse sus publicaciones y pedidos.</p>
      <button class="btn sm coral" id="block">Bloquear a ${quien}</button>
    </div>`}
    <p class="small">Si estás en peligro, llamá al 911.</p>
  </main>`;

  const mount = (r) => {
    r.querySelector('#back').onclick = () => (history.length > 1 ? history.back() : ctx.go('/explorar'));
    let motivo = '';
    const send = r.querySelector('#send');
    r.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => {
      motivo = b.dataset.m;
      r.querySelectorAll('[data-m]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      send.disabled = false;
    });
    r.querySelector('#f').onsubmit = async (e) => {
      e.preventDefault();
      if (!motivo) return;
      send.disabled = true;
      try {
        await api.reportar({ autora_id: ctx.uid, equipo_id: equipoId, usuaria_id: usuariaId, conversacion_id: conversacionId,
          motivo, detalle: r.querySelector('#det').value.trim() || null });
        toast('Gracias por avisarnos. Lo vamos a revisar.');
        history.length > 1 ? history.back() : ctx.go('/explorar');
      } catch (err) { toast(errMsg(err), 'error'); send.disabled = false; }
    };
    const block = r.querySelector('#block');
    if (block) block.onclick = async () => {
      if (!confirm(`¿Bloquear a ${profs[usuariaId]?.nombre_visible || 'esta usuaria'}?`)) return;
      block.disabled = true;
      try { await api.bloquear(ctx.uid, usuariaId); invalidate(); toast('Listo, la bloqueaste.'); ctx.go('/explorar'); }
      catch (err) { toast(errMsg(err), 'error'); block.disabled = false; }
    };
  };
  return { html, mount, chrome: 'none' };
}
