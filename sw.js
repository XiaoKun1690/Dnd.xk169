const CACHE_NAME = 'dnd55-diario-v4';  // ← sube versión cada vez que cambies algo
const ASSETS = [
  './',
  './index.html',
  './manual.html',
  './manifest.json',
  './styles.css',
  './storage.js',
  './dnd55.js',
  './dice.js',
  './items.js',
  './character.js',
  './app.js',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', e => {
  console.log('[SW] Instalando versión', CACHE_NAME);
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      // addAll falla si UNO solo falla; lo hacemos uno a uno con logs
      return Promise.all(
        ASSETS.map(url =>
          cache.add(url).catch(err => {
            console.error('[SW] No se pudo cachear:', url, err);
          })
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  console.log('[SW] Activando versión', CACHE_NAME);
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => {
          console.log('[SW] Borrando cache viejo:', k);
          return caches.delete(k);
        })
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const esHTML = url.pathname.endsWith('/') || url.pathname.endsWith('.html');

  if (esHTML) {
    // Network-first para HTML (así ves cambios al recargar)
    e.respondWith(
      fetch(e.request)
        .then(res => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(e.request, clone));
          return res;
        })
        .catch(() => caches.match(e.request))
    );
  } else {
    // Cache-first para JS/CSS/imágenes
    e.respondWith(
      caches.match(e.request).then(cached => {
        if (cached) {
          console.log('[SW] Sirviendo desde cache:', e.request.url);
          return cached;
        }
        return fetch(e.request).then(res => {
          // Cachear dinámicamente lo que no esté en ASSETS
          if (res.ok && e.request.method === 'GET') {
            const clone = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(e.request, clone));
          }
          return res;
        });
      })
    );
  }
});