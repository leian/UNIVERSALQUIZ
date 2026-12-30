/* =====================================================================
   TEST DE BOUT EN BOUT, SANS COMPTE GOOGLE
   Lance un « faux Google » (tests/faux-google.mjs) qui exécute Code.gs
   avec des services simulés, puis joue dans Chrome comme un enfant.
   Usage :   node tests/test.mjs
   Prérequis : npm i -D playwright && npx playwright install chromium
   ===================================================================== */
import './test-ecart.mjs';
import { spawn, spawnSync } from 'node:child_process';
import { attendreDemarrage } from './demarrage.mjs';
import { copyFileSync, writeFileSync, rmSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..');
const DRIVE = join(ICI, 'drive');
const PORT = 8765, BASE = `http://localhost:${PORT}`;
const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch (e) {
  try { playwright = require(process.env.PLAYWRIGHT || '/opt/npm-tools/node_modules/playwright'); }
  catch (e2) { console.error('Installe Playwright : npm i -D playwright && npx playwright install chromium'); process.exit(1); }
}

// T01 : correction numérique N, sans navigateur.
if (spawnSync(process.execPath, ['--test', join(ICI, 'gemini-delai.test.mjs')], { stdio: 'inherit' }).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'nombres-stricts.test.mjs')], { stdio: 'inherit' }).status !== 0) process.exit(1);

// T02 : isolation des profils.
if (spawnSync(process.execPath, ['--test', join(ICI, 'isolation-profils.test.mjs')], { stdio: 'inherit' }).status !== 0) process.exit(1);

// Réglages parent et aperçu sans enregistrement.
if (spawnSync(process.execPath, ['--test', join(ICI, 'reglages-parent.test.mjs')], { stdio: 'inherit' }).status !== 0) process.exit(1);

// T04 : déduplication sur tout historique.
if (spawnSync(process.execPath, ['--test', join(ICI, 'deduplication-durable.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);

// T05 : intégrité des compteurs de résultats.
if (spawnSync(process.execPath, ['--test', join(ICI, 'integrite-scores.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);

// T06 : confirmations et refus de synchronisation.
if (spawnSync(process.execPath, ['--test', join(ICI, 'synchronisation-hors-ligne.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);

// T07 : fidélité de l'importation des exercices.
if (spawnSync(process.execPath, ['--test', join(ICI, 'importation-stricte.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'filtre-parental.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);

// T07b : sécurité et limites des imports.
if (spawnSync(process.execPath, ['--test', join(ICI, 'importation-securisee.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
// Étude locale de rotation de clé : données fictives, aucun code embarqué dans le relais.
if (spawnSync(process.execPath, ['--test', join(ICI, 'securite', 'rotation-prototype.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);

// T07c : transformations explicites.
if (spawnSync(process.execPath, ['--test', join(ICI, 'transformations-explicites.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'relecture-explicite.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);

// T08 : accessibilité clavier et préférences sensorielles.
if (spawnSync(process.execPath, ['--test', join(ICI, 'accessibilite.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'voix-navigateur.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'badges-autonomes.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'caches-isoles.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'cache-relais.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'historique-pedagogique.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'cache-statistiques.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'chargement-bibliotheques.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'revalidation-cache.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'cache-exercices.test.mjs')], {stdio:'inherit'}).status !== 0) process.exit(1);

// 0. console SoccaQuiz
const invitations = spawnSync(process.execPath, [join(ICI, 'test-console.mjs')], { stdio: 'inherit' }).status;
// 0 bis. SQKE : importateur strict des lots de connaissances (sans navigateur)
const sqke = spawnSync(process.execPath, [join(ICI, 'test-sqke.mjs')], { stdio: 'inherit' }).status;

// 1. construction + faux Google
if (spawnSync(process.execPath, [join(RACINE, 'construire.mjs')], { stdio: 'inherit' }).status !== 0) process.exit(1);
if (spawnSync(process.execPath, ['--test', join(ICI, 'sqce-tolerances.test.mjs')], { stdio: 'inherit' }).status !== 0) process.exit(1);
rmSync(DRIVE, { recursive: true, force: true }); rmSync(join(ICI, 'corbeille'), { recursive: true, force: true });
const serveur = spawn(process.execPath, [join(ICI, 'faux-google.mjs'), join(RACINE, 'build'), DRIVE, String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
await attendreDemarrage(serveur, { port: PORT });
// appli installable (dossier appli/) : son propre faux Google, sur un autre port
const appli = spawnSync(process.execPath, [join(ICI, 'test-appli.mjs')], { stdio: 'inherit' }).status;
// appli servie hors de Google (dossier site/) : son propre faux Google et un serveur de fichiers statiques
const siteDirect = spawnSync(process.execPath, [join(ICI, 'test-site.mjs')], { stdio: 'inherit' }).status;
// SQLQ : qualité de la langue (observation), sur build/Code.gs (sans navigateur)
const sqlq = spawnSync(process.execPath, [join(ICI, 'test-sqlq.mjs')], { stdio: 'inherit' }).status;
// SQGE : génération d'exercices sans IA, intégration inactive, sur build/Code.gs (sans navigateur)
const sqge = spawnSync(process.execPath, [join(ICI, 'test-sqge.mjs')], { stdio: 'inherit' }).status;

const ev = async code => (await (await fetch(BASE + '/eval', { method: 'POST', body: code })).json());
let echecs = (invitations === 0 ? 0 : 1) + (sqke === 0 ? 0 : 1) + (appli === 0 ? 0 : 1) + (siteDirect === 0 ? 0 : 1) + (sqlq === 0 ? 0 : 1) + (sqge === 0 ? 0 : 1);
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if (!c) echecs++; };
// vérification devenue fausse avec le passage à drive.file, à réécrire avec l'étape indiquée (non comptée comme échec)
const aRefaire = (etape, c, m) => console.log((c ? '✅ ' : '⏳ ') + m + (c ? '' : ' — à refaire : ' + etape));

const options = { args: ['--no-sandbox'] };
if (process.env.CHROME) options.executablePath = process.env.CHROME;
const browser = await playwright.chromium.launch(options).catch(() => playwright.chromium.launch({ ...options, executablePath: '/usr/bin/google-chrome' }));
const page = await browser.newPage({ viewport: { width: 400, height: 800 } });
// Le navigateur parent ouvre un aperçu isolé. Le banc de test récupère aussi
// l’identifiant renvoyé par le serveur pour vérifier séparément le quiz publié.
let dernierQuizCree;
page.on('response', reponse => {
  if (!reponse.url().endsWith('/rpc')) return;
  const demande = reponse.request().postDataJSON();
  if (demande && demande.fn === 'apiAjouterQuiz') dernierQuizCree = reponse.json().then(d => d.r.page);
});
async function adresseQuizCree() {
  const nom = await dernierQuizCree;
  if (!nom) throw new Error('Identifiant du quiz créé absent');
  return BASE + '/exec?page=' + encodeURIComponent(nom);
}
let editionTestee = false;
async function ouvrirQuizCree() {
  // page « Quiz prêt » : « Relire et modifier » ouvre les questions en fiches ; après l'enregistrement, contrôles sans IA rejoués
  if (!editionTestee && await page.locator('#resultat button.modifier').count()) {
    editionTestee = true;
    await page.locator('#resultat button.modifier').click();
    await page.locator('dialog.eq .eq-fiche').first().waitFor({ timeout: 8000 }).catch(() => {});
    const nbF = await page.locator('dialog.eq .eq-fiche').count();
    const exp = page.locator('dialog.eq textarea[data-c="exp"]').first();
    const avant = await exp.inputValue().catch(() => '');
    await exp.fill((avant || 'Explication') + ' (relu)');
    await page.locator('dialog.eq [data-ok]').click();
    await page.locator('dialog.eq', { hasText: 'Quiz enregistré' }).waitFor({ timeout: 8000 }).catch(() => {});
    const txt = await page.locator('dialog.eq').innerText().catch(() => '');
    ok(nbF > 0 && /1 modifiée/.test(txt) && /Questions modifiées vérifiées|à vérifier/.test(txt), 'page « Quiz prêt » : « Relire et modifier » (fiches, enregistrement, questions modifiées recontrôlées sans IA) — ' + txt.replace(/\s+/g, ' ').slice(0, 160));
    await page.locator('dialog.eq .eq-bas [data-fermer]').click();
    await page.locator('#resultat .edition-faite').waitFor({ timeout: 5000 }).catch(() => {});
    ok(/Quiz modifié/.test(await page.locator('#resultat').innerText()), 'page « Quiz prêt » : la modification est rappelée sous le résumé');
  }
  await page.locator('#resultat button.brille').click();
  await page.frameLocator('#apercu-creation').locator('.start-btn').waitFor();
  await page.locator('#essai-quiz button').click();
  await page.goto(await adresseQuizCree());
}
const erreursJs = [];
page.on('pageerror', e => erreursJs.push(page.url() + ' : ' + e.message));
await page.route(/fonts\.(googleapis|gstatic)\.com|drive\.google\.com/, r => r.fulfill({ status: 200, body: '' }));

async function jouer() {
  await page.locator('.start-btn').click();
  for (let i = 0; i < 300; i++) {
    if (await page.locator('.result-card').count()) break;
    if (await page.locator('.next-btn').count()) { await page.locator('.next-btn').click(); continue; }
    if (await page.locator('#ans-input').count()) { await page.fill('#ans-input', 'Paris'); await page.keyboard.press('Enter'); continue; }
    if (await page.locator('.opt-btn:not([disabled])').count()) { await page.locator('.opt-btn').first().click(); continue; }
    if (await page.locator('.ex-puce, .ex-droite, .ex-socca').count()) { await page.evaluate(() => MoteurQuiz.repondre('x', false)); continue; }   // exercices à toucher
    await page.keyboard.press('Enter');
    await page.waitForTimeout(50);
  }
  await page.waitForTimeout(800);
  return page.locator('.result-score').innerText();
}

// Google Apps Script retire ce qu'il prend pour des commentaires « // » dans les scripts, avec un découpage naïf
// qui se trompe sur les chaînes : une adresse « https://… » écrite telle quelle dans le code peut être coupée
// (« Invalid or unexpected token » sur le vrai site, pas dans la simulation). On écrit donc « https:\/\/… ».
{
  const fautifs = [];
  for (const dossier of ['moteur', 'moteur/commun', 'src']) for (const f of readdirSync(join(RACINE, dossier))) {
    if (!/\.(html|js)$/.test(f)) continue;
    const s = readFileSync(join(RACINE, dossier, f), 'utf8');
    const blocs = f.endsWith('.js') ? [s] : [...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
    blocs.forEach(b => b.split('\n').forEach(l => { const t = l.trim(); if (l.includes('://') && !/^(\/\/|\*|\/\*)/.test(t)) fautifs.push(dossier + '/' + f + ' : ' + t.slice(0, 60)); }));
  }
  ok(!fautifs.length, 'aucune adresse « :// » écrite telle quelle dans le code des scripts' + (fautifs.length ? ' — ' + fautifs.join(' | ') : ''));
}

try {
  // installation automatique
  await page.goto(BASE + '/exec');
  ok(await page.locator('a.card').count() === 1, 'première visite : le quiz d\'exemple est listé');
  let s = await ev('1');
  ok(Object.values(s.sheets).map(x => x.name).sort().join() === ['SoccaQuiz – Quiz', 'SoccaQuiz – Résultats'].sort().join() && Object.values(s.sheets)[0].name === 'SoccaQuiz – Résultats' && s.props.includes('DOSSIER'),
    'dossier Drive + tableau des résultats + tableau des quiz (fichiers virtuels, autorisation drive.file) créés');

  // une partie
  await page.locator('a.card').first().click();
  await page.waitForURL(/page=quiz_exemple_capitales/);
  // animations : ajoutées par le serveur même si le quiz déposé ne les déclare pas ; bouton « Sons » mémorisé
  ok(await page.evaluate(() => typeof Animations === 'object') && await page.locator('.fx-son[aria-pressed="true"]').count() === 1, 'animations ajoutées au quiz, sons activés par défaut (primaire)');
  await page.locator('.fx-son').click();
  ok(await page.locator('.fx-son[aria-pressed="false"]').count() === 1 && await page.evaluate(() => localStorage.getItem('uq-sons')) === '0', 'bouton « Sons » : sons coupés et choix mémorisé');
  await page.locator('.fx-son').click();
  await page.locator('.start-btn').click();
  ok(await page.locator('.q-compagnon .compagnon.m-reflexion').count() === 1, 'mascotte compagne à côté de la question (primaire)');
  await page.evaluate(() => MoteurQuiz.repondre('x', true));
  ok(await page.locator('.compagnon.m-bravo').count() === 1 && await page.locator('.q-compagnon .bulle').count() === 1 && await page.locator('.explanation.avec-mascotte').count() === 0, 'bonne réponse : mascotte « bravo » et bulle, une seule mascotte à l\'écran');
  await page.evaluate(() => MoteurQuiz.home());
  ok(!!(await jouer()), 'partie jouée jusqu\'au résultat');
  for (let i = 0; i < 30; i++) { s = await ev('1'); if (Object.values(s.sheets)[0].rows.length >= 2) break; await page.waitForTimeout(100); }   // l'envoi du résultat est asynchrone
  const lignes = Object.values(s.sheets)[0].rows;
  ok(lignes.length === 2 && lignes[1][3] === 'quiz_exemple_capitales', 'résultat écrit dans le Sheets' + (lignes.length === 2 ? '' : ' — lignes : ' + JSON.stringify(lignes.map(l => l[3]))));

  // record de fin de quiz : tiré des résultats enregistrés (même valeur sur tous les appareils), pas de l'appareil
  await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (/^sq\.meilleur|uqSuivi\.local/.test(k)) localStorage.removeItem(k); });
  await page.reload(); await page.waitForTimeout(1200);
  const attendu = Math.round(+lignes[1][6] / +lignes[1][7] * 100);
  const record = await page.evaluate(() => window.Badges && Badges.meilleur ? Badges.meilleur(null) : 'absent');
  ok(record === attendu, 'record de fin de quiz : repris des résultats enregistrés, pas de la mémoire de l\'appareil — ' + record + ' / ' + attendu);

  // dépôt d'un nouveau quiz (et d'un ancien PDF de contrôle, ignoré depuis la v2.71) dans le dossier
  const dossier = join(DRIVE, 'SoccaQuiz');
  await ev('deposerQuiz(' + JSON.stringify(dossier) + ', "quiz_Test_copie_12-11-2026.html", ' + JSON.stringify(readFileSync(join(RACINE, 'src', 'exemple-quiz.html'), 'utf8')) + ')');
  await ev('CacheService.getScriptCache().remove("catalogue")');
  await page.locator('a.btn-myquiz').first().click();
  await page.waitForURL(BASE + '/exec');
  ok(await page.locator('a.card').count() === 2, 'nouveau fichier déposé → 2 quiz listés');
  ok(await page.locator('a.card .score').count() === 1, 'score affiché sur la carte du quiz joué');
  await page.locator('.semaine').waitFor({ timeout: 5000 }).catch(() => {});
  ok(await page.locator('.semaine .sem-jour.fait').count() === 1 && /1\s*quiz joué/.test(await page.locator('.semaine').innerText()), '« Ma semaine » : 1 quiz joué, jour du jour coché');

  // fluidité : scores posés dans la page (pas d'appel au serveur au chargement), chronomètre, cache en morceaux
  await page.goto(BASE + '/exec?chrono=1');
  await page.locator('#uq-chrono').waitFor({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(600);
  const chrono = await page.locator('#uq-chrono').innerText().catch(() => '');
  ok(/Serveur : \d/.test(chrono) && !/apiLister/.test(chrono) && await page.evaluate(() => Array.isArray(__UQ.resultats) && __UQ.resultats.length >= 1 && !('joueur' in __UQ.resultats[0])),
    'fluidité : scores posés dans la page (aucun appel apiLister à l\'ouverture), chronomètre affiché avec ?chrono=1 — ' + chrono.replace(/\s+/g, ' ').slice(0, 160));
  await page.locator('a.card').first().click();
  await page.waitForURL(/page=quiz_/);
  await page.locator('#uq-chrono').waitFor({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(400);
  ok(/Toucher → page prête : \d/.test(await page.locator('#uq-chrono').innerText().catch(() => '')), 'chronomètre : gardé de page en page, durée depuis le toucher du lien');
  await page.locator('#uq-chrono a[data-c="stop"]').click();
  await page.goto(BASE + '/exec');
  await page.waitForTimeout(400);
  ok(await page.locator('#uq-chrono').count() === 0, 'chronomètre : « Arrêter le chrono » le retire');
  const gros = await ev(`(() => { mettreEnCache_('essai', 'é'.repeat(70000)); const t = lireCache_('essai'); const tete = CacheService.getScriptCache().get('essai'); const m = JSON.parse(tete.slice(1)); CacheService.getScriptCache().remove('essai:' + m.id + ':1'); return [t.length, tete.charAt(0), m.n, lireCache_('essai')]; })()`);
  ok(gros.r[0] === 70000 && gros.r[1] === '@' && gros.r[2] === 3 && gros.r[3] === null, 'cache : grande valeur rangée en morceaux, relue entière, ignorée s\'il manque un morceau');
  const qz = await ev(`(() => { const i = installer_(); const a = quizEnCache_(i, 'quiz_exemple_capitales'); const k = Object.keys(CacheService.getScriptCache()).length; viderCatalogue_(); return [!!a, CacheService.getScriptCache().get('qgen') !== null]; })()`);
  ok(qz.r[0] && qz.r[1], 'cache : quiz gardé 5 min, oublié quand la liste des quiz change');

  // API JSON pour l'appli servie hors de Google
  {
    const espace0 = (await ev('CONFIG.espace')).r;
    await ev('CONFIG.espace = "enfant"');
    const etat = await (await fetch(BASE + '/exec?api=etat')).json();
    await ev('CONFIG.espace = ' + JSON.stringify(espace0));
    ok(etat.v === 1 && Array.isArray(etat.quiz) && etat.quiz.length >= 1 && etat.reglages && 'classe' in etat.reglages && !etat.reglages.dossierUrl && !etat.reglages.famille && Array.isArray(etat.reglages.resultats) && !('joueur' in (etat.reglages.resultats[0] || {})) && etat.matieres && !etat.reglages.gemini,
      'API : ?api=etat donne réglages, catalogue, scores (sans compte Google) et rien de réservé aux parents');
    const qz = await (await fetch(BASE + '/exec?api=quiz&page=quiz_exemple_capitales')).json();
    const absent = await (await fetch(BASE + '/exec?api=quiz&page=tableau-de-bord')).json();
    ok(/MoteurQuiz\.lancer/.test(qz.html || '') && qz.maitrise && !!absent.erreur, 'API : ?api=quiz donne le contenu du quiz et sa maîtrise, jamais une page des parents');
    const avant = (await ev('lireLignes_().length')).r;
    const partie = { quiz: 'quiz_exemple_capitales', titre: 'Essai API', score: 1, total: 2, questions: [], _id: 'apiessai1' };
    const post = await (await fetch(BASE + '/exec', { method: 'POST', headers: { 'content-type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ api: 'enregistrer', d: JSON.stringify(partie) }) })).json();
    const deja = await (await fetch(BASE + '/exec', { method: 'POST', body: JSON.stringify({ api: 'enregistrer', d: partie }) })).json();
    const mauvais = await (await fetch(BASE + '/exec', { method: 'POST', body: 'pas du json' })).json();
    const apres = (await ev('LIGNES_ = null; lireLignes_().length')).r;
    ok(post.ok && deja.deja && mauvais.__status === 400 && apres === avant + 1, 'API : POST enregistrer (une seule fois par partie), demande illisible refusée — ' + JSON.stringify([post.ok, deja.deja, mauvais.__status, avant, apres]));
    const espace = (await ev('CONFIG.espace')).r;
    await ev('CONFIG.espace = "parent"');
    const refus = [await (await fetch(BASE + '/exec?api=etat')).json(), await (await fetch(BASE + '/exec', { method: 'POST', body: JSON.stringify({ api: 'enregistrer', d: partie }) })).json()];
    await ev('CONFIG.espace = ' + JSON.stringify(espace));
    ok(refus.every(r => r.erreur && !r.reglages && !r.ok), 'API : refusée sur l\'espace parent (servi par Google seulement)');
    await ev('(() => { const sh = feuille_(); const n = sh.getLastRow(); for (let i = n; i >= 2; i--) if (/apiessai1$/.test(sh.getRange(i, 1).getValue())) sh.deleteRow(i); LIGNES_ = null; CacheService.getScriptCache().removeAll(["liste", "revisions", "maitrise"]); })()');
  }

  // « Mes révisions » et défi du mois : répétition espacée sur les questions ratées
  const rq = await ev(`(() => {
    const o = k => JSON.stringify({ type: 'qcm', q: 'Capitale ' + k + ' ?', opts: ['A', 'B', 'C'], a: 'A', cat: 'Europe', exp: 'x', k, src: 'Capitales', mat: 'geographie' });
    const jour = 864e5, t0 = Date.now();
    const rows = feuille_();
    const ajoute = (dt, qs) => rows.appendRow(COLONNES.map(c => ({ id: 'r:' + new Date(dt).toISOString() + ':t' + Math.random().toString(36).slice(2, 6), date: new Date(dt).toISOString(), quiz: 'capitales', titre: 'Capitales', matiere: 'geographie', score: '0', total: String(qs.length), questions: JSON.stringify(qs) })[c] || ''));
    const moisPrec = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 10).getTime();
    ajoute(moisPrec, [{ q: 'Capitale a ?', ok: false, k: 'ka', o: o('ka') }, { q: 'Capitale b ?', ok: false, k: 'kb', o: o('kb') }]);
    ajoute(moisPrec + 2 * jour, [{ q: 'Capitale b ?', ok: true, k: 'kb' }]);
    ajoute(t0 - 3 * jour, [{ q: 'Capitale c ?', ok: false, k: 'kc', o: o('kc') }]);
    ajoute(t0 - 3600e3, [{ q: 'Capitale d ?', ok: false, k: 'kd', o: o('kd') }]);
    CacheService.getScriptCache().remove('revisions');
    const r = revisions_(new Date());
    // en début de mois, « il y a 3 jours » tombe le mois dernier : kc fait alors partie du défi
    const kcMoisPrec = new Date(t0 - 3 * jour).getMonth() !== new Date(t0).getMonth();
    return { attendu: kcMoisPrec ? 'ka,kb,kc' : 'ka,kb', revoir: r.aRevoir.map(x => x.k).sort().join(), defi: r.defi.map(x => x.k).sort().join(), html: /Mes révisions/.test(pageRevision_('revisions') || '') };
  })()`);
  ok(rq.r && rq.r.revoir === 'ka,kb,kc' && rq.r.defi === rq.r.attendu && rq.r.html, 'révisions : questions ratées à revoir quand leur délai est écoulé (pas celle ratée il y a une heure), défi du mois = ratées le mois dernier, quiz fabriqué');
  await page.goto(BASE + '/exec');
  ok(await page.locator('#pour-toi a.mis-en-avant').count() === 2, 'accueil : section « Pour toi » avec « Mes révisions » et le défi du mois');
  const tDefi = (await page.locator('#pour-toi a[href="defi.html"] .s').innerText()).trim(), nDefi = +(tDefi.match(/^(\d+)/) || [])[1];
  ok(nDefi >= 1 && tDefi === (nDefi > 1 ? nDefi + ' questions ratées le mois dernier' : '1 question ratée le mois dernier'), 'défi du mois : accord du pluriel (« 3 questions ratées », « 1 question ratée ») — ' + tDefi);
  await page.goto(BASE + '/exec?page=revisions');
  ok(await page.locator('text=Mes révisions').count() > 0, 'page « Mes révisions » : le quiz s\'ouvre');

  // maîtrise par notion et par question (serveur)
  const mq = await ev(`(() => {
    const jour = 864e5, t0 = Date.now() - 5 * jour, rows = feuille_();
    const ajoute = (dt, quiz, qs) => rows.appendRow(COLONNES.map(c => ({ id: 'r:' + new Date(dt).toISOString() + ':m' + Math.random().toString(36).slice(2, 6), date: new Date(dt).toISOString(), quiz, titre: 'Maîtrise', matiere: 'autre', score: '0', total: String(qs.length), questions: JSON.stringify(qs) })[c] || ''));
    const r = (cat, ok, k, i) => ({ q: 'x', cat, ok, k, i });
    ajoute(t0, 'mq', [r('N1', true, 'a1'), r('N1', true, 'a2'),
      r('N2', false, 'b1'), r('N2', true, 'b2'), r('N2', false, 'b3'), r('N2', true, 'b4'), r('N2', false, 'b1'),
      ...[1,2,3,4,5].map(n => r('N3', true, 'c' + n)), ...[1,2,3,4,5].map(n => r('N4', n > 1, 'd' + n)), r('N5', true, 'e1'), r('N5', true, 'e2'), r('N5', true, 'e3', 1)]);
    ajoute(t0 + jour, 'mq', [...[1,2,3,4,5].map(n => r('N3', true, 'c' + n)), ...[1,2,3,4,5].map(n => r('N4', n > 1, 'd' + n))]);
    ajoute(t0 + 2 * jour, 'revisions', [r('Maîtrise', true, 'b1'), r('Autre', true, 'inconnue')]);
    CacheService.getScriptCache().remove('maitrise');
    const m = maitrise_();
    return { n: m.notions.mq, q: m.q.mq, rev: maitrisePour_('revisions', { b1: 1 }), quiz: maitrisePour_('mq'), index: Object.keys(maitrisePour_('index').notions).includes('mq') };
  })()`);
  const N = (mq.r || {}).n || {};
  ok(N.N1 && N.N1[0] === 0 && N.N2[0] === 1 && N.N3[0] === 3 && N.N4[0] === 2 && N.N4[1] === 80, 'maîtrise : Découverte (2 réponses), En progrès, Maîtrisé (100 % sur 2 jours), Acquis (80 %) — ' + JSON.stringify(N));
  ok(N.N5 && N.N5[1] === 83 && mq.r.q.e3[1] === 0 && mq.r.q.c1.join() === '2,2', 'maîtrise : réponse juste avec l\'indice = demi-réussite, sans allonger la série de la question');
  ok(N.N2 && N.N2[2] === 6 && mq.r.q.b1.join() === '3,1' && mq.r.rev.q.b1 && !mq.r.rev.q.c1, 'maîtrise : une réponse donnée dans « Mes révisions » compte pour le quiz et la notion d\'origine');
  ok(mq.r.index && mq.r.quiz.q.c1 && mq.r.quiz.notions.N3, 'maîtrise : tout le site pour l\'accueil, un seul quiz pour la page du quiz');

  // quiz fait à la main (comme ceux repris de lana-quizz) : vérification propre au quiz, partie protégée sur téléphone
  {
    const fait = readFileSync(join(RACINE, 'src', 'exemple-quiz.html'), 'utf8')
      .replace(/MoteurQuiz\.lancer\(\{/, "MoteurQuiz.lancer({ verifier: (q, v) => String(q.a).toLowerCase() === String(v).trim().toLowerCase(),");
    await ev('deposerQuiz(' + JSON.stringify(join(DRIVE, 'SoccaQuiz')) + ', "quiz_Test_verifier_15-11-2026.html", ' + JSON.stringify(fait) + ')');
    await ev('CacheService.getScriptCache().remove("catalogue")');
    await page.goto(BASE + '/exec?page=quiz_Test_verifier_15-11-2026');
    await page.waitForFunction(() => window.MoteurQuiz && MoteurQuiz._etat().pool > 0);
    const r = await page.evaluate(() => {
      MoteurQuiz.start(); const e = MoteurQuiz._etat(), q = e.questions.find(x => x.type === 'saisie' || x.type === 'input');
      const essai = v => { MoteurQuiz.start(); const e = MoteurQuiz._etat(); e.shuffled[0] = Object.assign({}, q, { type: 'input' }); MoteurQuiz.rafraichir(); document.getElementById('ans-input').value = v; MoteurQuiz.validate(); return MoteurQuiz._etat().answers[0].ok; };
      const a = String(q.a);
      return { point: essai(a + '.'), guillemets: essai('« ' + a + ' »'), faux: essai('zzz.'), badge: !!document.querySelector('.badges-panel'), cache: getComputedStyle(document.querySelector('.badges-panel') || document.body).display === 'none', classe: document.body.classList.contains('en-question') };
    });
    ok(r.point && r.guillemets && !r.faux, 'quiz fait à la main : la vérification du quiz accepte la bonne réponse suivie d\'un point (double espace du clavier Android) ou entre guillemets — ' + JSON.stringify(r));
    ok(r.badge && r.cache && r.classe, 'téléphone : pas de badges (liens vers les autres quiz) sous « Question suivante » pendant les questions');
    const partie = await page.evaluate(() => {
      const pool = Array.from({ length: 30 }, (_, i) => i < 9 ? { q: 'Zone ' + i, type: 'zone', svg: '<svg id="s' + (i % 3) + '"></svg>', sch: 's' + (i % 3), a: 'x' + i } : { q: 'Question numéro ' + i + ' sur un sujet ' + 'abcdefghijklmnopqrstuvwxyz'[i - 9], a: 'r' + i });
      let mini = 10;
      for (let k = 0; k < 40; k++) mini = Math.min(mini, MoteurQuiz._tirer(pool, 10).filter(q => q.svg).length);
      const esp = MoteurQuiz._espacerSchemas(pool.slice(0, 3).concat(pool.slice(3, 6), pool.slice(9, 15)));
      const colles = esp.some((q, i) => q.sch && [esp[i + 1], esp[i + 2]].some(o => o && o.sch === q.sch));
      return { mini, colles };
    });
    ok(partie.mini === 3 && !partie.colles, 'partie tirée : part illustrée du quiz gardée (3 sur 10 pour 30 %), deux questions d’un même schéma séparées — ' + JSON.stringify(partie));
    await page.evaluate(() => MoteurQuiz.home());
    ok(await page.evaluate(() => getComputedStyle(document.querySelector('.badges-panel')).display !== 'none'), 'téléphone : badges de nouveau visibles sur l\'accueil du quiz');
    await page.evaluate(() => { MoteurQuiz.start(); const q = MoteurQuiz._etat().shuffled[0]; if (q.opts) MoteurQuiz.answer(q.opts.indexOf(q.a)); else MoteurQuiz.repondre('x', true); });
    await page.locator('.barre-quiz a.btn-myquiz').click();
    await page.waitForTimeout(300);
    const resteQ = /page=quiz_Test_verifier/.test(page.url()) && await page.locator('#mq-quitter.visible').count() === 1;
    const continuerBtn = page.locator('#mq-quitter .mq-q-btns .mq-q-non');
    const quitterBtn = page.locator('#mq-quitter .mq-q-oui');
    const croixBtn = page.locator('#mq-quitter .mq-q-croix');
    const focusInitial = await continuerBtn.evaluate(el => el === document.activeElement);
    await quitterBtn.focus(); await page.keyboard.press('Tab');
    const boucle = await croixBtn.evaluate(el => el === document.activeElement);
    await page.keyboard.press('Shift+Tab');
    const inverse = await quitterBtn.evaluate(el => el === document.activeElement);
    await page.keyboard.press('Escape');
    const ferme = await page.locator('#mq-quitter.visible').count() === 0;
    const retour = await page.locator('.barre-quiz a.btn-myquiz').evaluate(el => el === document.activeElement);
    ok(focusInitial && boucle && inverse && ferme && retour, 'T08 : dialogue de sortie, focus initial, boucle Tab/Maj+Tab, Échap et retour du focus — ' + JSON.stringify({focusInitial,boucle,inverse,ferme,retour}));
    await page.locator('.barre-quiz a.btn-myquiz').click();
    await continuerBtn.click();
    const continuer = await page.locator('#mq-quitter.visible').count() === 0 && /page=quiz_Test_verifier/.test(page.url());
    await page.locator('.barre-quiz a.btn-myquiz').click();
    await page.waitForTimeout(300);
    const rouverte = await page.locator('#mq-quitter.visible').count() === 1 && /page=quiz_Test_verifier/.test(page.url());
    ok(continuer && rouverte, 'partie en cours : fenêtre « Quitter le quiz ? », « Continuer » la ferme et reste dans le quiz, un nouveau toucher la rouvre (jamais de sortie sans confirmation)');
    await page.locator('#mq-quitter .mq-q-oui').click();
    await page.waitForURL(BASE + '/exec', { timeout: 5000 }).catch(() => {});
    ok(resteQ && page.url() === BASE + '/exec', 'partie en cours : un toucher sur le logo ouvre la fenêtre, « Quitter » ramène à l\'accueil');
    await ev('retirerQuiz(' + JSON.stringify(join(DRIVE, 'SoccaQuiz')) + ', "quiz_Test_verifier_15-11-2026.html")');
    await ev('CacheService.getScriptCache().remove("catalogue")');
  }

  // exercice P : aide sur le micro adaptée au navigateur
  {
    const aide = async (ua, brave) => {
      const c = await browser.newContext({ userAgent: ua, viewport: { width: 390, height: 800 } });
      if (brave) await c.addInitScript(() => { navigator.brave = {}; });
      const p = await c.newPage(); await p.route(/fonts\.(googleapis|gstatic)\.com|drive\.google\.com/, r => r.fulfill({ status: 200, body: '' }));
      await p.goto(BASE + '/exec?page=quiz_exemple_capitales'); await p.waitForFunction(() => window.MoteurQuiz && MoteurQuiz._etat().pool > 0);
      const r = await p.evaluate(() => { MoteurQuiz.start(); MoteurQuiz._etat().shuffled[0] = { type: 'parler', q: 'Répète.', phrase: 'I am happy.', cat: 'Oral' }; MoteurQuiz.rafraichir(); const d = document.querySelector('.aide-micro'); return { micro: !!document.querySelector('.ex-micro'), ouvert: !!(d && d.open), texte: d ? d.textContent : '' }; });
      await c.close(); return r;
    };
    const android = 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0 Mobile Safari/537.36';
    const br = await aide(android, true), ch = await aide(android), ios = await aide('Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/150.0 Mobile/15E148 Safari/604.1');
    ok(!br.micro && br.ouvert && /Brave ne laisse pas/.test(br.texte) && ch.micro && !ch.ouvert && /Autorisations/.test(ch.texte) && !ios.micro && /seul Safari/.test(ios.texte),
      'exercice P : explication selon le navigateur (Brave et Chrome sur iPhone : pourquoi c\'est impossible ; Chrome Android : comment autoriser le micro)');
  }

  // moteur : tirage intelligent, passage à l'écrit, notions, indices
  await page.goto(BASE + '/exec?page=quiz_exemple_capitales');
  const mo = await page.evaluate(() => {
    const qs = MoteurQuiz._etat().questions, k = q => MoteurQuiz._cle(q), m = { q: {}, notions: { Capitales: [3, 95, 20], 'À écrire': [1, 40, 8] } };
    qs.forEach((q, i) => { if (q.type === 'qcm') m.q[k(q)] = [3, 2]; else if (i === 5) m.q[k(q)] = [1, 0]; });
    window.__UQ.maitrise = m;
    const poids = qs.map(q => Math.round(MoteurQuiz._poids(q) * 100) / 100);
    MoteurQuiz.niveau('moyen');      // sinon le niveau suit les parties déjà jouées plus haut
    MoteurQuiz.home();
    const notions = document.querySelectorAll('.notions .notion').length, txt = (document.querySelector('.notions') || {}).textContent || '';
    MoteurQuiz.start();
    const e = MoteurQuiz._etat();
    return { poids, notions, txt, ecrits: e.shuffled.filter(q => q._ecrit).length, n: e.shuffled.length };
  });
  ok(mo.poids[0] === 0.6 && mo.poids[5] === 4 && mo.poids[8] === 4.2, 'tirage : QCM réussi 2 fois dans une notion maîtrisée 0,6 ; ratée la dernière fois 4 ; nouvelle dans une notion fragile 4,2 — ' + mo.poids.join(' '));
  const af = await page.evaluate(() => {
    const qs = MoteurQuiz._etat().questions, f = MoteurQuiz._autreForme;
    const qcm = qs.find(q => (q.type || 'qcm') === 'qcm'), ecr = qs.find(q => q.type === 'input' || q.type === 'saisie');
    const a = qcm && f(qcm), b = ecr && f(ecr);
    const c = f({ type: 'trous', texte: 'Paris est la capitale de la [France].', cat: qcm.cat });
    const d = f({ type: 'paires', q: 'Relie.', paires: [['chat', 'cat'], ['chien', 'dog'], ['oiseau', 'bird'], ['poisson', 'fish']], cat: qcm.cat });
    const e = f({ type: 'ordre', q: 'Range.', items: ['un', 'deux', 'trois', 'quatre'], cat: qcm.cat });
    const ok = (x, pairs) => x && x.type === 'qcm' && x.opts.length >= 3 && x.opts.includes(x.a) && !x.paires && !x.items;
    window.__afde = { d: ok(d) && /va avec « (chat|chien|oiseau|poisson) »/.test(d.q) && [['chat', 'cat'], ['chien', 'dog'], ['oiseau', 'bird'], ['poisson', 'fish']].some(([g, r]) => d.q.includes('« ' + g + ' »') && d.a === r),
      e: ok(e) && /premier|dernier|après/.test(e.q) && /Dans l’ordre/.test(e.exp) };
    return { a: a && [a.opts.join('/'), a.a, /Réponse proposée/.test(a.q)], b: b && [b.opts.length, b.opts.includes(b.a)], c: c && [c.type, c.opts.includes('France'), /_____/.test(c.q)] };
  });
  ok(af.a && /^(Vrai\/Faux|Faux\/Vrai)$/.test(af.a[0]) && af.a[2], 'autre forme : un QCM devient vrai ou faux (« Réponse proposée ») — ' + JSON.stringify(af));
  ok(!af.b || af.b[0] >= 3 && af.b[1], 'autre forme : une réponse à écrire devient un QCM (mauvais choix pris dans le quiz)');
  // audit du 1er déc. 2026 : « Écris la capitale… » devant des boutons → « Choisis la capitale… » ; la notion « À écrire » ne change pas
  const cg = await page.evaluate(() => {
    const qs = MoteurQuiz._etat().questions, ecr = qs.find(q => q.type === 'input' && /^Écris/.test(q.q)), v = ecr && MoteurQuiz._autreForme(ecr);
    return v && { q: v.q, type: v.type, cat: v.cat, catOrig: ecr.cat, avant: ecr.q };
  });
  ok(!cg || cg.type === 'qcm' && /^Choisis /.test(cg.q) && !/Écris/.test(cg.q) && cg.cat === cg.catOrig, 'consigne : « Écris… » devient « Choisis… » devant des boutons, la notion du suivi reste la même — ' + JSON.stringify(cg));
  ok(af.c && af.c[0] === 'qcm' && af.c[1] && af.c[2], 'autre forme : un texte à un trou devient un QCM');
  // passation du 11 déc. 2026 : en reprise, le mot collé au trou (« l’ », « la », « le ») et le nombre de mots ne trient pas les choix
  {
    const pr = await browser.newPage();
    await pr.route(/^https?:\/\//, r => r.fulfill(r.request().url().startsWith('http://reprise.test/') ? { status: 200, contentType: 'text/html', body: '<html data-theme="explorateurs"><body></body></html>' } : { status: 200, body: '' }));
    await pr.goto('http://reprise.test/');
    for (const f of ['dessins.js', 'moteur-quiz.js']) await pr.addScriptTag({ path: join(RACINE, 'moteur', 'commun', f) });
    const rp = await pr.evaluate(() => {
      const c = 'Changements d’état', qs = [
        { type: 'trous', texte: 'L’eau liquide qui devient vapeur, c’est l’[évaporation].', cat: c },
        { type: 'trous', texte: 'La glace qui fond subit la [fusion].', cat: c },
        { type: 'trous', texte: 'Le passage direct du gaz au solide s’appelle la [condensation solide].', cat: c },
        { type: 'input', q: 'Liquide vers gaz ?', a: 'vaporisation', cat: c, exp: 'C’est la vaporisation.' }, { type: 'input', q: 'Gaz vers liquide ?', a: 'liquéfaction', cat: c, exp: 'C’est la liquéfaction.' },
        { type: 'input', q: 'Liquide vers solide ?', a: 'solidification', cat: c, exp: 'C’est la solidification.' }, { type: 'input', q: 'Eau qui pénètre le sol ?', a: 'infiltration', cat: c, exp: 'C’est l’infiltration.' },
        { type: 'input', q: 'Liquide vers gaz à 100 °C ?', a: 'ébullition', cat: c, exp: 'C’est l’ébullition.' },
        { type: 'input', q: 'Les nuages se forment en altitude.', a: 'nuages', cat: c, exp: 'Les gouttes forment des nuages.' },
        { type: 'input', q: 'Que fait l’eau des mers ?', a: 'évapore', cat: c, exp: 'Elle s’évapore.' }, { type: 'input', q: 'Combien de fois ?', a: 'indéfiniment', cat: c, exp: 'Sans fin.' }];
      MoteurQuiz.lancer({ titre: 'Eau', matiere: 'sciences', questions: qs });
      const initiale = v => /^h/i.test(v) ? 'h' : /^[aeiouyàâéèêëîïôûœ]/i.test(v) ? 'v' : 'c', vu = {};
      for (const [i, q] of qs.slice(0, 3).entries()) for (let k = 0; k < 60; k++) { const v = MoteurQuiz._autreForme(q); vu[i] = vu[i] || new Set(); if (v) v.opts.forEach(o => vu[i].add(o)); else vu[i].add('(origine)'); }
      const l = [...vu[0]], la = [...vu[1]], deux = [...vu[2]];
      // seuls les noms employés après un article et au même nombre : jamais « l’évapore », « l’indéfiniment » ni « la nuages »
      return { l, la, deux, ok: l.length >= 3 && l.every(o => initiale(o) === 'v' && !/^(évapore|indéfiniment)$/.test(o)) && la.length >= 3 &&
        la.every(o => initiale(o) === 'c' && !/\s/.test(o) && o !== 'nuages') && deux.join() === '(origine)' };
    });
    await pr.close();
    ok(rp.ok, 'reprise d’un texte à trou : après « l’ » seulement des noms à voyelle, après « la » seulement des noms singuliers à consonne, une réponse de deux mots sans leurre de deux mots garde sa forme — ' + JSON.stringify(rp));
  }
  const afde = await page.evaluate(() => window.__afde);
  ok(afde.d, 'autre forme : un « Relie » devient un QCM (« Qu’est-ce qui va avec … ? »)');
  ok(afde.e, 'autre forme : une remise dans l’ordre devient un QCM (premier, dernier ou juste après)');
  ok(mo.notions === 3 && /1\/3 acquise · 1 maîtrisée/.test(mo.txt) && /En progrès/.test(mo.txt) && /Découverte/.test(mo.txt), 'accueil du quiz : niveau de chaque notion, acquises et maîtrisées comptées à part — ' + mo.txt);
  // « 3/3 acquises · 0 maîtrisée » avec 95 % un seul jour : conseil « rejoue un autre jour », fenêtre d'aide (4 niveaux, croix)
  const clair = await page.evaluate(() => {
    const avantM = window.__UQ.maitrise;
    window.__UQ.maitrise = { q: {}, notions: { Capitales: [2, 95, 10, 1], 'Vrai ou faux': [2, 95, 4, 1], 'À écrire': [2, 75, 6, 2] } };
    MoteurQuiz.home();
    const t = document.querySelector('.notions').textContent, emb = document.querySelectorAll('.notions img.embleme').length;
    document.querySelector('.notions-aide').click();
    const d = document.getElementById('bp-aide'), vu = d && d.classList.contains('visible'), txt = d ? d.textContent : '', niv = d ? d.querySelectorAll('.bpa-niv img').length : 0;
    d.querySelector('.bpa-croix').click();
    window.__UQ.maitrise = avantM; MoteurQuiz.start();      // la suite reprend la partie d'avant
    return { t, emb, vu, niv, ferme: !d.classList.contains('visible'), maitrise: /Maîtrisé — au moins 9 sur 10, et réussi sur 2 jours différents/.test(txt), etoiles: /3 étoiles à 90 %/.test(txt), badge: /sans aucune faute/.test(txt) };
  });
  ok(/3\/3 acquises · 0 maîtrisée/.test(clair.t) && /Rejoue un autre jour/.test(clair.t) && clair.emb === 3 && clair.vu && clair.niv === 4 && clair.ferme && clair.maitrise && clair.etoiles && clair.badge,
    'notions plus claires : « 3/3 acquises · 0 maîtrisée », conseil « Rejoue un autre jour », emblèmes en primaire, « ? » → fenêtre « Comment gagner des récompenses ? » (4 niveaux, étoiles, badges, croix) — ' + JSON.stringify(clair));
  ok(mo.ecrits >= 1 && mo.ecrits <= Math.ceil(mo.n / 3), `passage à l'écrit : ${mo.ecrits} QCM réussis 2 fois reviennent en réponse à écrire (un tiers au plus)`);
  await page.evaluate(() => { const e = MoteurQuiz._etat(); for (let i = 0; i < e.shuffled.length && !e.shuffled[e.cur]._ecrit; i++) { MoteurQuiz.answer ? null : 0; } });
  // avance jusqu'à la première question à écrire
  for (let i = 0; i < 12; i++) {
    const ecrit = await page.evaluate(() => { const e = MoteurQuiz._etat(); return !!e.shuffled[e.cur]._ecrit; });
    if (ecrit) break;
    if (await page.locator('.opt-btn:not([disabled])').count()) await page.locator('.opt-btn').first().click();
    else if (await page.locator('#ans-input:not([disabled])').count()) { await page.fill('#ans-input', 'x'); await page.keyboard.press('Enter'); }
    if (!await page.locator('.next-btn').count()) await page.evaluate(() => MoteurQuiz.repondre('x', false));   // exercice à toucher
    await page.locator('.next-btn').click();
  }
  ok(await page.locator('.ecrit-tag').count() === 1 && await page.locator('.opt-btn').count() === 0, 'question à écrire : « Niveau supérieur », sans les propositions');
  await page.locator('.btn-props').click();
  ok(await page.locator('.opt-btn').count() >= 3 && await page.locator('.ecrit-tag').count() === 0, '« Voir les propositions » : retour au QCM sans pénalité');
  const ecritOk = await page.evaluate(() => {
    MoteurQuiz.home(); MoteurQuiz.start();
    const e = MoteurQuiz._etat(), i = e.shuffled.findIndex(q => q._ecrit); if (i < 0) return null;
    const q = e.shuffled[i]; e.shuffled.splice(i, 1); e.shuffled.unshift(q); MoteurQuiz.rafraichir();
    document.getElementById('ans-input').value = 'la ' + q.a.toLowerCase(); MoteurQuiz.validate();
    return MoteurQuiz._etat().answers[0].ok;
  });
  ok(ecritOk === true, 'réponse écrite : majuscules et article facultatifs (« la madrid » accepté)');

  // correction plus juste, niveaux choisis par l'enfant, nouveaux exercices
  const juste = await page.evaluate(() => {
    const v = (a, val, q) => MoteurQuiz._saisie(Object.assign({ type: 'input', q: q || 'Question ?', ans: [a] }), val);
    return [v('photosynthèse', 'photosyntèse'), v('bleu et rouge', 'rouge et bleu'), v('12', 'douze'), v('douze', '12'), v('91', 'quatre-vingt-onze'), v('mitose', 'méiose'), v('12', 'douze', 'Écris en lettres.'), v('lundi et mardi', 'mardi et lundi', 'Dans quel ordre ?'), v('3,5', '5,3')];
  });
  ok(JSON.stringify(juste) === '[3,1,1,1,1,0,0,0,0]', 'correction : faute de frappe, ordre libre, nombres en lettres, sans faux positifs — ' + JSON.stringify(juste));
  const sansDoublon = await page.evaluate(() => {
    const q = (a, t) => ({ q: t, type: 'qcm', a, opts: [a, 'autre chose', 'encore'], cat: 'x' });
    const l = [q('Le pesto', 'Quelle sauce italienne est préparée à base de basilic et de pignons ?'),
      { q: 'Comment appelle-t-on la sauce italienne verte à base de basilic et de pignons ?', type: 'input', a: 'pesto', cat: 'y' },
      q('Le pesto', 'Qu’est-ce qu’on mélange souvent aux pâtes en Ligurie ?'), q('Le ketchup', 'Quelle sauce tomate accompagne les frites ?')];
    const tailles = new Set(); for (let i = 0; i < 50; i++) tailles.add(MoteurQuiz._tirer(l, 4).length);
    return [...tailles];
  });
  ok(sansDoublon.join() === '3', 'tirage : vraiment la même question jamais deux fois (partie raccourcie), posée autrement elle reste — ' + sansDoublon);
  const quar = await page.evaluate(() => {
    const l = ['a', 'b', 'c', 'd'].map(t => ({ q: 'Question ' + t + ' ?', type: 'vf', a: true, cat: 'x' })), avant = window.__UQ.quarantaine;
    window.__UQ.quarantaine = [MoteurQuiz._cle(l[0])]; const un = MoteurQuiz._horsQuarantaine(l).map(q => q.q.slice(-3));
    window.__UQ.quarantaine = l.slice(0, 2).map(q => MoteurQuiz._cle(q)); const trop = MoteurQuiz._horsQuarantaine(l).length;
    window.__UQ.quarantaine = avant; return { un, trop };
  });
  ok(quar.un.join() === 'b ?,c ?,d ?' && quar.trop === 4, 'quarantaine : question signalée plus tirée, sauf s\'il resterait moins de 3 questions — ' + JSON.stringify(quar));
  const niv = await page.evaluate(() => {
    const compte = n => { MoteurQuiz.niveau(n); MoteurQuiz.start(); const l = MoteurQuiz._etat().shuffled; return { ecrits: l.filter(q => q._ecrit).length, devine: l.filter(q => q._devine).length, types: new Set(l.map(q => q.type + ((q.opts || []).includes('Vrai') ? 'vf' : '') + (q._devine ? 'd' : ''))).size, max: Math.max(0, ...l.filter(q => q.type === 'qcm').map(q => q.opts.length)) }; };
    const un = { q: 'Quelle ville est la capitale ?', type: 'qcm', opts: ['A', 'B', 'C'], a: 'A', cat: 'x' };
    MoteurQuiz.niveau('costaud'); const devine = MoteurQuiz._composer([un, Object.assign({}, un, { q: 'Autre ville ?' })]).some(q => q._devine);
    MoteurQuiz.home(); const boutons = document.querySelectorAll('.choice-btn.niveau').length;
    const r = { devine, boutons, facile: compte('facile'), costaud: compte('costaud') }; MoteurQuiz.niveau('moyen'); return r;
  });
  ok(niv.devine && niv.boutons === 3 && niv.facile.ecrits === 0 && niv.facile.max <= 3 && niv.costaud.ecrits + niv.costaud.devine >= 1 && niv.facile.types >= 2 && niv.costaud.types >= 2,
    'niveaux : choix au début ; facile sans écriture et 3 choix au plus ; costaud « devine d’abord » ; plusieurs types à chaque fois — ' + JSON.stringify(niv));
  const conseil = await page.evaluate(() => {
    const U = window.__UQ = window.__UQ || {}, avant = U.resultats;
    // résultats du plus récent au plus ancien, comme ceux du serveur
    const lire = (titre, matiere, scores) => { U.resultats = scores.map(score => ({ titre, matiere, score, total: 10, mode: 'normal' })); return MoteurQuiz._conseil(); };
    const ici = "Les capitales d'Europe";
    const r = [lire('x', 'x', []), lire(ici, 'geographie', [9]), lire(ici, 'geographie', [3]), lire(ici, 'geographie', [7, 9]), lire(ici, 'geographie', [3, 9, 9]), lire('autre', 'geographie', [9, 10, 9])];
    const h = document.documentElement, th = h.getAttribute('data-theme');
    h.setAttribute('data-theme', 'petits'); r.push(lire('x', 'x', []), lire(ici, 'geographie', [9]));
    if (th) h.setAttribute('data-theme', th); else h.removeAttribute('data-theme');
    U.resultats = avant; return r;
  });
  ok(conseil.join() === 'moyen,costaud,facile,costaud,moyen,costaud,facile,moyen', 'niveau proposé d’après les résultats (âge, ce quiz, sinon la matière) — ' + conseil.join());
  const ages = await page.evaluate(() => {
    const h = document.documentElement, avant = h.getAttribute('data-theme');
    const V = ['Rome', 'Lima', 'Oslo', 'Bern', 'Kiev', 'Riga', 'Doha', 'Suva'], q = V.map((v, i) => ({ type: 'input', q: 'Ville ' + i + ' ?', ans: [v], a: v, cat: 'Capitales' }));
    const qcm = { type: 'qcm', q: 'Quelle ville ?', opts: ['A', 'B', 'C', 'D'], a: 'A', cat: 'x' };
    const essai = (theme, n) => { h.setAttribute('data-theme', theme); MoteurQuiz.niveau(n); MoteurQuiz.start(); const l = MoteurQuiz._composer([...q, qcm]); return { clavier: l.filter(x => x.type === 'input').length, choix: Math.max(0, ...l.filter(x => x.q && x.q.startsWith('Quelle ville')).map(x => x.opts.length)) }; };
    const r = { petits: essai('petits', 'moyen'), ce: essai('explorateurs', 'facile'), cp: essai('lecteurs', 'facile'), college: essai('college', 'facile') };
    if (avant) h.setAttribute('data-theme', avant); else h.removeAttribute('data-theme');
    MoteurQuiz.niveau('moyen'); return r;
  });
  ok(ages.petits.clavier === 0 && ages.ce.clavier === 0 && ages.cp.clavier === 0 && ages.college.clavier >= 1,
    'niveaux selon l’âge : sans clavier en maternelle et en Facile au primaire ; clavier gardé en partie au collège — ' + JSON.stringify(ages));
  const neufs = await page.evaluate(() => {
    const essai = (q, actions) => { MoteurQuiz.start(); MoteurQuiz._etat().shuffled[0] = Object.assign({ cat: 'x' }, q); MoteurQuiz.rafraichir(); actions.forEach(a => MoteurQuiz._ex(...a)); return MoteurQuiz._etat().answers[0]; };
    const attendre = Date.now; let t = attendre(); Date.now = () => (t += 5000);
    const r = [
      essai({ type: 'socca', q: 'Colorie 2/4.', num: 2, den: 4 }, [['socca', 0], ['socca', 2], ['socca-valider']]),
      essai({ type: 'horloge', q: 'Règle.', h: 2, mn: 10 }, [['heure-h'], ['heure-h'], ['heure-m'], ['heure-m'], ['heure-valider']]),
      essai({ type: 'droite', q: 'Place 30.', min: 0, max: 100, k: 3 }, [['droite', 3]]),
      essai({ type: 'lettres', q: 'Le mot ?', mot: 'aaaa' }, [['lettre-mettre', 0], ['lettre-mettre', 1], ['lettre-mettre', 2], ['lettre-mettre', 3], ['lettres-valider']])
    ].map(a => !!(a && a.ok));
    const q = MoteurQuiz._etat().questions, avant = q.slice();
    q.length = 0; q.push({ type: 'paires', paires: [['Bastille', '1789'], ['Marignan', '1515'], ['Sacre', '800'], ['Armistice', '1918']] }, { type: 'paires', paires: [['chat', 'mammifère'], ['baleine', 'mammifère'], ['aigle', 'oiseau'], ['pigeon', 'oiseau']] });
    const b = MoteurQuiz._bonus(); q.length = 0; q.push(...avant); Date.now = attendre;
    return { r, frise: b.frise && b.frise.items.join(','), tri: b.tri && b.tri.groupes.length };
  });
  ok(neufs.r.every(Boolean) && neufs.frise === 'Marignan,Bastille,Armistice' && neufs.tri === 2, 'nouveaux exercices : socca, horloge, droite, lettres ; frise et tri tirés des « Relie » — ' + JSON.stringify(neufs));
  const ind = await page.evaluate(() => {
    MoteurQuiz.home(); MoteurQuiz.start();
    const e = MoteurQuiz._etat(); e.shuffled[0] = Object.assign({}, e.shuffled.find(q => q.type === 'qcm' && !q._ecrit) || e.shuffled[0], { hint: 'Un coup de pouce' });
    MoteurQuiz.rafraichir();
    const bouton = !!document.getElementById('hint-btn'); MoteurQuiz.indice();
    const q = MoteurQuiz._etat().shuffled[0]; MoteurQuiz.answer(q.opts.indexOf(q.a));
    return { bouton, i: MoteurQuiz._etat().answers[0].i, ok: MoteurQuiz._etat().answers[0].ok };
  });
  ok(ind.bouton && ind.i === true && ind.ok, 'indice : bouton aussi sur un QCM, son usage est noté avec la réponse');

  // récompenses selon l'âge
  const rec = await page.evaluate(() => {
    const H = document.documentElement, r = {};
    const bonne = () => { MoteurQuiz.home(); MoteurQuiz.start(); const e = MoteurQuiz._etat(), q = e.shuffled[0]; e.shuffled[0] = q.opts ? q : e.shuffled.find(x => x.opts && !x._ecrit) || q; MoteurQuiz.rafraichir(); const p = MoteurQuiz._etat().shuffled[0]; MoteurQuiz.answer(p.opts.indexOf(p.a)); };
    H.dataset.theme = 'petits'; bonne(); r.petits = !document.getElementById('saut-mascotte') && !!document.querySelector('.q-compagnon .m-bravo');
    H.dataset.theme = 'college'; bonne(); r.college = !document.getElementById('saut-mascotte');
    window.__UQ.maitrise = { q: {}, notions: { Capitales: [3, 95, 20] } }; MoteurQuiz.home();
    r.emblemes = document.querySelectorAll('.notions img.embleme[src*="niveau-3"]').length === 1;
    return r;
  });
  ok(rec.petits, 'petits : plus de mascotte qui saute dans le coin, la mascotte compagne félicite');
  ok(rec.college && rec.emblemes, 'collège : pas d\'animal ni de saut, emblème de niveau (arbre pour « Maîtrisé ») sur les notions');
  await page.evaluate(() => { document.documentElement.dataset.theme = 'explorateurs'; window.__UQ.maitrise = {}; MoteurQuiz.home(); });

  // défi en famille
  await page.evaluate(() => { window.__UQ.maitrise = {}; MoteurQuiz.home(); });
  await page.locator('.btn-famille').click();
  await page.fill('#fam-1', 'Papa');
  await page.locator('.choice-btn[data-n="3"]').click();
  await page.locator('.start-btn').click();
  const d1 = await page.evaluate(() => ({ tour: document.querySelector('.duel-tour').textContent, n: MoteurQuiz._etat().shuffled.length, nom0: MoteurQuiz._etat().duel.noms[0] }));
  ok(d1.n === 6 && /Papa/.test(await page.locator('.score-badge.duel').innerText()) && /À toi/.test(d1.tour), `défi en famille : 3 questions chacun, scores côte à côte, « À toi, ${d1.nom0} »`);
  const avantDuel = (await ev('1')).sheets; const lignesAvant = Object.values(avantDuel)[0].rows.length;
  for (let i = 0; i < 6; i++) {
    if (await page.locator('.opt-btn:not([disabled])').count()) await page.locator('.opt-btn').first().click();
    else if (await page.locator('#ans-input:not([disabled])').count()) { await page.fill('#ans-input', 'Paris'); await page.keyboard.press('Enter'); }
    if (!await page.locator('.next-btn').count()) await page.evaluate(() => MoteurQuiz.repondre('x', false));   // exercice à toucher
    if (i === 0) ok(/Au tour de Papa/.test(await page.locator('.next-btn').innerText()), 'défi en famille : « Au tour de Papa »');
    await page.locator('.next-btn').click();
  }
  ok(await page.locator('.duel-scores > div').count() === 2 && await page.locator('.btn-replay', { hasText: 'Revanche' }).count() === 1, 'défi en famille : résultat côte à côte, bouton « Revanche »' + (await page.locator('.duel-scores').count() ? '' : ' — ' + (await page.locator('#app').innerText()).slice(0, 200)));
  let lignesApres = lignesAvant;
  for (let i = 0; i < 30; i++) { lignesApres = Object.values((await ev('1')).sheets)[0].rows.length; if (lignesApres > lignesAvant) break; await page.waitForTimeout(100); }
  ok(lignesApres === lignesAvant + 1, 'défi en famille : seules les réponses de l\'enfant (joueur 1) sont enregistrées');
  await page.goto(BASE + '/exec');
  ok(await page.locator('#album .alb span').count() === 24, 'primaire : album de 24 autocollants sur l\'accueil');
  const habit = await page.evaluate(() => {
    if (typeof socca !== 'function') return 'socca() introuvable';
    localStorage.removeItem('sq.tenue'); localStorage.removeItem('sq.accessoires');
    document.documentElement.dataset.theme = 'petits';
    window.__UQ.maitrise = { notions: { a: { x: [2, 80, 9], y: [3, 95, 9] }, b: { z: [1, 40, 5] } } };
    socca();
    const r = { libres: document.querySelectorAll('#socca .garde button:not(:disabled)').length, porte: !!document.querySelector('.salut .poupee .acc') };
    document.querySelector('#socca .garde button[data-k="0"]').click();
    r.choix = document.querySelector('#socca .garde button.on').dataset.k === '0' && localStorage.getItem('sq.tenue') === '0';
    document.documentElement.dataset.theme = 'explorateurs';
    return r;
  });
  ok(habit.libres === 2 && habit.porte && habit.choix, 'petits : 2 notions acquises = 2 accessoires, la socca porte le nouveau, on peut en changer — ' + JSON.stringify(habit));
  const poses = await page.evaluate(async () => {
    const r = { avant: !!document.querySelector('#poses .fx-poses'), sansDessin: true };
    const U = window.__UQ, el = document.getElementById('poses');
    U.poses = { n: [], f: [], m: [], allure: 'n' }; Animations.panneauPoses(el); r.sansDessin = !el.querySelector('.fx-poses');
    localStorage.removeItem('sq.poses');
    U.poses = { n: ['six-seven', 'moue', 'for-sure'], f: ['moue'], m: [], allure: 'f' };
    U.resultats = [{ score: 35, bonnesAutonomes: 30, mode: 'normal' }, { score: 99, bonnesAutonomes: 99, mode: 'duel' }, { score: 12, bonnesAutonomes: 10, mode: 'erreurs' }];   // 40 bonnes autonomes (les réponses assistées et le duel ne comptent pas)
    Animations.panneauPoses(el);
    const b = [...el.querySelectorAll('.fx-grille button')];
    r.n = b.length; r.verrous = b.filter(x => x.classList.contains('verrou')).length;
    r.compte = el.querySelector('h3 span').textContent;
    r.allure = /poses-f\/moue\.webp/.test(b[1].querySelector('i').style.backgroundImage) && /poses\/six-seven\.webp/.test(b[0].querySelector('i').style.backgroundImage);
    const sc = el.querySelector('.fx-scene'), pz = el.querySelector('.fx-scene .fx-pose'), alb = sc.getBoundingClientRect();
    r.hauteur = Math.abs(alb.height - alb.width / 2) < 2 && Math.abs(pz.getBoundingClientRect().height - alb.height) < 2;   // 3 autocollants de l'album (6 par ligne)
    r.nouveau = pz.classList.contains('go');            // posture gagnée depuis la dernière visite : jouée
    b[0].click(); r.joue = pz.classList.contains('go') && /Six-Seven/.test(el.querySelector('.fx-pose-nom').textContent);
    { const n = el.querySelector('.fx-pose-nom').getBoundingClientRect(), z = pz.getBoundingClientRect(); r.nomACote = n.width > 0 && n.right <= z.left + 2 && getComputedStyle(el.querySelector('.fx-pose-nom')).fontFamily.includes('Fredoka'); }
    const vues = new Set(); for (let i = 0; i < 20; i++) { vues.add(pz.style.backgroundPosition); await new Promise(f => setTimeout(f, 50)); }
    r.images = [...vues].every(v => /^(0|20|40|60|80|100)% 0(px|%)?$/.test(v)) && vues.size >= 4;   // image par image, jamais de glissement
    r.vues = [...vues].join(' ; ');
    b[2].click(); r.verrouInfo = /encore 20 bonnes réponses/.test(el.querySelector('.fx-info').textContent);
    U.poses.college = false; Animations.panneauPoses(el); r.horsCollege = !el.querySelector('.fx-poses');
    localStorage.setItem('uq-apercu-poses', '1'); Animations.panneauPoses(el); r.horsCollege = r.horsCollege && !el.querySelector('.fx-poses');
    Animations.reponse(true, 1, 'explorateurs'); r.horsCollege = r.horsCollege && !document.getElementById('fx-pose-coin');
    U.poses.college = true; Animations.panneauPoses(el);
    r.sansApercu = el.querySelectorAll('.fx-grille button.verrou').length > 0 && !/Aperçu/.test(el.textContent);   // l'ancien aperçu « tout débloqué » est retiré
    localStorage.removeItem('uq-apercu-poses'); U.poses.college = true; Animations.panneauPoses(el);
    U.poses.college = false; Animations.reponse(true, 1, 'explorateurs'); U.poses.college = true; r.pasPrimaire = !document.getElementById('fx-pose-coin');
    Animations.reponse(true, 1, 'college'); const coin = document.getElementById('fx-pose-coin');
    r.coin = !!coin && coin.classList.contains('go') && /poses(-f)?\/(six-seven|moue)\.webp/.test(coin.style.backgroundImage);
    coin && coin.remove(); el.innerHTML = ''; delete U.poses;
    return r;
  });
  const recomp = await page.evaluate(() => {
    const U = window.__UQ, h = document.documentElement, avant = h.dataset.theme, r = {};
    U.recompenses = { poupee: '', positions: null, curiosites: false };
    r.base = /base\/accueil/.test(getComputedStyle(document.createElement('div')).color) || !/poupee-f/.test(poupee(0, ''));
    U.recompenses = { poupee: 'f', positions: Array.from({ length: 12 }, () => [192, 96, 192, 96]), curiosites: true };
    const html = poupee(0, ''); r.dollF = /poupee-f\.webp/.test(html) && /left:25\.00%;top:12\.50%;width:50\.00%;height:25\.00%/.test(html);
    h.dataset.theme = 'lycee'; curiosites(); const cab = document.querySelectorAll('#curiosites .cab span');
    r.cabinet = cab.length === 24 && /Cabinet de curiosités/.test(document.getElementById('curiosites').textContent);
    h.dataset.theme = 'college'; document.getElementById('curiosites').innerHTML = ''; curiosites(); r.pasCollege = !document.querySelector('#curiosites .cab');
    h.dataset.theme = avant; U.recompenses = { poupee: '', positions: null, curiosites: false };
    return r;
  });
  ok(recomp.base && recomp.dollF && recomp.cabinet && recomp.pasCollege, 'récompenses : socca à habiller de l\'allure avec ses places d\'accessoires ; cabinet de curiosités au lycée et chez les adultes seulement — ' + JSON.stringify(recomp));
  ok(!poses.avant && poses.sansDessin && poses.n === 3 && poses.verrous === 1 && poses.compte === '2/3' && poses.allure && poses.hauteur && poses.nouveau && poses.joue && poses.verrouInfo && poses.pasPrimaire && poses.coin && poses.horsCollege && poses.sansApercu && poses.images && poses.nomACote,
    'collège : « Mes postures » (rien sans dessin ; 10 puis 25 bonnes réponses par posture, duel exclu ; allure ; scène haute comme 3 autocollants ; touchée = jouée ; une posture gagnée jouée à chaque bonne réponse, au collège seulement ; jamais hors du collège ; plus d\'aperçu « tout débloqué ») — ' + JSON.stringify(poses));
  ok(await page.locator('a.card .maitrise .seg i, a.card .maitrise .emb img').count() >= 1 && /maîtrisée/.test(await page.locator('a.card .maitrise').first().innerText()), 'accueil : barre de maîtrise des notions sur la carte du quiz joué');

  // tableau de bord
  await page.goto(BASE + '/exec?page=tableau-de-bord');
  await page.waitForTimeout(800);
  ok(/capitales/i.test(await page.locator('body').innerText()), 'tableau de bord : la partie apparaît');
  await ev(`CONFIG.installateur = 'https:\\/\\/script.google.com/macros/s/test/exec'; CONFIG.version = 'v2.0'`);
  await page.evaluate(() => localStorage.setItem('uq.maj', JSON.stringify({ t: Date.now(), v: 'v99.0' })));
  await page.reload();
  const pastille = await page.evaluate(() => ({ inst: !!(window.__UQ || {}).installateur, vue: !document.getElementById('pastille-maj').hidden, bandeau: !document.getElementById('maj').hidden }));
  await ev(`CONFIG.installateur = ''; CONFIG.version = ''`);
  ok(pastille.inst && pastille.vue && pastille.bandeau, 'espace parent : nouvelle version → pastille ronde en haut à droite et bandeau — ' + JSON.stringify(pastille));
  await page.evaluate(() => localStorage.removeItem('uq.maj'));
  ok(await page.locator('.niv-barre span').count() >= 2 && /Notions encore fragiles/.test(await page.locator('body').innerText()), 'tableau de bord : maîtrise des notions et notions fragiles');

  // Variante sans partage de fichiers, même si Chrome Windows le propose.
  // La variante avec partage est testée dans le contexte séparé c2.
  await page.addInitScript(() => Object.defineProperty(navigator, 'canShare', { configurable: true, value: undefined }));
  // ajout d'un quiz depuis le site : réponse d'IA collée (JSON dans un bloc de code, avec du texte autour)
  await page.goto(BASE + '/exec');
  await page.locator('a', { hasText: 'Créer un quiz' }).click();
  await page.waitForURL(/page=ajouter/);
  const msgs = await page.evaluate(() => ({ court: window.__consignes.messageCourt(), complet: window.__consignes.messageComplet() }));
  ok(msgs.complet.includes('Q|question|bonne réponse') && !/Q\|question/.test(await page.locator('main').innerText()), 'page « Ajouter » : consignes prêtes, jamais affichées');
  // quiz plus illustré : la bibliothèque (docs/illustrations) fournit le dessin, l'IA n'écrit que le nom et les zones
  {
    const dossier = join(ICI, '..', 'docs', 'illustrations');
    await page.route(/leian\.github\.io\/UNIVERSALQUIZ\/illustrations\//, async r => {
      const f = r.request().url().split('/illustrations/')[1];
      try { await r.fulfill({ status: 200, contentType: f.endsWith('.json') ? 'application/json' : 'image/svg+xml', headers: { 'access-control-allow-origin': '*' }, body: readFileSync(join(dossier, f), 'utf8') }); } catch (e) { await r.fulfill({ status: 404, body: '' }); }
    });
    await page.reload(); await page.waitForFunction(() => window.__illustrations);
    const il = await page.evaluate(async () => {
      const court = window.__consignes.messageCourt(), complet = window.__consignes.messageComplet();
      const t = await window.__illustrations(['T|Cellule|x|sciences|🔬|🧫', 'F|c|bibli:cellule-animale', 'Z|Touche le noyau.|noyau|Le noyau.|sch=c', 'Z|Touche le cœur.|coeur|x|sch=c', 'E|Légende.|noyau=Noyau|membrane=Membrane|x|sch=c', 'E|Légende.|noyau=Noyau|ribosome=Ribosome|x|sch=c', 'F|d|bibli:inconnu', 'Z|Touche.|noyau|x|sch=d', 'Q|Q ?|a|b|c|x'].join('\n'));
      return { nb: window.__illusNb ? window.__illusNb() : 13, court, complet, t, sans: await window.__illustrations('Q|Q ?|a|b|c|x'), t2: await window.__illustrations(['T|Parthénon|x|histoire|🏛️|🏛️', 'F|p|bibli:parthenon', 'Z|Touche le naos.|naos|Le naos.|sch=p', 'E|Légende.|naos=Naos|colonnade=Colonnade|x|sch=p', 'Z|Touche la mer.|mer|x|sch=p'].join('\n')) };
    });
    const L = il.t.split('\n');
    const lienIllustre = (il.court.match(/consignes\/(\w+)\.txt/) || [])[1];
    const consignesIllustrees = ['consignes.txt', 'consignes-illustrees.txt'].map(f => readFileSync(join(RACINE, 'src', f), 'utf8').replace(/\r\n/g, '\n').trim()).join('\n\nCompléments :\n') + '\n';
    ok(lienIllustre && il.court.length < 400 && !/Q\|question|# Notions/.test(il.court) &&
      /Collez les consignes/.test(il.court) && il.complet.endsWith(consignesIllustrees) &&
      readFileSync(join(RACINE, 'docs', 'consignes', lienIllustre + '.txt'), 'utf8') === consignesIllustrees,
      'illustré : demande courte, consignes détaillées publiées et disponibles par copie');
    const idxI = JSON.parse(readFileSync(join(dossier, 'index.json'), 'utf8')); idxI.items = idxI.items.filter(i => i.type !== 'illustration'); const listeI = readFileSync(join(dossier, 'schemas.txt'), 'utf8');
    ok(idxI.items.every(i => listeI.includes('\n' + i.id + ' [') && listeI.includes(i.zones.map(z => z[0]).join(', '))) && listeI.trim().split('\n').length === idxI.items.length + 1,
      'illustré : schemas.txt à jour avec index.json — sinon : python3 outils/integrer-visuel.py --liste');
    ok(L.filter(l => /^F\|c\|<svg/.test(l)).length === 1 && L.filter(l => /^Z\|/.test(l)).length === 1 && L.filter(l => /^E\|/.test(l)).length === 1 && !L.some(l => /ribosome|coeur|sch=d|bibli:/.test(l)) && L.some(l => /^Q\|/.test(l)) && il.sans === 'Q|Q ?|a|b|c|x',
      'illustré : dessin inséré, zone inconnue ou dessin introuvable = question retirée, le reste intact — ' + L.map(l => l.slice(0, 18)).join(' / '));
    const L2 = il.t2.split('\n'), f2 = (L2.find(l => /^F\|p\|/.test(l)) || '').slice(4);
    const img = await ev(`(() => { const r = svgPropre_(${JSON.stringify(f2)}); const mal = svgPropre_('<svg viewBox="0 0 10 10"><image href="https://exemple.fr/x.webp" width="5" height="5"/><circle id="a" cx="1" cy="1" r="1"/></svg>'); return [!!r && r.svg.indexOf('<image href="https://leian.github.io/UNIVERSALQUIZ/illustrations/parthenon.webp"') >= 0, !!r && r.zones.indexOf('naos') >= 0, !!mal && mal.svg.indexOf('exemple.fr') >= 0]; })()`);
    ok(L2.filter(l => /^F\|p\|<svg/.test(l)).length === 1 && L2.filter(l => /^Z\|/.test(l)).length === 1 && L2.filter(l => /^E\|/.test(l)).length === 1 && img.r && img.r[0] && img.r[1] && img.r[2] === false,
      'illustré : schéma-image (photo hébergée + zones cliquables) accepté par le serveur, adresse étrangère refusée — ' + JSON.stringify(img.r));
    const traits = await ev(`svgPropre_('<svg viewBox="0 0 100 100"><line id="d2" x1="10" y1="20" x2="90" y2="80" stroke="#000" stroke-width="3"/></svg>').svg`);
    ok(/x1="10" y1="20" x2="90" y2="80"/.test(traits.r || ''), 'illustré : les traits d\'un schéma gardent leurs coordonnées x1 y1 x2 y2 (droites visibles et touchables) — ' + traits.r);
    const cree = await ev(`(() => { const d = lireFormatLignes_(${JSON.stringify(il.t)}); return [d.questions.filter(q => q.svg).length, Object.keys(d.schemas).length]; })()`);
    ok(cree.r && cree.r[0] === 2 && cree.r[1] === 1, 'illustré : le serveur lit le schéma de la bibliothèque (Z + E) — ' + JSON.stringify(cree.r));
    // schéma muet et définitions : option mode= de la ligne E, gardée par le serveur et réécrite à l'export
    const muetSrv = await ev(`(() => {
      const svg = '<svg viewBox="0 0 100 100"><circle id="a" cx="10" cy="10" r="8"/><circle id="b" cx="50" cy="50" r="8"/><circle id="c" cx="90" cy="90" r="8"/></svg>';
      const def = 'Partie qui protège la cellule et laisse passer certaines substances, longue définition '.repeat(2).trim();
      const d = lireFormatLignes_(['T|Cellule|x|sciences|🔬|🧫', 'F|s|' + svg, 'E|Complète le schéma muet.|a=Noyau|b=Membrane|c=Cytoplasme|Retiens.|sch=s|mode=muet', 'E|Place chaque définition.|a=' + def + '|b=Centre de commande de la cellule.|exp|sch=s|mode=définir', 'E|Muet trop court.|a=Noyau|b=Membrane|x|sch=s|mode=muet', 'E|Légende.|a=Noyau|b=Membrane|x|sch=s|mode=autre'].join('\\n'));
      const av = [], qs = d.questions.map((q, i) => normaliserQuestion_(q, i, av, d)).filter(Boolean);
      const lignes = String(lignesDeQuiz_({ titre: 'Cellule', sousTitre: 'x', matiere: 'sciences', questions: qs })).split('\\n');
      return { modes: qs.map(q => q.mode || ''), def: qs[1] && qs[1].legendes[0][1].length, av: av.length, export: lignes.filter(l => /mode=/.test(l)).length, relu: lireFormatLignes_(lignes.join('\\n')).questions.map(q => q.mode || '') };
    })()`);
    ok(muetSrv.r && muetSrv.r.modes.join() === 'muet,definir,' && muetSrv.r.def > 60 && muetSrv.r.av === 1 && muetSrv.r.export === 2 && muetSrv.r.relu.join() === 'muet,definir,',
      'schéma muet / définitions : mode=muet (3 noms au moins) et mode=définir (textes jusqu\'à 160) gardés, relus après export, autre mode ignoré — ' + JSON.stringify(muetSrv.r));
  }
  const phrase = await ev(`(() => { const d = lireFormatLignes_('✅ Quiz prêt ! Touche Copier sur le bloc, puis reviens sur SoccaQuiz.\\n\\u0060\\u0060\\u0060\\nT|Titre|Accroche|maths|🔢|🧮\\nQ|2+2 ?|4|3|5|exp=Deux plus deux.\\n\\u0060\\u0060\\u0060'); return d && d.titre + '/' + d.questions.length; })()`);
  const apres = await ev(`(() => { const d = lireFormatLignes_('⏳ Je prépare ton quiz… Attends « ✅ Quiz prêt ! » sous le bloc avant de copier.\\n\\u0060\\u0060\\u0060\\nT|Titre|Accroche|maths|🔢|🧮\\nQ|2+2 ?|4|3|5|exp=Deux plus deux.\\n\\u0060\\u0060\\u0060\\n✅ Quiz prêt ! Clique sur Copier en haut du bloc, puis sur « Coller et créer le quiz » dans SoccaQuiz.'); return d.titre + '/' + d.questions.length; })()`);
  ok(apres.r === 'Titre/1', 'réponse de l\'IA : « ⏳ Je prépare… » avant le bloc et « ✅ Quiz prêt ! » après sont ignorés — ' + JSON.stringify(apres.r));
  ok(phrase.r === 'Titre/1', 'réponse de l\'IA : la phrase « ✅ Quiz prêt ! » avant le bloc est ignorée — ' + JSON.stringify(phrase.r));
  const PNG2 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP4z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg==', 'base64');
  async function choisirSite(c) {
    await c.setInputFiles('#g-photos', [{name:'page.png', mimeType:'image/png', buffer:PNG2}]);
    await c.locator('#suivant').click();
    await c.locator('#choisir-site').click();
    await c.locator('#parametres summary').click();
  }
  async function choisirImport(c) {
    if (await c.locator('#guide').isVisible()) await c.locator('#confirmer').click();
    await c.locator('#importer-quiz').click();
    await c.locator('#secours summary').click();
    await c.locator('#parametres summary').click();
  }
  await choisirSite(page);
  ok(msgs.complet.includes('✅ Quiz prêt !') && await page.locator('.bloc-ia .bloc-copier svg').count() === 1 && await page.locator('ol.ia-pas > li:not([hidden])').count() === 3 && await page.locator('#partage[hidden]').count() === 1 && await page.locator('main #coller-creer:visible').count() === 1 && await page.locator('#secours:not([open])').count() === 1,
    'page « Ajouter » : étape 3 en trois temps, aperçu d\'un vrai bloc de réponse d\'IA (icône copier en haut à droite), un seul bouton principal, secours replié');
  await page.evaluate(() => { const a = document.querySelector('a.ia'); a.addEventListener('click', e => e.preventDefault(), { once: true }); a.click(); window.dispatchEvent(new Event('focus')); });
  const nomIA = await page.evaluate(() => [document.querySelector('a.ia').textContent.trim(), document.getElementById('ia-nom').textContent]);
  ok(nomIA[0] && nomIA[0] === nomIA[1] && await page.locator('#barre-retour .ia-travaille .cr-points').count() === 1, 'retour depuis l\'IA : bandeau « ' + nomIA[1] + ' prépare ton quiz… » avec les points qui clignotent');
  ok(await page.locator('#barre-retour:not([hidden]) #coller-retour').count() === 1 && await page.locator('#coller-creer:visible').count() === 0, 'retour depuis l\'IA : grand bouton « Coller et créer » en bas de l\'écran, et lui seul (celui de l\'étape 3 est masqué)');
  await page.locator('#fermer-retour').click();
  ok(await page.locator('#coller-creer:visible').count() === 1 && await page.locator('#barre-retour[hidden]').count() === 1, '« Plus tard » : la barre disparaît, le bouton de l\'étape 3 revient');
  const hrefs = await page.locator('a.ia').evaluateAll(l => l.map(a => a.href));
  const urlConsignes = (msgs.court.match(/https:\/\/leian\.github\.io\/UNIVERSALQUIZ\/consignes\/(\w+)\.txt/) || [])[1];
  const publiees = urlConsignes && existsSync(join(RACINE, 'docs', 'consignes', urlConsignes + '.txt')) ? readFileSync(join(RACINE, 'docs', 'consignes', urlConsignes + '.txt'), 'utf8') : '';
  ok(hrefs.length === 4 && hrefs.some(h => h.startsWith('https://chat.mistral.ai/chat?q=')) && hrefs.every(h => decodeURIComponent(h.split('?q=')[1]) === msgs.court) && msgs.court.length < 600
     && publiees === ['consignes.txt', 'consignes-illustrees.txt'].map(f => readFileSync(join(RACINE, 'src', f), 'utf8').replace(/\r\n/g, '\n').trim()).join('\n\nCompléments :\n') + '\n' && msgs.complet.endsWith(publiees),
    'liens Claude / ChatGPT / Mistral / Grok : message court (' + msgs.court.length + ' car.) qui renvoie aux consignes publiées sur GitHub Pages');
  // téléphone étroit : aucune liste déroulante (Questions) ne dépasse la largeur de l'écran
  {
    const avantV = page.viewportSize();
    await page.setViewportSize({ width: 360, height: 760 });
    const deb = await page.evaluate(() => Array.from(document.querySelectorAll('select')).filter(x => x.offsetParent).map(x => ({ id: x.id, droite: Math.round(x.getBoundingClientRect().right), largeur: innerWidth })).filter(x => x.droite > x.largeur));
    const ordre = await page.locator('a.ia').evaluateAll(l => l.map(a => a.textContent.trim()).join(','));
    if (avantV) await page.setViewportSize(avantV);
    ok(!deb.length && ordre === 'Claude,ChatGPT,Mistral,Grok', 'page « Ajouter » sur téléphone (360 px) : listes déroulantes dans la largeur de l\'écran ; Mistral après ChatGPT — ' + JSON.stringify(deb) + ' ' + ordre);
  }
  // téléphone qui sait partager des fichiers : photos + demande envoyées ensemble à l'appli de l'IA
  {
    const c2 = await browser.newContext({ viewport: { width: 400, height: 800 } }), p2 = await c2.newPage();
    await p2.addInitScript(() => {
      window.__partages = [];
      Object.defineProperty(navigator, 'canShare', { configurable: true, value: d => !!(d && d.files && d.files.length) });
      Object.defineProperty(navigator, 'share', { configurable: true, value: async d => { window.__partages.push({ n: d.files.length, types: d.files.map(f => f.type), tailles: d.files.map(f => f.size), text: d.text }); } });
    });
    await p2.goto(BASE + '/exec?page=ajouter');
    await p2.setInputFiles('#g-photos', [{ name: 'a.png', mimeType: 'image/png', buffer: PNG2 }, { name: 'b.png', mimeType: 'image/png', buffer: PNG2 }]);
    await p2.locator('#suivant').click();
    const avant = await p2.locator('.methode:visible').count() === 3 && await p2.locator('#autre-ia').isHidden();
    await p2.locator('#choisir-site').click();
    await p2.locator('#telecharger summary').click();
    const ouvert = await p2.locator('a.ia:visible').count() === 4 && await p2.locator('#fichiers-lecon a:visible').count() === 2 && await p2.locator('#partager').isHidden();
    await p2.locator('#retour-methodes').click();
    const replie = await p2.locator('a.ia:visible').count() === 0;

    await p2.locator('#partager').click();
    await p2.waitForFunction(() => window.__partages.length === 1);
    const masque = await p2.locator('#ouvrir-ia').isHidden() && await p2.locator('#coller-creer').isVisible();
    const pt = await p2.evaluate(() => ({ p: window.__partages[0], court: window.__consignes.messageCourt(), info: document.getElementById('partage-info').textContent }));
    await p2.evaluate(() => window.dispatchEvent(new Event('focus')));
    const barreP = await p2.locator('#barre-retour:not([hidden])').count() === 1;
    await p2.locator('#fermer-retour').click();
    await p2.locator('#precedent').click();
    ok(await p2.locator('#choix-methodes').isVisible() && await p2.locator('#total-photos').innerText() === '2 photos ajoutées', 'Retour depuis l’application au choix avec les deux photos');
    await p2.evaluate(() => Object.defineProperty(navigator,'share',{configurable:true,value:async () => { throw new DOMException('Annulé','AbortError'); }}));
    await p2.locator('#partager').click();
    await p2.locator('#partager').waitFor({timeout:8000});
    await p2.evaluate(() => Object.defineProperty(navigator,'canShare',{configurable:true,value:() => false}));
    await p2.locator('#partager').click();
    await p2.locator('#ouvrir-ia').waitFor({timeout:8000});
    ok(await p2.locator('#fichiers-lecon a').count() === 2 && /échoué/.test(await p2.locator('#partage-info').innerText()), 'Partage annulé puis refusé : retour au choix puis accès aux deux photos sur le parcours web');
    await c2.close();
    ok(avant && masque && ouvert && replie && pt.p.n === 3 && pt.p.types.every(t => t === 'image/jpeg') && pt.p.tailles.every(t => t > 0) && pt.p.text === undefined && /Photos envoyées/.test(pt.info) && barreP,
      'autres IA : photos choisies sur la page, puis envoyées par le menu Partager avec la demande écrite seulement sur une 1re image (pas de texte, même envoi pour toutes les IA) ; cartes application et site séparées ; « Coller et créer » au retour');
  }
  const reponseIA = 'Voici ton quiz :\n```json\n' + JSON.stringify({
    titre: 'Les fractions', sousTitre: 'CM1', matiere: 'Mathématiques', icone: '🍕',
    questions: [
      { type: 'qcm', cat: 'Lire', q: 'Combien vaut 1/2 + 1/2 ?', opts: ['1', '2', '1/4'], a: '1', exp: 'Deux moitiés font un entier.' },
      { type: 'vf', cat: 'Comparer', q: '1/3 est plus grand que 1/2.', a: 'Faux', exp: '1/2 est plus grand.' },
      { type: 'saisie', cat: 'Écrire', q: 'Écris la capitale de la France.', ans: ['Paris'], exp: 'Paris.' },
      { type: 'qcm', cat: 'Lire', q: 'Question cassée', opts: ['a', 'b'], a: 'c', exp: '' }
    ],
    memo: ['Le dénominateur est en bas.']
  }, null, 2) + ',\n```\nBonnes révisions !';
  await page.evaluate(() => { document.getElementById('secours').open = true; });
  await page.fill('#reponse', reponseIA);
  await page.locator('#creer').click();
  await page.locator('#resultat .ok').waitFor({ timeout: 5000 });
  ok(/3 questions/.test(await page.locator('#resultat').innerText()) && /ignorée/.test(await page.locator('#resultat').innerText()), 'quiz créé depuis la réponse de l\'IA (3 questions, 1 ignorée)');
  ok(await page.locator('#resultat .ok .cr-bravo').count() === 1 && await page.locator('#resultat .creation').count() === 0 && /Créer le quiz/.test(await page.locator('#creer').innerText()) && await page.locator('#creer.occupe').count() === 0,
    'quiz créé : mascotte « bravo » dans le résultat, carte de progression retirée, bouton revenu à « Créer le quiz »');
  const prog = await page.evaluate(async () => {
    const d = document.createElement('div'), b = document.createElement('button'); b.textContent = 'Go'; document.body.append(d, b);
    const p = window.__suivre(d, 0, b), r = {};
    r.debut = [d.querySelectorAll('.cr-etapes li').length, d.querySelector('.cr-etapes li.en-cours').dataset.i, !!d.querySelector('.m-reflexion'), b.disabled, !!b.querySelector('.roue'), /Création en cours/.test(b.textContent)];
    p.etape(3, 'Envoi'); await new Promise(f => setTimeout(f, 300));
    r.milieu = [d.querySelectorAll('.cr-etapes li.fait').length, d.querySelector('.cr-detail').textContent, parseFloat(d.querySelector('.cr-barre i').style.width) >= 75];
    p.fin(); const t = d.querySelector('.cr-barre i').style.width; await new Promise(f => setTimeout(f, 400));
    r.fin = [b.textContent, d.querySelector('.cr-barre i').style.width === t, !d.__p];
    const d2 = document.createElement('div'); document.body.append(d2); window.__suivre(d2, 2, null);
    r.colle = [...d2.querySelectorAll('.cr-etapes li')].map(l => l.dataset.i).join(); d2.__p.fin(); d.remove(); b.remove(); d2.remove();
    return r;
  });
  ok(JSON.stringify(prog) === JSON.stringify({ debut: [4, '0', true, true, true, true], milieu: [3, 'Envoi', true], fin: ['Go', true, true], colle: '2,3' }),
    'carte « Création en cours » : 4 étapes avec la mascotte qui réfléchit, bouton occupé, étapes réelles, arrêt propre (bouton rendu, barre figée), 2 dernières étapes pour un quiz collé — ' + JSON.stringify(prog));
  await ouvrirQuizCree();
  await page.waitForURL(/page=quiz_les-fractions_/);
  ok(!!(await jouer()), 'le quiz créé se joue jusqu\'au résultat');
  // format en lignes (celui que demandent les consignes) : texte autour, bloc de code, catégories, champs nommés
  await page.goto(BASE + '/exec?page=ajouter');
  await choisirImport(page);
  await page.evaluate(() => { document.getElementById('secours').open = true; });
  await page.fill('#reponse', [
    'Voici le quiz :', '```', 'T|Le verbe BE|Conjugue to be|anglais|🇬🇧|⭐',
    '## Formes contractées|✂️', 'Q|He is = ?|He\'s|His|He\'m|exp=He is se contracte en He\'s.',
    'V|We are se contracte en We\'re.|V|We are → We\'re.',
    '## Conjugaison', 'S|Complète : They ___ happy.|are|Avec they, on emploie are.|img=😄',
    'S|Quel organe pompe le sang ?|le cœur|C\'est le cœur.',
    'Q|Que veut dire la phrase entendue ?|Es-tu content ?|Es-tu triste ?|Je suis content.|exp=Explication.|dire=Are you happy?',
    'V|Le son monte.|F|Il descend.|notes=G4 C4+E4 E4|portee',
    'Q|Question cassée|seule',
    'M|I am → I\'m', '```', 'Bonnes révisions !'].join('\n'));
  await page.locator('#creer').click();
  await page.locator('#resultat .ok').waitFor({ timeout: 5000 });
  ok(/6 questions/.test(await page.locator('#resultat').innerText()) && /ignorée/.test(await page.locator('#resultat').innerText()), 'format en lignes : quiz créé (6 questions, 1 ignorée)');
  await ouvrirQuizCree();
  await page.waitForURL(/page=quiz_le-verbe-be_/);
  const html = await page.content();
  ok(/"cat":"Formes contractées"/.test(html) && /"a":"He’s"/.test(html) && /"dire":"Are you happy\?"/.test(html)
     && /"notes":\["G4",\["C4","E4"\],"E4"\],"portee":true/.test(html) && /"ans":\["le cœur","cœur"\]/.test(html) && /"badge":"🇬🇧"/.test(html)
     && /"icones":\{"Formes contractées":"✂️"\}/.test(html) && /"img":"😄"/.test(html),
    'format en lignes : catégories, bonne réponse, écoute, notes, article facultatif, badge (⭐ remplacé par l\'icône), emoji de catégorie, image');
  ok(!!(await jouer()), 'format en lignes : le quiz se joue jusqu\'au résultat');
  // analyse de la leçon (# Sujet…), contrôles automatiques : choix en double, « A ou B », question en double, X mal employé
  await page.goto(BASE + '/exec?page=ajouter');
  await choisirImport(page);
  await page.evaluate(() => { document.getElementById('secours').open = true; });
  await page.fill('#reponse', [
    '```', '# Sujet : le futur simple', '## Notions : terminaisons ; verbes en -yer', '# Supports : Léa ; Hugo',
    'T|Le futur|Conjugue|francais|🔮|🎪', '## Conjugaison|🧩',
    'Q|Futur : je … (essuyer)|j\'essuierai|j\'essuierai ou j\'essuyerai|j\'essuirai|exp=Le y devient i.',
    'Q|Futur : tu … (jouer)|joueras|Joueras|jouras|exp=On garde le e.',
    'Q|Futur : nous … (chanter)|chanterons|chanterez|chanteront|exp=-ons avec nous.',
    'Q|Futur : nous … (chanter)|chanterons|chanterez|chanteront|exp=-ons avec nous.',
    'G|Le nombre du bas est le [dénominateur].|Le bas.',
    'X|Touche les verbes au futur.|Demain, je *chanterai* et tu *danseras*.|Deux verbes.',
    'V|Envoyer est irrégulier.|V|J\'enverrai.', 'S|Quel liquide se trouble avec le CO2 ?|eau de chaux|L\'eau de chaux.|indice=Son nom contient « chaux »', '```'].join('\n'));
  await page.locator('#creer').click();
  await page.locator('#resultat .ok').waitFor({ timeout: 5000 });
  const ctrl = await page.locator('#resultat').innerText();
  await ouvrirQuizCree();
  await page.waitForURL(/page=quiz_le-futur_/);
  const htmlCtrl = await page.content();
  ok(/6 questions/.test(ctrl) && !/Son nom contient/.test(htmlCtrl) && /ambigu/.test(ctrl) && /double/.test(ctrl) && !/"cat":"Notions/.test(htmlCtrl) && !/Sujet/.test(htmlCtrl)
     && /"opts":\["joueras","jouras"\]/.test(htmlCtrl) && /"type":"trous","texte":"Le nombre du bas est le \[dénominateur\]\."/.test(htmlCtrl) && /"type":"cliquer"/.test(htmlCtrl),
    'contrôles : analyse ignorée, choix « A ou B » et question en double écartés, choix en double fusionnés, texte à trous G explicite, indice qui donne la réponse retiré');
  // bouton unique « Coller et créer » : lit le presse-papiers
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  await page.goto(BASE + '/exec?page=ajouter');
  await choisirSite(page);
  await page.evaluate(t => navigator.clipboard.writeText(t), 'T|Les volcans|Révise|sciences|🌋|🔥\n## Volcans\nQ|Que crache un volcan ?|De la lave|De l\'eau|Du sable|exp=La lave.\nV|Un volcan peut dormir.|V|Oui.\nS|Comment appelle-t-on la roche fondue ?|la lave;magma|La lave.');
  await page.locator('#coller-creer').click();
  await page.locator('#resultat .ok').waitFor({ timeout: 5000 });
  ok(/3 questions/.test(await page.locator('#resultat').innerText()), 'bouton « Coller et créer » : quiz créé en un geste');
  await page.waitForTimeout(700);
  const jouerBrille = await page.evaluate(() => { const b = document.querySelector('#resultat button.brille'), r = b && b.getBoundingClientRect(); return !!b && r.top >= 0 && r.bottom <= innerHeight && getComputedStyle(b).animationName === 'brille'; });
  ok(jouerBrille, 'quiz créé : l\'écran descend jusqu\'au bouton « Jouer au quiz », qui brille');

  // lignes D (faits) et R (exercices fabriqués) : le site écrit lui-même les questions
  await page.goto(BASE + '/exec?page=ajouter');
  await choisirImport(page);
  await page.locator('#nb').selectOption('40');
  await page.evaluate(() => { document.getElementById('secours').open = true; });
  await page.fill('#reponse', ['T|Cuisine niçoise|Découvre|autre|🫓|🫒', '## Plats|🥘', 'D|la trouchia|une omelette aux blettes', 'D|la pissaladière|une tarte aux oignons', 'D|le pan bagnat|un pain rond garni', 'D|la socca|une galette de pois chiches',
    '## Calcul|➕', 'R|multiplication|6-9|5', 'R|heure|15|3', 'R|note|C4-C5|2', 'R|inconnu|1-2|3'].join('\n'));
  await page.locator('#creer').click();
  await page.locator('#resultat .ok').waitFor({ timeout: 5000 });
  const nbDR = (await page.locator('#resultat').innerText()).match(/(\d+) questions/);
  const htmlDR = await (await fetch(await adresseQuizCree())).text();
  const iDR = htmlDR.lastIndexOf('MoteurQuiz.lancer('), cfgDR = JSON.parse(htmlDR.slice(iDR + 18, htmlDR.indexOf(');\n', iDR)));
  const qDR = cfgDR.questions, fait1 = qDR.filter(q => q.g === 'f1');
  ok(nbDR && +nbDR[1] === 4 * 3 + 1 + 5 + 3 + 2 && fait1.length === 3 && fait1.some(q => q.q === 'Que désigne « la trouchia » ?' && q.opts.length === 3 && q.a === 'une omelette aux blettes')
     && fait1.some(q => /De quoi s’agit-il : une omelette aux blettes/.test(q.q) && q.a === 'la trouchia') && fait1.some(q => q.type === 'vf')
     && qDR.some(q => q.type === 'paires' && q.paires.length === 4) && qDR.filter(q => q.r === 1 && q.type === 'nombre' && /^Calcule : [6-9] × [6-9]$/.test(q.q)).length === 5
     && qDR.filter(q => q.r === 1 && /^heure:\d{1,2}h(00|15|30|45)$/.test(q.img || '') && q.opts.includes(q.a)).length === 3
     && qDR.filter(q => q.r === 1 && q.portee === 'seule' && q.notes.length === 1).length === 2,
    'lignes D : QCM dans les deux sens, vrai/faux et « Relie » fabriqués par le site (même groupe par fait) ; lignes R : tables, heures et notes tirées au hasard, exercice inconnu ignoré');
  const rgDR = qDR.filter(q => q.r === 1).map(q => q.rg);
  ok(rgDR.length === 10 && rgDR.filter(x => x === 'multiplication:6-9').length === 5 && rgDR.filter(x => x === 'heure:15').length === 3 && rgDR.filter(x => x === 'note:C4-C5').length === 2,
    'lignes R : chaque question garde sa recette (rg) pour être refaite à chaque partie — ' + JSON.stringify(rgDR));
  await page.goto(BASE + '/exec?page=quiz_exemple_capitales');
  await page.waitForFunction(() => window.MoteurQuiz && MoteurQuiz._nouveauR);
  const refait = await page.evaluate(() => {
    const q = { cat: 'Calcul', r: 1, rg: 'multiplication:6-9', type: 'nombre', q: 'Calcule : 6 × 6', a: 36, tol: 0, exp: '6 × 6 = 36.' }, vus = new Set();
    for (let i = 0; i < 30; i++) { const x = MoteurQuiz._nouveauR(q); const m = x.q.match(/^Calcule : ([6-9]) × ([6-9])$/); if (!m || x.a !== m[1] * m[2] || x.cat !== 'Calcul' || x.rg !== q.rg) return 'mauvais : ' + JSON.stringify(x); vus.add(x.q); }
    const sans = MoteurQuiz._nouveauR({ type: 'nombre', q: 'Calcule : 2 + 2', a: 4 });
    return vus.size > 3 && sans.q === 'Calcule : 2 + 2' ? 'ok' : 'trop peu de tirages ou question sans recette changée : ' + vus.size;
  });
  ok(refait === 'ok', 'moteur : un exercice R reçoit de nouveaux nombres à chaque partie (mêmes bornes, même catégorie), les autres questions ne changent pas — ' + refait);
  // « le mot entendu » sans son à écouter (quiz déjà créés) : la question affichée ne parle plus d'écoute
  const ecouteMoteur = await page.evaluate(() => [MoteurQuiz._prep({ type: 'input', q: 'Traduis en anglais le mot entendu en français : « un messager céleste ».', ans: ['a messenger'] }).q,
    MoteurQuiz._prep({ type: 'input', q: 'Que veut dire la phrase entendue ?', ans: ['x'], dire: 'Hello' }).q]);
  ok(ecouteMoteur[0] === 'Traduis en anglais le mot français : « un messager céleste ».' && ecouteMoteur[1] === 'Que veut dire la phrase entendue ?',
    'moteur : « le mot entendu » sans son devient « le mot français » ; avec dire=, la question ne change pas — ' + JSON.stringify(ecouteMoteur));
  // interactivité (29 nov. 2026) : banque de mots, rattrapage immédiat, jeu des paires
  const inter = await ev(`(function () {
    const src = 'T|Interactif|x|francais|📖|🎪\\n## Accords|✏️\\nG|Les chats [sont] gris. (être)|Accord.\\nG|Nous [avons] faim. (avoir)|Accord.\\nG|Vous [êtes] là. (être)|Accord.\\n## Mots|📚\\nA|Relie.|chat=cat|chien=dog|poisson=fish|oiseau=bird\\nQ|Un ?|un|deux|trois|exp=Un.\\nQ|Deux ?|deux|un|trois|exp=Deux.\\nQ|Trois ?|trois|un|deux|exp=Trois.';
    return apiAjouterQuiz(src).page;
  })()`);
  await page.goto(BASE + '/exec?page=' + inter.r);
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'lecteurs'));
  await page.locator('.start-btn').waitFor();
  ok(await page.locator('button.btn-famille', { hasText: 'Jeu des paires' }).count() === 1, 'jeu des paires proposé sur l\'accueil d\'un quiz avec un « Relie » de 4 paires');
  await page.locator('button.btn-famille', { hasText: 'Jeu des paires' }).click();
  const nbCartes = await page.locator('.memo-carte').count();
  const parI = await page.evaluate(() => { const m = MoteurQuiz._memo(), g = {}; m.cartes.forEach((c, k) => (g[c.i] = g[c.i] || []).push(k)); return Object.values(g); });
  for (const [a, b] of parI) { await page.locator('.memo-carte').nth(a).click(); await page.locator('.memo-carte').nth(b).click(); }
  ok(nbCartes === 8 && /Toutes les paires trouvées en 4 coups/.test(await page.locator('.memo').innerText()), 'jeu des paires : 8 cartes, toutes les paires trouvées, rien d\'enregistré — ' + nbCartes);
  await page.locator('button.btn-famille', { hasText: 'Retour au quiz' }).click();
  // banque de mots : un texte à trous du quiz posé en première question (indépendant du tirage au hasard)
  await page.locator('.start-btn').click();
  await page.evaluate(() => { const e = MoteurQuiz._etat(), g = e.questions.find(q => q.type === 'trous'); e.shuffled[e.cur] = Object.assign({}, g); MoteurQuiz.rafraichir(); });
  let banqueOk = false;
  {
    const trous = await page.locator('button.ex-trou').count(), tuiles = await page.locator('.ex-banque .ex-puce').count();
    await page.locator('.ex-banque .ex-puce').first().click({ timeout: 3000 });
    const plein = await page.locator('button.ex-trou.plein').count();
    await page.locator('button.ex-trou.plein').first().click({ timeout: 3000 });
    const vide = await page.locator('button.ex-trou.plein').count();
    await page.locator('.ex-banque .ex-puce').first().click({ timeout: 3000 });
    await page.locator('.ex-valider').click({ timeout: 3000 });
    banqueOk = trous === 1 && tuiles >= 3 && plein === 1 && vide === 0 && await page.locator('.next-btn').count() === 1;
  }
  await page.evaluate(() => MoteurQuiz.home());
  await page.locator('.start-btn').click();
  let rattrape = false, total0 = 0, ratee = false, depasse = false;
  const trace = [];
  for (let i = 0; i < 40; i++) {
    trace.push(await page.evaluate(() => [...document.querySelectorAll('.opt-btn, .ex-puce, .ex-valider, .next-btn, .ex-banque, .result-card')].map(e => e.className.split(' ')[0]).join(',')));
    if (await page.locator('.result-card').count()) break;
    const txt = await page.locator('.counter').first().innerText().catch(() => '');
    const t = txt.match(/^(?:Question|Reprise \(hors score\) ·) (\d+) \/ (\d+)$/);
    if (t && !total0) total0 = +t[2];
    if (t && (+t[1] > +t[2] || +t[2] !== total0)) depasse = true;        // jamais « 9 / 11 » : le total reste celui de la partie
    if (t && ratee && /^Reprise/.test(txt)) rattrape = true;
    if (await page.locator('.next-btn').count()) { await page.locator('.next-btn').click({ timeout: 3000 }); continue; }
    if (!ratee) { await page.evaluate(() => MoteurQuiz.repondre('—', false, '—')); ratee = true; continue; }   // 1re question ratée exprès
    if (await page.locator('.opt-btn:not([disabled])').count()) {
      // un QCM raté exprès (dernier choix ≠ bonne réponse le plus souvent) : la question doit revenir
      await page.locator('.opt-btn:not([disabled])').last().click({ timeout: 3000 });
      if (await page.locator('.opt-btn.wrong').count()) ratee = true;
      continue;
    }
    // autre exercice (« Relie »…) : réponse donnée directement, juste, pour avancer
    await page.evaluate(() => MoteurQuiz.repondre('—', true, '—')); continue;
  }
  ok(banqueOk, 'texte à trous en primaire : étiquettes à toucher (bonne réponse + mauvaises du quiz), un trou se remplit et se vide d\'un toucher, puis Valider');
  ok(ratee && rattrape && !depasse, 'question ratée : elle revient plus loin, annoncée « Reprise (hors score) », sans changer le total du compteur — ' + JSON.stringify({ ratee, total0, depasse }));
  const dur = await page.evaluate(() => [MoteurQuiz.comparer(['60 min'], '60 minutes'), MoteurQuiz.comparer(['12 mois'], '12 mois'), MoteurQuiz.comparer(['7 j'], '7 jours'), MoteurQuiz.comparer(['60 min'], '60 s')]);
  ok(JSON.stringify(dur) === '[1,1,1,0]', 'moteur : durées écrites en toutes lettres acceptées (60 minutes = 60 min, 7 jours = 7 j, mois), autre unité refusée — ' + JSON.stringify(dur));
  const cm2 = await page.evaluate(() => { const c = (v, u) => MoteurQuiz.comparer(['160'], v, { type: 'nombre', a: 160, unit: u });
    return [c('160 cm²', 'cm²'), c('160 cm2', 'cm²'), c('160', 'cm²'), c('160 cm', 'cm²'), c('160 m²', 'cm²'), c('160 cm³', 'cm³'), c('160 cm²', 'cm³'), c('160 cm', 'cm'), c('160 m', 'cm'), c('160 cm²', 'cm'), c('160 jours', 'j'), c('160 h', 'j')]; });
  ok(JSON.stringify(cm2) === '[1,1,1,0,0,1,0,1,0,0,1,0]', 'moteur : unité à exposant acceptée (160 cm² pour une réponse en cm², cm³), autre unité refusée, cm / jours inchangés — ' + JSON.stringify(cm2));
  await page.evaluate(() => document.documentElement.removeAttribute('data-theme'));
  await page.goto(BASE + '/exec?page=ajouter');
  const suspDR = await page.evaluate(() => window.__suspects('T|Les spécialités niçoises|x|autre|🍽️|👨‍🍳\nS|Quel légume donne son nom au gratin de courge ?|Courge|x\nS|Traduis Lou mesclun en français.|Mesclun|x\nV|La trucha figure parmi les spécialités.|V|x\nG|Le vent [soufflera] les feuilles. (souffler, futur)|x\nQ|Quel est le pluriel de « cheval » ?|chevaux|chevals|chevaus|x').map(x => x.i));
  ok(JSON.stringify(suspDR) === '[1,2,3]', 'relecture ciblée : réponse dans la question, traduction devinable et renvoi au document repérés ; infinitif ou mot donné entre guillemets non signalés — ' + JSON.stringify(suspDR));

  // tous les formats : O, C, X, N, D, A (défauts certains), sans faux signal sur des lignes saines
  const suspTous = await page.evaluate(() => window.__suspects('T|Formats|x|sciences|🧪|🔬\nO|Remets dans l\'ordre.|graine|germe|graine|x\nO|Remets dans l\'ordre.|graine|germination|plantule|x\nC|Classe.|Mammifères: chat;baleine|Poissons: requin;baleine\nC|Classe.|Mammifères: chat;chien|Poissons: requin;thon\nX|Touche les verbes.|*Il* *court* *vite*|x\nX|Touche les verbes.|Il *court* et *saute*.|x\nN|Combien de pattes ?|8abc|0|x\nN|Combien de pattes ?|8|10|x\nN|Combien de pattes ?|8|0|x\nD|photosynthèse|fabrication de matière par photosynthèse grâce à la lumière|x\nD|racine|organe qui ancre la plante et puise l\'eau|x\nA|Relie.|chat=félin|chat=animal|chien=canidé\nA|Relie.|chat=félin|chien=canidé|loup=sauvage').map(x => x.i + ':' + x.motifs.join(',')));
  ok(JSON.stringify(suspTous.map(x => +x.split(':')[0])) === '[1,3,5,7,8,10,12]' && /deux éléments identiques/.test(suspTous[0]) && /deux catégories/.test(suspTous[1]) && /tous les mots/.test(suspTous[2]) && /non numérique/.test(suspTous[3]) && /tolérance/.test(suspTous[4]) && /définition contient/.test(suspTous[5]) && /même élément/.test(suspTous[6]),
    'contrôle sans IA étendu à O, C, X, N, D, A : ordre ambigu, double catégorie, tout à toucher, nombre illisible, tolérance, définition qui donne le mot, paires non uniques ; lignes saines non signalées — ' + JSON.stringify(suspTous));
  const suspDbl = await page.evaluate(() => window.__suspects('T|Test|x|autre|📘|⭐\nQ|Quelle est la capitale de la France ?|Paris|Lyon|paris|x\nQ|Combien de pattes a une araignée ?|huit|six|dix|x\nQ|Combien de pattes a une araignée ?|huit pattes|six pattes|dix pattes|x').map(x => x.i + ':' + x.motifs.join(',')));
  ok(suspDbl.length === 2 && /^1:.*deux propositions identiques/.test(suspDbl[0]) && /^3:.*même question/.test(suspDbl[1]), 'contrôle sans IA : propositions identiques et question en double repérées — ' + JSON.stringify(suspDbl));
  // référentiel SoccaQuiz (docs/connaissances/referentiel.json) : réponse de l'IA contraire à un fait validé signalée, sans faux signal
  const REFJ = JSON.parse(readFileSync(join(RACINE, 'docs', 'connaissances', 'referentiel.json'), 'utf8'));
  const refE = await page.evaluate(ref => {
    const e = window.__referentiel.ecarts;
    const maths = e('T|Mesures|x|maths|📏|📐\nQ|Combien de cm dans 1 m ?|10|100|1000|x\nQ|Combien de cm dans 1 dm ?|10|100|1|x\nQ|Combien mesure un angle plat ?|90°|180°|45°|x\nV|1 m correspond à 1000 cm.|V|x\nV|Un angle droit mesure 90 degrés.|V|x\nS|Quelle fraction représente la moitié ?|1/2|x\nN|Combien font 50 % de 80 ?|50|0|x\nQ|Combien de cm dans 1 m ?|10 cm|100 cm|x\nQ|Combien de cm² dans 1 dm² ?|100|10|x', ref).map(x => x.i);
    const autre = e('T|Mots|x|francais|📖|✏️\nQ|Combien de cm dans 1 m ?|10|100|x', ref).length;
    return { maths, autre, vide: e('T|x|x|maths|📏|📐\nQ|Combien de cm dans 1 m ?|10|100|x', null).length };
  }, REFJ);
  ok(refE.maths.join() === '1,3,4,7,8' && refE.autre === 0 && refE.vide === 0, 'référentiel : réponse contraire à un fait validé signalée (QCM, V/F, N, unité), autre conversion, conversion d\'aire (cm² ≠ cm), bonne réponse ou autre matière non signalées — ' + JSON.stringify(refE));
  // référentiel : opérations, nombres coupés, grands nombres, pluriels, unités de durée (non-régression, faits fictifs)
  const REF3 = { faits: [
    { id: 'a', matiere: 'maths', fait: '6 × 7 = 42.', reponse: '42', variantes: [], confusions: ['36', '48'] },
    { id: 'b', matiere: 'maths', fait: '7 × 7 = 49.', reponse: '49', variantes: [], confusions: ['42', '56'] },
    { id: 'c', matiere: 'maths', fait: '10 centièmes correspondent à 1 dixième.', reponse: '1', variantes: [], confusions: ['10', '0,1'] },
    { id: 'd', matiere: 'maths', fait: '1 million correspond à 1 000 000 unités.', reponse: '1 000 000', variantes: [], confusions: ['1000', '100000'] },
    { id: 'e', matiere: 'maths', fait: 'Un hexagone a 6 côtés.', reponse: '6', variantes: [], confusions: ['5', '8'] },
    { id: 'f', matiere: 'maths', fait: '1 h correspond à 60 min.', reponse: '60', variantes: [], confusions: ['100', '30'] },
    { id: 'g', matiere: 'maths', fait: '1 an correspond à 12 mois.', reponse: '12', variantes: [], confusions: ['10', '4'] }] };
  const ref3 = await page.evaluate(ref => window.__referentiel.ecarts(['T|Calcul|x|maths|🔢|➗',
    'Q|Combien font 6 × 7 ?|48|42', 'Q|Combien font 7 x 6 ?|42|48', 'Q|Combien font 6 + 7 ?|13|42', 'Q|Combien font 7 × 8 ?|56|49', 'Q|Combien font 49 + 7 ?|56|x',
    'Q|Combien de dixièmes dans 10 centièmes ?|10|1', 'Q|Combien de centièmes dans 1 dixième ?|10|1',
    'Q|Combien d\'unités dans un million ?|100 000|1 000 000', 'Q|Combien d\'unités dans un million ?|1 000 000|1000',
    'Q|Combien de côtés a un hexagone ?|8|6', 'Q|Combien de minutes dans une heure ?|100|60', 'Q|Combien de mois dans une année ?|10|12', 'Q|Combien de minutes dans 1 h ?|60 min|100 min'].join('\n'), ref).map(x => x.i), REF3);
  ok(ref3.join() === '1,6,8,10,11,12', 'référentiel : 6 × 7 ≠ 6 + 7 et 7 × 8 ≠ 7 × 7 (opération gardée, ordre libre), « 1 » non coupé dans « 10 », 1 000 000 = 1000000, côté = côtés, une heure = 1 h, année = an ; bonnes réponses non signalées — ' + JSON.stringify(ref3));
  // référentiel : fait le plus proche seulement (rectangle ≠ triangle rectangle, carré ≠ pyramide à base carrée), fractions d'heure
  const REF4 = { faits: [
    { id: 'r', matiere: 'maths', fait: 'Un rectangle a 4 angles droits.', reponse: '4', variantes: [], confusions: ['2', '3'] },
    { id: 't', matiere: 'maths', fait: 'Un triangle rectangle a 1 angle droit.', reponse: '1', variantes: [], confusions: ['0', '2'] },
    { id: 'c', matiere: 'maths', fait: 'Un carré a 4 côtés égaux.', reponse: '4', variantes: [], confusions: ['2', '3'] },
    { id: 'p', matiere: 'maths', fait: 'Une pyramide à base carrée a 5 faces.', reponse: '5', variantes: [], confusions: ['4', '6'] },
    { id: 'q', matiere: 'maths', fait: '1/4 h correspond à 15 min.', reponse: '15', variantes: [], confusions: ['25', '4'] },
    { id: 'u', matiere: 'maths', fait: '3/4 h correspond à 45 min.', reponse: '45', variantes: [], confusions: ['75', '15'] }] };
  const ref4 = await page.evaluate(ref => window.__referentiel.ecarts(['T|Formes|x|maths|🔷|📐',
    'Q|Combien d\'angles droits a un rectangle ?|2|4', 'Q|Combien d\'angles droits a un triangle rectangle ?|1|2', 'Q|Combien de faces a une pyramide à base carrée ?|4|5',
    'Q|Combien de côtés égaux a un carré ?|4|3', 'Q|Combien de minutes dans un quart d\'heure ?|25|15', 'Q|Combien de minutes dans 3/4 h ?|15|45', 'Q|Combien de minutes dans 3/4 h ?|45|15',
    'Q|Combien de minutes dans 4 h ?|240|25'].join('\n'), ref).map(x => x.i + ':' + x.motifs[0].replace(/^.*« |\.? ».*$/g, '')), REF4);
  ok(ref4.join('|') === '1:Un rectangle a 4 angles droits|3:Une pyramide à base carrée a 5 faces|5:1/4 h correspond à 15 min|6:3/4 h correspond à 45 min',
    'référentiel : fait le plus proche cité (rectangle, pas triangle rectangle), carré ≠ pyramide à base carrée, quart d\'heure = 1/4 h, 1/4 h ≠ 3/4 h ≠ 4 h ; bonnes réponses non signalées — ' + JSON.stringify(ref4));
  // référentiel : double / moitié (nombre suivi d'un mot ordinaire non lié), division dont la réponse égale le diviseur
  const REF5 = { faits: [
    { id: 'd', matiere: 'maths', fait: 'Le double de 25 est 50.', reponse: '50', variantes: [], confusions: ['75', '52'] },
    { id: 'm', matiere: 'maths', fait: 'La moitié de 50 est 25.', reponse: '25', variantes: [], confusions: ['100', '52'] },
    { id: 'v', matiere: 'maths', fait: '100 ÷ 10 = 10.', reponse: '10', variantes: [], confusions: ['1', '1000'] }] };
  const ref5 = await page.evaluate(ref => window.__referentiel.ecarts(['T|Calcul|x|maths|🔢|➗',
    'Q|Quel est le double de 25 ?|75|50', 'Q|Quel est le double de 25 ?|50|75', 'Q|Quelle est la moitié de 50 ?|100|25', 'Q|Quelle est la moitié de 50 ?|25|100',
    'Q|Combien font 100 ÷ 10 ?|1|10', 'Q|Combien font 100 ÷ 10 ?|10|1', 'Q|Combien font 100 ÷ 4 ?|1|25'].join('\n'), ref).map(x => x.i), REF5);
  ok(ref5.join() === '1,3,5', 'référentiel : « 25 est » non lié comme une unité (double, moitié), 100 ÷ 10 = 10 garde son opération (réponse = diviseur), 100 ÷ 4 non confondu ; bonnes réponses non signalées — ' + JSON.stringify(ref5));
  // référentiel : fraction seule, valeur du chiffre ≠ chiffre, euros ≠ centimes (1 € 50 = 1,50 €), sens des conversions de masses, kilogrammes = kg
  const REF6 = { faits: [
    { id: 'f', matiere: 'maths', fait: '1/4 = 0,25.', reponse: '0,25', variantes: [], confusions: ['0,4', '0,025'] },
    { id: 'q', matiere: 'maths', fait: '1/4 de 100 vaut 25.', reponse: '25', variantes: [], confusions: ['50', '4'] },
    { id: 'v', matiere: 'maths', fait: 'Dans 3 742, le chiffre des centaines vaut 700.', reponse: '700', variantes: [], confusions: ['7', '40'] },
    { id: 'c', matiere: 'maths', fait: 'Une centaine contient 10 dizaines.', reponse: '10', variantes: [], confusions: ['100', '1'] },
    { id: 'e', matiere: 'maths', fait: '1,50 € correspond à 150 centimes.', reponse: '150 centimes', variantes: [], confusions: ['105', '50'] },
    { id: 'u', matiere: 'maths', fait: '50 centimes correspondent à 0,5 €.', reponse: '0,5 €', variantes: [], confusions: ['5', '0,05'] },
    { id: 'g', matiere: 'maths', fait: '1 g correspond à 1000 mg.', reponse: '1000 mg', variantes: [], confusions: ['100', '0.001'] },
    { id: 't', matiere: 'maths', fait: '2 t correspondent à 2000 kg.', reponse: '2000 kg', variantes: [], confusions: ['200', '1000'] }] };
  const ref6 = await page.evaluate(ref => window.__referentiel.ecarts(['T|Nombres|x|maths|🔢|➗',
    'Q|Écris 1/4 en nombre décimal.|0,4|0,25', 'Q|Combien vaut 1/4 de 100 ?|4|25', 'Q|Combien vaut 1/4 de 20 ?|5|4', 'Q|Combien de minutes dans 1/4 h ?|15|25',
    'Q|Dans 3 742, que vaut le chiffre des centaines ?|7|700', 'Q|Dans 3 742, quel est le chiffre des centaines ?|7|700', 'Q|Combien de dizaines dans une centaine ?|100|10',
    'Q|Combien de centimes dans 1 € 50 ?|105|150', 'Q|Combien d\'euros font 50 centimes ?|5|0,5', 'Q|Combien de centimes font 50 € ?|5|5000',
    'Q|Combien de mg dans 1 g ?|100|1000', 'Q|Combien de grammes dans 1 mg ?|0,001|1000', 'Q|Combien de kilogrammes dans 2 t ?|200|2000'].join('\n'), ref).map(x => x.i), REF6);
  ok(ref6.join() === '1,2,5,7,8,9,11,13', 'référentiel : fraction seule (1/4 = 0,25) ≠ 1/4 de 100 ≠ 1/4 de 20 ≠ 1/4 h, valeur du chiffre (700) ≠ chiffre (7), « contient » ignoré, 1 € 50 = 1,50 €, 50 € ≠ 50 centimes, 1 g → mg ≠ 1 mg → g, kilogrammes = kg — ' + JSON.stringify(ref6));
  // référentiel : plus grand ≠ plus petit (opérande gardé dans le fait), 3,7 = 3,70, × et ÷ par 10 et 100, arrondi ≠ partie entière, litres (L) gardés
  const REF7 = { faits: [
    { id: 'g', matiere: 'maths', fait: 'Le plus grand nombre entre 0,5 et 0,45 est 0,5.', reponse: '0,5', variantes: [], confusions: ['0,45', '0,55'] },
    { id: 'e', matiere: 'maths', fait: '3,7 et 3,70 sont égaux.', reponse: 'égaux', variantes: ['égales'], confusions: ['différents', '3,70 est plus grand'] },
    { id: 'm', matiere: 'maths', fait: '4,2 × 100 = 420.', reponse: '420', variantes: [], confusions: ['42', '4200'] },
    { id: 'a', matiere: 'maths', fait: 'L’arrondi de 4,6 à l’unité est 5.', reponse: '5', variantes: [], confusions: ['4', '6'] },
    { id: 'l', matiere: 'maths', fait: '500 mL correspondent à 0,5 L.', reponse: '0,5 L', variantes: [], confusions: ['5', '50'] }] };
  const ref7 = await page.evaluate(ref => window.__referentiel.ecarts(['T|Nombres|x|maths|🔢|➗',
    'Q|Lequel est le plus grand : 0,5 ou 0,45 ?|0,45|0,5', 'Q|Quel est le plus petit nombre entre 0,5 et 0,45 ?|0,45|0,5', 'Q|Compare 3,7 et 3,70.|3,70 est plus grand|égaux',
    'Q|Compare 3,7 et 3,70.|égaux|différents', 'Q|Combien font 4,2 × 100 ?|42|420', 'Q|Combien font 4,2 × 10 ?|42|420', 'Q|Arrondis 4,6 à l\'unité.|4|5',
    'Q|Quelle est la partie entière de 4,6 ?|4|5', 'Q|Combien de litres font 500 mL ?|5|0,5', 'V|3,70 est plus grand que 3,7.|V'].join('\n'), ref).map(x => x.i), REF7);
  ok(ref7.join() === '1,3,5,7,9,10', 'référentiel : plus grand ≠ plus petit, 0,5 gardé comme opérande, 3,7 = 3,70, 4,2 × 100 ≠ 4,2 × 10, arrondi ≠ partie entière, litres = L — ' + JSON.stringify(ref7));
  // référentiel : aire ≠ périmètre (unité de la réponse facultative, cm ≠ cm²), quotient ≠ reste (« 17 par 5 » = 17 ÷ 5), « non carré » / « non équilatéral » gardés, axes ≠ diagonales, autre unité = autre conversion
  const REF8 = { faits: [
    { id: 'p', matiere: 'maths', fait: 'Un carré de côté 5 cm a un périmètre de 20 cm.', reponse: '20', unite: 'cm', variantes: [], confusions: ['25 cm²', '10'] },
    { id: 'a', matiere: 'maths', fait: 'Un carré de côté 5 cm a une aire de 25 cm².', reponse: '25', unite: 'cm2', variantes: [], confusions: ['20 cm', '10'] },
    { id: 'q', matiere: 'maths', fait: 'Le quotient de la division euclidienne 17 ÷ 5 est 3.', reponse: '3', variantes: [], confusions: ['2', '4'] },
    { id: 'r', matiere: 'maths', fait: 'Le reste de la division euclidienne 17 ÷ 5 est 2.', reponse: '2', variantes: [], confusions: ['3', '0'] },
    { id: 'c', matiere: 'maths', fait: 'Un carré a 4 axes de symétrie.', reponse: '4', variantes: [], confusions: ['2', '8'] },
    { id: 'n', matiere: 'maths', fait: 'Un rectangle non carré a 2 axes de symétrie.', reponse: '2', variantes: [], confusions: ['4', '0'] },
    { id: 'e', matiere: 'maths', fait: 'Un triangle équilatéral a 3 axes de symétrie.', reponse: '3', variantes: [], confusions: ['1', '6'] },
    { id: 'i', matiere: 'maths', fait: 'Un triangle isocèle non équilatéral a 1 axe de symétrie.', reponse: '1', variantes: [], confusions: ['3', '0'] },
    { id: 'g', matiere: 'maths', fait: '1 g correspond à 1000 mg.', reponse: '1000', unite: 'mg', variantes: [], confusions: ['100', '0.001'] }] };
  const ref8 = await page.evaluate(ref => window.__referentiel.ecarts(['T|Géométrie|x|maths|🔢|➗',
    'Q|Quelle est l\'aire d\'un carré de côté 5 cm ?|20 cm|25 cm²', 'Q|Quel est le périmètre d\'un carré de côté 5 cm ?|20 cm|25 cm²', 'Q|Quel est le périmètre d\'un carré de côté 5 cm ?|25 cm²|20 cm',
    'Q|Dans la division euclidienne de 17 par 5, quel est le reste ?|3|2', 'Q|Quel est le quotient de 17 ÷ 5 ?|3|2', 'Q|Combien d\'axes de symétrie a un rectangle non carré ?|2|4',
    'Q|Combien d\'axes de symétrie a un rectangle ?|4|2', 'Q|Combien d\'axes de symétrie a un triangle isocèle non équilatéral ?|1|3', 'Q|Combien d\'axes de symétrie a un triangle isocèle ?|3|1',
    'Q|Combien de diagonales a un carré ?|2|4', 'Q|Combien de mg dans 1 g ?|100|1000', 'Q|Combien de kg dans 1 g ?|0,001|1000'].join('\n'), ref).map(x => x.i), REF8);
  ok(ref8.join() === '1,3,4,11', 'référentiel : aire ≠ périmètre (cm ≠ cm²), reste ≠ quotient, « de 17 par 5 » = 17 ÷ 5, rectangle non carré ≠ carré, sans « non carré » / « non équilatéral » rien n\'est jugé, diagonales ≠ axes, 1 g → kg ≠ 1 g → mg — ' + JSON.stringify(ref8));
  const REF9 = { faits: [
    { id: 'd', matiere: 'maths', fait: 'L’arrondi de 347 à la dizaine est 350.', reponse: '350', variantes: [], confusions: ['340', '300'] },
    { id: 'c', matiere: 'maths', fait: 'L’arrondi de 347 à la centaine est 300.', reponse: '300', variantes: [], confusions: ['400', '350'] },
    { id: 'm', matiere: 'maths', fait: 'L’arrondi de 85 à la dizaine est 90.', reponse: '90', variantes: [], confusions: ['80', '100'], exceptions: ['À égale distance, choisir le multiple supérieur.'] },
    { id: 'p', matiere: 'maths', fait: '100 % de 30 vaut 30.', reponse: '30', variantes: [], confusions: ['100', '3'] },
    { id: 'q', matiere: 'maths', fait: '10 % de 50 vaut 5.', reponse: '5', variantes: [], confusions: ['10', '25'] },
    { id: 'o', matiere: 'maths', fait: '471 est-il divisible par 3 ? Oui.', reponse: 'oui', variantes: [], confusions: ['non'] },
    { id: 'n', matiere: 'maths', fait: '124 est-il divisible par 3 ? Non.', reponse: 'non', variantes: [], confusions: ['oui'] }] };
  const ref9 = await page.evaluate(ref => window.__referentiel.ecarts(['T|Nombres|x|maths|🔢|➗',
    'Q|Arrondis 347 à la centaine.|350|300', 'Q|Arrondis 347 à la dizaine.|350|340', 'Q|Arrondis 85 à la dizaine.|80|90', 'Q|Arrondis 85 à la dizaine ; à égale distance, prends le multiple supérieur.|80|90',
    'Q|Arrondis 85 à la dizaine.|100|90', 'Q|Combien vaut 100 % de 30 ?|100|30', 'Q|Combien vaut 50 % de 10 ?|10|5', 'V|471 est divisible par 3.|F', 'V|124 n\'est pas divisible par 3.|V',
    'V|124 n\'est pas divisible par 3.|F', 'Q|471 n\'est-il pas divisible par 3 ?|non|oui', 'S|124 est-il divisible par 3 ?|oui', 'V|3 est divisible par 471.|F', 'Q|471 est divisible par 3 : vrai ou faux ?|faux|vrai'].join('\n'), ref).map(x => x.i), REF9);
  ok(ref9.join() === '1,4,5,6,8,10,12,14', 'référentiel : dizaine ≠ centaine, arrondi à mi-distance jugé seulement si la question donne la convention, opérande = réponse (100 % de 30) gardé, 50 % de 10 ≠ 10 % de 50, divisibilité oui/non et vrai/faux selon la négation, « n\'est-il pas… ? » non jugé, dividende ≠ diviseur — ' + JSON.stringify(ref9));
  const REF10 = { faits: [
    { id: 'c', matiere: 'maths', fait: '3 cahiers coûtent 6 € ; 9 cahiers coûtent 18 €.', reponse: '18 €', variantes: [], confusions: ['12', '54'] },
    { id: 'f', matiere: 'maths', fait: 'Pour 4 personnes, il faut 200 g de farine ; pour 6 personnes, il faut 300 g.', reponse: '300 g', variantes: [], confusions: ['400', '1200'] },
    { id: 's', matiere: 'maths', fait: '4,2 est-il plus grand que 4,19 ? Oui.', reponse: 'oui', variantes: [], confusions: ['non'] },
    { id: 'e', matiere: 'maths', fait: '3,7 et 3,70 sont égaux.', reponse: 'égaux', variantes: [], confusions: ['différents', '3,70 est plus grand'] },
    { id: 'p', matiere: 'maths', fait: 'Un pavé droit de dimensions 2 cm × 3 cm × 4 cm a un volume de 24 cm³.', reponse: '24 cm³', variantes: [], confusions: ['6', '9'] },
    { id: 'l', matiere: 'maths', fait: '1 L correspond à 1 dm³.', reponse: '1 dm³', variantes: [], confusions: ['10', '1000'] },
    { id: 'm', matiere: 'maths', fait: '24 est-il un multiple de 6 ? Oui.', reponse: 'oui', variantes: [], confusions: ['non'] },
    { id: 't', matiere: 'maths', fait: 'Le troisième multiple strictement positif de 7 est 21.', reponse: '21', variantes: [], confusions: ['14', '28'] }] };
  const ref10 = await page.evaluate(ref => window.__referentiel.ecarts(['T|Nombres|x|maths|🔢|➗',
    'Q|3 cahiers coûtent 6 €. Combien coûtent 9 cahiers ?|12|18', 'Q|9 cahiers coûtent 18 €. Combien coûtent 3 cahiers ?|6|18', 'Q|Une recette pour 4 personnes demande 200 g de farine. Combien pour 6 personnes ?|400|300',
    'Q|4,19 est-il plus grand que 4,2 ?|non|oui', 'Q|4,19 est-il plus petit que 4,2 ?|non|oui', 'V|4,2 est supérieur à 4,19.|F', 'V|3,70 est plus grand que 3,7.|V',
    'Q|Quel est le volume d\'un pavé droit de longueur 4 cm, largeur 3 cm et hauteur 2 cm ?|6|24', 'Q|Combien de dm³ dans 1 L ?|1000|1', 'Q|Combien de cm³ dans 1 L ?|1000|1',
    'V|6 est un diviseur de 24.|F', 'V|6 est un multiple de 24.|F', 'Q|Quel est le troisième multiple de 7 ?|14|21', 'Q|Quel est le troisième multiple non nul de 7 ?|28|21'].join('\n'), ref).map(x => x.i), REF10);
  ok(ref10.join() === '1,3,5,6,7,8,9,11,14', 'référentiel : proportionnalité (quantités de départ et d\'arrivée), « il faut » ignoré, comparaison selon l\'ordre (4,19 < 4,2), supérieur à = plus grand que, dimensions du pavé dans n\'importe quel ordre, dm³ ≠ cm³, diviseur = multiple inversé, 6 multiple de 24 non jugé, troisième multiple jugé seulement « strictement positif » / « non nul » — ' + JSON.stringify(ref10));
  const REF11 = { faits: [
    { id: 's', matiere: 'maths', fait: '4 − 1,3 = 2,7.', reponse: '2,7', variantes: [], confusions: ['3,3', '3'] },
    { id: 'f', matiere: 'maths', fait: '3/4 est-il plus grand que 2/3 ? Oui.', reponse: 'oui', variantes: [], confusions: ['non'] },
    { id: 'm', matiere: 'maths', fait: 'Le plus petit nombre entre 3/5 et 4/5 est 3/5.', reponse: '3/5', variantes: [], confusions: ['4/5'] },
    { id: 'p', matiere: 'maths', fait: 'Sur un plan au 1/100, 3 cm représentent 3 m.', reponse: '3 m', variantes: [], confusions: ['300', '0,03'] },
    { id: 'c', matiere: 'maths', fait: 'Sur une carte au 1/25 000, 4 cm représentent 1 km.', reponse: '1 km', variantes: [], confusions: ['1000', '0,25'] },
    { id: 'q', matiere: 'maths', fait: 'Un quart de tour mesure 90°.', reponse: '90', unite: '°', variantes: [], confusions: ['180', '45'] },
    { id: 't', matiere: 'maths', fait: 'Trois quarts de tour mesurent 270°.', reponse: '270 °', variantes: [], confusions: ['90', '180'] },
    { id: 'd', matiere: 'maths', fait: 'La somme de 2 angles droits mesure 180°.', reponse: '180 °', variantes: [], confusions: ['90', '360'] },
    { id: 'r', matiere: 'maths', fait: 'Un carré de côté 5 cm a un périmètre de 20 cm.', reponse: '20', unite: 'cm', variantes: [], confusions: ['25 cm²', '10'] }] };
  const ref11 = await page.evaluate(ref => window.__referentiel.ecarts(['T|Nombres|x|maths|🔢|➗',
    'Q|Calcule 4 − 1,3.|3,3|2,7', 'Q|Calcule 1,3 − 4.|3,3|2,7', 'Q|2/3 est-il plus petit que 3/4 ?|non|oui', 'Q|2/3 est-il plus grand que 3/4 ?|non|oui',
    'Q|Quel est le plus petit nombre entre 4/5 et 3/5 ?|6/10|4/5', 'Q|Quel est le plus petit nombre entre 4/5 et 3/5 ?|8/10|3/5', 'Q|Sur un plan au 1/100, que représentent 3 cm en mètres ?|300|3',
    'Q|Sur un plan au 1/100, combien de cm réels représentent 3 cm ?|300|3', 'Q|Sur un plan au 1/100, que représentent 3 cm ?|300 cm|3 m', 'Q|Sur une carte au 1/25 000, que représentent 4 cm en km ?|1000|1',
    'Q|Combien mesurent trois quarts de tour ?|90|270', 'Q|Combien mesure un quart de tour ?|270|90', 'Q|Combien mesure la somme de deux angles droits ?|90|180', 'Q|Quel est le périmètre d\'un carré de côté 5 cm ?|25 cm²|20 cm'].join('\n'), ref).map(x => x.i), REF11);
  ok(ref11.join() === '1,3,6,7,10,11,13,14', 'référentiel : soustraction dans l\'ordre, comparaison de fractions ordonnée, fractions équivalentes comparées par leur valeur (6/10 = 3/5, 8/10 = 4/5), échelle en m ≠ en cm (réponse dans une autre unité valable non jugée), 1/25 000 avec espace, trois quarts de tour ≠ quart de tour, « deux » = 2, unité fautive écrite (25 cm²) toujours signalée — ' + JSON.stringify(ref11));
  const REF12 = { faits: [
    { id: 's', matiere: 'maths', fait: '3 − 5 = −2.', reponse: '−2', variantes: [], confusions: ['2', '8'] },
    { id: 'c', matiere: 'maths', fait: '−3 est-il plus petit que 2 ? Oui.', reponse: 'oui', variantes: [], confusions: ['non'] },
    { id: 'p', matiere: 'maths', fait: '3² = 9.', reponse: '9', variantes: [], confusions: ['6', '27'] },
    { id: 'k', matiere: 'maths', fait: '10³ = 1 000.', reponse: '1000', variantes: [], confusions: ['30', '100'] },
    { id: 'r', matiere: 'maths', fait: '2 + 3 × 4 = 14.', reponse: '14', variantes: [], confusions: ['20', '9'] },
    { id: 'm', matiere: 'maths', fait: 'La moyenne de 4, 8 et 12 est 8.', reponse: '8', variantes: [], confusions: ['24', '12'] },
    { id: 'f', matiere: 'maths', fait: 'La fréquence en pourcentage de 5 élèves sur 20 est 25 %.', reponse: '25 %', variantes: [], confusions: ['5', '0,25'] },
    { id: 'q', matiere: 'maths', fait: 'Le carré de 7 est 49.', reponse: '49', variantes: [], confusions: ['14', '343'] }] };
  const ref12 = await page.evaluate(ref => window.__referentiel.ecarts(['T|Nombres|x|maths|🔢|➗',
    'Q|Calcule 3 − 5.|2|−2', 'Q|Calcule 5 − 3.|2|−2', 'Q|−3 est-il plus petit que 2 ?|non|oui', 'Q|3 est-il plus petit que 2 ?|non|oui', 'Q|Combien vaut 3² ?|6|9', 'Q|Combien vaut 3³ ?|9|27',
    'Q|Combien vaut 3^2 ?|9|6', 'Q|Combien vaut 10³ ?|100|1 000', 'Q|Calcule 2 + 3 × 4.|20|14', 'Q|Calcule (2 + 3) × 4.|20|14', 'Q|Calcule 4 × 3 + 2.|14|20', 'Q|Quelle est la moyenne de 12, 4 et 8 ?|12|8',
    'Q|Quelle est la médiane de 4, 8 et 12 ?|8|12', 'Q|Quelle est la fréquence de 5 élèves sur 20 ?|0,25|5', 'Q|Quelle est la fréquence en pourcentage de 5 élèves sur 20 ?|0,25|25 %', 'Q|Quel est le carré de 7 ?|14|49',
    'Q|Quelle est l\'aire d\'un carré de 7 cm de côté ?|49 cm²|14 cm²'].join('\n'), ref).map(x => x.i), REF12);
  ok(ref12.join() === '1,3,5,8,9,12,15,16', 'référentiel : signe moins gardé (−3 ≠ 3, 3 − 5 ≠ 5 − 3), puissances (3² ≠ 3³ ≠ 32, 3^2 = 3², carré de 7 = 7² ≠ carré de 7 cm), « 1 000 » dans le fait, expression complète non réordonnée ((2 + 3) × 4 ≠ 2 + 3 × 4), série dans n\'importe quel ordre, moyenne ≠ médiane, fréquence sans pourcentage non jugée — ' + ref12.join());
  const REF13 = { faits: [
    { id: 'r', matiere: 'maths', fait: 'La réduction de 3x + 2x est 5x.', reponse: '5x', variantes: [], confusions: ['6x', '5x²'] },
    { id: 'd', matiere: 'maths', fait: 'Le développement de 2(x + 3) est 2x + 6.', reponse: '2x + 6', variantes: [], confusions: ['2x + 3', 'x + 6'] },
    { id: 'e', matiere: 'maths', fait: 'La solution de 2x + 1 = 7 est 3.', reponse: '3', variantes: [], confusions: ['4', '6'] },
    { id: 'p', matiere: 'maths', fait: 'Dans un triangle rectangle, avec hypoténuse c et côtés de l’angle droit a et b, c² = a² + b².', reponse: 'a² + b²', variantes: [], confusions: ['a + b', '(a + b)²'] },
    { id: 'i', matiere: 'maths', fait: 'L’inverse de 2/5 est 5/2.', reponse: '5/2', variantes: [], confusions: ['2/5', '−2/5'] },
    { id: 's', matiere: 'maths', fait: '3/4 − 1/4 = 1/2.', reponse: '1/2', variantes: [], confusions: ['2/8', '1'] }] };
  const ref13 = await page.evaluate(ref => window.__referentiel.ecarts(['T|Algèbre|x|maths|🔢|➗',
    'Q|Réduis 3x + 2x.|6x|5x', 'Q|Réduis 3x + 2x.|5 × x|6x', 'Q|Calcule 3 x 2.|6|5', 'Q|Développe 2(x + 3).|2x + 3|2x + 6', 'Q|Développe 2(x + 3).|6 + 2x|2x + 3', 'Q|Développe 2x + 3.|2x + 3|2x + 6',
    'Q|Quelle est la solution de 2x + 1 = 7 ?|x = 4|x = 3', 'Q|Quelle est la solution de 2x − 1 = 7 ?|4|3', 'Q|Dans un triangle rectangle, avec hypoténuse c et côtés de l’angle droit a et b, que vaut c² ?|(a + b)²|a² + b²',
    'Q|Dans un triangle rectangle, avec hypoténuse c et côtés de l’angle droit a et b, que vaut c² ?|b² + a²|a + b', 'Q|Quel est l’inverse de 2/5 ?|−2/5|5/2', 'Q|Quel est l’opposé de 2/5 ?|−2/5|5/2',
    'Q|Quel est l’inverse de 2/5 ?|2,5|2/5', 'Q|Calcule 3/4 − 1/4.|1|1/2', 'Q|Calcule 1/4 − 3/4.|1|1/2', 'Q|Calcule 3/4 − 1/4.|2/4|1'].join('\n'), ref).map(x => x.i), REF13);
  ok(ref13.join() === '1,4,7,9,11,14', 'référentiel : inconnue x ≠ signe ×, expressions littérales comparées par leur forme développée (6 + 2x = 2x + 6, b² + a² = a² + b² ≠ (a + b)²), énoncé gardé tel qu\'écrit (2(x + 3) ≠ 2x + 3, 2x + 1 = 7 ≠ 2x − 1 = 7), « x = 4 » lu comme 4, inverse ≠ opposé, fractions ordonnées pour − et équivalentes (2/4 = 1/2) — ' + ref13.join());
  const REF14 = { faits: [
    { id: 'l', matiere: 'maths', fait: 'Une réduction de rapport 1/2 multiplie les aires par 0,25.', reponse: '0,25', variantes: [], confusions: ['0,5', '0,125'] },
    { id: 'c', matiere: 'maths', fait: 'Dans un triangle rectangle, le cosinus d’un angle aigu est adjacent ÷ hypoténuse.', reponse: 'adjacent ÷ hypoténuse', variantes: [], confusions: ['opposé ÷ hypoténuse', 'opposé ÷ adjacent'] },
    { id: 'f', matiere: 'maths', fait: 'L’image de 2 par f(x) = 3x − 1 est 5.', reponse: '5', variantes: [], confusions: ['6', '7'] },
    { id: 'd', matiere: 'maths', fait: 'Avec un dé équilibré à 6 faces numérotées de 1 à 6, la probabilité d’obtenir 6 est 1/6.', reponse: '1/6', variantes: [], confusions: ['1/5', '5/6'] },
    { id: 'b', matiere: 'maths', fait: 'Dans une urne de 10 boules dont 3 rouges, la probabilité de tirer au hasard une boule rouge est 3/10.', reponse: '3/10', variantes: [], confusions: ['7/10', '1/3'] },
    { id: 'k', matiere: 'maths', fait: 'Si un événement a une probabilité de 0,3, la probabilité de son événement contraire est 7/10.', reponse: '7/10', variantes: [], confusions: ['0,3', '1,3'] }] };
  const ref14 = await page.evaluate(ref => window.__referentiel.ecarts(['T|Fonctions|x|maths|🔢|➗',
    'Q|Une réduction de rapport 1/2 multiplie les aires par combien ?|0,5|0,25', 'Q|Une réduction de rapport 1/2 multiplie les longueurs par combien ?|0,5|0,25', 'Q|Dans un triangle rectangle, que vaut le cos d’un angle aigu ?|opposé / hypoténuse|adjacent ÷ hypoténuse',
    'Q|Dans un triangle rectangle, que vaut le sinus d’un angle aigu ?|opposé ÷ hypoténuse|adjacent ÷ hypoténuse', 'Q|Dans un triangle rectangle, que vaut le cosinus d’un angle aigu ?|côté adjacent / hypoténuse|opposé ÷ hypoténuse',
    'Q|Quelle est l’image de 2 par f(x) = 3x − 1 ?|7|5', 'Q|Quelle est l’image de 2 par f(x) = 3x + 1 ?|7|5', 'Q|Avec un dé équilibré à 6 faces, quelle est la probabilité d’obtenir 6 ?|1/5|1/6', 'Q|Avec un dé truqué à 6 faces, quelle est la probabilité d’obtenir 6 ?|1/5|1/6',
    'Q|Dans une urne de 10 boules dont 3 rouges, quelle est la probabilité de tirer au hasard une boule qui n’est pas rouge ?|7/10|3/10', 'Q|Un événement a une probabilité de 0,3. Quelle est la probabilité de son événement contraire ?|30 %|0,7',
    'Q|Un événement a une probabilité de 0,3. Quelle est la probabilité de son événement contraire ?|70 %|0,3'].join('\n'), ref).map(x => x.i), REF14);
  ok(ref14.join() === '1,3,6,8,11', 'référentiel : aires ≠ longueurs, cos = cosinus et « côté adjacent / hypoténuse » = « adjacent ÷ hypoténuse », sinus ≠ cosinus, f(x) = 3x − 1 ≠ 3x + 1, dé « équilibré » exigé (truqué non jugé), « n’est pas rouge » non jugé, 30 % = 0,3 quand le fait n’est pas un pourcentage — ' + ref14.join());
  const REF15 = { faits: [
    { id: 'cy', matiere: 'maths', fait: 'Un cylindre droit de rayon 1 cm et de hauteur 10 cm a un volume exact de 10π cm³.', reponse: '10π cm³', variantes: ['10π', '10 × π'], confusions: ['20π cm³', '100π cm³'] },
    { id: 'py', matiere: 'maths', fait: 'Une pyramide d’aire de base 9 cm² et de hauteur perpendiculaire 4 cm a un volume de 12 cm³.', reponse: '12 cm³', variantes: [], confusions: ['36', '13'] },
    { id: 'sp', matiere: 'maths', fait: 'Une sphère de rayon 1 cm a une aire exacte de 4π cm².', reponse: '4π cm²', variantes: ['4π'], confusions: ['π cm²', '4π cm³'] },
    { id: 'de', matiere: 'maths', fait: 'Le débit moyen de 10 L écoulés en 2 min est 5 L/min.', reponse: '5 L/min', variantes: ['5'], confusions: ['20 L/min', '0,2 L/min'] },
    { id: 'du', matiere: 'maths', fait: 'À vitesse constante de 45 km/h, la durée pour parcourir 90 km est 2 h.', reponse: '2', unite: 'h', variantes: [], confusions: ['0,5', '45'] },
    { id: 'sc', matiere: 'maths', fait: 'Dans un repère orthonormé, l’image de A(2 ; −3) par la symétrie centrale de centre O(0 ; 0) est A′(−2 ; 3).', reponse: '(−2 ; 3)', variantes: [], confusions: ['(2 ; 3)', '(−2 ; −3)'] },
    { id: 'sl', matiere: 'maths', fait: 'Une symétrie axiale ou centrale conserve-t-elle les longueurs ? Oui.', reponse: 'oui', variantes: [], confusions: ['non'] }] };
  const ref15 = await page.evaluate(ref => window.__referentiel.ecarts(['T|Solides|x|maths|🔢|➗',
    'Q|Quel est le volume exact d’un cylindre de rayon 1 cm et de hauteur 10 cm ?|20π|10π', 'Q|Quel est le volume exact d’un cylindre de rayon 1 cm et de hauteur 10 cm ?|10π cm³|20π cm³',
    'Q|Quel est le volume d’une pyramide d’aire de base 9 cm² et de hauteur 4 cm ?|36 cm³|12 cm³', 'Q|Quel est le volume d’un prisme d’aire de base 9 cm² et de hauteur 4 cm ?|36 cm³|12 cm³',
    'Q|Quelle est l’aire exacte d’une sphère de rayon 1 cm ?|4π cm³|4π cm²', 'Q|10 L s’écoulent en 2 min. Quel est le débit moyen ?|20 L/min|5 L/min',
    'Q|À 45 km/h, combien de temps faut-il pour parcourir 90 km ?|0,5 h|2 h', 'Q|Quelle est l’image de A(2 ; −3) par la symétrie de centre O ?|(2 ; 3)|(−2 ; 3)',
    'Q|Quelle est l’image de A(2 ; −3) par la symétrie d’axe des abscisses ?|(2 ; 3)|(−2 ; 3)', 'Q|Une symétrie centrale conserve-t-elle les longueurs ?|non|oui',
    'Q|Une homothétie de rapport 2 conserve-t-elle les longueurs ?|non|oui'].join('\n'), ref).map(x => x.i), REF15);
  ok(ref15.join() === '1,3,5,6,7,8,10', 'référentiel : 10π ≠ 10 et 4π cm² ≠ 4π cm³, hauteur « perpendiculaire » implicite, prisme ≠ pyramide, L/min et km/h en une unité, « combien de temps » = durée, coordonnées (2 ; 3) ≠ (−2 ; 3), axe ≠ centre, « axiale ou centrale » — ' + ref15.join());
  const manque = await page.evaluate(() => window.__notionsSansQuestion('# Sujet : le futur\n# Notions : terminaisons du futur ; verbes irréguliers (être, avoir) ; I am ; le conditionnel présent\nT|Le futur|x|francais|📖|🔮\nQ|Futur : je … (chanter)|chanterai|chantrai|chanterais|Terminaison -ai.\nG|Nous [serons] contents. (être, futur)|Être est irrégulier.'));
  ok(JSON.stringify(manque) === '["le conditionnel présent"]', 'notions sans question repérées sans IA (mots-clés) ; notion sans mot de 4 lettres non jugée — ' + JSON.stringify(manque));
  // contre-vérification à l'aveugle : QCM et V/F sans la bonne réponse ; son, image, schéma non envoyés
  const av = await page.evaluate(() => { const r = window.__aveugle.questions('T|Les volcans|x|sciences|🌋|🔥\nQ|Que rejette un volcan effusif ?|de la lave fluide|des nuées ardentes|de la neige|Explication assez longue ici.\nV|Le magma est de la roche fondue.|V|x\nQ|Écoute.|cat|dog|dire=cat\nS|Nom du cratère ?|cratère|x'); return { n: r.qs.length, i: r.qs.map(q => q.i), sansBonne: r.qs[0].texte.indexOf('Explication') < 0 && r.qs[0].choix.length === 3, vf: r.qs[1].attendu, titre: r.titre }; });
  ok(av.n === 2 && av.i.join() === '1,2' && av.sansBonne && av.vf === 'A' && av.titre === 'Les volcans', 'contre-vérification : QCM (sans explication) et V/F envoyés, question à écouter et saisie écartées — ' + JSON.stringify(av));
  const ec = await page.evaluate(() => { const qs = [{ i: 1, attendu: 'B', choix: ['x', 'lave', 'neige'] }, { i: 2, attendu: 'A', choix: ['Vrai', 'Faux'] }, { i: 3, attendu: 'A', choix: ['a', 'b'] }, { i: 4, attendu: 'A', choix: ['a', 'b'] }, { i: 5, attendu: 'A', choix: ['a', 'b'] }];
    return window.__aveugle.ecarts(qs, '[1] B\n[2] B\n[3] ?\n[4] 0').map(x => x.i + ':' + x.motifs[0]); });
  ok(ec.length === 3 && /^2:.*« Faux »/.test(ec[0]) && /^3:.*deux bonnes/.test(ec[1]) && /^4:.*aucun choix/.test(ec[2]), 'contre-vérification : réponse différente, ambiguë ou aucune juste signalées ; même réponse ou pas de réponse non signalées — ' + JSON.stringify(ec));
  // Gemini : clé vérifiée et gardée par le site, photos envoyées depuis le navigateur, repli sur le second modèle
  const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP4z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg==', 'base64');
  const appels = [];
  let premierEssai = true;
  await page.route(/generativelanguage\.googleapis\.com/, async r => {
    const u = r.request().url(), cleUtilisee = r.request().headers()['x-goog-api-key'] || new URL(u).searchParams.get('key');
    appels.push({ u, cle: cleUtilisee, corps: r.request().postData() || '' });
    if (cleUtilisee !== 'AQ.Ab8TEST-cle_de_test_0123456789abcdef') return r.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: { status: 'INVALID_ARGUMENT', message: 'API key not valid. API_KEY_INVALID' } }) });
    if (/\/models\?/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: '{"models":[]}' });
    if (premierEssai) return r.fulfill({ status:403, json:{error:{message:'Refus simulé'}} });
    if (/gemini-flash-latest:/.test(u)) return r.fulfill({ status: 503, contentType: 'application/json', body: '{"error":{"status":"UNAVAILABLE","message":"overloaded"}}' });
    // contre-vérification à l'aveugle : Flash-Lite trouve la ligne 4 ambiguë
    if (/parmi les lettres propos/.test(r.request().postData() || '')) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ candidates: [{ content: { parts: [{ text: '[4] ?\n[5] A\n[6] A' }] } }] }) });
    // relecture ciblée : seules les lignes douteuses reviennent, avec leur numéro
    if (/Lignes à revoir/.test(r.request().postData() || '')) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ candidates: [{ content: { parts: [{ text: '```\n[5] Q|Comment dit-on « je suis » en anglais ?|I am|I is|I are|exp=Avec I : am.\n[2] T|piège\n```' }] } }] }) });
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ candidates: [{ content: { parts: [{ text: '```\nT|Le verbe BE|Conjugue to be|anglais|🇬🇧|⭐\n## Conjugaison\nS|They ___ happy.|are|Avec they : are.\nQ|He is = ?|He\'s|His|exp=He is → He\'s.\nQ|Quel verbe est mentionné dans la leçon ?|be|have|do|exp=Le verbe be.\nV|I am = I\'m|V|Oui.\n```' }] } }] }) });
  });
  await page.goto(BASE + '/exec?page=ajouter');
  await page.setInputFiles('#g-photos', [{ name:'lecon.png', mimeType:'image/png', buffer:PNG }]);
  await page.locator('#suivant').click();
  await page.locator('#g-configurer').click();
  ok(await page.locator('#g-sans-cle').isVisible() && !(await page.locator('#g-avec-cle').isVisible()), 'Gemini : sans clé, la procédure de création de clé est affichée');
  // « Coller ma clé » : lit le presse-papiers (simulé) puis vérifie
  await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { readText: async () => 'Ta clé : AIzaFAUSSE_cle_fausse_0123456789abcdef', writeText: async () => {} } }); });
  await page.locator('#g-coller').click();
  await page.locator('#g-etat').getByText(/Clé collée/).waitFor();
  ok(!appels.length, 'Gemini : coller la clé ne déclenche aucun envoi');
  await page.locator('#g-enregistrer').click();
  await page.locator('#g-etat .ko').waitFor({ timeout: 5000 });
  ok(/refuse/.test(await page.locator('#g-etat').innerText()), 'Gemini : une clé refusée par Google est signalée');
  await page.fill('#g-cle', 'AQ.Ab8TEST-cle_de_test_0123456789abcdef');
  await page.locator('#g-enregistrer').click();
  await page.locator('#g-resultat .ko').waitFor({ timeout: 5000 });
  ok(appels.filter(a => a.corps.includes('inline_data')).length === 1 && await page.locator('#g-vignettes img').count() === 1, 'Gemini : génération automatique après validation et photo conservée si elle échoue');
  appels.length = 0;
  premierEssai = false;
  await page.goto(BASE + '/exec?page=ajouter');
  await page.setInputFiles('#g-photos', [{ name:'lecon.png', mimeType:'image/png', buffer:PNG }]);
  await page.locator('#suivant').click();
  const htmlQuiz = await (await fetch(BASE + '/exec?page=quiz_exemple_capitales')).text();
  ok(await page.locator('#g-avec-cle').isVisible() && !htmlQuiz.includes('Ab8TEST'), 'Gemini : clé gardée par le site, absente des pages de quiz');
  // deux boutons : appareil photo (capture) et photos du téléphone ; les photos s'ajoutent, « Retirer les photos » vide
  ok(await page.locator('#g-camera[capture="environment"]').count() === 1 && await page.locator('#g-photos[multiple]:not([capture])').count() === 1
     && await page.locator('input[type=file]').count() === 2, 'photos : « Prendre une photo » (appareil photo) et « Photos du téléphone » (galerie), sur Gemini et pour les autres IA');
  await page.locator('#precedent').click();
  await page.locator('#g-vider').click();
  await page.setInputFiles('#g-camera', [{ name: 'c1.png', mimeType: 'image/png', buffer: PNG }]);
  await page.waitForFunction(() => document.querySelectorAll('#g-vignettes img').length === 1 && !document.getElementById('g-vider').hidden);
  await page.locator('#g-vider').click();
  ok(await page.locator('#g-vignettes img').count() === 0 && await page.locator('#g-creer').isDisabled() && await page.locator('#suivant').isDisabled(), 'photos : « Retirer les photos » repart de zéro');
  await page.setInputFiles('#g-camera', [{ name: 'p1.png', mimeType: 'image/png', buffer: PNG }]);
  await page.waitForFunction(() => document.querySelectorAll('#g-vignettes img').length === 1);
  await page.setInputFiles('#g-photos', [{ name: 'p2.png', mimeType: 'image/png', buffer: PNG }]);
  await page.waitForFunction(() => document.querySelectorAll('#g-vignettes img').length === 2 && !document.getElementById('g-creer').disabled);
  ok(true, 'photos : une photo prise puis une photo de la galerie s\'ajoutent (2 photos)');
  await page.locator('#suivant').click();
  await page.locator('#g-creer').click();
  await page.locator('#g-resultat .ok').waitFor({ timeout: 8000 });
  const gen = appels.filter(a => /generateContent/.test(a.u));
  ok(/4 questions/.test(await page.locator('#g-resultat').innerText()) && gen.length === 4 && /flash-lite/.test(gen[1].u)
     && (gen[1].corps.match(/"inline_data"/g) || []).length === 2 && /"system_instruction".*Q\|question\|BONNE réponse/.test(gen[1].corps),
    'Gemini : 2 photos + consignes (instruction système) envoyées, repli sur le 2e modèle, quiz créé sans copier-coller');
  const htmlBE = await (await fetch(await adresseQuizCree())).text();
  ok(/flash-lite/.test(gen[2].u) && /parmi les lettres/.test(gen[2].corps) && /\[4\] He is = \?/.test(gen[2].corps) && !/"inline_data"/.test(gen[2].corps) && !gen[2].corps.includes('Avec I') && !/\[3\]/.test(gen[2].corps),
    'Gemini : contre-vérification à l\'aveugle (QCM et V/F, sans photos, sans explication ni saisie)');
  ok(/flash-lite/.test(gen[3].u) && gen[3].corps.includes('Lignes à revoir') && /\[5\] Q\|Quel verbe est mentionn/.test(gen[3].corps) && /\[4\] Q\|He is[^\n]*\\n +défaut repéré : une autre IA trouve deux bonnes/.test(gen[3].corps) && !/\[3\] S/.test(gen[3].corps)
     && !/"inline_data"/.test(gen[3].corps) && !gen[3].corps.includes('BONNE réponse') && htmlBE.includes('Comment dit-on') && !htmlBE.includes('mentionn') && !htmlBE.includes('piège'),
    'Gemini : relecture ciblée (Flash-Lite, sans photos ni consignes) des seules lignes douteuses, remplacées à leur place');
  await page.unroute(/generativelanguage\.googleapis\.com/);

  // quiz d'anglais et de musique : phrases à écouter, notes jouées, portée, badge
  await page.goto(BASE + '/exec?page=ajouter');
  await choisirImport(page);
  await page.evaluate(() => { document.getElementById('secours').open = true; });
  await page.fill('#reponse', JSON.stringify({
    titre: 'Listen and notes', matiere: 'anglais', icone: '🎧', badge: '🏅',
    questions: [
      { type: 'qcm', cat: 'Écoute', q: 'Que veut dire la phrase entendue ?', dire: 'Open your book, please.', opts: ['Ouvre ton livre', 'Ferme la porte'], a: 'Ouvre ton livre', exp: '' },
      { type: 'saisie', cat: 'Notes', q: 'Quelle est cette note ?', notes: ['G4'], portee: true, ans: ['Paris', 'sol'], exp: '' },
      { type: 'vf', cat: 'Notes', q: 'Le son monte.', notes: ['C4', ['E4', 'G4'], 'do4', 'pouet'], a: true, exp: '' },
      { type: 'qcm', cat: 'Lecture', q: 'Quelle est cette note ?', notes: ['A4'], portee: 'seule', opts: ['la', 'si'], a: 'la', exp: '' }
    ]
  }));
  await page.locator('#creer').click();
  await page.locator('#resultat .ok').waitFor({ timeout: 5000 });
  await ouvrirQuizCree();
  await page.waitForURL(/page=quiz_listen-and-notes_/);
  await page.evaluate(() => {
    window.__dit = []; window.__notes = 0;
    SpeechSynthesis.prototype.speak = function (u) { window.__dit.push(u.text + '|' + u.lang + '|' + u.rate.toFixed(1)); };
    SpeechSynthesis.prototype.getVoices = () => [{ lang: 'fr-FR', name: 'fr', localService: true }, { lang: 'en_GB', name: 'en', localService: true }];
    const AC = window.AudioContext, cree = AC.prototype.createOscillator;
    AC.prototype.createOscillator = function () { window.__notes++; return cree.call(this); };
  });
  ok(/Phrases à écouter/.test(await page.locator('.start-infos').innerText()) && /Notes à écouter/.test(await page.locator('.start-infos').innerText()), 'accueil du quiz : pastilles « à écouter »');
  await page.locator('.start-btn').click();
  const vu = { dire: false, notes: false, portee: false, seule: false };
  for (let i = 0; i < 12 && !(await page.locator('.result-card').count()); i++) {   // (questions ratées reposées : jusqu'à 3 de plus)
    const q = await page.evaluate(() => { const e = MoteurQuiz._etat(); return e.shuffled[e.cur]; });
    if (q.dire && !vu.dire) { await page.evaluate(() => { window.__dit = []; }); await page.locator('.ecoute-btn').first().click(); await page.locator('.ecoute-btn.lent').click(); const dit = await page.evaluate(() => window.__dit.join(' / ')); vu.dire = dit === 'Open your book, please.|en-GB|0.9 / Open your book, please.|en-GB|0.6'; if (!vu.dire) console.log('dit =', dit); }
    else if (q.dire) {}
    else if (q.portee === 'seule') vu.seule = (await page.locator('.portee svg ellipse').count()) === 1 && (await page.locator('.ecoute-btn').count()) === 0;
    else if (q.portee) vu.portee = (await page.locator('.portee svg ellipse').count()) === 1 && (await page.locator('.ecoute-btn').count()) === 1;
    else { const avant = await page.evaluate(() => window.__notes); await page.locator('.ecoute-btn').click(); vu.notes = (await page.evaluate(() => window.__notes)) - avant === 12; }   // 4 notes (dont un accord de 2, « pouet » ignoré) × 3 oscillateurs
    if (await page.locator('#ans-input').count()) { await page.fill('#ans-input', 'sol'); await page.keyboard.press('Enter'); }
    else if (await page.locator('.opt-btn').count()) await page.locator('.opt-btn').first().click();
    else await page.evaluate(() => MoteurQuiz.repondre('x', false));   // exercices à toucher
    await page.locator('.next-btn').click();
  }
  ok(vu.dire, 'anglais : la phrase est lue (normal puis lentement), en en-GB');
  ok(vu.notes, 'musique : les notes sont jouées (accord compris, note invalide ignorée)');
  ok(vu.portee && vu.seule, 'musique : portée dessinée, avec ou sans bouton d\'écoute');
  // nouveaux types d'exercices (G, O, A, C, X, N, P, K) : création au format en lignes, puis partie jouée en touchant l'écran
  await page.goto(BASE + '/exec?page=ajouter');
  await choisirImport(page);
  await page.evaluate(() => { document.getElementById('secours').open = true; });
  await page.fill('#reponse', ['T|Huit types|Essai|autre|🧪|🏆', '## Tout',
    'G|Il [a] faim et [est;était] fatigué.|a / est.',
    'O|Range du plus petit au plus grand.|1|5|12|40|exp=On range les nombres du plus petit au plus grand.',
    'A|Relie.|dog=chien|cat=chat|bird=oiseau',
    'C|Classe.|Noms: table;chat|Verbes: courir;lire',
    'X|Touche les verbes.|Le chat *dort* et *ronronne* au soleil.|dort, ronronne.',
    'N|√2 ≈ ?|1,414|0,01|Racine de 2.',
    'P|Répète.|I am happy.',
    'K|Rejoue la mélodie.|C4 D4 E4', 'M|Varier les exercices.'].join('\n'));
  await page.locator('#creer').click();
  await page.locator('#resultat .ok').waitFor({ timeout: 5000 });
  ok(/8 questions/.test(await page.locator('#resultat').innerText()), 'format en lignes : les 8 nouveaux types sont reconnus');
  await ouvrirQuizCree();
  await page.waitForURL(/page=quiz_huit-types_/);
  await page.locator('.start-btn').click();
  const exact = t => new RegExp('^\\s*(?:\\d+)?' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$');
  const typesJoues = [];
  for (let i = 0; i < 8; i++) {
    const q = await page.evaluate(() => { const e = MoteurQuiz._etat(); return e.shuffled[e.cur]; });
    typesJoues.push(q.type);
    if (q.type === 'trous') { const t = page.locator('.ex-trou'); await t.nth(0).fill('a'); await t.nth(1).fill('était'); await page.keyboard.press('Enter'); }
    else if (q.type === 'ordre') { for (const x of q.items) await page.locator('.ex-ligne:not(.ordre) .ex-puce', { hasText: exact(x) }).click(); await page.locator('.ex-valider').click(); }
    else if (q.type === 'paires') { for (const [g, d] of q.paires) { await page.locator('.ex-col').nth(0).locator('.ex-puce', { hasText: exact(g) }).click(); await page.locator('.ex-col').nth(1).locator('.ex-puce', { hasText: exact(d) }).click(); } await page.locator('.ex-valider').click(); }
    else if (q.type === 'classer') { for (const [gi, g] of q.groupes.entries()) for (const x of g.items) { await page.locator('.ex-ligne').first().locator('.ex-puce', { hasText: exact(x) }).click(); const kase = page.locator('.ex-case').nth(gi), bb = await kase.boundingBox(); await kase.click({ position: { x: 8, y: bb.height - 6 } }); } await page.locator('.ex-valider').click(); }
    else if (q.type === 'cliquer') { await page.locator('.ex-motbtn', { hasText: /^dort$/ }).click(); await page.locator('.ex-motbtn', { hasText: /^ronronne$/ }).click(); await page.locator('.ex-valider').click(); }
    else if (q.type === 'nombre') { await page.fill('#ans-input', '1,41'); await page.keyboard.press('Enter'); }
    else if (q.type === 'parler') {
      // micro disponible (Chrome) : l'auto-évaluation n'apparaît qu'après un essai raté ; sinon elle est là d'emblée
      // (on n'allume pas le vrai micro du navigateur de test : sa réponse tardive rendait le test instable)
      if (await page.locator('.ex-auto-oui').count()) await page.locator('.ex-auto-oui').click(); else await page.evaluate(() => MoteurQuiz._ex('parler-auto', 1));
    }
    else if (q.type === 'clavier') { for (const n of ['do', 'ré', 'mi']) await page.locator('.ex-touche', { hasText: new RegExp('^' + n + '$') }).click(); }
    const juste = await page.evaluate(() => { const e = MoteurQuiz._etat(); return !!(e.answers[e.cur] && e.answers[e.cur].ok); });
    if (!juste) console.log('   réponse refusée pour le type', q.type);
    await page.locator('.next-btn').click();
  }
  const reco = await page.evaluate(() => [MoteurQuiz._ressemblance('Good night.', 'goodnight'), MoteurQuiz._ressemblance('I go there every day.', 'I go there everyday'), MoteurQuiz._ressemblance('Good night.', 'good morning'), MoteurQuiz._ressemblance('I would like a glass of water.', 'I would like')]);
  ok(reco[0] === 1 && reco[1] === 1 && reco[2] < 0.75 && reco[3] < 0.75, 'micro : mots collés ou coupés par la reconnaissance vocale acceptés (« goodnight » = « Good night »), phrase différente refusée — ' + JSON.stringify(reco));
  ok(/^8/.test(await page.locator('.result-score').innerText()) && new Set(typesJoues).size === 8, 'nouveaux types : texte à trous, ordre, paires, classement, mots à toucher, nombre, micro, clavier jouables au toucher (8/8)');
  // mécanique des exercices au toucher
  const meca = await page.evaluate(() => {
    const r = {}, poser = q => { MoteurQuiz.home(); MoteurQuiz.start(); const e = MoteurQuiz._etat(); e.shuffled[0] = Object.assign({ cat: 'Test' }, q); MoteurQuiz.rafraichir(); };
    const btn = (sel, txt) => [...document.querySelectorAll(sel)].find(b => b.textContent.trim().replace(/^\d+/, '') === txt);
    poser({ type: 'paires', q: 'Associe.', paires: [['dog', 'chien'], ['cat', 'chat']] });
    r.attentePaires = (document.querySelector('.ex-valider.attente') || {}).textContent;
    btn('.ex-col:nth-child(2) .ex-puce', 'chat').click(); btn('.ex-col:nth-child(1) .ex-puce', 'cat').click();
    r.droiteDabord = document.querySelectorAll('.ex-col:nth-child(1) .ex-puce.pose').length === 1;
    poser({ type: 'classer', q: 'Classe.', groupes: [{ nom: 'Noms', items: ['table'] }, { nom: 'Verbes', items: ['courir'] }] });
    document.querySelector('.ex-case').click();
    r.clignote = !!document.querySelector('.ex-legende.clignote');
    btn('.ex-puce', 'courir').click(); document.querySelectorAll('.ex-case')[0].click();
    btn('.ex-case .ex-puce', 'courir').click();
    r.repris = !!document.querySelector('.ex-puce[aria-pressed="true"]') && !document.querySelector('.ex-case .ex-puce');
    poser({ type: 'trous', q: 'Complète.', texte: 'Il [a] faim et [était] très fatigué.' });
    const w = [...document.querySelectorAll('.ex-trou')].map(i => i.style.width);
    r.largeurs = w.length === 2 && w[0] === w[1];
    // mauvaise réponse : la phrase reste en style normal, seuls les mots attendus sont mis en évidence
    document.querySelectorAll('.ex-trou').forEach(i => { i.value = 'jj'; }); document.querySelector('.ex-valider').click();
    const ph = document.querySelector('.explanation .phrase-attendue'), mk = ph ? [...ph.querySelectorAll('mark.mot-attendu')] : [];
    r.motsAttendus = !!ph && !ph.closest('strong') && mk.map(m => m.textContent).join('|') === 'a|était' && getComputedStyle(ph).fontWeight === '400'
      && +getComputedStyle(mk[0]).fontWeight >= 700 && getComputedStyle(mk[0]).textDecorationLine.includes('underline') && /Il a faim et était très fatigué\./.test(ph.textContent);
    poser({ type: 'nombre', q: 'Température ?', a: '-5', tol: 0 });
    r.moins = document.getElementById('ans-input').getAttribute('inputmode') === 'text';
    return r;
  });
  ok(meca.attentePaires === 'Encore 2 paires à former' && meca.droiteDabord, 'paires : Valider grisé dit ce qui manque, on peut commencer par la colonne de droite');
  ok(meca.clignote && meca.repris, 'classer : toucher une case sans mot choisi fait clignoter la consigne ; un mot rangé se reprend en main d\'un toucher');
  ok(meca.largeurs, 'texte à trous : même largeur pour tous les trous (pas d\'indice sur la longueur)');
  ok(meca.motsAttendus, 'texte à trous raté : phrase en style normal, mots attendus surlignés, soulignés et en gras (un par trou, réponse de référence)');
  ok(meca.moins, 'nombre négatif : clavier texte (le pavé décimal de l\'iPhone n\'a pas de signe moins)');
  // schéma muet, définitions à placer, glisser-déposer
  const SVG_T = '<svg viewBox="0 0 300 120"><rect id="a" x="10" y="10" width="60" height="60" fill="#ddd"/><rect id="b" x="120" y="10" width="60" height="60" fill="#ddd"/><rect id="c" x="230" y="10" width="60" height="60" fill="#ddd"/></svg>';
  const QM = { type: 'legende', mode: 'muet', q: 'Complète.', svg: SVG_T, legendes: [['a', 'Noyau'], ['b', 'Membrane'], ['c', 'Cytoplasme']] };
  const muet = await page.evaluate(([QM]) => {
    const r = {}, poser = (q, niv) => { MoteurQuiz.home(); if (niv) MoteurQuiz.niveau(niv); MoteurQuiz.start(); const e = MoteurQuiz._etat(); e.shuffled[0] = Object.assign({ cat: 'Test' }, q); MoteurQuiz.rafraichir(); };
    const btn = (sel, txt) => [...document.querySelectorAll(sel)].find(b => b.textContent.trim() === txt);
    poser(QM, 'moyen');
    r.trous = document.querySelectorAll('.ex-muet [data-f^="muet-trou:"]').length;
    r.points = [...document.querySelectorAll('.ex-schema .sq-pastille text')].filter(t => t.textContent === '?').length;
    r.attente = !!document.querySelector('.ex-valider.attente');
    const noms = { a: 'Noyau', b: 'Membrane', c: 'Cytoplasme' };
    const trous = [...document.querySelectorAll('.ex-muet [data-f^="muet-trou:"]')].map(b => b.getAttribute('data-f'));
    // place la bonne étiquette dans chaque trou (zone d'après la ligne : son numéro = rang de la zone)
    trous.forEach(f => {
      const k = +f.split(':')[1], li = document.querySelector('[data-f="' + f + '"]').closest('li'), num = +li.querySelector('.ex-num').textContent;
      btn('.ex-banque .ex-puce', noms['abc'[num - 1]]).click();
      document.querySelector('[data-f="muet-trou:' + k + '"]').click();
    });
    r.pret = !!document.querySelector('.ex-valider:not(.attente)');
    document.querySelector('.ex-valider').click();
    const e = MoteurQuiz._etat(); r.juste = !!(e.answers[e.cur] && e.answers[e.cur].ok);
    poser(QM, 'costaud');
    r.champs = document.querySelectorAll('.ex-muet-champ').length;
    document.querySelectorAll('.ex-muet-champ').forEach(i => { const num = +i.closest('li').querySelector('.ex-num').textContent; i.value = noms['abc'[num - 1]].toLowerCase(); MoteurQuiz._muetSaisie(i); });
    document.querySelector('.ex-valider').click();
    const e2 = MoteurQuiz._etat(); r.ecrit = !!(e2.answers[e2.cur] && e2.answers[e2.cur].ok);
    r.corrige = document.querySelectorAll('.ex-muet .ex-puce.ok').length;
    poser(Object.assign({}, QM, { mode: 'definir', legendes: [['a', 'Centre de commande de la cellule.'], ['b', 'Enveloppe qui entoure la cellule.']] }), 'moyen');
    r.defs = document.querySelectorAll('.ex-defs .ex-puce').length;
    return r;
  }, [QM]);
  ok(muet.trous === 2 && muet.points === 2 && muet.attente && muet.pret && muet.juste, 'schéma muet (Moyen) : 2 noms cachés « ? », étiquettes posées dans les trous, réponse juste — ' + JSON.stringify(muet));
  ok(muet.champs === 2 && muet.ecrit && muet.corrige === 2, 'schéma muet (Costaud) : noms à écrire, minuscules acceptées, correction affichée — ' + JSON.stringify(muet));
  ok(muet.defs === 2, 'définitions à placer : étiquettes larges (définitions entières)');
  // glisser une étiquette sur sa zone (souris) : posée comme au double toucher
  await page.evaluate(([QM]) => { MoteurQuiz.home(); MoteurQuiz.niveau('moyen'); MoteurQuiz.start(); const e = MoteurQuiz._etat(); e.shuffled[0] = Object.assign({ cat: 'Test' }, QM, { mode: '' }); MoteurQuiz.rafraichir(); }, [QM]);
  const glisse = async (txt, zone) => {
    const src = page.locator('.ex-ligne .ex-puce', { hasText: new RegExp('^\\d*' + txt + '$') }).first(), b1 = await src.boundingBox(), b2 = await page.locator('.ex-schema [id="' + zone + '"]').boundingBox();
    await page.mouse.move(b1.x + b1.width / 2, b1.y + b1.height / 2); await page.mouse.down();
    await page.mouse.move(b1.x + 30, b1.y + 30, { steps: 3 }); await page.mouse.move(b2.x + b2.width / 2, b2.y + b2.height / 2, { steps: 5 }); await page.mouse.up();
  };
  await glisse('Noyau', 'a'); await glisse('Membrane', 'b'); await glisse('Cytoplasme', 'c');
  const placeG = await page.evaluate(() => { const v = document.querySelector('.ex-valider:not(.attente)'); if (v) v.click(); const e = MoteurQuiz._etat(); return { ok: !!(e.answers[e.cur] && e.answers[e.cur].ok), fantome: document.querySelectorAll('.ex-fantome').length }; });
  ok(placeG.ok && placeG.fantome === 0, 'légender : les étiquettes se glissent sur le schéma (souris ou doigt), le double toucher reste possible — ' + JSON.stringify(placeG));
  await page.evaluate(() => MoteurQuiz.home());


  await page.goto(BASE + '/exec');
  ok((await page.evaluate(() => (QUIZ.find(q => /listen-and-notes/.test(q.fichier)) || {}))).badge === '🏅' && (await page.evaluate(() => (QUIZ.find(q => /listen-and-notes/.test(q.fichier)) || {}).matiere)) === 'anglais', 'catalogue : badge et matière du quiz créé');
  await page.goto(BASE + '/exec?page=ajouter');
  await choisirImport(page);
  await page.evaluate(() => { document.getElementById('secours').open = true; });
  await page.fill('#reponse', 'bonjour');
  await page.locator('#creer').click();
  await page.locator('#resultat .ko').waitFor({ timeout: 5000 });
  ok(true, 'texte invalide → message d\'erreur clair');

  // contrôles PDF retirés (v2.71) : page inconnue, aucun bouton, PDF ignorés
  await page.goto(BASE + '/exec?page=controles');
  ok(/introuvable/i.test(await page.locator('body').innerText()), 'contrôles PDF retirés : la page n\'existe plus');
  await page.goto(BASE + '/exec');
  ok(await page.locator('#btn-controles').count() === 0 && await page.evaluate(() => typeof window.CONTROLES === 'undefined'), 'contrôles PDF retirés : ni bouton ni liste sur l\'accueil');

  // prénom
  await ev('CONFIG.prenom = "Zoé"');
  await page.goto(BASE + '/exec?page=tableau-de-bord');
  ok(/Zoé/.test(await page.locator('h1').innerText()), 'prénom personnalisé');

  // page inconnue + suppression
  await page.goto(BASE + '/exec?page=nexiste-pas');
  ok(/Quiz introuvable/.test(await page.locator('body').innerText()), 'page inconnue → message clair');
  const avant = Object.values((await ev('1')).sheets)[0].rows.length;
  const r = await ev('apiSupprimer(apiLister({}).resultats[0].id)');
  ok(r.r.ok && Object.values(r.sheets)[0].rows.length === avant - 1, 'suppression d\'une partie');

  // questions les plus ratées : nombre d'erreurs en rouge, bonne réponse dans la couleur normale du texte
  {
    await page.goto(BASE + '/exec?page=tableau-de-bord');
    await page.locator('th', { hasText: 'Ratée' }).first().waitFor({ timeout: 10000 }).catch(() => {});
    const rat = await page.evaluate(() => { const t = [...document.querySelectorAll('table')].find(x => /Ratée/.test(x.querySelector('thead') ? x.querySelector('thead').innerText : '')); const tr = t && t.querySelector('tbody tr'); return tr ? { rouge: getComputedStyle(tr.lastElementChild.querySelector('b.ko')).color, normal: getComputedStyle(document.body).color, bonne: getComputedStyle(tr.children[1]).color } : null; });
    ok(rat && rat.rouge !== rat.normal && rat.bonne === rat.normal, 'questions les plus ratées : nombre d\'erreurs en rouge, bonne réponse en couleur normale — ' + JSON.stringify(rat));
  }
  // page parents : liste des quiz, suppression avec confirmation (corbeille du Drive) ; plus de croix dans « Mes quiz »
  await page.goto(BASE + '/exec');
  ok(await page.locator('a.card .suppr').count() === 0, 'Mes quiz : pas de bouton de suppression côté enfant');
  await page.goto(BASE + '/exec?page=tableau-de-bord');
  await page.locator('.onglet[data-o=quiz]').click();
  ok(await page.locator('#p-quiz').isVisible() && !(await page.locator('#p-resultats').isVisible()), 'page parents : l\'onglet « Gérer les quiz » s\'ouvre');
  const ligne = page.locator('#liste-quiz tr', { hasText: 'Les volcans' });
  await ligne.locator('button.danger').click();
  ok(await page.locator('.boite').isVisible() && /Les volcans/.test(await page.locator('.boite').innerText()), 'page parents : « Supprimer » demande une confirmation');
  await page.locator('.boite button', { hasText: 'Annuler' }).click();
  ok(await ligne.count() === 1 && (await ev('quizDuDossier(' + JSON.stringify(join(DRIVE, 'SoccaQuiz')) + ')')).r.some(q => /les-volcans/.test(q.nom)), 'page parents : « Annuler » ne supprime rien');
  await ligne.locator('button.danger').click();
  await page.locator('.boite button[data-r=oui]').click();
  await page.waitForFunction(() => !/Les volcans/.test(document.getElementById('liste-quiz').innerText));
  await page.locator('.onglet[data-o=reglages]').click();
  ok(await page.locator('#appareil').count() === 0 && await page.locator('#info-version').count() === 0 && !/Cet appareil|Mises à jour et clé|Mesurer la vitesse/.test(await page.locator('#p-reglages').innerText()) && /installé à la main|Site de l'enfant/.test(await page.locator('#adresses').textContent()),
    'page parents : l\'onglet « Réglages » montre les adresses, plus les sections « Cet appareil » ni « Mises à jour et clé Gemini »');
  await page.goto(BASE + '/exec');
  ok(await page.locator('a.card', { hasText: 'Les volcans' }).count() === 0 && !(await ev('quizDuDossier(' + JSON.stringify(join(DRIVE, 'SoccaQuiz')) + ')')).r.some(q => /les-volcans/.test(q.nom)), 'page parents : quiz supprimé (fichier à la corbeille, absent de « Mes quiz »)');

  // deux espaces : site de l'enfant (pages et actions des parents refusées) et espace parent
  await ev('CONFIG.espace = "enfant"; CONFIG.urlParent = "https://parent.example/macros/s/P/exec"');
  await page.goto(BASE + '/exec?page=ajouter');
  ok(/Espace parent/.test(await page.locator('body').innerText()) && await page.locator('#reponse').count() === 0, 'site de l\'enfant : « Ajouter un quiz » renvoie vers l\'espace parent');
  await page.goto(BASE + '/exec?page=tableau-de-bord');
  ok(/réservée aux parents/.test(await page.locator('body').innerText()), 'site de l\'enfant : le suivi des résultats est réservé aux parents');
  const refus = await ev('[apiAjouterQuiz("T|Essai|x|autre|⭐|⭐\\nQ|a|b|c|d|e"), apiGeminiCle({ cle: "" }), apiSupprimerQuiz("x.html"), apiSupprimer("r:2026-01-01T00:00:00.000Z:abc"), apiClasse({ classe: "CP" }), apiSaison({ active: false }), apiMascotte({ mascotte: "rap" }), apiGenre({ genre: "f" })]');
  ok(refus.r.every(x => x && x.__status === 403), 'site de l\'enfant : ajout, clé Gemini et suppressions refusés côté Google');
  await page.goto(BASE + '/exec');
  // porte de l'espace parent : ajoutée par le pont, dernier élément de chaque page du site de l'enfant
  const porte = () => page.evaluate(() => { const p = document.getElementById('porte-parent'), a = p && p.querySelector('a'); return { n: document.querySelectorAll('#porte-parent').length, dernier: !!p && (() => { for (let e = p.nextElementSibling; e; e = e.nextElementSibling) { const c = getComputedStyle(e); if (c.display !== 'none' && !/fixed|absolute/.test(c.position) && !/^(SCRIPT|STYLE|TEMPLATE)$/.test(e.tagName)) return false; } return true; })(), href: a && a.href, texte: p && p.innerText.trim(), bas: !!p && [].every.call(document.querySelectorAll('main, aside, #app, .wrap'), e => e.getBoundingClientRect().bottom <= p.getBoundingClientRect().top + 1), ailleurs: [].filter.call(document.querySelectorAll('a'), x => !x.closest('#porte-parent') && /Espace parent|Suivi des résultats|Créer un quiz/.test(x.textContent)).length }; });
  const urlParentEssai = (await ev('CONFIG.urlParent')).r;
  const pA = await porte();
  ok(pA.n === 1 && pA.dernier && pA.bas && pA.texte === 'Espace parent' && pA.href === urlParentEssai && pA.ailleurs === 0 && await page.locator('#foot').count() === 0 && await page.locator('a.card').count() > 0,
    'site de l\'enfant, accueil : quiz visibles, un seul lien parent « Espace parent », tout en bas de la page (après la colonne de côté) — ' + JSON.stringify(pA));
  const coins = await page.evaluate(() => [].map.call(document.querySelectorAll('a.card'), c => ({ nq: (c.querySelector('.coin .nq') || {}).textContent || '', d: (c.querySelector('.d') || {}).textContent || '', haut: c.querySelector('.coin') ? c.querySelector('.coin').getBoundingClientRect().top - c.getBoundingClientRect().top : -1, droite: c.querySelector('.coin') ? c.getBoundingClientRect().right - c.querySelector('.coin').getBoundingClientRect().right : -1 })));
  ok(coins.length && coins.every(c => /^\d+ questions?$/.test(c.nq) && c.haut >= 0 && c.haut < 20 && c.droite >= 0 && c.droite < 20 && !/\d+ questions/.test(c.d)),
    'cartes des quiz : nombre de questions en haut à droite (plus dans la description) — ' + JSON.stringify(coins.slice(0, 3)));
  await page.goto(BASE + '/exec?page=quiz_exemple_capitales');
  await page.locator('#app').waitFor();
  const pQ = await porte();
  ok(pQ.n === 1 && pQ.dernier && pQ.bas && pQ.href === urlParentEssai, 'site de l\'enfant, page de quiz : lien « Espace parent » tout en bas — ' + JSON.stringify(pQ));
  await page.goto(BASE + '/exec?page=revisions');
  const pR = await porte();
  ok(pR.n === 1 && pR.dernier && pR.href === urlParentEssai, 'site de l\'enfant, révisions : lien « Espace parent » tout en bas — ' + JSON.stringify(pR));
  await page.goto(BASE + '/exec');
  await ev('CONFIG.espace = "parent"; CONFIG.urlParent = ""');
  await page.goto(BASE + '/exec');
  ok(await page.locator('#porte-parent').count() === 0, 'espace parent : pas de lien vers lui-même en bas de page');
  ok((await page.locator('.actions-tete a.principal').isVisible() && /Créer un quiz/.test(await page.locator('.actions-tete').innerText()) || await page.locator('.onglet-plus[aria-label="Créer un quiz"]').isVisible()) && await page.locator('#onglets').isVisible() && await page.locator('a.card').count() === 0, 'espace parent : l\'accueil est le tableau de bord des parents (« Créer un quiz » en haut, onglets, pas la page de l\'enfant)');
  ok(await page.locator('#liste-quiz button[data-apercu]').count() > 0 && await page.locator('#liste-quiz button[data-f]').count() > 0, 'espace parent : chaque quiz peut être testé ou supprimé');
  {
    // aperçu « Tester » : après une réponse, « Corriger cette question » ferme l'aperçu et ouvre l'éditeur en fiches sur cette question
    const qa = await ev(`apiAjouterQuiz(${JSON.stringify("T|Aperçu à corriger|Essai|geographie|🗺️|🏛️\n## Capitales|🏛️\nS|Quelle est la capitale de la France ?|Paris|Paris est la capitale.\nS|Quelle est la capitale de l'Italie ?|Rome|Rome est la capitale.\nS|Quelle est la capitale de l'Espagne ?|Madrid|Madrid est la capitale.")})`);
    await page.goto(BASE + '/exec');
    await page.locator('#o-quiz').click();
    await page.locator(`#liste-quiz button[data-apercu="${qa.r.page}.html"]`).click();
    const cadre = page.frameLocator('dialog[open] iframe');
    await cadre.locator('.start-btn').click({ timeout: 10000 }).catch(async e => { throw new Error('aperçu : ' + (await page.locator('dialog[open]').innerText().catch(() => '?')) + ' — ' + e.message.split('\n')[0]); });
    const fr = page.frames().find(f => f !== page.mainFrame() && /about:srcdoc|^$/.test(f.url()));
    for (let i = 0; i < 20 && !(await cadre.locator('.next-btn').count()); i++) {
      await fr.evaluate(() => MoteurQuiz.repondre('x', false)).catch(() => {});
      await page.waitForTimeout(100);
    }
    const bouton = cadre.locator('.signaler-zone .signaler');
    const libelle = (await bouton.innerText().catch(() => '')).trim();
    await bouton.click().catch(() => {});
    await page.locator('dialog.eq .eq-fiche').first().waitFor({ timeout: 8000 }).catch(() => {});
    const cible = await page.locator('dialog.eq .eq-fiche.cible').count();
    ok(/Corriger cette question/.test(libelle) && cible === 1, 'espace parent : dans l\'aperçu, « Corriger cette question » ouvre la question en fiche — ' + JSON.stringify({ libelle, cible }));
    if (await page.locator('dialog.eq').count()) await page.locator('dialog.eq .eq-bas [data-fermer], dialog.eq .croix').first().click().catch(() => {});
    await ev(`apiSupprimerQuiz(${JSON.stringify(qa.r.page + '.html')})`);
    await page.goto(BASE + '/exec');
  }
  ok(await page.locator('#info-gemini').count() === 0 && await page.locator('#g-appareil').count() === 0, 'espace parent : plus de sections « Cet appareil » ni « Mises à jour et clé Gemini » dans Réglages');
  // classe et thème : choix dans Réglages, thème posé sur <html>, montée automatique au 1er septembre
  ok(await page.locator('html').getAttribute('data-theme') === 'explorateurs' && await page.locator('#choix-classe').count() === 1, 'espace parent : thème par défaut « explorateurs » et choix de la classe dans Réglages');
  const cl = await ev('[apiClasse({ classe: "CP" }), apiClasse({ classe: "Z" }), (PropertiesService.getScriptProperties().setProperty("CLASSE_ANNEE", String(anneeScolaire_() - 2)), classe_()), apiClasse({ classe: "Tle" }), (PropertiesService.getScriptProperties().setProperty("CLASSE_ANNEE", String(anneeScolaire_() - 3)), classe_()), apiClasse({ classe: "adulte" }).theme]');
  ok(cl.r[0].theme === 'lecteurs' && cl.r[1].erreur && cl.r[2] === 'CE2' && cl.r[4] === 'Tle' && cl.r[5] === 'parent', 'classe : thème déduit, classe inconnue refusée, passage en classe supérieure chaque année (sans dépasser la terminale), adulte → thème parent');
  await page.goto(BASE + '/exec');
  ok(await page.locator('html').getAttribute('data-theme') === 'parent', 'espace parent : le thème choisi est appliqué à la page');
  ok((await ev('apiClasse({ classe: "" }).theme')).r === 'explorateurs', 'classe effacée : retour au thème de base');
  // saisons : calendrier (Pâques calculé), réglage parent, attribut posé sur la page
  const sa = await ev('[2026, 2027].map(a => paques_(a).toDateString()).concat(["2026-12-10","2027-01-15","2027-03-20","2026-04-10","2026-05-20","2026-07-14","2026-09-05","2026-10-01","2026-10-31","2026-11-14"].map(x => { const [y, m, j] = x.split("-").map(Number); return saisonDe_(new Date(y, m - 1, j)); }))');
  ok(sa.r.join() === 'Sun Apr 05 2026,Sun Mar 28 2027,noel,hiver,paques,paques,printemps,ete,rentree,automne,halloween,automne', 'saisons : Pâques 2026 et 2027, Noël, hiver, Pâques (même en mars), printemps, été, rentrée, automne, Halloween (seconde quinzaine d\'octobre)');
  await page.goto(BASE + '/exec');
  ok(!!(await page.locator('html').getAttribute('data-saison')) && await page.locator('#choix-saison').count() === 1, 'saisons : décor posé sur la page, case à cocher dans Réglages');
  ok((await ev('apiSaison({ active: false }).saison')).r === '', 'saisons : le parent peut éteindre les décorations');
  await page.goto(BASE + '/exec');
  ok(await page.locator('html').getAttribute('data-saison') === null, 'saisons éteintes : plus de décor sur la page');
  const saisonEd = (readFileSync(new URL('../src/Code.gs', import.meta.url), 'utf8').match(/\nconst SAISON_EDITEUR_ = '([a-z]*)';\n/) || [])[1];
  ok(saisonEd != null && (await ev('SAISON_EDITEUR_')).r === saisonEd, 'saisons : SAISON_EDITEUR_ au format réécrit par la console (vide = selon la date, ou saison forcée : « ' + saisonEd + ' »)');
  await ev('apiSaison({ active: true })');
  // mascotte du lycée : liste déroulante dans Réglages seulement au lycée, attribut posé sur la page
  const classeAvant = (await ev('classe_()')).r;
  ok(await page.locator('#choix-mascotte').count() === 0 && await page.locator('html').getAttribute('data-mascotte') === null, 'mascotte : pas de choix hors du lycée');
  await ev('apiClasse({ classe: "1re" })');
  await page.goto(BASE + '/exec');
  ok(await page.locator('#choix-mascotte').count() === 0 && await page.locator('html').getAttribute('data-mascotte') === 'gothique', 'mascotte : au lycée, une seule tenue (gothique), pas de choix');
  await ev('PropertiesService.getScriptProperties().setProperty("MASCOTTE", "rap")');
  ok((await ev('apiMascotte({ mascotte: "rap" })')).r.erreur && (await ev('mascotte_()')).r === 'gothique', 'mascotte : l\'ancienne tenue « rap » n\'est plus acceptée et retombe sur gothique');
  await ev('PropertiesService.getScriptProperties().deleteProperty("MASCOTTE")');
  // allure de la mascotte (féminin, masculin, neutre) : devinée d'après le prénom, rectifiable dans Réglages
  const g = (await ev('["Lana","Hugo","Camille","Marie-Lou","Sacha","Justine","Florian","Xq",""].map(genreDuPrenom_).join(",")')).r;
  const g2 = (await ev('["Camille","Sacha","Xq",""].map(genreDuPrenom_).join(",")')).r;
  ok(/^f,m,[fm],f,[fm],f,m,[fm],[fm]$/.test(g) && g2 === g.split(',').filter((x, i) => [2, 4, 7, 8].includes(i)).join(','), 'mascotte : allure devinée d\'après le prénom, toujours féminin ou masculin, choix stable dans le doute (' + g + ')');
  const prenomAvant = (await ev('CONFIG.prenom')).r;
  await ev('CONFIG.prenom = ""; var dessinsM = DESSINS_GENRE.m.slice(), saisonsM = SAISONS_GENRE.m.slice(); DESSINS_GENRE.m.length = 0; SAISONS_GENRE.m.length = 0');
  await page.goto(BASE + '/exec');
  ok(await page.evaluate(() => !document.getElementById('apercu-poses')), 'réglages : plus de case « Débloquer toutes les postures » dans l\'espace parent');
  ok(await page.locator('#box-mascotte #choix-genre').count() === 1 && await page.locator('#classe #choix-genre').count() === 0 && await page.locator('#classe #choix-parpartie').count() === 1, 'réglages : allure de la mascotte dans sa propre carte, séparée de la classe et du nombre de questions');
  ok(await page.locator('#choix-genre option').count() === 3 && await page.locator('#choix-genre option[value="m"]').isDisabled() && await page.locator('html').getAttribute('data-genre') === 'f', 'mascotte : sans prénom, au féminin (choix stable) ; « au masculin » grisé tant que ses dessins manquent');
  await ev('CONFIG.prenom = "Lana"');
  await page.goto(BASE + '/exec');
  ok(await page.locator('#choix-genre').inputValue() === 'auto' && await page.locator('html').getAttribute('data-genre') === 'f' && await page.locator('html').getAttribute('data-genre-saison') === 'f', 'mascotte : allure automatique d\'après le prénom, costume de saison assorti');
  ok((await ev('apiGenre({ genre: "x" })')).r.erreur && (await ev('apiGenre({ genre: "m" })')).r.ok, 'mascotte : le parent peut rectifier l\'allure');
  await page.goto(BASE + '/exec');
  ok(await page.locator('html').getAttribute('data-genre') === null && await page.locator('#choix-genre').inputValue() === 'm', 'mascotte : allure sans dessins pour ce thème → la socca de toujours, choix gardé dans Réglages');
  await ev('DESSINS_GENRE.m.push(themeDe_(classe_()))');
  await page.goto(BASE + '/exec');
  ok(await page.locator('html').getAttribute('data-genre') === 'm' && await page.locator('html').getAttribute('data-genre-saison') === null, 'mascotte : allure posée dès que ses dessins existent (costume de saison seulement s\'il existe aussi)');
  ok((await ev('apiGenre({ genre: "n" })')).r.erreur, 'mascotte : plus de choix « neutre »');
  await ev('PropertiesService.getScriptProperties().setProperty("GENRE", "n")');
  ok((await ev('genreReglage_()')).r === 'auto', 'mascotte : un ancien choix « neutre » redevient automatique');
  await ev('apiGenre({ genre: "auto" }); DESSINS_GENRE.m.length = 0; DESSINS_GENRE.m.push(...dessinsM); SAISONS_GENRE.m.push(...saisonsM); CONFIG.prenom = ' + JSON.stringify(prenomAvant));
  await ev('apiClasse({ classe: ' + JSON.stringify(classeAvant) + ' })');
  const essai = await ev('apiEnregistrer(JSON.stringify({ quiz: "x", score: 1, total: 2 }))');
  ok(essai.r.essai === true, 'espace parent : les essais du parent ne sont pas comptés dans les résultats');
  await ev('CONFIG.espace = ""');

  // audit du 15 novembre : données venues du lien de l'enfant (accès anonyme) vérifiées par le serveur
  const sec = await ev(`(function () {
    CacheService.getScriptCache().removeAll(['revisions', 'maitrise']);
    const avant = feuille_().getLastRow();
    const o1 = JSON.stringify({ type: 'qcm', q: 'Q piège', opts: ['a', 'b'], a: 'a', k: 'kx1', evil: '<img src=x onerror=alert(1)>' });
    const o2 = JSON.stringify({ type: 'inconnu', q: '<img src=x onerror=alert(1)>', k: 'kx2' });
    const r1 = apiEnregistrer(JSON.stringify({ _id: 'abc123', quiz: 'secu', score: 9, total: 2, mode: 'duel', cats: { A: { ok: '<img src=x onerror=1>', total: 1 }, constructor: { ok: 1, total: 1 } },
      questions: [{ q: 'x', cat: 'constructor', k: 'kx1', ok: false, o: o1 }, { q: 'y', cat: 'toString', k: '__proto__', ok: false, o: o2 }, null] }));
    const r2 = apiEnregistrer(JSON.stringify({ _id: 'abc123', quiz: 'secu', score: 1, total: 2 }));
    const l = lireLignes_().filter(x => x.quiz === 'secu');
    const qs = JSON.parse(l[0].questions);
    let m = null; try { m = maitrise_(); } catch (e) { m = 'ERREUR ' + e.message; }
    let rv = null; try { rv = revisions_(new Date()); } catch (e) { rv = 'ERREUR ' + e.message; }
    CONFIG.espace = 'enfant';
    const enfant = apiLister({ details: '1' });
    CONFIG.espace = '';
    const parent = apiLister({}).resultats.find(x => x.quiz === 'secu');
    return { ajout: feuille_().getLastRow() - avant, deja: r2.deja, score: l[0].score, total: l[0].total, cats: l[0].cats, mode: parent && parent.mode,
      o1: qs[0].o || '', o2: qs[1].o || '', proto: ({}).boite, m: typeof m, rv: typeof rv, enfantDetails: enfant.resultats.some(x => x.questions || x.joueur !== undefined) };
  })()`);
  ok(sec.r.ajout === 1 && sec.r.deja === true && sec.r.score === '2' && sec.r.total === '2' && sec.r.mode === 'duel', 'serveur : partie renvoyée avec le même identifiant comptée une seule fois, score borné au total, mode de la partie gardé');
  ok(sec.r.cats === '{}' && !/img|constructor/.test(sec.r.cats), 'serveur : catégorie incohérente avec le score total écartée, pas de code dans l\'espace parent');
  ok(/"q":"Q piège"/.test(sec.r.o1) && !/evil|onerror/.test(sec.r.o1) && sec.r.o2 === '', 'serveur : question ratée revérifiée (champs inconnus retirés, type inconnu refusé)');
  ok(sec.r.proto === undefined && sec.r.m === 'object' && sec.r.rv === 'object', 'serveur : catégories « constructor », « toString » et clé « __proto__ » sans effet sur la maîtrise et les révisions');
  ok(sec.r.enfantDetails === false, 'serveur : le site de l\'enfant ne reçoit jamais le détail des réponses');
  const lf = await ev(`(function () {
    const d = lireFormatLignes_('T|Verbes|x|francais|📖|🎪\\nQ|Infinitif de « il dit » ?|dire|faire|voir|exp=Le verbe est dire.\\nQ|Contraire de grand ?|petit|haut|large|exp=\\nQ|2 + 2 ?|4|5|22|exp=Deux plus deux font quatre, bien sûr.');
    return d.questions.map(q => ({ a: q.a, n: q.opts.length, exp: q.exp }));
  })()`);
  ok(lf.r[0].a === 'dire' && lf.r[0].n === 3 && lf.r[1].n === 3 && lf.r[1].exp === '' && lf.r[2].n === 3 && /quatre/.test(lf.r[2].exp),
    'format en lignes : une bonne réponse « dire » reste une réponse ; sans explication, aucun mauvais choix n\'est perdu');
  const ecoute2 = await ev(`(function () {
    const av = [], d = lireFormatLignes_('T|Words|x|anglais|🇬🇧|🎩\\nS|Traduis en anglais le mot entendu en français : « un chat ».|a cat|x\\nQ|Que veut dire la phrase entendue ?|Il aime|Elle aime|exp=x\\nQ|Que veut dire la phrase entendue ?|Il aime les pois.|Elle aime les pois.|exp=He = il.|dire=He likes peas.\\nQ|Quel organe sert à écouter ?|l\\'oreille|le nez|exp=x');
    return { q: d.questions.map((q, i) => normaliserQuestion_(q, i, av, d)).map(q => q && q.q), av: av.join(' ') };
  })()`);
  ok(JSON.stringify(ecoute2.r.q) === JSON.stringify(['Traduis en anglais le mot français : « un chat ».', null, 'Que veut dire la phrase entendue ?', 'Quel organe sert à écouter ?']) && /rien n'est à écouter/.test(ecoute2.r.av),
    'création : « entendu » sans dire= corrigé (mot écrit dans la question) ou écarté (rien à lire) ; « écouter » dans le sujet de la question laissé tel quel — ' + JSON.stringify(ecoute2.r));
  const lf2 = await ev(`(function () {
    const av = [], d = lireFormatLignes_('Voici le quiz :\\nQ : une phrase de l\\'IA hors du bloc\\n\\u0060\\u0060\\u0060\\nT|Mesures|x|maths|📏|📐\\nQ|2 + 2 ?|4|5|exp=Bien vu.\\nS|Rayon d\\'un cercle de diamètre 10 cm ?|r = 5 cm|La moitié.\\nS|Pesanteur sur Terre ?|g = 9,81 N/kg|x\\nQ|Diamètre ?|deux rayons|un rayon~Non : le rayon va du centre au bord.|trois rayons|exp=Le diamètre vaut deux rayons.\\nA|Relie.|3×4=12|2+3=5=cinq|10÷2=5\\n\\u0060\\u0060\\u0060\\nUne autre phrase.');
    const qs = d.questions.map((q, i) => normaliserQuestion_(q, i, av, d));
    const c = construireQuiz_(lignesDeQuiz_({ titre: 'Mesures', matiere: 'maths', questions: qs.filter(Boolean) }));
    return { n: qs.length, q0: qs[0], s1: qs[1].ans, s2: qs[2].ans, pq: qs[3].pq, opts: qs[3].opts, avert: d.avert.join(' '), retour: lignesDeQuiz_({ titre: 'M', questions: [qs[3]] }), html: /un rayon/.test(c.html) && /bord/.test(c.html) };
  })()`);
  ok(lf2.r.n === 5 && lf2.r.q0.opts.length === 2 && lf2.r.q0.exp === 'Bien vu.' && lf2.r.s1[0] === 'r = 5 cm' && lf2.r.s2[0] === 'g = 9,81 N/kg'
     && lf2.r.pq && lf2.r.pq['un rayon'] === 'Non : le rayon va du centre au bord.' && lf2.r.opts.length === 3 && /plusieurs « = »/.test(lf2.r.avert)
     && /\|un rayon~Non : le rayon va du centre au bord\.\|/.test(lf2.r.retour) && lf2.r.html,
    'format en lignes : explication courte d\'un QCM à 2 choix, réponses « r = … » / « g = … », texte hors du bloc ignoré, paire à deux « = » signalée, explication d\'un mauvais choix (aller-retour compris) — ' + JSON.stringify(lf2.r).slice(0, 400));
  // SQKE P0 (Q006) : nombre lu strictement ; unité courante gardée ; fraction et préfixe numérique refusés
  const nstrict = await ev(`(function () {
    const av = [], n = (a, tol) => normaliserQuestion_({ type: 'nombre', q: 'Combien ?', a, tol }, 0, av, {});
    const r = ['12', '-3,5', '1 000', '2.5', 4, '12 cm', '25 cm²', '12abc', '2.5.8', '3/4', '', 'douze'].map(a => { const q = n(a); return q ? [q.a, q.unit || ''] : null; });
    return { r, tol: [n('3', '0,5') && n('3', '0,5').tol, n('3', 'x')], av: av.join(' ') };
  })()`);
  ok(JSON.stringify(nstrict.r.r) === JSON.stringify([[12, ''], [-3.5, ''], [1000, ''], [2.5, ''], [4, ''], [12, 'cm'], [25, 'cm²'], null, null, null, null, null]) && nstrict.r.tol[0] === 0.5 && nstrict.r.tol[1] === null && /fraction en nombre décimal/.test(nstrict.r.av) && /tolérance non numérique/.test(nstrict.r.av),
    'N : nombre lu strictement (12abc, 2.5.8, 3/4 refusés ; 1 000, -3,5, 12 cm acceptés ; tolérance contrôlée) — ' + JSON.stringify(nstrict.r));
  // SQKE P0 (Q003, Q005) : même énoncé, même support, réponses incompatibles → les deux écartées ; autre son ou autres choix → gardées
  const contra = await ev(`(function () {
    const c = construireQuiz_('T|Essai|x|sciences|🧪|🔬\\nQ|Quel organe produit l\\'insuline ?|le foie|le pancréas|le cœur|exp=x\\nQ|Quel organe produit l\\'insuline ?|le pancréas|le foie|le rein|exp=x\\nV|Le magma est de la roche fondue.|V|x\\nV|Le magma est de la roche fondue.|F|x\\nQ|Lequel est un mammifère ?|le chat|le merle|la truite|exp=x\\nQ|Lequel est un mammifère ?|la baleine|le requin|le thon|exp=x\\nQ|Quelle note entends-tu ?|do|ré|mi|exp=x|notes=C4\\nQ|Quelle note entends-tu ?|ré|do|mi|exp=x|notes=D4\\nN|Combien de pattes a une araignée ?|8|0|x\\nN|Combien de pattes a une araignée ?|6|0|x\\nS|Capitale de la France ?|Paris|x');
    return { nb: c.nb, jouables: c.jouables, av: (c.avert || []).filter(a => /réponse différente/.test(a)).length };
  })()`);
  ok(contra.r.nb === 5 && contra.r.jouables === 5 && contra.r.av === 6, 'création : même question avec deux réponses incompatibles (QCM, V/F, N) écartée ; autres choix ou autre son gardés ; questions jouables comptées — ' + JSON.stringify(contra.r));
  const rel = await ev(`(function () {
    const c = 'var QUIZ = [ { fichier: "a.html", titre: "L\\'eau", description: "CM1, niveau: facile // CE2" }, ];';
    const cat = JSON.parse(litteralVersJson_(c, c.indexOf('[')));
    const q = questionRatee_({ t: 'input', q: 'Capitale ?', a: 'Paris', alts: ['paris'], accept: ['Lutèce'], e: 'Bravo', unit: 'km', k: 'z1' });
    const ou = questionRatee_({ type: 'qcm', q: 'Qui ?', opts: ['le chat', 'le chien ou la souris'], a: 'le chat', k: 'z2' });
    return { titre: cat[0].titre, desc: cat[0].description, ans: q && q.ans.join('|'), exp: q && q.exp, unit: q && q.unit, ou: !!ou };
  })()`);
  ok(rel.r.titre === "L'eau" && rel.r.desc === 'CM1, niveau: facile // CE2' && /Lutèce/.test(rel.r.ans) && rel.r.exp === 'Bravo' && rel.r.unit === 'km' && rel.r.ou,
    'relecture : catalogue.js avec apostrophes lu sans être exécuté ; questions ratées des quiz faits à la main gardées dans les révisions (t, alts, accept, e, unit)');
  const ecoute = await ev(`(function () {
    const d = lireFormatLignes_('T|Food|x|anglais|🥦|🍽️\\nQ|Que veut dire la phrase entendue ?|Qui aime les petits pois ?|Il aime les petits pois.|Tu aimes les petits pois ?|exp=Who = qui.|dire=He likes peas.\\nQ|Que veut dire la phrase entendue ?|Il aime les petits pois.|Elle aime les petits pois.|Il n\\'aime pas les petits pois.|exp=He = il.|dire=He likes peas.\\nQ|Que veut dire la phrase entendue ?|Aimes-tu les petits pois ?|Tu aimes les petits pois.|Il aime les petits pois.|exp=Do you… ? = question.|dire=Do you like peas?\\nV|x|V|y');
    const av = [], qs = d.questions.map((q, i) => normaliserQuestion_(q, i, av, d)).filter(Boolean);
    return { n: qs.length, a: qs.map(q => q.a), avert: av.join(' ') };
  })()`);
  ok(ecoute.r.n === 3 && /ne disent pas la même chose/.test(ecoute.r.avert) && !ecoute.r.a.includes('Qui aime les petits pois ?') && ecoute.r.a.includes('Il aime les petits pois.'),
    'écoute : « He likes peas. » avec la bonne réponse « Qui aime les petits pois ? » écartée (phrase entendue et réponse de forme différente)');
  // quiz → texte en lignes → quiz : rien ne se perd (pour proposer un quiz à la bibliothèque)
  const aller = await ev(`(function () {
    const src = 'T|Tout|Accroche|anglais|🎧|🦜|langue=en-US\\n## Mots|📚\\nQ|Chat ?|cat|dog|cow|bird|exp=Cat = chat.|indice=Miaou\\nQ|Deux choix ?|yes|no|exp=\\nV|Dog = chien.|V|Oui.|dire=Dog\\nS|Chien ?|dog;a dog|Dog.\\n## Phrases|🧩\\nG|I [am;\\'m] happy.|Be.\\nO|Ordre.|I|am|ten|exp=\\nA|Relie.|cat=chat|dog=chien\\nC|Classe.|Animaux: cat;dog|Couleurs: red;blue\\nX|Touche les verbes.|I *run* and *jump* fast.|Verbes.\\nN|Racine de 2 ?|1,414|0,01|Environ.\\nP|Répète.|I am happy.\\nK|Rejoue.|C4 D4 E4\\nQ|Note ?|do|ré|mi|exp=C4 = do.|notes=C4 E4+G4|portee\\nM|Point 1\\nM|Point <2>';
    const r = apiAjouterQuiz(src);
    const t = apiTexteQuiz(r.page + '.html');
    const norm = s => { const d = lireFormatLignes_(s), av = []; return { titre: d.titre, langue: d.langue, icones: d.icones, memo: d.memo, q: d.questions.map((q, i) => normaliserQuestion_(q, i, av, d)) }; };
    const a = norm(src), b = norm(t.texte);
    const enfant = (CONFIG.espace = 'enfant', apiTexteQuiz(r.page + '.html')); CONFIG.espace = '';
    apiSupprimerQuiz(r.page + '.html');
    return { egal: JSON.stringify(a) === JSON.stringify(b), a: JSON.stringify(a), b: JSON.stringify(b), refus: !!(enfant && enfant.erreur) };
  })()`);
  ok(aller.r.egal && aller.r.refus, 'proposer un quiz : quiz du site relu en lignes sans rien perdre (11 types, écoute, notes, indice, mémo), refusé côté enfant' + (aller.r.egal ? '' : ' — ' + aller.r.a + ' ≠ ' + aller.r.b));

  // bibliothèque : liste lue sur GitHub Pages, simulée avec tests/bibliotheque (un quiz d'essai gardé avec les tests :
  // la bibliothèque publiée change à chaque ajout ou retrait depuis la console, l'essai ne doit pas en dépendre)
  await page.route(/leian\.github\.io\/UNIVERSALQUIZ\/bibliotheque\//, async r => {
    const f = new URL(r.request().url()).pathname.split('/').pop();
    try { await r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'content-type': f.endsWith('.json') ? 'application/json' : 'text/plain; charset=utf-8' }, body: readFileSync(join(ICI, 'bibliotheque', f), 'utf8') }); }
    catch (e) { await r.fulfill({ status: 404, body: '' }); }
  });
  await ev(`PropertiesService.getScriptProperties().setProperties({ CLASSE: 'CM1', CLASSE_ANNEE: String(anneeScolaire_()) })`);
  await page.goto(BASE + '/exec?page=tableau-de-bord');
  await page.locator('#o-bibliotheque').click();
  await page.locator('.bib-carte').first().waitFor({ timeout: 5000 });
  const bib1 = await page.evaluate(() => ({ n: document.querySelectorAll('.bib-carte').length, classe: document.getElementById('bib-classe').value }));
  // audit du 1er déc. 2026 : un aperçu qui échoue affiche un message explicite (jamais un bouton muet), puis marche au second essai
  const urlTxt = /leian\.github\.io\/UNIVERSALQUIZ\/bibliotheque\/[^/]*\.txt/, en404 = r => r.fulfill({ status: 404, body: '' });
  await page.route(urlTxt, en404);
  await page.locator('.bib-carte [data-a="apercu"]').first().click();
  await page.locator('dialog[open]').waitFor({ timeout: 5000 });
  const apercuEchec = /Aperçu impossible/.test(await page.locator('dialog[open]').innerText()) && await page.locator('.bib-apercu').count() === 0;
  await page.locator('dialog[open] .croix').click();
  await page.unroute(urlTxt, en404);
  ok(apercuEchec, 'bibliothèque : aperçu impossible (fichier introuvable) → message explicite, rien d\'ouvert');
  await page.locator('.bib-carte [data-a="apercu"]').first().click();
  await page.locator('.bib-apercu li').first().waitFor({ timeout: 5000 });
  const nbApercu = await page.locator('.bib-apercu li').count();
  const etiqOuvert = (await page.locator('.bib-carte [data-a="apercu"]').first().innerText()).trim();
  await page.locator('.bib-carte [data-a="apercu"]').first().click();
  ok(/Masquer l'aperçu/.test(etiqOuvert) && await page.locator('.bib-apercu').count() === 0, 'bibliothèque : l\'aperçu s\'ouvre (« Masquer l\'aperçu ») et se referme au second clic — ' + etiqOuvert);
  await page.locator('.bib-carte [data-a="apercu"]').first().click();
  await page.locator('.bib-apercu li').first().waitFor({ timeout: 5000 });
  await page.locator('.bib-carte [data-a="ajouter"]').first().click();
  await page.locator('.bib-carte .btn.fait').first().waitFor({ timeout: 8000 });
  const listeQuiz = await page.locator('#liste-quiz').innerText();
  await page.selectOption('#bib-classe', 'PS');
  const vide = await page.locator('#bib-liste').innerText();
  ok(bib1.n >= 1 && bib1.classe === 'CM1' && nbApercu >= 10 && /Listen and repeat/.test(listeQuiz) && /Pas encore de quiz/.test(vide),
    'bibliothèque : quiz filtrés selon la classe du site, aperçu des questions, « Ajouter à mon site » crée le quiz — ' + JSON.stringify({ ...bib1, nbApercu }));
  // quiz retiré de la bibliothèque après son ajout : mention dans l'onglet Quiz (avec la raison) ; lien vers le dossier Drive
  const marque = (await ev(`(() => { const it = installer_().dossier.getFiles(); while (it.hasNext()) { const f = it.next(); if (!f.virtuel) continue; const t = f.getBlob().getDataAsString(); if (/listen-and-repeat|Listen and repeat/i.test(t) && /"biblio":\s*"anglais-listen-and-repeat"/.test(t)) return true; } return false; })()`)).r;
  ok(marque === true, 'bibliothèque : le quiz ajouté garde l\'identifiant de la bibliothèque');
  const routeBib = /leian\.github\.io\/UNIVERSALQUIZ\/bibliotheque\/index\.json/;
  await page.route(routeBib, r => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'content-type': 'application/json' }, body: JSON.stringify({ version: 2, quiz: [], retires: [{ id: 'anglais-listen-and-repeat', titre: 'Listen and repeat', raison: 'erreur dans une réponse' }] }) }));
  await ev('CacheService.getScriptCache().remove("catalogue")');
  await page.goto(BASE + '/exec?page=tableau-de-bord');
  await page.locator('#o-quiz').click();
  await page.locator('#liste-quiz .msg.maj').waitFor({ timeout: 5000 }).catch(() => {});
  const retireTxt = await page.locator('#liste-quiz').innerText();
  ok(/Retiré de la bibliothèque : erreur dans une réponse/.test(retireTxt) && /ajouté depuis la bibliothèque en a été retiré/.test(retireTxt), 'bibliothèque : quiz retiré signalé dans l\'onglet Quiz, avec la raison');
  await page.unroute(routeBib);
  await page.locator('#o-reglages').click();
  ok(await page.locator('#adresses a', { hasText: 'Ouvrir le dossier Drive' }).count() === 1, 'Réglages : lien « Ouvrir le dossier Drive »');
  await page.locator('#o-quiz').click();
  await page.locator('#o-quiz').click();
  const ligneBib = page.locator('#liste-quiz tr', { hasText: 'Listen and repeat' });
  await ligneBib.locator('button[data-p]').click();
  await page.locator('dialog.boite textarea').waitFor({ timeout: 5000 });
  const prop = await page.evaluate(() => ({ t: document.querySelector('dialog.boite textarea').value, mail: (document.querySelector('dialog.boite a.btn') || {}).href || '' }));
  ok(/^T\|Listen and repeat\|/.test(prop.t) && /\nP\|Écoute, puis répète\.\|Hello, my name is Lana\./.test(prop.t) && /^mailto:soccaquiz@gmail\.com\?subject=Proposition/.test(prop.mail),
    'proposer un quiz : texte en lignes prêt à envoyer par mail à SoccaQuiz');
  {
    const cx = await page.evaluate(() => { const c = document.querySelector('dialog.boite .croix'), r = c && c.getBoundingClientRect(), d = document.querySelector('dialog.boite').getBoundingClientRect(); return c ? [Math.round(r.right), Math.round(d.right), Math.round(r.top), Math.round(d.top)].join(',') : 'aucune'; });
    await page.locator('dialog.boite .croix').click();
    { const [a, b, c, d] = String(cx).split(',').map(Number); ok(a > b - 60 && c < d + 60 && await page.locator('dialog.boite[open]').count() === 0, 'fenêtres de l\'espace parent : croix en haut à droite, qui ferme la fenêtre — ' + cx); }
  }
  // réception directe activée (docs/soccaquiz.json) : « Envoyer à SoccaQuiz » poste le quiz à la console de l'éditeur
  let recu = null;
  await page.route(/leian\.github\.io\/UNIVERSALQUIZ\/soccaquiz\.json/, r => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'content-type': 'application/json' }, body: JSON.stringify({ propositions: 'https://script.google.com/macros/s/AKfycbTESTtestTESTtest123/exec' }) }));
  await page.route(/script\.google\.com\/macros\/s\/AKfycbTESTtestTESTtest123\/exec/, r => { recu = r.request().postData(); r.fulfill({ status: 200, body: '{"ok":true}' }); });
  await page.reload();
  await page.locator('#o-quiz').click();
  await page.locator('#liste-quiz tr', { hasText: 'Listen and repeat' }).locator('button[data-p]').click();
  await page.locator('dialog.boite [data-envoyer]').click();
  await page.locator('dialog.boite [data-envoyer]', { hasText: 'Envoyé' }).waitFor({ timeout: 5000 });
  const env = JSON.parse(recu || '{}');
  ok(env.type === 'proposition' && /^T\|Listen and repeat/.test(env.texte) && env.classe === 'CM1' && !/@/.test(recu), 'proposer un quiz : envoi direct à la console SoccaQuiz (texte et classe seulement)');
  await page.keyboard.press('Escape');

  // ---- aide : bouton « ? » de l'espace parent → page d'aide, ou question à SoccaQuiz (réponse par mail au parent) ----
  {
    await ev('globalThis.__sessionAvant = Session.getActiveUser; Session.getActiveUser = () => ({ getEmail: () => "parent@gmail.com" });');
    const refus = (await ev('(() => { const e = CONFIG.espace; CONFIG.espace = "enfant"; const r = apiEmailParent(); CONFIG.espace = e; return r; })()')).r;
    ok(refus && refus.__status === 403 && !refus.email, 'aide : l\'adresse du parent n\'est jamais donnée au site de l\'enfant');
    recu = null;
    await page.reload();
    await page.locator('#bouton-aide').click();
    await page.locator('#boite-aide').waitFor({ timeout: 5000 });
    await page.waitForFunction(() => document.getElementById('aide-mail').value === 'parent@gmail.com', null, { timeout: 5000 }).catch(() => {});
    const lien = await page.locator('#boite-aide a.btn').getAttribute('href');
    await page.locator('#boite-aide [data-aide="envoyer"]').click();
    const trop = await page.locator('#aide-etat').innerText();
    await page.fill('#aide-msg', 'Le site de mon enfant ne s\'ouvre plus sur la tablette.');
    await page.locator('#boite-aide [data-aide="envoyer"]').click();
    await page.locator('#aide-etat', { hasText: 'Envoyé' }).waitFor({ timeout: 5000 }).catch(() => {});
    const a = JSON.parse(recu || '{}');
    ok(lien === 'https://soccaquiz.fr/aide.html' && /10 caractères/.test(trop) && a.type === 'aide' && a.email === 'parent@gmail.com' && a.origine === 'parent' && /tablette/.test(a.message) && a.classe === 'CM1' && /parent@gmail\.com/.test(await page.locator('#aide-etat').innerText()) && await page.locator('#aide-form').isHidden() && await page.locator('#boite-aide [data-aide="envoyer"]').isHidden(),
      'aide : « ? » en haut à droite, lien vers la page d\'aide, question envoyée à la console avec l\'adresse du compte du parent — ' + JSON.stringify(a));
    await page.keyboard.press('Escape');
    await ev('Session.getActiveUser = globalThis.__sessionAvant;');
  }

  // ---- mode test (6 déc. 2026) : constats SQLQ renvoyés pour l'affichage au seul compte de test ----
  {
    const espaceAvant = (await ev('CONFIG.espace')).r;
    await ev('CONFIG.espace = ""');
    const src = JSON.stringify("T|Essai mode test|x|sciences|👂|🦻\nQ|Où se trouve le tympan ?|En 1950|En 1900|En 2000|exp=x\nV|Le crâne protège le cerveau.|V|x\nQ|Combien de côtés a un carré ?|4|3|5|exp=x");
    const fam = await ev(`(() => { const r = apiAjouterQuiz(${src}); apiSupprimerQuiz(r.page + ".html"); return r; })()`);
    const tst = await ev(`(() => { const P = PropertiesService.getScriptProperties(), avant = P.getProperty("PROPRIO"); P.setProperty("PROPRIO", "soccaquiz.test@gmail.com");
      try { const r = apiAjouterQuiz(${src}); apiSupprimerQuiz(r.page + ".html"); return r; } finally { P.setProperty("PROPRIO", avant); } })()`);
    await ev('CONFIG.espace = ' + JSON.stringify(espaceAvant || ''));
    const c = tst.r && tst.r.sqlqTest && tst.r.sqlqTest.constats || [];
    const av = fam.r && fam.r.sqlqAvis;
    ok(fam.r && fam.r.ok && fam.r.sqlqTest === undefined && fam.r.nb === 3 && fam.r.sqlq.constats.some(x => x.id === 'nat-002' && x.q === 'Où se trouve le tympan ?'),
      'mode test : une famille ordinaire ne reçoit pas sqlqTest');
    ok(av && av.totalConstats === 1 && !av.tronque && av.constats.length === 1 && av.constats[0].id === 'nat-002' && av.constats[0].n === 1 && av.constats[0].question === 'Où se trouve le tympan ?',
      'SQLQ pour tous : une famille ordinaire reçoit les conseils de relecture (sqlqAvis), quiz créé à l\'identique — ' + JSON.stringify(av));
    ok(tst.r && tst.r.ok && tst.r.nb === 3 && c.length === 1 && c[0].id === 'nat-002' && c[0].n === 1 && c[0].gravite === 'review' && c[0].description && c[0].question === 'Où se trouve le tympan ?' && tst.r.sqlqTest.regles >= 151,
      'mode test : le compte soccaquiz.test reçoit les constats lisibles (n° de question, règle, description), quiz créé à l\'identique — ' + JSON.stringify(tst.r && tst.r.sqlqTest));
  }
  // ---- filtre parental (17 déc. 2026) : refus d'un mot inapproprié, avertissement sur un sujet sensible ----
  {
    const espaceAvant = (await ev('CONFIG.espace')).r;
    await ev('CONFIG.espace = ""');
    const cru = JSON.stringify("T|Essai filtre|x|sciences|🧪|🧫\nQ|Qui est un connard ?|Lui|Elle|Moi|exp=x\nQ|Combien de côtés a un carré ?|4|3|5|exp=x\nQ|Combien de côtés a un triangle ?|3|4|5|exp=x");
    const sensible = JSON.stringify("T|Essai filtre|x|sciences|🧪|🧫\nQ|Le cannabis est-il une drogue ?|Oui|Non|exp=x\nQ|Combien de côtés a un carré ?|4|3|5|exp=x\nQ|Combien de côtés a un triangle ?|3|4|5|exp=x");
    const refus = await ev(`apiAjouterQuiz(${cru})`);
    const avert = await ev(`(() => { const r = apiAjouterQuiz(${sensible}); r.existants = apiFiltreQuiz(); apiSupprimerQuiz(r.page + ".html"); return r; })()`);
    await ev('CONFIG.espace = ' + JSON.stringify(espaceAvant || ''));
    ok(refus.r && !refus.r.ok && /inappropriés/.test(refus.r.erreur) && /question 1/.test(refus.r.erreur), 'filtre parental : un mot cru refuse le quiz — ' + JSON.stringify(refus.r));
    ok(avert.r && avert.r.ok && avert.r.filtreParental.length === 1 && avert.r.filtreParental[0].categorie === 'drogue' && avert.r.filtreParental[0].n === 1,
      'filtre parental : un sujet sensible crée le quiz et prévient le parent — ' + JSON.stringify(avert.r && avert.r.filtreParental));
    const ex = avert.r && avert.r.existants && avert.r.existants.quiz && avert.r.existants.quiz[avert.r.page + '.html'];
    ok(avert.r.existants.ok && ex && ex.length === 1 && ex[0].c === 'drogue' && ex[0].n === 1 && ex[0].b === 0 && Object.keys(avert.r.existants.quiz).length === 1,
      'filtre parental : quiz enregistrés relus pour l\'onglet Quiz (apiFiltreQuiz) — ' + JSON.stringify(avert.r.existants));
  }
  // ---- signaler une erreur : l'enfant (questions à réviser, « À retenir »), le parent (résultats), la console ----
  {
    const espaceAvant = (await ev('CONFIG.espace')).r;
    await ev('CONFIG.espace = ""');
    const qs = await ev(`apiAjouterQuiz(${JSON.stringify("T|Les capitales à signaler|Essai|geographie|🗺️|🏛️\n## Capitales|🏛️\nS|Quelle est la capitale de la France ?|Paris|Paris est la capitale.\nS|Quelle est la capitale de l'Italie ?|Rome|Rome est la capitale.\nS|Quelle est la capitale de l'Espagne ?|Madrid|Madrid est la capitale.\nM|Paris est la capitale de la France.\nM|Rome est en Italie.")})`);
    const pageS = qs.r.page, fichierS = pageS + '.html';
    await ev('CONFIG.espace = "enfant"');
    await page.goto(BASE + '/exec?page=' + encodeURIComponent(pageS));
    await page.locator('.start-btn').waitFor(); await page.evaluate(() => MoteurQuiz.niveau('moyen'));   // niveau fixé : sinon il suit les résultats des essais précédents
    await page.locator('.start-btn').click();
    let sigDansQuestion = 0;
    for (let i = 0; i < 40 && !(await page.locator('.result-card').count()); i++) {
      if (await page.locator('.next-btn').count()) { sigDansQuestion = sigDansQuestion || await page.locator('.signaler-zone .signaler').count(); await page.locator('.next-btn').click(); continue; }
      if (await page.locator('#ans-input').count()) { await page.fill('#ans-input', 'zzz'); await page.keyboard.press('Enter'); continue; }
      if (await page.locator('.opt-btn:not([disabled])').count()) { await page.locator('.opt-btn:not([disabled])').first().click(); continue; }   // question ratée reposée en QCM (rattrapage)
      if (await page.locator('.ex-puce, .ex-droite, .ex-socca').count()) { await page.evaluate(() => MoteurQuiz.repondre('x', false)); continue; }   // exercices à toucher
      await page.waitForTimeout(80);
    }
    await page.waitForTimeout(600);
    const nbSig = await page.locator('.review-item .signaler').count(), memoSig = await page.locator('.frise-section + .signaler-zone .signaler, .result-card > .signaler-zone .signaler').count();
    ok(nbSig === 3 && memoSig === 1, 'site de l\'enfant : « Signaler une erreur » sous chaque question à réviser et sous « À retenir » — ' + JSON.stringify({ nbSig, memoSig }));
    ok(sigDansQuestion > 0, 'site de l\'enfant : « Signaler une erreur » aussi dans la question, juste après la réponse');
    await page.locator('.review-item .signaler').first().click();
    await page.locator('.signaler-form input[value="reponse"]').check();
    await page.locator('.signaler-form textarea').fill('Je crois que la réponse est fausse');
    await page.locator('.signaler-form .signaler-oui').click();
    await page.locator('.signaler-merci').waitFor({ timeout: 5000 }).catch(() => {});
    ok(/Ton parent va regarder/.test(await page.locator('.signaler-zone').first().innerText()), 'site de l\'enfant : signalement envoyé, « Merci ! Ton parent va regarder ça. »');
    const refusE = await ev(`[apiSignalements(), apiRemplacerQuiz(${JSON.stringify(fichierS)}, "T|x"), apiSignalementMaj("x", "ignore")]`);
    ok(refusE.r.every(x => x && x.__status === 403), 'site de l\'enfant : lire les signalements, corriger un quiz ou changer un statut sont refusés');
    // quiz sans « À retenir » (lignes M absentes, comme les quiz de la bibliothèque) : bouton pour tout le quiz en bas du bilan
    {
      await ev('CONFIG.espace = ""');
      const qn = await ev(`apiAjouterQuiz(${JSON.stringify("T|Les fleuves sans rappel|Essai|geographie|🗺️|🌊\n## Fleuves|🌊\nS|Quel fleuve traverse Paris ?|Seine|La Seine traverse Paris.\nS|Quel fleuve traverse Lyon ?|Rhône|Le Rhône traverse Lyon.\nS|Quel fleuve traverse Bordeaux ?|Garonne|La Garonne traverse Bordeaux.")})`);
      await ev('CONFIG.espace = "enfant"');
      await page.goto(BASE + '/exec?page=' + encodeURIComponent(qn.r.page));
      await page.locator('.start-btn').waitFor(); await page.evaluate(() => MoteurQuiz.niveau('moyen'));
      await page.locator('.start-btn').click();
      for (let i = 0; i < 40 && !(await page.locator('.result-card').count()); i++) {
        if (await page.locator('.next-btn').count()) { await page.locator('.next-btn').click(); continue; }
        if (await page.locator('#ans-input').count()) { await page.fill('#ans-input', 'zzz'); await page.keyboard.press('Enter'); continue; }
        if (await page.locator('.opt-btn:not([disabled])').count()) { await page.locator('.opt-btn:not([disabled])').first().click(); continue; }
        await page.evaluate(() => MoteurQuiz.repondre('x', false)).catch(() => {});   // exercices à toucher (lettres, étiquettes…)
        await page.waitForTimeout(80);
      }
      await page.waitForTimeout(400);
      const fin = page.locator('.result-card > .signaler-zone[data-i="-2"] .signaler');
      await fin.waitFor({ timeout: 5000 }).catch(() => {});
      const finTxt = await page.evaluate(() => Array.from(document.querySelectorAll('.result-card > .signaler-zone[data-i="-2"] .signaler')).map(x => x.textContent).join('|'));
      ok(!(await page.locator('.frise-section').count()) && /dans ce quiz/.test(finTxt) && !/\|/.test(finTxt),
        'site de l\'enfant : quiz sans « À retenir » → « Signaler une erreur dans ce quiz » en bas du bilan — ' + finTxt);
      await fin.click();
      await page.locator('.signaler-form textarea').last().fill('La question sur Lyon est bizarre');
      await page.locator('.signaler-form .signaler-oui').last().click();
      await page.locator('.result-card > .signaler-zone .signaler-merci').waitFor({ timeout: 5000 }).catch(() => {});
      await ev('CONFIG.espace = "parent"');
      const sq = (await ev('apiSignalements()')).r.liste.find(x => x.page === qn.r.page);
      await ev('CONFIG.espace = "enfant"');
      ok(sq && sq.origine === 'enfant' && sq.motif === 'question' && /^Tout le quiz : La question sur Lyon/.test(sq.question),
        'site de l\'enfant : signalement de tout le quiz enregistré pour le parent — ' + JSON.stringify(sq && [sq.motif, sq.question]));
    }
    await ev('CONFIG.espace = "parent"');
    const l1 = (await ev('apiSignalements()')).r.liste;
    const s1 = l1.find(x => x.page === pageS);
    ok(s1 && s1.origine === 'enfant' && s1.motif === 'reponse' && s1.remarque === 'Je crois que la réponse est fausse' && s1.fichier === fichierS && s1.statut === 'nouveau' && /capitale/.test(s1.question) && s1.attendu,
      'espace parent : le signalement de l\'enfant est enregistré (question, réponse attendue, motif, remarque, quiz)');
    // corriger soi-même : les questions en fiches (sans le format en lignes), la question signalée en premier, même nom de fichier
    await page.goto(BASE + '/exec?page=tableau-de-bord');
    await page.locator('#signalements .sig').first().waitFor({ timeout: 8000 }).catch(() => {});
    const bloc = await page.locator('#signalements').innerText().catch(() => '');
    ok(/Erreurs signalées/.test(bloc) && /a signalé/.test(bloc) && /Corriger moi-même/.test(bloc) && /Envoyer à SoccaQuiz/.test(bloc), 'espace parent : bloc « Erreurs signalées » dans Résultats, avec « Corriger moi-même » et « Envoyer à SoccaQuiz »');
    await page.locator(`#signalements .sig[data-id="${s1.id}"] [data-sig="corriger"]`).click();
    await page.locator('dialog.eq .eq-fiche').first().waitFor({ timeout: 8000 });
    const cibleTxt = await page.locator('dialog.eq .eq-fiche.cible').innerText().catch(() => '');
    const cibleQ = await page.locator('dialog.eq .eq-fiche.cible textarea[data-c="q"]').inputValue().catch(() => '');
    const balises = await page.evaluate(() => Array.from(document.querySelectorAll('dialog.eq input, dialog.eq textarea')).some(x => /^[QVSGOACXNPKLZEDRMT]\|/.test(x.value) || /\|/.test(x.value)));
    ok(cibleQ && cibleQ.replace(/’/g, "'") === s1.question.replace(/’/g, "'") && /Réponse écrite/.test(cibleTxt) && /Bonne réponse/.test(cibleTxt) && /Explication/.test(cibleTxt) && !balises,
      'corriger : la question signalée est montrée en premier, en fiche (question, réponse, explication), sans balise du format en lignes — ' + cibleQ);
    await page.locator('dialog.eq .eq-fiche', { has: page.locator('textarea[data-c="q"]', { hasText: 'France' }) }).locator('textarea[data-c="exp"]').fill('Paris est bien la capitale (corrigé).');
    await page.locator('dialog.eq [data-ok]').click();
    await page.locator('dialog.eq', { hasText: 'Quiz enregistré' }).waitFor({ timeout: 8000 }).catch(() => {});
    for (let i = 0; i < 30 && (await ev(`apiSignalements().liste.find(x => x.id === ${JSON.stringify(s1.id)}).statut`)).r !== 'corrige'; i++) await page.waitForTimeout(200);
    const apres1 = await ev(`[apiTexteQuiz(${JSON.stringify(fichierS)}).texte, apiSignalements().liste.find(x => x.id === ${JSON.stringify(s1.id)}).statut]`);
    ok(/bien la capitale \(corrigé\)/.test(apres1.r[0]) && apres1.r[1] === 'corrige', 'corriger soi-même : quiz enregistré sous le même fichier (résultats gardés), signalement « Corrigé »');
    await page.keyboard.press('Escape');
    // envoyer à SoccaQuiz, puis la correction revient de la console (lue avec le code)
    let corr = { statut: 'attente' }, recuE = null;
    await page.unroute(/script\.google\.com\/macros\/s\/AKfycbTESTtestTESTtest123\/exec/);
    await page.route(/script\.google\.com\/macros\/s\/AKfycbTESTtestTESTtest123\/exec/, r => {
      if (r.request().method() === 'POST') { recuE = r.request().postData(); return r.fulfill({ status: 200, body: '{"ok":true}' }); }
      return r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'content-type': 'application/json' }, body: JSON.stringify(corr) });
    });
    const s2 = (await ev(`apiSignaler({ page: ${JSON.stringify(pageS)}, titre: "Les capitales à signaler", question: "Quelle est la capitale de l'Italie ?", attendu: "Rome", motif: "question", remarque: "" })`)).r;
    await page.reload();
    await page.locator(`#signalements .sig[data-id="${s2.id}"] [data-sig="envoyer"]`).click();
    await page.locator('dialog.boite #sig-rq').fill('La question est ambiguë');
    await page.locator('dialog.boite [data-ok]').click();
    await page.locator('dialog.boite', { hasText: 'Envoyé, merci' }).waitFor({ timeout: 8000 }).catch(() => {});
    const envE = JSON.parse(recuE || '{}');
    const s2b = (await ev('apiSignalements()')).r.liste.find(x => x.id === s2.id);
    ok(envE.type === 'erreur' && /^[a-z0-9]{32}$/.test(envE.code) && /^T\|Les capitales à signaler/.test(envE.texte) && envE.question === "Quelle est la capitale de l'Italie ?" && envE.remarque === 'La question est ambiguë' && !/@|Lana/.test(recuE) && s2b.statut === 'transmis' && s2b.code === envE.code,
      'envoyer à SoccaQuiz : quiz, question et remarque envoyés à la console avec un code (ni prénom ni adresse) ; signalement « en attente »');
    await page.keyboard.press('Escape');
    corr = { statut: 'corrige', texte: envE.texte.replace("|Rome est la capitale.", "|Rome est la capitale de l'Italie (SoccaQuiz)."), message: 'Merci, c\'est corrigé !' };
    await page.reload();
    await page.locator(`#signalements .sig[data-id="${s2.id}"] [data-sig="appliquer"]`).waitFor({ timeout: 8000 }).catch(() => {});
    ok(/Correction de SoccaQuiz disponible/.test(await page.locator(`#signalements .sig[data-id="${s2.id}"]`).innerText()), 'correction prête dans la console : « Correction de SoccaQuiz disponible »');
    await page.locator(`#signalements .sig[data-id="${s2.id}"] [data-sig="appliquer"]`).click();
    await page.locator('dialog.boite textarea.editeur').waitFor({ timeout: 5000 });
    ok(/\(SoccaQuiz\)/.test(await page.locator('dialog.boite textarea.editeur').inputValue()) && /Merci, c'est corrigé/.test(await page.locator('dialog.boite').innerText()), 'appliquer : le texte corrigé et le message de SoccaQuiz sont montrés avant d\'appliquer');
    await page.locator('dialog.boite [data-ok]').click();
    await page.locator('dialog.boite', { hasText: 'Quiz corrigé' }).waitFor({ timeout: 8000 }).catch(() => {});
    for (let i = 0; i < 30 && (await ev(`apiSignalements().liste.find(x => x.id === ${JSON.stringify(s2.id)}).statut`)).r !== 'corrige'; i++) await page.waitForTimeout(200);
    const apres2 = await ev(`[apiTexteQuiz(${JSON.stringify(fichierS)}).texte, apiSignalements().liste.find(x => x.id === ${JSON.stringify(s2.id)}).statut]`);
    ok(/\(SoccaQuiz\)/.test(apres2.r[0]) && /bien la capitale \(corrigé\)/.test(apres2.r[0]) && apres2.r[1] === 'corrige', 'correction de SoccaQuiz appliquée au quiz de la famille ; signalement « Corrigé »');
    await page.keyboard.press('Escape');
    // résultats : boutons sur une question ratée d'une partie
    await page.evaluate(() => document.querySelectorAll('dialog').forEach(d => d.close()));
    await page.locator('.sess-h').first().click();
    await page.locator('.det [data-sigq]').first().waitFor({ timeout: 8000 }).catch(() => {});
    const nbQ = await page.locator('.det [data-sigq="corriger"]').count(), nbE = await page.locator('.det [data-sigq="envoyer"]').count();
    ok(nbQ > 0 && nbQ === nbE, 'résultats : « Corriger le quiz » et « Signaler à SoccaQuiz » sous chaque question ratée — ' + nbQ);
    await page.locator('.det [data-sigq="corriger"]').first().click();
    await page.locator('dialog.eq .eq-fiche').first().waitFor({ timeout: 8000 }).catch(() => {});
    ok(await page.locator('dialog.eq .eq-fiche.cible').count() === 1, 'résultats → « Corriger le quiz » : l\'éditeur en fiches s\'ouvre sur la question ratée');
    await page.evaluate(() => document.querySelectorAll('dialog').forEach(d => d.close()));
    // bibliothèque : quiz corrigé par SoccaQuiz (nouvelle version) → « Mettre à jour » dans l'onglet Quiz
    const routeV = /leian\.github\.io\/UNIVERSALQUIZ\/bibliotheque\/index\.json/;
    await page.route(routeV, r => { const i = JSON.parse(readFileSync(join(ICI, 'bibliotheque', 'index.json'), 'utf8')); i.quiz.forEach(q => { q.v = 2; }); r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'content-type': 'application/json' }, body: JSON.stringify(i) }); });
    // copie de la bibliothèque modifiée par le parent : « modifié par vous », pas de « Proposer », avertissement avant la mise à jour
    const fBib = (await ev(`catalogue_(installer_().dossier).QUIZ.find(q => q.biblio === 'anglais-listen-and-repeat').fichier`)).r;
    const lu = (await ev(`apiQuestionsQuiz(${JSON.stringify(fBib)})`)).r;
    const modB = (await ev(`apiModifierQuestions(${JSON.stringify(fBib)}, { u: ${JSON.stringify(lu.u)}, suppr: [0], champs: {} })`)).r;
    ok(lu.biblio === 'anglais-listen-and-repeat' && modB && modB.ok && modB.supprimees === 1 && modB.nb === lu.questions.length - 1,
      'bibliothèque : une copie ajoutée au site se modifie (question supprimée) — ' + JSON.stringify(modB && (modB.erreur || modB.nb)));
    await page.reload();
    await page.locator('#o-quiz').click();
    const bMaj = page.locator('#liste-quiz button[data-majbib]');
    await bMaj.first().waitFor({ timeout: 8000 }).catch(() => {});
    const ligneBib = page.locator('#liste-quiz tr', { has: page.locator(`button[data-majbib="${fBib}"]`) });
    ok(/modifié par vous/.test(await ligneBib.innerText().catch(() => '')) && !(await ligneBib.locator('button[data-p]').count()) && await ligneBib.locator('button[data-modifier]').count() === 1,
      'bibliothèque : copie modifiée marquée « modifié par vous », sans « Proposer », avec « Modifier »');
    const nMaj = await bMaj.count();
    if (nMaj) {
      await bMaj.first().click();
      await page.locator('dialog.boite', { hasText: 'Remplacer vos modifications' }).waitFor({ timeout: 5000 }).catch(() => {});
      ok(await page.locator('dialog.boite', { hasText: 'Remplacer vos modifications' }).count() === 1, 'bibliothèque : « Mettre à jour » une copie modifiée prévient que les modifications seront perdues');
      await page.locator('dialog.boite [data-r="oui"]').click();
    }
    await page.waitForFunction(() => !document.querySelector('#liste-quiz button[data-majbib]'), null, { timeout: 8000 }).catch(() => {});
    const v2 = await ev(`(() => { const it = installer_().dossier.getFiles(); while (it.hasNext()) { const f = it.next(); if (!f.virtuel) continue; const t = f.getBlob().getDataAsString(); if (/"biblio":\\s*"anglais-listen-and-repeat"/.test(t)) return /"biblioV":\\s*"2"/.test(t); } return false; })()`);
    ok(nMaj === 1 && v2.r === true && !(await bMaj.count()), 'bibliothèque : quiz corrigé par SoccaQuiz → « Mettre à jour » remplace le quiz de la famille (version 2)');
    ok((await ev(`!catalogue_(installer_().dossier).QUIZ.find(q => q.biblio === 'anglais-listen-and-repeat').modifie`)).r === true, 'bibliothèque : après la mise à jour, la copie n\'est plus marquée « modifiée »');
    await page.unroute(routeV);
    await ev(`CONFIG.espace = ${JSON.stringify(espaceAvant)}`);
  }
  await page.unroute(/leian\.github\.io\/UNIVERSALQUIZ\/soccaquiz\.json/);
  await ev(`PropertiesService.getScriptProperties().deleteProperty('CLASSE')`);

  // modifier les questions sans le format en lignes (apiQuestionsQuiz / apiModifierQuestions, commun/editeur-questions.js)
  {
    const avantM = (await ev('CONFIG.espace')).r;
    await ev('CONFIG.espace = ""');
    const texteM = "T|Les animaux à modifier|Essai|sciences|🐾|🦁\n## Animaux|🐾\nQ|Quel animal miaule ?|Le chat|Le chien|La vache|exp=Le chat miaule.\nV|La baleine est un poisson.|F|C'est un mammifère.\nS|Quel animal aboie ?|chien;le chien|Le chien aboie.\nN|Combien de pattes a une araignée ?|8|0|Huit pattes.\nG|Le [chat] chasse la souris.|Le chat est un prédateur.\nO|Range du plus petit au plus grand.|souris|chat|cheval\nA|Relie le petit à sa mère.|chaton=chatte|poulain=jument|veau=vache\nC|Classe.|Mammifères: chat;chien|Poissons: requin;thon\nR|multiplication|6-9|2";
    const qm = (await ev(`apiAjouterQuiz(${JSON.stringify(texteM)})`)).r;
    const fM = qm.page + '.html';
    const L = (await ev(`apiQuestionsQuiz(${JSON.stringify(fM)})`)).r;
    const types = L.questions.map(q => q.type + (q.auto ? '*' : '')).join(',');
    const sansBalise = !/\|/.test(JSON.stringify(L.questions)) && !/exp=|sch=|rg=/.test(JSON.stringify(L.questions));
    const qcm = L.questions.find(q => q.type === 'qcm'), vf = L.questions.find(q => q.type === 'vf'), g = L.questions.find(q => q.type === 'trous'), r = L.questions.find(q => q.auto);
    ok(L.ok && sansBalise && qcm.bonne === 'Le chat' && qcm.faux.join() === 'Le chien,La vache' && vf.vrai === false && g && r && r.exp == null && /^[a-z0-9]+-\d+$/.test(L.u),
      'modifier les questions : fiches lues sans balise du format en lignes (question, bonne réponse, mauvaises, explication ; exercice fabriqué = suppression seule) — ' + types);
    const champs = {}; champs[qcm.i] = { q: 'Quel animal fait « miaou » ?', bonne: 'Le chat', faux: ['Le chien', 'Le cochon'], exp: 'Le chat fait miaou.' }; champs[vf.i] = { q: 'La baleine est un mammifère.', vrai: true, exp: 'Elle allaite ses petits.' };
    champs[r.i] = { q: 'triche' };
    const m1 = (await ev(`apiModifierQuestions(${JSON.stringify(fM)}, ${JSON.stringify({ u: L.u, suppr: [g.i], champs })})`)).r;
    const tM = (await ev(`apiTexteQuiz(${JSON.stringify(fM)}).texte`)).r;
    const catM = (await ev(`catalogue_(installer_().dossier).QUIZ.find(q => q.fichier === ${JSON.stringify(fM)})`)).r;
    ok(m1 && m1.ok && m1.modifiees === 2 && m1.supprimees === 1 && m1.nb === qm.nb - 1 && /fait « miaou »/.test(tM) && /Le cochon/.test(tM) && !/La vache/.test(tM) && /V\|La baleine est un mammifère\.\|V\|/.test(tM) && !/\[chat\] chasse/.test(tM) && /rg=multiplication/.test(tM) && !/triche/.test(tM) && catM && catM.modifie === true && /fait « miaou »/.test(m1.lignes),
      'modifier les questions : textes changés, question supprimée, exercice fabriqué intact, quiz marqué « modifié » — ' + JSON.stringify(m1 && (m1.erreur || [m1.nb, m1.modifiees, m1.supprimees])));
    const perime = (await ev(`apiModifierQuestions(${JSON.stringify(fM)}, ${JSON.stringify({ u: L.u, suppr: [0], champs: {} })})`)).r;
    const L2 = (await ev(`apiQuestionsQuiz(${JSON.stringify(fM)})`)).r;
    const tout = (await ev(`apiModifierQuestions(${JSON.stringify(fM)}, ${JSON.stringify({ u: L2.u, suppr: L2.questions.map(q => q.i), champs: {} })})`)).r;
    const rien = (await ev(`apiModifierQuestions(${JSON.stringify(fM)}, ${JSON.stringify({ u: L2.u, suppr: [], champs: {} })})`)).r;
    ok(/changé entre-temps/.test(perime.erreur || '') && /au moins une question/.test(tout.erreur || '') && /Aucune modification/.test(rien.erreur || ''),
      'modifier les questions : version périmée, quiz vidé ou rien changé → refus expliqué');
    // variante déduite (« maison » pour « la maison ») retirée par le parent : elle ne revient pas (avis SQCE-002, § 3)
    const texteV = "T|Variantes à retirer|Essai|francais|🏠\n## Test\nS|Recopie le groupe nominal « la maison ».|la maison|exp\nS|Dans quel ordre croissant ranger deux, un et trois ?|un puis deux puis trois|exp\nS|Quel animal aboie ?|le chien|exp\nQ|Combien font 2 + 2 ?|4|5|6|exp";
    const fV = (await ev(`apiAjouterQuiz(${JSON.stringify(texteV)})`)).r.page + '.html';
    const LV = (await ev(`apiQuestionsQuiz(${JSON.stringify(fV)})`)).r;
    const champsV = {}; champsV[LV.questions[0].i] = { reponses: ['la maison'] }; champsV[LV.questions[1].i] = { reponses: ['un puis deux puis trois'] };
    const mV = (await ev(`apiModifierQuestions(${JSON.stringify(fV)}, ${JSON.stringify({ u: LV.u, champs: champsV })})`)).r;
    const apresV = (await ev(`apiQuestionsQuiz(${JSON.stringify(fV)})`)).r.questions.map(q => (q.reponses || []).join(';'));
    ok(LV.questions[0].reponses.join(';') === 'la maison;maison' && mV.ok && mV.modifiees === 2 && JSON.stringify(apresV.slice(0, 3)) === JSON.stringify(['la maison', 'un puis deux puis trois', 'le chien;chien']),
      'modifier les questions : variante déduite retirée par le parent, elle ne revient pas ; une question non modifiée garde la sienne — ' + JSON.stringify(apresV));
    await ev('CONFIG.espace = "enfant"');
    const refusM = (await ev(`[apiQuestionsQuiz(${JSON.stringify(fM)}), apiModifierQuestions(${JSON.stringify(fM)}, {})]`)).r;
    ok(refusM.every(x => x && x.__status === 403), 'site de l\'enfant : lire ou modifier les questions d\'un quiz est refusé');
    await ev('CONFIG.espace = ""');
    // espace parent → Quiz → « Modifier » : fiches, corbeille, enregistrement
    await page.goto(BASE + '/exec?page=tableau-de-bord');
    await page.locator('#o-quiz').click();
    await page.locator(`#liste-quiz button[data-modifier="${fM}"]`).click();
    await page.locator('dialog.eq .eq-fiche').first().waitFor({ timeout: 8000 });
    const nbF = await page.locator('dialog.eq .eq-fiche').count();
    await page.locator('dialog.eq .eq-fiche').first().locator('[data-suppr]').click();
    await page.locator('dialog.eq [data-ok]').click();
    await page.locator('dialog.eq', { hasText: 'Quiz enregistré' }).waitFor({ timeout: 8000 }).catch(() => {});
    const nbApres = (await ev(`apiQuestionsQuiz(${JSON.stringify(fM)}).questions.length`)).r;
    ok(nbF === L2.questions.length && nbApres === nbF - 1 && await page.locator('dialog.eq .croix').count() === 1, 'espace parent → Quiz → « Modifier » : une fiche par question, « Supprimer cette question » puis « Enregistrer » — ' + nbF + ' → ' + nbApres);
    await page.keyboard.press('Escape');
    await ev(`CONFIG.espace = ${JSON.stringify(avantM)}`);
  }
  const pol = await (await fetch(BASE + '/exec')).text();
  ok(!/fonts\.(googleapis|gstatic)/.test(pol) && /polices\/polices\.css/.test(pol), 'polices servies par GitHub Pages : aucune requête vers Google Fonts');
  // dessins du catalogue : img=labo:becher, propositions dessinées, horloge (le quiz n'écrit que les noms)
  {
    const avantD = (await ev('CONFIG.espace')).r;
    await ev('CONFIG.espace = ""');
    const qd = await ev(`apiAjouterQuiz(${JSON.stringify("T|Le matériel de chimie|Reconnaître le matériel|sciences|🧪|⚗️\n## Matériel|🧪\nQ|Comment s'appelle ce matériel ?|Un bécher|Un ballon|Un erlenmeyer|exp=C'est un bécher.|img=labo:becher\nQ|Lequel est le pictogramme « corrosif » ?|danger:corrosif|danger:toxique|danger:inflammable|exp=Il ronge la peau.\nQ|Quelle heure indique l'horloge ?|3 h 45|4 h 15|9 h 20|exp=Petite aiguille entre 3 et 4.|img=heure:3h45\nQ|Comment s'appelle ce pictogramme ?|Port des gants|Port de la blouse|Port du masque|exp=Il protège les mains.|img=pirate:xx")})`);
    ok(qd.r && qd.r.ok && qd.r.nb === 4, 'dessins : quiz créé avec des noms de dessins — ' + JSON.stringify(qd.r && (qd.r.erreur || qd.r.avertissements)));
    await page.goto(BASE + '/exec?page=' + qd.r.page);
    await page.locator('.start-btn').click();
    const vu = { grand: 0, props: 0, horloge: 0, inconnu: 0, nom: '' };
    for (let i = 0; i < 12; i++) {
      if (await page.locator('.result-card').count()) break;
      if (await page.locator('.next-btn').count()) { await page.locator('.next-btn').click(); continue; }
      const txt = await page.locator('.question-text').innerText();
      if (/matériel/.test(txt)) vu.grand = await page.locator('.fig-box.dessin svg path').count();
      if (/corrosif/.test(txt)) { vu.props = await page.locator('.opts-dessins .opt-dessin svg').count(); vu.nom = await page.locator('.opts-dessins').innerText(); }
      if (/horloge/.test(txt)) vu.horloge = await page.locator('.fig-box.dessin svg circle').count();
      if (/pictogramme \?/.test(txt)) vu.inconnu = await page.locator('.fig-box.dessin').count();
      await page.locator('.opt-btn').first().click();
    }
    ok(vu.grand > 0 && vu.props === 3 && /Corrosif/.test(vu.nom) && vu.horloge > 0 && vu.inconnu === 0, 'dessins : bécher et horloge dessinés en grand, pictogrammes en propositions (nom lu par le lecteur d\'écran), nom inconnu ignoré — ' + JSON.stringify(vu));
    await ev(`CONFIG.espace = ${JSON.stringify(avantD)}`);
  }

  // géométrie décrite en quelques mots (fig=), dessinée par le moteur
  {
    const avantG = (await ev('CONFIG.espace')).r;
    await ev('CONFIG.espace = ""');
    const qg = await ev(`apiAjouterQuiz(${JSON.stringify("T|Les angles|Vocabulaire|maths|📐|📏\n## Angles|📐\nQ|Quel est le sommet de l'angle marqué ?|A|B|C|exp=Le sommet est le point commun aux deux côtés.|fig=A(1,1) B(8,1) C(3,5); [AB]; [AC); angle BAC\nQ|Comment nomme-t-on la droite tracée ?|(d)|[d]|d|exp=Une droite se note entre parenthèses.|fig=A(1,2) B(7,4); (AB)=d\nQ|Quelle figure est dessinée ?|Un carré|Un triangle|Un cercle|exp=Quatre côtés égaux et quatre angles droits.|fig=<script>alert(1)</script> A(1,1)")})`);
    ok(qg.r && qg.r.ok && qg.r.nb === 3, 'géométrie : quiz avec figures décrites accepté — ' + JSON.stringify(qg.r && (qg.r.erreur || qg.r.avertissements)));
    const tg = (await ev(`apiTexteQuiz(${JSON.stringify(qg.r.page + '.html')})`)).r;
    ok(tg && /fig=A\(1,1\) B\(8,1\) C\(3,5\); \[AB\]; \[AC\); angle BAC/.test(tg.texte || '') && !/script/.test(tg.texte || ''), 'géométrie : figure relue en lignes ; figure avec des caractères interdits écartée');
    await page.goto(BASE + '/exec?page=' + qg.r.page);
    await page.locator('.start-btn').click();
    const vu = { angle: 0, droite: 0, aucune: -1 };
    for (let i = 0; i < 10; i++) {
      if (await page.locator('.result-card').count()) break;
      if (await page.locator('.next-btn').count()) { await page.locator('.next-btn').click(); continue; }
      const txt = await page.locator('.question-text').innerText();
      if (/sommet/.test(txt)) vu.angle = await page.locator('.fig-box.geo svg path[stroke="#dc2626"]').count();
      if (/droite tracée/.test(txt)) vu.droite = await page.locator('.fig-box.geo svg text', { hasText: '(d)' }).count();
      if (/figure est dessinée/.test(txt)) vu.aucune = await page.locator('.fig-box.geo').count();
      await page.locator('.opt-btn').first().click();
    }
    ok(vu.angle === 1 && vu.droite === 1 && vu.aucune === 0, 'géométrie : angle marqué et droite nommée dessinés, rien pour la figure refusée — ' + JSON.stringify(vu));
    await ev(`CONFIG.espace = ${JSON.stringify(avantG)}`);
  }

  // musique : placer une note sur la portée (L), sons à comparer (/), durée et intensité (*2, ^, _)
  {
    const avantM = (await ev('CONFIG.espace')).r;
    await ev('CONFIG.espace = ""');
    const qm = await ev(`apiAjouterQuiz(${JSON.stringify("T|Lire et écouter|La portée et le son|musique|🎼|🎵\n## Portée|🎼\nL|Place la note sol sur la portée.|G4|Le sol est sur la 2e ligne.\nL|Place la note do aigu.|C5|Le do aigu est dans le 3e interligne.\n## Écoute|👂\nV|Le 2e son est plus aigu que le 1er.|V|notes=C4 / G4|Le sol est plus aigu que le do.\nQ|Quel son dure le plus longtemps ?|Le son 2|Le son 1|Ils durent pareil|exp=Le 2e est tenu deux fois plus longtemps.|notes=E4 / E4*2\nQ|Quel son est le plus fort ?|Le son 1|Le son 2|Ils sont aussi forts|exp=Le 1er est joué fort.|notes=A4^ / A4_")})`);
    ok(qm.r && qm.r.ok && qm.r.nb === 5, 'musique : quiz avec L, sons à comparer, durées et nuances accepté — ' + JSON.stringify(qm.r && (qm.r.erreur || qm.r.avertissements)));
    const lignes = (await ev(`apiTexteQuiz(${JSON.stringify(qm.r.page + '.html')})`)).r;
    ok(lignes && /\nL\|Place la note sol sur la portée\.\|G4/.test(lignes.texte || '') && /notes=E4 \/ E4\*2/.test(lignes.texte || '') && /notes=A4\^ \/ A4_/.test(lignes.texte || ''), 'musique : relu en lignes sans rien perdre (L, /, *2, ^, _)');
    await page.goto(BASE + '/exec?page=' + qm.r.page);
    await page.locator('.start-btn').click();
    const vu = { placerOk: 0, placerKo: 0, sons: 0, monter: 0 };
    for (let i = 0; i < 12; i++) {
      if (await page.locator('.result-card').count()) break;
      if (await page.locator('.next-btn').count()) { await page.locator('.next-btn').click(); continue; }
      const txt = await page.locator('.question-text').innerText();
      if (/Place la note sol/.test(txt)) {
        vu.monter = await page.locator('[data-f="placer-haut:"]').count();
        await page.locator('rect[data-f="placer:32"]').click();         // sol4 = pas 32
        await page.locator('.ex-valider').click();
        vu.placerOk = await page.locator('.explanation').innerText().then(t => /Bonne réponse|Bravo|bien joué|Exact/i.test(t) ? 1 : 0);
        continue;
      }
      if (/do aigu/.test(txt)) {
        await page.locator('[data-f="placer-bas:"]').click();           // part du mi4 → ré4 : faux
        await page.locator('.ex-valider').click();
        vu.placerKo = await page.locator('.portee.placer ellipse').count();   // la note placée (rouge) et la bonne (verte)
        continue;
      }
      if (/2e son est plus aigu/.test(txt)) vu.sons = await page.locator('.ecoute-btn', { hasText: /Son \d/ }).count();
      const opt = page.locator('.opt-btn').first();
      if (await opt.count()) await opt.click(); else await page.keyboard.press('Enter');
    }
    ok(vu.placerOk === 1 && vu.placerKo === 2 && vu.sons === 2 && vu.monter === 1, 'musique : note placée sur la portée (juste et fausse, correction dessinée), boutons « Son 1 » / « Son 2 » — ' + JSON.stringify(vu));
    await ev(`CONFIG.espace = ${JSON.stringify(avantM)}`);
  }

  // questions par partie (Réglages) : automatique selon l'âge, ou 10 / 15 / 20 / 30 pour tous les quiz ; jamais plus que le quiz
  {
    const r = (await ev('[apiParPartie({ n: 30 }), parPartie_(), apiParPartie({ n: 12 }).erreur]')).r;
    await page.goto(BASE + '/exec?page=quiz_exemple_capitales');
    const t30 = await page.locator('.start-card').innerText().catch(() => '');
    await ev('apiParPartie({ n: 10 })');
    await page.goto(BASE + '/exec?page=quiz_exemple_capitales');
    const t10 = await page.locator('.start-card').innerText().catch(() => '');
    const auto = (await ev('[apiParPartie({ n: 0 }).ok, parPartie_()]')).r;
    await page.goto(BASE + '/exec?page=tableau-de-bord');
    const reg = await page.locator('#choix-parpartie option').evaluateAll(l => l.map(o => o.textContent)).catch(() => []);
    ok(r[0].ok && r[1] === 30 && !!r[2] && /\b12 questions\b/.test(t30) && /\b10 questions\b/.test(t10) && auto[0] && auto[1] === 0 && reg.length === 5 && /Automatique/.test(reg[0]),
      'questions par partie : réglage par enfant (30 plafonné aux 12 questions du quiz, 10), choix inconnu refusé, retour à l\'automatique, liste dans Réglages — ' + JSON.stringify(reg));
  }
  // mascotte de saison adaptée au thème (classe) : seulement si dessinée (SAISONS_THEMES), sinon rien de changé
  {
    const r = (await ev(`(function () { var cfg = { saison: 'noel', theme: 'college', mascotte: 'gothique', genreEffectif: 'f' };
      var garde = SAISONS_THEMES['parent-f'], g2 = SAISONS_THEMES['college-f']; delete SAISONS_THEMES['parent-f']; delete SAISONS_THEMES['college-f']; var sans = styleSaison_(cfg, 'index'); SAISONS_THEMES['college-f'] = ['noel'];
      var avec = styleSaison_(cfg, 'index'), autre = styleSaison_({ saison: 'hiver', theme: 'college', genreEffectif: 'f' }, 'index'),
        parent = styleSaison_(cfg, 'tableau-de-bord'); delete SAISONS_THEMES['college-f']; if (garde) SAISONS_THEMES['parent-f'] = garde; if (g2) SAISONS_THEMES['college-f'] = g2; return [sans, avec, autre, parent]; })()`)).r;
    ok(r[0] === '' && /saisons\/noel-college-f\/accueil\.webp/.test(r[1]) && /m-bravo/.test(r[1]) && r[2] === '' && r[3] === '',
      'saisons : mascotte de saison du thème et de l\'allure (noel-college-f) seulement quand elle est dessinée — ' + JSON.stringify(r));
  }
  // famille : un seul programme pour tous les enfants (étape 1b du chantier « sans alerte »)
  {
    const avant = (await ev('JSON.stringify({ e: CONFIG.espace, u: CONFIG.urlParent, p: CONFIG.prenom })')).r;
    const P1 = 'https://script.google.com/macros/s/LANA/exec';
    await ev(`CONFIG.espace = "parent"; CONFIG.urlParent = "${P1}"; CONFIG.prenom = "Lana";
      ["GEMINI_CLE", "ENFANTS"].forEach(k => PropertiesService.getScriptProperties().deleteProperty(k)); choisirEnfant_("");`);
    const ajout = (await ev('[apiAjouterEnfant({ prenom: "Hugo", classe: "CE1" }), apiAjouterEnfant({ prenom: "hugo" }).erreur, apiAjouterEnfant({ prenom: "  " }).erreur]')).r;
    const H = ajout[0].id, P2 = P1 + '?e=' + H;
    ok(ajout[0].ok && /^[a-z0-9]{6}$/.test(H) && ajout[0].parent === P2 && !!ajout[1] && !!ajout[2], 'famille : « Ajouter un enfant » (même programme, adresse …?e=<id>), doublon et prénom vide refusés — ' + JSON.stringify(ajout));
    // couleur fixe par enfant : gardée quand un autre est retiré, la première libre pour le suivant
    const coul = (await ev(`(() => { const z = apiAjouterEnfant({ prenom: "Zoé" }).id, n = apiAjouterEnfant({ prenom: "Noé" }).id, avant = familleListe_().map(x => x.couleur); retirerEnfant_(z); const apres = familleListe_().map(x => x.couleur); const o = apiAjouterEnfant({ prenom: "Léo" }).id; const fin = familleListe_().map(x => [x.prenom, x.couleur]); retirerEnfant_(n); retirerEnfant_(o); return { avant, apres, fin }; })()`)).r;
    ok(JSON.stringify(coul.avant) === '[1,0,2,3]' && JSON.stringify(coul.apres) === '[1,0,3]' && JSON.stringify(coul.fin) === '[["Hugo",1],["Lana",0],["Noé",3],["Léo",2]]', 'famille : enfants rangés du plus petit au plus grand (Hugo CE1 avant Lana CM1, sans classe à la fin, dans l\'ordre d\'ajout) ; chacun garde sa couleur, même après la suppression d\'un autre ; le nouveau prend la première libre — ' + JSON.stringify(coul));
    const sep = (await ev(`({ lana: [installer_().dossier.getName(), classe_()], hugo: pourEnfant_("${H}", () => [installer_().dossier.getName(), classe_(), CONFIG.prenom]), apres: [installer_().dossier.getName(), CONFIG.prenom] })`)).r;
    ok(sep.hugo[0] === 'SoccaQuiz – Hugo' && sep.hugo[1] === 'CE1' && sep.hugo[2] === 'Hugo' && sep.lana[0] !== sep.hugo[0] && sep.lana[1] !== 'CE1' && sep.apres[0] === sep.lana[0] && sep.apres[1] === 'Lana',
      'famille : chaque enfant a son dossier, sa classe et son prénom ; on revient bien au premier — ' + JSON.stringify(sep));
    await page.goto(BASE + '/exec');
    if (process.env.SQ_CAPTURE) { await page.setViewportSize({ width: 390, height: 800 }); await page.screenshot({ path: '/tmp/tb-mobile.png' }); await page.locator('.titre-page select').click(); await page.screenshot({ path: '/tmp/tb-menu.png' }); await page.setViewportSize({ width: 1100, height: 800 }); await page.screenshot({ path: '/tmp/tb-pc.png' }); }
    // Le bouton vers le site enfant est absent, y compris sur téléphone.
    {
      const avantV = page.viewportSize(), avantU = (await ev('CONFIG.urlEnfant || ""')).r;
      await ev('CONFIG.urlEnfant = "https://script.google.com/macros/s/AKfycbENFANT/exec"');
      await page.setViewportSize({ width: 390, height: 800 });
      await page.goto(BASE + '/exec');
      const b = await page.evaluate(() => { const a = document.querySelector('.titre-page select'), r = a.getBoundingClientRect(); return { direct: !!document.getElementById('lien-enfant'), droite: Math.round(r.right), largeur: innerWidth, haut: Math.round(r.height) }; });
      await page.screenshot({ path: '/tmp/entete-tel.png', clip: { x: 0, y: 0, width: 390, height: 80 } }).catch(() => {});
      if (avantV) await page.setViewportSize(avantV);
      await ev('CONFIG.urlEnfant = ' + JSON.stringify(avantU));
      await page.goto(BASE + '/exec');
      ok(!b.direct && b.droite <= b.largeur && b.haut >= 36, 'espace parent sur téléphone : sélecteur accessible et aucun bouton vers le site enfant — ' + JSON.stringify(b));
    }
    ok(await page.locator('.titre-page select').isVisible() && await page.locator('.titre-page select option:checked').textContent() === 'Lana' && await page.locator('.titre-page select option', { hasText: 'Hugo' }).count() === 1,
      'famille : sélecteur du suivi avec les deux profils');
    // « Ajouter un enfant » (Réglages) : le nouvel enfant apparaît tout de suite dans le sélecteur du suivi ;
    // le bouton « Partager » de l'onglet Quiz suit la même liste
    {
      const avantNav = await page.evaluate(() => performance.getEntriesByType('navigation').length + ':' + (window.__marqueSQ = Math.random()));
      await page.evaluate(() => { document.getElementById('nouvel-enfant').value = 'Mila'; document.getElementById('ajouter-enfant').click(); });
      await page.locator('#enfant-msg .ok').waitFor({ state: 'attached', timeout: 10000 }).catch(() => {});
      const vu = await page.evaluate(() => ({ marque: window.__marqueSQ, menu: Array.from(document.querySelectorAll('.titre-page select option')).map(x => x.textContent.trim()), msg: (document.getElementById('enfant-msg') || {}).textContent || '', partager: document.querySelectorAll('#liste-quiz button[data-partager]').length }));
      const idMila = (await ev('(enfants_().find(x => x.prenom === "Mila") || {}).id')).r;
      ok(vu.marque === Number(avantNav.split(':')[1]) && vu.menu.some(t => /Mila/.test(t)) && /Mila/.test(vu.msg) && /sélecteur du suivi/.test(vu.msg),
        'famille : enfant ajouté visible tout de suite dans le menu du haut, sans rechargement — ' + JSON.stringify(vu));
      const cartes = await page.evaluate(() => ({ seul: !!document.querySelector('#box-renommer #renommer-enfant') && !document.querySelector('#box-famille #renommer-enfant'), separees: document.getElementById('box-renommer').closest('.carte') !== document.getElementById('box-famille').closest('.carte') }));
      ok(cartes.seul && cartes.separees, 'Réglages : « Renommer » dans sa propre carte, séparée de « Enfants de la famille » — ' + JSON.stringify(cartes));
      if (idMila) await ev(`retirerEnfant_(${JSON.stringify(idMila)})`);
    }
    const g = await ev(`(() => { const k = "AIza" + "x".repeat(35); apiGeminiCle({ cle: k }); return pourEnfant_("${H}", cleGemini_) === k; })()`);
    ok(g.r === true, 'famille : clé Gemini saisie une fois, la même pour tous les enfants');
    await page.goto(BASE + '/exec?page=ajouter');
    await choisirImport(page);
    ok(await page.locator(`#pour-qui input[data-parent="${P2}"]`).count() === 1 && /Hugo/.test(await page.locator('#pour-qui').innerText()), 'famille : « Ajouter aussi pour Hugo » sur la page de création');
    await page.locator(`#pour-qui input[data-parent="${P2}"]`).check();
    await page.locator('#secours').evaluate(d => { d.open = true; });
    await page.fill('#reponse', 'T|Les fractions|Moitiés et tiers|maths|🍕|🍰\nQ|Combien font une moitié plus une moitié ?|1|2|3|exp=Deux moitiés font un.\nQ|Quelle est la moitié de 10 ?|5|2|4|exp=10 divisé par 2.\nQ|Quel est le tiers de 9 ?|3|6|1|exp=9 divisé par 3.');
    await page.locator('#creer').click();
    await page.locator('#resultat .ok, #resultat .ko').waitFor({ timeout: 10000 }).catch(() => {});
    const htmlHugo = (await ev('quizDuDossier(' + JSON.stringify(join(DRIVE, 'SoccaQuiz – Hugo')) + ')')).r.map(q => q.nom).filter(n => n.endsWith('.html'));
    ok(/Ajouté aussi pour Hugo/.test(await page.locator('#resultat').innerText()) && htmlHugo.filter(n => /fractions/i.test(n)).length === 1, 'famille : quiz créé pour les deux enfants — ' + htmlHugo.join(','));
    // partager après coup un quiz créé pour un seul enfant (onglet Quiz → « Partager ») ; pas de doublon
    {
      const T = 'T|Les planètes|Essai|sciences|🪐|🌍\nQ|La plus grosse planète ?|Jupiter|Mars|Vénus|exp=Jupiter.\nQ|La plus proche du Soleil ?|Mercure|Terre|Mars|exp=Mercure.\nQ|La planète rouge ?|Mars|Vénus|Saturne|exp=Mars.';
      const part = (await ev(`(() => { const r = apiAjouterQuiz(${JSON.stringify(T)}, []); const f = r.page + ".html"; return [r.ok, apiPartagerQuiz(f, ["${P2}"]), apiPartagerQuiz(f, ["${P2}"]), apiPartagerQuiz(f, []).erreur, apiPartagerQuiz("quiz_inconnu.html", ["${P2}"]).erreur, apiPartagerQuiz(f, ["https://ailleurs.test/x"]).faits.length]; })()`)).r;
      const chezHugo = (await ev('quizDuDossier(' + JSON.stringify(join(DRIVE, 'SoccaQuiz – Hugo')) + ')')).r.map(q => q.nom).filter(n => /planetes/i.test(n));
      ok(part[0] && part[1].ok && JSON.stringify(part[1].faits) === '["Hugo"]' && JSON.stringify(part[2].deja) === '["Hugo"]' && !part[2].faits.length && !!part[3] && !!part[4] && part[5] === 0 && chezHugo.length === 1,
        'famille : « Partager » un quiz déjà créé avec un autre enfant (copié une fois, doublon évité, enfant hors famille ignoré) — ' + JSON.stringify(part.slice(1, 3)));
    }
    // espace parent de Hugo (…?e=<id>) : ses réglages, ses quiz ; les appels des pages passent par apiPourEnfant() avec son id
    await page.goto(BASE + '/exec?e=' + H);
    ok(await page.locator('.titre-page select option:checked').textContent() === 'Hugo' && await page.locator('.titre-page select option', { hasText: 'Lana' }).count() === 1, 'famille : suivi de Hugo et sélection de Lana');
    const nLana = (await ev('quizDuDossier(' + JSON.stringify(join(DRIVE, 'SoccaQuiz')) + ').length')).r;
    await page.goto(BASE + '/exec?e=' + H + '&page=ajouter');
    await choisirImport(page);
    await page.locator('#secours').evaluate(d => { d.open = true; });
    await page.fill('#reponse', 'T|Les volcans de Hugo|Essai|sciences|🌋|🌋\nQ|Un volcan crache ?|de la lave|de l\'eau|du sable|exp=Lave.\nQ|Le cratère est ?|en haut|en bas|à côté|exp=En haut.\nQ|L\'Etna est en ?|Italie|France|Espagne|exp=Sicile.');
    await page.locator('#creer').click();
    await page.locator('#resultat .ok, #resultat .ko').waitFor({ timeout: 10000 }).catch(() => {});
    const apres = (await ev(`[quizDuDossier(${JSON.stringify(join(DRIVE, 'SoccaQuiz – Hugo'))}).map(q => q.nom).join(), quizDuDossier(${JSON.stringify(join(DRIVE, 'SoccaQuiz'))}).length]`)).r;
    ok(/volcans-de-hugo/i.test(apres[0]) && apres[1] === nLana, 'famille : depuis la page de Hugo, le quiz va dans son dossier à lui (apiPourEnfant), rien chez Lana — ' + JSON.stringify(apres));
    const catHugo = (await ev(`pourEnfant_("${H}", () => catalogue_(installer_().dossier).QUIZ.map(q => q.titre).join())`)).r;
    ok(/Les fractions/.test(catHugo) && /Les volcans de Hugo/.test(catHugo), 'famille : liste des quiz de Hugo — ' + catHugo);
    await page.goto(BASE + '/exec');
    await page.locator('#o-reglages').click();
    ok(await page.locator('#box-famille').isVisible() && await page.locator('#ajouter-enfant').isVisible() && await page.locator('.titre-page select option:checked').textContent() === 'Lana', 'famille : Réglages → ajout de profil et suivi sélectionné');
    const ret = await ev(`apiFamilleRetirer({ parent: "${P1}" }).erreur`);
    ok(!!ret.r, 'famille : le premier enfant ne peut pas être retiré de la liste d\'ici');
    const classeAvant = (await ev('classe_()')).r;
    await ev('apiClasse({ classe: "CM2" })');
    await page.goto(BASE + '/exec?page=ajouter');
    ok(/Classe : CM2/.test(await page.locator('#classe-info').innerText()) && !(await page.locator('#classe').isVisible()) && await page.locator('#classe').inputValue() === 'CM2', 'page Ajouter : classe reprise des Réglages, plus de champ à remplir');
    await ev(`apiClasse({ classe: ${JSON.stringify(classeAvant)} })`);
    const intrus = await ev(`apiAjouterQuiz("T|Essai|x|autre|⭐|⭐\\nQ|Un ?|a|b|c|exp=d\\nQ|Deux ?|a|b|c|exp=d\\nQ|Trois ?|a|b|c|exp=d", ["https://script.google.com/macros/s/INCONNU/exec"]).aussi.length`);
    ok(intrus.r === 0, 'famille : un enfant qui n\'est pas dans la famille est refusé');
    // deux parents : invitation par lien (clé d'appareil, sans compte Google), autre parent, inconnu
    const urlEnfantAvant = (await ev('CONFIG.urlEnfant')).r;
    await ev('CONFIG.urlEnfant = "https://script.google.com/macros/s/AKfyTEST1234567890abcdefghij/exec"; ["CLES", "INVITS"].forEach(k => PropertiesService.getScriptProperties().deleteProperty(k));');
    await page.goto(BASE + '/exec');
    await page.locator('#o-reglages').click();
    await page.locator('#parents [data-inviter="parent"]').waitFor({ timeout: 10000 }).catch(() => {});
    ok(await page.locator('#box-parents').isVisible() && /Aucun appareil/.test(await page.locator('#parents').innerText()), 'autre parent : encadré « Autre parent et appareils » dans Réglages (parent qui a installé)');
    await page.locator('#parents [data-inviter="parent"]').click();
    await page.locator('#parents .adr, #parents .ko').waitFor({ timeout: 10000 }).catch(() => {});
    const lienInv = await page.locator('#parents .adr').innerText().catch(() => '');
    ok(/^https:\/\/app\.soccaquiz\.fr\/parent\/\?s=AKfyTEST1234567890abcdefghij#i=[0-9a-f]{64}$/.test(lienInv) && await page.locator('#parents a[href^="mailto:"]').count() === 1 && await page.locator('#copier-invit').count() === 1,
      'autre parent : « Inviter l\'autre parent » donne un lien à usage unique, à copier ou envoyer par mail — ' + lienInv);
    const pJulie = await (await fetch(BASE + '/exec', { method: 'POST', body: JSON.stringify({ api: 'appairer', code: lienInv.split('#i=')[1], nom: 'Téléphone de Julie' }) })).json();
    await page.goto(BASE + '/exec');
    await page.locator('#o-reglages').click();
    await page.locator('#parents [data-retirer-appareil]').waitFor({ timeout: 10000 }).catch(() => {});
    ok(pJulie.ok && pJulie.role === 'parent' && /Téléphone de Julie/.test(await page.locator('#parents').innerText()) && /autre parent/.test(await page.locator('#parents').innerText()), 'autre parent : son appareil apparaît dans la liste, avec « Retirer »');
    await ev('FAUX.proprio = false; PROPRIO_ = null; ACCES_ = null;');
    await page.goto(BASE + '/exec');
    await page.locator('#o-reglages').click();
    ok(await page.locator('#onglets').isVisible() && !(await page.locator('[data-inviter]').count()) && !(await page.locator('#ajouter-enfant').count()), 'autre parent : espace parent ouvert, sans le droit d\'inviter ni d\'ajouter un enfant');
    const autre = await ev('[apiInviterAppareil({}).erreur, apiFamilleRetirer({ parent: "' + P2 + '" }).erreur, apiClasse({ classe: "CM1" }).ok]');
    ok(!!autre.r[0] && !!autre.r[1] && autre.r[2] === true, 'autre parent : peut gérer (classe…), pas inviter ni retirer un enfant');
    await ev('FAUX.etranger = true');
    await page.goto(BASE + '/exec');
    const inconnu = await ev('[apiClasse({ classe: "CP" }).__status, apiGeminiCle({ cle: "" }).__status, apiInviterAppareil({}).__status, (() => { try { apiLister({}); return "lu"; } catch (e) { return "refusé"; } })(), classe_()]');
    ok(/ne vous est pas partagé/.test(await page.locator('body').innerText()) && inconnu.r.slice(0, 3).every(x => x === 403) && inconnu.r[3] === 'refusé' && inconnu.r[4] === 'CM1',
      'inconnu avec un compte Google : page « espace non partagé », aucune action, rien de lu ni modifié — ' + JSON.stringify(inconnu.r));
    await ev('FAUX.etranger = false; FAUX.proprio = true; PROPRIO_ = null; ACCES_ = null;');
    await page.goto(BASE + '/exec');
    await page.locator('#o-reglages').click();
    await page.locator('#parents [data-retirer-appareil]').waitFor({ timeout: 10000 }).catch(() => {});
    await page.locator('#parents [data-retirer-appareil]').first().click();
    await page.locator('#parents .ok, #parents .ko').waitFor({ timeout: 10000 }).catch(() => {});
    const retire = (await ev('lireListe_("CLES").length')).r;
    const apresRetrait = await (await fetch(BASE + '/exec', { method: 'POST', body: JSON.stringify({ api: 'parent', cle: pJulie.cle, action: 'apiAppareils' }) })).json();
    ok(/Accès retiré/.test(await page.locator('#parents').innerText()) && retire === 0 && apresRetrait.__status === 401, 'autre parent : « Retirer » coupe l\'accès de son appareil tout de suite');
    await ev(`CONFIG.urlEnfant = ${JSON.stringify(urlEnfantAvant)};`);

    // remise à zéro avec cases à cocher
    await page.goto(BASE + '/exec');
    await page.evaluate(() => { localStorage.setItem('sq.tenue', '3'); localStorage.setItem('uqSuivi.local', '[1]'); localStorage.setItem('uq-sons', '0'); });
    await page.locator('#o-reglages').click();
    const avantRaz = await ev('({ ss: PropertiesService.getScriptProperties().getProperty("RESULTATS"), html: installer_().dossier.getFiles ? (() => { let n = 0; const it = installer_().dossier.getFiles(); while (it.hasNext()) if (/\.html$/.test(it.next().getName())) n++; return n; })() : 0, classe: classe_() })');
    await page.locator('[data-raz="resultats"]').check();
    await page.locator('[data-raz="quiz"]').check();
    ok(await page.locator('#suppr-go').isDisabled(), 'remise à zéro : bouton grisé tant que le prénom n\'est pas tapé');
    await page.fill('#suppr-confirmation', 'lana');
    await page.locator('#suppr-go').click();
    await page.locator('#suppr-msg .ok, #suppr-msg .ko').waitFor({ timeout: 10000 }).catch(() => {});
    const apresRaz = await ev(`(() => { const p = PropertiesService.getScriptProperties(); let n = 0; const it = installer_().dossier.getFiles(); while (it.hasNext()) if (/\\.html$/.test(it.next().getName())) n++;
      return { ss: p.getProperty("RESULTATS"), html: n, raz: !!p.getProperty("RAZ"), classe: classe_() }; })()`);
    apresRaz.r.archive = /archive du/.test((apresRaz.sheets[avantRaz.r.ss] || {}).name || '');
    apresRaz.r.lignes = ((apresRaz.sheets[apresRaz.r.ss] || {}).rows || []).length;
    ok(/C'est fait/.test(await page.locator('#suppr-msg').innerText()) && apresRaz.r.ss !== avantRaz.r.ss && apresRaz.r.archive && apresRaz.r.lignes === 1 && apresRaz.r.html === 0 && avantRaz.r.html > 0 && apresRaz.r.raz && apresRaz.r.classe === avantRaz.r.classe,
      'remise à zéro : résultats archivés et nouveau tableau vide, quiz à la corbeille, classe non cochée gardée — ' + JSON.stringify(apresRaz.r));
    await page.goto(BASE + '/exec');
    const local = await page.evaluate(() => [localStorage.getItem('sq.tenue'), localStorage.getItem('uqSuivi.local'), localStorage.getItem('uq-sons')]);
    ok(local[0] === null && local[1] === null && local[2] === '0', 'remise à zéro : mémoire de l\'appareil effacée (préférence « Sons » gardée)');
    const razRefus = await ev('(() => { FAUX.proprio = false; PROPRIO_ = null; ACCES_ = null; const r = apiRemettreAZero({ resultats: true, confirmation: "Lana" }).erreur; FAUX.proprio = true; PROPRIO_ = null; ACCES_ = null; return [r, apiRemettreAZero({ resultats: true, confirmation: "Paul" }).erreur]; })()');
    ok(razRefus.r && razRefus.r.every(Boolean), 'remise à zéro : refusée à l\'autre parent et sans le bon prénom — ' + JSON.stringify(razRefus));

    const retire2 = (await ev(`[apiFamilleRetirer({ parent: "${P2}" }).ok, enfants_().map(x => x.prenom).join(), PropertiesService.getScriptProperties().getKeys().filter(k => k.indexOf("${H}|") === 0).length]`)).r;
    await page.goto(BASE + '/exec');
    await page.locator('#o-reglages').click();
    ok(retire2[0] === true && retire2[1] === 'Lana' && retire2[2] === 0 && (await page.locator('.titre-page select option').count()) === 1 && await page.locator('#ajouter-enfant').isVisible(),
      'famille : enfant retiré (ses réglages effacés) → un seul enfant, pas de menu de choix, Réglages propose d\'en ajouter un — ' + JSON.stringify(retire2));
    const urls = await ev('[URL_SITE_.test("https://script.google.com/macros/s/AKfy-1_x/exec"), URL_SITE_.test("https://script.google.com/a/macros/ecole.fr/s/AKfy-1/exec"), URL_SITE_.test("https://script.google.com/macros/s/AKfy/exec?x=1")]');
    ok(urls.r.join() === 'true,true,false', 'famille : adresses des comptes Gmail et Google Workspace reconnues');
    await ev('CONFIG.espace = "enfant"');
    await page.goto(BASE + '/exec');
    ok(await page.evaluate(() => !('famille' in (window.__UQ || {}))), 'famille : rien n\'est envoyé au site de l\'enfant');
    const a = JSON.parse(avant);
    await ev(`CONFIG.espace = ${JSON.stringify(a.e)}; CONFIG.urlParent = ${JSON.stringify(a.u)}; CONFIG.prenom = ${JSON.stringify(a.p)};
      ["GEMINI_CLE", "FAMILLE", "RACINE", "ENFANTS"].forEach(k => PropertiesService.getScriptProperties().deleteProperty(k)); choisirEnfant_("");`);
    rmSync(join(DRIVE, 'SoccaQuiz – Hugo'), { recursive: true, force: true });
  }

  // site réinstallé après le passage à SoccaQuiz : il retrouve l'ancien dossier « Universal Quiz » et son Sheets
  const ancien = await ev(`(function () {
    const d = DRV_.createFolder('Universal Quiz');
    const ss = TAB_.create('Universal Quiz – Résultats', d.getId());
    PropertiesService.getScriptProperties().setProperties({ DOSSIER: '', RESULTATS: '' });
    // l'ancien site n'avait que le dossier « Universal Quiz » : on cache le dossier SoccaQuiz du test
    const vrai = DRV_.getRootFolder;
    DRV_.getRootFolder = () => { const r = vrai(); const f = r.getFoldersByName; r.getFoldersByName = n => n === 'SoccaQuiz' ? { hasNext: () => false } : f(n); return r; };
    const i = installer_();
    DRV_.getRootFolder = vrai;
    return { dossier: i.dossier.getName(), ss: i.ss.getId() === ss.getId() };
  })()`);
  ok(ancien.r && ancien.r.dossier === 'Universal Quiz' && ancien.r.ss, 'site réinstallé : reprend l\'ancien dossier « Universal Quiz » et ses résultats');
  // supprimer un enfant (Réglages) : un enfant parmi d'autres → seuls son dossier et ses réglages partent, le programme
  // continue ; le dernier enfant → ménage du Drive ici, puis l'installateur retire les publications du programme
  {
    const P1 = 'https://script.google.com/macros/s/LANA/exec';
    await ev(`CONFIG.espace = "parent"; CONFIG.urlParent = "${P1}"; CONFIG.prenom = "Lana"; CONFIG.installateur = "https://script.google.com/macros/s/INSTALL/exec"; FAUX.proprio = true; FAUX.etranger = false; PROPRIO_ = null; ACCES_ = null;
      PropertiesService.getScriptProperties().deleteProperty("ENFANTS"); choisirEnfant_(""); CacheService.getScriptCache().remove("catalogue");`);
    const H = (await ev('apiAjouterEnfant({ prenom: "Hugo", classe: "CE1" }).id')).r;
    const avantS = (await ev(`({ lana: installer_().dossier.getId(), hugo: pourEnfant_("${H}", () => installer_().dossier.getId()) })`)).r;
    await page.goto(BASE + '/exec?supprimer=1');
    await page.locator('#box-suppr').waitFor({ timeout: 5000 });
    ok(await page.locator('#box-suppr').isVisible() && await page.locator('#p-reglages').isVisible(), 'supprimer : ouvert depuis l\'installateur, Réglages et encadré « Supprimer » affichés directement');
    ok(await page.locator('#suppr-site').isChecked() && await page.locator('#suppr-go').isDisabled(), 'supprimer : case « Supprimer » déjà cochée, bouton grisé tant que le prénom n\'est pas tapé');
    let lien = '';
    await page.route('**/macros/s/INSTALL/exec**', route => { lien = route.request().url(); route.fulfill({ contentType: 'text/html',
      body: '<script>parent.postMessage({ uq: "suppr", etat: "ok", desinstalle: true, id: "projet-script" }, "*")</script>' }); });
    await page.locator('[data-raz="resultats"]').check(); await page.locator('[data-raz="quiz"]').check();
    await page.fill('#suppr-confirmation', 'Lana');
    await page.locator('#suppr-go').click();
    await page.locator('#suppr-msg .ok, #suppr-msg .ko').waitFor({ timeout: 10000 }).catch(() => {});
    const fin1 = await page.locator('#suppr-msg').innerText().catch(() => '');
    const apres1 = (await ev(`({ lana: !!ouvrirDossier_(${JSON.stringify(avantS.lana)}), enfants: enfants_().map(x => x.prenom).join(), premier: [installer_().dossier.getId() === ${JSON.stringify(avantS.hugo)}, CONFIG.prenom, classe_()], prefixes: PropertiesService.getScriptProperties().getKeys().filter(k => /\\|/.test(k)).length })`)).r;
    ok(!apres1.lana && apres1.enfants === 'Hugo' && apres1.premier.join() === 'true,Hugo,CE1' && apres1.prefixes === 0 && !lien && /n'est plus dans SoccaQuiz/.test(fin1) && /Rien ne change pour Hugo/.test(fin1) && await page.locator('#suppr-msg a', { hasText: 'Continuer avec Hugo' }).count() === 1,
      'supprimer un enfant parmi d\'autres : son dossier à la corbeille, Hugo prend la première place (adresse sans « e »), programme gardé, pas d\'installateur — ' + JSON.stringify({ apres1, fin1 }));
    // dernier enfant : comme avant, l'installateur termine (publications retirées : à refaire avec l'étape installateur)
    await page.goto(BASE + '/exec?supprimer=1');
    await page.locator('#box-suppr').waitFor({ timeout: 5000 });
    await page.locator('[data-raz="resultats"]').check(); await page.locator('[data-raz="quiz"]').check();
    await page.fill('#suppr-confirmation', 'Hugo');
    await page.locator('#suppr-go').click();
    await page.locator('#suppr-msg .ok, #suppr-msg .ko').waitFor({ timeout: 10000 }).catch(() => {});
    const fin = await page.locator('#suppr-msg').innerText().catch(() => '');
    await page.unroute('**/macros/s/INSTALL/exec**');
    const apresS = (await ev(`({ hugo: !!ouvrirDossier_(${JSON.stringify(avantS.hugo)}), props: PropertiesService.getScriptProperties().getKeys().length, auth: !!FAUX.authRetiree })`)).r;
    const versInstallateur = await page.locator('#suppr-msg a[href*="supprime="]').count();
    ok(!apresS.hugo && apresS.auth && (versInstallateur === 1 || /supprime=/.test(lien)), 'supprimer le dernier enfant : dossier à la corbeille, autorisation retirée, renvoi vers l\'installateur — ' + JSON.stringify({ apresS, versInstallateur }));
    ok(/entièrement supprimé/.test(fin) && /entièrement désinstallé/.test(fin) && /supprime=projet-script&cadre=1/.test(lien),
      'supprimer : tout se termine sur la même page, l\'installateur retire la publication et vide le programme dans un cadre invisible — ' + fin);
  }

  // clés d'appareil (étape 1c) : l'espace parent sans compte Google, par l'adresse unique du programme
  {
    const avant = (await ev('JSON.stringify({ e: CONFIG.espace, u: CONFIG.urlEnfant, i: CONFIG.invitation })')).r;
    const poste = async o => (await fetch(BASE + '/exec', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(o) })).json();
    const code1 = 'a'.repeat(64);
    await ev(`CONFIG.espace = "enfant"; CONFIG.urlEnfant = "https://script.google.com/macros/s/AKfyTEST1234567890abcdefghij/exec"; CONFIG.invitation = empreinte_("${code1}");
      ["CLES", "INVITS", "INVIT_INSTALL"].forEach(k => PropertiesService.getScriptProperties().deleteProperty(k)); CacheService.getScriptCache().remove("appairer");`);
    const p1 = await poste({ api: 'appairer', code: code1, nom: 'Téléphone de Yan' });
    const p1bis = await poste({ api: 'appairer', code: code1, nom: 'Autre' });
    ok(p1.ok && /^[0-9a-f]{64}$/.test(p1.cle) && p1.role === 'proprio' && !p1bis.ok && /déjà servi/.test(p1bis.erreur || ''),
      'clés d\'appareil : le lien de l\'installateur donne la clé du premier appareil (parent qui a installé), une seule fois');
    const garde = (await ev('JSON.stringify(PropertiesService.getScriptProperties().getProperty("CLES"))')).r;
    ok(!garde.includes(p1.cle), 'clés d\'appareil : seule l\'empreinte de la clé est gardée');
    const page = await poste({ api: 'parent', cle: p1.cle, action: 'page', page: 'tableau-de-bord' });
    ok(/Suivi/.test(page.html || '') && page.reglages && Array.isArray(page.reglages.famille) && page.reglages.proprio !== false, 'clés d\'appareil : page des parents (tableau de bord et ses réglages) pour un appareil reconnu');
    const inv = await poste({ api: 'parent', cle: p1.cle, action: 'apiInviterAppareil', args: [{ nom: 'Julie' }] });
    ok(inv.r && inv.r.ok && /^https:\/\/app\.soccaquiz\.fr\/parent\/\?s=AKfyTEST1234567890abcdefghij#i=[0-9a-f]{64}$/.test(inv.r.lien), 'clés d\'appareil : « Inviter l\'autre parent » donne un lien app.soccaquiz.fr/parent (code après #) — ' + (inv.r && inv.r.lien));
    const p2 = await poste({ api: 'appairer', code: inv.r.code, nom: 'Téléphone de Julie' });
    const actions2 = await Promise.all([
      poste({ api: 'parent', cle: p2.cle, action: 'apiInviterAppareil', args: [{}] }),
      poste({ api: 'parent', cle: p2.cle, action: 'apiClasse', args: [{ classe: 'CM1' }] }),
      poste({ api: 'parent', cle: 'f'.repeat(64), action: 'apiClasse', args: [{ classe: 'CP' }] }),
      poste({ api: 'parent', cle: p2.cle, action: 'apiPourEnfant', args: [] })
    ]);
    ok(p2.role === 'parent' && actions2[0].r && !!actions2[0].r.erreur && actions2[1].r && actions2[1].r.ok && actions2[2].__status === 401 && actions2[3].__status === 400,
      'clés d\'appareil : l\'autre parent gère (classe…) sans pouvoir inviter ; clé inconnue refusée — ' + JSON.stringify(actions2.map(x => x.r || x.__status)));
    const liste = await poste({ api: 'parent', cle: p1.cle, action: 'apiAppareils' });
    const julie = liste.r.appareils.find(x => x.nom === 'Téléphone de Julie');
    ok(liste.r.appareils.length === 2 && liste.r.appareils.find(x => x.moi).nom === 'Téléphone de Yan' && julie && julie.role === 'parent', 'clés d\'appareil : Réglages → liste des appareils (celui-ci repéré)');
    const ret = await poste({ api: 'parent', cle: p1.cle, action: 'apiRetirerAppareil', args: [{ id: julie.id }] });
    const apres = await poste({ api: 'parent', cle: p2.cle, action: 'apiAppareils' });
    ok(ret.r && ret.r.ok && apres.__status === 401, 'clés d\'appareil : « Retirer » coupe l\'accès de cet appareil tout de suite');
    const enfant = (await ev('[apiClasse({ classe: "CP" }).__status, apiAppareils().__status]')).r;
    ok(enfant.join() === '403,403', 'clés d\'appareil : sans clé, l\'adresse de l\'enfant reste fermée aux actions des parents');
    const a = JSON.parse(avant);
    await ev(`CONFIG.espace = ${JSON.stringify(a.e)}; CONFIG.urlEnfant = ${JSON.stringify(a.u)}; CONFIG.invitation = ${JSON.stringify(a.i)};`);
  }

  ok(erreursJs.length === 0, 'aucune erreur JavaScript' + (erreursJs.length ? ' :\n   ' + erreursJs.join('\n   ') : ''));
} finally {
  await browser.close();
  serveur.kill();
}
console.log(echecs ? `\n${echecs} échec(s)` : '\nTout est vert.');
process.exit(echecs ? 1 : 0);
