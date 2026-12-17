// Service worker mínimo: permite instalar Co-madrear y abrirla aunque la señal sea mala.
// Primero intenta la red (así siempre ves la última versión) y, si no hay conexión, usa la copia guardada.
const CACHE = 'comadrear-v2';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Supabase y fuentes: siempre por red
  e.respondWith(
    // cache: 'no-cache' = siempre preguntarle al servidor si hay una versión nueva (sin esperar los 10 minutos de GitHub Pages)
    fetch(e.request, { cache: 'no-cache' })
      .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request))
  );
});
