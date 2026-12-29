// Perfil: datos públicos, insignia Fundadora, mis equipos y edición.
import * as api from '../api.js';
import { sePuedeInstalar } from './instalar.js';
import { BARRIOS, MODALIDADES, barrioOptions, label } from '../constants.js';
import { esc, icon, toast, errMsg, initial, photo, stars, instaLink, fecha } from '../ui.js';
import { INSTAGRAM } from '../config.js';
import { invalidate } from './explorar.js';

export async function view(ctx) {
  const p = ctx.perfil;
  const [equipos, rat, reservas] = await Promise.all([api.myEquipos(ctx.uid), api.rating(ctx.uid), api.myReservas()]);
  const pendientes = reservas.filter((x) => x.proveedora_id === ctx.uid && x.estado === 'pendiente').length;
  const hechas = reservas.filter((x) => ['aceptada', 'en_curso', 'finalizada'].includes(x.estado)).length;
  // Estado de cada equipo según su reserva activa (si tiene)
  const VERBO = { alquiler: 'Alquilado', prestamo: 'Prestado', regalo: 'Regalado', venta: 'Vendido' };
  const estadoDe = (e) => {
    const r = reservas.find((x) => x.equipo_id === e.id && x.proveedora_id === ctx.uid && ['aceptada', 'en_curso'].includes(x.estado));
    const cerrada = reservas.find((x) => x.equipo_id === e.id && x.estado === 'finalizada' && ['regalo', 'venta'].includes(x.modalidad));
    if (!r && cerrada && !e.disponible) return VERBO[cerrada.modalidad];
    if (!r) return e.disponible ? 'Disponible' : 'Pausado';
    if (r.estado === 'aceptada') return `Reservado desde el ${fecha(r.fecha_inicio)}`;
    return VERBO[r.modalidad] + (r.fecha_fin ? ` hasta el ${fecha(r.fecha_fin)}` : '');
  };
  const html = `<main class="screen">
    <div class="row" style="gap:14px">
      <span class="avatar lg">${initial(p.nombre_visible)}</span>
      <div class="stack" style="gap:4px">
        <span style="font-size:22px;font-weight:800">${esc(p.nombre_visible)}</span>
        <span class="small">${esc(p.barrio || '')}${p.verificada ? ' · identidad verificada' : ''}</span>
        <div class="row" style="gap:6px;flex-wrap:wrap">
          ${p.fundadora ? '<span class="tag fund">Fundadora · sin comisión</span>' : ''}
          ${stars(rat.avg, rat.count)}
        </div>
      </div>
    </div>
    <div class="grid3">
      <div class="card stat"><strong>${equipos.length}</strong><span>Equipos publicados</span></div>
      <div class="card stat"><strong>${hechas}</strong><span>Préstamos y alquileres</span></div>
      <div class="card stat"><strong>${rat.count ? rat.avg.toFixed(1).replace('.', ',') : '–'}</strong><span>Calificación</span></div>
    </div>
    <div class="grid2">
      <a class="btn sec sm" href="#/reservas">${icon('cal', 20)}Mis reservas${pendientes ? ` (${pendientes} nueva${pendientes > 1 ? 's' : ''})` : ''}</a>
      <a class="btn sec sm" href="#/chats">${icon('chat', 20)}Mensajes</a>
    </div>

    <div class="between"><h2 class="h3">Mis equipos (${equipos.length})</h2><a class="link" href="#/publicar">+ Publicar</a></div>
    ${equipos.length ? equipos.map((e) => `<div class="card" style="flex-direction:row;align-items:center;gap:12px">
      <a class="thumb" href="#/equipo/${esc(e.id)}">${photo(e.fotos)}</a>
      <div class="stack" style="gap:2px;flex:1;min-width:0">
        <a href="#/equipo/${esc(e.id)}" style="font-weight:800;color:inherit;text-decoration:none">${esc(e.titulo)}</a>
        <span class="small">${e.modalidades.map((m) => label(MODALIDADES, m)).join(' · ')} · ${esc(estadoDe(e))}</span>
      </div>
      <a class="round" href="#/publicar/${esc(e.id)}" aria-label="Editar ${esc(e.titulo)}" style="background:var(--bg)">${icon('edit', 20)}</a>
      <button class="chip" data-toggle="${e.id}" data-on="${e.disponible}" style="min-height:40px">${e.disponible ? 'Pausar' : 'Activar'}</button>
      <button class="round" data-del="${e.id}" aria-label="Borrar ${esc(e.titulo)}" style="background:var(--bg)">${icon('trash', 20)}</button>
    </div>`).join('') : `<div class="empty"><p class="small">Todavía no publicaste nada. ¿Hay algo que tu bebé ya no use?</p><a class="btn sm" href="#/publicar">Publicar un equipo</a></div>`}

    <div class="card" style="align-items:center;text-align:center;background:var(--coral-l)">
      <p style="font-weight:800;color:var(--coral-ink)">Contale a otras mamás</p>
      <p class="small" style="color:var(--coral-ink)">Novedades, equipos destacados e historias de la comunidad.</p>
      ${instaLink(INSTAGRAM)}
    </div>
    <a class="btn light sm" href="#/perfil/editar">Editar mi perfil y ubicación</a>
    ${sePuedeInstalar() ? '<a class="btn light sm" href="#/instalar">Instalar la app en mi celular</a>' : ''}
    <button class="btn light sm" id="out">Cerrar sesión</button>
    <p class="small" style="text-align:center"><a href="#/legal/terminos">Términos</a> · <a href="#/legal/privacidad">Privacidad</a> · <a href="#/legal/normas">Normas de seguridad</a></p>
    <p class="small" style="display:flex;align-items:center;justify-content:center;gap:6px;color:var(--ink2);font-weight:700">${icon('leaf', 18)}Un planeta para nuestros hijos</p>
  </main>`;

  const mount = (r) => {
    r.querySelectorAll('[data-toggle]').forEach((b) => b.onclick = async () => {
      b.disabled = true;
      try { await api.updateEquipo(b.dataset.toggle, { disponible: b.dataset.on !== 'true' }); invalidate(); ctx.refresh(); }
      catch (e) { toast(errMsg(e), 'error'); b.disabled = false; }
    });
    r.querySelectorAll('[data-del]').forEach((b) => b.onclick = async () => {
      if (!confirm('¿Borrar esta publicación? No se puede deshacer.')) return;
      b.disabled = true;
      try { await api.deleteEquipo(b.dataset.del); invalidate(); toast('Publicación borrada.'); ctx.refresh(); }
      catch (e) {
        toast(/foreign key|violates/i.test(e.message || '') ? 'Tiene reservas asociadas: en lugar de borrarla, pausala.' : errMsg(e), 'error');
        b.disabled = false;
      }
    });
    r.querySelector('#out').onclick = async () => { await api.logout(); location.hash = ''; };
  };
  return { html, mount };
}

export async function edit(ctx) {
  const p = ctx.perfil;
  const html = `<main class="screen">
    <div class="row"><a class="round" href="#/perfil" aria-label="Volver">${icon('back')}</a><h1 class="h1">Mi perfil</h1></div>
    <form id="f" class="stack" style="gap:16px">
      <label class="field">Nombre visible
        <input id="nombre" required maxlength="30" value="${esc(p.nombre_visible)}">
      </label>
      <label class="field">Barrio o localidad
        <select id="barrio" required>${barrioOptions(p.barrio)}</select>
      </label>
      <div class="card" style="background:var(--sage-xl)">
        <p class="small">Si te mudaste o querés más precisión, actualizá tu ubicación. Nadie ve tu dirección.</p>
        <button type="button" class="btn sec sm" id="geo">${icon('pin', 20)}Usar mi ubicación actual</button>
        <p class="small" id="geo-st"></p>
      </div>
      <button class="btn">Guardar</button>
    </form>
  </main>`;
  const mount = (r) => {
    let coords = null;
    r.querySelector('#geo').onclick = () => {
      const s = r.querySelector('#geo-st');
      if (!navigator.geolocation) { s.textContent = 'Tu navegador no permite compartir la ubicación. Se usa el centro de tu barrio.'; return; }
      s.textContent = 'Buscando tu ubicación…';
      navigator.geolocation.getCurrentPosition(
        (pos) => { coords = [pos.coords.latitude, pos.coords.longitude]; s.textContent = 'Ubicación lista. Tocá Guardar.'; },
        () => { s.textContent = 'No pudimos obtenerla. Se usa el centro de tu barrio.'; });
    };
    r.querySelector('#f').onsubmit = async (e) => {
      e.preventDefault();
      const barrio = r.querySelector('#barrio').value;
      const b = BARRIOS.find((x) => x[0] === barrio);
      try {
        await api.updateProfile(ctx.uid, { nombre_visible: r.querySelector('#nombre').value.trim(), barrio });
        if (coords || barrio !== p.barrio) await api.setLocation(ctx.uid, ...(coords || [b[1], b[2]]));
        await ctx.reloadProfile(); invalidate();
        toast('Perfil actualizado.'); ctx.go('/perfil');
      } catch (err) { toast(errMsg(err), 'error'); }
    };
  };
  return { html, mount };
}
