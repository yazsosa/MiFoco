// Cambiar el nombre de la caché obliga al navegador a instalar la versión
// nueva después de cada publicación. Así no queda atrapado en una versión
// anterior de la interfaz.
const CACHE_NAME = 'mifacu-shell-v11';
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

const wait = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

async function fetchWithRetry(request, attempts = 4) {
  let lastResponse = null;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(request);

      if (response.ok) return response;
      lastResponse = response;
    } catch {
      // Un corte breve de red se vuelve a intentar abajo.
    }

    if (attempt < attempts) {
      await wait(250 * attempt);
    }
  }

  return lastResponse;
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    await Promise.all(APP_SHELL.map(async (pathname) => {
      const response = await fetchWithRetry(pathname);

      if (response?.ok) {
        await cache.put(pathname, response.clone());
      }
    }));
  })());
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
  event.respondWith((async () => {
    const response = await fetchWithRetry(request, 3);
    const cacheKey = url.pathname;

    if (response?.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(cacheKey, response.clone());
      return response;
    }

    const cached = await caches.match(cacheKey);
    return cached || response || Response.error();
  })());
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
