/* Appli SoccaQuiz (site statique) : fichiers gardés sur l'appareil, affichés tout de suite,
   remis à jour en arrière-plan. Les échanges avec le Google de la famille ne passent jamais par ici. */
const CACHE = 'soccaquiz-__VERSION__';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(__FICHIERS__)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('soccaquiz-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/connexion') === 0) return;   // inscription : jamais gardée
  // Enregistrer waitUntil pendant la distribution de l'événement, même sur cache chaud.
  const cache = caches.open(CACHE);
  const garde = cache.then(c => c.match(e.request, { ignoreSearch: true })).catch(() => undefined);
  const frais = fetch(e.request).catch(() => undefined);
  const sauvegarde = frais.then(async r => {
    if (r && r.ok) { try { const copie = r.clone(); await (await cache).put(e.request, copie); } catch (_) {} }
  });
  e.waitUntil(sauvegarde);
  e.respondWith(garde.then(async r => r || (await frais) || Response.error()));
});
