// Fil séparé : l'écran reste fluide pendant la lecture. Rien n'est envoyé sur Internet.
import * as ort from './composants/ort.wasm.min.mjs';
import { creerMoteur } from './moteur/moteur.mjs';
const base = new URL('./composants/', import.meta.url).href;
ort.env.wasm.wasmPaths = base;
const MODELES = {
  'sqocr': { nom: 'PP-OCRv6-small/fr257/f16', det: 'det.onnx', rec: 'rec-fr.onnx', alphabet: 'alphabet-fr.json' },
  'ppocrv5': { nom: 'PP-OCRv5-mobile', det: 'det.onnx', rec: 'rec-v5.onnx', dict: 'dict-v5.txt' },
};
// Second lecteur, entraîné sur du manuscrit : relit les lignes peu sûres. 'pylaia' n'est là que pour le banc.
const SECONDS = {
  'htr': { nom: 'PP-OCRv6-small-HTR/fr173/f16', rec: 'htr.onnx', alphabet: 'alphabet-htr.json', format: 'kraken' },
  'adapte': { nom: 'PP-OCRv6-small-HTR/cursive-fr/f16', rec: 'htr-adapte.onnx', alphabet: 'alphabet-htr.json', format: 'adapte' },
  'pylaia': { nom: 'PyLaia-RIMES', rec: 'pylaia.onnx', alphabet: 'alphabet-pylaia.json', format: 'pylaia' },
};
const prets = {};
async function charger(cle0, fils) {
  if (prets[cle0]) return prets[cle0];
  const [cle, autre] = cle0.split('+'), s = SECONDS[autre];
  ort.env.wasm.numThreads = self.crossOriginIsolated ? (fils || Math.min(4, navigator.hardwareConcurrency || 1)) : 1;
  const t = performance.now(), m = MODELES[cle], lire = async f => { const r = await fetch(base + f); if (!r.ok) throw new Error('composant absent : ' + f); return r; };
  const [det, rec, alpha] = await Promise.all([lire(m.det).then(r => r.arrayBuffer()), lire(m.rec).then(r => r.arrayBuffer()), m.alphabet ? lire(m.alphabet).then(r => r.json()) : lire(m.dict).then(r => r.text()).then(x => x.split('\n')) /* ce fichier contient déjà la case vide et l'espace */]);
  const moteur = await creerMoteur(ort, { det, rec, alphabet: alpha, nom: m.nom, second: s && { charger: async () => ({ ...s, rec: await lire(s.rec).then(r => r.arrayBuffer()), alphabet: await lire(s.alphabet).then(r => r.json()) }) } });
  return prets[cle0] = { moteur, chargement: Math.round(performance.now() - t), fils: ort.env.wasm.numThreads, octets: det.byteLength + rec.byteLength };
}
self.onmessage = async ({ data: q }) => {
  try {
    const m = await charger(q.modele || 'sqocr+htr', q.fils);
    if (q.action === 'charger') { self.postMessage({ id: q.id, chargement: m.chargement, fils: m.fils, octets: m.octets }); return; }
    const r = await m.moteur.lirePage({ w: q.w, h: q.h, d: new Uint8ClampedArray(q.pixels) }, q.reglages, q.numero, (etape, part, d) => self.postMessage({ id: q.id, etape, part, ...(d ? { apercu: { ...d, temps: { ...d.temps, chargement_modele: m.chargement }, fils: m.fils, image: { w: d.image.w, h: d.image.h, pixels: d.image.d.slice().buffer } } } : {}) }));
    self.postMessage({ id: q.id, page: r.page, diagnostic: r.diagnostic, temps: { ...r.temps, chargement_modele: m.chargement }, fils: m.fils, image: { w: r.image.w, h: r.image.h, pixels: r.image.d.buffer } }, [r.image.d.buffer]);
  } catch (e) { self.postMessage({ id: q.id, erreur: String(e?.message || e) }); }
};
