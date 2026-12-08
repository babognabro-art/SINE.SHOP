/* =====================================================
 * SINE.SHOP — Service worker (application installable)
 * - Coquille de l'app en cache : démarrage instantané, même hors ligne
 * - Pages : réseau d'abord, copie en cache, page /hors-ligne en secours
 * - CSS / JS / images / polices : cache puis mise à jour en arrière-plan
 * - L'API (api.sineshophome.com) n'est JAMAIS mise en cache
 * Incrémentez VERSION à chaque déploiement pour rafraîchir les caches.
 * ===================================================== */
const VERSION = 'v4-2026-12-08';
const SHELL_CACHE = `sine-shell-${VERSION}`;
const PAGE_CACHE = `sine-pages-${VERSION}`;
const ASSET_CACHE = `sine-assets-${VERSION}`;
const OFFLINE_URL = '/hors-ligne/';

const SHELL = [
  '/',
  OFFLINE_URL,
  '/manifest.webmanifest',
  '/icons.svg',
  '/css/icons.css',
  '/css/app.css',
  '/css/shared-header.css',
  '/js/sine-icons.js',
  '/js/sine-app.js',
  '/js/config.js',
  '/js/api.js',
  '/images/app/icon-192.png',
  '/images/app/icon-512.png',
  '/images/app/avatar.svg',
  '/images/app/produit.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => Promise.all(SHELL.map((url) => cache.add(url).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((k) => k.startsWith('sine-') && ![SHELL_CACHE, PAGE_CACHE, ASSET_CACHE].includes(k))
        .map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

function isApi(url) {
  return url.hostname.startsWith('api.') || url.pathname.startsWith('/api/') || url.pathname.startsWith('/socket.io');
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) cache.put(request, response.clone());
    return response;
  } catch (e) {
    // /panier et /panier/ désignent la même page (dossier /panier/index.html)
    const url = new URL(request.url);
    const alt = url.pathname.endsWith('/') ? url.pathname.replace(/\/+$/, '') || '/' : url.pathname + '/';
    return (await cache.match(request, { ignoreSearch: true }))
      || (await cache.match(url.origin + alt, { ignoreSearch: true }))
      || (await caches.match(request, { ignoreSearch: true }))
      || (await caches.match(url.origin + alt, { ignoreSearch: true }))
      || (await caches.match(OFFLINE_URL));
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response && (response.ok || response.type === 'opaque')) cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached || network;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (isApi(url)) return; // données toujours fraîches, jamais en cache

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstPage(request));
    return;
  }

  const sameOrigin = url.origin === self.location.origin;
  const cdn = /(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com|flagcdn\.com|res\.cloudinary\.com)$/.test(url.hostname);
  if ((sameOrigin && /\.(css|js|svg|png|jpe?g|webp|gif|woff2?|webmanifest)$/i.test(url.pathname)) || cdn) {
    event.respondWith(staleWhileRevalidate(request));
  }
});

/* Notifications push (Firebase Cloud Messaging ou Web Push) */
self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = { body: event.data && event.data.text() }; }
  const n = data.notification || data;
  event.waitUntil(self.registration.showNotification(n.title || 'SINE.SHOP', {
    body: n.body || '',
    icon: '/images/app/icon-192.png',
    badge: '/images/app/maskable-192.png',
    data: { link: (data.data && data.data.link) || n.link || '/' },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const link = (event.notification.data && event.notification.data.link) || '/';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const client of list) {
      if ('focus' in client) { client.navigate(link); return client.focus(); }
    }
    return self.clients.openWindow(link);
  }));
});
