// SoccaQuiz (leian) — CC BY-NC 4.0
// Charge le vrai serveur (build/Code.gs) et la vraie correction du moteur (moteur-quiz.js) d'un arbre donné.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
export function charger(racine) {
  const ctx = {}; vm.runInNewContext(readFileSync(racine + '/build/Code.gs', 'utf8'), ctx);
  const src = readFileSync(racine + '/moteur/commun/moteur-quiz.js', 'utf8');
  const bloc = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('bloc ' + a); return src.slice(i, j); };
  const fabrique = Function('C', bloc('const SIGNES =', 'const FAMILLES_SYMB =') + bloc('const UNIT_FR =', 'function attendu(q)') + ';const f = (q, v) => bonneSaisie(q, v); f.trou = (q, reps, v) => comparer(reps, v, regles(q)); return f');
  // quiz créé par le vrai serveur → configuration lue par le moteur
  const quiz = texte => {
    const r = ctx.construireQuiz_(texte);
    if (r.erreur) throw new Error(r.erreur);
    const m = r.html.match(/MoteurQuiz\.lancer\(([\s\S]*)\);\n<\/script>/);
    return JSON.parse(m[1]);
  };
  const correcteur = cfg => fabrique(cfg);
  // une question seule : complétée par 3 V|… neutres (le serveur exige 3 questions jouables)
  const BOURRE = '\n## Bourrage\nV|Le ciel est bleu.|V|x\nV|L’eau mouille.|V|x\nV|Le feu brûle.|V|x';
  const seule = (mat, q, att, titre) => { const cfg = quiz('T|' + (titre || 'Essai') + '||' + mat + '|🐱\n## Test\nS|' + q + '|' + att + '|' + BOURRE); return { cfg, q: cfg.questions[0], juger: correcteur(cfg) }; };
  return { ctx, quiz, correcteur, seule };
}
export const CODES = { 0: 'refusé', 1: 'juste', 2: 'accent (refusé)', 3: 'coquille', 4: 'accent (juste)' };
export const admis = c => c === 1 || c === 3 || c === 4;
