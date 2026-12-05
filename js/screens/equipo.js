// Detalle de un equipo: modalidad, duración con tope, depósito y solicitud.
import * as api from '../api.js';
import { CATEGORIAS, ESTADOS_EQUIPO, MODALIDADES, CARACTERISTICAS, CARACTERISTICAS_GENERALES, IMPORTANTES, edadTxt, label } from '../constants.js';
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

const st = { id: null, mod: null, dur: null, inicio: null, todas: false };
let lastSent = null; // datos para la pantalla "¡Solicitud enviada!"

// "Lo que ofrece este equipo": las 5 primeras y un botón para ver el resto.
// Las importantes que no tiene aparecen tachadas al final.
function featuresCard(e) {
  const lista = [...(CARACTERISTICAS[e.categoria] || []), ...CARACTERISTICAS_GENERALES];
  const tiene = lista.filter(([k]) => (e.caracteristicas || []).includes(k));
  const faltan = lista.filter(([k]) => (IMPORTANTES[e.categoria] || []).includes(k) && !(e.caracteristicas || []).includes(k));
  if (!tiene.length) return '';
  const total = tiene.length + faltan.length;
  const visibles = st.todas ? tiene : tiene.slice(0, 5);
  const item = ([, l], no) => `<li class="${no ? 'no' : ''}">${icon(no ? 'x' : 'check', 20)}<span>${no ? '<span class="sr">No: </span>' : ''}${esc(l)}</span></li>`;
  return `<div class="card">
    <h2 class="h3">Lo que ofrece este equipo</h2>
    <ul class="feats">${visibles.map((x) => item(x)).join('')}${st.todas ? faltan.map((x) => item(x, true)).join('') : ''}</ul>
    ${total > 5 || faltan.length ? `<button class="btn light sm" id="feat-more">${st.todas ? 'Ver menos' : `Ver las ${total} características`}</button>` : ''}
  </div>`;
}

// Datos de seguridad de butacas y huevitos
function butacaCard(e) {
  if (!['butaca', 'huevito'].includes(e.categoria) || !e.fecha_fabricacion) return '';
  const mes = (d) => { const [y, m] = d.split('-'); return `${m}/${y}`; };
  const vencida = e.fecha_vencimiento && e.fecha_vencimiento.slice(0, 7) < new Date().toISOString().slice(0, 7);
  return `<div class="info ${vencida ? 'coral' : ''}">${icon('shield', 20)}<span>
    Fabricada en ${mes(e.fecha_fabricacion)}${e.fecha_vencimiento ? ` · ${vencida ? 'Venció' : 'Vence'} en ${mes(e.fecha_vencimiento)}` : ''}.
    ${e.sin_choques ? 'Su dueña declaró que nunca tuvo un choque.' : ''}
    ${vencida ? '<strong>Está vencida: por tu seguridad, no la uses.</strong>' : ''}</span></div>`;
}

export async function detail(ctx, id) {
  const e = await api.getEquipo(id);
  if (!e) return { html: `<main class="screen center"><div class="empty"><h2 class="h2">Este equipo ya no está publicado</h2><a class="btn sm" href="#/explorar">Volver a explorar</a></div></main>` };
  const [profs, rat] = await Promise.all([api.profilesByIds([e.proveedora_id]), api.rating(e.proveedora_id)]);
  const prov = profs[e.proveedora_id] || { nombre_visible: 'Mamá Co-madrear' };
  const mine = e.proveedora_id === ctx.uid;

  if (st.id !== id) { st.id = id; st.todas = false; st.mod = e.modalidades[0]; st.dur = null; st.inicio = isoDate(addDays(new Date(), 1)); }
  const durs = DURS.map(([k, l, u, n]) => ({ k, l, days: DAYS[u] * n, raw: costOf(e, u, n) })).filter((x) => x.raw != null);
  if (!st.dur || !durs.find((x) => x.k === st.dur)) st.dur = durs[Math.min(1, durs.length - 1)]?.k || null;
  const dur = durs.find((x) => x.k === st.dur);

  const valor = Number(e.valor_nuevo);
  const isRent = st.mod === 'alquiler';
  const isSale = st.mod === 'venta';
  const raw = isRent && dur ? dur.raw : 0;
  const total = Math.min(raw, valor);
  const deposito = ['regalo', 'venta'].includes(st.mod) ? 0 : Math.round(valor * e.deposito_pct / 100);
  const fin = isRent && dur ? isoDate(addDays(new Date(st.inicio + 'T12:00:00'), dur.days)) : null;
  const cta = isRent ? 'Solicitar reserva' : isSale ? 'Quiero comprarlo' : st.mod === 'prestamo' ? 'Pedir prestado' : 'Pedir este regalo';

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
        ${edadTxt(e.edad_desde_meses, e.edad_hasta_meses) ? `<span class="tag gray">${esc(edadTxt(e.edad_desde_meses, e.edad_hasta_meses))}</span>` : ''}
      </div>
      <h1 class="h1">${esc(e.titulo)}</h1>
      ${e.marca || e.modelo ? `<p style="font-weight:700;color:var(--ink2)">${esc([e.marca, e.modelo].filter(Boolean).join(' · '))}</p>` : ''}
      ${e.descripcion ? `<p class="lead" style="white-space:pre-line">${esc(e.descripcion)}</p>` : ''}
    </div>
    ${featuresCard(e)}
    ${butacaCard(e)}

    <div class="card">
      <div class="row">
        <span class="avatar">${initial(prov.nombre_visible)}</span>
        <div class="stack" style="gap:2px;flex:1">
          <strong>${esc(prov.nombre_visible)}</strong>
          <span class="small">${esc(prov.barrio || '')}${prov.barrio ? ' · ' : ''}${stars(rat.avg, rat.count)}</span>
        </div>
        ${prov.embajadora ? `<span class="tag alquiler">Embajadora${prov.barrio ? ' de ' + esc(prov.barrio) : ''}</span>` : prov.fundadora ? '<span class="tag fund">Fundadora</span>' : ''}
      </div>
    </div>

    ${mine ? `<div class="info">${icon('user', 20)}<span>Es tu publicación. Podés editarla, o pausarla y borrarla desde tu perfil.</span></div>
      <a class="btn" href="#/publicar/${esc(e.id)}">${icon('edit', 20)}Editar publicación</a>
      <a class="btn sec" href="#/perfil">Ir a mi perfil</a>` : `
    ${e.modalidades.length > 1 ? `<div class="chips" role="group" aria-label="Modalidad">${e.modalidades.map((m) =>
      `<button class="chip" data-mod="${m}" aria-pressed="${st.mod === m}">${label(MODALIDADES, m)}</button>`).join('')}</div>` : ''}

    ${isRent ? `
      <p class="h3">¿Por cuánto tiempo?</p>
      <div class="chips">${durs.map((x) => `<button class="chip" data-dur="${x.k}" aria-pressed="${st.dur === x.k}">${x.l}</button>`).join('')}</div>
      <label class="field">Desde
        <input type="date" id="inicio" value="${st.inicio}" min="${isoDate(new Date())}">
      </label>` : isSale ? `
      <label class="field">¿Cuándo te gustaría retirarlo?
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
      ${isSale ? `<div class="line"><span>Precio de venta</span><strong>${money(e.precio_venta)}</strong></div>
        <p class="small">Nuevo costaría ${money(valor)}: te ahorrás ${money(valor - e.precio_venta)}.</p>` : ''}
      ${st.mod === 'regalo' ? '<p class="small">Es un regalo: no hay pago ni depósito. ¡Que siga circulando!</p>' : ''}
      <div class="line"><span>Comisión Co-madrear</span><strong style="color:var(--green)">$ 0 · etapa de lanzamiento</strong></div>
    </div>

    <button class="btn" id="req">${cta}</button>
    <button class="btn sec" id="ask">${icon('chat', 20)}Consultar por chat</button>
    <div class="info">${icon('shield', 20)}<span>Coordinen la entrega por el chat de Co-madrear y encuéntrense en un lugar público. El pago dentro de la app llega en la próxima etapa: por ahora se acuerda en el encuentro.</span></div>
    <a class="link" href="#/reportar/equipo/${esc(e.id)}" style="align-self:center;color:var(--muted);font-weight:700">Reportar esta publicación</a>`}
  </main>`;

  const mount = (r) => {
    r.querySelector('#back').onclick = () => (history.length > 1 ? history.back() : ctx.go('/explorar'));
    r.querySelectorAll('[data-mod]').forEach((b) => b.onclick = () => { st.mod = b.dataset.mod; ctx.refresh(); });
    const more = r.querySelector('#feat-more');
    if (more) more.onclick = () => { st.todas = !st.todas; const y = window.scrollY; ctx.refresh(); setTimeout(() => window.scrollTo(0, y), 60); };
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
          modalidad: st.mod, fecha_inicio: st.inicio, fecha_fin: fin, precio_total: isRent ? total : isSale ? Number(e.precio_venta) : 0
        });
        const txt = isRent
          ? `¡Hola! Te envié una solicitud de alquiler por ${dur.l}, desde el ${fecha(st.inicio)}.`
          : isSale ? `¡Hola! Me interesa comprarlo. ¿Podría retirarlo el ${fecha(st.inicio)}?`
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
      : mod === 'venta' ? 'Le pagás a ella en el encuentro, después de revisarlo. ¡Y cuando ya no lo uses, que siga circulando!'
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
