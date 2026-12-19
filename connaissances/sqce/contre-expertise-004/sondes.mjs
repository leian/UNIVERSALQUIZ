// SoccaQuiz (leian) — CC BY-NC 4.0. Contre-expertise Claude SQCE-004 v0.4, 19 déc. 2026.
// Usage : node sondes.mjs <arbre construit> <observer.mjs> <charger.mjs de main>
// Codes du vrai moteur (chargeur de #174), puis observateur. Cas inédits, écrits avant lecture de 003c.
const [racine, obs, chargeur] = process.argv.slice(2);
const {charger} = await import(chargeur);
const {observer} = await import(obs);
const S = charger(racine);
// + saisie juste (aucune alerte attendue) ; - erreur ; ? discutable
const SONDES = [
  // Sigles devenus noms communs ou écrits en minuscules selon l'usage (dictionnaires, Imprimerie nationale)
  ['+','sciences','Quel sigle désigne le syndrome d’immunodéficience acquise ?','SIDA','sida'],
  ['+','sciences','Quel sigle désigne un objet volant non identifié ?','OVNI','ovni'],
  ['+','sciences','Quel sigle désigne un appareil qui émet une lumière très concentrée ?','LASER','laser'],
  ['+','histoire','Quel sigle désigne l’Organisation des Nations unies ?','ONU','Onu'],
  ['+','histoire','Quel sigle désigne l’organisation des Nations unies pour l’éducation et la culture ?','UNESCO','Unesco'],
  ['+','géographie','Quel sigle désigne le salaire minimum en France ?','SMIC','Smic'],
  // Grandeurs dont le symbole coïncide avec un élément ou une unité
  ['?','sciences','Quel est le symbole de la tension électrique ?','U','u'],
  ['?','sciences','Quel est le symbole du chiffre romain cinq ?','V','v'],
  ['?','sciences','Quel est le symbole du point cardinal nord ?','N','n'],
  ['-','sciences','Quel est le symbole de la masse ?','m','M'],
  // Unités composées, préfixes, litre
  ['-','sciences','Quel est le symbole du kilomètre carré ?','km²','Km²'],
  ['-','sciences','Quel est le symbole du kilomètre par heure ?','km/h','KM/H'],
  ['-','sciences','Quel est le symbole du mégaoctet ?','Mo','mo'],
  ['-','sciences','Quel est le symbole du millilitre ?','mL','ML'],
  ['+','sciences','Quel est le symbole du décalitre ?','daL','dal'],
  ['-','sciences','Quel est le symbole du kilowattheure ?','kWh','kwh'],
  ['+','sciences','Quel est le symbole du litre par minute ?','L/min','l/min'],
  // Traductions inversées et citations
  ['+','anglais','Traduis « dog » en français.','chien','chein'],
  ['+','français','Comment dit-on « computer » en français ?','ordinateur','ordinatuer'],
  ['+','français','Quel mot anglais « week-end » signifie-t-il en français ?','fin de semaine','fin de semiane'],
  ['-','français','Comment dit-on « chien » en anglais ?','dog','dgo'],
  ['+','histoire','Quelle devise « Liberté, égalité, fraternité » traduit-on en latin ?','Libertas','Libertsa'],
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
