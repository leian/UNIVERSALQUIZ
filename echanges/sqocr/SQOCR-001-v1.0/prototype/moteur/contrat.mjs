// Contrat de sortie SQOCR 1.0 : construction, passages incertains et vérification.
import { recoller, structurer } from './structure.mjs';

export const CONTRAT = 'sqocr/1.0';
export const SEUILS = { caractere: .55, mot: .80, nombre: .90, illisible: .55 };

/** Mots d'une ligne avec leur confiance ; un nombre, une date ou une formule est jugé plus sévèrement. */
export function mots(ligne) {
  const r = []; let m = null;
  ligne.cars.forEach((c, i) => { if (c.c === ' ') { m = null; return; } if (!m) r.push(m = { debut: i, cars: [] }); m.cars.push(c); });
  const autres = ligne.controle ? ligne.controle.split(/\s+/).filter(Boolean) : null;
  return r.map(w => {
    const texte = w.cars.map(c => c.c).join(''), ps = w.cars.map(c => c.p), min = Math.min(...ps), moy = ps.reduce((a, b) => a + b, 0) / ps.length, controle = autres ? confronter(w.cars.map(c => c.c).join(''), autres) : null, critique = /[\d=+×÷√²³%<>≤≥]/.test(texte);
    const raison = moy < SEUILS.illisible ? 'illisible' : critique && min < SEUILS.nombre ? 'nombre_ou_symbole' : min < SEUILS.caractere || moy < SEUILS.mot ? 'lecture_douteuse' : controle ? 'lecteurs_en_desaccord' : null;
    return { texte, debut: w.debut, fin: w.debut + w.cars.length, confiance: moy, raison, alternatives: raison ? w.cars.map((c, i) => ({ position: i, lu: c.c, autre: c.autre, confiance: +c.p.toFixed(3) })).filter(a => a.confiance < .9 && a.autre.trim()) : [], ...(raison && controle?.autre ? { autre_lecture: controle.autre } : {}) };
  });
}

/** Compare un mot à la seconde lecture de la ligne. null si elle contient le même mot, sinon le mot le plus proche. */
function confronter(mot, autres) {
  const n = x => x.replace(/[’‘´`]/g, "'").replace(/[“”«»]/g, '"').replace(/[–—−]/g, '-'), m = n(mot);
  if (autres.some(a => n(a) === m)) return null;
  let autre = '', d = Math.max(1, mot.length / 2); for (const a of autres) { const e = ecart(n(a), m); if (e <= d) { d = e - .5; autre = a; } } return { autre };
}
function ecart(a, b) { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; }

const arrondi = v => +v.toFixed(3);

export function construirePage({ numero, w, h, lignes, source, preparation, avertissements = [], problemes = [] }) {
  const L = lignes.map((l, i) => ({ id: `p${numero}-l${i + 1}`, texte: l.texte, confiance: source === 'texte_natif' ? null : arrondi(l.confiance), ecriture: l.ecriture || 'inconnue', modele: l.modele, coordonnees: l.quad.map(p => p.map(v => Math.round(v))) }));
  const incertains = source === 'texte_natif' ? [] : lignes.flatMap((l, i) => mots(l).filter(m => m.raison).map(m => ({ ligne: L[i].id, debut: m.debut, fin: m.fin, texte: m.texte, confiance: arrondi(m.confiance), raison: m.raison, alternatives: m.alternatives, ...(m.autre_lecture ? { autre_lecture: m.autre_lecture } : {}) })));
  const blocs = structurer(lignes).map((b, i) => {
    const o = { id: `p${numero}-b${i + 1}`, type: b.type, lignes: b.lignes.map(k => L[k].id) };
    if (b.type === 'tableau') { o.rangees = b.rangees.map(r => r.map(k => lignes[k].texte)); o.texte = o.rangees.map(r => r.join(' | ')).join('\n'); o.cesures = []; }
    else Object.assign(o, recoller(b.lignes.map(k => lignes[k].texte)));
    return o;
  });
  return { numero, largeur: w, hauteur: h, source, preparation, lignes: L, blocs, incertains, avertissements, problemes };
}

export function construireDocument(pages, { modeles, temps, fichier }) {
  const ordre = p => p.blocs.flatMap(b => b.lignes).map(id => p.lignes.find(l => l.id === id).texte);
  const total = pages.reduce((n, p) => n + p.lignes.reduce((s, l) => s + (l.texte.match(/\S+/g) || []).length, 0), 0), doute = pages.reduce((n, p) => n + p.incertains.length, 0);
  return {
    contrat: CONTRAT, moteur: { nom: 'SQOCR', version: '0.1.0-experimental', modeles }, document: { type: fichier || 'image', pages: pages.length },
    transcription_brute: pages.map(p => ordre(p).join('\n')).join('\n\n'),
    texte_structure: pages.map(p => p.blocs.map(b => b.texte).join('\n\n')).join('\n\n'),
    suggestions: [], // Jamais remplies par la lecture : toute correction viendrait d'un autre moteur, séparée et réversible.
    pages, bilan: { mots: total, mots_incertains: doute, part_incertaine: total ? arrondi(doute / total) : 0, a_relire: total === 0 || doute / total > .15 || pages.some(p => p.problemes.length > 0) },
    temps_ms: temps,
  };
}

/** Contrôle d'un document au contrat ; renvoie la liste des écarts (vide si conforme). */
export function verifierContrat(d) {
  const e = [], dit = (ok, m) => { if (!ok) e.push(m); };
  dit(d && d.contrat === CONTRAT, 'contrat inconnu'); if (!d) return e;
  for (const k of ['transcription_brute', 'texte_structure']) dit(typeof d[k] === 'string', `${k} absent`);
  dit(Array.isArray(d.suggestions), 'suggestions absentes'); dit(Array.isArray(d.pages) && d.pages.length === d.document?.pages, 'pages incohérentes');
  for (const p of d.pages || []) {
    const ids = new Map(p.lignes.map(l => [l.id, l])), vus = p.blocs.flatMap(b => b.lignes);
    dit(ids.size === p.lignes.length, `page ${p.numero} : identifiants en double`);
    dit(vus.length === ids.size && new Set(vus).size === ids.size && vus.every(i => ids.has(i)), `page ${p.numero} : une ligne est perdue ou répétée dans les blocs`);
    for (const i of p.incertains) dit(ids.has(i.ligne) && [...ids.get(i.ligne).texte].slice(i.debut, i.fin).join('') === i.texte, `passage incertain mal placé : ${i.texte}`);
    dit(p.source !== 'ocr' || p.lignes.every(l => l.confiance >= 0 && l.confiance <= 1), 'confiance hors bornes');
  }
  return e;
}
