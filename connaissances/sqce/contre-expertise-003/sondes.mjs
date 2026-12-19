// SoccaQuiz (leian) — CC BY-NC 4.0. Contre-expertise Claude SQCE-003 v0.3, 19 déc. 2026.
// Usage : node sondes.mjs <racine d'un arbre construit> <chemin observer.mjs> <chemin charger.mjs de main>
// Codes calculés par le vrai serveur et la vraie correction (chargeur de #174), puis observateur.
const [racine, obs, chargeur] = process.argv.slice(2);
const {charger} = await import(chargeur);
const {observer} = await import(obs);
const S = charger(racine);
// [signe, matière, consigne, référence, saisie] : + = saisie juste (aucune alerte attendue), - = erreur
const SONDES = [
  ['+','sciences','Quel est le symbole du litre ?','L','l'],                 // SI : l et L admis
  ['+','sciences','Quelle est l’unité de volume la plus courante ?','L','l'],
  ['+','géographie','Quelle est l’unité monétaire du Japon ?','yen','Yen'],
  ['+','histoire','Quel est le symbole de la France ?','coq','Coq'],
  ['+','géographie','Quel pays appelle-t-on « España » en espagnol ?','Espagne','Espagnne'], // réponse française
  ['+','histoire','Comment appelait-on le chancelier en allemand ?','Bismarck','Bismark'],
  ['+','géographie','Quelle est l’unité monétaire du Royaume-Uni ?','livre','Livre'],
  ['+','histoire','Quel animal est le symbole de la France ?','coq','Coq'],
  ['+','sciences','Quel pigment vert capte la lumière ?','chlorophylle','chlorophyle'],
  ['-','sciences','Quel est le symbole de l’ohm ?','Ω','ω'],
  ['-','français','Quel sigle désigne l’Union européenne ?','UE','ue'],
];
const alerte = e => !['hors','conforme','abstention'].includes(e);
let fausses = 0;
for (const [s, m, q, a, v] of SONDES) {
  const x = S.seule(m, q, a), code = x.juger(x.q, v);
  const e = observer(Object.freeze({type:'input', q:x.q.q, ans:Object.freeze([...x.q.ans]), explicites:Object.freeze([a]), val:v, code}));
  const faux = s === '+' && [1,3,4].includes(code) && alerte(e); if (faux) fausses++;
  console.log([faux ? 'FAUSSE ALERTE' : '', s, code, e, q, a + ' ← ' + v].join('\t'));
}
console.log('fausses alertes :', fausses);
