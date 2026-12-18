// SoccaQuiz (leian) — CC BY-NC 4.0
// Mesure avant / après des tolérances de correction (numéros romains, « un » cardinal, langues étrangères).
// node echanges/sqce/tolerances-moteur/mesure.mjs <arbre avant> <arbre après> [quiz.txt…]
// Chaque arbre doit être construit (node construire.mjs). Sortie : tableau des verdicts qui changent.
import {readFileSync, readdirSync} from 'node:fs';
import {charger, CODES, admis} from './charger.mjs';
const ICI = new URL('.', import.meta.url).pathname;
const [AV, AP, ...extra] = process.argv.slice(2);
if (!AV || !AP) { console.error('usage : mesure.mjs <avant> <après> [quiz.txt…]'); process.exit(2); }
const A = charger(AV), B = charger(AP);

// A. corpus inédit de la contre-expertise (57 cas, signe attendu)
const H = 'Quel roi fut guillotiné en 1793 ?', N1 = 'Mets « elle chante » à la forme négative avec ne…pas.', F1 = 'Écris au féminin pluriel « un ami ».', F2 = 'Écris au pluriel et avec l’article défini « cheval ».', BA = 'Quelle est la date de la prise de la Bastille ?';
const INEDIT = JSON.parse(readFileSync(ICI + 'inedit.json', 'utf8')).map(c => c.map(x => x === '$H' ? H : x === '$N1' ? N1 : x === '$F1' ? F1 : x === '$F2' ? F2 : x === '$B' ? BA : x));
const CTX = [
  { mat: 'sciences', qs: [['Quel animal aquatique respire par des branchies ?', 'poisson'], ['Quelle substance est toxique ?', 'poison'], ['Quelle particule négative entoure le noyau ?', 'électron'], ['Comment désigne-t-on un vote pour choisir ?', 'élection']],
    essais: [[0, 'poison', '-'], [1, 'poisson', '-'], [2, 'élection', '-'], [3, 'électron', '-'], [0, 'poisonn', '-']] },
  { mat: 'histoire', qs: [['Quel roi fut surnommé le Roi-Soleil ?', 'Louis XIV'], ['Quel roi fut guillotiné en 1793 ?', 'Louis XVI'], ['Quel roi signa l’édit de Nantes ?', 'Henri IV']], essais: [[0, 'Louis XVI', '-'], [1, 'Louis XIV', '-']] },
];
const lignesCtx = c => 'T|Essai||' + c.mat + '|🐱\n## Test\n' + c.qs.map(([q, a]) => 'S|' + q + '|' + a + '|x').join('\n');

// B. oracle de 300 essais du lot SQCE-002 v0.2 (référence exacte + 4 essais par consigne)
function oracle() {
  const out = []; let mat;
  for (const l of readFileSync(ICI + 'oracle-300.txt', 'utf8').split(/\r?\n/)) {
    if (!l || l.startsWith('#')) continue; if (l.startsWith('[')) { mat = l.slice(1, -1); continue; }
    const [q, att, ...cas] = l.split('|');
    for (const c of ['+exact:' + att.split(';')[0], ...cas]) out.push([mat, q, att, c.replace(/^[^:]*:/, ''), c[0]]);
  }
  return out;
}

// C. quiz existants : bibliothèque + fichiers donnés ; essais = réponses acceptées, autres réponses du quiz,
// chaque réponse sans accents, sans apostrophes, sans traits d'union, avec une lettre en moins ou deux lettres voisines inversées ;
// textes à trous : chaque trou avec les mêmes variantes
function essaisQuiz(fichier) {
  const texte = readFileSync(fichier, 'utf8'); let ca, cb;
  try { ca = A.quiz(texte); cb = B.quiz(texte); } catch (e) { return { fichier, erreur: e.message }; }
  const ja = A.correcteur(ca), jb = B.correcteur(cb), res = [];
  const refs = q => q.type === 'input' ? q.ans : q.type === 'qcm' ? [q.a] : [];
  const tous = ca.questions.flatMap(refs).filter(x => typeof x === 'string');
  let n = 0;
  const sansAcc = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
  const variantes = (vus, r) => {
    vus.add(r); vus.add(r.replace(/^(le|la|les|un|une|des|du)\s+|^l['’]\s*/i, ''));
    vus.add(sansAcc(r)); vus.add(r.replace(/['’]/g, '')); vus.add(r.replace(/-/g, ' '));
    for (let k = 0; k < r.length; k++) { vus.add(r.slice(0, k) + r.slice(k + 1)); if (k < r.length - 1) vus.add(r.slice(0, k) + r[k + 1] + r[k] + r.slice(k + 2)); }
  };
  // textes à trous : chaque trou jugé seul (accents exigés comme en français)
  ca.questions.forEach((qa, i) => {
    const qb = cb.questions[i];
    if (!qb || qa.type !== 'trous' || qa.texte !== qb.texte) return;
    const trous = [...String(qa.texte).matchAll(/\[([^\]]+)\]/g)].map(m => m[1].split(';').map(x => x.trim()).filter(Boolean));
    trous.forEach(reps => {
      const vus = new Set(); reps.forEach(r => variantes(vus, r));
      for (const v of vus) { if (!v.trim()) continue; n++; const a = ja.trou(qa, reps, v), b = jb.trou(qb, reps, v); if (admis(a) !== admis(b)) res.push(['trou', String(qa.texte).slice(0, 60), reps.join(';'), v, CODES[a], CODES[b]]); }
    });
  });
  ca.questions.forEach((qa, i) => {
    const qb = cb.questions[i];
    if (!qb || qa.q !== qb.q || !refs(qa).length) return;
    const vus = new Set();
    for (const r of [...refs(qa), ...refs(qb)]) variantes(vus, r);
    tous.forEach(x => vus.add(x));
    for (const v of vus) { if (!v.trim()) continue; n++; const a = ja(qa, v), b = jb(qb, v); if (admis(a) !== admis(b)) res.push([qa.type, qa.q, refs(qb).join(';'), v, CODES[a], CODES[b]]); }
  });
  return { fichier, n, res };
}

const ligne = x => '| ' + x.map(y => String(y).replace(/\|/g, '/').slice(0, 70)).join(' | ') + ' |';
function corpus(nom, cas, quizDe) {
  let n = 0, fpA = 0, fpB = 0, fnA = 0, fnB = 0; const ch = [];
  for (const c of cas) {
    const { mat, q, att, val, s, qa, qb, ja, jb } = quizDe(c);
    const a = ja(qa, val), b = jb(qb, val); n++;
    if (s === '-' && admis(a)) fpA++; if (s === '-' && admis(b)) fpB++; if (s === '+' && !admis(a)) fnA++; if (s === '+' && !admis(b)) fnB++;
    if (admis(a) !== admis(b) || a !== b) ch.push([mat, q, att, val, s, CODES[a], CODES[b]]);
  }
  console.log(`\n### ${nom}\n\n${n} essais. Acceptés à tort (FP) : ${fpA} → ${fpB}. Refusés à tort (FN) : ${fnA} → ${fnB}. Verdicts changés : ${ch.length}.\n`);
  if (ch.length) { console.log('| matière | consigne | référence | saisie | oracle | avant | après |\n|---|---|---|---|---|---|---|'); ch.forEach(x => console.log(ligne(x))); }
  return { n, fpA, fpB, fnA, fnB, ch: ch.length };
}
const seul = ([mat, q, att, val, s]) => { const a = A.seule(mat, q, att), b = B.seule(mat, q, att); return { mat, q, att, val, s, qa: a.q, qb: b.q, ja: a.juger, jb: b.juger }; };
const bilan = {};
bilan.inedit = corpus('A. Corpus inédit de la contre-expertise', [...INEDIT, ...CTX.flatMap(c => c.essais.map(e => ({ c, e })))], x => {
  if (Array.isArray(x)) return seul(x);
  const { c, e: [i, val, s] } = x, ca = A.quiz(lignesCtx(c)), cb = B.quiz(lignesCtx(c));
  return { mat: c.mat + '*', q: c.qs[i][0], att: c.qs[i][1], val, s, qa: ca.questions[i], qb: cb.questions[i], ja: A.correcteur(ca), jb: B.correcteur(cb) };
});
bilan.oracle = corpus('B. Oracle de 300 essais (SQCE-002 v0.2)', oracle(), seul);

const fichiers = [...readdirSync(AP + '/docs/bibliotheque').filter(f => f.endsWith('.txt')).map(f => AP + '/docs/bibliotheque/' + f), ...extra];
console.log(`\n### C. Quiz existants (${fichiers.length} fichiers)\n`);
let total = 0, changes = 0;
for (const f of fichiers) {
  const r = essaisQuiz(f);
  if (r.erreur) { console.log(`- ${f.split('/').pop()} : non construit (${r.erreur})`); continue; }
  total += r.n; changes += r.res.length;
  console.log(`- ${f.split('/').pop()} : ${r.n} essais, ${r.res.length} verdict(s) changé(s)`);
  r.res.forEach(x => console.log('  ' + ligne(x)));
}
console.log(`\nTotal quiz existants : ${total} essais, ${changes} verdict(s) changé(s).`);
bilan.existants = { n: total, ch: changes };
console.log('\n' + JSON.stringify(bilan));
