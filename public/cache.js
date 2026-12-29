'use strict';

/**
 * The Beast — Dynamic App Cache Service Worker
 * Bump CACHE_VERSION whenever you want clients to purge older caches.
 */
const CACHE_PREFIX = 'matrix-engine-beast-';
const CACHE_VERSION = 1;
const CACHE_NAME = `${CACHE_PREFIX}v${CACHE_VERSION}`;
const OFFLINE_URL = 'offline.html';

const STATIC_ASSET_RE = /\.(glb|gltf|bvh|ply|obj|mtl|webp|png|jpe?g|gif|svg|ico|mp3|ogg|wav|wasm|woff2?|ttf|css)$/i;
const NETWORK_FIRST_RE = /\.(html?|js|mjs|json|web)$/i;

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.add(OFFLINE_URL).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
    } catch (_) {}
    try {
      await self.clients.claim();
    } catch (_) {}
  })());
});

function isCacheableResponse(response) {
  return Boolean(response && response.ok && response.status !== 206 && response.type === 'basic');
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if(req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }

  // Same-origin HTTP(S) only; never cache signaling or the worker script itself
  if(url.origin !== self.location.origin) return;
  if(url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if(url.pathname === '/signal' || url.pathname === '/cache.js') return;

  // Heavy binary/media assets: cache-first with dynamic fill
  if(STATIC_ASSET_RE.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(req);
      if(cached) return cached;
      try {
        const res = await fetch(req);
        if(isCacheableResponse(res)) {
          cache.put(req, res.clone()).catch(() => {});
        }
        return res;
      } catch (err) {
        if(cached) return cached;
        throw err;
      }
    })());
    return;
  }

  // HTML / JS / JSON / navigations: network-first with cache + offline fallback
  if(req.mode === 'navigate' || NETWORK_FIRST_RE.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const res = await fetch(req);
        if(isCacheableResponse(res)) {
          cache.put(req, res.clone()).catch(() => {});
        }
        return res;
      } catch (_) {
        const cached = await cache.match(req);
        if(cached) return cached;
        if(req.mode === 'navigate') {
          const offline = await cache.match(OFFLINE_URL);
          if(offline) return offline;
        }
        return new Response('Offline', {status: 503, statusText: 'Service Unavailable'});
      }
    })());
  }
});
