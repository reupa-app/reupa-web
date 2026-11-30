// Mensajes: lista de conversaciones y chat interno.
import * as api from '../api.js';
import { esc, icon, toast, errMsg, initial, photo, hora, fecha } from '../ui.js';

const other = (c, uid) => (c.interesada_id === uid ? c.proveedora_id : c.interesada_id);

export async function list(ctx) {
  const convs = await api.conversations();
  const profs = await api.profilesByIds(convs.map((c) => other(c, ctx.uid)));
  const items = convs.map((c) => {
    const p = profs[other(c, ctx.uid)] || { nombre_visible: 'Mamá Co-madrear' };
    const unread = c.msgs.filter((m) => !m.leido && m.autora_id !== ctx.uid).length;
    return `<a class="card" href="#/chat/${esc(c.id)}" style="flex-direction:row;align-items:center;gap:12px;text-decoration:none;color:inherit">
      <span class="avatar">${initial(p.nombre_visible)}</span>
      <span class="stack" style="gap:2px;flex:1;min-width:0">
        <span style="font-weight:800">${esc(p.nombre_visible)} · <span class="muted" style="font-weight:600">${esc(c.equipos?.titulo || 'Equipo')}</span></span>
        <span class="small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c.last ? esc(c.last.texto) : 'Sin mensajes todavía'}</span>
      </span>
      ${unread ? `<span class="badge" style="position:static">${unread}</span>` : ''}
    </a>`;
  });
  const html = `<main class="screen">
    <h1 class="h1">Mensajes</h1>
    <p class="small">Todo se coordina por acá: nunca compartimos tu teléfono ni tu dirección.</p>
    ${items.length ? items.join('') : `<div class="empty">${icon('chat', 40)}<h2 class="h2">Todavía no tenés conversaciones</h2>
      <p class="small">Cuando consultes por un equipo, o alguien consulte por uno tuyo, el chat aparece acá.</p>
      <a class="btn sm" href="#/explorar">Explorar equipos</a></div>`}
  </main>`;
  return { html };
}

export async function conversation(ctx, id) {
  const c = await api.getConversation(id);
  if (!c) return { html: '<main class="screen center"><div class="empty"><h2 class="h2">Esta conversación no existe</h2><a class="btn sm" href="#/chats">Ver mensajes</a></div></main>' };
  const otherId = other(c, ctx.uid);
  const profs = await api.profilesByIds([otherId]);
  const p = profs[otherId] || { nombre_visible: 'Mamá Co-madrear' };

  const html = `<div style="display:flex;flex-direction:column;min-height:100dvh">
    <header class="chat-head">
      <a class="round" href="#/chats" aria-label="Volver a mensajes" style="background:var(--bg)">${icon('back')}</a>
      <span class="avatar">${initial(p.nombre_visible)}</span>
      <a href="#/equipo/${esc(c.equipo_id)}" class="stack" style="gap:1px;flex:1;min-width:0;text-decoration:none;color:inherit">
        <strong>${esc(p.nombre_visible)}</strong>
        <span class="small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.equipos?.titulo || 'Equipo')} ›</span>
      </a>
      <div class="thumb">${photo(c.equipos?.fotos)}</div>
    </header>
    <div class="info" style="margin:12px 16px 0">${icon('shield', 18)}<span>Para cuidarnos entre todas, ocultamos teléfonos, mails y links. Encuéntrense en un lugar público. <a href="#/reportar/chat/${esc(c.id)}">Reportar o bloquear</a></span></div>
    <div class="msgs" id="msgs" aria-live="polite"></div>
    <form class="composer" id="f">
      <label class="sr" for="txt">Mensaje</label>
      <input id="txt" autocomplete="off" maxlength="2000" placeholder="Escribí un mensaje…">
      <button class="send" aria-label="Enviar">${icon('send')}</button>
    </form>
  </div>`;

  const mount = (r) => {
    const box = r.querySelector('#msgs');
    let shown = new Set();
    let lastDay = '';
    const add = (m) => {
      if (shown.has(m.id)) return;
      shown.add(m.id);
      const hint = box.querySelector('#hint'); if (hint) hint.remove();
      const day = fecha(m.created_at);
      if (day !== lastDay) { lastDay = day; box.insertAdjacentHTML('beforeend', `<p class="small" style="align-self:center;font-weight:700">${day}</p>`); }
      box.insertAdjacentHTML('beforeend', `<p class="bubble ${m.autora_id === ctx.uid ? 'me' : 'them'}">${esc(m.texto)}<time>${hora(m.created_at)}</time></p>`);
    };
    const load = async () => {
      try {
        const msgs = await api.messages(id);
        const before = shown.size;
        msgs.forEach(add);
        if (shown.size !== before) { window.scrollTo(0, document.body.scrollHeight); api.markRead(id, ctx.uid).then(() => { ctx.unread = 0; }); }
        if (!msgs.length && !box.children.length) box.innerHTML = `<p id="hint" class="small" style="text-align:center;margin-top:20px">Escribile a ${esc(p.nombre_visible)} para coordinar.</p>`;
      } catch (e) { /* reintenta en el próximo ciclo */ }
    };
    load();
    const unsub = api.subscribeMessages(id, () => load());
    const timer = setInterval(load, 6000);

    const f = r.querySelector('#f'), txt = r.querySelector('#txt');
    f.onsubmit = async (e) => {
      e.preventDefault();
      const t = txt.value.trim();
      if (!t) return;
      txt.value = '';
      try { await api.sendMessage(id, ctx.uid, t); await load(); }
      catch (err) { txt.value = t; toast(errMsg(err), 'error'); }
    };
    return () => { clearInterval(timer); unsub(); };
  };
  return { html, mount, chrome: 'none' };
}
