/* ===================== SQGE — génération d'exercices sans IA (activée : page Ajouter et entraînement facultatif) =====================
   Source unique : src/sqge.js, recopié par construire.mjs dans build/Code.gs (à la place de SQGE_ICI), avec le catalogue
   connaissances/sqge/modeles-009.json et le schéma schema-modeles-009.json validés à la construction (une seule source
   des données) et l'empreinte SHA-256 du référentiel SQKE (octets de docs/connaissances/referentiel.json).
   Repris de sqge-009.js du lot SQGE-009 v0.9 (ChatGPT), recette de Claude tests/sqge/recette-009.mjs.
   v0.9 : espace des milliers dans la consigne et l'explication des conversions (comme R) ; réponses inchangées.
   Déterministe (graine explicite, ni Math.random ni Date), local, sans IA ni réseau, sans rien écrire.
   Les calculs « R:… » viennent d'exerciceR_ (bloc R du moteur, seule source) ; rien n'est recalculé ici.
   Appelé seulement par la page Ajouter et preparerEntrainement_ (Code.gs) : tests/test-sqge.mjs le vérifie.
   Licence CC BY-NC 4.0, attribution SoccaQuiz (leian). */
var SQGE_CATALOGUE_ = /*__SQGE_CATALOGUE__*/null;
var SQGE_SCHEMA_ = /*__SQGE_SCHEMA__*/null;
var SQGE_INSTANTANE_ = { catalogue: SQGE_CATALOGUE_ && SQGE_CATALOGUE_.version, referentiel: /*__SQGE_REFERENTIEL__*/null };
var SQGE_CHAMPS_ = ['modele', 'version', 'format', 'nombre', 'graine', 'min', 'max', 'classe'];

function sqgeValideSchema_(v, s) {
  if (s.enum) return s.enum.indexOf(v) >= 0;
  const a = Object.prototype.hasOwnProperty;
  if (s.type === 'object') return !!v && typeof v === 'object' && !Array.isArray(v) && s.required.every(k => a.call(v, k))
    && Object.keys(v).every(k => a.call(s.properties, k) && sqgeValideSchema_(v[k], s.properties[k]));
  if (s.type === 'array') return Array.isArray(v) && v.length >= s.minItems && v.length <= s.maxItems
    && (!s.uniqueItems || new Set(v.map(x => JSON.stringify(x))).size === v.length) && v.every(x => sqgeValideSchema_(x, s.items));
  if (s.type === 'integer') return Number.isInteger(v) && v >= s.minimum && v <= s.maximum;
  if (s.type === 'string') return typeof v === 'string' && v.length >= s.minLength && v.length <= s.maxLength;
  return false;
}
// catalogue complet (schéma + invariants) ; un catalogue passé en argument ne peut changer que les classes
function sqgeValideCatalogue_(c) {
  if (!SQGE_CATALOGUE_ || !SQGE_SCHEMA_ || !sqgeValideSchema_(c, SQGE_SCHEMA_) || new Set(c.modeles.map(m => m.id)).size !== c.modeles.length) return false;
  return c.modeles.every(m => {
    const o = SQGE_CATALOGUE_.modeles.find(x => x.id === m.id);
    return !!o && sqgeCardinalite_(m) && ['version', 'matiere', 'notions', 'formats', 'parametres', 'preconditions', 'capacite', 'source', 'explication', 'distracteurs', 'provenance', 'licence']
      .every(k => JSON.stringify(m[k]) === JSON.stringify(o[k]))
      && new Set(m.classes.map(x => x.classe)).size === m.classes.length
      && m.classes.every(x => x.min <= x.max && x.min >= m.parametres.min.min && x.max <= m.parametres.max.max && x.source === (x.classe.indexOf('CE') === 0 ? 'cycle2' : 'cycle3'));
  });
}
function sqgeMix_(x) { x = (x + 0x9e3779b9) >>> 0; x = Math.imul(x ^ (x >>> 16), 0x21f0aaad); x = Math.imul(x ^ (x >>> 15), 0x735a2d97); return (x ^ (x >>> 15)) >>> 0; }
function sqgeRng_(seed) {
  let s = sqgeMix_(seed);
  return n => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return Math.floor(((t ^ (t >>> 14)) >>> 0) * n / 4294967296); };
}
// Deux coefficients sur dix conservent une conversion mm vers cm non multiple de 100.
// Les deux résidus tournent dans 1..9 : jamais 0, donc aucune collision avec les multiples de 100.
// Les trois autres sens et les couples (coefficient, direction) restent inchangés.
function sqgeMmPetit_(a) {
  const d = Math.floor((a - 1) / 10), r = a % 10;
  return r === 1 + (2 * d) % 9 || r === 1 + (2 * d + 1) % 9;
}
function sqgeConversionDepart_(a, b) {
  if (b === 3) return a * (sqgeMmPetit_(a) ? 10 : 100);
  return b === 1 ? a * 100 : a;
}
// gabarits des modèles « sqge » (pas de calcul R équivalent) : formulation et explication validées dans le catalogue
function sqgeMilliers_(k) { return String(k).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
function sqgeGabarit_(id, a, b) {
  if (id === 'maths-perimetre-rectangle') { const v = 2 * (a + b); return { type: 'nombre', q: 'Quel est le périmètre, en cm, d’un rectangle de longueur ' + b + ' cm et de largeur ' + a + ' cm ?', a: v, tol: 0, exp: 'P = 2 × (' + b + ' + ' + a + ') = ' + v + ' cm.' }; }
  if (id === 'maths-aire-rectangle') { const v = a * b; return { type: 'nombre', q: 'Quelle est l’aire, en cm², d’un rectangle de longueur ' + b + ' cm et de largeur ' + a + ' cm ?', a: v, tol: 0, exp: 'A = ' + b + ' × ' + a + ' = ' + v + ' cm².' }; }
  if (id === 'maths-fraction-moitie') { const v = a / 2; return { type: 'nombre', q: 'Calcule la moitié de ' + a + '.', a: v, tol: 0, exp: a + ' ÷ 2 = ' + v + '.' }; }
  if (id === 'maths-double') {
    const v = a * 2;
    return { type: 'nombre', q: 'Calcule le double de ' + a + '.', a: v, tol: 0, exp: a + ' × 2 = ' + v + '.' };
  }
  if (id === 'maths-conversion-longueur') {
    const u = ['m', 'cm', 'cm', 'mm'][b], c = ['cm', 'm', 'mm', 'cm'][b], k = [100, 100, 10, 10][b];
    const x = sqgeConversionDepart_(a, b), v = b % 2 ? x / k : x * k;
    return { type: 'nombre', q: 'Convertis ' + sqgeMilliers_(x) + ' ' + u + ' en ' + c + '.', a: v, tol: 0, unit: c, exp: sqgeMilliers_(x) + ' ' + u + ' = ' + sqgeMilliers_(v) + ' ' + c + '.' };
  }
  return null;
}
// distracteurs : confusions nommées (ordre = champ distracteurs du modèle)
function sqgeLeurres_(id, a, b, v) {
  let r;
  if (id === 'maths-multiplication') r = [a + b, v + a, v - a];
  else if (id === 'maths-perimetre-rectangle') r = [a + b, a * b, v - a];
  else if (id === 'maths-aire-rectangle') r = [2 * (a + b), a + b, v + a];
  else if (id === 'maths-addition') r = [a * b, a, 2 * a, v + 1];
  else if (id === 'maths-soustraction') r = [a + b, a, v + 1];
  else if (id === 'maths-division') r = [a * b, a, v + 1, v - 1];
  else if (id === 'maths-fraction-moitie') r = [a, 2 * a, (a + 2) / 2];
  else if (id === 'maths-double') return [a, 3 * a, v + 1, v - 1, v + 2];
  else if (id === 'maths-chiffre') {
    const s = String(a);
    const haut = b + 1 < s.length, bas = b > 0;
    const voisin = haut ? Number(s[s.length - 2 - b]) : Number(s[s.length - b]);
    return [voisin, v + 1, v - 1, v <= 7 ? v + 2 : v - 2, haut && bas ? Number(s[s.length - b]) : null];
  } else if (id === 'maths-conversion-longueur') {
    const k = b < 2 ? 100 : 10, autre = k === 100 ? 10 : 100;
    const x = sqgeConversionDepart_(a, b);
    return [x, b % 2 ? x / autre : x * autre, v + 1, v - 1, v + 2];
  } else return [];
  return r.concat([v + 1, v - 1, v + 2]);
}

// Les confusions structurelles priment sur les voisins numériques génériques.
// Nombres visibles et trois confusions d'ordre de grandeur : exceptions au plafond ; chiffre toujours 0..9.
function sqgeVisibles_(id, a, b) {
  if (id === 'maths-division') return [a * b, a];
  if (id === 'maths-conversion-longueur') return [sqgeConversionDepart_(a, b)];
  if (id === 'maths-chiffre' || id === 'maths-double' || id === 'maths-fraction-moitie') return [a];
  return [a, b];
}
function sqgeStructurelle_(regle) {
  return ['voisin-plus-un', 'voisin-moins-un', 'voisin-plus-deux', 'addition-voisine',
    'soustraction-voisine', 'quotient-voisin-superieur', 'quotient-voisin-inferieur',
    'chiffre-plus-un', 'chiffre-moins-un', 'chiffre-deux-ecarts', 'moitie-voisin-pair'].indexOf(regle) < 0;
}
// Plusieurs valeurs et paramètres par modèle, dont limites, chiffre à quatre rangs
// et les quatre sens de conversion. Les sorties nulles éventuelles comptent comme cases.
function sqgeCardinalite_(m) {
  return [[2, 0, 0], [10, 1, 1], [12, 2, 6], [99, 3, 9], [120, 12, 50], [9999, 3, 999]]
    .every(([a, b, v]) => sqgeLeurres_(m.id, a, b, v).length === m.distracteurs.length);
}
function sqgeOrdreGrandeur_(regle) {
  return ['facteur-errone', 'multiplication-au-lieu-addition', 'addition-au-lieu-soustraction'].indexOf(regle) >= 0;
}
function sqgeChoix_(modele, a, b, v, graine, index) {
  const id = modele.id, regles = modele.distracteurs;
  const max = id === 'maths-chiffre' ? 9 : Math.max(2, 2 * v);
  const visibles = sqgeVisibles_(id, a, b);
  const bruts = sqgeLeurres_(id, a, b, v);
  const admissibles = (x, i) => Number.isSafeInteger(x) && x >= 0 && x !== v &&
    (x <= max || (id !== 'maths-chiffre' && (visibles.indexOf(x) >= 0 ||
      (sqgeOrdreGrandeur_(regles[i]) && x >= v / 10 && x <= 10 * v))));
  const vals = Array.from(new Set(bruts.filter(admissibles)));
  const structures = new Set(bruts.filter((x, i) => admissibles(x, i) && sqgeStructurelle_(regles[i])));
  const r = sqgeRng_(sqgeMix_(graine ^ Math.imul(index + 1, 0x9e3779b9)));
  const proche = x => Math.abs(x - v) <= Math.max(1, v / 10);
  // Une structure tirée uniformément, puis un complément de préférence générique.
  // La proximité peut être satisfaite par l'un ou l'autre des deux choix.
  const paires = [];
  for (const x of vals) for (const y of vals) {
    if (x === y || (!proche(x) && !proche(y))) continue;
    if (structures.size && !structures.has(x)) continue;
    paires.push([x, y]);
  }
  if (!paires.length) return [];
  const premiers = Array.from(new Set(paires.map(p => p[0])));
  const x = premiers[r(premiers.length)];
  const secondes = paires.filter(p => p[0] === x).map(p => p[1]);
  const generiques = secondes.filter(y => !structures.has(y));
  const choix = generiques.length ? generiques : secondes;
  return [x, choix[r(choix.length)]];
}

// demande {modele, version, format 'Q'|'N', nombre 1-20, graine uint32, min?, max?, classe?} → {statut, raison, instantane, exercices}
// exerciceR : exerciceR_ par défaut (paramètre pour la recette seulement) ; catalogue : SQGE_CATALOGUE_ par défaut
function sqgeGenerer_(d, exerciceR, catalogue) {
  if (exerciceR === undefined && typeof exerciceR_ === 'function') exerciceR = exerciceR_;
  catalogue = catalogue || SQGE_CATALOGUE_;
  const fail = raison => ({ statut: 'non_couvert', raison: raison, instantane: Object.assign({}, SQGE_INSTANTANE_), exercices: [] });
  if (!catalogue || !sqgeValideCatalogue_(catalogue)) return fail('catalogue');
  if (!d || typeof d !== 'object' || Array.isArray(d) || Object.keys(d).some(k => SQGE_CHAMPS_.indexOf(k) < 0)) return fail('demande');
  const m = catalogue.modeles.find(x => x.id === d.modele && x.version === d.version);
  if (!m || m.formats.indexOf(d.format) < 0) return fail('modele_ou_format');
  if (!Number.isInteger(d.nombre) || d.nombre < 1 || d.nombre > 20 || !Number.isInteger(d.graine) || d.graine < 0 || d.graine > 4294967295) return fail('parametres');
  const niveau = d.classe === undefined ? null : m.classes.find(x => x.classe === d.classe);
  if (d.classe !== undefined && !niveau) return fail('classe');
  const lo = d.min === undefined ? (niveau ? niveau.min : m.parametres.min.min) : d.min, hi = d.max === undefined ? (niveau ? niveau.max : m.parametres.max.max) : d.max;
  if (!Number.isInteger(lo) || !Number.isInteger(hi) || lo < m.parametres.min.min || hi > m.parametres.max.max || lo > hi) return fail('bornes');
  const pool = [];
  if (m.capacite === 'nombre-rang') {
    // Domaine virtuel : blocs de 2, 3 et 4 chiffres, pas de tableau de dizaines de milliers de couples.
  }
  else if (m.capacite === 'entiers') { for (let a = lo; a <= hi; a++) pool.push([a]); }
  else if (m.capacite === 'conversion-quatre') { for (let a = lo; a <= hi; a++) for (let b = 0; b < 4; b++) pool.push([a, b]); }
  else if (m.capacite === 'pairs') { for (let a = lo; a <= hi; a++) if (a % 2 === 0) pool.push([a]); }
  else if (m.capacite === 'triangulaire-decroissante') { for (let a = lo; a <= hi; a++) for (let b = lo; b <= a; b++) pool.push([a, b]); }
  else for (let a = lo; a <= hi; a++) for (let b = m.capacite === 'carre' ? lo : a + 1; b <= hi; b++) pool.push([a, b]);
  const blocs = [];
  if (m.capacite === 'nombre-rang') {
    for (let rangs = 2; rangs <= 4; rangs++) {
      const debut = Math.max(lo, 10 ** (rangs - 1)), fin = Math.min(hi, 10 ** rangs - 1);
      if (debut <= fin) blocs.push({ debut, rangs, taille: (fin - debut + 1) * rangs });
    }
  }
  const capacite = m.capacite === 'nombre-rang' ? blocs.reduce((s, b) => s + b.taille, 0) : pool.length;
  if (capacite < d.nombre) return fail('capacite');
  if (m.source.indexOf('R:') === 0 && typeof exerciceR !== 'function') return fail('source_R');
  // permutation fixe du domaine (indépendante de la graine), première position = graine modulo capacité, puis tirage sans remise
  const hasard = sqgeRng_(d.graine), perm = sqgeRng_(0x53514745);
  for (let i = pool.length - 1; i > 0; i--) { const j = perm(i + 1); const x = pool[i]; pool[i] = pool[j]; pool[j] = x; }
  // Pour le domaine virtuel, permutation affine bijective : multiplicateur premier avec la capacité.
  const pgcd = (a, b) => { while (b) { const r = a % b; a = b; b = r; } return a; };
  let pas = 7919;
  while (pgcd(pas, capacite) !== 1) pas += 2;
  const vus = new Set();
  const exercices = [];
  for (let i = 0; i < d.nombre; i++) {
    let ab;
    if (m.capacite === 'nombre-rang') {
      let k;
      if (i === 0) k = d.graine % capacite;
      else {
        k = hasard(capacite - vus.size);
        for (const j of Array.from(vus).sort((a, b) => a - b)) if (j <= k) k++;
      }
      vus.add(k);
      k = (pas * k + 104729) % capacite;
      for (const bloc of blocs) {
        if (k < bloc.taille) { ab = [bloc.debut + Math.floor(k / bloc.rangs), k % bloc.rangs]; break; }
        k -= bloc.taille;
      }
    } else ab = pool.splice(i === 0 ? d.graine % pool.length : hasard(pool.length), 1)[0];
    const a = ab[0], b = ab[1];
    let q;
    if (m.source.indexOf('R:') === 0) {
      const t = m.source.slice(2), p = [a, b]; let j = 0;
      try { q = exerciceR(t, lo + '-' + hi, (l, h) => { const x = p[j++]; if (!Number.isInteger(x) || x < l || x > h) throw new Error('tirage'); return x; }); }
      catch (e) { return fail('source_R'); }
      const op = { addition: '+', soustraction: '−', multiplication: '×', division: '÷' }[t];
      // consigne attendue de R (contrôle, pas recalcul) : le dividende a × b n'est que l'énoncé de la division
      const rangs = ['unités', 'dizaines', 'centaines', 'unités de mille'];
      const stem = t === 'chiffre' ? 'Dans ' + sqgeMilliers_(a) + ', quel est le chiffre des ' + rangs[b] + ' ?' : 'Calcule : ' + sqgeMilliers_(t === 'division' ? a * b : a) + ' ' + op + ' ' + sqgeMilliers_(t === 'division' ? a : b);
      if (!q) return fail('source_R');
      const exp = t === 'chiffre' ? 'Dans ' + sqgeMilliers_(a) + ', le chiffre des ' + rangs[b] + ' est ' + q.a + '.' : stem.slice(10) + ' = ' + sqgeMilliers_(q.a) + '.';
      if (j !== 2 || q.type !== 'nombre' || q.tol !== 0 || q.q !== stem || q.exp !== exp) return fail('source_R');
    } else q = sqgeGabarit_(m.id, a, b);
    if (!q || !Number.isInteger(q.a) || q.a < 0) return fail('source_R');
    const faux = d.format === 'Q' ? sqgeChoix_(m, a, b, q.a, d.graine, i) : [];
    if (d.format === 'Q' && faux.length < 2) return fail('distracteurs');
    const unit = d.format === 'N' ? (m.id === 'maths-perimetre-rectangle' ? ' cm' : m.id === 'maths-aire-rectangle' ? ' cm²' : q.unit ? ' ' + q.unit : '') : '';
    const ligne = [d.format, q.q, String(q.a) + unit].concat(d.format === 'Q' ? faux.slice(0, 2).map(String) : ['0'], [q.exp]).join('|');
    exercices.push({ modele: m.id, version: m.version, graine: d.graine, parametres: b === undefined ? [a] : [a, b], ligne: ligne });
  }
  return { statut: 'candidat', raison: null, instantane: Object.assign({}, SQGE_INSTANTANE_), exercices: exercices };
}
