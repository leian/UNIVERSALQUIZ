#!/usr/bin/env node
/* =====================================================================
   CONSTRUCTION DU PROJET APPS SCRIPT
   Prend le moteur (moteur/commun/, moteur/index.html, tableau-de-bord.html)
   et fabrique le dossier build/, d'où outils/fabriquer-charge.mjs
   tire universal-quiz.json (lu par l'installateur en ligne).
   Usage : node construire.mjs
   ===================================================================== */
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const MOTEUR = join(ICI, 'moteur');
const SRC = join(ICI, 'src');
const BUILD = join(ICI, 'build');

const lire = p => readFileSync(p, 'utf8');
const erreur = m => { console.error('❌ ' + m); process.exit(1); };

function remplacer(texte, motif, par, nomFichier, attendu = true) {
  const avant = texte;
  const apres = texte.replace(motif, par);
  if (attendu && apres === avant) erreur(`${nomFichier} : motif introuvable (${motif}). Le moteur a changé, adapte construire.mjs.`);
  return apres;
}

// les fichiers commun/ sont insérés dans des balises <script> : ils ne doivent pas contenir « </script »
function verifierInline(texte, nom) {
  if (/<\/script/i.test(texte)) erreur(`${nom} contient « </script » : impossible de l'insérer tel quel dans une page.`);
  return texte;
}

// Apps Script n'accepte que du HTML valide dans un fichier .html : on entoure le JS et le CSS de leurs balises
const entourer = (texte, nom) => nom.endsWith('.css') ? `<style>\n${texte}\n</style>` : `<script>\n${texte}\n</script>`;

const CHEMIN = '(window.__UQ ? window.__UQ.chemin : location.pathname)';

const COMMUN = {
  'moteur-quiz.css': ['moteur-quiz-css', t => t],
  'themes.css':      ['themes-css', t => t],
  'suivi.js':        ['suivi-js', t => remplacer(t, /location\.pathname/g, CHEMIN, 'suivi.js')],
  'recompenses.js':  ['recompenses-js', t => t],
  'moteur-quiz.js':  ['moteur-quiz-js', t => remplacer(t, '/*__SQPE__*/', () =>
    lire(join(SRC,'sqpe-001.mjs')).replace('export function diagnostic(', 'function diagnostic('), 'moteur-quiz.js')],
  'animations.js':   ['animations-js', t => t],
  'dessins.js':      ['dessins-js', t => t],
  'badges.js':       ['badges-js', t => remplacer(t, /location\.pathname/g, CHEMIN, 'badges.js')],
  'illustrations.js': ['illustrations-js', t => t],
  'editeur-questions.js': ['editeur-questions-js', t => t]
};

const PAGES = {
  'index.html': ['page-index', t => t],
  'tableau-de-bord.html': ['page-tableau-de-bord', t => t]
};

rmSync(BUILD, { recursive: true, force: true });
mkdirSync(join(BUILD, 'lib'), { recursive: true });

// 1. sources propres à Apps Script
let code = lire(join(SRC, 'Code.gs'));
if (process.env.UQ_PRENOM) {      // prénom donné par l'installateur
  const p = process.env.UQ_PRENOM.trim().slice(0, 40).replace(/[\\'\r\n]/g, c => c === "'" ? "\\'" : '');
  code = remplacer(code, /prenom: '[^'\n]*',/, `prenom: '${p}',`, 'Code.gs');
}
// exercices R : le calcul d'une question n'existe qu'une fois, dans le moteur (entre /*R-DEBUT*/ et /*R-FIN*/)
const blocR = lire(join(ICI, 'moteur', 'commun', 'moteur-quiz.js')).match(/\/\*R-DEBUT\*\/([\s\S]*?)\/\*R-FIN\*\//);
if (!blocR) erreur('moteur-quiz.js : bloc /*R-DEBUT*/ … /*R-FIN*/ introuvable.');
code = remplacer(code, '/*__EXERCICE_R__*/', () => blocR[1].trim(), 'Code.gs');
// SQLQ (qualité de la langue, observation seulement) : moteur src/sqlq.js + règles connaissances/sqlq/regles-*.json, validées ici
const DSQLQ = join(ICI, 'connaissances', 'sqlq');
const moteurSqlq0 = () => lire(join(SRC, 'sqlq.js'));
const reglesSqlq = new Function(moteurSqlq0() + '\nreturn sqlqDernieres_(arguments[0]);')(readdirSync(DSQLQ).filter(f => /^regles-\d{3}\.json$/.test(f)).sort().flatMap(f => JSON.parse(lire(join(DSQLQ, f)))));
const moteurSqlq = lire(join(SRC, 'sqlq.js'));
const valSqlq = new Function(moteurSqlq + '\nreturn sqlqRegles_(arguments[0], SQLQ_STRUCT_);')(reglesSqlq);
if (valSqlq.erreurs.length) erreur('SQLQ : règle(s) refusée(s) : ' + valSqlq.erreurs.join(' ; '));
const jsonSqlq = JSON.stringify(reglesSqlq);
if (jsonSqlq.includes('//')) erreur('SQLQ : « // » interdit dans les règles (Apps Script le prend pour un commentaire).');
// SQLQ-012 (accord de Yan, 6 déc. 2026) : copie locale du référentiel SQKE dans Code.gs, validée ici ; aucun appel réseau à l'exécution
const texteRef = lire(join(ICI, 'docs', 'connaissances', 'referentiel.json'));
const ref12 = JSON.parse(texteRef);
if (ref12.v !== 1 || ref12.licence !== 'CC-BY-NC-4.0' || ref12.attribution !== 'SoccaQuiz (leian)' || !Array.isArray(ref12.faits) || !ref12.faits.length || ref12.faits.length > 5000)
  erreur('SQLQ-012 : referentiel.json invalide (schéma v1, licence CC-BY-NC-4.0, attribution SoccaQuiz (leian), 1 à 5000 faits).');
const jsonRef12 = JSON.stringify(ref12).replace(/\//g, '\\/');   // « / » échappé : jamais « // » dans Code.gs
const empreinteRef12 = createHash('sha256').update(JSON.stringify(ref12)).digest('hex');
if (!moteurSqlq.includes('/*__SQLQ_REF12__*/null')) erreur('sqlq.js : marqueur /*__SQLQ_REF12__*/null introuvable.');
code = remplacer(code, '/*__SQLQ__*/', () => moteurSqlq.replace('/*__SQLQ_REGLES__*/[]', () => jsonSqlq).replace('/*__SQLQ_REF12__*/null', () => jsonRef12)
  .replace("var SQLQ_REF_EMPREINTE12_ = null;", () => `var SQLQ_REF_EMPREINTE12_ = '${empreinteRef12}';`), 'Code.gs');
console.log(`🔗 SQLQ-012 : référentiel SQKE embarqué (${ref12.faits.length} faits, ${Buffer.byteLength(jsonRef12)} octets, sha256 ${empreinteRef12.slice(0, 12)}…)`);
// SQGE (génération d'exercices sans IA) : activation locale dans la page Ajouter, à la demande du parent.
// Moteur src/sqge.js + catalogue et schéma de connaissances/sqge/ (seule source), validés ici ; empreinte du référentiel sur ses octets
const DSQGE = join(ICI, 'connaissances', 'sqge'), moteurSqge = lire(join(SRC, 'sqge.js'));
const catSqge = JSON.parse(lire(join(DSQGE, 'modeles-009.json'))), schSqge = JSON.parse(lire(join(DSQGE, 'schema-modeles-009.json')));
const esc2 = o => JSON.stringify(o).replace(/\//g, '\\/');   // « / » échappé : jamais « // » dans Code.gs
const empreinteSqge = createHash('sha256').update(readFileSync(join(ICI, 'docs', 'connaissances', 'referentiel.json'))).digest('hex');
for (const m of ['/*__SQGE_CATALOGUE__*/null', '/*__SQGE_SCHEMA__*/null', '/*__SQGE_REFERENTIEL__*/null']) if (!moteurSqge.includes(m)) erreur('sqge.js : marqueur ' + m + ' introuvable.');
const codeSqge = moteurSqge.replace('/*__SQGE_CATALOGUE__*/null', () => esc2(catSqge)).replace('/*__SQGE_SCHEMA__*/null', () => esc2(schSqge))
  .replace('/*__SQGE_REFERENTIEL__*/null', () => `'${empreinteSqge}'`);
if (!new Function(codeSqge + '\nreturn sqgeValideCatalogue_(SQGE_CATALOGUE_);')()) erreur('SQGE : connaissances/sqge/modeles-009.json refusé par son schéma ou ses invariants.');
code = remplacer(code, '/*__SQGE__*/', () => codeSqge, 'Code.gs');
writeFileSync(join(BUILD, 'Code.gs'), code);
writeFileSync(join(BUILD, 'appsscript.json'), lire(join(SRC, 'appsscript.json')));
writeFileSync(join(BUILD, 'lib', 'pont.html'), entourer(verifierInline(lire(join(SRC, 'pont.html')), 'pont.html'), 'pont.js'));
writeFileSync(join(BUILD, 'lib', 'exemple-quiz.html'), lire(join(SRC, 'exemple-quiz.html')));
// Publier les consignes par contenu pour que chaque version puisse garder sa référence.
let ajouter = lire(join(SRC, 'page-ajouter.html'));
// Même source de calcul et même catalogue que la recette serveur.
const local = blocR[1] + '\n' + codeSqge;
if (/<\/script/i.test(local)) erreur('SQGE : fermeture de script interdite');
ajouter = remplacer(ajouter, '/*__MATHS_LOCAL__*/', () => local, 'page-ajouter.html');
// Le parent ne voit qu'une phrase et le lien ; l'IA (et Gemini, en instruction système) lit les consignes complètes
// (consignes.txt), suivies des compléments propres à la création actuelle (consignes-illustrees.txt).
const FICHIERS_CONSIGNES = ['consignes.txt', 'consignes-illustrees.txt'];
const consignes = FICHIERS_CONSIGNES.map(f => { const t = lire(join(SRC, f)).replace(/\r\n/g, '\n').trim(); verifierInline(t, f); return t; }).join('\n\nCompléments :\n') + '\n';
const idConsignes = createHash('sha1').update(consignes).digest('hex').slice(0, 10);
const consignesPubliees = join(ICI, 'docs', 'consignes', idConsignes + '.txt');
if (!existsSync(consignesPubliees) || lire(consignesPubliees) !== consignes) {
  mkdirSync(dirname(consignesPubliees), { recursive: true });
  writeFileSync(consignesPubliees, consignes);
  console.log('📝 Nouvelles consignes : docs/consignes/' + idConsignes + '.txt (à committer)');
}
ajouter = remplacer(ajouter, /'__CONSIGNES_ILLUSTREES__'/, () => JSON.stringify(consignes), 'page-ajouter.html');
ajouter = remplacer(ajouter, /__CONSIGNES_ILLUSTREES_ID__/, idConsignes, 'page-ajouter.html');
// relecture du quiz par Gemini (2e appel) : seulement dans la page, pas besoin de la publier
const relecture = lire(join(SRC, 'relecture.txt')).replace(/\r\n/g, '\n');
verifierInline(relecture, 'relecture.txt');
ajouter = remplacer(ajouter, /'__RELECTURE__'/, () => JSON.stringify(relecture), 'page-ajouter.html');
writeFileSync(join(BUILD, 'lib', 'page-ajouter.html'), ajouter);

// 2. moteur commun
for (const [f, [nom, patch]] of Object.entries(COMMUN)) {
  const p = join(MOTEUR, 'commun', f);
  if (!existsSync(p)) erreur(`fichier manquant : commun/${f}`);
  writeFileSync(join(BUILD, 'lib', nom + '.html'), entourer(verifierInline(patch(lire(p)), f), f));
}

// 3. pages d'accueil
for (const [f, [nom, patch]] of Object.entries(PAGES)) {
  const p = join(MOTEUR, f);
  if (!existsSync(p)) erreur(`fichier manquant : ${f}`);
  writeFileSync(join(BUILD, 'lib', nom + '.html'), patch(lire(p)));
}

// 4. avertit si un fichier commun/ n'est pas pris en charge
const connus = new Set([...Object.keys(COMMUN), 'catalogue.js']);
readdirSync(join(MOTEUR, 'commun'))
  .filter(f => /\.(js|css)$/.test(f) && !connus.has(f))
  .forEach(f => console.warn(`⚠️  commun/${f} n'est pas inclus dans la version Apps Script (ajoute-le dans construire.mjs et Code.gs si un quiz l'utilise).`));

// 5. appli servie hors de Google (site statique, Cloudflare Pages) : la coquille site/ + les mêmes fichiers lib/
//    que la version Google (une seule interface). Aucune fonction serveur : uniquement des fichiers.
const SITE = join(ICI, 'build-site');
rmSync(SITE, { recursive: true, force: true });
mkdirSync(join(SITE, 'lib'), { recursive: true });
const communSite = Object.fromEntries(Object.entries(COMMUN).map(([f, [nom]]) => [f, nom]));
const libsSite = ['page-index', 'pont', ...Object.values(communSite)];
for (const n of libsSite) writeFileSync(join(SITE, 'lib', n + '.html'), lire(join(BUILD, 'lib', n + '.html')));
for (const f of readdirSync(join(ICI, 'appli'))) if (/\.(png|webmanifest)$/.test(f)) writeFileSync(join(SITE, f), readFileSync(join(ICI, 'appli', f)));
writeFileSync(join(SITE, '_headers'), lire(join(ICI, 'site', '_headers')));
writeFileSync(join(SITE, 'index.html'), remplacer(lire(join(ICI, 'site', 'index.html')), '__COMMUN__', () => JSON.stringify(communSite), 'site/index.html'));
// espace parent servi hors de Google (clé d'appareil) : même liste de fichiers ; les pages arrivent du programme de la famille
mkdirSync(join(SITE, 'parent'), { recursive: true });
writeFileSync(join(SITE, 'parent', 'index.html'), remplacer(lire(join(ICI, 'site', 'parent', 'index.html')), '__COMMUN__', () => JSON.stringify(communSite), 'site/parent/index.html'));
writeFileSync(join(SITE, 'parent', 'manifest.webmanifest'), lire(join(ICI, 'site', 'parent', 'manifest.webmanifest')));   // installable (icône d'appli)
// inscription « Commencer avec Google » (familles servies par le relais) : page seule, jamais gardée par le service worker
mkdirSync(join(SITE, 'connexion'), { recursive: true });
writeFileSync(join(SITE, 'connexion', 'index.html'), lire(join(ICI, 'site', 'connexion', 'index.html')));
const fichiersSite = ['./', 'index.html', 'parent/', 'parent/index.html', 'parent/manifest.webmanifest', 'manifest.webmanifest', 'icone-192.png', ...libsSite.map(n => 'lib/' + n + '.html')];
const versionSite = createHash('sha1').update(fichiersSite.filter(n => !n.endsWith('/')).map(n => readFileSync(join(SITE,n))).reduce((h,b)=>h.update(b), createHash('sha1')).digest('hex') + lire(join(ICI,'site','sw.js'))).digest('hex').slice(0, 10);
writeFileSync(join(SITE, 'sw.js'), lire(join(ICI, 'site', 'sw.js')).replace('__VERSION__', versionSite).replace('__FICHIERS__', JSON.stringify(fichiersSite)));

console.log('✅ Projet construit dans ' + BUILD + ' (appli hors de Google : ' + SITE + ')');
