// Service Worker für Fuchs dich rein – Mathetrainer
// Sorgt dafür, dass die App offline funktioniert

const CACHE_NAME = 'fuchs-mathetrainer-v5';
const ASSETS = [
  './',
  './index.html',
  './klasse8.html',
  './klasse9.html',
  './klasse10.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Bei Installation: alle Dateien in den Cache laden
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Bei Aktivierung: alte Caches löschen
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// Strategie: Cache first, dann Netzwerk als Fallback
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(cached => {
        if (cached) return cached;
        return fetch(event.request).then(response => {
          // Erfolgreiche Netzwerk-Antwort auch cachen
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return response;
        });
      })
      .catch(() => {
        // Offline-Fallback: Startseite zeigen
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      })
  );
});
