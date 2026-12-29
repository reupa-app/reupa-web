// Co-madrear · arranque, sesión y navegación entre pantallas.
import * as api from './api.js';
import { esc, icon, WORDMARK, toast, errMsg } from './ui.js';
import * as Auth from './screens/auth.js';
import * as Explorar from './screens/explorar.js';
import * as Equipo from './screens/equipo.js';
import * as Publicar from './screens/publicar.js';
import * as Chat from './screens/chat.js';
import * as Reservas from './screens/reservas.js';
import * as Pedidos from './screens/pedidos.js';
import * as Perfil from './screens/perfil.js';
import * as Legal from './screens/legal.js';
import * as Comunidad from './screens/comunidad.js';
import * as Reportar from './screens/reportar.js';
import * as Instalar from './screens/instalar.js';

const root = document.getElementById('app');

const ROUTES = [
  [/^\/explorar$/, Explorar.list],
  [/^\/equipo\/([\w-]+)$/, Equipo.detail],
  [/^\/enviada$/, Equipo.sent],
  [/^\/publicar$/, Publicar.form],
  [/^\/publicar\/([\w-]+)$/, Publicar.form],
  [/^\/chats$/, Chat.list],
  [/^\/chat\/([\w-]+)$/, Chat.conversation],
  [/^\/reservas$/, Reservas.list],
  [/^\/pedidos$/, Pedidos.list],
  [/^\/comunidad$/, Comunidad.view],
  [/^\/reportar\/(equipo|chat)\/([\w-]+)$/, Reportar.form],
  [/^\/perfil$/, Perfil.view],
  [/^\/perfil\/editar$/, Perfil.edit]
];

const NAV = [
  ['/explorar', 'search', 'Explorar'], ['/publicar', 'plus', 'Publicar'], ['/pedidos', 'hand', 'Pedidos'],
  ['/comunidad', 'heart', 'Comunidad'], ['/perfil', 'user', 'Perfil']
];

export const ctx = {
  session: null, uid: null, perfil: null, priv: null, unread: 0,
  go: (path) => { if (location.hash === '#' + path) render(); else location.hash = path; },
  refresh: () => render(),
  async reloadProfile() {
    const { perfil, priv } = await api.myProfile(ctx.uid);
    ctx.perfil = perfil; ctx.priv = priv;
  }
};

let cleanup = null;
let rendering = 0;

function loading() {
  root.innerHTML = '<div class="loading"><span class="spinner"></span>Cargando…</div>';
}

function topbar(path) {
  const zona = ctx.perfil?.barrio ? esc(ctx.perfil.barrio) : 'Mi zona';
  return `<header class="topbar">
    <a class="brand" href="#/explorar">${WORDMARK(24)}</a>
    <div class="top-actions">
      <a class="pill" href="#/perfil/editar">${icon('pin', 16)}${zona}</a>
      <a class="round" href="#/chats" aria-label="Mensajes${ctx.unread ? ', ' + ctx.unread + ' sin leer' : ''}">${icon('chat')}
        ${ctx.unread ? `<span class="badge">${ctx.unread}</span>` : ''}</a>
    </div>
  </header>`;
}

function nav(path) {
  return `<nav class="nav" aria-label="Navegación principal">${NAV.map(([p, ic, lb]) =>
    `<a href="#${p}" ${path.startsWith(p) ? 'aria-current="page"' : ''}>${icon(ic, 24)}${lb}</a>`).join('')}</nav>`;
}

function currentPath() {
  const h = location.hash.replace(/^#/, '');
  if (!h || h.startsWith('access_token') || h.startsWith('error')) return '/explorar';
  return h;
}

export async function render() {
  const n = ++rendering;
  if (cleanup) { try { cleanup(); } catch (_) {} cleanup = null; }

  // Las páginas legales se pueden leer sin haber entrado
  const legal = currentPath().match(/^\/legal\/(terminos|privacidad|normas)$/);
  if (legal) { await show(Legal.page, [legal[1]], 'none', n); return; }

  // Guía para instalar la app: a pedido (#/instalar) o la primera vez que entran desde el navegador del celular
  if (currentPath() === '/instalar' || Instalar.debeMostrar()) { await show(Instalar.guia, [], 'none', n); return; }

  if (!ctx.session) { await show(Auth.login, [], 'none', n); return; }
  if (Auth.debeElegirPassword()) { await show(Auth.elegirPassword, [], 'none', n); return; }
  let loadErr = null;
  if (!ctx.perfil) { loading(); try { await ctx.reloadProfile(); } catch (e) { loadErr = e; } }
  if (n !== rendering) return;
  if (!ctx.perfil) {
    root.innerHTML = `<main class="screen full center" style="gap:16px">
      <h1 class="h2">No pudimos cargar tu perfil</h1>
      <p class="err">${esc(loadErr ? errMsg(loadErr) : 'Tu perfil todavía no existe en la base de datos.')}</p>
      <button class="btn" id="retry">Reintentar</button>
      <button class="btn light" id="out">Cerrar sesión</button></main>`;
    root.querySelector('#retry').onclick = () => render();
    root.querySelector('#out').onclick = () => api.logout();
    return;
  }
  if (ctx.perfil && (!ctx.perfil.barrio || ctx.priv?.lat == null)) { await show(Auth.onboarding, [], 'none', n); return; }

  const path = currentPath();
  const route = ROUTES.find(([re]) => re.test(path));
  if (!route) { ctx.go('/explorar'); return; }
  const params = path.match(route[0]).slice(1);
  api.unreadCount(ctx.uid).then((u) => {
    if (u !== ctx.unread) { ctx.unread = u; const b = document.querySelector('.topbar'); if (b) b.outerHTML = topbar(path); }
  }).catch(() => {});
  await show(route[1], params, null, n, path);
}

async function show(screen, params, forcedChrome, n, path = '') {
  loading();
  let view;
  try {
    view = await screen(ctx, ...params);
  } catch (e) {
    console.error(e);
    view = { html: `<main class="screen center"><p class="err">${esc(errMsg(e))}</p><button class="btn sec" id="retry">Reintentar</button></main>`,
      mount: (r) => r.querySelector('#retry').onclick = () => render() };
  }
  if (n !== rendering) return;
  const chrome = forcedChrome || view.chrome || 'main';
  root.innerHTML = chrome === 'main' ? topbar(path) + view.html + nav(path) : view.html;
  window.scrollTo(0, 0);
  if (view.mount) cleanup = view.mount(root) || null;
}

async function boot() {
  loading();
  try {
    await api.init();
    ctx.session = await api.session();
  } catch (e) {
    root.innerHTML = `<main class="screen center"><p class="err">No pudimos conectar con Co-madrear. ${esc(errMsg(e))}</p></main>`;
    return;
  }
  ctx.uid = ctx.session?.user?.id || null;
  if (location.hash.startsWith('#access_token') || location.hash.startsWith('#error')) {
    if (location.hash.includes('error_description')) toast('El link venció o ya se usó. Pedí uno nuevo.', 'error');
    history.replaceState(null, '', location.pathname + '#/explorar');
  }
  api.onAuth((s) => {
    const before = ctx.uid;
    ctx.session = s; ctx.uid = s?.user?.id || null;
    if (before !== ctx.uid) { ctx.perfil = null; ctx.priv = null; render(); }
  });
  window.addEventListener('hashchange', render);
  render();
}

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

boot();
