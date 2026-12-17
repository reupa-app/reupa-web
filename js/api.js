// Capa de datos: todo lo que habla con Supabase pasa por acá.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

let sb = null;

export async function init() {
  if (window.__REUPA_CLIENT__) { sb = window.__REUPA_CLIENT__; return sb; } // usado en pruebas
  const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
  sb = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' }
  });
  return sb;
}

const ok = ({ data, error }) => { if (error) throw error; return data; };

// ---------- Sesión ----------
export async function session() { const { data } = await sb.auth.getSession(); return data.session; }
export function onAuth(cb) { sb.auth.onAuthStateChange((_e, s) => cb(s)); }
// Código por mail: solo para crear la cuenta o recuperar la contraseña
export async function sendCode(email, crear) {
  const redirect = location.origin + location.pathname;
  ok(await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect, shouldCreateUser: !!crear } }));
}
export async function loginPassword(email, password) {
  ok(await sb.auth.signInWithPassword({ email, password }));
}
export async function setPassword(password) {
  ok(await sb.auth.updateUser({ password, data: { tiene_password: true } }));
}
export async function verifyCode(email, token) {
  ok(await sb.auth.verifyOtp({ email, token, type: 'email' }));
}
export async function loginGoogle() {
  ok(await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } }));
}
export async function logout() { await sb.auth.signOut(); }

// ---------- Perfil ----------
export async function myProfile(uid) {
  const perfil = ok(await sb.from('profiles').select('*').eq('id', uid).maybeSingle());
  const priv = ok(await sb.from('datos_privados').select('*').eq('id', uid).maybeSingle());
  return { perfil, priv };
}
export async function updateProfile(uid, campos) {
  ok(await sb.from('profiles').update(campos).eq('id', uid));
}
export async function setLocation(uid, lat, lng) {
  ok(await sb.from('datos_privados').update({ lat, lng }).eq('id', uid));
}
export async function profilesByIds(ids) {
  const uniq = [...new Set(ids.filter(Boolean))];
  if (!uniq.length) return {};
  const rows = ok(await sb.from('profiles').select('id, nombre_visible, barrio, fundadora, verificada, embajadora').in('id', uniq));
  return Object.fromEntries(rows.map((r) => [r.id, r]));
}
export async function rating(uid) {
  const rows = ok(await sb.from('resenas').select('puntaje').eq('destinataria_id', uid));
  if (!rows.length) return { avg: null, count: 0 };
  return { avg: rows.reduce((a, r) => a + r.puntaje, 0) / rows.length, count: rows.length };
}

// ---------- Equipos ----------
// radio 0 = sin límite de distancia (todo lo publicado, de lo más cercano a lo más lejano)
export async function nearby(lat, lng, radio, categoria) {
  const r = radio > 0 ? radio : 100000;
  return ok(await sb.rpc('equipos_cercanos', { p_lat: lat, p_lng: lng, p_radio_km: r, p_categoria: categoria || null }));
}
export async function getEquipo(id) {
  return ok(await sb.from('equipos').select('*').eq('id', id).maybeSingle());
}
export async function myEquipos(uid) {
  return ok(await sb.from('equipos').select('*').eq('proveedora_id', uid).order('created_at', { ascending: false }));
}
export async function uploadFoto(uid, blob) {
  const path = `${uid}/${crypto.randomUUID()}.jpg`;
  ok(await sb.storage.from('fotos-equipos').upload(path, blob, { contentType: 'image/jpeg', upsert: false }));
  return sb.storage.from('fotos-equipos').getPublicUrl(path).data.publicUrl;
}
export async function publishEquipo(row) {
  return ok(await sb.from('equipos').insert(row).select().single());
}
export async function updateEquipo(id, campos) {
  ok(await sb.from('equipos').update(campos).eq('id', id));
}
// Editar una publicación: si la base no actualizó nada (por permisos), avisar en vez de fingir que se guardó
export async function editEquipo(id, campos) {
  const rows = ok(await sb.from('equipos').update(campos).eq('id', id).select('id'));
  if (!rows || !rows.length) throw new Error('No pudimos guardar los cambios de esta publicación.');
}
export async function deleteEquipo(id) {
  ok(await sb.from('equipos').delete().eq('id', id));
}

// ---------- Chat ----------
export async function getOrCreateConversation(equipoId, uid) {
  const found = ok(await sb.from('conversaciones').select('*').eq('equipo_id', equipoId).eq('interesada_id', uid).maybeSingle());
  if (found) return found;
  return ok(await sb.from('conversaciones').insert({ equipo_id: equipoId, interesada_id: uid }).select().single());
}
export async function conversations() {
  const convs = ok(await sb.from('conversaciones').select('*, equipos(titulo, fotos)').order('created_at', { ascending: false }));
  if (!convs.length) return [];
  const msgs = ok(await sb.from('mensajes').select('conversacion_id, texto, autora_id, leido, created_at')
    .in('conversacion_id', convs.map((c) => c.id)).order('created_at', { ascending: false }).limit(500));
  return convs.map((c) => {
    const mine = msgs.filter((m) => m.conversacion_id === c.id);
    return { ...c, last: mine[0] || null, msgs: mine };
  });
}
export async function getConversation(id) {
  return ok(await sb.from('conversaciones').select('*, equipos(titulo, fotos, modalidades)').eq('id', id).maybeSingle());
}
export async function messages(convId) {
  return ok(await sb.from('mensajes').select('*').eq('conversacion_id', convId).order('created_at', { ascending: true }));
}
export async function sendMessage(convId, uid, texto) {
  ok(await sb.from('mensajes').insert({ conversacion_id: convId, autora_id: uid, texto }));
}
export async function unreadCount(uid) {
  const { count, error } = await sb.from('mensajes').select('id', { count: 'exact', head: true })
    .eq('leido', false).neq('autora_id', uid);
  return error ? 0 : (count || 0);
}
export async function markRead(convId, uid) {
  await sb.from('mensajes').update({ leido: true }).eq('conversacion_id', convId).neq('autora_id', uid).eq('leido', false);
}
export function subscribeMessages(convId, cb) {
  if (!sb.channel) return () => {};
  const ch = sb.channel('chat-' + convId)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'mensajes', filter: 'conversacion_id=eq.' + convId }, cb)
    .subscribe();
  return () => sb.removeChannel(ch);
}

// ---------- Reservas ----------
export async function createReserva(row) {
  return ok(await sb.from('reservas').insert(row).select().single());
}
export async function myReservas() {
  return ok(await sb.from('reservas').select('*, equipos(titulo, fotos)').order('created_at', { ascending: false }));
}
export async function setReservaEstado(id, estado) {
  ok(await sb.from('reservas').update({ estado }).eq('id', id));
}
export async function myReviews(uid) {
  return ok(await sb.from('resenas').select('reserva_id').eq('autora_id', uid));
}
export async function createReview(reservaId, uid, destinatariaId, puntaje, comentario) {
  ok(await sb.from('resenas').insert({ reserva_id: reservaId, autora_id: uid, destinataria_id: destinatariaId, puntaje, comentario: comentario || null }));
}

// ---------- Pedidos ----------
export async function createPedido(row) {
  ok(await sb.from('pedidos').insert(row));
}
export async function pedidosCercanos(lat, lng, radio) {
  return ok(await sb.rpc('pedidos_cercanos', { p_lat: lat, p_lng: lng, p_radio_km: radio, p_categoria: null }));
}
export async function myPedidos(uid) {
  return ok(await sb.from('pedidos').select('*, ofertas_pedido(id, oferente_id, equipo_id)').eq('autora_id', uid)
    .eq('estado', 'abierto').order('created_at', { ascending: false }));
}
export async function myOfertas(uid) {
  return ok(await sb.from('ofertas_pedido').select('pedido_id').eq('oferente_id', uid));
}
export async function offer(pedidoId, uid, equipoId) {
  ok(await sb.from('ofertas_pedido').insert({ pedido_id: pedidoId, oferente_id: uid, equipo_id: equipoId || null }));
}
export async function closePedido(id) {
  ok(await sb.from('pedidos').update({ estado: 'resuelto' }).eq('id', id));
}

// ---------- Comunidad ----------
export async function impacto(barrio) {
  const rows = ok(await sb.rpc('impacto', { p_barrio: barrio || null }));
  return rows[0] || { equipos_reutilizados: 0, ahorro: 0, regalos_y_prestamos: 0, agradecimientos: 0 };
}
export async function embajadoraDe(barrio) {
  if (!barrio) return null;
  return ok(await sb.from('profiles').select('id, nombre_visible, barrio').eq('embajadora', true).eq('barrio', barrio).limit(1).maybeSingle());
}
export async function muro(limit = 30) {
  return ok(await sb.from('agradecimientos').select('id, autora_id, destinataria_id, texto, created_at, equipos(titulo)')
    .order('created_at', { ascending: false }).limit(limit));
}
export async function myAgradecimientos(uid) {
  return ok(await sb.from('agradecimientos').select('reserva_id').eq('autora_id', uid));
}
export async function agradecer(reservaId, uid, texto) {
  ok(await sb.from('agradecimientos').insert({ reserva_id: reservaId, autora_id: uid, destinataria_id: uid, texto }));
}

// ---------- Reportes y bloqueos ----------
export async function reportar(row) {
  ok(await sb.from('reportes').insert(row));
}
export async function bloquear(uid, otraId) {
  ok(await sb.from('bloqueos').upsert({ bloqueadora_id: uid, bloqueada_id: otraId }, { onConflict: 'bloqueadora_id,bloqueada_id', ignoreDuplicates: true }));
}
export async function desbloquear(uid, otraId) {
  ok(await sb.from('bloqueos').delete().eq('bloqueadora_id', uid).eq('bloqueada_id', otraId));
}
export async function myBloqueos(uid) {
  return ok(await sb.from('bloqueos').select('bloqueada_id').eq('bloqueadora_id', uid));
}

// ---------- Administración ----------
// Números de la prueba: la base solo los devuelve a perfiles marcados como admin
export async function numerosPrueba() {
  const rows = ok(await sb.rpc('numeros_prueba'));
  return rows[0] || null;
}
