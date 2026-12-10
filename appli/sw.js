/* Cache de l'enveloppe seulement (sa page, ses icônes) : l'écran de démarrage s'affiche tout de suite.
   Les pages de SoccaQuiz (Google Apps Script) viennent d'un autre site et ne passent jamais par ici. */
const CACHE = 'sq-app-v4';   // changer le numéro pour forcer le renouvellement
const FICHIERS = ['./', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(noms => Promise.all(noms.filter(n => n.startsWith('sq-app-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
// réseau d'abord (une correction de l'enveloppe arrive tout de suite), cache en secours (hors connexion)
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  const frais = fetch(e.request).catch(() => undefined);
  const sauvegarde = frais.then(async r => {
    if (r && r.ok) { try { const copie = r.clone(); await (await caches.open(CACHE)).put(e.request, copie); } catch (_) {} }
  });
  e.waitUntil(sauvegarde);
  e.respondWith(frais.then(async r => {
    if (r && r.ok) return r;
    try { const garde = await (await caches.open(CACHE)).match(e.request, { ignoreSearch: true }); if (garde) return garde; } catch (_) {}
    return r || Response.error();
  }));
});
