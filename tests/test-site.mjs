/* =====================================================================
   TEST DE L'APPLI SERVIE HORS DE GOOGLE (dossier site/ → build-site/)
   Un faux Google (tests/faux-google.mjs, API JSON …/exec?api=… et POST) et un petit serveur de fichiers
   statiques qui joue le rôle de Cloudflare Pages. On vérifie : accueil et quiz assemblés sur l'appareil,
   changement de page sans rechargement de l'appli, partie enregistrée chez la « famille », score visible au
   retour, affichage immédiat depuis la mémoire de l'appareil quand Google ne répond pas, site sans API.
   Lancé par tests/test.mjs après la construction ; seul : node construire.mjs && node tests/test-site.mjs
   ===================================================================== */
import { spawn } from 'node:child_process';
import { attendreDemarrage } from './demarrage.mjs';
import http from 'node:http';
import { readFileSync, rmSync, existsSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..');
const DRIVE = join(ICI, 'drive-site');
const PG = 8767, PS = 8768;
const GOOGLE = `http://localhost:${PG}`, SITE = `http://localhost:${PS}`;
const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch (e) { playwright = require(process.env.PLAYWRIGHT || '/opt/npm-tools/node_modules/playwright'); }

rmSync(DRIVE, { recursive: true, force: true });
const google = spawn(process.execPath, [join(ICI, 'faux-google.mjs'), join(RACINE, 'build'), DRIVE, String(PG)], { stdio: ['ignore', 'pipe', 'inherit'] });
await attendreDemarrage(google, { port: PG });
const ev = async code => (await (await fetch(GOOGLE + '/eval', { method: 'POST', body: code })).json());
await ev('CONFIG.espace = "enfant"; CONFIG.prenom = "Lana"; CONFIG.urlParent = "https://script.google.com/macros/s/AKfycbPARENT_essai_0123456789/exec"; 0');

// « Cloudflare Pages » : les fichiers de build-site/, rien d'autre
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const statique = http.createServer((req, res) => {
  const u = new URL(req.url, SITE);
  if (u.pathname === '/ancien') { res.writeHead(200, { 'content-type': 'text/html', 'access-control-allow-origin': '*' }); return res.end('<html><body>vieux site</body></html>'); }
  const f = join(RACINE, 'build-site', u.pathname.endsWith('/') ? decodeURIComponent(u.pathname) + 'index.html' : decodeURIComponent(u.pathname));   // comme Cloudflare : dossier → index.html
  if (!f.startsWith(join(RACINE, 'build-site')) || !existsSync(f)) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise(ok => statique.listen(PS, ok));

let echecs = 0;
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + '[site] ' + m); if (!c) echecs++; };
const options = { args: ['--no-sandbox'] };
if (process.env.CHROME) options.executablePath = process.env.CHROME;
const browser = await playwright.chromium.launch(options).catch(() => playwright.chromium.launch({ ...options, executablePath: '/usr/bin/google-chrome' }));
const contexte = await browser.newContext({ viewport: { width: 400, height: 800 } });
await contexte.route(/fonts\.(googleapis|gstatic)\.com|leian\.github\.io|jsdelivr|script\.google\.com/, r => r.fulfill({ status: 200, body: '' }));
const page = await contexte.newPage();
const erreurs = [];
page.on('pageerror', e => erreurs.push(e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) erreurs.push(m.text()); });
const ADRESSE = SITE + '/?exec=' + encodeURIComponent(GOOGLE + '/exec');
// la page affichée : le dernier cadre, une fois le précédent retiré
async function cadre() {
  for (let i = 0; i < 200; i++) { if (await page.locator('iframe.page').count() === 1) break; await page.waitForTimeout(50); }
  return page.frameLocator('iframe.page').last();
}

try {
  await page.goto(ADRESSE);
  let f = await cadre();
  await f.locator('a.card').first().waitFor({ timeout: 10000 });
  ok(await f.locator('a.card').count() === 1 && /Lana/.test(await f.locator('body').innerText()), 'accueil assemblé sur l\'appareil (quiz du Drive, prénom)');
  await page.evaluate(() => { window.__pasRecharge = 1; });

  await f.locator('a.card').first().click();
  await page.waitForFunction(() => location.hash === '#quiz_exemple_capitales');
  f = await cadre();
  await f.locator('.start-btn').waitFor({ timeout: 10000 });
  ok(await page.evaluate(() => window.__pasRecharge === 1), 'quiz ouvert sans recharger l\'appli');

  await f.locator('.start-btn').click();
  // logo en haut à gauche pendant la partie : la fenêtre « Quitter le quiz ? » attend la réponse (le pont ne change pas de page avant)
  await f.locator('a.btn-myquiz.ib').first().click();
  await page.waitForTimeout(400);
  const attend = location => location === '#quiz_exemple_capitales';
  const avantReponse = attend(await page.evaluate(() => location.hash)) && await f.locator('#mq-quitter.visible').count() === 1;
  await f.locator('#mq-quitter .mq-q-btns .mq-q-non').click();
  ok(avantReponse && attend(await page.evaluate(() => location.hash)) && await f.locator('#mq-quitter.visible').count() === 0,
    'partie en cours dans l\'appli : le logo ouvre « Quitter le quiz ? » sans changer de page ; « Continuer » reste dans le quiz');
  for (let i = 0; i < 300; i++) {
    if (await f.locator('.result-card').count()) break;
    if (await f.locator('.next-btn').count()) { await f.locator('.next-btn').click(); continue; }
    if (await f.locator('#ans-input').count()) { await f.locator('#ans-input').fill('Paris'); await f.locator('#ans-input').press('Enter'); continue; }
    if (await f.locator('.opt-btn:not([disabled])').count()) { await f.locator('.opt-btn').first().click(); continue; }
    if (await f.locator('.ex-puce, .ex-droite, .ex-socca').count()) { await f.locator('body').evaluate(() => MoteurQuiz.repondre('x', false)); continue; }   // exercices à toucher
    await page.keyboard.press('Enter');
    await page.waitForTimeout(50);
  }
  let lignes = 0;
  for (let i = 0; i < 40 && lignes < 1; i++) { lignes = (await ev('LIGNES_ = null; lireLignes_().length')).r; await page.waitForTimeout(150); }
  const derniere = (await ev('LIGNES_ = null; lireLignes_().slice(-1)[0]')).r;
  ok(await f.locator('.result-card').count() === 1 && lignes === 1 && derniere && derniere.quiz === 'quiz_exemple_capitales', 'partie jouée et enregistrée dans le Google de la famille — ' + JSON.stringify([await f.locator('.result-card').count(), lignes, derniere && derniere.quiz, erreurs.slice(0, 3)]));

  const memoire = await page.evaluate(() => Object.keys(localStorage));
  ok(memoire.some(k => k.indexOf('sq:local:uqSuivi.') === 0) && !memoire.some(k => k.indexOf('uqSuivi.') === 0), 'mémoire de l\'appareil rangée à part pour ce site (deux enfants sur une tablette ne se mélangent pas)');
  await f.locator('.result-btns a.btn-myquiz').first().click();
  await page.waitForFunction(() => location.hash === '');
  f = await cadre();
  await f.locator('a.card .score').first().waitFor({ timeout: 10000 }).catch(() => {});
  ok(await f.locator('a.card .score').count() === 1 && await page.evaluate(() => window.__pasRecharge === 1), 'retour à l\'accueil sans rechargement, score de la partie affiché');

  await page.goBack();
  await page.waitForFunction(() => location.hash === '#quiz_exemple_capitales');
  f = await cadre();
  ok(await f.locator('.start-btn').count() === 1, 'bouton retour du téléphone : revient au quiz');

  // porte de l'espace parent : ouverte à part, jamais dans l'appli
  await page.evaluate(() => { location.hash = ''; });
  f = await cadre();
  await f.locator('#porte-parent a').waitFor({ timeout: 10000 });
  const [nouvelle] = await Promise.all([contexte.waitForEvent('page', { timeout: 5000 }).catch(() => null), f.locator('#porte-parent a').click()]);
  ok(!!nouvelle && /AKfycbPARENT/.test(nouvelle.url()), 'lien « Espace parent » ouvert à part — ' + (nouvelle && nouvelle.url()));
  if (nouvelle) await nouvelle.close();
  // famille du relais : l'espace parent est sur le même site (app.soccaquiz.fr/parent/) → même fenêtre, jamais un onglet à part
  // (depuis l'appli installée, un onglet à part affiche la barre rouge de Chrome avec l'adresse et ✕)
  {
    f = await cadre();
    await f.locator('body').evaluate(b => { const a = document.createElement('a'); a.id = 'meme-site'; a.href = new URL('/parent/?s=rTEST', parent.location.origin).href; a.target = '_top'; a.textContent = 'Espace parent'; b.appendChild(a); });
    const [autre] = await Promise.all([contexte.waitForEvent('page', { timeout: 2500 }).catch(() => null), f.locator('#meme-site').click()]);
    await page.waitForURL(/\/parent\/\?s=rTEST/, { timeout: 5000 }).catch(() => {});
    ok(!autre && /\/parent\/\?s=rTEST/.test(page.url()), 'lien vers l\'espace parent du même site : même fenêtre (pas d\'onglet Chrome à part) — ' + page.url());
    if (autre) await autre.close();
    await page.goBack();
    await page.waitForURL(u => !/\/parent\//.test(String(u)), { timeout: 5000 }).catch(() => {});
  }

  // Google ne répond pas : l'accueil s'affiche quand même, depuis la mémoire de l'appareil
  const p2 = await contexte.newPage();
  await p2.route(GOOGLE + '/**', r => r.abort());
  await p2.goto(ADRESSE);
  const f2 = p2.frameLocator('iframe.page').last();
  await f2.locator('a.card').first().waitFor({ timeout: 5000 }).catch(() => {});
  ok(await f2.locator('a.card').count() === 1, 'Google injoignable : accueil affiché depuis la mémoire de l\'appareil');
  await f2.locator('a.card').first().click();
  for (let i = 0; i < 100; i++) { if (await p2.locator('iframe.page').count() === 1 && await p2.frameLocator('iframe.page').locator('.start-btn').count()) break; await p2.waitForTimeout(50); }
  ok(await p2.frameLocator('iframe.page').last().locator('.start-btn').count() === 1, 'Google injoignable : quiz déjà ouvert rejoué depuis l\'appareil');
  await p2.close();

  // site d'une version sans API : message (sur le vrai site : renvoi vers l'ancienne appli)
  const p3 = await (await browser.newContext()).newPage();
  await p3.goto(SITE + '/?exec=' + encodeURIComponent(SITE + '/ancien'));
  await p3.waitForTimeout(1500);
  ok(/pas encore l'API/.test(await p3.locator('#msg').innerText()), 'site sans API : reconnu (ancienne appli utilisée en vrai)');

  // enfant supprimé : l'icône restée sur l'appareil dit que ce SoccaQuiz n'existe plus (jamais le site d'un autre enfant)
  {
    const etat = await (await fetch(GOOGLE + '/exec?api=etat')).json();
    const parti = await (await fetch(GOOGLE + '/exec?api=etat&attendu=zz9')).json();
    const partiE = await (await fetch(GOOGLE + '/exec?api=etat&e=zz9')).json();
    const post = await (await fetch(GOOGLE + '/exec', { method: 'POST', body: JSON.stringify({ api: 'enregistrer', attendu: 'zz9', d: '{}' }) })).json();
    ok(etat.enfant === 'a' && parti.supprime && partiE.supprime && post.supprime && !parti.reglages, 'programme : enfant inconnu (supprimé) → { supprime }, rien d\'un autre enfant ni enregistrement chez lui — ' + JSON.stringify([etat.enfant, parti, post]));
    const ps = await (await browser.newContext()).newPage();
    await ps.goto(ADRESSE + '&e=zz9');
    await ps.locator('#supprime').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
    const marque = await ps.evaluate(() => Object.keys(localStorage).filter(k => k.indexOf('sq-supprime:') === 0).length);
    ok(await ps.locator('#supprime').isVisible() && /n'existe plus/.test(await ps.locator('#supprime-titre').innerText()) && /Désinstaller|Supprimer le signet|⋮/.test(await ps.locator('#supprime-icone').innerText()) && !(await ps.locator('iframe.page').count()) && marque === 1 && await ps.locator('#supprime-reessayer').isHidden(),
      'appli : enfant supprimé → écran « n\'existe plus » avec la façon de retirer l\'icône, retenu sur l\'appareil');
    await ps.reload();
    await ps.waitForTimeout(800);
    ok(await ps.locator('#supprime').isVisible(), 'appli : rouverte plus tard, l\'écran « n\'existe plus » s\'affiche tout de suite');
    await ps.context().close();
  }

  // une seule icône pour plusieurs enfants : appli lancée depuis l'icône → « Qui révise ? »
  {
    const cx = await browser.newContext({ viewport: { width: 400, height: 800 } });
    await cx.route(/fonts\.(googleapis|gstatic)\.com|leian\.github\.io|jsdelivr|script\.google\.com/, r => r.fulfill({ status: 200, body: '' }));
    await cx.addInitScript(() => {
      const mm = window.matchMedia.bind(window);
      window.matchMedia = q => /display-mode: standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : mm(q);
      if (!localStorage.getItem('sq-vus:local')) localStorage.setItem('sq-vus:local', JSON.stringify([{ e: 'a', p: 'Lana', c: 'CM1' }, { e: 'b7', p: 'Tom', c: 'CP' }]));
    });
    const pa = await cx.newPage();
    await pa.goto(ADRESSE);
    await pa.locator('#demarrage button', { hasText: 'Tom' }).waitFor({ timeout: 5000 }).catch(() => {});
    const noms = await pa.locator('#demarrage button:not([hidden])').allInnerTexts();
    ok(/Qui révise/.test(await pa.locator('#msg').innerText()) && noms.join() === 'Tom,Lana', 'une icône pour tous les enfants : « Qui révise ? » au lancement, du plus petit au plus grand (Tom CP avant Lana CM1) — ' + noms.join());
    await pa.locator('#demarrage button', { hasText: 'Lana' }).click();
    await pa.waitForURL(/[?&]e=a(&|#|$)/, { timeout: 5000 }).catch(() => {});
    await pa.frameLocator('iframe.page').last().locator('a.card').first().waitFor({ timeout: 10000 }).catch(() => {});
    ok(/[?&]e=a\b/.test(pa.url()) && await pa.locator('iframe.page').count() === 1 && !(await pa.locator('#msg').innerText().catch(() => '')).includes('Qui révise'),
      'enfant choisi : son site s\'ouvre, plus de question pendant cette ouverture — ' + pa.url());
    const pt = await cx.newPage();      // « Tester » depuis l'espace parent : le quiz de cet enfant, sans question
    await pt.goto(ADRESSE + '#exemple');
    await pt.locator('iframe.page').first().waitFor({ timeout: 10000 }).catch(() => {});
    ok(await pt.locator('iframe.page').count() === 1 && !(await pt.locator('#demarrage button', { hasText: 'Tom' }).count()), 'lien direct vers un quiz (« Tester ») : pas de « Qui révise ? »');
    await cx.close();
  }

  // A-001 : « Tester » (aperçu du parent, ?apercu=1) — partie, « Rejouer » et « Refaire mes erreurs » : rien d'enregistré,
  // rien en attente, aucun badge, même après rechargement ; puis une vraie partie de l'enfant : +1 partie, une seule fois
  {
    const cx = await browser.newContext({ viewport: { width: 400, height: 800 } });
    await cx.route(/fonts\.(googleapis|gstatic)\.com|leian\.github\.io|jsdelivr|script\.google\.com/, r => r.fulfill({ status: 200, body: '' }));
    const pg = await cx.newPage();
    const lignesServeur = async () => (await ev('LIGNES_ = null; lireLignes_().length')).r;
    const cadreDe = async pp => {
      for (let i = 0; i < 200; i++) { if (await pp.locator('iframe.page').count() === 1) break; await pp.waitForTimeout(50); }
      return pp.frameLocator('iframe.page').last();
    };
    const finir = async fr => {
      for (let i = 0; i < 300; i++) {
        if (await fr.locator('.result-card').count()) return true;
        if (await fr.locator('.next-btn').count()) { await fr.locator('.next-btn').click(); continue; }
        if (await fr.locator('#ans-input').count()) { await fr.locator('#ans-input').fill('zzz'); await fr.locator('#ans-input').press('Enter'); continue; }
        if (await fr.locator('.opt-btn:not([disabled])').count()) { await fr.locator('.opt-btn').first().click(); continue; }
        if (await fr.locator('.ex-puce, .ex-droite, .ex-socca').count()) { await fr.locator('body').evaluate(() => MoteurQuiz.repondre('x', false)); continue; }
        await pg.keyboard.press('Enter'); await pg.waitForTimeout(50);
      }
      return false;
    };
    const traces = () => pg.evaluate(() => Object.keys(localStorage).filter(k => /uqSuivi\.(file|local)/.test(k) && (localStorage.getItem(k) || '[]') !== '[]').length);
    const envois = [];
    pg.on('request', r => { if (r.method() === 'POST' && /\/exec/.test(r.url()) && /enregistrer|signaler/.test(r.postData() || '')) envois.push(r.postData()); });
    const n0 = await lignesServeur();
    // L’espace parent utilise l’API d’aperçu et refuse les pages hors de son périmètre.
    { const src = readFileSync(join(RACINE, 'build-site', 'parent', 'index.html'), 'utf8');
      const tableau = readFileSync(join(RACINE, 'moteur', 'tableau-de-bord.html'), 'utf8');
      ok(/if \(PAGES\.indexOf\(page\) < 0\) return;/.test(src) && tableau.includes('.apiApercuQuiz(') && tableau.includes('allow-scripts'),
        'espace parent : aperçu isolé, sans redirection vers le site de l’enfant'); }

    await pg.goto(ADRESSE + '&apercu=1#quiz_exemple_capitales');
    let fr = await cadreDe(pg);
    await fr.locator('.start-btn').waitFor({ timeout: 10000 });
    await fr.locator('.start-btn').click();
    const fini1 = await finir(fr);
    await pg.waitForTimeout(800);
    const attente1 = await fr.locator('body').evaluate(() => window.Suivi ? Suivi.enAttente() : -1);
    const etat1 = await fr.locator('body').evaluate(() => ({ apercu: __UQ.apercu === true, corrections: !!document.querySelector('.result-card') }));
    ok(fini1 && etat1.apercu && etat1.corrections && attente1 === 0 && await traces() === 0 && envois.length === 0 && await lignesServeur() === n0,
      'aperçu du parent : bilan affiché, rien en attente, rien gardé ni envoyé, suivi inchangé — ' + JSON.stringify([fini1, etat1, attente1, envois.length]));
    const badge = await fr.locator('body').evaluate(() => window.Badges ? Badges.gagner(undefined, 10, 10, Array.from({length:10},()=>({ok:true}))) : null);
    ok(badge === false, 'aperçu du parent : un score parfait ne débloque aucun badge — ' + badge);

    // « Rejouer » puis « Refaire mes erreurs » depuis l'aperçu : même page, même règle
    await fr.locator('.btn-replay').first().click();
    const fini2 = await finir(fr);
    const erreursBtn = await fr.locator('.result-btns button', { hasText: 'Refaire mes erreurs' }).count();
    let fini3 = null;
    if (erreursBtn) { await fr.locator('.result-btns button', { hasText: 'Refaire mes erreurs' }).first().click(); fini3 = await finir(fr); }
    await pg.waitForTimeout(800);
    ok(fini2 && erreursBtn && fini3 && envois.length === 0 && await traces() === 0 && await lignesServeur() === n0,
      'aperçu du parent : « Rejouer » et « Refaire mes erreurs » n\'enregistrent rien non plus — ' + JSON.stringify([fini2, erreursBtn, fini3, envois.length]));

    // rechargement puis synchronisation : toujours rien
    await pg.reload();
    fr = await cadreDe(pg);
    await fr.locator('.start-btn').waitFor({ timeout: 10000 });
    await fr.locator('body').evaluate(() => window.Suivi && Suivi.envoyerFile && Suivi.envoyerFile());
    await pg.waitForTimeout(1500);
    ok(await fr.locator('body').evaluate(() => __UQ.apercu === true && Suivi.enAttente() === 0) && envois.length === 0 && await lignesServeur() === n0,
      'aperçu du parent : suivi identique après rechargement et synchronisation');

    // vraie partie de l'enfant (sans apercu) : +1 partie, autant de réponses que de questions, badge une seule fois
    const pe = await cx.newPage();
    pe.on('request', r => { if (r.method() === 'POST' && /\/exec/.test(r.url()) && /enregistrer/.test(r.postData() || '')) envois.push(r.postData()); });
    await pe.goto(ADRESSE + '#quiz_exemple_capitales');
    const fe = await cadreDe(pe);
    await fe.locator('.start-btn').waitFor({ timeout: 10000 });
    ok(await fe.locator('body').evaluate(() => !window.__UQ.apercu), 'site de l\'enfant : pas en aperçu');
    await fe.locator('.start-btn').click();
    const pgSauve = pg;
    const finirE = async () => { for (let i = 0; i < 300; i++) {
      if (await fe.locator('.result-card').count()) return true;
      if (await fe.locator('.next-btn').count()) { await fe.locator('.next-btn').click(); continue; }
      if (await fe.locator('#ans-input').count()) { await fe.locator('#ans-input').fill('zzz'); await fe.locator('#ans-input').press('Enter'); continue; }
      if (await fe.locator('.opt-btn:not([disabled])').count()) { await fe.locator('.opt-btn').first().click(); continue; }
      if (await fe.locator('.ex-puce, .ex-droite, .ex-socca').count()) { await fe.locator('body').evaluate(() => MoteurQuiz.repondre('x', false)); continue; }
      await pe.keyboard.press('Enter'); await pe.waitForTimeout(50);
    } return false; };
    const finiE = await finirE();
    { const sig = await fe.locator('body').evaluate(() => ({ revue: document.querySelectorAll('.review-item').length, boutons: document.querySelectorAll('.review-item .signaler').length, espace: __UQ.espace, run: !!(window.google && google.script && google.script.run) }));
      ok(sig.revue > 0 && sig.boutons === sig.revue, 'site de l\'enfant (appli) : « Signaler une erreur » sous chaque question à réviser — ' + JSON.stringify(sig)); }
    let n1 = n0;
    for (let i = 0; i < 40 && n1 === n0; i++) { n1 = await lignesServeur(); await pe.waitForTimeout(150); }
    const der = (await ev('LIGNES_ = null; lireLignes_().slice(-1)[0]')).r || {};
    const totalJoue = await fe.locator('body').evaluate(() => { const m = (document.querySelector('.result-card') || document.body).innerText.match(/(\d+)\s*\/\s*(\d+)/); return m ? +m[2] : null; });
    const [sansDetails, assisté, b1, b2] = await fe.locator('body').evaluate(() => {
      const parfait = Array.from({length: 10}, () => ({ok:true}));
      const avecIndice = parfait.map((q,i) => i === 0 ? {...q,i:1} : q);
      // Tester le contrat du badge séparément de la partie volontairement ratée ci-dessus.
      return [Badges.gagner('test-autonomie'), Badges.gagner('test-autonomie',10,10,avecIndice),
        Badges.gagner('test-autonomie',10,10,parfait), Badges.gagner('test-autonomie',10,10,parfait)];
    });
    ok(finiE && n1 === n0 + 1 && envois.length === 1 && Number(der.total) === totalJoue && sansDetails === false && assisté === false && b1 === true && b2 === false,
      'vraie partie de l\'enfant : exactement 1 partie et ' + totalJoue + ' réponses ; badge débloqué une seule fois — ' + JSON.stringify([finiE, n0, n1, envois.length, der.total, totalJoue, sansDetails, assisté, b1, b2]));
    await pe.reload();
    await (await cadreDe(pe)).locator('a.card, .start-btn').first().waitFor({ timeout: 10000 });
    await pe.waitForTimeout(1500);
    ok(await lignesServeur() === n0 + 1 && envois.length === 1, 'vraie partie de l\'enfant : toujours comptée une seule fois après rechargement');
    void pgSauve;
    await cx.close();
  }

  // espace parent servi hors de Google (chantier « sans alerte », étape 2) : lien d'invitation → clé de l'appareil
  {
    const code = 'b'.repeat(64);
    // comme un programme de la famille installé par l'installateur : une seule adresse (urlEnfant), pas d'urlParent
    await ev(`CONFIG.invitation = empreinte_("${code}"); CONFIG.urlParent = ""; CONFIG.urlEnfant = "https:\/\/script.google.com/macros/s/AKfycbENFANT_essai_0123456789/exec"; PREMIER_CFG_ = null; choisirEnfant_(""); ["CLES", "INVITS", "INVIT_INSTALL"].forEach(k => PropertiesService.getScriptProperties().deleteProperty(k)); 0`);
    const ctxP = await browser.newContext({ viewport: { width: 1100, height: 900 } });
    await ctxP.route(/fonts\.(googleapis|gstatic)\.com|leian\.github\.io|jsdelivr|script\.google\.com/, r => r.fulfill({ status: 200, body: '' }));
    const pp = await ctxP.newPage();
    pp.on('pageerror', e => erreurs.push('[parent] ' + e.message));
    const ADR_P = SITE + '/parent/?exec=' + encodeURIComponent(GOOGLE + '/exec');
    await pp.goto(ADR_P + '#i=' + code);
    const cadreP = async () => { for (let i = 0; i < 200; i++) { if (await pp.locator('iframe.page').count() === 1) break; await pp.waitForTimeout(50); } return pp.frameLocator('iframe.page').last(); };
    let fp = await cadreP();
    await fp.locator('#onglets').waitFor({ timeout: 15000 }).catch(() => {});
    const cleGardee = await pp.evaluate(() => Object.keys(localStorage).some(k => /^sq-cle:/.test(k)));
    ok(await fp.locator('#onglets').isVisible() && cleGardee && !/i=/.test(await pp.evaluate(() => location.hash)), 'espace parent hors de Google : le lien d\'invitation ouvre le tableau de bord, la clé est gardée, le code disparaît de l\'adresse');
    // 13 déc. 2026 : « SQIllustrations is not defined » sur « Mettre à jour » de la bibliothèque. Une coquille publiée
    // avant illustrations.js retire la balise qu'elle ne connaît pas : le programme insère lui-même ce fichier.
    ok(await fp.locator('body').evaluate(() => typeof SQIllustrations === 'object' && typeof SQIllustrations.resoudre === 'function'), 'espace parent hors de Google : SQIllustrations défini dans le tableau de bord (« Mettre à jour », « Ajouter à mon site »)');
    const ancienne = (await ev(`const h = communInconnus_(lib_(PAGES["tableau-de-bord"], true)); const a = communInconnus_(lib_(PAGES.ajouter, true)); const n = communInconnus_(lib_(PAGES["tableau-de-bord"], true), Object.keys(COMMUN)); h.includes("racine.SQIllustrations") && !/src=["']commun\\/illustrations/.test(h) && a.includes("racine.SQIllustrations") && /src=["']commun\\/illustrations\\.js/.test(n) && !n.includes("racine.SQIllustrations")`)).r;
    ok(ancienne === true, 'espace parent hors de Google : une coquille publiée avant illustrations.js reçoit le fichier dans la page (tableau de bord et Ajouter) ; une coquille à jour le charge elle-même — ' + ancienne);
    await fp.locator('#o-reglages').click();
    await fp.locator('#parents [data-retirer-appareil]').waitFor({ timeout: 10000 }).catch(() => {});
    ok(/cet appareil/.test(await fp.locator('#parents').innerText()) && await fp.locator('#parents [data-inviter="parent"]').count() === 1, 'espace parent hors de Google : Réglages → cet appareil dans la liste, « Inviter l\'autre parent »');
    ok(await fp.locator('#box-suppr').isVisible(), 'espace parent hors de Google (programme de la famille, une seule adresse) : « Supprimer le site de … » proposé au parent qui a installé');
    // changer la classe : la coquille redemande la page (jamais l'adresse about:srcdoc du cadre, qui donnait « ERR_INVALID_URL »)
    await fp.locator('#choix-classe').selectOption('CM2');
    for (let i = 0; i < 200; i++) { if (await pp.locator('iframe.page').count() === 1 && /CM2/.test(await pp.frameLocator('iframe.page').last().locator('#classe').innerText().catch(() => ''))) break; await pp.waitForTimeout(50); }
    fp = pp.frameLocator('iframe.page').last();
    const adrApres = await pp.evaluate(() => location.href);
    ok(adrApres.startsWith(SITE) && await fp.locator('#p-reglages').isVisible() && (await fp.locator('#choix-classe').inputValue()) === 'CM2', 'espace parent hors de Google : changer la classe recharge la page dans l\'appli, onglet Réglages gardé (plus de about:srcdoc) — ' + adrApres);
    await fp.locator('a[href="ajouter.html"]').first().click();
    await pp.waitForFunction(() => location.hash === '#ajouter');
    fp = await cadreP();
    await fp.locator('#importer-quiz').click();
    await fp.locator('#reponse').fill('T|Les planètes|Essai|sciences|🪐|🪐\nQ|La planète rouge ?|Mars|Vénus|Jupiter|exp=Mars.\nQ|La plus grosse ?|Jupiter|Mars|Terre|exp=Jupiter.\nQ|Notre planète ?|la Terre|Mars|la Lune|exp=La Terre.');
    await fp.locator('#creer').click();
    await fp.locator('#resultat .ok, #resultat .ko').waitFor({ timeout: 15000 }).catch(() => {});
    const titres = (await ev('viderCatalogue_(); catalogue_(installer_().dossier).QUIZ.map(q => q.titre).join()')).r;
    ok(/prêt/.test(await fp.locator('#resultat').innerText()) && /Les planètes/.test(titres), 'espace parent hors de Google : quiz créé (actions par la clé de l\'appareil) — ' + titres);
    // règle de Yan (17 déc. 2026) : fermer une fenêtre ou faire « retour » revient TOUJOURS à l'écran d'avant (ici : l'éditeur
    // de questions ouvert depuis l'onglet Quiz ; avant, le retour du téléphone ramenait sur « Créer un quiz »)
    {
      await pp.evaluate(() => { location.hash = 'tableau-de-bord'; });
      fp = await cadreP();
      await fp.locator('#o-quiz').click({ timeout: 15000 });
      const ouvrir = async () => { await fp.locator('#liste-quiz button[data-modifier]').first().click(); await fp.locator('dialog.eq .eq-fiche').first().waitFor({ timeout: 10000 }).catch(() => {}); };
      await ouvrir();
      const ouverte = await fp.locator('dialog.eq[open]').count();
      await pp.goBack();
      await pp.waitForTimeout(400);
      const apresRetour = { hash: await pp.evaluate(() => location.hash), fenetre: await fp.locator('dialog.eq[open]').count(), quiz: await fp.locator('#p-quiz').isVisible().catch(() => false) };
      await ouvrir();
      await fp.locator('dialog.eq .eq-bas [data-fermer]').click();
      await pp.waitForTimeout(400);
      const apresCroix = { hash: await pp.evaluate(() => location.hash), quiz: await fp.locator('#p-quiz').isVisible().catch(() => false) };
      // « Tester » → « Corriger cette question » : l'aperçu se ferme, l'éditeur s'ouvre ; « retour » le ferme, toujours sur l'onglet Quiz
      await fp.locator('#liste-quiz tr', { hasText: 'Les planètes' }).locator('button[data-apercu]').click();
      const ap = fp.frameLocator('dialog[open] iframe');
      await ap.locator('.start-btn').click({ timeout: 10000 }).catch(() => {});
      const fr = pp.frames().find(f => f.parentFrame() && f.parentFrame() !== pp.mainFrame() && f.url() !== pp.url() && /srcdoc|^$/.test(f.url()) && f !== pp.mainFrame());
      for (let i = 0; i < 20 && !(await ap.locator('.next-btn').count()); i++) { await fr?.evaluate(() => MoteurQuiz.repondre('x', false)).catch(() => {}); await pp.waitForTimeout(100); }
      await ap.locator('.signaler-zone .signaler').click({ timeout: 5000 }).catch(() => {});
      await fp.locator('dialog.eq .eq-fiche').first().waitFor({ timeout: 10000 }).catch(() => {});
      await pp.waitForTimeout(400);
      const editeur = await fp.locator('dialog.eq[open]').count();
      await pp.goBack();
      await pp.waitForTimeout(400);
      const apresCorriger = { editeur, hash: await pp.evaluate(() => location.hash), fenetre: await fp.locator('dialog[open]').count(), quiz: await fp.locator('#p-quiz').isVisible().catch(() => false) };
      ok(editeur === 1 && apresCorriger.hash === '#tableau-de-bord' && !apresCorriger.fenetre && apresCorriger.quiz, 'espace parent hors de Google : « Tester » → « Corriger cette question » puis « retour » : éditeur fermé, onglet Quiz gardé — ' + JSON.stringify(apresCorriger));
      await pp.goBack();
      await pp.waitForFunction(() => location.hash === '#ajouter', null, { timeout: 5000 }).catch(() => {});
      const ensuite = await pp.evaluate(() => location.hash);
      ok(ouverte === 1 && apresRetour.hash === '#tableau-de-bord' && !apresRetour.fenetre && apresRetour.quiz && apresCroix.hash === '#tableau-de-bord' && apresCroix.quiz && ensuite === '#ajouter',
        'espace parent hors de Google : « retour » ferme l\'éditeur de questions et reste sur l\'onglet Quiz ; après « Annuler », le retour suivant revient à l\'écran d\'avant — ' + JSON.stringify({ ouverte, apresRetour, apresCroix, ensuite }));
    }
    await pp.goto(ADR_P);
    fp = await cadreP();
    await fp.locator('#onglets').waitFor({ timeout: 15000 }).catch(() => {});
    ok(await fp.locator('#onglets').isVisible(), 'espace parent hors de Google : rouvert plus tard sans lien, grâce à la clé de l\'appareil');
    // liens directs de l'aide : …/parent/#reglages/questions ouvre Réglages sur la rubrique, #ajouter/gemini la bonne étape
    {
      await pp.goto(ADR_P + '#reglages/questions');
      fp = await cadreP();
      await fp.locator('#p-reglages').waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
      await fp.locator('.cible-aide').first().waitFor({ timeout: 5000 }).catch(() => {});
      const vu = await fp.locator('body').evaluate(() => { const c = document.querySelector('.cible-aide'); return { reglages: !document.getElementById('p-reglages').hidden, cible: !!(c && c.querySelector('#choix-parpartie')) }; }).catch(() => ({}));
      const adr = await pp.evaluate(() => location.hash);
      await pp.goto(ADR_P + '#ajouter/gemini');
      await pp.waitForFunction(() => location.hash === '#ajouter', null, { timeout: 5000 }).catch(() => {});
      fp = await cadreP();
      await fp.locator('#gemini').waitFor({ timeout: 15000 }).catch(() => {});
      ok(vu.reglages && vu.cible && adr === '#tableau-de-bord' && await fp.locator('#gemini').count() === 1,
        'lien direct de l\'aide : #reglages/questions ouvre Réglages sur « Questions par partie » (souligné), #ajouter/gemini ouvre « Créer un quiz » — ' + JSON.stringify(vu) + ' ' + adr);
    }
    const autre = await (await browser.newContext()).newPage();
    await autre.goto(ADR_P);
    await autre.waitForTimeout(1500);
    ok(/lien d'invitation/.test(await autre.locator('#msg').innerText()) && !(await autre.locator('iframe.page').count()) && await autre.locator('#coller').isVisible(), 'espace parent hors de Google : un appareil sans clé ne voit rien (champ « Colle ici le lien »)');
    // lien demandé par l'installateur (clé de l'installateur, seule son empreinte dans le programme)
    await ev(`CONFIG.cleInstallateur = empreinte_("${'f'.repeat(64)}"); CacheService.getScriptCache().remove('inviter-inst'); 0`);
    const postInv = async cle => (await fetch(GOOGLE + '/exec', { method: 'POST', body: JSON.stringify({ api: 'inviter-installateur', cle }) })).json();
    const bon = await postInv('f'.repeat(64)), mauvais = await postInv('0'.repeat(64));
    ok(bon.ok && /^[0-9a-f]{64}$/.test(bon.code) && !mauvais.ok && !mauvais.code, 'programme : lien d\'un nouvel appareil fabriqué pour l\'installateur seulement (clé prouvée), refusé sinon');
    // secours : lien coupé par une appli → le parent colle le lien sur la page ; puis conseil « écran d'accueil » sur téléphone
    const tel = await (await browser.newContext({ userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36' })).newPage();
    tel.on('pageerror', e => erreurs.push('[parent tel] ' + e.message));
    await tel.goto(ADR_P);
    await tel.locator('#coller').waitFor({ timeout: 5000 });
    await tel.fill('#code-invit', 'abc');
    await tel.locator('#coller button').click();
    const incomplet = /incomplet/.test(await tel.locator('#msg').innerText());
    const code2 = (await ev(`creerInvitation_('parent', 'x')`)).r;
    await tel.fill('#code-invit', 'Voici le lien : https://app.soccaquiz.fr/parent/?s=AKfycbXXXXXXXXXXXXXXXXXXXXXXXX#i=' + code2);
    await tel.locator('#coller button').click();
    await tel.locator('iframe.page').waitFor({ timeout: 15000 }).catch(() => {});
    await tel.waitForTimeout(500);
    ok(incomplet && await tel.locator('iframe.page').count() === 1 && await tel.evaluate(() => Object.keys(localStorage).some(k => /^sq-cle:/.test(k))), 'espace parent hors de Google : lien collé sur la page → appareil reconnu (lien incomplet refusé avec un message)');
    ok(await tel.locator('#astuce').isVisible() && /écran d'accueil/.test(await tel.locator('#astuce').innerText()), 'espace parent hors de Google : conseil « Ajouter à l\'écran d\'accueil » après la première ouverture sur téléphone');
    const man = JSON.parse(readFileSync(join(RACINE, 'build-site', 'parent', 'manifest.webmanifest'), 'utf8'));
    ok(man.display === 'standalone' && man.start_url === './' && man.scope === '/' && man.icons.some(i => i.purpose === 'maskable') && await tel.locator('link[rel="manifest"]').count() === 1,
      'espace parent installable comme une appli (manifeste, icône pleine) ; adresse retenue sur l\'appareil pour l\'ouvrir sans ?s=');
    // #87 : l'appareil invité peut fermer sa propre session sans toucher à celle du propriétaire.
    const cleInvite = await tel.evaluate(() => localStorage.getItem('sq-cle:local'));
    const ft = tel.frameLocator('iframe.page').last();
    await ft.locator('#o-reglages').click();
    ok(await ft.locator('#box-compte-parent').isVisible() && /invitation/.test(await ft.locator('#compte-parent-identite').innerText()), 'compte invité : identité et déconnexion accessibles');
    const second = await tel.context().newPage();
    await second.goto(ADR_P);
    await second.frameLocator('iframe.page').last().locator('#onglets').waitFor({timeout:15000});
    await ft.locator('#compte-parent-quitter').click();
    await second.waitForURL('**/connexion/', {timeout:15000});
    ok(await second.locator('iframe.page').count() === 0, 'déconnexion : second onglet masqué et redirigé');
    await second.goto(ADR_P);
    await second.locator('#coller').waitFor({state:'visible',timeout:15000});
    ok(await second.locator('iframe.page').count() === 0, 'ancienne adresse parent : aucune page privée après déconnexion');
    await second.close();
    await tel.waitForURL('**/connexion/', {timeout: 15000});
    const ancien = await (await fetch(GOOGLE + '/exec', {method:'POST',body:JSON.stringify({api:'parent',cle:cleInvite,action:'page',page:'tableau-de-bord'})})).json();
    ok(!await tel.evaluate(() => localStorage.getItem('sq-cle:local')) && ancien.__status === 401, 'déconnexion navigateur : clé locale effacée et clé serveur refusée');
    // OAuth annulé : simuler le retour Google sur son origine de production, sans contacter Google.
    const oauth = await ctxP.newPage();
    const adrConnexion = 'https://app.soccaquiz.fr/connexion/';
    await oauth.route(adrConnexion + '**', route => route.fulfill({contentType:'text/html',body:readFileSync(join(RACINE,'site','connexion','index.html'),'utf8')}));
    await oauth.route('https://accounts.google.com/o/oauth2/v2/auth?**', route => route.fulfill({body:'Sélecteur Google simulé'}));
    await oauth.goto(adrConnexion);
    await oauth.evaluate(() => { sessionStorage.setItem('sq-etat','etat-test'); sessionStorage.setItem('sq-inscription','{}'); });
    await oauth.goto(adrConnexion + '?error=access_denied&state=etat-test');
    ok(await oauth.locator('#probleme').isVisible() && /annulée/.test(await oauth.locator('#texte-probleme').innerText()) && await oauth.evaluate(() => !sessionStorage.getItem('sq-etat') && !sessionStorage.getItem('sq-inscription') && !location.search), 'OAuth annulé : message, URL et données temporaires nettoyées');
    await Promise.all([
      oauth.waitForURL('https://accounts.google.com/o/oauth2/v2/auth?**'),
      oauth.locator('#recommencer').click()
    ]);
    const nouvelleTentative = new URL(oauth.url()).searchParams;
    ok(nouvelleTentative.get('prompt') === 'consent select_account' && Boolean(nouvelleTentative.get('state')) &&
      nouvelleTentative.get('state') !== 'etat-test', 'Reconnexion annulée : Recommencer rouvre le sélecteur Google avec un nouvel état');
    await oauth.goto(adrConnexion);
    await oauth.evaluate(() => {
      sessionStorage.setItem('sq-etat', 'etat-inscription');
      sessionStorage.setItem('sq-inscription', JSON.stringify({prenom:'Tom', classe:'6e'}));
    });
    await oauth.goto(adrConnexion + '?error=access_denied&state=etat-inscription');
    await oauth.locator('#recommencer').click();
    ok(await oauth.locator('#formulaire').isVisible(), 'Inscription annulée : Recommencer revient au formulaire');
    await ctxP.close();
  }

  ok(!erreurs.length, 'aucune erreur JavaScript' + (erreurs.length ? ' — ' + erreurs.slice(0, 3).join(' | ') : ''));
} catch (e) {
  ok(false, 'exception : ' + (e && e.stack || e));
} finally {
  await browser.close();
  google.kill();
  statique.close();
}
process.exit(echecs ? 1 : 0);
