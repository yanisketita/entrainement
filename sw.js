'use strict';
/* Mode hors ligne : l'app est copiée sur l'appareil à la première ouverture.
   Ensuite elle s'ouvre toujours depuis cette copie, même sans réseau, et une
   nouvelle version éventuelle est récupérée en arrière-plan pour la fois suivante.
   Tes données d'entraînement ne passent jamais par ici. */
const CACHE = 'suivi-entrainement-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icone-180.png', 'icone-512.png'];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('suivi-entrainement-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  const key = req.mode === 'navigate' ? './' : req;
  const fresh = caches.open(CACHE).then(async cache => {
    const res = await fetch(req.mode === 'navigate' ? './' : req, {cache: 'no-cache'});
    if (res.ok) await cache.put(key, res.clone());
    return res;
  });
  ev.waitUntil(fresh.catch(() => {}));
  ev.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fresh));
});
