// Hors connexion : page et composants gardés sur l'appareil. Les photos ne passent jamais ici.
const V = 'sqocr-001-4', PAGE = ['./', 'index.html', 'style.css', 'app.mjs', 'lecture.mjs', 'ouvrier.mjs', 'moteur/image.mjs', 'moteur/detection.mjs', 'moteur/reconnaissance.mjs', 'moteur/structure.mjs', 'moteur/contrat.mjs', 'moteur/moteur.mjs', 'composants/ort.wasm.min.mjs', 'composants/ort-wasm-simd-threaded.mjs', 'composants/ort-wasm-simd-threaded.wasm', 'composants/det.onnx', 'composants/rec-fr.onnx', 'composants/alphabet-fr.json', 'composants/htr.onnx', 'composants/alphabet-htr.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(PAGE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('sqocr-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Page et code : réseau d'abord, pour voir tout de suite une nouvelle version. Modèles (dossier composants) : copie locale d'abord.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin || /\/(corpus|banc)/.test(e.request.url)) return;
  const reseau = () => fetch(e.request).then(n => { if (n.ok) { const c = n.clone(); e.waitUntil(caches.open(V).then(k => k.put(e.request, c))); } return n; }), copie = () => caches.match(e.request, { ignoreSearch: true });
  e.respondWith(e.request.url.includes('/composants/') ? copie().then(r => r || reseau()) : reseau().catch(() => copie()));
});
