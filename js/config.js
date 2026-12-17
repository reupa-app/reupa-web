// Configuración pública de Co-madrear.
// La "publishable key" es pública por diseño: la seguridad la dan las reglas (RLS) de la base.
// NUNCA pongas acá la "secret key".
export const SUPABASE_URL = 'https://zflmowlytgdwutrnxmhu.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_aHwiIeXj2Mfl9S7nFsSNWQ_lklA5JQ3';

// Se activa cuando configuremos el login con Google en Supabase.
export const GOOGLE_ENABLED = false;

// Radio de búsqueda por defecto (km). 0 = "Todas": se ve todo lo publicado, ordenado de lo más cercano a lo más lejano.
// Mientras haya pocas publicaciones conviene 0; cuando crezca la comunidad se puede volver a 5.
export const RADIO_DEFAULT = 0;

// Redes de la marca
export const INSTAGRAM = 'co.madrear';
