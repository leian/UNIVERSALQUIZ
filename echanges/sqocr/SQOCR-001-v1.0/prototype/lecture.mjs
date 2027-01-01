// Côté page : images, PDF, appel du fil de lecture et assemblage du document au contrat.
import { construireDocument, construirePage } from './moteur/contrat.mjs';
let w, n = 0; const attente = new Map();
const fil = () => { if (w) return w; w = new Worker(new URL('./ouvrier.mjs', import.meta.url), { type: 'module' }); w.onmessage = ({ data: d }) => { const a = attente.get(d.id); if (!a) return; if (d.etape) { a.suivi(d.etape, d.part, d.apercu); return; } attente.delete(d.id); d.erreur ? a.non(new Error(d.erreur)) : a.ok(d); }; w.onerror = e => { for (const a of attente.values()) a.non(new Error(e.message || 'lecture interrompue')); attente.clear(); w = null; }; return w; };
export const demander = (m, transfert = [], suivi = () => {}) => new Promise((ok, non) => { const id = ++n; attente.set(id, { ok, non, suivi }); fil().postMessage({ ...m, id }, transfert); });

export async function pixels(source, coteMax = 2800) {
  const b = await createImageBitmap(source, { imageOrientation: 'from-image' }), r = Math.min(1, coteMax / Math.max(b.width, b.height)), W = Math.round(b.width * r), H = Math.round(b.height * r);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, W, H); b.close();
  return { w: W, h: H, d: x.getImageData(0, 0, W, H).data };
}

let pdfjs; const chargerPdf = async () => { if (!pdfjs) { pdfjs = await import('./composants/pdf.min.mjs'); pdfjs.GlobalWorkerOptions.workerSrc = new URL('./composants/pdf.worker.min.mjs', import.meta.url).href; } return pdfjs; };

/** Texte déjà présent dans le PDF : aucune reconnaissance, donc aucune erreur de lecture ajoutée. */
export function lignesNatives(contenu, h) {
  const L = [];
  for (const i of contenu.items) {
    if (!i.str?.trim()) continue;
    const [a, b, , , x, y] = i.transform, t = Math.hypot(a, b) || i.height || 10, d = L.findLast(l => Math.abs(l.y - (h - y)) < t * .4 && x - l.x1 < t * 1.5 && x >= l.x1 - t);
    if (d) { d.texte += (x - d.x1 > t * .15 && !/\s$/.test(d.texte) ? ' ' : '') + i.str; d.x1 = x + i.width; } else L.push({ texte: i.str, x0: x, x1: x + i.width, y: h - y, t });
  }
  return L.map(l => ({ texte: l.texte.replace(/\s+/g, ' ').trim(), confiance: 1, cars: [], modele: 'texte_natif', ecriture: 'imprimee_probable', quad: [[l.x0, l.y - l.t * .8], [l.x1, l.y - l.t * .8], [l.x1, l.y + l.t * .2], [l.x0, l.y + l.t * .2]] }));
}

export async function lireFichier(fichier, { modele = 'sqocr+htr', reglages, fils, suivi = () => {}, pagesMax = 10 } = {}) {
  const t0 = performance.now(), pages = [], images = [], temps = [], noms = new Set(); let lus = 0, total = 1;
  const ocr = async (im, numero) => { const r = await demander({ modele, reglages, fils, numero, w: im.w, h: im.h, pixels: im.d.buffer }, [im.d.buffer], (e, p, x) => { if (!x) suivi(e, p); else if (!pdf) suivi('apercu', 0, { doc: construireDocument([x.page], { modeles: [...new Set(x.page.lignes.map(l => l.modele))], fichier: 'image', temps: { total: Math.round(performance.now() - t0), pages: [x.temps], fils: x.fils } }), images: [{ w: x.image.w, h: x.image.h, d: new Uint8ClampedArray(x.image.pixels) }] }); }); pages.push(r.page); temps.push(r.temps); for (const l of r.page.lignes) noms.add(l.modele); lus = r.fils; images.push({ w: r.image.w, h: r.image.h, d: new Uint8ClampedArray(r.image.pixels) }); };
  const pdf = fichier.type === 'application/pdf' || /\.pdf$/i.test(fichier.name || '');
  if (!pdf) await ocr(await pixels(fichier), 1);
  else {
    const P = await chargerPdf(), doc = await P.getDocument({ data: new Uint8Array(await fichier.arrayBuffer()), isEvalSupported: false }).promise; total = doc.numPages;
    for (let k = 1; k <= Math.min(total, pagesMax); k++) {
      suivi('page', k / total); const p = await doc.getPage(k), v1 = p.getViewport({ scale: 1 }), L = lignesNatives(await p.getTextContent(), v1.height), lettres = L.reduce((s, l) => s + (l.texte.match(/\p{L}/gu) || []).length, 0), casse = L.reduce((s, l) => s + (l.texte.match(/[\uFFFD\uE000-\uF8FF]/g) || []).length, 0);
      const natif = lettres > 25 && casse < lettres * .02, v = p.getViewport({ scale: (natif ? 1400 : 2400) / Math.max(v1.width, v1.height) }), c = document.createElement('canvas'); c.width = v.width; c.height = v.height; const x = c.getContext('2d', { willReadFrequently: true });
      await p.render({ canvasContext: x, canvas: c, viewport: v }).promise; const im = { w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data };
      if (natif) { const s = v.scale; for (const l of L) l.quad = l.quad.map(q => q.map(z => z * s)); pages.push(construirePage({ numero: k, w: im.w, h: im.h, lignes: L, source: 'texte_natif', preparation: {} })); images.push(im); } else await ocr(im, k);
    }
    if (total > pagesMax) pages.at(-1).avertissements.push(`pages_non_lues:${total - pagesMax}`);
  }
  const doc = construireDocument(pages, { modeles: noms.size ? [...noms] : ['texte_natif'], fichier: pdf ? 'pdf' : 'image', temps: { total: Math.round(performance.now() - t0), pages: temps, fils: lus } });
  return { doc, images };
}

/** Tesseract, pour la comparaison expérimentale. image : page déjà remise à l'endroit par SQOCR (Tesseract seul ne le fait pas). */
let tess, tessMs; export async function lireTesseract(fichier, image) {
  if (!tess) { const t = performance.now(), { default: T } = await import('./composants/tesseract.esm.min.js'), b = new URL('./composants/', import.meta.url).href; tess = await T.createWorker('fra', 1, { workerPath: b + 'tesseract.worker.min.js', corePath: b, langPath: b, workerBlobURL: false, cacheMethod: 'none' }); tessMs = Math.round(performance.now() - t); }
  const t = performance.now(), im = image || await pixels(fichier), c = document.createElement('canvas'); c.width = im.w; c.height = im.h; c.getContext('2d').putImageData(new ImageData(im.d, im.w, im.h), 0, 0);
  const { data } = await tess.recognize(c); return { texte: data.text, temps: Math.round(performance.now() - t), chargement: tessMs };
}
