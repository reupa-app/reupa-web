// Guía para instalar Co-madrear en el celular (agregarla a la pantalla de inicio).
// Se muestra antes de ingresar, solo en celulares y solo si la app no está instalada.
import { icon, LOGO, WORDMARK, toast } from '../ui.js';

const LINK = 'https://comadre.ar';
const SALTEAR = 'comadrear_sin_instalar';

const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
const esIOS = /iPhone|iPad|iPod/i.test(ua) || (typeof navigator !== 'undefined' && navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const esAndroid = /Android/i.test(ua);
const enAppSocial = /Instagram|FBAN|FBAV|FB_IAB|Messenger|TikTok|musical_ly|BytedanceWebview|Line\//i.test(ua);
const chromeIOS = /CriOS|FxiOS|EdgiOS/i.test(ua);

export const instalada = () => {
  try { return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; }
  catch (_) { return false; }
};
const salteada = () => { try { return localStorage.getItem(SALTEAR) === '1'; } catch (_) { return false; } };
const saltear = () => { try { localStorage.setItem(SALTEAR, '1'); } catch (_) {} };

// Solo en celulares, sin instalar, y si no eligió seguir en el navegador
export const debeMostrar = () => (esIOS || esAndroid) && !instalada() && !salteada();
export const sePuedeInstalar = () => !instalada();

// Android: Chrome ofrece instalar con un toque. Guardamos ese ofrecimiento para nuestro botón.
let ofrecimiento = null;
let alCambiar = null;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ofrecimiento = e; if (alCambiar) alCambiar(); });
  window.addEventListener('appinstalled', () => { ofrecimiento = null; saltear(); toast('¡Listo! Abrí Co-madrear desde tu pantalla de inicio.'); });
}

const paso = (n, html) => `<li><span class="num">${n}</span><span>${html}</span></li>`;
const COMPARTIR = `<span class="key" aria-label="Compartir">${icon('share', 20)}</span>`;

function pasosIOS() {
  return `<ol class="install-steps">
    ${paso(1, chromeIOS
      ? `Tocá <strong>Compartir</strong> ${COMPARTIR} arriba a la derecha, en la barra de la dirección.`
      : `Tocá <strong>Compartir</strong> ${COMPARTIR} abajo en Safari. Si no lo ves, tocá <strong>⋯</strong> abajo a la derecha.`)}
    ${paso(2, 'Bajá y tocá <strong>«Agregar a inicio»</strong>.')}
    ${paso(3, 'Tocá <strong>«Agregar»</strong> arriba a la derecha.')}
    ${paso(4, 'Buscá <strong>Co-madrear</strong> en tu pantalla de inicio y abrila desde ahí.')}
  </ol>
  <p class="small">¿No te aparece «Agregar a inicio»? Abrí el link en <strong>Safari</strong>: copialo y pegalo ahí.</p>`;
}

function pasosAndroid() {
  return `<button class="btn" id="b-instalar" style="display:${ofrecimiento ? 'flex' : 'none'}">${icon('plus', 22)}Instalar Co-madrear</button>
  <ol class="install-steps" id="pasos-android" style="display:${ofrecimiento ? 'none' : 'flex'}">
    ${paso(1, 'En Chrome, tocá <strong>⋮</strong> arriba a la derecha.')}
    ${paso(2, 'Tocá <strong>«Instalar app»</strong> o <strong>«Agregar a la pantalla principal»</strong>.')}
    ${paso(3, 'Confirmá con <strong>«Instalar»</strong>.')}
    ${paso(4, 'Buscá <strong>Co-madrear</strong> en tus apps y abrila desde ahí.')}
  </ol>`;
}

function avisoAppSocial() {
  return `<div class="info coral" style="text-align:left;flex-direction:column;gap:8px">
    <span><strong>Estás dentro de una red social y desde acá no se puede instalar.</strong>
    Tocá <strong>⋯</strong> (arriba a la derecha) y elegí <strong>«Abrir en el navegador»</strong>${esAndroid ? '' : ' o «Abrir en Safari»'}.
    Si no aparece, copiá el link y pegalo en ${esAndroid ? 'Chrome' : 'Safari'}.</span>
    ${esAndroid ? '<a class="btn sm" href="intent://comadre.ar#Intent;scheme=https;package=com.android.chrome;end">Abrir en Chrome</a>' : ''}
  </div>`;
}

export async function guia(ctx) {
  const celular = esIOS || esAndroid;
  const html = `<main class="screen full center" style="gap:18px;padding-top:32px">
    <div class="welcome-logo">${LOGO}</div>
    <div class="stack" style="gap:6px;align-items:center">
      <h1 style="margin:0">${WORDMARK(40)}</h1>
      <p style="font-size:18px;font-weight:700;color:var(--coral)">de mamá a mamá</p>
    </div>

    <div class="card install">
      <h2 class="h2" style="text-align:center">Primero, instalá la app</h2>
      <p class="lead" style="text-align:center">Así queda en tu teléfono como cualquier app. Después entrás con tu mail desde ahí.</p>
      ${enAppSocial ? avisoAppSocial() : ''}
      ${!celular ? '<p class="lead" style="text-align:center">Abrí <strong>comadre.ar</strong> desde tu celular para instalarla.</p>'
        : esIOS ? pasosIOS() : pasosAndroid()}
      ${esIOS && ctx.session ? '<p class="small" style="text-align:center">En la app vas a tener que ingresar de nuevo con tu mail y contraseña: es una sola vez.</p>' : ''}
      <button type="button" class="link" id="b-copiar" style="align-self:center">Copiar el link</button>
    </div>

    <button type="button" class="link" id="b-seguir" style="align-self:center;color:var(--muted)">Seguir en el navegador por ahora</button>
  </main>`;

  const mount = (r) => {
    r.querySelector('#b-copiar').onclick = async () => {
      try { await navigator.clipboard.writeText(LINK); toast('Link copiado.'); }
      catch (_) { toast('Copiá esta dirección: comadre.ar', 'error'); }
    };
    r.querySelector('#b-seguir').onclick = () => {
      saltear();
      if (location.hash === '#/instalar') ctx.go('/explorar'); else ctx.refresh();
    };
    const boton = r.querySelector('#b-instalar');
    const mostrarBoton = () => {
      if (!boton) return;
      boton.style.display = ofrecimiento ? 'flex' : 'none';
      r.querySelector('#pasos-android').style.display = ofrecimiento ? 'none' : 'flex';
    };
    if (boton) boton.onclick = async () => {
      if (!ofrecimiento) return;
      ofrecimiento.prompt();
      try { await ofrecimiento.userChoice; } catch (_) {}
      ofrecimiento = null; mostrarBoton();
    };
    alCambiar = mostrarBoton;
    return () => { alCambiar = null; };
  };
  return { html, mount, chrome: 'none' };
}
