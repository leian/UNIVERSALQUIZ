/* ===================== SQLQ — qualité de la langue des questions (observation seulement) =====================
   Source unique : src/sqlq.js, recopié par construire.mjs dans build/Code.gs (à la place de SQLQ_ICI) avec les règles
   validées de connaissances/sqlq/regles-*.json. Déterministe, sans IA ni réseau, sans rien écrire : ne change ni ne
   refuse aucune question (contrat connaissances/sqlq/CONTRAT-SQLQ-v1.md). Aussi chargé tel quel par tests/test-sqlq.mjs. */
var SQLQ_REGLES_ = /*__SQLQ_REGLES__*/[];
var SQLQ_V_ = 1;
// contrôles déjà faits ailleurs : signalés comme tels, pour ne jamais afficher deux fois la même alerte
var SQLQ_DEJA_ = { 'lang-001': 'suspects', 'coh-007': 'suspects', 'coh-001': 'normaliserQuestion_', 'coh-003': 'normaliserQuestion_', 'coh-004': 'normaliserQuestion_', 'typ-007': 'normaliserQuestion_' };
var SQLQ_MAX_ = 2000;
// exceptions établies par la recette de Claude (à reprendre dans les règles par ChatGPT) : fonction par id, jamais tirée des données
var SQLQ_EXCEPTIONS_ = {
  'rep-003': function (p, masque) { return SQLQ_LANGUES_.test(p.matiere || '') || /\uE000/.test(masque.m); }   // « Je ne sais pas » traduit « I don't know »
};
// SQLQ-002 : pas de jugement sur une matière de langue, une citation, un support, ni une question fabriquée par le site (D, R)
// matière de langue : celle du quiz, ou celle déclarée par la ligne T quand le site l'a ramenée à « autre » (espagnol…)
function sqlqLangue_(p) { return SQLQ_LANGUES_.test(p.matiere || '') || SQLQ_LANG3_.test(p.declaree || ''); }
function sqlqHors002_(p) { return sqlqLangue_(p) || /[«»“”"`]/.test(p.question || '') || !!p.genere || !!p.support; }
['nat-001', 'nat-002', 'nat-003', 'nat-004', 'nat-005', 'nat-006', 'nat-007', 'nat-008', 'nat-009', 'qst-001', 'qst-002', 'qst-003', 'qst-004', 'qst-005', 'qst-006', 'qst-007']
  .forEach(function (id) { SQLQ_EXCEPTIONS_[id] = sqlqHors002_; });   // longueur maximale d'un champ examiné (temps des expressions régulières borné)

/* règles : schéma strict ; une règle refusée est écartée avec sa raison (jamais de code venu des données) */
/* lot 008 : une règle redonnée avec une version plus haute (exp-010 v2) remplace l'ancienne, à sa place ;
   même id et même version deux fois : laissé tel quel, refusé par sqlqRegles_ (« id en double »). */
function sqlqDernieres_(liste) {
  var max = {};
  (liste || []).forEach(function (r) { if (r && r.id && r.version > (max[r.id] || 0)) max[r.id] = r.version; });
  return (liste || []).filter(function (r) { return !(r && r.id && r.version < max[r.id]); });
}
function sqlqRegles_(liste, structurees) {
  var regles = [], erreurs = [], vus = {};
  var CHAMPS = { id: 1, version: 1, description: 1, field: 1, pattern: 1, flags: 1, severity: 1, action: 1, formats: 1, exceptions: 1, replacement: 1 };
  (Array.isArray(liste) ? liste : []).forEach(function (r, k) {
    var e = function (m) { erreurs.push((r && r.id || '#' + k) + ' : ' + m); };
    if (!r || typeof r !== 'object') return e('pas un objet');
    var inconnus = Object.keys(r).filter(function (c) { return !CHAMPS[c]; });
    if (inconnus.length) return e('champ inconnu ' + inconnus.join(', '));
    if (!/^[a-z]{2,5}-\d{3}$/.test(String(r.id))) return e('id invalide');
    if (vus[r.id]) return e('id en double'); vus[r.id] = 1;
    if (!(r.version >= 1 && r.version % 1 === 0)) return e('version invalide');
    if (['info', 'review', 'block'].indexOf(r.severity) < 0) return e('gravité invalide');
    if (['none', 'replace'].indexOf(r.action) < 0) return e('action invalide');
    if (['question', 'answer', 'structured'].indexOf(r.field) < 0) return e('champ examiné invalide');
    if (!Array.isArray(r.formats) || !r.formats.length || r.formats.some(function (f) { return !/^[A-Z]$/.test(f); })) return e('formats invalides');
    if (r.exceptions != null && !Array.isArray(r.exceptions)) return e('exceptions invalides');
    if (typeof r.description !== 'string' || !r.description || r.description.length > 200) return e('description invalide');
    var re = null;
    if (r.field === 'structured') {
      if (r.pattern != null || r.replacement != null) return e('règle structurée avec expression');
      if (!structurees[r.id]) return e('fonction structurée inconnue');
      if (r.action !== 'none') return e('action impossible pour une règle structurée');
    } else {
      if (typeof r.pattern !== 'string' || !r.pattern || r.pattern.length > 300) return e('expression absente ou trop longue');
      if (!/^[giu]{0,3}$/.test(r.flags || '') || /(.).*\1/.test(r.flags || '')) return e('options invalides');
      if (/\((?:[^()\\]|\\.)*[+*}]\)[+*{]/.test(r.pattern)) return e('expression trop coûteuse (répétition imbriquée)');
      if (/\\\d/.test(r.pattern)) return e('référence arrière refusée');
      try { re = new RegExp(r.pattern, (r.flags || '').replace('g', '')); } catch (x) { return e('expression invalide'); }
      if (r.action === 'replace' && typeof r.replacement !== 'string') return e('remplacement absent');
      if (r.action !== 'replace' && r.replacement != null && r.replacement !== '') return e('remplacement sans action replace');
    }
    regles.push({ id: r.id, v: r.version, gravite: r.severity, champ: r.field, formats: r.formats, action: r.action, re: re, remplace: r.replacement, description: r.description });
  });
  return { regles: regles, erreurs: erreurs };
}

/* texte protégé : citations, guillemets, code, trous, *mots*, formules, adresses → caractère réservé (rendu ensuite) */
function sqlqMasque_(s) {
  var morceaux = [];
  var m = String(s).replace(/«[^»]*»|“[^”]*”|"[^"]*"|(?<!`)`[^`\n]+`(?!`)|\[[^\]]*\]|\*[^*\n]+\*|https?:\S+|[A-Z]['′]?\s*\(\s*-?\d[^)]*\)|[−-]?\d+(?:[.,]\d+)?(?:\s*(?:[+×÷*\/^=<>≤≥−-]|!|²|³|%)\s*[−-]?\(?\d*(?:[.,]\d+)?\)?)+|[−-]\d+(?:[.,]\d+)?/g, function (x) { morceaux.push(x); return ''; });
  return { m: m, rendre: function (t) { var k = 0; return t.replace(//g, function () { return morceaux[k++] || ''; }); } };
}
var SQLQ_LANGUES_ = /^(anglais|allemand|espagnol|italien|portugais|latin|grec|chinois|arabe|langues?|lv[12])$/;
var SQLQ_MOTS_FR_ = /(?:^|[^a-zàâçéèêëîïôûùüÿœ])(?:le|les|des|est|une|du|quel|quelle|quels|quelles|et|au|aux|ce|cette|dans|pour|avec|qui|ou|sur|comment|combien|pourquoi)(?=$|[^a-zàâçéèêëîïôûùüÿœ])/gi;
// prose française reconnue : hors matière de langue, toujours ; en langue, au moins 2 mots outils français hors citations
function sqlqFrancais_(masque, matiere) {
  if (!SQLQ_LANGUES_.test(String(matiere || ''))) return true;
  return (masque.match(SQLQ_MOTS_FR_) || []).length >= 2;
}

/* adaptateur unique, après le parseur et normaliserQuestion_ : rien n'est relu dans les lignes de texte */
var SQLQ_FORMATS_ = { qcm: 'Q', vf: 'V', input: 'S', nombre: 'N', trous: 'G', ordre: 'O', paires: 'A', classer: 'C', cliquer: 'X', zone: 'Z', legende: 'E', parler: 'P', placer: 'L', clavier: 'K' };
var SQLQ_FORME_ = /irr[ée]ductible|d[ée]cimal|fraction|[ée]cri(?:s|re|ture)|forme|arrondi|scientifique|d[ée]compos|puissance|pourcentage|exacte?\b|simplifi/i;
function sqlqAdapter_(q, d) {
  if (!q || typeof q !== 'object') return null;
  var f = SQLQ_FORMATS_[q.type]; if (!f) return null;
  var cut = function (v) { return String(v == null ? '' : v).slice(0, SQLQ_MAX_); };
  var p = { type: f, question: cut(q.q), explanation: cut(q.exp), matiere: String(d && d.matiere || '').toLowerCase(), declaree: String(d && d.declaree || '').toLowerCase(),
    support: !!(q.img || q.fig || q.svg || q.dire || (q.notes && q.notes.length) || q.texte), genere: !!(q.g || q.r), contexte: 'connu' };
  if (f === 'Q') { p.answer = cut(q.a); p.choices = (q.opts || []).map(cut); var autres = p.choices.filter(function (c) { return c !== p.answer; });
    p.numeric = autres.length > 0 && autres.every(function (c) { return !!sqlqRationnel_(c); }); p.form = SQLQ_FORME_.test(p.question) ? 'imposee' : 'value'; }
  else if (f === 'V') p.answer = q.a === true ? 'Vrai' : q.a === false ? 'Faux' : '';
  else if (f === 'S') { var va = Array.isArray(q.ans) ? q.ans : []; p.answer = cut(va[0]);
    // lot 008 : toutes les variantes acceptées, jamais une liste partielle (plus de 20 ou trop longues : champ absent)
    if (va.length >= 1 && va.length <= 20 && va.every(function (x) { return typeof x === 'string' && x.length <= 200; })) p.variants = va.slice(); }
  else if (f === 'N') { p.answer = cut(q.a); p.numeric = true; p.form = 'value'; if (q.unit) p.unit = cut(q.unit);
    // lot 008 : tolérance effective (déjà en valeur absolue), chaîne exacte ; absente si non représentable (sqlqRationnel_)
    if (q.tol != null && q.tol !== '' && sqlqRationnel_(String(q.tol))) p.tolerance = String(q.tol); }
  else {
    p.contexte = 'inconnu';   // G, O, A, C, X, Z, E, P, L, K : réponse non ramenée à une valeur (hors périmètre v1)
    // lot 009 (validé par Yan le 6 déc. 2026) : champs facultatifs, complets ou absents (20 éléments de 200 caractères au plus,
    // texte G/X de 600 caractères au plus, 20 éléments en tout pour C) ; seules les règles 009 les lisent (sqlqObserver_)
    var liste = function (a) { return Array.isArray(a) && a.length <= 20 && a.every(function (x) { return typeof x === 'string' && x.length <= 200; }); };
    var captures = function (t, re) { var out = [], m; re.lastIndex = 0; while ((m = re.exec(t))) out.push(m[1]); return out; };
    if (f === 'G' || f === 'X') {
      p.support = !!(q.img || q.fig || q.svg || q.dire || (q.notes && q.notes.length));   // le texte G/X est le contenu, pas un support
      var t = typeof q.texte === 'string' ? q.texte : '', c = captures(t, f === 'G' ? /\[([^\[\]]+)\]/g : /\*([^*]+)\*/g);
      if (t && t.length <= 600 && liste(c)) { if (f === 'G') p.trous = { texte: t, reponses: c }; else p.mots = { texte: t, cibles: c }; }
    } else if (f === 'A') {
      if (Array.isArray(q.paires) && q.paires.length <= 20 && q.paires.every(function (x) { return liste(x) && x.length === 2; })) p.paires = q.paires.map(function (x) { return x.slice(); });
    } else if (f === 'C') {
      if (Array.isArray(q.groupes) && q.groupes.length <= 20 && q.groupes.every(function (x) { return x && typeof x.nom === 'string' && x.nom.length <= 200 && liste(x.items); }) &&
        q.groupes.reduce(function (n, x) { return n + x.items.length; }, 0) <= 20) p.categories = q.groupes.map(function (x) { return { nom: x.nom, items: x.items.slice() }; });
    } else if (f === 'O') { if (liste(q.items)) p.ordre = q.items.slice(); }
    // lot 010 (validé par Yan le 6 déc. 2026) : E étiquettes, Z zone et zones du schéma (ids du SVG déjà nettoyé), P phrase et langue
    else if (f === 'E') {
      if (Array.isArray(q.legendes) && q.legendes.length >= 2 && q.legendes.length <= 8 && q.legendes.every(function (x) { return liste(x) && x.length === 2; }))
        p.legendes = q.legendes.map(function (x) { return x.slice(); });
    } else if (f === 'Z') {
      var z = captures(String(q.svg || ''), /\sid="([\w-]{1,30})"/g);
      if (typeof q.zone === 'string' && q.zone && z.length >= 2 && z.length <= 20 && z.indexOf(q.zone) >= 0) { p.zone = q.zone; p.zonesSchema = z; }
    } else if (f === 'P') {
      if (typeof q.phrase === 'string' && q.phrase.length <= 200) { p.phrase = q.phrase; if (typeof q.langue === 'string' && q.langue.length <= 200) p.langue = q.langue; }
    }
  }
  return p;
}

/* valeur rationnelle exacte (entier, décimal, a/b, pourcentage), sans unité ni évaluation ; 18 chiffres au plus */
function sqlqRationnel_(s) {
  s = String(s == null ? '' : s).trim().replace(/−/g, '-').replace(/[\s  ]+/g, ' ');
  if (s.length > 40) return null;
  var m = s.match(/^([+-]?\d{1,18})\s*\/\s*(\d{1,18})$/);
  if (m) return BigInt(m[2]) === BigInt(0) ? null : [BigInt(m[1]), BigInt(m[2])];
  m = s.match(/^([+-]?)(\d{1,18})(?:[.,](\d{1,12}))?\s*(%)?$/); if (!m) return null;
  var dec = m[3] || '';
  return [BigInt((m[1] === '-' ? '-' : '') + m[2] + dec), BigInt('1' + '0'.repeat(dec.length)) * (m[4] ? BigInt(100) : BigInt(1))];
}

var SQLQ_NORM_ = function (s) { return String(s == null ? '' : s).trim().replace(/[’‘ʼ]/g, "'").replace(/\s+/g, ' '); };
// règles structurées : fonctions enregistrées ici, désignées par leur id dans regles.json
var SQLQ_STRUCT_ = {
  'coh-001': function (p) { var k = (p.choices || []).map(SQLQ_NORM_); return new Set(k).size < k.length; },
  'coh-002': function (p) {
    if (p.form !== 'value' || p.numeric !== true) return false;
    var k = (p.choices || []).map(SQLQ_NORM_), v = k.map(sqlqRationnel_);
    for (var i = 0; i < v.length; i++) for (var j = i + 1; j < v.length; j++) if (k[i] !== k[j] && v[i] && v[j] && v[i][0] * v[j][1] === v[j][0] * v[i][1]) return true;
    return false;
  },
  'coh-003': function (p) { return (p.choices || []).map(SQLQ_NORM_).indexOf(SQLQ_NORM_(p.answer)) < 0; },
  'coh-004': function (p) { return new Set((p.choices || []).map(SQLQ_NORM_).filter(Boolean)).size < 2; },
  'coh-005': function (p, deja) { return p.support === false && (deja['lang-001'] || deja['lang-002']); },
  'coh-006': function (p) { return /^combien\b/i.test(p.question) && p.numeric === true && !sqlqRationnel_(p.answer) && !p.unit; },
  'coh-007': function (p) { var a = String(p.answer), o = (p.choices || []).filter(function (x) { return SQLQ_NORM_(x) !== SQLQ_NORM_(a); });
    return o.length > 0 && a.length >= 20 && a.length > 1.8 * Math.max.apply(null, o.map(function (x) { return String(x).length; })); },
  'coh-008': function (p) { return !!p.explanation && SQLQ_NORM_(p.explanation) === SQLQ_NORM_(p.answer); }
};
/* SQLQ-002 : mot interrogatif ↔ nature de la réponse (haute précision : seuls des indices explicites ; une nature inconnue
   ne déclenche jamais rien). Lexiques fermés de ChatGPT (A-REPRENDRE-002.md), constantes du moteur. */
var SQLQ_MOIS_ = 'janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre';
var SQLQ_TEMPS_ = new RegExp('^(?:en (?:' + SQLQ_MOIS_ + '|[12]\\d{3})|le \\d{1,2} (?:' + SQLQ_MOIS_ + ')(?: [12]\\d{3})?|a (?:midi|minuit|\\d{1,2} h(?: \\d{2})?)|au [ivxlcdm]+e? siecle)$', 'i');
var SQLQ_LIEU_ = /^(?:a (?:paris|lyon|nice|rome|madrid|berlin|londres|marseille)|en (?:france|italie|espagne|allemagne|europe)|au (?:japon|canada|bresil)|dans (?:un terrier|une grotte|une foret|la mer))$/;
var SQLQ_QTE_ = /^(?:[+−-]?\d+(?:[,.]\d+)?(?:\s*(?:\/\s*\d+|%|m|cm|km|kg|g|l|ml|s|min|h|€))?|zero|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|vingt|cent|mille)$/;
function sqlqN_(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘ʼ]/g, "'").trim().replace(/\s+/g, ' '); }
// tous les constats SQLQ-002 d'une question, calculés une fois
function sqlqNature_(p) {
  if (p._nat) return p._nat;
  var q = sqlqN_(p.question), a = sqlqN_(p.answer), faux = (p.choices || []).map(sqlqN_).filter(function (x) { return x !== a; });
  var T = function (x) { return SQLQ_TEMPS_.test(x); }, L = function (x) { return SQLQ_LIEU_.test(x); }, N = function (x) { return SQLQ_QTE_.test(x); };
  var quand = /^(quand\b|en quelle annee\b)/.test(q), ou = /^(ou\b|dans quel lieu\b)/.test(q) && !/\b(?:frise|chronologie|texte|phrase|calcul|ligne|mot|expression|ordre)\b/.test(q);
  var qui = /^(qui\b|quelle personne\b)/.test(q), combien = /^combien\b/.test(q), pourquoi = /^pourquoi\b/.test(q), methode = /^(par quel procede\b|par quelle methode\b)/.test(q), nom = /^quel(?:le)? est le nom\b/.test(q);
  var binaire = /^(?:oui|non|vrai|faux|si)(?:[.!?,;:]|\s|$)/.test(a), ferme = !/\b(?:ou|justifie|explique|pourquoi|comment)\b/.test(q);
  var meta = /\b(?:phrase|expression|formulation|interrogative|determinant|traduction|reformul|mot)\b/.test(q), ouvert = !/\b(?:liste|ci-dessous|ci-dessus|parmi|indique[se]?|propose[se]?)\b/.test(q);
  var sansFin = function (x) { return x.replace(/[?!.]+$/, '').trim(); };
  p._nat = {
    'nat-001': quand && L(a), 'nat-002': ou && T(a), 'nat-003': qui && T(a), 'nat-004': combien && L(a), 'nat-005': pourquoi && T(a), 'nat-006': methode && T(a),
    'nat-007': nom && !meta && /^(oui|non)[.!]?$/.test(a),
    'qst-001': /^est-ce qu(?:e\b|')/.test(q) && ferme && !binaire && (N(a) || T(a) || L(a)),
    'qst-002': !/^(qui|quand|ou|comment|combien|pourquoi|quel|quelle|quels|quelles)\b/.test(q) && !/^est-ce qu/.test(q) && /-t-(?:il|elle)\b/.test(q) && ferme && !binaire && T(a),
    'qst-003': /^cite un(?:e)?\b.*\bde ton choix\b/.test(q) && ouvert, 'qst-004': /^donne un exemple de\b/.test(q) && ouvert, 'qst-005': /^nomme un des\b/.test(q) && ouvert,
    'nat-008': quand && T(a) && faux.some(L), 'nat-009': combien && p.form !== 'imposee' && N(a) && faux.some(L),
    'qst-006': !meta && faux.some(function (x) { return sansFin(x) === sansFin(q); }),
    'qst-007': !meta && faux.some(function (x) { return /^toutes les reponses ci-dessus[.!]?$/.test(x); })
  };
  return p._nat;
}
['nat-001', 'nat-002', 'nat-003', 'nat-004', 'nat-005', 'nat-006', 'nat-007', 'nat-008', 'nat-009', 'qst-001', 'qst-002', 'qst-003', 'qst-004', 'qst-005', 'qst-006', 'qst-007']
  .forEach(function (id) { SQLQ_STRUCT_[id] = function (p) { return !!sqlqNature_(p)[id]; }; });
/* SQLQ-003 : accords grammaticaux ciblés (référence de A-REPRENDRE-003.md, intégrée statiquement). Lexique fermé de noms
   scolaires (élève épicène : nombre seulement), participes listés ; un mot inconnu ne déclenche jamais rien. Le genre de
   « quel » ne se déduit jamais d'un référent différent (« Quel animal ? — La baleine » est correct). */
var SQLQ_NOMS3_ = {
  m: 'organe verbe triangle côté sommet angle nombre fleuve paysage résultat segment cercle rectangle cube mot élève document exercice animal:animaux',
  f: 'capitale planète cellule racine patte roue arête fraction figure phrase date guerre révolution réponse expérience plante étoile feuille fleur mesure unité solution question classe porte séance bataille'
};
var SQLQ_LEX3_ = Object.create(null);
Object.keys(SQLQ_NOMS3_).forEach(function (g) {
  SQLQ_NOMS3_[g].split(' ').forEach(function (x) {
    var sp = x.split(':'), s = sp[0], pl = sp[1] || s + 's', genre = s === 'élève' ? null : g;
    SQLQ_LEX3_[s] = { g: genre, n: 's', lemme: s }; SQLQ_LEX3_[pl] = { g: genre, n: 'p', lemme: s };
  });
});
var SQLQ_COMPT3_ = { patte: 1, roue: 1, sommet: 1, 'arête': 1, angle: 1, 'côté': 1, segment: 1, triangle: 1, cellule: 1, 'étoile': 1, fleur: 1, feuille: 1, organe: 1, verbe: 1 };
var SQLQ_PART3_ = ['terminé', 'commencé', 'achevé', 'fermé', 'ouvert', 'préparé', 'installé', 'construit', 'détruit', 'organisé', 'rangé'];
var SQLQ_QUEL3_ = { quel: ['m', 's'], quelle: ['f', 's'], quels: ['m', 'p'], quelles: ['f', 'p'] };
var SQLQ_DET3_ = { le: ['m', 's'], la: ['f', 's'], un: ['m', 's'], une: ['f', 's'], les: [null, 'p'], des: [null, 'p'], ces: [null, 'p'], ce: ['m', 's'], cette: ['f', 's'] };
var SQLQ_LANG3_ = /\b(?:anglais|espagnol|allemand|italien|portugais|latin|grec|langues?|chinois|arabe|japonais|russe|fle|english|lv[12])\b/i;
var SQLQ_META3_ = /\b(?:titre|ouvrage|roman|album|film|chanson|citation|expression|traduis|traduction|orthographe|faute|erreur|corrige|correctement|accord|grammatical|mot écrit)\b/iu;
function sqlqN3_(s) { return String(s == null ? '' : s).normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[’ʼ]/g, "'"); }
// exclusions : langues, citations et marques protégées, titres et métalangage, support, D/R, matière absente ;
// en français, un vrai/faux peut porter volontairement sur une faute : abstention
function sqlqHors003_(p) {
  var q = String(p.question || '');
  return p.genere || p.support || !p.matiere || sqlqLangue_(p) || SQLQ_LANG3_.test(p.matiere) || /[«»“”"`\[\]*]/.test(q) || SQLQ_META3_.test(q)
    || (p.type === 'V' && /^fran[cç]ais$/i.test(p.matiere));
}
var SQLQ_MOT3_ = '([\\p{L}]+)(?= |[?.!,;:]|$)';
var SQLQ_RE3_ = {
  copule: new RegExp('^(quel|quelle|quels|quelles) (est|sont) (le|la|les|un|une|des|ce|cette|ces) ' + SQLQ_MOT3_, 'u'),
  combien: /^combien de ([\p{L}]+)(?= (?:a|ont|possède|possèdent|compte|comptent|contient|contiennent|y a-t-il|faut-il|peut-on|doit-on)(?![\p{L}])|\s*\?$)/u,
  sujet: new RegExp('^(?:pourquoi |comment )?(les|des|ces) ([\\p{L}]+) (est|a|fait)(?= |[?.!,;:]|$)', 'u'),
  participe: new RegExp('^(?:pourquoi |comment )?(le|la|les|ce|cette|ces) ([\\p{L}]+) (est|sont) ' + SQLQ_MOT3_, 'u'),
  quel: new RegExp('^(quel|quelle|quels|quelles) ' + SQLQ_MOT3_, 'u'),
  rep: new RegExp('^(le|la|les|un|une|des) ' + SQLQ_MOT3_, 'u')
};
// une seule analyse par question (gardée sur l'objet éphémère de l'adaptateur)
function sqlqAccords_(p) {
  if (p._agr) return p._agr;
  var out = p._agr = Object.create(null);
  if (sqlqHors003_(p)) return out;
  var q = sqlqN3_(p.question), a = sqlqN3_(p.answer), m, n, d, f;
  if (p.type === 'Q' && (m = q.match(SQLQ_RE3_.copule)) && (n = SQLQ_LEX3_[m[4]])) {
    f = SQLQ_QUEL3_[m[1]]; d = SQLQ_DET3_[m[3]];
    if (n.g && (f[0] !== n.g || (d[0] && d[0] !== n.g))) out['agr-001'] = true;
    if (f[1] !== n.n || d[1] !== n.n || (m[2] === 'est' ? 's' : 'p') !== n.n) out['agr-002'] = true;
  }
  if ((m = q.match(SQLQ_RE3_.combien)) && SQLQ_COMPT3_[m[1]]) out['agr-003'] = true;
  if ((m = q.match(SQLQ_RE3_.sujet)) && (n = SQLQ_LEX3_[m[2]]) && n.n === 'p') out[{ est: 'agr-004', a: 'agr-005', fait: 'agr-006' }[m[3]]] = true;
  if ((m = q.match(SQLQ_RE3_.participe)) && (n = SQLQ_LEX3_[m[2]]) && n.g) {
    d = SQLQ_DET3_[m[1]];
    if (d[1] === n.n && (!d[0] || d[0] === n.g) && (m[3] === 'est' ? 's' : 'p') === n.n) {
      var w = m[4];
      SQLQ_PART3_.some(function (b) {
        if ([b, b + 'e', b + 's', b + 'es'].indexOf(w) < 0) return false;
        if (w !== b + (n.g === 'f' ? 'e' : '') + (n.n === 'p' ? 's' : '')) out['agr-007'] = true;
        return true;
      });
    }
  }
  var r = a.match(SQLQ_RE3_.rep);
  if ((p.type === 'Q' || p.type === 'S') && (m = q.match(SQLQ_RE3_.quel)) && r) {
    n = SQLQ_LEX3_[m[2]]; var rn = SQLQ_LEX3_[r[2]]; d = SQLQ_DET3_[r[1]]; f = SQLQ_QUEL3_[m[1]];
    if (n && n.g && rn && n.lemme === rn.lemme && n.n === rn.n && d[1] === rn.n && (!d[0] || d[0] === rn.g) && (f[0] !== n.g || f[1] !== n.n)) out['agr-008'] = true;
  }
  return out;
}
['agr-001', 'agr-002', 'agr-003', 'agr-004', 'agr-005', 'agr-006', 'agr-007', 'agr-008'].forEach(function (id) {
  SQLQ_STRUCT_[id] = function (p) { return !!sqlqAccords_(p)[id]; };
  SQLQ_EXCEPTIONS_[id] = sqlqHors003_;
});

/* SQLQ-004 v1.1 : négations et ambiguïtés de consigne (référence de A-REPRENDRE-004.md, intégrée statiquement).
   Constructions lexicales fermées seulement : aucune interprétation sémantique (« ou » inclusif, vérité des autres choix). */
var SQLQ_MAT4_ = { maths: 1, francais: 1, sciences: 1, histoire: 1, geographie: 1, musique: 1, 'culture-territoriale': 1, sst: 1, autre: 1 };
var SQLQ_META4_ = /\b(?:phrase|formulation|expression|mot|négation|grammatical|grammaticale|orthographe|traduction|titre|roman|film|citation|faute|accord|corrige|logique)\b/u;
var SQLQ_IDS4_ = ['neg-002', 'neg-003', 'amb-001', 'amb-002', 'amb-003', 'amb-004', 'amb-005', 'amb-006', 'neg-004', 'neg-005', 'neg-006', 'neg-007', 'amb-007', 'amb-008', 'amb-009', 'agr-009'];
var SQLQ_MASC4_ = ['animal', 'triangle', 'cube', 'sommet', 'angle', 'fleuve', 'segment', 'verbe', 'organe', 'rectangle'];
var SQLQ_FEM4_ = ['planète', 'cellule', 'figure', 'arête', 'fraction', 'capitale', 'phrase', 'réponse', 'racine', 'étoile'];
function sqlqN4_(s) { return String(s == null ? '' : s).normalize('NFC').toLowerCase().replace(/[’‘ʼ]/g, "'").replace(/\s+/g, ' ').trim(); }
// exclusions sur la question d'origine : matières hors liste (langues comprises), citations, métalangage, support, D/R,
// et tout V/F de français (faute ou négation volontaire possible)
function sqlqHors004_(p) {
  var q = sqlqN4_(p.question), m = sqlqN4_(p.matiere);
  return p.genere || p.support || p.contexte === 'inconnu' || !SQLQ_MAT4_[m] || sqlqLangue_(p) || /[«»“”"`\[\]*]/.test(q) || SQLQ_META4_.test(q) || (p.type === 'V' && m === 'francais');
}
// une seule analyse par question (objet éphémère de l'adaptateur)
function sqlqNegAmb_(p) {
  if (p._neg) return p._neg;
  var o = p._neg = Object.create(null);
  if (sqlqHors004_(p)) return o;
  var q = sqlqN4_(p.question), a = sqlqN4_(p.answer), t = p.type, QSN = t === 'Q' || t === 'S' || t === 'N', QV = t === 'Q' || t === 'V';
  var polaire = /^(?:oui|non|vrai|faux)[.!]?$/u.test(a);
  o['neg-002'] = (t === 'Q' || t === 'S') && polaire && q.slice(-1) === '?'
    && /^(?:n'est-ce pas que\b|(?:ne|n')\s*(?:est|sont|a|ont|peut|doit|faut|va|fait|existe|[a-zéèêàç]+)-t-(?:il|elle)\s+pas\b|(?:ne|n')\s*(?:est|sont|a|ont|peut|doit|faut|va|fait|existe|[a-zéèêàç]+)-(?:il|elle|ils|elles|on)\s+pas\b)/u.test(q);
  o['neg-003'] = t !== 'V' && /\b(?:n'est|ne sont)\s+pas\s+(?:non\s+(?:nul|nulle|nuls|nulles|vide|vides|positif|positive|positifs|positives|négatif|négative|négatifs|négatives)|sans\s+[^?.!]{1,60})\s*\?/u.test(q);
  o['amb-001'] = QSN && /\b(?:réponds|répondez)\s+(?:uniquement|seulement)\s+par\s+(?:oui ou non|vrai ou faux)\s*[.!;:]\s*(?:justifie|justifiez|explique|expliquez|développe|développez)\b/u.test(q);
  var nb = /(?:^|\s)(?:donne|donnez|écris|écrivez|indique|indiquez)\s+(?:exactement|uniquement)\s+(?:un seul|une seule)\s+(nombre|mot|réponse|exemple)\s*[.!;:]\s*(?:donne|donnez|écris|écrivez|indique|indiquez)\s+(?:exactement|obligatoirement)\s+(?:deux|trois|quatre)\s+(nombres|mots|réponses|exemples)\b/u.exec(q);
  o['amb-002'] = QSN && !!nb && nb[1] + 's' === nb[2];
  o['amb-003'] = QSN && /\b(?:sans arrondir|sans aucun arrondi)\s*[.!;:]\s*(?:arrondis|arrondissez)\s+(?:le résultat|la réponse|à)(?=\s|$)/u.test(q);
  o['amb-004'] = QSN && /\b(?:sans unité|sans aucune unité)\s*[.!;:]\s*(?:indique|indiquez|écris|écrivez|ajoute|ajoutez)\s+(?:obligatoirement\s+)?(?:l'unité|une unité)(?=[\s.!?;:]|$)/u.test(q);
  o['amb-005'] = QSN && /\b(?:réponds|répondez)\s+(?:uniquement|seulement)\s+(?:en chiffres|avec des chiffres)\s*[.!;:]\s*(?:écris|écrivez|donne|donnez)\s+(?:la réponse|le résultat|ce nombre)\s+(?:uniquement|seulement)\s+en lettres\b/u.test(q);
  o['amb-006'] = QSN && /^(?:quel jour (?:de la semaine )?serons-nous|quelle sera la date)\s+(?:demain|après-demain)\s*\?$/u.test(q);
  o['neg-004'] = QV && !o['neg-003'] && /\b(?:n'est pas faux que|n'est pas fausse|n'est pas non (?:nul|nulle|vide|positif|positive|négatif|négative))\b/u.test(q);
  o['neg-005'] = t === 'Q' && /^(?:quel|quelle|lequel|laquelle|quels|quelles)\b[^?.!]{0,80}\b(?:n'est pas|ne sont pas)\b[^?.!]{0,80}\b(?:sauf|exceptée?)(?=\s|[?.!]|$)/u.test(q);
  o['neg-006'] = t === 'V' && /^il est (?:faux|vrai) de dire que\b[^.!?]{1,100}\b(?:ne |n')[^.!?]{1,40}\bpas\b/u.test(q);
  o['neg-007'] = QV && /\bni\s+[\p{L} ]{1,40}\s+ni\s*[.!?]$/u.test(q);
  o['amb-007'] = /^(?:il|elle|ils|elles|ce dernier|cette dernière)\s+(?:mesure|mesurent|habite|habitent|possède|possèdent|contient|contiennent|représente|représentent|est né|est née|sont nés|sont nées)\b/u.test(q)
    && !/\b(?:si|lorsque|quand|dans ce cas|car|parce que)\b/u.test(q);
  o['amb-008'] = t === 'Q' && /^(?:deux|trois) (?:réponses|propositions) sont (?:correctes|exactes|vraies)\s*[.!:]\s*(?:choisis|sélectionne|coche) (?:les deux|les trois|toutes les réponses correctes)\b/u.test(q);
  o['amb-009'] = t === 'V' && /^(?:la proposition|l'affirmation) [ab] ou (?:la proposition|l'affirmation) [ab] est (?:vraie|fausse)\s*[.!?]?$/u.test(q) && /\ba\b/u.test(q) && /\bb\b/u.test(q);
  // agr-009 : « quel » + nom connu non épicène, sans jamais consulter la réponse
  var m = /^(quel|quelle|quels|quelles)\s+([\p{L}]+)(?=\s|[?!.,:]|$)/u.exec(q);
  if (m && (t === 'Q' || t === 'S')) {
    var n = m[2], attendu = SQLQ_MASC4_.indexOf(n) >= 0 ? 'quel' : SQLQ_FEM4_.indexOf(n) >= 0 ? 'quelle'
      : SQLQ_MASC4_.some(function (x) { return (x === 'animal' ? 'animaux' : x + 's') === n; }) ? 'quels'
      : SQLQ_FEM4_.some(function (x) { return x + 's' === n; }) ? 'quelles' : null;
    o['agr-009'] = !!attendu && m[1] !== attendu;
  }
  return o;
}
SQLQ_IDS4_.forEach(function (id) {
  SQLQ_STRUCT_[id] = function (p) { return !!sqlqNegAmb_(p)[id]; };
  SQLQ_EXCEPTIONS_[id] = sqlqHors004_;
});

/* SQLQ-005 : dictionnaire sémantique fermé (A-REPRENDRE-005.md). Compare seulement la NATURE demandée à la bonne réponse
   désignée ; jamais la justesse du fait. Terme inconnu ou ambigu (plusieurs catégories) : aucune classe, aucun constat. */
var SQLQ_LEX5_ = {"ville": ["paris", "lyon", "nice", "rome", "madrid", "berlin", "lisbonne", "bruxelles", "marseille", "toulouse"], "pays": ["france", "italie", "espagne", "allemagne", "portugal", "belgique", "japon", "canada", "bresil", "maroc"], "animal": ["dauphin", "elephant", "girafe", "kangourou", "crocodile", "manchot", "hippopotame", "rhinoceros", "chimpanze", "ornithorynque"], "vegetal": ["chene", "hetre", "sapin", "bouleau", "tournesol", "coquelicot", "fougere", "pissenlit", "ble", "mais"], "organe": ["coeur", "foie", "rein", "poumon", "estomac", "intestin", "cerveau", "pancreas", "rate", "vesicule biliaire"], "organite": ["mitochondrie", "chloroplaste", "ribosome", "appareil de golgi", "reticulum endoplasmique"], "longueur": ["metre", "centimetre", "millimetre", "kilometre", "decimetre", "m", "cm", "mm", "km", "dm"], "masse": ["gramme", "kilogramme", "milligramme", "tonne", "g", "kg", "mg", "t"], "duree": ["seconde", "minute", "heure", "jour", "semaine", "s", "min", "h"], "contenance": ["litre", "centilitre", "millilitre", "decilitre", "l", "cl", "ml", "dl"], "aire": ["metre carre", "centimetre carre", "kilometre carre", "m²", "cm²", "km²", "ha", "hectare"], "volume": ["metre cube", "centimetre cube", "decimetre cube", "m³", "cm³", "dm³"], "solide": ["cube", "pave droit", "sphere", "cylindre", "cone", "pyramide"], "figure": ["triangle", "rectangle", "carre", "losange", "pentagone", "hexagone", "octogone", "parallelogramme"]};
var SQLQ_SPEC5_ = [{"id": "sem-001", "matiere": "geographie", "pattern": "^(?:quelle ville|quel est le nom de la ville)\\b", "expected": "ville", "wrong": ["pays"]}, {"id": "sem-002", "matiere": "geographie", "pattern": "^(?:quel pays|quel est le nom du pays)\\b", "expected": "pays", "wrong": ["ville"]}, {"id": "sem-003", "matiere": "sciences", "pattern": "^quel animal\\b", "expected": "animal", "wrong": ["vegetal"]}, {"id": "sem-004", "matiere": "sciences", "pattern": "^(?:quel vegetal|quelle plante|quel arbre)\\b", "expected": "vegetal", "wrong": ["animal"]}, {"id": "sem-005", "matiere": "sciences", "pattern": "^quel organe (?:du corps humain|humain)\\b", "expected": "organe", "wrong": ["organite"]}, {"id": "sem-006", "matiere": "sciences", "pattern": "^quel organite\\b", "expected": "organite", "wrong": ["organe"]}, {"id": "sem-007", "matiere": "maths", "pattern": "^quelle unite (?:de longueur|pour mesurer une longueur)\\b", "expected": "longueur", "wrong": ["masse", "duree", "contenance", "aire", "volume"]}, {"id": "sem-008", "matiere": "maths", "pattern": "^quelle unite (?:de masse|pour mesurer une masse)\\b", "expected": "masse", "wrong": ["longueur", "duree", "contenance", "aire", "volume"]}, {"id": "sem-009", "matiere": "maths", "pattern": "^quelle unite (?:de duree|pour mesurer une duree)\\b", "expected": "duree", "wrong": ["longueur", "masse", "contenance", "aire", "volume"]}, {"id": "sem-010", "matiere": "maths", "pattern": "^quelle unite (?:de contenance|pour mesurer une contenance)\\b", "expected": "contenance", "wrong": ["longueur", "masse", "duree", "aire"]}, {"id": "sem-011", "matiere": "maths", "pattern": "^quelle unite (?:d[' ]aire|pour mesurer une aire)\\b", "expected": "aire", "wrong": ["longueur", "masse", "duree", "contenance", "volume"]}, {"id": "sem-012", "matiere": "maths", "pattern": "^quelle unite (?:de volume|pour mesurer un volume)\\b", "expected": "volume", "wrong": ["longueur", "masse", "duree", "aire"]}];
function sqlqN5_(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[’‘ʼ]/g, "'").trim().replace(/\s+/g, ' '); }
var SQLQ_IDX5_ = Object.create(null);
Object.keys(SQLQ_LEX5_).forEach(function (cat) {
  SQLQ_LEX5_[cat].forEach(function (t) { var k = sqlqN5_(t); (SQLQ_IDX5_[k] = SQLQ_IDX5_[k] || []).indexOf(cat) < 0 && SQLQ_IDX5_[k].push(cat); });
});
SQLQ_SPEC5_.forEach(function (r) { r.re = new RegExp(r.pattern, 'u'); });   // motifs compilés une fois, au chargement
var SQLQ_META5_ = /\b(?:citation|citee?|surnom|metaphore|traduction|titre|roman|film|mot|expression|signifie|designe|code|symbole|homonyme|parmi|sauf|except[eé]|contraire|ou|ne|pas|ni|volumique|surfacique|composee?|derivee?)\b/;
function sqlqHors005_(p) {
  var q = String(p.question || '');
  return (p.type !== 'Q' && p.type !== 'S') || p.support || p.genere || p.contexte === 'inconnu' || sqlqLangue_(p) || /[«»“”"`\[\]*]/.test(q) || SQLQ_META5_.test(sqlqN5_(q));
}
// classe de la bonne réponse : symbole en capitales (T, M, Pa…) jamais confondu avec une unité en minuscules, sauf L, mL, cL, dL
function sqlqClasse5_(a) {
  var brut = String(a == null ? '' : a).trim();
  if (/[«»“”"`]/.test(brut)) return null;
  if (/^[A-Za-z]+[²³]?$/.test(brut) && /[A-Z]/.test(brut) && !/^(?:L|mL|cL|dL)$/.test(brut) && brut.length <= 3) return null;
  var n = sqlqN5_(brut).replace(/^(?:le |la |les |un |une |des |l')/, '').replace(/[.!?]$/, '').trim(), c = SQLQ_IDX5_[n];
  return c && c.length === 1 ? c[0] : null;
}
// une seule classification par question (objet éphémère de l'adaptateur)
function sqlqSem_(p) {
  if (p._sem) return p._sem;
  var o = p._sem = Object.create(null);
  if (sqlqHors005_(p)) return o;
  var cl = sqlqClasse5_(p.answer); if (!cl) return o;
  var q = sqlqN5_(p.question), m = sqlqN5_(p.matiere);
  SQLQ_SPEC5_.forEach(function (r) { if (r.matiere === m && r.wrong.indexOf(cl) >= 0 && r.re.test(q)) o[r.id] = true; });
  return o;
}
SQLQ_SPEC5_.forEach(function (r) {
  SQLQ_STRUCT_[r.id] = function (p) { return !!sqlqSem_(p)[r.id]; };
  SQLQ_EXCEPTIONS_[r.id] = sqlqHors005_;
});

/* SQLQ-006 v1.1 : qualité des distracteurs des QCM (A-REPRENDRE-006.md, remplace la v1.0). Réutilise le dictionnaire et
   sqlqClasse5_ du lot 005 et sqlqRationnel_ ; juge les choix, jamais la vérité de la bonne réponse. Une analyse par question (p._dis). */
var SQLQ_META6_ = /\b(?:citation|citee?|surnom|metaphore|traduction|titre|roman|film|mot|expression|signifie|designe|code|symbole|homonyme|sauf|except[eé]|contraire|ou|ne|pas|ni|volumique|surfacique|composee?|derivee?)\b/;
function sqlqHors006_(p) {
  var q = String(p.question || '');
  return p.type !== 'Q' || p.support || p.genere || p.contexte === 'inconnu' || !p.matiere || sqlqLangue_(p) || /[«»“”"`\[\]*]/.test(q) || SQLQ_META6_.test(sqlqN5_(q));
}
var SQLQ_CAT6_ = [['dis-001', 'geographie', /^(?:quelle ville|quel est le nom de la ville)\b/, 'ville', 'pays'], ['dis-002', 'geographie', /^(?:quel pays|quel est le nom du pays)\b/, 'pays', 'ville'],
  ['dis-003', 'sciences', /^quel animal\b/, 'animal', 'vegetal'], ['dis-004', 'sciences', /^(?:quel vegetal|quelle plante|quel arbre)\b/, 'vegetal', 'animal']];
var SQLQ_UNITES6_ = ['longueur', 'masse', 'duree', 'contenance', 'aire', 'volume'];
function sqlqDim6_(c) { return c === 'contenance' ? 'volume' : c; }   // litre et unités cubiques : même dimension
var SQLQ_UNITE6_ = /^quelle unite (?:de |d'|pour mesurer (?:une |un ))(longueur|masse|duree|contenance|aire|volume)\b/;
var SQLQ_FORME6_ = /\b(?:irreductible|decimale?|fraction|ecriture|arrondi|pourcentage|exacte?|puissance|notation|chiffres|lettres|forme)\b/;
// facteurs exacts vers mm, mg, s, cm², cm³ ; casse respectée (T ≠ t, G ≠ g, CM ≠ cm ; L/l, mL/ml admis)
var SQLQ_U6_ = { m: ['longueur', 1000], cm: ['longueur', 10], mm: ['longueur', 1], dm: ['longueur', 100], km: ['longueur', 1000000], kg: ['masse', 1000000], g: ['masse', 1000], mg: ['masse', 1], t: ['masse', 1000000000],
  s: ['duree', 1], min: ['duree', 60], h: ['duree', 3600], L: ['volume', 1000], l: ['volume', 1000], mL: ['volume', 1], ml: ['volume', 1], cL: ['volume', 10], cl: ['volume', 10], dL: ['volume', 100], dl: ['volume', 100],
  'cm³': ['volume', 1], 'dm³': ['volume', 1000], 'm³': ['volume', 1000000], 'cm²': ['aire', 1], 'dm²': ['aire', 100], 'm²': ['aire', 10000], 'km²': ['aire', 10000000000], ha: ['aire', 100000000] };
function sqlqMesure6_(s) {
  var m = String(s == null ? '' : s).trim().match(/^([+−-]?\d{1,18}(?:[.,]\d{1,12})?)\s*([A-Za-z]+[²³]?)$/);
  if (!m || !Object.prototype.hasOwnProperty.call(SQLQ_U6_, m[2])) return null;
  var r = sqlqRationnel_(m[1]), u = SQLQ_U6_[m[2]]; if (!r) return null;
  return { r: [r[0] * BigInt(u[1]), r[1]], dim: u[0], symbol: m[2] };
}
function sqlqEgal6_(a, b) { return !!(a && b && a[0] * b[1] === b[0] * a[1]); }
var SQLQ_QTE6_ = /^(?:[+−-]?\d+(?:[,.]\d+)?(?:\s*(?:\/\s*\d+|%|m|cm|km|kg|g|l|ml|s|min|h|€))?|zero|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|vingt|cent|mille)$/;
var SQLQ_LIEU6_ = /^(?:a (?:paris|lyon|nice|rome|madrid|berlin|londres|marseille)|en (?:france|italie|espagne|allemagne|europe)|au (?:japon|canada|bresil)|dans (?:un terrier|une grotte|une foret|la mer))$/;
var SQLQ_TEMPS6_ = /^(?:en (?:janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre|[12]\d{3})|a (?:midi|minuit|\d{1,2} h))$/;
var SQLQ_GENRE6_ = { triangle: 'm', cube: 'm', rectangle: 'm', cylindre: 'm', cone: 'm', organe: 'm', foie: 'm', rein: 'm', poumon: 'm', cerveau: 'm', coeur: 'm', animal: 'm', mammifere: 'm', oiseau: 'm', poisson: 'm', insecte: 'm',
  plante: 'f', cellule: 'f', racine: 'f', feuille: 'f', fleur: 'f', sphere: 'f', pyramide: 'f', figure: 'f', etoile: 'f', planete: 'f', mitochondrie: 'f', bacterie: 'f', graine: 'f', fraction: 'f' };
var SQLQ_SYN6_ = [['hematie', 'globule rouge'], ['hematies', 'globules rouges'], ['leucocyte', 'globule blanc'], ['leucocytes', 'globules blancs'], ['thrombocyte', 'plaquette sanguine']];
var SQLQ_STOP6_ = Object.create(null);
'quelle quelles quels lequel laquelle lesquels lesquelles combien comment pourquoi dans parmi mesure mesurer nombre reponse correcte affirmation suivant suivante suivants suivantes trouve donne indique permet contient possede exemple choix resultat valeur represente utilise utilisee utiliser calcule calcul'.split(' ').forEach(function (w) { SQLQ_STOP6_[w] = 1; });
function sqlqAlias6_(s) { return sqlqN5_(s).replace(/^(?:le |la |les |un |une |des |l')/, ''); }
function sqlqMots6_(s) { var o = Object.create(null); String(s).split(/[^\p{L}]+/u).forEach(function (w) { if (w && w === w.toLowerCase()) { var k = sqlqN5_(w); if (k.length >= 5 && !SQLQ_STOP6_[k]) o[k] = 1; } }); return o; }
function sqlqDis_(p) {
  if (p._dis) return p._dis;
  var o = p._dis = Object.create(null), c = p.choices;
  if (sqlqHors006_(p) || !Array.isArray(c) || c.length < 2 || c.length > 20 || c.indexOf(p.answer) < 0 || c.some(function (x) { return typeof x !== 'string' || x.length > 2000; })) return o;
  var q = sqlqN5_(p.question), m = sqlqN5_(p.matiere), ans = String(p.answer), a = sqlqClasse5_(ans), d = c.filter(function (x) { return x !== ans; }), cats = d.map(sqlqClasse5_);
  var a_ = function (k) { return cats.indexOf(k) >= 0; }, U = SQLQ_UNITES6_;
  SQLQ_CAT6_.forEach(function (t) { if (m === t[1] && t[2].test(q) && a === t[3] && a_(t[4])) o[t[0]] = true; });
  var u = q.match(SQLQ_UNITE6_), uniteOk = m === 'maths' && u && U.indexOf(a) >= 0 && sqlqDim6_(a) === sqlqDim6_(u[1]);
  if (uniteOk && cats.some(function (k) { return U.indexOf(k) >= 0 && sqlqDim6_(k) !== sqlqDim6_(a); })) o['dis-005'] = true;
  var value = p.form === 'value' && !SQLQ_FORME6_.test(q), quant = /^(?:combien (?:vaut|font|fait)|quel nombre|quelle valeur)\b/.test(q), exactQ = /^(?:combien (?:vaut|font|fait)|quel nombre)\b/.test(q);
  var r = sqlqRationnel_(ans), ds = d.map(sqlqRationnel_), mes = c.map(sqlqMesure6_);
  // dis-006 : seulement le cas mixte (numeric false) que coh-002 ne voit pas
  if (m === 'maths' && value && p.numeric === false && exactQ && r && ds.some(function (x) { return !x; }) && ds.some(function (x) { return sqlqEgal6_(r, x); })) o['dis-006'] = true;
  if (c.some(function (x) { return /^(?:réponse correcte|bonne réponse)\s*:/iu.test(x) || /\s[([](?:bonne réponse|réponse correcte)[)\]]$/iu.test(x); })) o['dis-007'] = true;
  if (d.some(function (x) { return /^(?:distracteur\s+[1-9]\d?|option à compléter|mauvaise réponse à inventer)$/iu.test(x.trim()); })) o['dis-008'] = true;
  if (m === 'maths' && quant && (r || (/^[a-zéèûî]+$/i.test(ans.trim()) && SQLQ_QTE6_.test(sqlqN5_(ans))) || sqlqMesure6_(ans))
    && (cats.some(function (k) { return ['ville', 'pays', 'animal', 'vegetal', 'organe', 'organite'].indexOf(k) >= 0; })
      || (/^quel nombre\b/.test(q) && d.some(function (x) { var n = sqlqN5_(x); return SQLQ_LIEU6_.test(n) || SQLQ_TEMPS6_.test(n); })))) o['dis-009'] = true;
  if (uniteOk && (a_('ville') || a_('pays'))) o['dis-010'] = true;
  if (d.some(function (x) { return !x.trim(); })) o['dis-011'] = true;
  if (d.some(function (x) { return /^je ne sais pas[.!]?$/i.test(x.trim()); })) o['dis-012'] = true;
  if (['sciences', 'geographie', 'histoire'].indexOf(m) >= 0 && !/[()]/.test(p.question) && d.length >= 2) {
    var k = sqlqMots6_(p.question), over = function (x) { var t = sqlqMots6_(x); return Object.keys(t).some(function (w) { return k[w]; }); };
    if (over(ans) && d.every(function (x) { return !over(x); })) o['dis-013'] = true;
  }
  var art = q.match(/^(?:complete|complete la phrase)\s*:.*\b(un|une)\s*(?:…|\.{3})\s*[.?]?$/u);
  if (art && ['sciences', 'geographie'].indexOf(m) >= 0 && d.length >= 2) {
    var g = function (x) { return SQLQ_GENRE6_[sqlqN5_(x)]; }, gb = art[1] === 'un' ? 'm' : 'f';
    if (g(ans) === gb && d.every(function (x) { return g(x) === (gb === 'm' ? 'f' : 'm'); })) o['dis-014'] = true;
  }
  if (m === 'maths' && /\b(?:indique l'unite|avec son unite|avec l'unite)\b/.test(q) && sqlqMesure6_(ans) && d.length >= 2 && d.every(function (x) { return sqlqRationnel_(x); })) o['dis-015'] = true;
  if (!o['dis-007'] && d.length >= 1 && ans.length >= 20 && ans.length > 1.8 * Math.max.apply(null, d.map(function (x) { return x.length; }))) o['dis-016'] = true;
  if (['sciences', 'geographie', 'histoire'].indexOf(m) >= 0 && /^[\p{Lu} ]+$/u.test(ans) && ans.trim().split(/\s+/).length >= 2 && ans.replace(/\s/g, '').length >= 8 && d.length >= 2
    && d.every(function (x) { return /^[\p{Ll} ]+$/u.test(x) && x.trim().split(/\s+/).length >= 2; })) o['dis-017'] = true;
  if (m === 'maths' && value && /^(?:quelle (?:est la |est le |est l')?(?:longueur|masse|duree|contenance|aire|volume|distance)|quel volume|combien (?:mesure|pese))\b/.test(q)
    && !/\b(?:en (?:mm|cm|dm|m|km|g|kg|mg|t|s|min|h|l|ml|cl|dl|metres?|centimetres?|kilogrammes?|litres?|secondes?|minutes?|heures?)|convertis)\b/i.test(q)) {
    for (var i = 0; i < mes.length && !o['dis-018']; i++) for (var j = i + 1; j < mes.length; j++) { var x = mes[i], y = mes[j]; if (x && y && x.dim === y.dim && x.symbol !== y.symbol && sqlqEgal6_(x.r, y.r)) { o['dis-018'] = true; break; } }
  }
  if (m === 'sciences' && /\b(?:sang|sanguine?|cellule sanguine)\b/.test(q)) { var al = c.map(sqlqAlias6_); if (SQLQ_SYN6_.some(function (pr) { return pr.every(function (x) { return al.indexOf(x) >= 0; }); })) o['dis-019'] = true; }
  if (m === 'maths' && value && exactQ && p.numeric === false && r && !o['dis-006'] && ds.some(function (x) { return !x; })) {
    for (var i2 = 0; i2 < ds.length && !o['dis-020']; i2++) for (var j2 = i2 + 1; j2 < ds.length; j2++) if (sqlqEgal6_(ds[i2], ds[j2]) && !sqlqEgal6_(r, ds[i2])) { o['dis-020'] = true; break; }
  }
  if (m === 'sciences' && /^quel organe (?:du corps humain|humain)\b/.test(q) && a === 'organe' && a_('organite')) o['dis-021'] = true;
  if (m === 'sciences' && /^quel organite\b/.test(q) && a === 'organite' && a_('organe')) o['dis-022'] = true;
  return o;
}
var SQLQ_IDS6_ = [];
for (var n6 = 1; n6 <= 22; n6++) SQLQ_IDS6_.push('dis-' + ('00' + n6).slice(-3));
SQLQ_IDS6_.forEach(function (id) {
  SQLQ_STRUCT_[id] = function (p) { return !!sqlqDis_(p)[id]; };
  SQLQ_EXCEPTIONS_[id] = sqlqHors006_;
});
SQLQ_DEJA_['dis-011'] = 'normaliserQuestion_'; SQLQ_DEJA_['dis-013'] = 'suspects'; SQLQ_DEJA_['dis-016'] = 'suspects';

/* ===== Lot SQLQ-007 v1.0 : cohérence des explications (exp-001 à exp-010), observation seulement.
   Référence de ChatGPT (CC BY-NC 4.0, SoccaQuiz (leian)), intégrée telle quelle sauf mention. ===== */
var SQLQ_IDS7_ = ['exp-001','exp-002','exp-003','exp-004','exp-005','exp-006','exp-007','exp-008','exp-009','exp-010'];
function sqlqHors007_(p) {
  var q = String(p.question || ''), e = String(p.explanation || '');
  return ['Q','V','S','N'].indexOf(p.type) < 0 || !p.matiere || p.genere || p.support || p.contexte === 'inconnu' || sqlqLangue_(p) ||
    (p.type === 'V' && p.matiere === 'francais') || q.length > 2000 || e.length > 2000 ||
    /[«»“”"`\[\]*]/.test(q + e) || /\b(?:citation|titre|roman|film|traduction|traduis|orthographe|homonyme|faute|grammatical|corrige|mot ecrit)\b/.test(sqlqN5_(q));
}
function sqlqPhrase7_(s) { return String(s == null ? '' : s).normalize('NFC').trim().replace(/[’‘ʼ]/g,"'").replace(/\s+/g,' '); }
function sqlqFin7_(s) { return sqlqPhrase7_(s).replace(/[.!?]$/, '').trim(); }
// Aucune approximation, aucune égalité de mots inconnus déduite par similarité.
var SQLQ_LABEL7_ = /^(?:la bonne réponse|la réponse correcte|la réponse|le résultat|la valeur)\s+(?:est|vaut)\s+(.+)$/iu;
var SQLQ_LEXASS7_ = [
 ['geographie', /^quelle (?:est la capitale|ville est la capitale)\b/, /^(?:la capitale|la ville) est (.+)$/i, 'ville'],
 ['geographie', /^quel pays\b/, /^le pays est (.+)$/i, 'pays'],
 ['sciences', /^quel animal\b/, /^l'animal est (.+)$/i, 'animal'],
 ['sciences', /^(?:quel vegetal|quelle plante|quel arbre)\b/, /^(?:le végétal|la plante|l'arbre) est (.+)$/iu, 'vegetal'],
 ['sciences', /^quel organe (?:du corps humain|humain)\b/, /^l'organe est (.+)$/i, 'organe'],
 ['sciences', /^quel organite\b/, /^l'organite est (.+)$/i, 'organite']
];
var SQLQ_CREUX7_ = /^(?:voir (?:la lecon|le cours|le corrig[eé])|verifie les propositions|relis la question|bonne reponse|reponse correcte|c'est comme ca|a completer|explication a venir)$/;
var SQLQ_BREF7_ = /^(?:bien sur|tout a fait|effectivement|exactement|c'est exact|c'est correct|c'est juste|c'est evident)$/;
// Diagnostic de décalage lexical, non preuve de hors-sujet. Seuls domaines manifestement distincts et patrons fermés.
var SQLQ_STOP7_ = new Set('quelle quel quelles quels comment pourquoi combien est sont dans pour avec cette celui celle quel les des une ainsi alors car donc parce comme reponse correcte resultat valeur mesure question explique permet contient possede'.split(' '));
function sqlqMots7_(s) { return sqlqN5_(s).split(/[^\p{L}]+/u).filter(function(w){return w.length >= 4 && !SQLQ_STOP7_.has(w);}); }
function sqlqExp_(p) {
 if (p._exp7) return p._exp7;
 var o = p._exp7 = Object.create(null);
 if (sqlqHors007_(p)) return o;
 var q = sqlqN5_(p.question), a = sqlqFin7_(p.answer), e = sqlqFin7_(p.explanation), en = sqlqN5_(e), m = p.matiere;
 if (!a || a.length > 2000) return o;
 var choices = p.type === 'Q' && Array.isArray(p.choices) && p.choices.length >= 2 && p.choices.length <= 20 && p.choices.indexOf(p.answer) >= 0 ? p.choices : [];
 var neg = /\b(?:sauf|except[eé]|contraire|pas|ni|ne|non)\b/.test(q) || /\bn'/.test(q);
 var multi = (q.match(/\?/g)||[]).length > 1 || /\b(?:puis|ensuite|justifie|explique)\b/.test(q);
 var approximation = /\b(?:environ|approximati(?:f|ve|on)|approchee?|arrondi|estime|estimation|precision|tolerance)\b/.test(q);
 var form = p.form === 'imposee' || SQLQ_FORME6_.test(q) || /\b(?:en (?:mm|cm|dm|m|km|g|kg|mg|t|s|min|h|l|ml|cl|dl|metres?|centimetres?|kilogrammes?|litres?|secondes?|minutes?|heures?)|convertis)\b/.test(q);
 var rawA = p.type === 'N' && p.unit ? String(p.answer).trim() + ' ' + String(p.unit).trim() : a;
 var ma = sqlqMesure6_(rawA), ra = sqlqRationnel_(a), cl = sqlqClasse5_(a);
 // N : la tolérance n'est pas exposée par l'adaptateur v1 ; aucune contradiction de valeur N.
 // Le repère de dimension ne se fonde que sur des unités effectivement présentes dans tous les choix Q.
 var d = q.match(/^(?:quelle (?:est la |est l')?(longueur|masse|duree|contenance|aire|distance)|(?:quel (?:est le )?volume))\b/);
 if (m === 'maths' && choices.length && d && !neg && !/\b(?:volumique|surfacique|composee?|derivee?|par unite|par litre|par metre|par seconde)\b/.test(q)) {
   var dim = d[1] === 'distance' ? 'longueur' : sqlqDim6_(d[1] || 'volume');
   var measures = choices.map(sqlqMesure6_);
   if (measures.every(function(x){return x && x.dim !== dim;})) o['exp-010'] = true;
 }
 if (!e || e === 'x') return o; // explication facultative / sentinelle des recettes historiques
 // Répétition exacte de la consigne, hors répétition de la réponse déjà traitée par coh-008.
 var sameAnswer = sqlqN5_(a) === en;
 if (!sameAnswer && sqlqN5_(sqlqFin7_(p.question)) === en && e.length >= 15) o['exp-005'] = true;
 if (!sameAnswer && SQLQ_CREUX7_.test(en)) o['exp-006'] = true;
 if (!sameAnswer && SQLQ_BREF7_.test(en)) o['exp-007'] = true;
 if (p.type === 'V') {
   if (/^(?:c'est |cela est |cette affirmation est |l'affirmation est )(?:vrai|vraie|faux|fausse)$/.test(en)) {
     var polarity = /(?:vrai|vraie)$/.test(en);
     if ((sqlqN5_(a) === 'vrai' && !polarity) || (sqlqN5_(a) === 'faux' && polarity)) o['exp-004'] = true;
   }
   return o;
 }
 if (neg || multi) return o; // ne pas interpréter une question négative, restrictive ou à exception
 var lab = e.match(SQLQ_LABEL7_), target = lab ? lab[1].trim() : null;
 var named = /^(?:la bonne reponse|la reponse correcte)\s+(?:est|vaut)\s+/.test(en);
 // Cas Q : désignation explicite d'un autre choix textuellement présent, pas une décision de vérité.
 // Ne pas confondre deux formulations équivalentes ; les égalités sont laissées à coh/dis.
 if (named && choices.length && target && !form && !approximation && !o['exp-010']) {
   var t = sqlqN5_(target), knownChoice = choices.some(function(x){return x !== p.answer && sqlqN5_(sqlqFin7_(x)) === t;});
   var tc = sqlqClasse5_(target), tm = sqlqMesure6_(target), tr = sqlqRationnel_(target);
   var eqSyn = m === 'sciences' && /\b(?:sang|sanguine?|cellule sanguine)\b/.test(q) && SQLQ_SYN6_.some(function(pr){return pr.indexOf(sqlqAlias6_(a)) >= 0 && pr.indexOf(sqlqAlias6_(target)) >= 0;});
   // Uniquement des valeurs exactes distinctes de même nature ou des termes connus distincts de même catégorie.
   // Les expressions algébriques et termes inconnus peuvent être synonymes : abstention.
   if (knownChoice && t !== sqlqN5_(a) && !eqSyn && ((ra && tr && !p.unit && !sqlqEgal6_(ra,tr)) ||
     (ma && tm && ma.dim === tm.dim && !sqlqEgal6_(ma.r,tm.r)) || (cl && tc === cl && ['ville','pays','animal','vegetal','organe','organite'].indexOf(cl) >= 0))) o['exp-003'] = true;
 }
 // S : l'adaptateur ne donne que la première variante ; ne pas juger les contradictions S.
 if (!o['exp-003'] && !o['exp-010'] && target && m === 'maths') {
   var re = sqlqRationnel_(target), me = sqlqMesure6_(target);
   if (p.type === 'Q' && !form && !approximation && /^(?:calcule|combien|que vaut|quel nombre|quelle valeur)\b/.test(q) && ra && re && !ma && !p.unit && !sqlqEgal6_(ra,re)) o['exp-001'] = true;
   if (ma && me && ['Q','N'].indexOf(p.type) >= 0 && ma.dim !== me.dim) o['exp-008'] = true;
   if (p.type === 'Q' && ma && me && !approximation && ma.dim === me.dim && !sqlqEgal6_(ma.r,me.r)) o['exp-008'] = true;
 }
 if (p.type === 'Q' && !o['exp-003'] && !form && !o['exp-010']) {
   SQLQ_LEXASS7_.forEach(function(t){
     if (m !== t[0] || !t[1].test(q) || cl !== t[3]) return;
     var match = e.match(t[2]), v = target || (match && match[1]);
     if (v && sqlqClasse5_(v) === cl && sqlqAlias6_(v) !== sqlqAlias6_(a)) o['exp-002'] = true;
   });
 }
 // Aucune alerte générique « pas de mots communs ». Un indice de hors-sujet info uniquement,
 // avec deux lexiques manifestement disjoints et une assertion explicite d'un autre domaine.
 if (p.type === 'Q' && m === 'sciences' && /^quel (?:organe (?:du corps humain|humain)|organite)\b/.test(q) && ['organe','organite'].indexOf(cl) >= 0 &&
   /^la capitale (?:de |du |des |d').+ est .+$/.test(en) && e.length >= 25) {
   var capital = en.match(/ est (.+)$/), common = new Set(sqlqMots7_(p.question + ' ' + a));
   if (capital && sqlqClasse5_(capital[1]) === 'ville' && sqlqMots7_(e).length >= 3 && !sqlqMots7_(e).some(function(w){return common.has(w);})) o['exp-009'] = true;
 }
 return o;
}
SQLQ_IDS7_.forEach(function(id){
 SQLQ_STRUCT_[id] = function(p){return !!sqlqExp_(p)[id];};
 SQLQ_EXCEPTIONS_[id] = sqlqHors007_;
});

/* ===== Lot SQLQ-008 v1.0 : réponses écrites S et N (var-*, num-*, exp-011, exp-012) et exp-010 v2 (sciences).
   Référence de ChatGPT (CC BY-NC 4.0, SoccaQuiz (leian)) ; ajouts de Claude marqués « Claude ». Observation seulement. ===== */
var SQLQ_IDS8_ = ['var-001','var-002','var-003','var-004','num-001','num-002','num-003','num-004','exp-011','exp-012'];
function sqlqHors008_(p) { return sqlqHors007_(p) || ['S','N'].indexOf(p.type)<0; }
function sqlqTol8_(p) { if(p.tolerance == null) return null; var t=p.tolerance; if(Array.isArray(t)) return t.length===2 && typeof t[0]==='bigint' && typeof t[1]==='bigint' && t[1]>BigInt(0)?t:null; return sqlqRationnel_(t); }
function sqlqDiff8_(a,b) { return [a[0]*b[1]-b[0]*a[1],a[1]*b[1]]; }
function sqlqAbs8_(a){return [a[0]<BigInt(0)?-a[0]:a[0],a[1]];}
function sqlqLe8_(a,b){return a[0]*b[1]<=b[0]*a[1];}
// Claude : la correction du site accepte |x - a| <= tol + 1e-9 ; même marge ici (exp-011, exp-012 N)
function sqlqMarge8_(t){var g=BigInt(1000000000);return [t[0]*g+t[1],t[1]*g];}
var SQLQ_COMPOSE8_=/\b(?:volumique|surfacique|densite|concentration|debit|vitesse|composee?|derivee?|par unite|par litre|par metre|par seconde|par heure|par kilogramme|molaire|puissance|energie|poids|pesanteur|quantite de matiere)\b/;
var SQLQ_CONVERT8_=/\b(?:convert\w*|conversion|equival\w*|liquide|eau|huile|temperature|environ|masse molaire)\b/;
var SQLQ_DIM8_=/^(?:quelle (?:est la |est l')?(longueur|masse|duree|contenance|aire|distance|surface|hauteur)|quel (?:est le )?volume)\b/;
function sqlqDimQuestion8_(q){var d=q.match(SQLQ_DIM8_);return d?sqlqDim6_(['distance','hauteur'].indexOf(d[1])>=0?'longueur':d[1]==='surface'?'aire':d[1]||'volume'):null;}
function sqlqScience8_(p){return ['sciences','physique-chimie','physique chimie'].indexOf(sqlqN5_(p.matiere))>=0 || (p.matiere==='autre' && ['physique-chimie','physique chimie'].indexOf(sqlqN5_(p.declaree))>=0);}
function sqlqNeg8_(q){return /\b(?:ne|pas|ni|non|sauf|excepte|contraire)\b|\bn'/.test(q);}
function sqlqDimSafe8_(q){return !sqlqNeg8_(q)&&!SQLQ_COMPOSE8_.test(q)&&!SQLQ_CONVERT8_.test(q)&&!/[\/]/.test(q)&&! /\b(?:puis|ensuite|justifie|explique)\b/.test(q);}
function sqlqExp010v2_(p){
 if(sqlqHors007_(p)||p.type!=='Q') return false;
 if(p.matiere==='maths') return !!sqlqExp_(p)['exp-010'];
 if(!sqlqScience8_(p))return false;
 var q=sqlqN5_(p.question), dim=sqlqDimQuestion8_(q), c=p.choices;
 if(!dim||!sqlqDimSafe8_(q)|| /\b(?:masse.*volume|volume.*masse|masse.*contenance|contenance.*masse)\b/.test(q)|| /\d/.test(q)||!Array.isArray(c)||c.length<2||c.length>20||c.indexOf(p.answer)<0)return false;
 return c.every(function(x){var v=sqlqMesure6_(x);return v&&v.dim!==dim;});
}
function sqlqEcrit8_(p){
 if(p._ecrit8)return p._ecrit8;
 var o=p._ecrit8=Object.create(null);if(sqlqHors008_(p))return o;
 var q=sqlqN5_(p.question), m=p.matiere, e=sqlqFin7_(p.explanation), lab=e.match(SQLQ_LABEL7_), target=lab?lab[1].trim():null;
 var exact=/^(?:calcule|combien (?:vaut|font|fait|de (?:cotes|sommets|aretes|pattes|roues|angles))|que vaut|quel nombre vaut|quelle valeur vaut)\b/.test(q), form=p.form==='imposee'||SQLQ_FORME6_.test(q), approx=/\b(?:environ|approximati\w*|approchee?|arrondi|estime|estimation|precision|tolerance)\b/.test(q);
 var safe=!sqlqNeg8_(q)&&!form&&!approx&&!/\b(?:puis|ensuite|justifie|explique)\b/.test(q)&&(q.match(/\?/g)||[]).length<=1;
 var dim=sqlqDimQuestion8_(q), re=target?sqlqRationnel_(target):null, me=target?sqlqMesure6_(target):null;
 if(p.type==='S'){
  var v=p.variants;if(!Array.isArray(v)||v.length<1||v.length>20||v[0]!==p.answer||v.some(function(x){return typeof x!=='string'||x.length>200;}))return o;
  var r=v.map(sqlqRationnel_), c=v.map(sqlqClasse5_), mes=v.map(sqlqMesure6_);
  if(m==='maths'&&safe&&exact&&v.length>1&&r.every(Boolean)&&r.some(function(x){return !sqlqEgal6_(r[0],x);}))o['var-001']=true;
  // même catégorie (Paris/Lyon) n'est PAS une contradiction déduite du lexique.
  var spec=SQLQ_LEXASS7_.filter(function(t){return m===t[0]&&t[1].test(q);});
  if(m==='geographie'&&/^quelle est la capitale\b/.test(q))spec=[['geographie',null,null,'ville']];
  if(safe&&v.length>1&&spec.length===1&&c.every(Boolean)&&c.indexOf(spec[0][3])>=0&&c.some(function(x){return x!==spec[0][3]&&['ville','pays','animal','vegetal','organe','organite'].indexOf(x)>=0;}))o['var-002']=true;
  var qq=sqlqN5_(sqlqFin7_(p.question));
  if(qq.length>=20&&!/\b(?:recopie|repete|reproduis|transcris)\b/.test(q)&&v.some(function(x){return sqlqN5_(x).indexOf(qq)>=0;}))o['var-003']=true;
  if(v.some(function(x){return !x.trim()||/^(?:a completer|reponse a inventer|je ne sais pas)$/.test(sqlqN5_(sqlqFin7_(x)));}))o['var-004']=true;
  if(m==='maths'&&safe&&exact&&re&&r.every(Boolean)&&!r.some(function(x){return sqlqEgal6_(x,re);}))o['exp-011']=true;
  if(m==='maths'&&safe&&dim&&sqlqDimSafe8_(q)&&me&&mes.every(Boolean)&&mes.every(function(x){return x.dim===me.dim&&x.dim===dim;})&&!mes.some(function(x){return sqlqEgal6_(x.r,me.r);}))o['exp-012']=true;
 }else{
  var a=sqlqRationnel_(p.answer), t=sqlqTol8_(p), zero=BigInt(0);if(!a)return o;
  if(t&&t[0]<zero)o['num-001']=true;
  if(t&&t[0]>zero&&sqlqLe8_(sqlqAbs8_(a),t))o['num-002']=true;
  if(t&&t[0]>zero&&safe&&a[0]%a[1]===zero&&a[0]>=zero&&/^combien de (?:cotes|sommets|aretes|pattes|roues|angles)\b/.test(q))o['num-003']=true;
  var unit=p.unit&&Object.prototype.hasOwnProperty.call(SQLQ_U6_,p.unit)?SQLQ_U6_[p.unit]:null;
  if((m==='maths'||sqlqScience8_(p))&&dim&&unit&&sqlqDimSafe8_(q)&&unit[0]!==dim)o['num-004']=true;
  if(m==='maths'&&safe&&t&&t[0]>=zero){
   if(exact&&!p.unit&&re&&!sqlqLe8_(sqlqAbs8_(sqlqDiff8_(a,re)),sqlqMarge8_(t)))o['exp-011']=true;
   if(dim&&sqlqDimSafe8_(q)&&unit&&me&&unit[0]===me.dim&&unit[0]===dim){var f=BigInt(unit[1]), ar=[a[0]*f,a[1]], tm=sqlqMarge8_(t), tr=[tm[0]*f,tm[1]];if(!sqlqLe8_(sqlqAbs8_(sqlqDiff8_(ar,me.r)),tr))o['exp-012']=true;}
  }
 }
 return o;
}
SQLQ_IDS8_.forEach(function(id){SQLQ_STRUCT_[id]=function(p){return !!sqlqEcrit8_(p)[id];};SQLQ_EXCEPTIONS_[id]=sqlqHors008_;});
SQLQ_STRUCT_['exp-010']=sqlqExp010v2_;
// Préserver exp-001/008 Q. Pour N/S, le lot 008 traite les variantes et la tolérance ;
// l'ancien exp-008 N interdimensionnel reste inchangé pour la non-régression 007.

SQLQ_DEJA_['num-001'] = 'normaliserQuestion_'; SQLQ_DEJA_['num-002'] = 'suspects';

/* lot 009 (G, A, C, O, X) : lisent trous/paires/categories/ordre/mots de sqlqAdapter_ ; sqlqObserver_ ne leur passe
   que ces formats (contexte 'inconnu', règles 009 seules). */
var SQLQ_IDS9_=['trou-001','trou-002','trou-003','trou-004','pair-001','pair-002','pair-003','pair-004','tri-001','tri-002','tri-003','ord-001','ord-002','clic-001','clic-002','clic-003'];
function sqlqHors009_(p){return !p||!p.matiere||sqlqLangue_(p)||p.genere||p.support||/[«»“”"\x60]/.test(String(p.question||''))||/\b(?:citation|titre|traduction|traduis|recopie|orthographe)\b/.test(sqlqN5_(p.question));}
function sqlqN9_(x){return String(x).normalize('NFC').toLowerCase().trim().replace(/[’ʼ]/g,"'").replace(/\s+/g,' ');}
function sqlqList9_(a){return Array.isArray(a)&&a.length<=20&&a.every(function(x){return typeof x==='string'&&x.length<=200;});}
function sqlqTokens9_(s){return sqlqN9_(s).match(/[\p{L}\p{N}]+/gu)||[];}
function sqlqContains9_(s,t){var a=sqlqTokens9_(s),b=sqlqTokens9_(t);return b.length>0&&a.some(function(x,i){return b.every(function(y,j){return a[i+j]===y;});});}
function sqlqDup9_(a){var n=a.map(sqlqN9_);return new Set(n).size<n.length;}
var SQLQ_CAT9_={villes:'ville',capitales:'ville',pays:'pays',animaux:'animal',vegetaux:'vegetal',plantes:'vegetal',organes:'organe',organites:'organite',solides:'solide','figures planes':'figure'};
function sqlqInter9_(p){
 if(p._inter9)return p._inter9;var o=p._inter9=Object.create(null);if(sqlqHors009_(p))return o;
 var q=sqlqN5_(p.question),m=p.matiere,simple=!/\b(?:sauf|excepte|contraire|ne|pas|ni|puis|ensuite)\b|\bn'/.test(q);
 if(p.type==='G'){
  var g=p.trous;if(!g||typeof g.texte!=='string'||g.texte.length>600||!sqlqList9_(g.reponses)||!g.reponses.length||/[«»“”"\x60]/.test(g.texte))return o;
  var matches=Array.from(g.texte.matchAll(/\[([^\[\]]+)\]/g));if(matches.length!==g.reponses.length||matches.some(function(x,i){return x[1]!==g.reponses[i];}))return o;
  var visible=g.texte.replace(/\[[^\[\]]+\]/g,' '),r=g.reponses;
  if(m!=='francais'&&simple&&r.some(function(x){return sqlqTokens9_(x).join('').length>=5&&sqlqContains9_(visible,x);}))o['trou-001']=true;
  if(m!=='francais'&&simple&&g.texte.length<=150&&r.some(function(x,i){return sqlqTokens9_(x).join('').length>=5&&r.slice(0,i).some(function(y){return sqlqN9_(x)===sqlqN9_(y);});}))o['trou-002']=true;
  if(['maths','sciences','geographie','histoire'].indexOf(m)>=0&&simple&&/^complete\b/.test(q)&&!/\b(?:article|conjonction|preposition|liaison|mot outil|connecteur)\b/.test(q)&&r.some(function(x){return /^(?:le|la|les|de|du|des|et|ou|un|une)$/.test(sqlqN9_(x));}))o['trou-003']=true;
  if(m==='histoire'&&simple&&matches.some(function(x){var before=sqlqN5_(g.texte.slice(0,x.index));return /\ben (?:l'annee|annee)$/.test(before)&&['ville','pays'].indexOf(sqlqClasse5_(x[1]))>=0;}))o['trou-004']=true;
 }else if(p.type==='A'){
  var a=p.paires;if(!Array.isArray(a)||a.length<2||a.length>20||!a.every(function(x){return sqlqList9_(x)&&x.length===2&&x.every(function(y){return !!y.trim();});}))return o;
  var l=a.map(function(x){return x[0];}),r2=a.map(function(x){return x[1];});
  if(sqlqDup9_(l))o['pair-001']=true;if(sqlqDup9_(r2))o['pair-002']=true;
  if(m==='geographie'&&simple&&/^associe chaque pays a sa capitale[.!?]?$/.test(q)&&a.every(function(x){return sqlqClasse5_(x[0])==='pays'&&['ville','pays'].indexOf(sqlqClasse5_(x[1]))>=0;})&&r2.some(function(x){return sqlqClasse5_(x)==='pays';}))o['pair-003']=true;
  if(m!=='francais'&&simple&&/^associe chaque (?:pays a sa capitale|animal a sa description|organe a sa fonction)[.!?]?$/.test(q)&&a.some(function(x){return sqlqTokens9_(x[1]).join('').length>=5&&sqlqContains9_(x[0],x[1]);}))o['pair-004']=true;
 }else if(p.type==='C'){
  var c=p.categories;if(!Array.isArray(c)||c.length<2||c.length>20||!c.every(function(x){return x&&typeof x.nom==='string'&&x.nom.length<=200&&sqlqList9_(x.items);})||c.reduce(function(n,x){return n+x.items.length;},0)>20)return o;
  if(c.some(function(x){return !x.items.length;}))o['tri-002']=true;
  if(c.some(function(x){return x.items.length===1;}))o['tri-003']=true;
  if(['sciences','maths','geographie'].indexOf(m)>=0&&simple&&/^classe\b/.test(q)){
   var cats=c.map(function(x){var k=sqlqN5_(x.nom);return Object.prototype.hasOwnProperty.call(SQLQ_CAT9_,k)?SQLQ_CAT9_[k]:null;});
   // familles de catégories mutuellement exclusives, dictionnaire fermé
   var families=[['ville','pays'],['animal','vegetal'],['organe','organite'],['solide','figure']];
   if(cats.length===2&&families.some(function(f){return f.every(function(k){return cats.indexOf(k)>=0;});})&&c.some(function(x,i){return x.items.some(function(y){var cl=sqlqClasse5_(y);return cl&&cl!==cats[i]&&cats.indexOf(cl)>=0;});}))o['tri-001']=true;
  }
 }else if(p.type==='O'){
  var a2=p.ordre;if(!sqlqList9_(a2)||a2.length<2)return o;
  if(sqlqDup9_(a2))o['ord-001']=true;
  if(m==='maths'&&simple&&!/\b(?:absolue|module|distance|chiffre|lettre|arrondi)\b/.test(q)){
   var up=/\b(?:du plus petit au plus grand|ordre croissant)\b/.test(q),down=/\b(?:du plus grand au plus petit|ordre decroissant)\b/.test(q),v=a2.map(sqlqRationnel_);
   if(up!==down&&v.every(Boolean)&&v.some(function(x,i){if(!i)return false;var prev=v[i-1],d=prev[0]*x[1]-x[0]*prev[1];return up?d>BigInt(0):d<BigInt(0);}))o['ord-002']=true;
  }
 }else if(p.type==='X'){
  var w=p.mots;if(!w||typeof w.texte!=='string'||w.texte.length>600||!sqlqList9_(w.cibles)||/[«»“”"\x60]/.test(w.texte))return o;
  var t=w.texte.match(/\*[^*]+\*|[^\s*]+/g)||[],marked=t.filter(function(x){return /^\*[^*]+\*$/.test(x);}).map(function(x){return x.slice(1,-1);});
  if(!w.cibles.length)o['clic-001']=true;
  if(t.length>=2&&marked.length===t.length)o['clic-002']=true;
  if(w.cibles.some(function(x){return !sqlqContains9_(w.texte.replace(/\*/g,''),x);}))o['clic-003']=true;
 }
 return o;
}
SQLQ_IDS9_.forEach(function(id){SQLQ_STRUCT_[id]=function(p){return !!sqlqInter9_(p)[id];};SQLQ_EXCEPTIONS_[id]=sqlqHors009_;});
['pair-001','pair-002','ord-001','clic-001','clic-002'].forEach(function(id){SQLQ_DEJA_[id]='suspects';});
SQLQ_DEJA_['tri-002']='normaliserQuestion_';

/* lot 010 (Z, E, P) : lisent legendes / zone + zonesSchema / phrase + langue de sqlqAdapter_ ; sqlqObserver_ ne leur passe
   que ces formats (contexte 'inconnu', règles 010 seules). */
/* SQLQ-010 — SoccaQuiz (leian), CC BY-NC 4.0. Référence des règles candidates. */
var SQLQ_IDS10_=['leg-001','leg-002','leg-003','leg-004','zon-001','zon-002','ora-001','ora-002','ora-003'];
function sqlqJetons10_(s) {
  return sqlqN5_(s).match(/[\p{L}\p{N}]+/gu)||[];
}
function sqlqChaine10_(s){return typeof s==='string'&&s.length<=200;}
function sqlqPret10_(p) {
  if(!p||p.genere)return false;
  if(p.type==='E')return Array.isArray(p.legendes)&&p.legendes.length>=2&&p.legendes.length<=8&&
    p.legendes.every(function(a){return Array.isArray(a)&&a.length===2&&a.every(function(x){return sqlqChaine10_(x)&&x.trim();});});
  if(p.type==='Z')return sqlqChaine10_(p.zone)&&!!p.zone&&sqlqList9_(p.zonesSchema)&&
    p.zonesSchema.length>=2&&p.zonesSchema.indexOf(p.zone)>=0;
  return p.type==='P'&&sqlqChaine10_(p.phrase)&&p.phrase.trim()!=='*'&&(p.langue==null||sqlqChaine10_(p.langue));
}
function sqlqInter10_(p){
  var o=Object.create(null);if(!sqlqPret10_(p))return o;
  var q=String(p.question||''), n=sqlqN5_(q), cite=/[«»“”"\x60]/;
  if(p.type==='E'){
    var labels=p.legendes.map(function(a){return a[1];}), keys=labels.map(function(s){return sqlqN5_(s.normalize('NFC'));});
    // Une répétition d'id est déjà filtrée par normaliserQuestion_. Comparer les étiquettes entre zones distinctes.
    var ids=new Set(p.legendes.map(function(a){return a[0];}));
    if(ids.size!==labels.length)return o;
    if(new Set(keys).size<labels.length)o['leg-001']=true;
    if(!sqlqLangue_(p)&&labels.some(function(s){return /^(?:z\d{1,3}|zone[- ]\d{1,3})$/i.test(s.trim());}))o['leg-002']=true;
    // Citation volontairement admise uniquement dans ce patron de révélation explicite.
    var m=n.match(/^place (?:«\s*([^»]+?)\s*»|"([^"]+)") sur (?:le |la |les |l')([^.!?]+)[.!?]?$/);
    if(!sqlqLangue_(p)&&m&&sqlqN5_(m[1]||m[2])===sqlqN5_(m[3])&&keys.indexOf(sqlqN5_(m[3]))>=0)o['leg-003']=true;
    if(p.matiere==='sciences'&&!cite.test(q)&&!/\b(?:compare|distingue|organes et organites|a plusieurs echelles)\b/.test(n)&&
       /^(?:legende (?:le schema|la cellule)|place les etiquettes)[.!?]?$/.test(n)&&!labels.some(function(s){return cite.test(s);})&&keys.every(Boolean)){
      var cats=labels.map(sqlqClasse5_);
      if(cats.every(function(c){return c==='organe'||c==='organite';})&&new Set(cats).size===2)o['leg-004']=true;
    }
  }else if(p.type==='Z'){
    if(sqlqLangue_(p)||cite.test(q))return o;
    if(/^(?:touche|clique sur|montre|selectionne) (?:la bonne zone|la zone correcte|la zone demandee)[.!?]?$/.test(n))o['zon-001']=true;
    var m2=n.match(/^(?:touche|clique sur|montre|selectionne) (?:le |la |les |l')(.+) ou (?:le |la |les |l')([^.!?]+)[.!?]?$/);
    if(m2&&m2[1]!==m2[2]){
      var z=p.zonesSchema.map(function(s){return sqlqN5_(s).replace(/-/g,' ');});
      if(z.indexOf(m2[1])>=0&&z.indexOf(m2[2])>=0)o['zon-002']=true;
    }
  }else{
    var phrase=p.phrase.trim();
    if(!phrase&&/^(?:ecoute|repete apres avoir ecoute)\b/.test(n)&&!p.support)o['ora-003']=true;
    if(!phrase||cite.test(phrase)||cite.test(q))return o;
    if(/^(?:repete|redis) (?:la phrase|ce que tu entends)(?: a voix haute)?[.!?]?$/.test(n)&&sqlqJetons10_(phrase).length>=30)o['ora-002']=true;
    // Signatures de phrases entières, sans déduction sur les noms, emprunts ou code-switching.
    var x=sqlqN5_(phrase).replace(/[.!?]+$/,'');
    var knownFr=/^(?:bonjour comment vas-tu|je vais tres bien merci|je voudrais un verre d'eau|ou se trouve la gare)$/;
    var knownEn=/^(?:good morning how are you|i am very well thank you|i would like a glass of water|where is the train station)$/;
    var target=/^(?:anglais|francais)$/.test(p.matiere)?(p.matiere==='anglais'?'en':'fr'):'';
    if(p.langue){
      if(!/^(?:fr|en)(?:-[a-z]{2})?$/i.test(p.langue))return o;
      target=p.langue.slice(0,2).toLowerCase();
    }
    if(!/\b(?:traduis|traduction|bilingue)\b/.test(n)&&((target==='en'&&knownFr.test(x))||(target==='fr'&&knownEn.test(x))))o['ora-001']=true;
  }
  return o;
}
SQLQ_IDS10_.forEach(function(id){
  SQLQ_STRUCT_[id]=function(p){return !!sqlqInter10_(p)[id];};
  SQLQ_EXCEPTIONS_[id]=function(p){return !sqlqPret10_(p);};
});
SQLQ_DEJA_['ora-003']='normaliserQuestion_';

/* lot 011 (approfondissement Z, E, P) : ora-001 v2 (signatures de phrases entières FR/EN/DE/ES/IT, garde la v1 via
   sqlqInter10_), zon-003 et leg-005 (cible explicite de la consigne ≠ zone / destination enregistrée). Mêmes formats et
   même sélection que le lot 010 dans sqlqObserver_. Ajout de Claude : langue cible aussi tirée de la matière déclarée
   (ligne T), car le site ramène allemand, espagnol, italien à « autre » (même correction qu'au lot 004). */
/* SQLQ-011 — CC BY-NC 4.0, SoccaQuiz (leian). Observation uniquement. */
var SQLQ_IDS11_=['ora-001','zon-003','leg-005'];
var SQLQ_PHRASES11_={
 fr:['je ne comprends pas','je suis fatigue','il fait beau aujourd’hui','je voudrais acheter un billet','je vais a l’ecole','quel age as-tu','comment t’appelles-tu','j’ai besoin d’aide'],
 en:['what is your name','how old are you','i do not understand','i need some help','i would like to buy a ticket','it is sunny today','i am going to school','where do you live'],
 de:['wie heißt du','ich verstehe das nicht','ich brauche hilfe','ich gehe zur schule','wo wohnst du','wie alt bist du'],
 es:['como te llamas','no entiendo la pregunta','necesito ayuda','voy a la escuela','donde vives','cuantos anos tienes'],
 it:['come ti chiami','non capisco la domanda','ho bisogno di aiuto','vado a scuola','dove abiti','quanti anni hai']
};
function sqlqInter11_(p){
 var o=Object.create(null);if(!sqlqPret10_(p))return o;
 var q=String(p.question||''),n=sqlqN5_(q),cite=/[«»“”"\x60]/;
 if(p.type==='P'){
  if(sqlqInter10_(p)['ora-001'])o['ora-001']=true;
  if(cite.test(q)||cite.test(p.phrase)||!/^(?:repete|redis) la phrase(?: a voix haute)?[.!?]?$/.test(n))return o;
  var langs={francais:'fr',anglais:'en',allemand:'de',espagnol:'es',italien:'it'},target=langs[p.matiere]||langs[sqlqN5_(p.declaree)]||'';
  if(p.langue){if(!/^(?:fr|en|de|es|it)(?:-[a-z]{2})?$/i.test(p.langue))return o;target=p.langue.slice(0,2).toLowerCase();}
  if(!target)return o;
  var x=sqlqN5_(p.phrase).replace(/^[¿¡]/,'').replace(/[.!?]+$/,'');
  var found=Object.keys(SQLQ_PHRASES11_).filter(function(k){return SQLQ_PHRASES11_[k].some(function(s){return sqlqN5_(s)===x;});});
  if(found.length===1&&found[0]!==target)o['ora-001']=true;
  return o;
 }
 if(sqlqLangue_(p)||p.matiere!=='sciences')return o;
 // Identifiants explicites uniquement ; aucune inférence à partir du dessin.
 var norm=function(s){return sqlqN5_(s).replace(/-/g,' ');};
 if(p.type==='Z'&&!cite.test(q)){
  var m=n.match(/^(?:touche|clique sur|montre|selectionne|designe) (?:le |la |les |l')([a-z]+(?: [a-z]+){0,3})[.!?]?$/);
  if(!m)return o;
  var ids=p.zonesSchema.map(norm), target=norm(p.zone);
  if(new Set(ids).size===ids.length&&ids.indexOf(m[1])>=0&&m[1]!==target)o['zon-003']=true;
 }
 if(p.type==='E'){
  var e=n.match(/^place (?:«\s*([^»]+?)\s*»|"([^"]+)") sur (?:le |la |les |l')([a-z]+(?: [a-z]+){0,3})[.!?]?$/);
  if(!e)return o;
  var label=sqlqN5_(e[1]||e[2]), dest=e[3];
  var keys=p.legendes.map(function(a){return norm(a[0]);});
  var matches=p.legendes.filter(function(a){return sqlqN5_(a[1])===label;});
  if(new Set(keys).size===keys.length&&keys.indexOf(dest)>=0&&matches.length===1&&norm(matches[0][0])!==dest&&label!==dest)o['leg-005']=true;
 }
 return o;
}
SQLQ_IDS11_.forEach(function(id){SQLQ_STRUCT_[id]=function(p){return !!sqlqInter11_(p)[id];};SQLQ_EXCEPTIONS_[id]=function(p){return !sqlqPret10_(p);};});

/* SQLQ-012 — SoccaQuiz (leian), CC BY-NC 4.0. Observation seule.
   Le build injecte le référentiel SQKE local. */
var SQLQ_REF12_ = /*__SQLQ_REF12__*/null;
var SQLQ_REF_SOURCE12_ = null, SQLQ_REF_INDEX12_ = null;
var SQLQ_REF_EMPREINTE12_ = null;   /* SHA-256 du JSON canonique, renseigné au build avec le référentiel */
var SQLQ_IDS12_ = ['sqk-001','sqk-002','sqk-003'];
var SQLQ_DEC12_ = '[+-]?(?:\\d{1,18}|\\d{1,3}(?: \\d{3}){1,5})(?:[.,]\\d{1,12})?';
var SQLQ_DEC_RE12_ = new RegExp('^'+SQLQ_DEC12_+'$');
var SQLQ_OP_RE12_ = new RegExp('^('+SQLQ_DEC12_+')\\s*([×÷+\\-])\\s*('+SQLQ_DEC12_+')$');
var SQLQ_DB_RE12_ = new RegExp('^(le double|la moitie) de ('+SQLQ_DEC12_+') est (.+)\\.$');
var SQLQ_DBQ_RE12_ = new RegExp('^(quel est le double|quelle est la moitie) de ('+SQLQ_DEC12_+')$');
function sqkTexte12_(s){return sqlqN5_(s).replace(/−/g,'-');}
function sqkVal12_(s,u){
  if(typeof s!=='string'||s.length>80)return null;
  s=s.trim().replace(/−/g,'-').replace(/[\u00a0\u202f]/g,' ');
  if(u==='°')s=s.replace(/\s*°$/,'').trim();
  if(!SQLQ_DEC_RE12_.test(s))return null;
  return sqlqRationnel_(s.replace(/ /g,''));
}
function sqkRKey12_(r){
  if(!r)return null;
  var a=r[0]<BigInt(0)?-r[0]:r[0], b=r[1],t;
  while(b){t=a%b;a=b;b=t;}
  return String(r[0]/a)+'/'+String(r[1]/a);
}
function sqkExpr12_(s){
  var m=s.match(SQLQ_OP_RE12_);
  if(!m)return null;
  var a=sqkVal12_(m[1],''),b=sqkVal12_(m[3],'');
  if(!a||!b||(m[2]==='÷'&&b[0]===BigInt(0)))return null;
  var k=[sqkRKey12_(a),sqkRKey12_(b)];
  /* Ne pas permuter les opérandes négatifs : le matcher SQKE actuel ne les reconnaît pas
     systématiquement sous la forme inversée, malgré la commutativité mathématique. */
  if((m[2]==='+'||m[2]==='×')&&a[0]>=BigInt(0)&&b[0]>=BigInt(0))k.sort();
  return 'op:'+m[2]+':'+k.join(':');
}
// SQLQ-013 — SoccaQuiz (leian), CC BY-NC 4.0.
// Unités sensibles à la casse. Ne pas rabattre « Mg » sur « mg ».
function sqkConversion13_(n, a, b) {
  var u = SQLQ_U6_[a], v = SQLQ_U6_[b];
  if (!Array.isArray(u) || !Array.isArray(v) || u[0] !== v[0] || a === b ||
      !sqlqRationnel_(n)) return null;
  return 'conv:' + n + ':' + a + '>' + b;
}
function sqkPart13_(t, n) {
  // Conserver la graphie : 1/2, 2/4 et 50 % ont des confusions distinctes.
  return sqlqRationnel_(t) && sqlqRationnel_(n) ? 'part:' + t + ':' + n : null;
}
function sqkPuissance13_(s) {
  var m = s.match(/^(\d+)([²³])$/);
  if (m) return 'puiss:' + m[1] + ':' + (m[2] === '²' ? 2 : 3);
  m = s.match(/^le (carre|cube) de (\d+)$/);
  return m ? 'puiss:' + m[2] + ':' + (m[1] === 'carre' ? 2 : 3) : null;
}
function sqkFait13_(texte) {
  var m = texte.trim().replace(/\s+/g,' ').match(/^(\d+(?:\/\d+)?) (\S+) correspond à (\d+(?:,\d+)?) (\S+)\.$/);
  if (m) {
    var cle = sqkConversion13_(m[1],m[2],m[4]);
    return cle ? {k:cle,u:m[4],r:m[3]} : null;
  }
  var s = sqkTexte12_(texte);
  m = s.match(/^(\d+(?:\/\d+| %)) de (\d+) vaut (\d+)\.$/);
  if (m) {
    var part = sqkPart13_(m[1],m[2]);
    return part ? {k:part,u:'',r:m[3]} : null;
  }
  m = s.match(/^(\d+[²³]|le (?:carre|cube) de \d+) (?:=|est) ([\d ]+)\.$/);
  return m ? {k:sqkPuissance13_(m[1]),u:'',r:m[2]} : null;
}
function sqkQuestion13_(texte) {
  var q = texte.trim().replace(/\s+/g,' ').replace(/[.?!]$/,'').trim();
  var m = q.match(/^[Cc]onvertis (\d+(?:\/\d+)?) (\S+) en (\S+)$/);
  if (m) return sqkConversion13_(m[1],m[2],m[3]);
  m = q.match(/^(?:[Cc]ombien de (\S+) dans|[Àà] combien de (\S+) correspond) (\d+(?:\/\d+)?) (\S+)$/);
  if (m) return sqkConversion13_(m[3],m[4],m[1] || m[2]);
  m = sqkTexte12_(q).match(/^quel est (le (?:carre|cube) de \d+)$/);
  if (m) return sqkPuissance13_(m[1]);
  m = sqkTexte12_(q).match(/^(?:que vaut|calcule|combien font) (.+)$/);
  if (!m) return null;
  var p = m[1].match(/^(\d+(?:\/\d+| %)) de (\d+)$/);
  return p ? sqkPart13_(p[1],p[2]) : sqkPuissance13_(m[1]);
}
function sqkFactCle12_(f){
  if(!f||f.matiere!=='maths'||typeof f.fait!=='string'||f.fait.length>200)return null;
  var s=sqkTexte12_(f.fait), m=s.match(/^(.+?)\s*=\s*(.+)\.$/), k;
  if(m&&(k=sqkExpr12_(m[1].trim())))return {k:k,u:'',r:m[2]};
  m=s.match(SQLQ_DB_RE12_);
  if(m){k=sqkRKey12_(sqkVal12_(m[2],''));if(k)return {k:(m[1]==='le double'?'double:':'moitie:')+k,u:'',r:m[3]};}
  m=s.match(/^un (angle plein|demi-tour) mesure (\d+)°\.$/);
  if(m)return {k:'angle:'+m[1],u:'°',r:m[2]};
  return sqkFait13_(f.fait);
}
function sqkQuestionCle12_(q){
  if(typeof q!=='string'||q.length>200)return null;
  var s=sqkTexte12_(q).replace(/[.!?]$/,'').trim(),m,k;
  m=s.match(/^(?:combien font|que vaut|calcule) (.+)$/);
  if(m&&(k=sqkExpr12_(m[1])))return k;
  m=s.match(SQLQ_DBQ_RE12_);
  if(m){k=sqkRKey12_(sqkVal12_(m[2],''));if(k)return (m[1]==='quel est le double'?'double:':'moitie:')+k;}
  m=s.match(/^combien de degres mesure un (angle plein|demi-tour)$/);
  return m?'angle:'+m[1]:sqkQuestion13_(q);
}
function sqkIndex12_(ref){
  var idx=Object.create(null);
  if(!ref||ref.v!==1||ref.licence!=='CC-BY-NC-4.0'||ref.attribution!=='SoccaQuiz (leian)'||
      !Array.isArray(ref.faits)||ref.faits.length>5000)return idx;
  ref.faits.forEach(function(f){
    var c=sqkFactCle12_(f);if(!c)return;
    /* Deux faits, même clé : bloquer, même si l'un est incomplet ou assorti d'exceptions. */
    if(Object.prototype.hasOwnProperty.call(idx,c.k)){idx[c.k]=null;return;}
    idx[c.k]=null;
    if(typeof f.id!=='string'||!f.id||((f.unite||'')!==c.u)||
       (f.exceptions!=null&&(!Array.isArray(f.exceptions)||f.exceptions.length))||
       !Array.isArray(f.variantes)||f.variantes.length>20||
       !Array.isArray(f.confusions)||!f.confusions.length||f.confusions.length>20)return;
    var a=sqkVal12_(f.reponse,c.u),r=sqkVal12_(c.r,c.u);
    if(!a||!r||!sqlqEgal6_(a,r))return;
    var bons=[a].concat(f.variantes.map(function(v){return sqkVal12_(v,c.u);}));
    var faux=f.confusions.map(function(v){return sqkVal12_(v,c.u);});
    if(!bons.every(function(v){return v&&sqlqEgal6_(a,v);})||!faux.every(Boolean))return;
    faux=faux.filter(function(v){return !bons.some(function(b){return sqlqEgal6_(b,v);});});
    if(!faux.length)return;
    idx[c.k]={id:f.id,u:c.u,bons:bons,faux:faux};
  });
  return idx;
}
function sqkRef12_(){
  if(SQLQ_REF_INDEX12_===null||SQLQ_REF_SOURCE12_!==SQLQ_REF12_){
    SQLQ_REF_SOURCE12_=SQLQ_REF12_;SQLQ_REF_INDEX12_=sqkIndex12_(SQLQ_REF12_);
  }
  return SQLQ_REF_INDEX12_;
}
function sqkPret12_(p){
  return !!(p&&['Q','S','N'].indexOf(p.type)>=0&&p.matiere==='maths'&&!sqlqLangue_(p)&&
    p.contexte==='connu'&&p.support===false&&p.genere===false&&p.form!=='imposee'&&
    typeof p.question==='string'&&p.question.length<=200);
}
function sqkDans12_(a,l){return !!(a&&l.some(function(b){return sqlqEgal6_(a,b);}));}
function sqkInter12_(p){
  var o=Object.create(null);if(!sqkPret12_(p))return o;
  var k=sqkQuestionCle12_(p.question),f=k&&sqkRef12_()[k];
  if(!f||(p.unit!=null&&p.unit!==''&&(p.type!=='N'||p.unit!==f.u)))return o;
  var a=sqkVal12_(p.answer,f.u);if(!a)return o;
  var good=sqkDans12_(a,f.bons),bad=sqkDans12_(a,f.faux),vals,t=null;
  if(p.type==='S'){
    if(!Array.isArray(p.variants)||!p.variants.length||p.variants.length>20||p.variants[0]!==p.answer)return o;
    vals=p.variants.map(function(x){return sqkVal12_(x,f.u);});
    if(!vals.every(function(v){return v&&sqlqEgal6_(a,v);}))return o;
  }else if(p.type==='N'){
    t=sqlqTol8_(p);if(!t||t[0]<BigInt(0))return o;
    if(bad&&f.bons.some(function(v){return sqlqLe8_(sqlqAbs8_(sqlqDiff8_(v,a)),sqlqMarge8_(t));}))bad=false;
  }else{
    if(!Array.isArray(p.choices)||p.choices.length<2||p.choices.length>20||p.choices.indexOf(p.answer)<0)return o;
    vals=p.choices.map(function(x){return sqkVal12_(x,f.u);});
    if(good&&p.choices.length>=3&&vals.every(Boolean)&&new Set(vals.map(sqkRKey12_)).size===vals.length&&
       !vals.some(function(v){return sqkDans12_(v,f.faux);}))o['sqk-001']=true;
  }
  if(good&&typeof p.explanation==='string'&&p.explanation.length<=200){
    /* Affirmation finale entière, aucune extraction dans un calcul, exemple, citation ou phrase négative. */
    var e=sqkTexte12_(p.explanation).replace(/[.!?]$/,'').trim();
    var m=e.match(/^(?:on obtient |resultat\s*:\s*|le resultat est |la reponse est |la bonne reponse est |la reponse correcte est )(.+)$/);
    var v=m&&sqkVal12_(m[1],f.u);
    if(sqkDans12_(v,f.faux)&&(!t||!sqlqLe8_(sqlqAbs8_(sqlqDiff8_(v,a)),sqlqMarge8_(t))))o['sqk-002']=true;
  }
  if((p.type==='S'||p.type==='N')&&bad&&!good)o['sqk-003']=true;
  return o;
}
SQLQ_IDS12_.forEach(function(id){
  SQLQ_STRUCT_[id]=function(p){return !!sqkInter12_(p)[id];};
  SQLQ_EXCEPTIONS_[id]=function(p){return !sqkPret12_(p);};
});
/* Recouvrement fonctionnel avec le contrôle navigateur, pas une preuve d'affichage dans une session donnée. */
SQLQ_DEJA_['sqk-003']='ecartsReferentiel';
function sqkDoublons12_(constats){
  var c=constats.find(function(x){return x.id==='sqk-002';});
  if(!c)return;
  var ids=['exp-003','exp-001','exp-008','exp-011','exp-012'];
  var d=ids.find(function(id){return constats.some(function(x){return x.id===id;});});
  if(d)c.doublon=d;
}

/* lot 014 (relecture de quiz réels, 11 règles, observation seulement) : bloc de ChatGPT repris tel quel
   (connaissances/sqlq/A-REPRENDRE-014.md). Troisième argument facultatif ctx14 = { dire, isole } :
   dire = la question source a un son (aud-001), isole = vouvoiement isolé dans un quiz tutoyé (agr-010, calculé une fois par quiz). */
var SQLQ_IDS14_ = ['cut-001','def-001','ans-001','ans-002','dis-023','num-005','num-006','aud-001','clq-001','qst-008','agr-010'];
function sqlqTon14_(questions) {
  var tu=0, vous=0;
  (questions||[]).forEach(function(q){
    if (!q || q.g || q.r || !/^[QVSN]$/.test(SQLQ_FORMATS_[q.type]) || /[«“"]/.test(q.q)) return;
    if (/^(?:donne|cite|choisis|trouve|indique|écris|calcule)\b|\b(?:tu|toi|ton|tes)\b/i.test(q.q)) tu++;
    if (/^(?:donnez|citez|choisissez|trouvez|indiquez|écrivez|calculez)\b|\bvous\b/i.test(q.q)) vous++;
  });
  return tu>=2 && vous===1;
}
function sqlqLot14_(id,p,ctx) {
  var q=String(p.question||'').trim(), a=String(p.answer||'').trim(), e=String(p.explanation||'').trim();
  var norm=function(s){return String(s).toLowerCase().replace(/’/g,"'").trim().replace(/\s+/g,' ');};
  var article=function(s){return norm(s).replace(/^(?:(?:les?|la|une?|des|du) |l')/,'');};
  if (!p.matiere || (p.contexte==='inconnu' && p.type!=='X')) return false;
  var fields=[q,a,e], d;
  if (p.genere) {
    if (id!=='def-001' && id!=='cut-001') return false;
    d=p.type==='Q' && q.match(/^Que (?:désigne|veut dire) « (.+) » \?$/);
    if (!d && p.type==='V' && a==='Vrai') {
      d=q.match(/^(.+?), c'est (.+)\.$/) || q.match(/^« (.+?) » (?:désigne : (.+)|veut dire « (.+) »)\.$/);
      if (d) a=d[2]||d[3];
    }
    if (!d) return false;
    fields=[a,e];
  }
  if (id==='def-001') {
    if (!d || !article(d[1])) return false;
    var term=article(d[1]), def=article(a);
    return def===term || (def.startsWith(term) && /^[\s,.:;!?]/.test(def.slice(term.length)));
  }
  if (id==='cut-001') return fields.some(function(s){
    var m=s.length<SQLQ_MAX_ && s.match(/^(?=.*\p{L}\s).*\s(\p{Ll}+)[.!?…]*$/u);
    if (!m) return false;
    var w=m[1];
    if (/^(?:ç|a|à|y|ou|où|et|en|le|la|un|de|du|il|on|au|eu|ai|as|es|tu|je|me|te|se|ne|ce|ça|vu|va|sa|ma|ta|si|ni|or|là|lui|lu|pu|dû|su|us|os|an|in|of|to|is|it|be|he|we|do|by|at|am|my|no|up|go|so|if|été|né|bu|ri|lié|mi|ré|fa|ut|ah|oh|eh|ci|she|hi|ok|ex|etc|cf|vs|dr|st|kg|mg|g|m|km|cm|mm|dm|l|ml|cl|dl|h|ms|hz|kmh|x|z|π|sos|dvd|svp|sms|jr|av|jc|[ivxlcdm]+)$/.test(w)) return false;
    if (/(?:\d|variable|lettre|point|durée|temps|secondes?)\s+\p{Ll}+[.!?]*$/iu.test(s)) return false;
    return w.length<=2 || !/[aeiouyàâäéèêëîïôöùûüÿœæ]/.test(w);
  });
  if (id==='ans-002') return [a].concat(p.variants||[]).every(function(s){
    return s.trim().length>30 || norm(s).split(' ').length>4;
  });
  if (id==='ans-001') {
    if (!a || (p.type==='S' && (!Array.isArray(p.variants) || !p.variants.length)) || /(?:erreur|évite|incorrect|confondre|faux|ne .*pas|au lieu|contraire)/i.test(e)) return false;
    var m=e.match(/^(?:(?:réponse(?: attendue)?|on (?:écrit|dit|accepte)|la date|la réponse est|on peut aussi écrire)\s*:?\s*)?[«“"]([^»”"]{1,80})[»”"](?:[.!]?|\s+(?:signifie|s['’]écrit)\s+.+)$/i)
      || e.match(/^([\p{L}\d'-]+(?: [\p{L}\d'-]+){0,3}) (?:signifie|s['’]écrit) .+$/iu);
    if (!m || /[?!,;:]/.test(m[1].replace(/(\d),(\d)/g,'$1$2')) || m[1].split(' ').length>6) return false;
    var v=norm(m[1]);
    if (p.type==='N') {
      if (!/^-?\d+(?:[.,]\d+)?$/.test(v) || !/^-?\d+(?:[.,]\d+)?$/.test(a) || p.unit || p.tolerance==null) return false;
      var n=function(s){return Number(String(s).replace(',','.'));};
      return Math.abs(n(v)-n(a))>Math.abs(n(p.tolerance))+1e-10;
    }
    return !p.variants.concat(a).some(function(s){return norm(s)===v;}) && !norm(q).includes(v);
  }
  if (id==='dis-023') {
    var seen=new Set();
    return Array.isArray(p.choices) && p.choices.some(function(s){
      if (/[^\p{L}\p{N}\s’'.,!?;:«»“-]/u.test(s) || /[+−=×÷%/]|[-.,:]\s*\d/.test(s.replace(/,\s+(?=\d)/g,' '))) return false;
      var words=norm(s).match(/[\p{L}\p{N}]+/gu);
      if (!words || !/\p{L}/u.test(s)) return false;
      var k=words.sort().join(' ');
      if (seen.has(k)) return true;
      seen.add(k); return false;
    });
  }
  if (id==='num-005') return fields.concat(p.choices||[]).some(function(s){
    return /(?:^|[\s(«:])[-−]\s*[1-9]\d{0,5}\s+av\.?\s*J\.?\s*[-‑]?\s*C\.?(?!\p{L})/iu.test(s);
  });
  if (id==='num-006') return fields.some(function(s){
    return /\d(?:[.,]\d+)?(?:\s*(?:km²?|m²?|cm|ha|kg|%|habitants?|fois))?\s*,?\s*(?:soit\s+)?(?:la moitié de|le double de|autant que)\s+\p{Lu}\p{Ll}+/u.test(s);
  });
  if (id==='aud-001') return !(ctx && ctx.dire!=null ? ctx.dire : p.support) &&
    /^(?:écoute|qu['’]entends|entends-tu)|\b(?:tu entends|entends-tu|mot entendu|son entendu|phrase entendue|que tu as entendu|entendu dans l['’]extrait)\b/i.test(q);
  if (id==='clq-001') {
    if (!p.mots || !Array.isArray(p.mots.cibles)) return false;
    var list=norm(e).replace(/^(?:au sol|réponses|les réponses sont|à toucher)\s*:\s*/,'').replace(/\.$/,'');
    if (!/^[\p{L} '-]+(?:, [\p{L} '-]+)* et [\p{L} '-]+$/u.test(list) || list.split(' et ').length!==2) return false;
    var items=list.split(/, | et /), pool=norm(p.mots.texte).match(/\*[^*]+\*|[^*\s,;]+/g)||[];
    pool=pool.map(function(s){return s.replace(/^\*|\*$/g,'');});
    return new Set(items).size===items.length && items.every(function(s){return pool.includes(s);}) && items.length!==p.mots.cibles.length;
  }
  if (id==='qst-008') {
    if (p.type==='Q' && sqlqDis_(p)['dis-013']) return false;
    if (sqlqLangue_(p) || /(?:traduis|traduire|recopie|répète|transcris|cite le mot|orthographe)/i.test(q)) return false;
    var words=norm(q).split(/[^\p{L}]+/u);
    return norm(a).split(/[^\p{L}]+/u).some(function(w){
      var k=sqlqN5_(w);
      return w.length>=4 && !SQLQ_STOP6_[k] && !SQLQ_STOP7_.has(k) &&
        !/^(?:elle|elles|celui|celle|point|droite|autre|entre|sans|sous|vers|chez|tout|tous|toute|toutes|plus|moins|aussi|dont|leur|leurs|nous|vous|elles|fait|faire|peut|doit|etre|avoir|avant|apres|toujours|deux|trois|quatre)$/.test(k) && words.includes(w) &&
        !(p.type==='Q' && (p.choices||[]).some(function(s){return s!==a && norm(s).split(/[^\p{L}]+/u).includes(w);})) &&
        !(norm(q).includes('autre nom') && norm(a).split(' ').length>1);
    });
  }
  if (id==='agr-010') return !(p.type==='V' && /fran[cç]ais/i.test(p.matiere+' '+(p.declaree||''))) &&
    (/^Que désigne [«“"]\s*(?:les|des) .+?[»”"]\s*\?$/i.test(q) ||
     /^Que [aeiouyàâéèêëîïôùûü]/i.test(q) ||
     (ctx && ctx.isole && /^(?:donnez|citez|choisissez|trouvez|indiquez|écrivez|calculez)\b/i.test(q)));
  return false;
}
SQLQ_IDS14_.forEach(function(id){
  SQLQ_STRUCT_[id]=function(p,deja,ctx){return sqlqLot14_(id,p,ctx);};
});
/* Ajouts de Claude au lot 014 (qst-008, mesurés sur les corpus 001 à 013) : la réponse reprise d'une citation
   (« Dans la phrase « Le chat dort », quel est le sujet ? »), d'une alternative de la question (« un cube ou un pavé »,
   « vrai ou faux »), du nom qui suit « quel » (« Quelle planète… ? La planète Mars ») ou une réponse en oui / non / si
   n'est pas un indice : ces mots ne comptent pas. Le bloc de ChatGPT est inchangé. */
(function () {
  var qst8 = SQLQ_STRUCT_['qst-008'];
  SQLQ_STRUCT_['qst-008'] = function (p, deja, ctx) {
    if (/^\s*(?:oui|non|si)\b/i.test(String(p.answer || ''))) return false;
    var q = String(p.question || '').replace(/[«“"][^»”"]*[»”"]/g, ' ')
      .replace(/[\p{L}'’-]+(?:\s+[\p{L}'’-]+)?\s+ou\s+(?:(?:un|une|le|la|les|des|du)\s+|l['’])?[\p{L}'’-]+/giu, ' ')
      .replace(/\b(quel(?:le)?s?|lequel|laquelle|lesquel(?:le)?s)\s+(?!autres?\b)[\p{L}-]+/giu, '$1');
    return qst8(Object.assign({}, p, { question: q }), deja, ctx);
  };
})();

/* une question (objet de l'adaptateur) → constats ; aucune modification du texte */
function sqlqInspecter_(p, regles, ctx14) {
  var out = [], deja = {};
  if (!p) return out;
  var masque = sqlqMasque_(p.question || ''), fr = sqlqFrancais_(masque.m, p.matiere);
  var ajout = function (r, champ, extrait, prop) {
    if (deja[r.id]) return; deja[r.id] = 1;
    var c = { id: r.id, v: r.v, gravite: r.gravite, champ: champ, extrait: String(extrait).slice(0, 60), contexte: p.contexte || 'connu', resultat: 'signale' };
    if (prop != null && prop !== p.question) c.proposition = prop.slice(0, 300);
    if (SQLQ_DEJA_[r.id]) c.deja = SQLQ_DEJA_[r.id];
    out.push(c);
  };
  regles.forEach(function (r) {
    if (r.formats.indexOf(p.type) < 0 || (SQLQ_EXCEPTIONS_[r.id] && SQLQ_EXCEPTIONS_[r.id](p, masque))) return;
    if (r.champ === 'question') {
      if (/^typ-/.test(r.id) && !fr) return;              // typographie : prose française seulement
      var m = masque.m.match(r.re); if (!m) return;
      ajout(r, 'question', masque.rendre(m[0]) || m[0], r.action === 'replace' && fr ? masque.rendre(masque.m.replace(new RegExp(r.re.source, r.re.flags + 'g'), r.remplace)) : null);
    } else if (r.champ === 'answer') {
      if (p.answer == null) return;                         // réponse non établie : non vérifié, jamais validé
      var a = String(p.answer).match(r.re); if (a) ajout(r, 'answer', a[0] || '(vide)');
    }
  });
  regles.forEach(function (r) {                              // structurées ensuite (coh-005 dépend des renvois trouvés)
    if (r.champ !== 'structured' || r.formats.indexOf(p.type) < 0 || (SQLQ_EXCEPTIONS_[r.id] && SQLQ_EXCEPTIONS_[r.id](p, masque))) return;
    if (SQLQ_STRUCT_[r.id](p, deja, ctx14)) ajout(r, 'structured', p.question);
  });
  // agr-008 et agr-009 sur le même « quel » : même accord. Les deux constats restent (recettes des deux lots),
  // agr-009 est marqué doublon et n'est pas compté : un seul accord à afficher.
  if (deja['agr-008'] && deja['agr-009']) out.forEach(function (c) { if (c.id === 'agr-009') c.doublon = 'agr-008'; });
  // un repère « (bonne réponse) » allonge le choix : coh-007 (choix trop long) n'est alors qu'une conséquence de dis-007.
  if (deja['dis-007'] && deja['coh-007']) out.forEach(function (c) { if (c.id === 'coh-007') c.doublon = 'dis-007'; });
  // dis-016 reprend exactement le seuil de coh-007 : un seul constat compté.
  if (deja['coh-007'] && deja['dis-016']) out.forEach(function (c) { if (c.id === 'dis-016') c.doublon = 'coh-007'; });
  // num-002 : suspects() ne repère la tolérance trop grande que pour une valeur non nulle
  if (deja['num-002'] && /^-?0*(?:[.,]0*)?$/.test(String(p.answer || '').trim())) out.forEach(function (c) { if (c.id === 'num-002') delete c.deja; });
  sqkDoublons12_(out);                                     // sqk-002 : doublon d'une règle exp-* qui a signalé le même résultat
  return out;
}

/* quiz normalisé → observations (rien n'est refusé ni réécrit) */
function sqlqObserver_(questions, d) {
  var t0 = Date.now(), R = sqlqRegles_(SQLQ_REGLES_, SQLQ_STRUCT_), constats = [], hors = 0, partielles = 0;
  var champ9 = { G: 'trous', A: 'paires', C: 'categories', O: 'ordre', X: 'mots', E: 'legendes', Z: 'zone', P: 'phrase' };
  var isole14 = sqlqTon14_(questions);   // lot 014 : ton du quiz (agr-010)
  var R9 = R.regles.filter(function (r) { return r.id === 'clq-001' || SQLQ_IDS9_.indexOf(r.id) >= 0; });
  var R10 = R.regles.filter(function (r) { return SQLQ_IDS10_.indexOf(r.id) >= 0 || SQLQ_IDS11_.indexOf(r.id) >= 0; });   // E, Z, P : lots 010 et 011
  (questions || []).forEach(function (q, i) {
    var p = sqlqAdapter_(q, d); if (!p) { hors++; return; }
    if (p.contexte !== 'connu') {
      // G, A, C, O, X : règles du lot 009 seules ; E, Z, P : règles du lot 010 seules, si le champ dédié est complet ; la question reste hors périmètre (jamais validée)
      hors++; if (!champ9[p.type] || !p[champ9[p.type]]) return;
      partielles++; sqlqInspecter_(p, 'EZP'.indexOf(p.type) >= 0 ? R10 : R9).forEach(function (c) { c.i = i; constats.push(c); }); return;
    }
    sqlqInspecter_(p, R.regles, { dire: !!(q.dire || (Array.isArray(q.notes) && q.notes.length)), isole: isole14 }).forEach(function (c) { c.i = i; constats.push(c); });
  });
  var compte = { info: 0, review: 0, block: 0 }; constats.forEach(function (c) { if (!c.doublon) compte[c.gravite]++; });
  return { v: SQLQ_V_, regles: R.regles.length, refusees: R.erreurs, examinees: (questions || []).length - hors, horsPerimetre: hors, partielles: partielles, compte: compte, totalConstats: constats.length, tronque: constats.length > 200, constats: constats.slice(0, 200), ms: Date.now() - t0 };
}
