// Bienvenida, ingreso con mail y primer perfil.
import * as api from '../api.js';
import { GOOGLE_ENABLED, INSTAGRAM } from '../config.js';
import { BARRIOS } from '../constants.js';
import { esc, icon, LOGO, WORDMARK, toast, errMsg, instaLink } from '../ui.js';

// Después de entrar con un código (cuenta nueva u "olvidé mi contraseña") hay que elegir contraseña.
// Se recuerda en el navegador porque al entrar la app se redibuja.
const FLAG = 'comadrear_elegir_password';
const recordar = (v) => { try { v ? localStorage.setItem(FLAG, '1') : localStorage.removeItem(FLAG); } catch (_) {} };
export const debeElegirPassword = () => { try { return localStorage.getItem(FLAG) === '1'; } catch (_) { return false; } };

const st = { modo: 'entrar' }; // entrar | crear | olvide

// Navegadores de adentro de Instagram, Facebook, TikTok, etc.: recargan la página al ir al mail y volver
const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
const enAppSocial = /Instagram|FBAN|FBAV|FB_IAB|Messenger|TikTok|musical_ly|BytedanceWebview|Line\//i.test(ua);
const esAndroid = /Android/i.test(ua);
const avisoAppSocial = () => !enAppSocial ? '' : `<div class="info coral" style="width:100%;text-align:left;flex-direction:column;gap:8px">
    <span><strong>Abriste Co-madrear desde una red social.</strong> Para ingresar sin problemas, abrila en ${esAndroid ? 'Chrome' : 'Safari'}:
    tocá <strong>⋯</strong> (arriba a la derecha) y elegí <strong>“Abrir en el navegador”</strong>${esAndroid ? '' : ' o “Abrir en Safari”'}.</span>
    <div class="row" style="gap:8px;flex-wrap:wrap">
      ${esAndroid ? '<a class="btn sm" style="width:auto" href="intent://comadre.ar#Intent;scheme=https;package=com.android.chrome;end">Abrir en Chrome</a>' : ''}
      <button type="button" class="btn sm light" style="width:auto" id="b-copiar">Copiar el link</button>
    </div>
  </div>`;

// Código pedido y todavía sin usar: sobrevive a recargar o cerrar la página (vence en 1 hora)
const PEND = 'comadrear_codigo_pendiente';
const guardarPendiente = (email, modo) => { try { localStorage.setItem(PEND, JSON.stringify({ email, modo, t: Date.now() })); } catch (_) {} };
const borrarPendiente = () => { try { localStorage.removeItem(PEND); } catch (_) {} };
const leerPendiente = () => {
  try {
    const p = JSON.parse(localStorage.getItem(PEND) || 'null');
    return p && Date.now() - p.t < 60 * 60 * 1000 ? p : null;
  } catch (_) { return null; }
};

export async function login() {
  const titulo = { entrar: 'Ingresar', crear: 'Crear cuenta', olvide: 'Recuperar contraseña' }[st.modo];
  const html = `<main class="screen full center" style="gap:20px;padding-top:40px">
    <div class="welcome-logo">${LOGO}</div>
    <div class="stack" style="gap:6px;align-items:center">
      <h1 style="margin:0">${WORDMARK(46)}</h1>
      <p style="font-size:20px;font-weight:700;color:var(--coral)">de mamá a mamá</p>
    </div>
    <p class="lead" style="max-width:320px">Alquilá, prestá, regalá o vendé los equipos que tu bebé ya no usa. Encontrá lo que necesitás cerca tuyo.</p>
    ${avisoAppSocial()}

    <div class="seg" role="tablist" aria-label="Ingresar o crear cuenta" style="width:100%">
      <button role="tab" data-modo="entrar" aria-selected="${st.modo !== 'crear'}">Ingresar</button>
      <button role="tab" data-modo="crear" aria-selected="${st.modo === 'crear'}">Crear cuenta</button>
    </div>

    <form id="f-mail" class="stack" style="width:100%;text-align:left">
      ${st.modo === 'olvide' ? `<p class="h3">${titulo}</p><p class="small">Te mandamos un código a tu mail y elegís una contraseña nueva. Si te registraste antes de que existieran las contraseñas, también es por acá.</p>` : ''}
      <label class="field">Tu mail
        <input id="mail" type="email" inputmode="email" autocomplete="email" required placeholder="nombre@mail.com">
      </label>
      ${st.modo === 'entrar' ? `<label class="field">Contraseña
        <input id="pass" type="password" autocomplete="current-password" required placeholder="Tu contraseña">
      </label>` : ''}
      ${st.modo === 'crear' ? `<label class="check"><input id="soy" type="checkbox" required><span>Soy mamá y acepto los <a href="#/legal/terminos">términos</a>, la <a href="#/legal/privacidad">política de privacidad</a> y las <a href="#/legal/normas">normas de seguridad</a> de Co-madrear.</span></label>` : ''}
      <button class="btn" id="b-mail">${st.modo === 'entrar' ? 'Ingresar' : 'Mandarme el código'}</button>
      ${st.modo === 'entrar' ? '<button type="button" class="link" data-modo="olvide" style="align-self:center">Olvidé mi contraseña</button>'
        : st.modo === 'olvide' ? '<button type="button" class="link" data-modo="entrar" style="align-self:center">Volver a ingresar</button>' : ''}
    </form>

    <form id="f-code" class="stack" style="width:100%;text-align:left;display:none">
      <div class="info">${icon('chat', 20)}<span id="sent-msg"></span></div>
      <label class="field">Código del mail
        <input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="12345678">
      </label>
      <button class="btn" id="b-code">Confirmar código</button>
      <p class="small">¿No llegó? Puede tardar unos minutos. Si pedís otro, <strong>el anterior deja de servir</strong>: usá siempre el último mail.</p>
      <div class="between">
        <button type="button" class="link" id="b-again">Mandarme otro código</button>
        <button type="button" class="link" id="b-other">Usar otro mail</button>
      </div>
    </form>

    ${GOOGLE_ENABLED ? `<div class="row" style="width:100%;color:var(--muted);font-weight:600;font-size:13px"><span style="flex:1;height:1px;background:var(--line)"></span>o<span style="flex:1;height:1px;background:var(--line)"></span></div>
    <button class="btn light" id="b-google"><span aria-hidden="true" style="width:24px;height:24px;border-radius:12px;border:2px solid var(--muted);display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:800">G</span>Continuar con Google</button>` : ''}

    <div class="stack" style="gap:10px;align-items:center;margin-top:auto">
      ${instaLink(INSTAGRAM)}
      <p class="small" style="display:flex;align-items:center;gap:6px;color:var(--ink2);font-weight:700">${icon('leaf', 18)}Un planeta para nuestros hijos</p>
    </div>
  </main>`;

  const mount = (r) => {
    const fMail = r.querySelector('#f-mail'), fCode = r.querySelector('#f-code');
    let email = '';
    const mostrarCodigo = (msg) => {
      r.querySelector('#sent-msg').innerHTML = msg;
      fMail.style.display = 'none'; fCode.style.display = 'flex';
      r.querySelector('.seg').style.display = 'none';
    };
    // Si ya había pedido un código (y recargó o cerró la página), volvemos a la cajita
    const pend = leerPendiente();
    if (pend) {
      email = pend.email; st.modo = pend.modo;
      mostrarCodigo(`Ya te mandamos un código a <strong>${esc(email)}</strong>. Escribilo acá abajo. Si no lo ves, revisá Spam o Promociones.`);
    }
    const redibujar = () => { const m = r.querySelector('#mail').value; const v = login(); v.then((x) => { r.innerHTML = x.html; x.mount(r); r.querySelector('#mail').value = m; }); };
    const copiar = r.querySelector('#b-copiar');
    if (copiar) copiar.onclick = async () => {
      try { await navigator.clipboard.writeText('https://comadre.ar'); toast('Link copiado. Pegalo en Safari o Chrome.'); }
      catch (_) { toast('Copiá esta dirección: comadre.ar', 'error'); }
    };
    r.querySelectorAll('[data-modo]').forEach((b) => b.onclick = () => { st.modo = b.dataset.modo; redibujar(); });

    fMail.onsubmit = async (e) => {
      e.preventDefault();
      email = r.querySelector('#mail').value.trim().toLowerCase();
      const b = r.querySelector('#b-mail'); const txt = b.textContent; b.disabled = true;
      try {
        if (st.modo === 'entrar') {
          b.textContent = 'Ingresando…';
          await api.loginPassword(email, r.querySelector('#pass').value); // al entrar, la app se redibuja sola
          return;
        }
        b.textContent = 'Enviando…';
        await api.sendCode(email, st.modo === 'crear');
        guardarPendiente(email, st.modo);
        mostrarCodigo(`Te mandamos un código a <strong>${esc(email)}</strong>. Escribilo acá abajo. Si no lo ves, revisá Spam o Promociones.`);
      } catch (err) {
        const m = (err && err.message) || '';
        if (/invalid login credentials/i.test(m)) toast('Mail o contraseña incorrectos. Si nunca elegiste una contraseña, tocá "Olvidé mi contraseña".', 'error');
        else if (/signups not allowed|user not found/i.test(m)) toast('No encontramos una cuenta con ese mail. Tocá "Crear cuenta".', 'error');
        else if (/rate limit|security purposes|seconds/i.test(m)) toast('Ya te mandamos un código hace muy poco. Esperá un minuto y revisá tu mail antes de pedir otro.', 'error');
        else if (/email not confirmed/i.test(m)) toast('Tu mail todavía no está confirmado. Tocá "Olvidé mi contraseña" para recibir un código.', 'error');
        else toast(errMsg(err), 'error');
      }
      b.disabled = false; b.textContent = txt;
    };
    fCode.onsubmit = async (e) => {
      e.preventDefault();
      const code = r.querySelector('#code').value.replace(/\D/g, '');
      if (code.length < 6) { toast('Revisá el código: tiene que tener todos los números del mail', 'error'); return; }
      const b = r.querySelector('#b-code'); b.disabled = true;
      recordar(true); // después de entrar, pedimos la contraseña
      try { await api.verifyCode(email, code); borrarPendiente(); }
      catch (err) { recordar(false); toast('Código incorrecto o vencido. Si pediste más de uno, usá el del último mail.', 'error'); b.disabled = false; }
    };
    r.querySelector('#b-again').onclick = async (ev) => {
      const b = ev.currentTarget; b.disabled = true;
      try {
        await api.sendCode(email, st.modo === 'crear');
        guardarPendiente(email, st.modo);
        r.querySelector('#code').value = '';
        toast('Te mandamos un código nuevo. El anterior ya no sirve.');
      } catch (err) {
        const m = (err && err.message) || '';
        toast(/rate limit|security purposes|seconds/i.test(m) ? 'Esperá un minuto antes de pedir otro código.' : errMsg(err), 'error');
      }
      b.disabled = false;
    };
    r.querySelector('#b-other').onclick = () => {
      borrarPendiente();
      fCode.style.display = 'none'; fMail.style.display = 'flex'; r.querySelector('.seg').style.display = '';
    };
    const g = r.querySelector('#b-google');
    if (g) g.onclick = () => api.loginGoogle().catch((err) => toast(errMsg(err), 'error'));
  };
  return { html, mount, chrome: 'none' };
}

// Elegir contraseña (cuenta nueva o recuperación)
export async function elegirPassword(ctx) {
  const html = `<main class="screen full" style="padding-top:28px">
    <h1 class="h1">Elegí tu contraseña</h1>
    <p class="lead">La vas a usar para ingresar, junto con tu mail. Así no necesitás un código cada vez.</p>
    <form id="f" class="stack" style="gap:16px">
      <label class="field">Contraseña
        <input id="p1" type="password" autocomplete="new-password" minlength="8" required placeholder="Mínimo 8 caracteres">
      </label>
      <label class="field">Repetila
        <input id="p2" type="password" autocomplete="new-password" minlength="8" required>
      </label>
      <label class="check"><input id="ver" type="checkbox"><span>Mostrar contraseña</span></label>
      <button class="btn" id="b">Guardar contraseña</button>
    </form>
  </main>`;
  const mount = (r) => {
    const p1 = r.querySelector('#p1'), p2 = r.querySelector('#p2');
    r.querySelector('#ver').onchange = (e) => { p1.type = p2.type = e.target.checked ? 'text' : 'password'; };
    r.querySelector('#f').onsubmit = async (e) => {
      e.preventDefault();
      if (p1.value.length < 8) { toast('La contraseña tiene que tener al menos 8 caracteres.', 'error'); return; }
      if (p1.value !== p2.value) { toast('Las dos contraseñas no coinciden.', 'error'); return; }
      const b = r.querySelector('#b'); b.disabled = true;
      try {
        await api.setPassword(p1.value);
        recordar(false); st.modo = 'entrar';
        toast('¡Listo! Desde ahora ingresás con tu mail y tu contraseña.');
        ctx.refresh();
      } catch (err) {
        const m = (err && err.message) || '';
        toast(/weak|short|least/i.test(m) ? 'Esa contraseña es muy fácil. Probá con una más larga, con letras y números.'
          : /same/i.test(m) ? 'Tiene que ser distinta de la anterior.' : errMsg(err), 'error');
        b.disabled = false;
      }
    };
  };
  return { html, mount, chrome: 'none' };
}

export async function onboarding(ctx) {
  const p = ctx.perfil || {};
  const nombre = p.nombre_visible && !/^Mamá (Co-madrear|Re-UPA)$/.test(p.nombre_visible) ? p.nombre_visible : '';
  const html = `<main class="screen full" style="padding-top:28px">
    <h1 class="h1">Sumate a la comunidad</h1>
    <p class="lead">Co-madrear es una comunidad de mamás. Contanos cómo te llamás y por dónde estás, para mostrarte equipos cerca.</p>
    <form id="f" class="stack" style="gap:16px">
      <label class="field">¿Cómo querés que te vean las otras mamás?
        <input id="nombre" required maxlength="30" value="${esc(nombre)}" placeholder="Ej.: Sofía M.">
        <span class="hint">Nombre y la inicial del apellido es suficiente.</span>
      </label>
      <label class="field">Barrio
        <select id="barrio" required>
          <option value="">Elegí tu barrio</option>
          ${BARRIOS.map(([b]) => `<option ${p.barrio === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}
        </select>
      </label>
      <div class="card" style="background:var(--sage-xl)">
        <p class="h3">Ubicación</p>
        <p class="small">Usamos tu ubicación solo para calcular distancias. Las demás ven tu barrio y una distancia aproximada, nunca tu dirección.</p>
        <button type="button" class="btn sec sm" id="b-geo">${icon('pin', 20)}Usar mi ubicación actual</button>
        <p class="small" id="geo-st">Si preferís no compartirla, usamos el centro de tu barrio.</p>
      </div>
      <button class="btn" id="b-save">Empezar a explorar</button>
    </form>
  </main>`;

  const mount = (r) => {
    let coords = null;
    r.querySelector('#b-geo').onclick = () => {
      const st = r.querySelector('#geo-st');
      if (!navigator.geolocation) { st.textContent = 'Tu navegador no permite compartir la ubicación. Usamos tu barrio.'; return; }
      st.textContent = 'Buscando tu ubicación…';
      navigator.geolocation.getCurrentPosition(
        (pos) => { coords = [pos.coords.latitude, pos.coords.longitude]; st.innerHTML = `${icon('check', 16)} ¡Listo! Ubicación guardada (aproximada).`; },
        () => { st.textContent = 'No pudimos obtener tu ubicación. Usamos el centro de tu barrio.'; },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
      );
    };
    r.querySelector('#f').onsubmit = async (e) => {
      e.preventDefault();
      const nombreV = r.querySelector('#nombre').value.trim();
      const barrio = r.querySelector('#barrio').value;
      const b = BARRIOS.find((x) => x[0] === barrio);
      const [lat, lng] = coords || [b[1], b[2]];
      const btn = r.querySelector('#b-save'); btn.disabled = true;
      try {
        await api.updateProfile(ctx.uid, { nombre_visible: nombreV, barrio });
        await api.setLocation(ctx.uid, lat, lng);
        await ctx.reloadProfile();
        toast('¡Bienvenida a Co-madrear!');
        ctx.go('/explorar');
      } catch (err) { toast(errMsg(err), 'error'); btn.disabled = false; }
    };
  };
  return { html, mount, chrome: 'none' };
}
