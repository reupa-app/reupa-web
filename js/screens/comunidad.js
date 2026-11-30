// Comunidad: contador de impacto, Embajadora del barrio y muro de agradecimientos.
import * as api from '../api.js';
import { esc, icon, money, initial } from '../ui.js';

const num = (n) => Number(n || 0).toLocaleString('es-AR');

// "Recién", "Hace 2 horas", "Ayer", "Hace 3 días"…
function hace(d) {
  const min = Math.round((Date.now() - new Date(d).getTime()) / 60000);
  if (min < 2) return 'Recién';
  if (min < 60) return `Hace ${min} minutos`;
  const h = Math.round(min / 60);
  if (h < 24) return h === 1 ? 'Hace 1 hora' : `Hace ${h} horas`;
  const dias = Math.round(h / 24);
  if (dias === 1) return 'Ayer';
  if (dias < 30) return `Hace ${dias} días`;
  return new Date(d).toLocaleDateString('es-AR', { day: 'numeric', month: 'long' });
}

export async function view(ctx) {
  const p = ctx.perfil;
  const [imp, emb, muro] = await Promise.all([api.impacto(null), api.embajadoraDe(p.barrio), api.muro()]);
  const profs = await api.profilesByIds(muro.flatMap((a) => [a.autora_id, a.destinataria_id]));
  const nombre = (id) => esc(profs[id]?.nombre_visible || 'Una mamá');

  const html = `<main class="screen">
    <h1 class="h1">Nuestra comunidad</h1>

    <div class="impact">
      <p class="impact-title">Impacto de Co-madrear</p>
      <div class="impact-grid">
        <div><strong>${num(imp.equipos_reutilizados)}</strong><span>equipos reutilizados</span></div>
        <div><strong>${money(imp.ahorro) || '$ 0'}</strong><span>ahorrados por las familias</span></div>
        <div><strong>${num(imp.regalos_y_prestamos)}</strong><span>regalos y préstamos</span></div>
        <div><strong>${num(imp.agradecimientos)}</strong><span>agradecimientos</span></div>
      </div>
      <p class="impact-note">Cifras estimadas: el ahorro es lo que costaría el equipo nuevo menos lo que se pagó por usarlo.</p>
    </div>

    ${emb ? `<div class="card" style="flex-direction:row;align-items:center;gap:12px">
      <span class="avatar">${initial(emb.nombre_visible)}</span>
      <span class="stack" style="gap:2px">
        <strong>${esc(emb.nombre_visible)}, tu Embajadora de ${esc(emb.barrio)}</strong>
        <span class="small">Te ayuda con dudas y organiza encuentros de mamás del barrio.</span>
      </span>
    </div>` : ''}

    <h2 class="h2">Muro de agradecimientos</h2>
    ${muro.length ? muro.map((a) => `<div class="card thanks">
      <span class="thanks-who">${nombre(a.autora_id)} → ${nombre(a.destinataria_id)}${a.equipos?.titulo ? ' · ' + esc(a.equipos.titulo) : ''}</span>
      <p>“${esc(a.texto)}”</p>
      <span class="small">${hace(a.created_at)}</span>
    </div>`).join('') : `<div class="empty">${icon('heart', 36)}
      <p class="small">Todavía no hay agradecimientos. Cuando recibas un equipo, dejale un gracias a la mamá que te lo dio desde <a href="#/reservas">Mis reservas</a>.</p></div>`}

    <div class="card" style="background:var(--coral-l)">
      <div class="between"><strong style="color:var(--coral-ink);font-size:17px">Padriná a una mamá</strong><span class="tag gray" style="background:#fff">Próximamente</span></div>
      <p class="small" style="color:var(--coral-ink)">Pagá el depósito o el alquiler de una mamá que lo necesita. Ella lo pide de forma privada, sin tener que justificarlo.</p>
    </div>
    <p class="small" style="display:flex;align-items:center;justify-content:center;gap:6px;color:var(--ink2);font-weight:700">${icon('leaf', 18)}Un planeta para nuestros hijos</p>
  </main>`;
  return { html };
}
