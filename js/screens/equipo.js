// Detalle de un equipo: modalidad, duración con tope, depósito y solicitud.
import * as api from '../api.js';
import { CATEGORIAS, ESTADOS_EQUIPO, MODALIDADES, label } from '../constants.js';
import { esc, icon, money, toast, errMsg, initial, stars, isoDate, addDays, fecha } from '../ui.js';

const DURS = [
  ['3d', '3 días', 'd', 3], ['1s', '1 semana', 's', 1], ['2s', '2 semanas', 's', 2],
  ['1m', '1 mes', 'm', 1], ['3m', '3 meses', 'm', 3], ['6m', '6 meses', 'm', 6],
  ['12m', '12 meses', 'm', 12]
];
const DAYS = { d: 1, s: 7, m: 30 };

function costOf(e, unit, n) {
  const d = Number(e.precio_dia) || 0, s = Number(e.precio_semana) || 0, m = Number(e.precio_mes) || 0;
  if (unit === 'd') return d ? d * n : null;
  if (unit === 's') return s ? s * n : d ? d * 7 * n : null;
  return m ? m * n : s ? Math.round(s * 4.3 * n) : d ? d * 30 * n : null;
}

const st = { id: null, mod: null, dur: null, inicio: null };
let lastSent = null; // datos para la pantalla "¡Solicitud enviada!"

export async function detail(ctx, id) {
  const e = await api.getEquipo(id);
  if (!e) return { html: `<main class="screen center"><div class="empty"><h2 class="h2">Este equipo ya no está publicado</h2><a class="btn sm" href="#/explorar">Volver a explorar</a></div></main>` };
  const [profs, rat] = await Promise.all([api.profilesByIds([e.proveedora_id]), api.rating(e.proveedora_id)]);
  const prov = profs[e.proveedora_id] || { nombre_visible: 'Mamá Co-madrear' };
  const mine = e.proveedora_id === ctx.uid;

  if (st.id !== id) { st.id = id; st.mod = e.modalidades[0]; st.dur = null; st.inicio = isoDate(addDays(new Date(), 1)); }
  const durs = DURS.map(([k, l, u, n]) => ({ k, l, days: DAYS[u] * n, raw: costOf(e, u, n) })).filter((x) => x.raw != null);
  if (!st.dur || !durs.find((x) => x.k === st.dur)) st.dur = durs[Math.min(1, durs.length - 1)]?.k || null;
  const dur = durs.find((x) => x.k === st.dur);

  const valor = Number(e.valor_nuevo);
  const isRent = st.mod === 'alquiler';
  const raw = isRent && dur ? dur.raw : 0;
  const total = Math.min(raw, valor);
  const deposito = st.mod === 'regalo' ? 0 : Math.round(valor * e.deposito_pct / 100);
  const fin = isRent && dur ? isoDate(addDays(new Date(st.inicio + 'T12:00:00'), dur.days)) : null;
  const cta = isRent ? 'Solicitar reserva' : st.mod === 'prestamo' ? 'Pedir prestado' : 'Pedir este regalo';

  const html = `<main class="screen full" style="padding-top:0">
    <div class="hero">
      <div class="gallery">${e.fotos.length ? e.fotos.map((f) => `<img src="${esc(f)}" alt="Foto de ${esc(e.titulo)}">`).join('') : `<div class="ph ph-empty" style="flex:0 0 100%">${icon('camera', 48)}</div>`}</div>
      <button class="round" id="back" aria-label="Volver">${icon('back')}</button>
    </div>
    <div class="stack" style="gap:6px">
      <div class="row" style="gap:6px;flex-wrap:wrap">
        ${e.modalidades.map((m) => `<span class="tag ${m}">${label(MODALIDADES, m)}</span>`).join('')}
        <span class="tag gray">${esc(label(ESTADOS_EQUIPO, e.estado))}</span>
        <span class="tag gray">${esc(label(CATEGORIAS, e.categoria))}</span>
      </div>
      <h1 class="h1">${esc(e.titulo)}</h1>
      ${e.descripcion ? `<p class="lead" style="white-space:pre-line">${esc(e.descripcion)}</p>` : ''}
    </div>

    <div class="card">
      <div class="row">
        <span class="avatar">${initial(prov.nombre_visible)}</span>
        <div class="stack" style="gap:2px;flex:1">
          <strong>${esc(prov.nombre_visible)}</strong>
          <span class="small">${esc(prov.barrio || '')}${prov.barrio ? ' · ' : ''}${stars(rat.avg, rat.count)}</span>
        </div>
        ${prov.fundadora ? '<span class="tag fund">Fundadora</span>' : ''}
      </div>
    </div>

    ${mine ? `<div class="info">${icon('user', 20)}<span>Es tu publicación. Podés pausarla o borrarla desde tu perfil.</span></div>
      <a class="btn sec" href="#/perfil">Ir a mi perfil</a>` : `
    ${e.modalidades.length > 1 ? `<div class="chips" role="group" aria-label="Modalidad">${e.modalidades.map((m) =>
      `<button class="chip" data-mod="${m}" aria-pressed="${st.mod === m}">${label(MODALIDADES, m)}</button>`).join('')}</div>` : ''}

    ${isRent ? `
      <p class="h3">¿Por cuánto tiempo?</p>
      <div class="chips">${durs.map((x) => `<button class="chip" data-dur="${x.k}" aria-pressed="${st.dur === x.k}">${x.l}</button>`).join('')}</div>
      <label class="field">Desde
        <input type="date" id="inicio" value="${st.inicio}" min="${isoDate(new Date())}">
      </label>` : `
      <label class="field">¿Desde cuándo lo necesitás?
        <input type="date" id="inicio" value="${st.inicio}" min="${isoDate(new Date())}">
      </label>`}

    <div class="card sum">
      ${isRent ? `<div class="line"><span>Alquiler · ${esc(dur?.l || '')} (hasta el ${fecha(fin)})</span><strong>${money(total)}</strong></div>
        ${raw > valor ? `<p class="err" style="font-size:13px">Tope aplicado: un alquiler nunca cuesta más que el equipo nuevo (${money(valor)}). Sin el tope serían ${money(raw)}.</p>` : ''}` : ''}
      ${deposito ? `<div class="line"><span>Depósito (${e.deposito_pct}% del valor nuevo)</span><strong>${money(deposito)}</strong></div>
        <p class="small">Se devuelve completo cuando las dos confirman la devolución.</p>` : ''}
      ${!isRent && !deposito ? '<p class="small">Es un regalo: no hay pago ni depósito. ¡Que siga circulando!</p>' : ''}
      <div class="line"><span>Comisión Co-madrear</span><strong style="color:var(--green)">$ 0 · etapa de lanzamiento</strong></div>
    </div>

    <button class="btn" id="req">${cta}</button>
    <button class="btn sec" id="ask">${icon('chat', 20)}Consultar por chat</button>
    <div class="info">${icon('shield', 20)}<span>Coordinen la entrega por el chat de Co-madrear y encuéntrense en un lugar público. El pago dentro de la app llega en la próxima etapa: por ahora se acuerda en el encuentro.</span></div>`}
  </main>`;

  const mount = (r) => {
    r.querySelector('#back').onclick = () => (history.length > 1 ? history.back() : ctx.go('/explorar'));
    r.querySelectorAll('[data-mod]').forEach((b) => b.onclick = () => { st.mod = b.dataset.mod; ctx.refresh(); });
    r.querySelectorAll('[data-dur]').forEach((b) => b.onclick = () => { st.dur = b.dataset.dur; ctx.refresh(); });
    const ini = r.querySelector('#inicio'); if (ini) ini.onchange = () => { st.inicio = ini.value; if (isRent) ctx.refresh(); };
    const ask = r.querySelector('#ask');
    if (ask) ask.onclick = async () => {
      ask.disabled = true;
      try { const c = await api.getOrCreateConversation(e.id, ctx.uid); ctx.go('/chat/' + c.id); }
      catch (err) { toast(errMsg(err), 'error'); ask.disabled = false; }
    };
    const req = r.querySelector('#req');
    if (req) req.onclick = async () => {
      req.disabled = true; req.textContent = 'Enviando…';
      try {
        const c = await api.getOrCreateConversation(e.id, ctx.uid);
        await api.createReserva({
          equipo_id: e.id, conversacion_id: c.id, solicitante_id: ctx.uid, proveedora_id: e.proveedora_id,
          modalidad: st.mod, fecha_inicio: st.inicio, fecha_fin: fin, precio_total: isRent ? total : 0
        });
        const txt = isRent
          ? `¡Hola! Te envié una solicitud de alquiler por ${dur.l}, desde el ${fecha(st.inicio)}.`
          : `¡Hola! Te envié una solicitud de ${st.mod === 'prestamo' ? 'préstamo' : 'regalo'}, desde el ${fecha(st.inicio)}.`;
        await api.sendMessage(c.id, ctx.uid, txt);
        lastSent = { prov: prov.nombre_visible, titulo: e.titulo, convId: c.id, mod: st.mod };
        ctx.go('/enviada');
      } catch (err) { toast(errMsg(err), 'error'); req.disabled = false; req.textContent = cta; }
    };
  };
  return { html, mount, chrome: 'none' };
}

// Confirmación después de pedir un equipo: qué pasa ahora.
export async function sent(ctx) {
  if (!lastSent) { ctx.go('/explorar'); return { html: '' }; }
  const { prov, titulo, convId, mod } = lastSent;
  const pasos = [
    `${esc(prov)} confirma tu solicitud.`,
    'Coordinan el encuentro por el chat de Co-madrear.',
    'Se encuentran en un lugar público y revisan el equipo juntas.',
    mod === 'regalo' ? '¡Listo! Y cuando ya no lo uses, pasalo a otra mamá.'
      : `Cuando termines, se lo devolvés a ${esc(prov)}${mod === 'alquiler' ? ' y te devuelve el depósito' : ''}.`
  ];
  const html = `<main class="screen full center" style="gap:18px;text-align:center">
    <span class="done-check">${icon('check', 44)}</span>
    <h1 class="h1">¡Solicitud enviada!</h1>
    <p class="lead">${esc(prov)} recibió tu pedido de <strong>${esc(titulo)}</strong>.</p>
    <div class="card" style="text-align:left">
      <ol class="steps">${pasos.map((p) => `<li>${p}</li>`).join('')}</ol>
    </div>
    <a class="btn sec" href="#/chat/${esc(convId)}">${icon('chat', 20)}Abrir el chat</a>
    <a class="btn" href="#/explorar">Seguir explorando</a>
  </main>`;
  return { html, chrome: 'none' };
}
