// Questions proches : espacées d'au moins 4 questions, sans en perdre
import fs from 'fs';
import assert from 'assert';
const s = fs.readFileSync(new URL('../moteur/commun/moteur-quiz.js', import.meta.url), 'utf8');
const bloc = s.slice(s.indexOf('/*PROCHES-DEBUT*/'), s.indexOf('/*PROCHES-FIN*/'));
const { repererProches, espacer } = new Function(bloc + 'return { repererProches, espacer };')();
const conte = (q, a) => ({ q, a });
const l = [
  conte("L'histoire d'un conte merveilleux se passe dans un univers…", 'merveilleux'),
  conte('Dans quel type d\'univers se passe le conte merveilleux ?', 'Merveilleux'),
  conte("Un conte merveilleux s'appelle aussi un conte de…", 'fées'),
  conte("Quel est l'autre nom du conte merveilleux ?", 'Conte de fées'),
  ...['héros', 'sorcière', 'château', 'morale', 'princesse', 'épreuve', 'objet magique', 'formule', 'auteur', 'forêt'].map((m, i) => conte('Conte merveilleux, notion ' + 'abcdefghij'[i] + ' ?', m)),
];
const p = repererProches(l);
assert(p(l[0], l[1]) && p(l[2], l[3]) && !p(l[0], l[2]) && !p(l[4], l[5]), 'détection des questions proches');
for (let n = 0; n < 200; n++) {
  const r = espacer(l.slice().sort(() => Math.random() - 0.5), p);
  assert.strictEqual(new Set(r).size, l.length);
  r.forEach((x, i) => r.slice(i + 1, i + 5).forEach(y => assert(!p(x, y), 'questions proches trop près')));
}
console.log('✅ questions proches : détectées et espacées d\'au moins 4 questions');
