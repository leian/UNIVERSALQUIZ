// SoccaQuiz (leian) — CC BY-NC 4.0. Contre-expertise Claude SQCE-005 v0.5, 19 déc. 2026.
// Usage : node sondes.mjs <arbre construit> <observer.mjs> <charger.mjs de main>
// Codes du vrai moteur (chargeur de #174), puis observateur. Cas inédits, 20 sur 22 absents de 003d (vitesse et watt y figurent déjà).
const [racine, obs, chargeur] = process.argv.slice(2);
const {charger} = await import(chargeur);
const {observer} = await import(obs);
const S = charger(racine);
// + saisie juste (aucune alerte attendue) ; - erreur ; ? discutable
const SONDES = [
  // Sigles lexicalisés absents de la liste fermée (écrits en minuscules dans l'usage courant)
  ['+','sciences','Quel sigle désigne la maladie à coronavirus 2019 ?','COVID','covid'],
  ['+','histoire','Quel sigle désigne le pacte civil de solidarité ?','PACS','pacs'],
  ['+','géographie','Quel sigle désigne une société d’investissement à capital variable ?','SICAV','sicav'],
  ['+','sciences','Quel sigle désigne le modulateur-démodulateur ?','MODEM','modem'],
  ['+','géographie','Quel sigle désigne une zone à urbaniser en priorité ?','ZUP','zup'],
  ['+','sciences','Quel sigle désigne une diode électroluminescente ?','LED','led'],
  // Exigence explicite de majuscules sur un sigle lexicalisé
  ['-','sciences','Quel sigle en majuscules désigne le syndrome d’immunodéficience acquise ?','SIDA','sida'],
  ['-','histoire','Donne le sigle en majuscules de l’Organisation des Nations unies.','ONU','Onu'],
  // Unités et éléments : vraies alertes attendues
  ['-','sciences','Quel est le symbole de l’heure ?','h','H'],
  ['-','sciences','Quel est le symbole du kilooctet ?','ko','Ko'],
  ['-','sciences','Quel est le symbole du watt ?','W','w'],
  ['-','sciences','Quel est le symbole chimique du sodium ?','Na','NA'],
  ['-','sciences','Quel est le symbole du cobalt ?','Co','CO'],
  ['-','sciences','Quel est le symbole du degré Celsius ?','°C','°c'],
  ['-','sciences','Quel est le symbole de l’ohm ?','Ω','ω'],
  // Graphies équivalentes ou grandeurs : aucune alerte attendue
  ['+','sciences','Quel est le symbole du litre ?','L','l'],
  ['+','sciences','Quel est le symbole du micromètre ?','µm','μm'],
  ['+','sciences','Quel est le symbole du microlitre ?','µL','µl'],
  ['?','sciences','Quel est le symbole de la vitesse ?','v','V'],
  ['?','sciences','Quel est le symbole de l’intensité électrique ?','I','i'],
  ['+','sciences','Quel est le symbole du jour ?','j','J'],
  ['+','histoire','Quel est le symbole de la République française ?','Marianne','marianne'],
];
const alerte = e => !['hors','conforme','abstention'].includes(e);
let fausses = 0, discutables = 0, vraies = 0;
for (const [s, m, q, a, v] of SONDES) {
  const x = S.seule(m, q, a), code = x.juger(x.q, v);
  const e = observer(Object.freeze({type:'input', q:x.q.q, ans:Object.freeze([...x.q.ans]), explicites:Object.freeze([a]), val:v, code}));
  const admis = [1,3,4].includes(code), al = admis && alerte(e);
  const tag = !al ? '' : s === '+' ? 'FAUSSE ALERTE' : s === '?' ? 'DISCUTABLE' : 'VRAIE';
  if (tag === 'FAUSSE ALERTE') fausses++; if (tag === 'DISCUTABLE') discutables++; if (tag === 'VRAIE') vraies++;
  console.log([tag, s, code, e, q, a + ' ← ' + v].join('\t'));
}
console.log('fausses alertes :', fausses, '· discutables :', discutables, '· vraies :', vraies);
