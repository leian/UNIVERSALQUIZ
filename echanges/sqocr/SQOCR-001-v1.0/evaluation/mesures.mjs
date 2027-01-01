// Mesures du banc : toutes les définitions sont ici, une seule fois.
export const normaliser = s => s.normalize('NFC').replace(/[’‘´`]/g, "'").replace(/[“”«»]/g, '"').replace(/…/g, '...').replace(/[–—−]/g, '-').replace(/[•·▪]/g, '-').replace(/➔|➜/g, '→').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
export function distance(a, b) { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; }
/** Meilleur passage de b pour a : insensible à l'ordre des blocs et au texte en trop. */
export function passage(a, b) { let p = new Array(b.length + 1).fill(0); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } let k = 0; for (let j = 1; j <= b.length; j++) if (p[j] < p[k]) k = j; return { d: p[k], fin: k }; }
const NOMBRE = /\d+(?:[.,\s]\d{3})*(?:[.,]\d+)?/g, SYMB = /[=+×÷<>≤≥²³⁶⁸ⁿ₂₄→°%€Ωρ]/g;
function rappel(ref, hyp) { const h = new Map(); for (const x of hyp) h.set(x, (h.get(x) || 0) + 1); let ok = 0; for (const x of ref) if (h.get(x)) { h.set(x, h.get(x) - 1); ok++; } return ok; }
export function mesurer(refLignes, hyp, doc) {
  const R = refLignes.map(normaliser), H = normaliser(hyp), P = R.join(' '), M = H.split(' ').filter(Boolean); let dl = 0, dm = 0, nm = 0, omises = 0; const pos = [];
  for (const l of R) { const { d, fin } = passage(l, H), q = Math.min(d, l.length); dl += q; if (q > l.length * .6) omises++; else if (l.length >= 8 && q <= l.length * .4) pos.push(fin); const w = l.split(' '); dm += Math.min(w.length, passage(w, M).d); nm += w.length; }
  const nr = P.match(NOMBRE) || [], sr = P.match(SYMB) || []; let ordre = 0; for (let i = 1; i < pos.length; i++) if (pos[i] > pos[i - 1]) ordre++;
  const o = { n: P.length, mots: nm, lignes: R.length, dPage: distance(P, H), dLignes: dl, dMots: dm, omises, nombres: nr.length, nombresOk: rappel(nr, H.match(NOMBRE) || []), symboles: sr.length, symbolesOk: rappel(sr, H.match(SYMB) || []), paires: Math.max(0, pos.length - 1), ordre };
  if (doc) { // Les passages signalés sont-ils bien ceux qui sont faux ?
    const c = new Map(); for (const w of P.split(' ')) c.set(w, (c.get(w) || 0) + 1); let vp = 0, fp = 0, fn = 0, vn = 0, critFaux = 0, critMuets = 0;
    for (const p of doc.pages) { const s = new Set(p.incertains.map(i => i.ligne + ':' + i.debut)); for (const l of p.lignes) for (const m of l.texte.matchAll(/\S+/g)) { const t = normaliser(m[0]), bon = c.get(t) > 0; if (bon) c.set(t, c.get(t) - 1); const f = s.has(l.id + ':' + [...l.texte.slice(0, m.index)].length); bon ? f ? fp++ : vn++ : f ? vp++ : fn++; if (!bon && /[\d=+×÷²³₂₄→]/.test(t)) { critFaux++; if (!f) critMuets++; } } }
    Object.assign(o, { vp, fp, fn, vn, critFaux, critMuets });
  }
  return o;
}
export function bilan(L) {
  const s = k => L.reduce((a, x) => a + (x[k] || 0), 0), q = (a, b) => b ? +(a / b).toFixed(4) : null, T = L.map(x => x.ms).filter(Boolean).sort((a, b) => a - b);
  return { pages: L.length, cer_lignes: q(s('dLignes'), s('n')), cer_page: q(s('dPage'), s('n')), wer_lignes: q(s('dMots'), s('mots')), lignes_omises: q(s('omises'), s('lignes')), nombres_exacts: q(s('nombresOk'), s('nombres')), n_nombres: s('nombres'), symboles_exacts: q(s('symbolesOk'), s('symboles')), n_symboles: s('symboles'), ordre: q(s('ordre'), s('paires')), erreurs_signalees: q(s('vp'), s('vp') + s('fn')), alertes_justes: q(s('vp'), s('vp') + s('fp')), mots_chiffres_faux: s('critFaux'), dont_non_signales: s('critMuets'), ms_median: T[T.length >> 1] || null, ms_max: T.at(-1) || null };
}
