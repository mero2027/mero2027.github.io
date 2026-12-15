/* MERO: funciona sin señal después de la primera visita.
   - Páginas (HTML): primero la red, así las novedades llegan apenas hay conexión; sin señal, la copia guardada.
   - Imágenes, tipografías y demás archivos: la copia guardada al toque, y se actualiza de fondo.
   Para forzar una limpieza completa, cambiar el número de VERSION. */
const VERSION = 'mero-v1';
const BASE = ['./', 'index.html', 'juegos/', 'juegos/index.html', 'manifest.webmanifest',
  'img/icon-192.png', 'img/icon-512.png', 'img/biblia.jpg', 'img/juegos.jpg', 'img/temario.jpg'];
const FUENTES = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) =>
    Promise.all(BASE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => null)))
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) =>
    Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

function guardar(req, res) {
  if (res && (res.ok || res.type === 'opaque')) {
    const copia = res.clone();
    caches.open(VERSION).then((c) => c.put(req, copia)).catch(() => {});
  }
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  const propia = url.origin === self.location.origin;
  if (!propia && !FUENTES.includes(url.origin)) return;   /* YouTube y lo demás: sin tocar */

  const esPagina = propia && (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html'));
  if (esPagina) {
    e.respondWith(
      fetch(req).then((res) => guardar(req, res))
        .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => {
      const red = fetch(req).then((res) => guardar(req, res)).catch(() => hit);
      return hit || red;
    })
  );
});
