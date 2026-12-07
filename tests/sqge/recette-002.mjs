// Recette de Claude du lot SQGE-002 v0.2 (hors tests/test.mjs : prototype non intégré).
// Usage : node construire.mjs && node tests/sqge/recette-002.mjs
// Le vrai exerciceR_ (bloc R-DEBUT … R-FIN de moteur/commun/moteur-quiz.js) est injecté : aucune copie du calcul.
// Rejeu des 171 cas, déterminisme, oracle du lot + oracle de Claude, tous les domaines par couple et format,
// graines voisines (tous modèles, deux fenêtres), identité catalogue/schéma embarqués ↔ fichiers, empreinte du
// référentiel sur les octets du dépôt, vrai parseur (construireQuiz_ : contrôles de création + SQLQ), référentiel
// SQKE côté navigateur, format N (unité). CC BY-NC 4.0 — SoccaQuiz (leian).
import { readFileSync } from 'fs'; import vm from 'vm'; import { createHash } from 'crypto';
import { join, dirname } from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), S = join(R, 'connaissances', 'sqge');
const lire = f => readFileSync(f, 'utf8'), json = f => JSON.parse(lire(join(S, f)));
const P = await import(pathToFileURL(join(S, 'prototype-002.mjs')).href);
const { oracle } = await import(pathToFileURL(join(S, 'oracle-002.mjs')).href);
const tests = json('tests-002.json'), MODELES = json('modeles-002.json'), SCHEMA = json('schema-modeles-002.json');
// vrai exerciceR_, extrait du moteur
const moteur = lire(join(R, 'moteur', 'commun', 'moteur-quiz.js'));
const blocR = moteur.slice(moteur.indexOf('/*R-DEBUT*/'), moteur.indexOf('/*R-FIN*/'));
const exerciceR = new Function(blocR + '\nreturn exerciceR_;')();
const gen = d => P.sqgeGenerer(d, exerciceR);
const out = {};

// 1. rejeu des 171 cas
const ko = []; let n = 0;
for (const t of tests) { n++; let bon;
  if (t.type === 'distracteur') { const [a, b] = t.parametres, m = MODELES.modeles.find(x => x.id === t.modele);
    bon = P.leurres(t.modele, a, b, t.reponse)[m.distracteurs.indexOf(t.regle)] === t.attendu; }
  else if (t.type === 'catalogue') { const c = JSON.parse(JSON.stringify(P.CATALOGUE)), { index, champ, valeur } = t.mutation;
    c.modeles[index][champ] = valeur;
    bon = P.valideCatalogue(c) === t.attendu && gen(Object.assign({ modele: 'maths-multiplication', version: 2, format: 'Q', nombre: 1, graine: 1 })).statut === 'candidat'
      && P.sqgeGenerer({ modele: 'maths-multiplication', version: 2, format: 'Q', nombre: 1, graine: 1 }, exerciceR, c).raison === 'catalogue'; }
  else { const r = gen(t.demande), a = t.attendu;
    bon = r.statut === a.statut && r.raison === a.raison && JSON.stringify(r.instantane) === JSON.stringify(a.instantane)
      && JSON.stringify(r.exercices.map(e => e.ligne)) === JSON.stringify(a.lignes) && r.exercices.every(e => e.graine === t.demande.graine); }
  if (!bon) ko.push(t.id); }
out.rejeu = { ok: n - ko.length, total: n, ko };
// sans exerciceR_ injecté : refus explicite, jamais d'imitation
out.sansR = P.sqgeGenerer({ modele: 'maths-multiplication', version: 2, format: 'Q', nombre: 1, graine: 1 }).raison;
// 2. déterminisme
out.determinisme = tests.filter(t => t.demande).every(t => JSON.stringify(gen(t.demande)) === JSON.stringify(gen(t.demande)));
// 3. oracles (celui du lot, et celui de Claude qui relit aussi les distracteurs nommés)
const lignesDe = d => (gen(d).exercices || []).map(e => e.ligne);
const oraC = l => { const c = l.split('|'); let x, v, f;
  if ((x = c[1].match(/^Calcule : (\d+) × (\d+)$/))) { v = x[1] * x[2]; f = [+x[1] + +x[2], v + +x[1], v - +x[1]]; }
  else if ((x = c[1].match(/rectangle de longueur (\d+) cm et de largeur (\d+) cm/))) { const L = +x[1], l = +x[2];
    if (L < l) return false; if (/périmètre/.test(c[1])) { v = 2 * (L + l); f = [L + l, L * l, v - l]; } else { v = L * l; f = [2 * (L + l), L + l, v + l]; } }
  else if ((x = c[1].match(/^Calcule la moitié de (\d+)\.$/))) { v = x[1] / 2; f = [+x[1], 2 * x[1], v + 1]; }
  else return false;
  if (+c[2] !== v) return false;
  return c[0] === 'N' || [c[3], c[4]].every(y => f.includes(+y) && +y !== v && +y >= 0); };
const toutes = []; for (const t of tests.filter(t => t.demande)) toutes.push(...lignesDe(t.demande));
out.oracles = { lignes: toutes.length, oracleLot: toutes.filter(l => !oracle(l)), oracleClaude: toutes.filter(l => !oraC(l)) };
// 4. exhaustif. a) couverture : graines successives sur le domaine complet jusqu'à avoir produit chaque couple
// (ou nombre pair) de chaque modèle dans chaque format, chaque ligne relue par les deux oracles ;
// b) capacité : pour chaque paire de bornes [a, b], la taille exacte du domaine est servie sans doublon, une de plus = refus « capacite »
const tailleDom = (m, a, b) => { const k = b - a + 1; return m.capacite === 'pairs' ? Array.from({ length: k }, (_, i) => a + i).filter(x => x % 2 === 0).length : m.capacite === 'carre' ? k * k : k * (k + 1) / 2; };
out.exhaustif = {}; let ctl = 0;
for (const m of P.CATALOGUE.modeles) for (const f of m.formats) { const lo = m.parametres.min.min, hi = m.parametres.max.max, cap = tailleDom(m, lo, hi);
  const vus = new Set(), faux = []; let g = 0;
  for (; vus.size < cap && g < 20000; g++) for (const e of gen({ modele: m.id, version: 2, format: f, nombre: Math.min(20, cap), graine: g }).exercices) {
    ctl++; vus.add(e.parametres.join(',')); if (!oracle(e.ligne) || !oraC(e.ligne)) faux.push(e.ligne); }
  const cap2 = [];
  for (let a = lo; a <= hi; a++) for (let b = a; b <= hi; b++) { const k = tailleDom(m, a, b); if (!k || k > 20) continue;
    const r = gen({ modele: m.id, version: 2, format: f, nombre: k, graine: a * 31 + b, min: a, max: b }); ctl++;
    if (r.statut !== 'candidat' || new Set(r.exercices.map(e => e.ligne)).size !== k || r.exercices.some(e => !oracle(e.ligne) || !oraC(e.ligne))) cap2.push(a + ',' + b + ':' + r.raison);
    if (k < 20 && gen({ modele: m.id, version: 2, format: f, nombre: k + 1, graine: 7, min: a, max: b }).raison !== 'capacite') cap2.push('capacité ' + a + ',' + b); }
  out.exhaustif[m.id + '/' + f] = { domaine: cap, couverts: vus.size, graines: g, faux: faux.length, ecartsCapacite: cap2 }; }
out.exhaustif.controles = ctl;
// 5. graines voisines : tous les modèles, graines 0-99 et 1000-1099, première consigne et suite de 5
out.grainesVoisines = {};
for (const m of P.CATALOGUE.modeles) { const prem = g => gen({ modele: m.id, version: 2, format: 'N', nombre: 5, graine: g }).exercices;
  const cap = tailleDom(m, m.parametres.min.min, m.parametres.max.max);
  const w = base => { const e = Array.from({ length: 100 }, (_, i) => prem(base + i));
    return [new Set(e.map(x => x[0].ligne)).size, new Set(e.map(x => x.map(y => y.ligne).join())).size]; };
  out.grainesVoisines[m.id] = { capacite: cap, '0-99': w(0), '1000-1099': w(1000) }; }
// même première question pour g et g + capacité (structure de la permutation fixe)
out.periodePremiere = gen({ modele: 'maths-multiplication', version: 2, format: 'N', nombre: 1, graine: 5 }).exercices[0].ligne === gen({ modele: 'maths-multiplication', version: 2, format: 'N', nombre: 1, graine: 126 }).exercices[0].ligne;
// 6. une seule source : catalogue et schéma embarqués = fichiers du lot
out.identite = { catalogue: JSON.stringify(P.CATALOGUE) === JSON.stringify(MODELES), schema: JSON.stringify(P.SCHEMA) === JSON.stringify(SCHEMA), fichierValide: P.valideCatalogue(MODELES) };
// doublons dans les enum du schéma
out.enumDoublons = []; (function v(s, chemin) { if (!s || typeof s !== 'object') return; if (Array.isArray(s.enum) && new Set(s.enum).size !== s.enum.length) out.enumDoublons.push(chemin);
  for (const k of Object.keys(s)) v(s[k], chemin + '/' + k); })(SCHEMA, '');
// 7. empreinte du référentiel sur les octets du dépôt
const sha = createHash('sha256').update(readFileSync(join(R, 'docs', 'connaissances', 'referentiel.json'))).digest('hex');
out.referentielSha = { depot: sha, lot: P.INSTANTANE.referentiel, egal: sha === P.INSTANTANE.referentiel };
// 8. vrai parseur, contrôles de création et SQLQ
const ctx = { console }; vm.createContext(ctx); vm.runInContext(lire(join(R, 'build', 'Code.gs')), ctx);
const construire = vm.runInContext('construireQuiz_', ctx);
const parTest = [], constats = {}, exConstats = {}, ecarts = [];
const quizDe = l => 'T|Essai SQGE|x|maths|🧪|🔬\n' + l.join('\n');
for (const t of tests.filter(t => t.demande && t.attendu.statut === 'candidat' && t.attendu.lignes.length === 10)) {
  const q = construire(quizDe(t.attendu.lignes)); parTest.push([t.id, q.nb, q.jouables]);
  if (q.nb !== 10 || (q.avert || []).length) ecarts.push(t.id + ' nb=' + q.nb + ' ' + JSON.stringify(q.avert || q.erreur));
  (q.sqlq && q.sqlq.constats || []).forEach(x => { constats[x.id] = (constats[x.id] || 0) + 1; exConstats[x.id] = exConstats[x.id] || x; }); }
out.parseur = { quiz: parTest.length, tousA10: !ecarts.length, ecarts, jouablesMin: Math.min(...parTest.map(x => x[2] ?? 10)) };
out.sqlqConstats = constats; out.sqlqExemples = exConstats;
// format N : unité portée par la valeur (« 16 cm ») → q.unit, que la correction du moteur exige (egal : R.unit)
const nSansL = toutes.filter(l => /^N\|Quel(le)? (est le périmètre|est l’aire)/.test(l)).slice(0, 4);
const nSans = construire(quizDe(nSansL)), nAvec = construire(quizDe(nSansL.map(l => { const c = l.split('|'); c[2] += /aire/.test(c[1]) ? ' cm²' : ' cm'; return c.join('|'); })));
const qs = r => !r.html ? JSON.stringify(r).slice(0, 300) : JSON.parse(r.html.match(/"questions":\s*(\[.*?\])\s*[,}]/s)[1]).map(q => ({ a: q.a, unit: q.unit || null }));
out.formatN = { sansUnite: qs(nSans), avecUnite: qs(nAvec), avertAvecUnite: nAvec.avert };
// 9. référentiel SQKE côté navigateur (ecartsReferentiel de page-ajouter.html, copie lue telle quelle)
const html = lire(join(R, 'src', 'page-ajouter.html')); let src = html.slice(html.indexOf('function ecartsReferentiel(quiz, ref) {')); src = src.slice(0, src.indexOf('\n  }\n') + 4);
const ecartsRef = new Function(src + '\nreturn ecartsReferentiel;')(), REF = JSON.parse(lire(join(R, 'docs', 'connaissances', 'referentiel.json')));
let signal = 0; const exSig = [];
for (const t of tests.filter(t => t.demande && t.attendu.statut === 'candidat')) { const r = ecartsRef(quizDe(t.attendu.lignes), REF) || [];
  signal += r.length; if (r.length && exSig.length < 3) exSig.push(r[0]); }
out.referentielSQKE = { signalements: signal, exemples: exSig };
// 10. carrés présentés comme rectangles (longueur = largeur)
out.rectanglesCarres = toutes.filter(l => { const x = l.match(/longueur (\d+) cm et de largeur (\d+) cm/); return x && x[1] === x[2]; }).length;
console.log(JSON.stringify(out, null, 1));
