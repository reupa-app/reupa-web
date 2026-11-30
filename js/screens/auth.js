// Bienvenida, ingreso con mail y primer perfil.
import * as api from '../api.js';
import { GOOGLE_ENABLED, INSTAGRAM } from '../config.js';
import { BARRIOS } from '../constants.js';
import { esc, icon, LOGO, WORDMARK, toast, errMsg, instaLink } from '../ui.js';

export async function login() {
  const html = `<main class="screen full center" style="gap:20px;padding-top:40px">
    <div class="welcome-logo">${LOGO}</div>
    <div class="stack" style="gap:6px;align-items:center">
      <h1 style="margin:0">${WORDMARK(46)}</h1>
      <p style="font-size:20px;font-weight:700;color:var(--coral)">de mamá a mamá</p>
    </div>
    <p class="lead" style="max-width:320px">Alquilá, prestá, regalá o vendé los equipos que tu bebé ya no usa. Encontrá lo que necesitás cerca tuyo.</p>

    <form id="f-mail" class="stack" style="width:100%;text-align:left;margin-top:8px">
      <label class="field">Tu mail
        <input id="mail" type="email" inputmode="email" autocomplete="email" required placeholder="nombre@mail.com">
      </label>
      <label class="check"><input id="soy" type="checkbox" required><span>Soy mamá y acepto los <a href="#/legal/terminos">términos</a>, la <a href="#/legal/privacidad">política de privacidad</a> y las <a href="#/legal/normas">normas de seguridad</a> de Co-madrear.</span></label>
      <button class="btn" id="b-mail">Entrar o crear cuenta</button>
    </form>

    <form id="f-code" class="stack" style="width:100%;text-align:left;display:none">
      <div class="info">${icon('chat', 20)}<span id="sent-msg"></span></div>
      <label class="field">¿Te llegó un código? Escribilo acá
        <input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="12345678">
      </label>
      <button class="btn" id="b-code">Confirmar código</button>
      <button type="button" class="link" id="b-other">Usar otro mail</button>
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
    fMail.onsubmit = async (e) => {
      e.preventDefault();
      email = r.querySelector('#mail').value.trim().toLowerCase();
      const b = r.querySelector('#b-mail'); b.disabled = true; b.textContent = 'Enviando…';
      try {
        await api.sendLogin(email);
        r.querySelector('#sent-msg').innerHTML = `Te mandamos un mail a <strong>${esc(email)}</strong>. Copiá el código que te llegó y escribilo acá abajo. Si no lo ves, revisá Spam o Promociones.`;
        fMail.style.display = 'none'; fCode.style.display = 'flex';
      } catch (err) { toast(errMsg(err), 'error'); }
      b.disabled = false; b.textContent = 'Entrar o crear cuenta';
    };
    fCode.onsubmit = async (e) => {
      e.preventDefault();
      const code = r.querySelector('#code').value.replace(/\D/g, '');
      if (code.length < 6) { toast('Revisá el código: tiene que tener todos los números del mail', 'error'); return; }
      const b = r.querySelector('#b-code'); b.disabled = true;
      try { await api.verifyCode(email, code); } // al entrar, la sesión cambia y la app se redibuja sola
      catch (err) { toast('Código incorrecto o vencido', 'error'); b.disabled = false; }
    };
    r.querySelector('#b-other').onclick = () => { fCode.style.display = 'none'; fMail.style.display = 'flex'; };
    const g = r.querySelector('#b-google');
    if (g) g.onclick = () => api.loginGoogle().catch((err) => toast(errMsg(err), 'error'));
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
