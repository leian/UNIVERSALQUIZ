// Recette de Claude du lot SQGE-003 v0.3 (hors tests/test.mjs : prototype du lot, non intégré tel quel).
// Usage : node construire.mjs && node tests/sqge/recette-003.mjs
// Le vrai exerciceR_ (bloc R-DEBUT … R-FIN de moteur/commun/moteur-quiz.js) est injecté : aucune copie du calcul.
// Rejeu des 552 cas, sans R, déterminisme, oracle du lot + oracle de Claude (formulation R, unités, distracteurs
// nommés), tous les domaines par couple et format, capacités, graines voisines, classes, identité catalogue/schéma
// embarqués ↔ fichiers, enums uniques, empreinte du référentiel sur les octets, même exerciceR_ que build/Code.gs,
// vrai parseur (construireQuiz_ + SQLQ), vraie correction (MoteurQuiz.comparer : unités acceptées/refusées),
// référentiel SQKE côté navigateur, rectangles stricts. CC BY-NC 4.0 — SoccaQuiz (leian).
import { readFileSync } from 'fs'; import vm from 'vm'; import { createHash } from 'crypto';
import { join, dirname } from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), S = join(R, 'connaissances', 'sqge');
const lire = f => readFileSync(f, 'utf8'), json = f => JSON.parse(lire(join(S, f)));
const P = await import(pathToFileURL(join(S, 'prototype-003.mjs')).href);
const { oracle } = await import(pathToFileURL(join(S, 'oracle-003.mjs')).href);
const tests = json('tests-003.json'), MODELES = json('modeles-003.json'), SCHEMA = json('schema-modeles-003.json');
const V = 3;
const moteur = lire(join(R, 'moteur', 'commun', 'moteur-quiz.js'));
const blocR = moteur.slice(moteur.indexOf('/*R-DEBUT*/'), moteur.indexOf('/*R-FIN*/'));
const exerciceR = new Function(blocR + '\nreturn exerciceR_;')();
const gen = d => P.sqgeGenerer(d, exerciceR);
const out = {};
const enumsDoublons = s => { const d = []; (function v(x, c) { if (!x || typeof x !== 'object') return;
  if (Array.isArray(x.enum) && new Set(x.enum).size !== x.enum.length) d.push(c); for (const k of Object.keys(x)) v(x[k], c + '/' + k); })(s, ''); return d; };

// 1. rejeu des 552 cas
const ko = []; let n = 0;
for (const t of tests) { n++; let bon;
  if (t.type === 'distracteur') { const [a, b] = t.parametres, m = MODELES.modeles.find(x => x.id === t.modele);
    bon = m.distracteurs.includes(t.regle) && P.leurres(t.modele, a, b, t.reponse)[m.distracteurs.indexOf(t.regle)] === t.attendu; }
  else if (t.type === 'catalogue') { const c = JSON.parse(JSON.stringify(P.CATALOGUE)), { index, champ, valeur } = t.mutation;
    c.modeles[index][champ] = valeur; const r = P.sqgeGenerer({ modele: 'maths-multiplication', version: V, format: 'Q', nombre: 1, graine: 1 }, exerciceR, c);
    bon = P.valideCatalogue(c) === t.attendu && (t.attendu ? r.statut === 'candidat' : r.raison === 'catalogue'); }
  else if (t.type === 'schema') bon = (enumsDoublons(P.SCHEMA).length === 0) === t.attendu;
  else { const r = gen(t.demande), a = t.attendu;
    bon = r.statut === a.statut && r.raison === a.raison && JSON.stringify(r.instantane) === JSON.stringify(a.instantane)
      && JSON.stringify(r.exercices.map(e => e.ligne)) === JSON.stringify(a.lignes) && r.exercices.every(e => e.graine === t.demande.graine); }
  if (!bon) ko.push(t.id); }
out.rejeu = { ok: n - ko.length, total: n, ko };
// 2. réutilisation de exerciceR_ : sans R → refus pour les 4 modèles R ; R falsifié (autre consigne) → refus ; appels comptés
const MR = P.CATALOGUE.modeles.filter(m => m.source.startsWith('R:'));
out.sansR = Object.fromEntries(MR.map(m => [m.id, P.sqgeGenerer({ modele: m.id, version: V, format: 'N', nombre: 1, graine: 1 }).raison]));
out.Rfalsifie = Object.fromEntries(MR.map(m => [m.id, P.sqgeGenerer({ modele: m.id, version: V, format: 'N', nombre: 1, graine: 1 },
  (t, p, h) => { const q = exerciceR(t, p, h); return Object.assign({}, q, { q: q.q.replace('Calcule : ', 'Calcule vite : ') }); }).raison]));
out.appelsR = Object.fromEntries(MR.map(m => { const types = []; P.sqgeGenerer({ modele: m.id, version: V, format: 'Q', nombre: 7, graine: 3 }, (t, p, h) => { types.push(t); return exerciceR(t, p, h); });
  return [m.id, types.length + '×' + [...new Set(types)].join()]; }));
// même exerciceR_ que celui recopié dans build/Code.gs (même source, même sortie sur tous les couples 2-30)
const ctx = { console }; vm.createContext(ctx); vm.runInContext(lire(join(R, 'build', 'Code.gs')), ctx);
const exerciceRGs = vm.runInContext('exerciceR_', ctx);
let diffGs = 0; for (const t of ['addition', 'soustraction', 'multiplication', 'division']) for (let a = 2; a <= 30; a++) for (let b = 2; b <= 30; b++) {
  const f = () => { const p = [a, b]; let j = 0; return () => p[j++]; }; if (JSON.stringify(exerciceR(t, '2-30', f())) !== JSON.stringify(exerciceRGs(t, '2-30', f()))) diffGs++; }
out.exerciceRCodeGs = { ecarts: diffGs };
// 3. déterminisme
out.determinisme = tests.filter(t => t.demande).every(t => JSON.stringify(gen(t.demande)) === JSON.stringify(gen(t.demande)));
// 4. oracle du lot + oracle de Claude (écrit sans le prototype : formulation de R, unité, explication, distracteurs nommés)
const fr = k => String(k).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const oraC = l => { const c = l.split('|'), [f, q, rep] = c; let x, v, faux, u = '', exp;
  if ((x = q.match(/^Calcule : (\d+) ([+−×÷]) (\d+)$/))) { const a = +x[1], b = +x[3];
    if (x[2] === '+') { v = a + b; faux = [a * b, a, 2 * a, v + 1]; }
    else if (x[2] === '−') { if (a < b) return false; v = a - b; faux = [a + b, a, v + 1]; }
    else if (x[2] === '×') { v = a * b; faux = [a + b, v + a, v - a]; }
    else { if (a % b || a / b < 2) return false; v = a / b; faux = [a, b, v + 1, v - 1]; }
    exp = x[1] + ' ' + x[2] + ' ' + x[3] + ' = ' + fr(v) + '.'; }
  else if ((x = q.match(/^Quel est le périmètre, en cm, d’un rectangle de longueur (\d+) cm et de largeur (\d+) cm \?$/))) { const L = +x[1], lg = +x[2];
    if (L <= lg) return false; v = 2 * (L + lg); u = ' cm'; faux = [L + lg, L * lg, v - lg]; exp = 'P = 2 × (' + L + ' + ' + lg + ') = ' + v + ' cm.'; }
  else if ((x = q.match(/^Quelle est l’aire, en cm², d’un rectangle de longueur (\d+) cm et de largeur (\d+) cm \?$/))) { const L = +x[1], lg = +x[2];
    if (L <= lg) return false; v = L * lg; u = ' cm²'; faux = [2 * (L + lg), L + lg, v + lg]; exp = 'A = ' + L + ' × ' + lg + ' = ' + v + ' cm².'; }
  else if ((x = q.match(/^Calcule la moitié de (\d+)\.$/))) { const a = +x[1]; if (a % 2) return false; v = a / 2; faux = [a, 2 * a, v + 1]; exp = a + ' ÷ 2 = ' + v + '.'; }
  else return false;
  if (c[c.length - 1] !== exp) return false;
  if (f === 'N') return c.length === 5 && rep === v + u && c[3] === '0';
  const ch = [c[3], c[4]];   // QCM : choix sans unité, distracteurs nommés, distincts, ≥ 0, ≠ solution
  return f === 'Q' && c.length === 6 && rep === String(v) && ch.every(y => /^\d+$/.test(y) && faux.includes(+y) && +y !== v) && ch[0] !== ch[1]; };
const lignesDe = d => (gen(d).exercices || []).map(e => e.ligne);
const toutes = []; for (const t of tests.filter(t => t.demande)) toutes.push(...lignesDe(t.demande));
out.oracles = { lignes: toutes.length, oracleLot: toutes.filter(l => !oracle(l)), oracleClaude: toutes.filter(l => !oraC(l)) };
// l'oracle de Claude refuse bien les lignes fausses (sondes)
out.sondesRefusees = ['N|Calcule : 3 × 7|22|0|3 × 7 = 22.', 'N|Quel est le périmètre, en cm, d’un rectangle de longueur 5 cm et de largeur 3 cm ?|16|0|P = 2 × (5 + 3) = 16 cm.',
  'N|Quel est le périmètre, en cm, d’un rectangle de longueur 4 cm et de largeur 4 cm ?|16 cm|0|P = 2 × (4 + 4) = 16 cm.', 'Q|Calcule : 9 − 4|5|13|5|9 − 4 = 5.',
  'Q|Calcule : 12 ÷ 3|4|7|8|12 ÷ 3 = 4.'].map(l => !oraC(l) && !oracle(l));
// 5. exhaustif : couverture de chaque couple dans chaque format (deux oracles) et capacité exacte pour chaque paire de bornes
const tailleDom = (m, a, b) => { const k = b - a + 1; if (k <= 0) return 0;
  return m.capacite === 'pairs' ? Array.from({ length: k }, (_, i) => a + i).filter(x => x % 2 === 0).length : m.capacite === 'carre' ? k * k : m.capacite === 'triangulaire-stricte' ? k * (k - 1) / 2 : k * (k + 1) / 2; };
out.exhaustif = {}; let ctl = 0;
for (const m of P.CATALOGUE.modeles) for (const f of m.formats) { const lo = m.parametres.min.min, hi = m.parametres.max.max, cap = tailleDom(m, lo, hi);
  const vus = new Set(); let faux = 0, g = 0;
  for (; vus.size < cap && g < 20000; g++) for (const e of gen({ modele: m.id, version: V, format: f, nombre: Math.min(20, cap), graine: g }).exercices) {
    ctl++; vus.add(e.parametres.join(',')); if (!oracle(e.ligne) || !oraC(e.ligne)) faux++; }
  const cap2 = [];
  for (let a = lo; a <= hi; a++) for (let b = a; b <= hi; b++) { const k = tailleDom(m, a, b);
    if (!k) { if (gen({ modele: m.id, version: V, format: f, nombre: 1, graine: 1, min: a, max: b }).raison !== 'capacite') cap2.push('vide ' + a + ',' + b); continue; }
    if (k > 20) continue;
    const r = gen({ modele: m.id, version: V, format: f, nombre: k, graine: a * 31 + b, min: a, max: b }); ctl++;
    if (r.statut !== 'candidat' || new Set(r.exercices.map(e => e.ligne)).size !== k || r.exercices.some(e => !oracle(e.ligne) || !oraC(e.ligne))) cap2.push(a + ',' + b + ':' + r.raison);
    if (k < 20 && gen({ modele: m.id, version: V, format: f, nombre: k + 1, graine: 7, min: a, max: b }).raison !== 'capacite') cap2.push('capacité ' + a + ',' + b); }
  out.exhaustif[m.id + '/' + f] = { domaine: cap, couverts: vus.size, graines: g, faux, ecartsCapacite: cap2 }; }
out.exhaustif.controles = ctl;
// 6. graines voisines : tous les modèles, graines 0-99 et 1000-1099, première consigne et suite de 5
out.grainesVoisines = {};
for (const m of P.CATALOGUE.modeles) { const prem = g => gen({ modele: m.id, version: V, format: 'N', nombre: 5, graine: g }).exercices;
  const w = base => { const e = Array.from({ length: 100 }, (_, i) => prem(base + i));
    return [new Set(e.map(x => x[0].ligne)).size, new Set(e.map(x => x.map(y => y.ligne).join())).size]; };
  out.grainesVoisines[m.id] = { capacite: tailleDom(m, m.parametres.min.min, m.parametres.max.max), '0-99': w(0), '1000-1099': w(1000) }; }
// 7. classe facultative : bornes de la classe, refus d'une classe absente ou inconnue, valeurs explicites prioritaires, domaine global
const cl = { acceptees: 0, ecarts: [] };
for (const m of P.CATALOGUE.modeles) { for (const c of m.classes) { const k = Math.min(20, tailleDom(m, c.min, c.max));
    const r = gen({ modele: m.id, version: V, format: 'N', nombre: k, graine: 11, classe: c.classe });
    const dans = r.statut === 'candidat' && r.exercices.length === k && r.exercices.every(e => e.parametres.every(p => p >= c.min && p <= c.max));
    if (dans) cl.acceptees++; else cl.ecarts.push(m.id + '/' + c.classe + ':' + r.raison);
    const e = gen({ modele: m.id, version: V, format: 'N', nombre: 1, graine: 11, classe: c.classe, min: m.parametres.min.min, max: m.parametres.max.max });
    if (e.statut !== 'candidat') cl.ecarts.push('explicite ' + m.id + '/' + c.classe);
    if (gen({ modele: m.id, version: V, format: 'N', nombre: 1, graine: 11, classe: c.classe, max: m.parametres.max.max + 1 }).raison !== 'bornes') cl.ecarts.push('hors domaine ' + m.id); }
  for (const c of ['CP', 'CE1', 'CE2', 'CM1', 'CM2', '6e', 'ce1', ''].filter(c => !m.classes.some(x => x.classe === c)))
    if (gen({ modele: m.id, version: V, format: 'N', nombre: 1, graine: 11, classe: c }).raison !== 'classe') cl.ecarts.push('refus ' + m.id + '/' + c); }
cl.tableau = Object.fromEntries(P.CATALOGUE.modeles.map(m => [m.id, m.classes.map(c => c.classe + ' ' + c.min + '-' + c.max).join(', ')]));
out.classes = cl;
// 8. une seule source : catalogue et schéma embarqués = fichiers du lot ; enums uniques ; empreinte du référentiel
out.identite = { catalogue: JSON.stringify(P.CATALOGUE) === JSON.stringify(MODELES), schema: JSON.stringify(P.SCHEMA) === JSON.stringify(SCHEMA), fichierValide: P.valideCatalogue(MODELES) };
out.enumDoublons = enumsDoublons(SCHEMA);
const sha = createHash('sha256').update(readFileSync(join(R, 'docs', 'connaissances', 'referentiel.json'))).digest('hex');
out.referentielSha = { depot: sha, lot: P.INSTANTANE.referentiel, egal: sha === P.INSTANTANE.referentiel };
// 9. vrai parseur, contrôles de création et SQLQ
const construire = vm.runInContext('construireQuiz_', ctx);
const parTest = [], constats = {}, exConstats = {}, ecarts = [];
const quizDe = l => 'T|Essai SQGE|x|maths|🧪|🔬\n' + l.join('\n');
for (const t of tests.filter(t => t.demande && t.attendu.statut === 'candidat' && t.attendu.lignes.length === 10)) {
  const q = construire(quizDe(t.attendu.lignes)); parTest.push([t.id, q.nb, q.jouables]);
  if (q.nb !== 10 || (q.avert || []).length) ecarts.push(t.id + ' nb=' + q.nb + ' ' + JSON.stringify(q.avert || q.erreur));
  (q.sqlq && q.sqlq.constats || []).forEach(x => { constats[x.id] = (constats[x.id] || 0) + 1; exConstats[x.id] = exConstats[x.id] || x; }); }
out.parseur = { quiz: parTest.length, tousA10: !ecarts.length, ecarts: ecarts.slice(0, 5), jouablesMin: Math.min(...parTest.map(x => x[2] ?? 10)) };
out.sqlqConstats = constats; out.sqlqExemples = exConstats;
// 10. vraie correction : questions N rectangle rendues par le parseur, puis MoteurQuiz.comparer (moteur chargé tel quel)
const noop = () => {}, el = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : el, apply: () => el, construct: () => el });
const cm = { console, setTimeout, clearTimeout, localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, navigator: { userAgent: 'node' }, document: el, location: { href: 'about:blank', search: '' }, addEventListener: noop };
cm.window = cm; vm.createContext(cm); vm.runInContext(moteur, cm);
const nRect = [...new Set(toutes.filter(l => /^N\|Quel(le)? est (le périmètre|l’aire)/.test(l)))];
const nP = nRect.filter(l => /périmètre/.test(l)), nA = nRect.filter(l => /aire/.test(l));
const qr = construire(quizDe(nP.slice(0, 20).concat(nA.slice(0, 20))));
const qsR = JSON.parse(qr.html.match(/"questions":\s*(\[.*?\])\s*[,}]/s)[1]);
const corr = { questions: qsR.length, sansUnite: 0, ecarts: [] };
for (const q of qsR) { const u = q.unit, v = q.a, aut = u === 'cm' ? 'cm²' : 'cm', Q = Object.assign({ mat: 'maths', langue: 'fr-FR' }, q);
  if (!u) { corr.sansUnite++; continue; }
  const att = { [v]: 1, [v + ' ' + u]: 1, [v + ' m']: 0, [v + ' ' + aut]: 0, [(v + 1) + ' ' + u]: 0, [v + ' mm']: 0 };
  for (const [s, b] of Object.entries(att)) if (cm.MoteurQuiz.comparer([String(v)], s, Q) !== b) corr.ecarts.push(q.q.slice(0, 40) + " a=" + v + " « " + s + " » attendu " + b); }
corr.unites = [...new Set(qsR.map(q => q.unit))];
// défaut du moteur trouvé ici (hors SQGE) : egal() compare l'unité saisie ramenée à « cm2 » (nombre()) à forme(R.unit) = « cm² »
corr.defautCm2 = corr.ecarts.filter(e => / cm² » attendu 1$/.test(e)).length + ' bonnes réponses « N cm² » refusées sur ' + qsR.filter(q => q.unit === 'cm²').length;
out.correction = corr;
// 11. référentiel SQKE côté navigateur (ecartsReferentiel de page-ajouter.html, copie lue telle quelle)
const html = lire(join(R, 'src', 'page-ajouter.html')); let src = html.slice(html.indexOf('function ecartsReferentiel(quiz, ref) {')); src = src.slice(0, src.indexOf('\n  }\n') + 4);
const ecartsRef = new Function(src + '\nreturn ecartsReferentiel;')(), REF = JSON.parse(lire(join(R, 'docs', 'connaissances', 'referentiel.json')));
let signal = 0; const exSig = [];
for (const t of tests.filter(t => t.demande && t.attendu.statut === 'candidat')) { const r = ecartsRef(quizDe(t.attendu.lignes), REF) || [];
  signal += r.length; if (r.length && exSig.length < 3) exSig.push(r[0]); }
out.referentielSQKE = { signalements: signal, exemples: exSig };
// 12. rectangles stricts et choix de QCM sans unité
out.rectanglesNonStricts = toutes.filter(l => { const x = l.match(/longueur (\d+) cm et de largeur (\d+) cm/); return x && +x[1] <= +x[2]; }).length;
out.qcmAvecUnite = toutes.filter(l => /^Q\|/.test(l) && l.split('|').slice(2, 5).some(x => !/^\d+$/.test(x))).length;
console.log(JSON.stringify(out, null, 1));
