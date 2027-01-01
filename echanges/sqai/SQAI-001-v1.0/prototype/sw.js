// Reçoit une réponse partagée depuis une IA (Android). Le texte reste sur l'appareil : il ne part jamais vers le serveur.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'POST' || u.origin !== location.origin || u.pathname !== '/partage') return;
  e.respondWith((async () => { const f = await e.request.formData(), t = ['titre', 'texte', 'lien'].map(k => f.get(k)).filter(x => typeof x === 'string').join('\n').slice(0, 60000); await (await caches.open('sqai-partage')).put('/partage-recu', new Response(t)); return Response.redirect('/?partage=1', 303); })());
});
