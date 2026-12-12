const CACHE_NAME = 'dnd55-diario-v3';
const ASSETS = [
  './', './index.html', './manual.html', './manifest.json',
  './css/styles.css',
  './js/app.js', './js/storage.js', './js/character.js',
  './js/items.js', './js/dice.js', './js/dnd55.js',
  './icon-192.png', './icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Cache-first para assets, network-first para HTML
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const esHTML = url.pathname.endsWith('/') || url.pathname.endsWith('.html');
  
  if(esHTML){
    e.respondWith(
      fetch(e.request).then(res => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, clone));
        return res;
      }).catch(() => caches.match(e.request))
    );
  } else {
    e.respondWith(
      caches.match(e.request).then(cached => cached || fetch(e.request))
    );
  }
});