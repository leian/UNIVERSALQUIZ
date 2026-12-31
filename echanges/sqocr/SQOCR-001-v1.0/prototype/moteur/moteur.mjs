// Chaîne complète d'une page : photo -> lignes lues. Le moteur d'exécution (ort) est injecté.
import { nettete, rectifierFeuille, redimensionner, tourner, uniformiserEclairage } from './image.mjs';
import { REGLAGES_DETECTION, decouper, hauteur, largeur, lireCarte, tenseurDetection } from './detection.mjs';
import { FORMATS, composer, decoderCTC, tenseurInverse, tenseurLigne, transposer } from './reconnaissance.mjs';
import { construirePage } from './contrat.mjs';

// feuille : le redressement de la feuille entière dégrade la lecture au banc (voir BENCHMARK.md) ; chaque ligne est déjà redressée seule.
export const REGLAGES = { ...REGLAGES_DETECTION, coteMax: 2800, orientation: true, feuille: false, eclairage: true, confianceMin: .35, seuilManuscrit: .93, seuilControle: .97 };

export async function creerMoteur(ort, { det, rec, alphabet, nom, second = null, options = {} }) {
  const so = { executionProviders: ['wasm'], graphOptimizationLevel: 'all', ...options };
  const D = await ort.InferenceSession.create(det, so), R = await ort.InferenceSession.create(rec, so);
  const lancer = async (S, t, dims) => { const x = new ort.Tensor('float32', t, dims), r = (await S.run({ [S.inputNames[0]]: x }))[S.outputNames[0]]; return r; };

  async function detecter(im, o) {
    const { t, W, H, fx, fy } = tenseurDetection(im, o.cote), r = await lancer(D, t, [1, 3, H, W]);
    return lireCarte(r.data, W, H, fx, fy, o);
  }
  async function lire(crop) { const r = await lancer(R, tenseurLigne(crop), [1, 3, crop.h, crop.w]); return decoderCTC(r.data, r.dims[1], r.dims[2], alphabet); }

  /** Second lecteur spécialisé manuscrit : chargé seulement à la première ligne qui en a besoin. */
  let S2;
  async function relire(im, quad) {
    S2 ||= (async () => { const m = await second.charger(); return { ...m, session: await ort.InferenceSession.create(m.rec, so) }; })();
    const m = await S2, F = FORMATS[m.format], { t, dims } = tenseurInverse(decouper(im, quad, F.hauteur), F), r = await lancer(m.session, t, dims);
    const [T, C] = F.transposer ? [r.dims[2], r.dims[1]] : [r.dims[0], r.dims[2]];
    return { ...composer(decoderCTC(F.transposer ? transposer(r.data, C, T) : r.data, T, C, m.alphabet)), modele: m.nom };
  }

  /** Sens de la page : la forme des lignes tranche le quart de tour, la confiance de lecture tranche le demi-tour. */
  async function orienter(im, o) {
    const p = redimensionner(im, ...reduit(im, 1600)), B = (await detecter(p, { ...o, cote: 960 })).filter(b => { const a = largeur(b.quad) / hauteur(b.quad); return a > 2 || a < .5; });
    if (B.length < 2) return { quarts: 0, sur: false, textes: [] };
    const droit = B.reduce((s, b) => { const l = largeur(b.quad), h = hauteur(b.quad); return s + (l > h ? l : -h); }, 0), debout = droit < 0;
    const V = debout ? tourner(p, 1) : p, tq = q => debout ? [q[3], q[0], q[1], q[2]].map(([x, y]) => [p.h - y, x]) : q;
    const E = B.filter(b => (largeur(b.quad) < hauteur(b.quad)) === debout).map(b => tq(b.quad)).sort((a, b) => largeur(b) - largeur(a)).slice(0, 6);
    let a = 0, b = 0;
    for (const q of E) { const c = decouper(V, q, 48, 480), u = await lire(c), v = await lire(tourner(c, 2)); a += u.confiance; b += v.confiance; }
    const envers = b > a, k = im.w / p.w, textes = B.map(z => tq(z.quad).map(([x, y]) => envers ? [(V.w - x) * k, (V.h - y) * k] : [x * k, y * k]));
    return { quarts: (debout ? 1 : 0) + (envers ? 2 : 0), sur: Math.abs(a - b) > .05 * E.length, textes };
  }

  async function lirePage(im, reglages = {}, numero = 1, suivi = () => {}) {
    const o = { ...REGLAGES, ...reglages }, T = {}, avert = [], prob = [], t0 = performance.now(); let t = t0;
    const top = k => { const n = performance.now(); T[k] = Math.round(n - t); t = n; };
    if (Math.max(im.w, im.h) > o.coteMax) im = redimensionner(im, ...reduit(im, o.coteMax));
    if (Math.min(im.w, im.h) < 700) avert.push('image_petite');
    const net = nettete(im); if (net < 60) avert.push('image_floue'); top('chargement');
    let orient = { quarts: 0, sur: true }; if (o.orientation) { suivi('orientation'); orient = await orienter(im, o); im = tourner(im, orient.quarts); if (!orient.sur) avert.push('orientation_incertaine'); } top('orientation');
    let feuille = null; if (o.feuille) { const r = rectifierFeuille(im, orient.textes); im = r.im; feuille = r.feuille; } top('redressement');
    const propre = o.eclairage ? uniformiserEclairage(im) : im; top('contraste');
    suivi('detection'); const B = (await detecter(propre, o)).filter(b => largeur(b.quad) > hauteur(b.quad) * .4); top('detection');
    // 1. Première lecture de toutes les lignes : le texte peut déjà être montré.
    const lignes = []; let k = 0, ecartees = 0;
    for (const b of B) {
      const r = await lire(decouper(propre, b.quad)); suivi('lecture', ++k / B.length);
      if (!r.texte || r.confiance < o.confianceMin) { ecartees++; continue; }
      lignes.push({ ...r, quad: b.quad, modele: nom, ecriture: r.cars.length < 4 ? 'inconnue' : r.confiance >= o.seuilManuscrit ? 'imprimee_probable' : 'manuscrite_probable' });
    }
    if (ecartees) avert.push(`zones_non_lues:${ecartees}`);
    if (!lignes.length) prob.push('aucun_texte');
    const composerPage = () => construirePage({ numero, w: im.w, h: im.h, lignes, source: 'ocr', preparation: { quarts_de_tour: orient.quarts, feuille_redressee: !!feuille, eclairage_uniformise: o.eclairage, nettete: Math.round(net) }, avertissements: avert.slice(), problemes: prob });
    top('lecture');
    // 2. Seconde lecture des lignes peu sûres.
    const aVoir = second ? lignes.filter(l => o.diagnostic || o.lecteur === 'second' || l.confiance < o.seuilControle) : []; let controlees = 0;
    if (aVoir.length) {
      T.premier_texte = Math.round(performance.now() - t0); suivi('apercu', 0, { page: composerPage(), image: im, temps: { ...T } });
      for (const l of aVoir) {
        const r = { ...l }; let autre;
        try { autre = await relire(propre, l.quad); } catch { avert.push('controle_indisponible'); break; }
        const choisi = choisirLecture(r, autre, o.lecteur); Object.assign(l, choisi, { controle: (choisi === r ? autre : r).texte }, o.diagnostic ? { deux: [r, autre] } : {}); suivi('controle', ++controlees / aVoir.length);
      }
    }
    top('controle'); const page = composerPage();
    top('structure'); T.lignes_controlees = controlees; T.total = Math.round(performance.now() - t0); T.premier_texte ??= T.total;
    return { page, temps: T, image: im, ...(o.diagnostic ? { diagnostic: lignes.map(l => ({ quad: l.quad, deux: l.deux })) } : {}) };
  }
  return { lirePage };
}

/** On garde la lecture la plus sûre ; le désaccord entre les deux est toujours signalé (voir contrat.mjs). */
export const choisirLecture = (a, b, lecteur) => b.texte && (lecteur === 'second' || (lecteur !== 'principal' && b.confiance > a.confiance)) ? b : a;

const reduit = (im, c) => { const r = Math.min(1, c / Math.max(im.w, im.h)); return [im.w * r, im.h * r]; };
