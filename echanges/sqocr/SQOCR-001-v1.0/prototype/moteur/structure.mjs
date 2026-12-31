// Ordre de lecture, colonnes, tableaux, titres et paragraphes à partir des lignes reconnues.
// Déterministe : aucune interprétation du contenu, seulement la géométrie et la ponctuation.
import { hauteur, largeur } from './detection.mjs';

const mediane = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
const PUCE = /^\s*(?:[-–—•·▪■]|\d{1,2}[.)]|[a-z][.)])\s*/;

export function structurer(lignes) {
  if (!lignes.length) return [];
  // Le texte peut rester un peu penché : on raisonne dans un repère aligné sur les lignes longues.
  const longues = lignes.filter(l => largeur(l.quad) > 4 * hauteur(l.quad)), ang = mediane((longues.length ? longues : lignes).map(l => Math.atan2(l.quad[1][1] - l.quad[0][1], l.quad[1][0] - l.quad[0][0])));
  const c = Math.cos(-ang), s = Math.sin(-ang);
  const B = lignes.map((l, i) => {
    const P = l.quad.map(([x, y]) => [x * c - y * s, x * s + y * c]), X = P.map(p => p[0]), Y = P.map(p => p[1]);
    const cy = (Y[0] + Y[1] + Y[2] + Y[3]) / 4, h = hauteur(l.quad);
    return { i, l, x0: Math.min(...X), x1: Math.max(...X), cy, h, y0: cy - h / 2, y1: cy + h / 2 };
  });
  const H = mediane(B.map(b => b.h));
  // La détection élargit chaque zone : on retire cette marge pour revoir les blancs entre colonnes.
  for (const b of B) { const m = Math.min(b.h * .35, (b.x1 - b.x0) * .2); b.x0 += m; b.x1 -= m; }
  const T = tableaux(B, H), pris = new Set(T.flatMap(t => t.flat())), S = segments(B.filter(b => !pris.has(b)), H);
  for (const t of T) { const t0 = t.flat(); S.push({ tableau: t, b: t0, x0: Math.min(...t0.map(k => k.x0)), x1: Math.max(...t0.map(k => k.x1)), y0: Math.min(...t0.map(k => k.y0)), y1: Math.max(...t0.map(k => k.y1)) }); }
  const O = ordonnerLecture(S, H), blocs = []; let suite = [];
  const vider = () => { if (suite.length) blocs.push(...paragraphes(suite, H)); suite = []; };
  for (const g of O) if (g.tableau) { vider(); blocs.push({ type: 'tableau', rangees: g.tableau.map(r => r.map(k => k.i)), lignes: g.tableau.flat().map(k => k.i) }); } else {
    const d = suite.at(-1); if (d && (g.y0 < d.y0 - H * .5 || Math.min(d.x1, g.x1) - Math.max(d.x0, g.x0) < 0)) vider(); // changement de colonne
    suite.push(g);
  }
  vider();
  return blocs;
}

const milieu = g => (g.y0 + g.y1) / 2, croise = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 0;

/** Morceaux d'une même ligne séparés par un simple espace. */
function segments(B, H) {
  const S = [];
  for (const b of B.slice().sort((a, c) => a.x0 - c.x0)) {
    const s = S.filter(s => Math.abs(milieu(s) - b.cy) < Math.min(s.y1 - s.y0, b.h) * .45 && b.x0 - s.x1 < H * .9 && b.x0 - s.x1 > -H).sort((u, v) => Math.abs(milieu(u) - b.cy) - Math.abs(milieu(v) - b.cy))[0];
    if (s) { s.b.push(b); s.x1 = Math.max(s.x1, b.x1); s.y0 = Math.min(s.y0, b.y0); s.y1 = Math.max(s.y1, b.y1); } else S.push({ b: [b], x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1 });
  }
  return S;
}

/** Ordre de lecture (règles de Breuel) : de haut en bas dans une colonne, puis colonne suivante, sauf si une ligne large les sépare. */
function ordonnerLecture(S, H) {
  const n = S.length, suivants = S.map(() => []), entrants = new Array(n).fill(0);
  const avant = (a, b) => {
    if (croise(a, b)) return milieu(a) < milieu(b);
    if (a.x1 > b.x0) return false;
    const h = Math.min(milieu(a), milieu(b)) + H * .3, l = Math.max(milieu(a), milieu(b)) - H * .3;
    return !S.some(c => c !== a && c !== b && milieu(c) > h && milieu(c) < l && croise(c, a) && croise(c, b));
  };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && avant(S[i], S[j])) { suivants[i].push(j); entrants[j]++; }
  const reste = new Set(S.map((_, i) => i)), O = [];
  while (reste.size) {
    let c = [...reste].filter(i => entrants[i] === 0); if (!c.length) c = [...reste]; // boucle : on repart du plus haut
    const i = c.sort((u, v) => S[u].y0 - S[v].y0 || S[u].x0 - S[v].x0)[0]; reste.delete(i); O.push(S[i]); for (const j of suivants[i]) entrants[j]--;
  }
  return O;
}

/** Tableau : au moins trois rangées consécutives dont les cellules s'alignent sur les mêmes débuts de colonne. */
function tableaux(B, H) {
  const R = rangees(B, H), T = []; let g = [], attente = [];
  const fin = () => {
    const c = g.flat(), long = mediane(c.map(b => (b.x1 - b.x0) / b.h));
    // Deux colonnes de texte suivi s'alignent aussi : elles se reconnaissent à leurs lignes longues.
    if (g.length > 2 && c.length >= g.length * 1.6 && long < (g[0].length > 2 ? 12 : 8)) T.push(g); g = []; attente = [];
  };
  for (const r of R) {
    const large = r.length > 1 && r.slice(1).every((b, i) => b.x0 - r[i].x1 > H * .6), p = g[0];
    const cale = p && r.filter(b => p.some(q => Math.abs(q.x0 - b.x0) < H * 1.6)).length >= Math.max(2, r.length * .7) && milieu({ y0: r[0].y0, y1: r[0].y1 }) - (attente.at(-1) || g.at(-1))[0].cy < H * 4;
    if (large && (!p || cale)) { g.push(...attente, r); attente = []; }
    // Deux cellules lues d'un seul tenant : la rangée est gardée si le tableau continue après elle.
    else if (p && r.length === 1 && attente.length < 2 && Math.abs(r[0].x0 - p[0].x0) < H * 1.6 && r[0].x1 < Math.max(...g.flat().map(b => b.x1)) + H) attente.push(r);
    else { fin(); if (large) g.push(r); }
  }
  fin(); return T;
}

function rangees(B, H) {
  const t = B.slice().sort((a, b) => a.cy - b.cy), R = [];
  for (const b of t) { const r = R[R.length - 1]; if (r && Math.abs(r.reduce((s, k) => s + k.cy, 0) / r.length - b.cy) < Math.min(H, b.h) * .55) r.push(b); else R.push([b]); }
  return R.map(r => r.sort((a, b) => a.x0 - b.x0));
}

function paragraphes(S, H) {
  const R = S.map(s => s.b), B = R.flat(), blocs = []; let avant = null;
  const x0 = Math.min(...B.map(b => b.x0)), L = Math.max(...B.map(b => b.x1)) - x0, pas = mediane(R.slice(1).map((r, i) => r[0].cy - R[i][0].cy));
  for (const r of R) {
    const t = r.map(b => b.l.texte).join(' '), h = Math.max(...r.map(b => b.h)), ids = r.map(b => b.i), puce = PUCE.test(t) && /\p{L}/u.test(t);
    const titre = h > H * 1.5 && t.length > 2 && t.length < 90;
    const dern = avant && avant.dernier, ecart = dern ? r[0].cy - dern.cy : 0;
    const suite = avant && !puce && avant.type === (titre ? 'titre' : avant.type) && (titre || avant.type !== 'titre') && ecart < pas * 1.5 + 1 && !(dern.x1 < x0 + L * .6 && /[.!?:]$/.test(dern.t));
    if (suite) { avant.lignes.push(...ids); avant.dernier = { cy: r[0].cy, x1: r[r.length - 1].x1, t }; continue; }
    avant = { type: titre ? 'titre' : puce ? 'liste' : 'paragraphe', lignes: ids, dernier: { cy: r[0].cy, x1: r[r.length - 1].x1, t } }; blocs.push(avant);
  }
  return blocs.map(({ type, lignes }) => ({ type, lignes }));
}

/** Recolle les lignes d'un bloc. Seules les césures en fin de ligne sont refermées, et chacune est notée. */
export function recoller(textes) {
  let t = ''; const cesures = [];
  for (const l of textes) {
    const m = /(\p{L}{2,})-$/u.exec(t);
    if (m && /^\p{Ll}/u.test(l)) { const s = /^\p{L}+/u.exec(l)[0]; cesures.push({ brut: `${m[1]}-/${s}`, recolle: m[1] + s }); t = t.slice(0, -1) + l; } else t += (t ? ' ' : '') + l;
  }
  return { texte: t, cesures };
}
