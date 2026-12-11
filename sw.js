const CACHE = 'faceprep-v5';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './faceprep-banner.webp'];

self.addEventListener('install', event => {
 event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)));
});
self.addEventListener('activate', event => {
 event.waitUntil((async () => {
  for (const name of await caches.keys()) {
   if (name.startsWith('faceprep-') && name !== CACHE) await caches.delete(name);
  }
  await self.clients.claim();
 })());
});
self.addEventListener('fetch', event => {
 const request = event.request;
 const url = new URL(request.url);
 if (request.method !== 'GET' || url.origin !== self.location.origin) return;
 const inShell = SHELL.some(path => new URL(path, self.registration.scope).href === url.href);
 if (request.mode !== 'navigate' && !inShell) return;
 event.respondWith((async () => {
  const cache = await caches.open(CACHE);
  try {
   const response = await fetch(request);
   if (response.ok && inShell) await cache.put(request, response.clone()).catch(() => {});
   return response;
  } catch {
   return await cache.match(request) ||
     (request.mode === 'navigate' ? await cache.match('./index.html') : undefined) ||
     Response.error();
  }
 })());
});
