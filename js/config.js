// Configuración pública de Co-madrear.
// La "publishable key" es pública por diseño: la seguridad la dan las reglas (RLS) de la base.
// NUNCA pongas acá la "secret key".
export const SUPABASE_URL = 'https://zflmowlytgdwutrnxmhu.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_aHwiIeXj2Mfl9S7nFsSNWQ_lklA5JQ3';

// Se activa cuando configuremos el login con Google en Supabase.
export const GOOGLE_ENABLED = false;

// Radio de búsqueda por defecto (km)
export const RADIO_DEFAULT = 5;

// Redes de la marca
export const INSTAGRAM = 'co.madrear';
