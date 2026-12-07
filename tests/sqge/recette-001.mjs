// Recette de Claude du lot SQGE-001 (hors tests/test.mjs : prototype non intégré).
// Usage : node construire.mjs && node tests/sqge/recette-001.mjs
// Rejeu des 44 cas, déterminisme, oracle indépendant (relit la consigne), tous les domaines des 4 modèles,
// graines voisines, vrai parseur (construireQuiz_ : contrôles de création + SQLQ). CC BY-NC 4.0 — SoccaQuiz (leian).
import { readFileSync } from 'fs'; import vm from 'vm'; import { join, dirname } from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const proto = pathToFileURL(join(R, 'connaissances', 'sqge', 'prototype-001.mjs')).href, testsF = join(R, 'connaissances', 'sqge', 'tests-001.json'), codeF = join(R, 'build', 'Code.gs');
const { sqgeGenerer, SQGE_MODELES } = await import(proto);
const tests = JSON.parse(readFileSync(testsF, 'utf8'));
const out = {};
// 1. rejeu
let ok = 0, ko = [];
for (const t of tests) { const r = sqgeGenerer(t.demande), a = t.attendu;
  const bon = r.statut === a.statut && (a.statut === 'candidat' ? JSON.stringify(r.exercices.map(e => e.ligne)) === JSON.stringify(a.lignes) : r.raison === a.raison);
  bon ? ok++ : ko.push(t.id); }
out.rejeu = { ok, total: tests.length, ko };
// 2. déterminisme
out.determinisme = tests.every(t => JSON.stringify(sqgeGenerer(t.demande)) === JSON.stringify(sqgeGenerer(t.demande)));
// 3. oracle indépendant (relit la ligne, recalcule depuis le texte de la consigne)
const ora = (m, q) => { let x;
  if ((x = q.match(/^Combien vaut (\d+) × (\d+) \?$/))) return +x[1] * +x[2];
  if ((x = q.match(/périmètre, en cm, d'un rectangle de longueur (\d+) cm et de largeur (\d+) cm/))) return 2 * (+x[1] + +x[2]);
  if ((x = q.match(/aire, en cm², d'un rectangle de longueur (\d+) cm et de largeur (\d+) cm/))) return +x[1] * +x[2];
  if ((x = q.match(/^Combien vaut la moitié de (\d+) \?$/))) return +x[1] / 2; return NaN; };
const lignes = []; let errOra = [];
for (const t of tests.filter(t => t.attendu.statut === 'candidat')) for (const l of t.attendu.lignes) {
  const c = l.split('|'); lignes.push({ t, l, c });
  if (+c[2] !== ora(t.demande.modele, c[1])) errOra.push(l);
  if (c[0] === 'Q' && (new Set([c[2], c[3], c[4]]).size !== 3)) errOra.push('distracteurs:' + l);
  if (c[0] === 'N' && c[3] !== '0') errOra.push('tol:' + l); }
out.oracle = { lignes: lignes.length, erreurs: errOra };
// 4. exhaustif : chaque couple de chaque modèle isolé par ses bornes ([a,b] ne contient que (a,a), (a,b), (b,b))
out.exhaustif = {};
for (const m of SQGE_MODELES) for (const f of m.formats) { let n = 0; const refus = [];
  for (let a = m.min; a <= m.max; a++) for (let b = a; b <= m.max; b++) {
    if (m.id === 'maths-fraction-moitie' && (b !== a || a % 2)) continue;
    const r = sqgeGenerer({ modele: m.id, version: 1, format: f, nombre: a === b ? 1 : 3, graine: 3, min: a, max: b }); n++;
    if (r.statut !== 'candidat') refus.push(a + ',' + b + ':' + r.raison); }
  out.exhaustif[m.id + '/' + f] = { domaines: n, refus }; }
// 5. corrélation des graines voisines
const prem = g => sqgeGenerer({ modele: 'maths-multiplication', version: 1, format: 'Q', nombre: 1, graine: g }).exercices[0].ligne.split('|')[1];
const firsts = Array.from({ length: 100 }, (_, g) => prem(g));
out.grainesVoisines = { graines0a99_premiereQuestionDistincte: new Set(firsts).size, exemple: firsts.slice(0, 5) };
// 6. distracteurs « vraisemblables » : distracteur égal à l'opérande ou trivialement écartable
const triv = lignes.filter(({ c }) => c[0] === 'Q' && [c[3], c[4]].some(x => +x < 0 || x === c[2])).length;
out.distracteursTriviaux = triv;
// 7. vrai parseur, contrôles de création et SQLQ
const ctx = { console }; vm.createContext(ctx); vm.runInContext(readFileSync(codeF, 'utf8'), ctx);
const g = n => vm.runInContext(n, ctx);
const parTest = []; const constats = {}; let ecartsP = [];
for (const t of tests.filter(t => t.attendu.statut === 'candidat')) {
  const q = g('construireQuiz_')('T|Essai SQGE|x|maths|🧪|🔬\n' + t.attendu.lignes.join('\n'));
  parTest.push([t.id, q.nb, q.jouables, (q.avert || []).length]);
  if (q.nb !== 10) ecartsP.push(t.id + ' nb=' + q.nb + ' ' + JSON.stringify(q.avert || q.erreur));
  (q.sqlq && q.sqlq.constats || []).forEach(x => constats[x.id] = (constats[x.id] || 0) + 1);
}
out.parseur = { quiz: parTest.length, tousA10: !ecartsP.length, ecarts: ecartsP, jouablesMin: Math.min(...parTest.map(x => x[2] ?? 10)), avert: parTest.reduce((s, x) => s + x[3], 0) };
out.sqlqConstats = constats;
// 8. référentiel SQKE côté navigateur (ecartsReferentiel de page-ajouter.html, copie lue telle quelle) : bonne réponse = confusion connue ?
const html = readFileSync(join(R, 'src', 'page-ajouter.html'), 'utf8'); let src = html.slice(html.indexOf('function ecartsReferentiel(quiz, ref) {')); src = src.slice(0, src.indexOf('\n  }\n') + 4);
const ecarts = new Function(src + '\nreturn ecartsReferentiel;')(), REF = JSON.parse(readFileSync(join(R, 'docs', 'connaissances', 'referentiel.json'), 'utf8'));
let signal = 0; const exSig = [];
for (const t of tests.filter(t => t.attendu.statut === 'candidat')) { const r = ecarts('T|x|x|maths|x|x\n' + t.attendu.lignes.join('\n'), REF) || [];
  signal += r.length; if (r.length && exSig.length < 3) exSig.push(r[0]); }
out.referentielSQKE = { signalements: signal, exemples: exSig };
console.log(JSON.stringify(out, null, 1));
