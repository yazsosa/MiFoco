// Cambiar el nombre de la caché obliga al navegador a instalar la versión
// nueva después de cada publicación. Así no queda atrapado en una versión
// anterior de la interfaz.
const CACHE_NAME = 'mifacu-shell-v8';
const APP_SHELL = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
  '/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys
        .filter((key) => key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) {
    return;
  }

  // Primero se consulta el servidor para mostrar siempre la versión
  // publicada. La caché queda como respaldo si el dispositivo está sin
  // conexión.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});

self.addEventListener('push', (event) => {
  let payload = {};

  try {
    payload = event.data?.json() || {};
  } catch {
    payload = { body: event.data?.text() || '' };
  }

  const title = String(payload.title || 'MiFacu').slice(0, 80);
  const body = String(
    payload.body || 'Tenés recordatorios académicos pendientes.'
  ).slice(0, 240);
  const url = typeof payload.url === 'string' && payload.url.startsWith('/')
    ? payload.url
    : '/#calendar';

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: String(payload.tag || 'mifacu-recordatorios').slice(0, 80),
      data: { url }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const path = event.notification.data?.url || '/#calendar';
  const targetUrl = new URL(path, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then(async (windows) => {
      const current = windows.find(
        (client) => new URL(client.url).origin === self.location.origin
      );

      if (current) {
        if ('navigate' in current) {
          await current.navigate(targetUrl);
        }
        return current.focus();
      }

      return self.clients.openWindow(targetUrl);
    })
  );
});
