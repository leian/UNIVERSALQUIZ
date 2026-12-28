const { test, expect, cadre } = require('./soccaquiz.fixture.cjs');
const fsPlaquette = require('node:fs/promises');
const pathPlaquette = require('node:path');
let capturePlaquette = null;
// Réutiliser les parcours testés : pas de deuxième recette ni nouveau workflow.
// Seulement sur demande explicite (SQ_PLAQUETTE=1), projet mobile ; jamais dans la recette ordinaire.
test.beforeEach(async ({}, info) => {
  const cible = /^(UX-002 · découverte|UX-003 à 007|Schéma de la bibliothèque|Bibliothèque locale)/.test(info.title);
  if (!cible || info.project.name !== 'mobile' || process.env.SQ_PLAQUETTE !== '1' || process.env.SQ_UX) return;
  capturePlaquette = info.outputPath('plaquette-captures');
  await fsPlaquette.mkdir(capturePlaquette, {recursive:true});
  process.env.SQ_UX = capturePlaquette;
});
test.afterEach(async ({}, info) => {
  if (!capturePlaquette) return;
  const dir = capturePlaquette;
  capturePlaquette = null;
  delete process.env.SQ_UX;
  for (const nom of await fsPlaquette.readdir(dir)) {
    if (nom.endsWith('.png')) await info.attach(nom, {path:pathPlaquette.join(dir,nom),contentType:'image/png'});
  }
});
async function captureEcranPlaquette(page, nom) {
  if (capturePlaquette) await page.screenshot({scale:'css',animations:'disabled',path:pathPlaquette.join(capturePlaquette,nom+'.png')});
}


const titre = 'Recette Playwright — les formes';
const formes = [
  ['Un triangle a trois côtés.', 'Vrai', 'Compte les trois côtés.'],
  ['Un carré a quatre côtés.', 'Vrai', 'Les quatre côtés ont la même longueur.'],
  ['Un cercle a des coins.', 'Faux', 'Le contour du cercle est rond.'],
  ['Un rectangle a deux côtés.', 'Faux', 'Un rectangle a quatre côtés.'],
  ['Un triangle a quatre sommets.', 'Faux', 'Un triangle a trois sommets.'],
];
const entete = `T|${titre}|Reconnaître les formes|maths|🔷|⭐`;
const lignes = formes.map(([question, reponse, correction]) =>
  `V|${question}|${reponse[0]}|${correction}|`
);

async function fermerConseilInstallation(page) {
  if (test.info().project.use.isMobile) {
    await page.locator('#astuce').getByRole('button', { name: 'OK' }).click();
  }
}

async function ouvrirImport(page, famille) {
  await page.goto(famille.invitation);
  await fermerConseilInstallation(page);
  await formulaireImport(page);
}

async function formulaireImport(page, profil) {
  const parent = cadre(page);
  await parent.getByRole('tab', { name: /^Quiz/ }).click();
  await parent.locator('#p-quiz').getByRole('link', { name: 'Créer un quiz', exact: true }).click();
  await expect(page).toHaveURL(/#ajouter$/);
  if (profil) {
    await expect(cadre(page).getByRole('radio', { name: profil })).toBeChecked();
    await cadre(page).locator('#confirmer').click();
  }
  await ouvrirMethode(cadre(page));
}

async function ouvrirMethode(c) {
  await c.locator('#importer-quiz').click();
  await expect(c.locator('#reponse')).toBeVisible();
}

async function importer(page, texte) {
  const contenu = cadre(page);
  if (await contenu.locator('#fin .encore').isVisible()) {
    await contenu.locator('#fin .encore').click();
    await ouvrirMethode(contenu);
  }
  await contenu.locator('#reponse').fill(texte);
  await contenu.getByRole('button', { name: /Créer le quiz/ }).click();
}

async function creerQuiz(page, famille) {
  await ouvrirImport(page, famille);
  await importer(page, [entete, ...lignes].join('\n'));
  await expect(cadre(page).locator('#resultat .ok')).toContainText('5 questions');
}

async function jouerFormes(page, faireUneErreur = false, capture = async () => {}, quiz = cadre(page)) {
  await quiz.getByRole('button', { name: /Commencer le quiz/ }).click();
  const vues = new Set();
  let questionRatee;
  for (let numero = 0; numero < formes.length; numero++) {
    await expect(quiz.locator('.counter')).toHaveText(`Question ${numero + 1} / 5`);
    if (!numero) await capture('12-question');
    const texte = (await quiz.locator('.question-text').innerText()).trim();
    const [question, reponse, correction] = formes.find(([enonce]) => enonce === texte) ?? [];
    expect(question, `Énoncé inattendu : ${texte}`).toBeDefined();
    expect(vues.has(question), `Question répétée : ${texte}`).toBe(false);
    vues.add(question);

    const erreur = faireUneErreur && numero === 0;
    if (erreur) questionRatee = question;
    const choix = erreur ? (reponse === 'Vrai' ? 'Faux' : 'Vrai') : reponse;
    await quiz.locator('.opt-btn').filter({ has: quiz.getByText(choix, { exact: true }) }).click();
    await expect(quiz.locator('.explanation')).toContainText(correction);
    if (!numero) await capture('12-correction');
    await expect(quiz.locator('.opt-btn.correct')).toContainText(reponse);
    await expect(quiz.locator('.score-badge')).toContainText(new RegExp(`^\\s*${numero + 1 - Number(faireUneErreur)} pts?$`));
    await quiz.locator('.next-btn').click();
  }
  await expect(quiz.locator('.result-score')).toHaveText(faireUneErreur ? '4/5' : '5/5');
  return questionRatee;
}

test('UX-002 · découverte sans profil et départ OAuth officiel', async ({ page, famille }) => {
  await page.goto(new URL('/', famille.enfant).href);
  const continuer = page.getByRole('button', { name: 'Continuer avec Google' });
  await expect(continuer).toBeVisible();
  await expect(page.locator('input,select')).toHaveCount(0);
  for (const width of [320, 360, 375, 390, 430, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width === 390 && process.env.SQ_UX) await page.screenshot({scale:'css', path: process.env.SQ_UX + '/01-accueil.png'});
  }
  await page.route('https://accounts.google.com/**', route => route.fulfill({ body: 'Simulation' }));
  await continuer.click();
  const url = new URL(page.url());
  expect(url.hostname).toBe('accounts.google.com');
  expect(url.searchParams.get('scope')).toBe('https://www.googleapis.com/auth/drive.file');
  expect(url.searchParams.get('prompt')).toContain('select_account');
  expect(url.searchParams.get('state')).toMatch(/^[a-f0-9]{32}$/);
  await page.setViewportSize({width:390,height:844});
  // Le nettoyage de l'adresse OAuth doit rester sur l'origine de retour.
  const retour = new URL(url.searchParams.get('redirect_uri'));
  await page.route(retour.origin + '/icone-192.png', route => route.fulfill({
    path: require('node:path').join(__dirname, '../../build-site/icone-192.png')
  }));
  await page.route(retour.href + '**', route => route.fulfill({
    path: require('node:path').join(__dirname, '../../build-site/connexion/index.html')
  }));
  retour.searchParams.set('error', 'access_denied');
  retour.searchParams.set('state', url.searchParams.get('state'));
  await page.goto(retour.href);
  await expect(page.getByRole('alert')).toContainText('annulée');
  if (process.env.SQ_UX) await page.screenshot({scale:'css',path:process.env.SQ_UX + '/02-annulation.png'});
});

test('CONNEXION-001 · départ direct vers Google : le retour ramène à l’écran d’avant', async ({ page, famille }) => {
  const origine = new URL(famille.enfant).origin;
  await page.route('https://accounts.google.com/**', route => route.fulfill({ contentType: 'text/html', body: 'Simulation' }));
  await page.route(origine + '/avant', route => route.fulfill({ contentType: 'text/html',
    body: '<a id="direct" href="/connexion/?reconnecter=1">Commencer</a><a id="page" href="/connexion/">Page</a>' }));
  await page.goto(origine + '/avant');
  await page.locator('#direct').click();
  await page.waitForURL('https://accounts.google.com/**');
  await page.goBack();
  await expect(page).toHaveURL(origine + '/avant');
  // Départ par le bouton : le retour ramène à la page connexion.
  await page.locator('#page').click();
  await page.getByRole('button', { name: 'Continuer avec Google' }).click();
  await page.waitForURL('https://accounts.google.com/**');
  await page.goBack();
  await expect(page).toHaveURL(origine + '/connexion/');
  await expect(page.getByRole('button', { name: 'Continuer avec Google' })).toBeVisible();
});

test('UX-002 · la racine reprend le contexte parent, le lien enfant reste prioritaire', async ({page, famille}) => {
  const origine = new URL(famille.enfant).origin;
  const id = 'r' + 'a'.repeat(23);
  await page.goto(origine + '/connexion/');
  await page.evaluate(id => {
    localStorage.setItem('sq-parent-actif', JSON.stringify([id, 'b']));
    localStorage.setItem('sq-cle:' + id, 'simulation');
  }, id);
  await page.goto(origine + '/');
  await expect(page).toHaveURL(origine + '/parent/?s=' + id + '&e=b');
  await page.goto(famille.enfant);
  await expect(cadre(page).locator('#salut')).toBeVisible();
  await page.evaluate(id => localStorage.removeItem('sq-cle:' + id), id);
  await page.goto(origine + '/');
  await expect(page).toHaveURL(origine + '/connexion/');
});

async function verifierLargeurs(page) {
  const corps = cadre(page).locator('body');
  for (const width of [320, 360, 375, 430, 768, 1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(() => corps.evaluate(el => el.ownerDocument.documentElement.scrollWidth)).toBe(width);
  }
}

test('UX-003 à 007 · profil, import, partage et révision', async ({ page, famille, browser }) => {
  test.setTimeout(120000);
  const capture = async nom => {
    if (process.env.SQ_UX) await page.screenshot({scale:'css', path: process.env.SQ_UX + '/' + nom + '.png'});
  };
  await famille.sansProfil();
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.lienCopie = t; } } });
  });
  await page.goto(famille.invitation);
  const parent = cadre(page);
  await expect(parent.locator('#bienvenue')).toBeVisible();
  await verifierLargeurs(page);
  await capture('04-profil');
  await parent.locator('#premier-nom').fill('Camille');
  await parent.locator('#premier-niveau').selectOption('6e');
  await parent.getByRole('button', { name: 'Créer mon premier profil' }).click();
  await expect(parent.locator('#suite-profil')).toBeVisible();
  await verifierLargeurs(page);
  await capture('05-parent');
  await parent.locator('#suite-profil a').click();
  await expect(parent.locator('#destinataire')).toContainText('Camille');
  await verifierLargeurs(page);
  await expect(parent.locator('#guide')).toBeHidden();
  await expect(parent.locator('#progression span')).toHaveCount(3);
  await capture('court-1');
  await expect(parent.locator('#suivant')).toBeDisabled();
  let photo = require('node:path').join(__dirname, '../../docs/icone-96.png');
  if (capturePlaquette) {
    // Une page de leçon fictive créée pour la recette, sans donnée de famille.
    const feuille = await page.context().newPage();
    try {
      await feuille.setViewportSize({width:540,height:720});
      await feuille.setContent('<!doctype html><html lang="fr"><meta charset="utf-8"><body style="font:24px/1.6 sans-serif;padding:32px;background:#fffdf4;color:#20242c"><h1 style="font-size:30px;color:#b3001b">Les figures géométriques</h1><p>Un triangle : trois côtés.</p><p>Un carré : quatre côtés égaux et quatre angles droits.</p><p>Un cercle : un contour rond.</p><p>Un rectangle : quatre côtés et quatre angles droits.</p><p style="font-size:16px">Leçon fictive de démonstration SoccaQuiz.</p></body></html>');
      photo = {name:'lecon-demo.png',mimeType:'image/png',buffer:await feuille.screenshot({scale:'css'})};
    } finally { await feuille.close(); }
  }
  await parent.locator('#g-photos').setInputFiles(photo);
  await expect(parent.locator('#suivant')).toBeEnabled();
  await parent.getByRole('button',{name:'Retirer la page 1'}).click();
  await expect(parent.locator('#suivant')).toBeDisabled();
  await parent.locator('#g-photos').setInputFiles(photo);
  await expect(parent.locator('#g-vignettes img')).toHaveCount(1);
  await captureEcranPlaquette(page,'06-lecons-ajoutees');
  await parent.locator('#suivant').click();
  await verifierLargeurs(page);
  await capture('court-2');
  await expect(parent.locator('#autre-ia')).toBeHidden();
  await parent.locator('#g-configurer').click();
  await expect(parent.locator('#g-sans-cle')).toBeVisible();
  await expect(parent.locator('#progression')).toHaveText('✓✓34');
  const obtenirCle = parent.getByRole('link', {name:'🔑 Obtenir ma clé Gemini', exact:true});
  await expect(obtenirCle).toBeVisible();
  await expect(obtenirCle).toHaveAttribute('href','https://aistudio.google.com/apikey');
  await expect(obtenirCle).toHaveAttribute('target','_blank');
  await expect(obtenirCle).toHaveAttribute('rel','noopener');
  await capture('07-gemini');
  await parent.locator('#g-autre').click();
  await expect(parent.locator('#progression')).toHaveText('✓23');
  await expect(parent.locator('#g-vignettes img')).toHaveCount(1);
  await parent.locator('#choisir-site').click();
  await expect(parent.locator('#choix-methodes')).toBeHidden();
  await expect(parent.locator('#ouvrir-ia a.ia')).toHaveCount(4);
  // Même sans accès au lien public : copie locale des consignes complètes, puis secours manuel.
  await parent.locator('body').evaluate(() => {
    window.__copieRecette = '';
    window.__descripteurCopie = Object.getOwnPropertyDescriptor(navigator,'clipboard');
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.__copieRecette=t;}}});
  });
  await expect(parent.locator('#copier')).toBeVisible();
  await parent.locator('#copier').click();
  await expect(parent.locator('#copie-ok')).toContainText('Consignes complètes copiées');
  const copie = await parent.locator('body').evaluate(() => ({texte:window.__copieRecette,complet:window.__consignes.messageComplet()}));
  expect(copie.texte).toBe(copie.complet);
  expect(copie.texte).toContain('Q|question|bonne réponse');
  expect(copie.texte).toContain('Tutoie l’apprenant enfant ou adolescent.');
  await parent.locator('body').evaluate(() => {
    const commande = document.execCommand;
    window.__restaurerCopie = () => { document.execCommand=commande; if (window.__descripteurCopie) Object.defineProperty(navigator,'clipboard',window.__descripteurCopie); else delete navigator.clipboard; };
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('refus');}}});
    document.execCommand=()=>false;
  });
  await parent.locator('#copier').click();
  await expect(parent.locator('#texte-consignes')).toBeVisible();
  await expect(parent.locator('#texte-consignes')).toHaveValue(copie.complet);
  await parent.locator('body').evaluate(() => window.__restaurerCopie());
  const telechargement = page.waitForEvent('download');
  await parent.locator('#fichiers-lecon a').click();
  const fichier = await telechargement;
  expect(fichier.suggestedFilename()).toBe('lecon-1.jpg');
  expect(await fichier.failure()).toBeNull();
  await expect(parent.locator('#precedent')).toHaveText('← Retour au choix de la méthode');
  await parent.locator('#precedent').click();
  await expect(parent.locator('#choix-methodes')).toBeVisible();
  await expect(parent.locator('#total-photos')).toHaveText('1 photo ajoutée');
  await expect(parent.locator('#precedent')).toHaveText('← Retour aux leçons');
  await parent.locator('#precedent').click();
  await expect(parent.locator('#g-vignettes img')).toBeVisible();
  await parent.locator('#suivant').click();
  await parent.locator('#choisir-site').click();
  await verifierLargeurs(page);
  await capture('08-autre-ia');
  await parent.locator('#secours summary').click();
  await importer(page, [entete, ...lignes].join('\n'));
  const succes = parent.locator('#resultat .ok');
  await expect(succes).toContainText('5 questions');
  await expect(succes).toContainText('Le quiz de Camille est prêt');
  await expect(succes.locator('.resume')).toContainText('Maths');
  await expect(parent.locator('#progression .fait')).toHaveText(['✓', '✓', '✓']);
  await expect(parent.locator('#progression [aria-current]')).toHaveCount(0);
  await capture('court-3');
  await succes.getByText('Envoyer le lien à mon enfant').click();
  await expect(succes).toContainText('Lien copié');
  const lien = await page.evaluate(() => window.lienCopie);
  expect(lien).not.toMatch(/parent|#i=|apercu/);
  await verifierLargeurs(page);
  await succes.locator('.principal').evaluate(b => b.scrollIntoView({block:'center'}));
  await capture('09-partage');
  await page.evaluate(() => Object.defineProperty(navigator, 'share', {
    configurable: true, value: async data => { window.partage = data.url; }
  }));
  await succes.getByText('Envoyer le lien à mon enfant').click();
  await expect(succes).toContainText('Vérifiez dans votre messagerie');
  expect(await page.evaluate(() => window.partage)).toBe(lien);
  await page.goto(lien);
  const carte = cadre(page).locator('a.card').filter({ hasText: titre });
  await expect(carte).toBeVisible();
  await verifierLargeurs(page);
  await expect(cadre(page).locator('#foot')).toHaveCount(0);
  if (process.env.SQ_UX) {
    await cadre(page).locator('.salut .mascotte').evaluate(async el => {
      const img = new Image();
      img.src = getComputedStyle(el).backgroundImage.slice(5, -2);
      await img.decode();
    });
  }
  await capture('10-11-revisions');
  await carte.click();
  await expect(cadre(page).getByRole('button', {name:/Commencer le quiz/})).toBeVisible();
  await capture('12-debut');
  await jouerFormes(page, false, capture);
  await capture('13-bilan');
  await expect.poll(famille.parties).toBe(1);
  await page.goto(famille.parent);
  await expect(cadre(page).locator('#contenu')).toContainText(titre);
  if (capturePlaquette) {
    await expect.poll(() => page.locator('#demarrage').evaluate(el => getComputedStyle(el).opacity)).toBe('0');
  }
  await capture('14-progres');
  if (capturePlaquette) {
    const { imprimer } = require('../../echanges/communication/plaquette-001/imprimer.cjs');
    const pdf = test.info().outputPath('SoccaQuiz-fonctionnalites-A4.pdf');
    await imprimer(browser, pathPlaquette.join(capturePlaquette,'14-progres.png'), pdf);
    await test.info().attach('SoccaQuiz-fonctionnalites-A4.pdf',{path:pdf,contentType:'application/pdf'});
  }
});

test('SQ-ACC-001 · accès parent et persistance de l’appareil autorisé', async ({ page, famille }) => {
  await page.goto(famille.parent);
  await expect(page.locator('#msg')).toContainText(/lien d.invitation/i);
  await expect(page.locator('iframe.page')).toHaveCount(0);

  await page.getByRole('textbox', { name: /Lien ou code d.invitation/ }).fill(famille.invitation);
  await page.getByRole('button', { name: 'Ouvrir', exact: true }).click();
  await expect(cadre(page).getByRole('tab', { name: 'Résultats' })).toBeVisible();
  await expect(page).not.toHaveURL(/#i=/);
  await fermerConseilInstallation(page);
  await page.reload();
  await expect(cadre(page).getByText(/Aucune partie enregistrée/)).toBeVisible();
});


test('QUOTAS-001 · données parent demandées uniquement dans leur onglet', async ({ page, famille }) => {
  await creerQuiz(page, famille);
  const actions = [];
  const action = r => r.method() === 'POST' && new URL(r.url()).pathname === '/exec' && r.postDataJSON()?.api === 'parent' ? r.postDataJSON().action : null;
  const nombre = a => actions.filter(x => x === a).length;
  page.on('request', r => { const a = action(r); if (a) actions.push(a); });
  await page.goto(famille.parent);
  const c = cadre(page);
  await expect(c.getByText(/Aucune partie enregistrée/)).toBeVisible();
  await expect.poll(() => nombre('apiSignalements')).toBe(1);
  await expect.poll(() => nombre('apiLister')).toBe(1);
  expect(nombre('apiFiltreQuiz')).toBe(0);
  expect(nombre('apiAppareils')).toBe(0);
  expect(nombre('page')).toBe(1);
  const initial = actions.length;

  await c.getByRole('tab', { name: /^Quiz/ }).click();
  await expect(c.locator('#liste-quiz')).toContainText(titre);
  await expect.poll(() => c.locator('body').evaluate(() => !!window.FILTRE)).toBe(true);
  expect(nombre('apiFiltreQuiz')).toBe(1);
  expect(nombre('apiAppareils')).toBe(0);

  await c.getByRole('tab', { name: 'Réglages' }).click();
  await expect(c.locator('#parents [data-inviter="parent"]')).toBeVisible();
  expect(nombre('apiAppareils')).toBe(1);
  await c.getByRole('tab', { name: 'Résultats' }).click();
  await c.getByRole('tab', { name: /^Quiz/ }).click();
  await c.getByRole('tab', { name: 'Réglages' }).click();
  expect(nombre('apiFiltreQuiz')).toBe(1);
  expect(nombre('apiAppareils')).toBe(1);
  expect(nombre('apiSignalements')).toBe(1);
  console.log('MESURE_PARENT_NAVIGATEUR ' + JSON.stringify({ ouverture: initial, parcours: actions.length, actions }));
});


test('QUOTAS-001 · accès direct et reprise après échec des appareils', async ({ page, famille }) => {
  await creerQuiz(page, famille);
  let appareils = 0, filtres = 0;
  await page.route('**/exec**', async route => {
    const r = route.request();
    if (r.method() === 'POST' && new URL(r.url()).pathname === '/exec') {
      const o = r.postDataJSON();
      if (o?.api === 'parent' && o.action === 'apiAppareils' && ++appareils === 1) return route.abort('failed');
      if (o?.api === 'parent' && o.action === 'apiFiltreQuiz') filtres++;
    }
    return route.fallback();
  });
  await page.goto(famille.parent + '&recette=reglages#reglages');
  const c = cadre(page);
  await expect(c.getByRole('tab', { name: 'Réglages' })).toHaveAttribute('aria-selected', 'true');
  await expect(c.locator('#parents [data-reessayer-appareils]')).toBeVisible();
  expect(appareils).toBe(1);
  expect(filtres).toBe(0);
  await c.locator('#parents [data-reessayer-appareils]').click();
  await expect(c.locator('#parents [data-inviter="parent"]')).toBeVisible();
  expect(appareils).toBe(2);

  await page.goto(famille.parent + '&recette=quiz#quiz');
  await expect(c.getByRole('tab', { name: /^Quiz/ })).toHaveAttribute('aria-selected', 'true');
  await expect.poll(() => c.locator('body').evaluate(() => !!window.FILTRE)).toBe(true);
  expect(filtres).toBe(1);
  expect(appareils).toBe(2);
});

test('SQ-QUI-001 · rejette le texte libre et accepte une leçon courte', async ({ page, famille }) => {
  await ouvrirImport(page, famille);
  await importer(page, 'Voici une leçon sans question à importer.');
  await expect(cadre(page).locator('#resultat .ko')).toContainText(/ne trouve pas le quiz dans ce texte/i);
  await expect(cadre(page).locator('#resultat .ok')).toHaveCount(0);

  await importer(page, [entete, lignes[0]].join('\n'));
  await expect(cadre(page).locator('#resultat .ok')).toContainText(/1 question/);
  await page.goto(famille.enfant);
  await expect(cadre(page).getByText(titre, { exact: true })).toBeVisible();
});

test('SQ-QUI-002/005 · import, filtre et persistance du quiz', async ({ page, famille }) => {
  await creerQuiz(page, famille);
  await page.goto(famille.enfant);
  const accueil = cadre(page);
  const recherche = accueil.getByRole('searchbox', { name: 'Chercher un quiz' });
  await recherche.fill('zzrecetteaucun');
  await expect(accueil.getByText('Aucun quiz ne correspond à ta recherche.')).toBeVisible();
  await recherche.fill('formes');
  await expect(accueil.locator('a.card')).toHaveCount(1);
  await expect(accueil.locator('a.card')).toContainText(titre);
  await page.reload();
  await expect(accueil.locator('a.card').filter({ hasText: titre })).toBeVisible();
});

test('SQ-RES-002 / A-001 · aperçu parent sans résultat ni badge, partie enfant comptée', async ({ page, famille }) => {
  await creerQuiz(page, famille);
  await page.goto(famille.parent);
  const parent = cadre(page);
  await expect(parent.getByText(/Aucune partie enregistrée/)).toBeVisible();
  await parent.getByRole('tab', { name: /^Quiz/ }).click();
  const bilan = parent.getByRole('row').filter({ hasText: titre });
  const envois = [];
  page.on('request', request => {
    if (request.method() === 'POST' && /enregistrer|signaler/.test(request.postData() || '')) {
      envois.push(request.url());
    }
  });
  const adresseParent = page.url();
  await bilan.getByRole('button', { name: 'Tester' }).click();
  const apercu = parent.frameLocator('dialog iframe');
  await jouerFormes(page, false, undefined, apercu);
  await expect(page).toHaveURL(adresseParent);
  await expect(apercu.locator('.bp-nouveau')).toHaveCount(0);
  await parent.getByRole('button', { name: 'Fermer l’aperçu' }).click();
  expect(envois).toHaveLength(0);
  expect(await famille.parties()).toBe(0);

  await page.goto(famille.parent);
  await expect(parent.getByText(/Aucune partie enregistrée/)).toBeVisible();
  await page.goto(famille.enfant);
  await cadre(page).locator('a.card').filter({ hasText: titre }).click();
  await jouerFormes(page);
  await expect(cadre(page).locator('.bp-nouveau')).toContainText('Nouveau badge gagné');
  await expect.poll(famille.parties).toBe(1);
  await page.goto(famille.parent);
  await expect(parent.locator('.kpi').filter({ hasText: 'parties terminées' }).locator('.v')).toHaveText('1');
  expect(await famille.parties()).toBe(1);
});

test('SQ-JEU-001 / SQ-PED-001 · progression sur deux parties et révision de la seule erreur', async ({ page, famille }) => {
  await creerQuiz(page, famille);
  await page.goto(famille.enfant);
  const quiz = cadre(page);
  await quiz.locator('a.card').filter({ hasText: titre }).click();
  await jouerFormes(page);
  await expect.poll(famille.parties).toBe(1);
  await page.goto(famille.enfant);
  await quiz.locator('a.card').filter({ hasText: titre }).click();
  const questionRatee = await jouerFormes(page, true);
  await expect(quiz.locator('.bp-nouveau')).toHaveCount(0);
  await quiz.getByRole('button', { name: /Refaire mes erreurs \(1\)/ }).click();
  await expect(quiz.locator('.counter')).toHaveText('Question 1 / 1');
  await expect(quiz.locator('.question-text')).toHaveText(questionRatee);
  await expect.poll(famille.parties).toBe(2);

  await page.goto(famille.parent);
  const parent = cadre(page);
  const bilanQuiz = parent.getByRole('row').filter({ hasText: titre }).filter({ hasText: '80 %' });
  const cellules = bilanQuiz.locator('td');
  await expect(cellules.nth(1)).toHaveText('2');
  await expect(cellules.nth(2)).toHaveText('100 %');
  await expect(cellules.nth(3)).toHaveText('80 %');
  await expect(cellules.nth(4)).toHaveText('90 %');
  await expect(parent.locator('.niv-barre [title="Acquis : 1"]')).toBeVisible();
  const sessions = parent.locator('.sess').filter({ hasText: titre });
  await expect(sessions).toHaveCount(2);
  await expect(sessions.first().locator('.sess-h .pill')).toHaveText('4/5');
  const session = sessions.filter({ has: parent.getByRole('button', { name: /4\/5/ }) });
  const bouton = session.getByRole('button', { name: /4\/5/ });
  await expect(bouton).toHaveAttribute('aria-expanded', 'false');
  await bouton.click();
  await expect(bouton).toHaveAttribute('aria-expanded', 'true');
  const erreur = session.locator('.det .q');
  const bonneReponse = formes.find(([enonce]) => enonce === questionRatee)[1];
  await expect(erreur).toHaveCount(1);
  await expect(erreur).toContainText(questionRatee);
  await expect(erreur.locator('.ko')).toContainText(bonneReponse === 'Vrai' ? 'Faux' : 'Vrai');
  await expect(erreur.locator('.okc')).toContainText(bonneReponse);
  await bouton.click();
  await expect(session.locator('.det')).toHaveCount(0);
});

test('Réglages parent · suivi, compte et partage sans accès direct au site enfant', async ({ page, famille }) => {
  await page.goto(famille.invitation);
  await fermerConseilInstallation(page);
  const parent = cadre(page);
  await expect(parent.locator('.titre-page select')).toBeVisible();
  await expect(parent.locator('.titre-page select option:checked')).toHaveText('Camille');
  await expect(parent.locator('#lien-enfant')).toHaveCount(0);
  await parent.getByRole('tab', { name: /Réglages/ }).click();
  await expect(parent.locator('#box-compte-parent')).toBeVisible();
  await expect(parent.locator('#copier-lien')).toBeVisible();
  await expect(parent.locator('#p-reglages').getByLabel('Classe ou niveau')).toBeVisible();
  await parent.locator('#p-reglages .sommaire a[href="#g-soccaquiz"]').click();
  await parent.locator('#p-reglages details.avance summary').click();
  await expect(parent.locator('#adresses a').filter({ hasText: /Site de Camille/ })).toHaveCount(0);
});

test('SQ-PRO-002 · la classe choisie persiste dans les réglages', async ({ page, famille }) => {
  await page.goto(famille.invitation);
  await fermerConseilInstallation(page);
  const parent = cadre(page);
  await parent.getByRole('tab', { name: /Réglages/ }).click();
  const classe = parent.locator('#choix-classe');
  await classe.selectOption('CM2');
  await expect(classe.locator('option[selected]')).toHaveAttribute('value', 'CM2');
  await expect(classe).toBeEnabled();
  await page.goto(famille.parent);
  await parent.getByRole('tab', { name: /Réglages/ }).click();
  await expect(classe).toHaveValue('CM2');
});

test('SQ-PRO-001 · créer, basculer et renommer sans mélanger les quiz', async ({ page, famille }) => {
  await creerQuiz(page, famille);
  await page.goto(famille.parent);
  const parent = cadre(page);
  const nomAffiche = parent.locator('#choix-suivi select option:checked');
  const reglages = parent.getByRole('tab', { name: /Réglages/ });
  await reglages.click();
  await parent.getByPlaceholder('Prénom', { exact: true }).fill('Robin');
  await parent.locator('#nouvel-classe').selectOption('adulte');
  await expect(parent.getByRole('button', { name: 'Ajouter un profil adulte' })).toBeVisible();
  await parent.locator('#nouvel-classe').selectOption('CE2');
  await parent.getByRole('button', { name: 'Ajouter un enfant' }).click();
  await parent.locator('#choix-suivi select').selectOption({ label: 'Robin' });
  await expect(nomAffiche).toHaveText('Robin');
  await parent.getByRole('tab', { name: /^Quiz/ }).click();
  await expect(parent.locator('#liste-quiz')).not.toContainText(titre);

  await reglages.click();
  await parent.getByLabel('Nouveau prénom :').fill('Nino');
  await parent.locator('#renommer-go').click();
  await expect(nomAffiche).toHaveText('Nino');
  await page.reload();
  await expect(nomAffiche).toHaveText('Nino');

  await parent.locator('#choix-suivi select').selectOption({ label: 'Camille' });
  await expect(nomAffiche).toContainText('Camille');
  await parent.getByRole('tab', { name: /^Quiz/ }).click();
  await expect(parent.locator('#liste-quiz')).toContainText(titre);
});

test('SQ-PRO-003 · changer de profil quand le site est lui-même dans un cadre isolé (émulateur de téléphone)', async ({ page, famille }) => {
  // l'émulateur est une page d'ordinateur ; en mode mobile, Playwright réduit à tort le cadre d'un autre site
  test.skip(test.info().project.use.isMobile, 'émulateur ouvert sur ordinateur');
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  const src = famille.invitation.replace(/&/g, '&amp;');
  await page.route('http://emulateur.test/', r => r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta name="viewport" content="width=device-width"><iframe id="telephone" sandbox="allow-scripts allow-same-origin allow-forms" style="width:390px;height:760px" src="${src}"></iframe>` }));
  await page.goto('http://emulateur.test/');
  const parent = page.frameLocator('#telephone').frameLocator('iframe.page').last();
  await expect(parent.locator('#choix-suivi select')).toBeVisible();
  await parent.getByRole('tab', { name: /Réglages/ }).click();
  await parent.getByPlaceholder('Prénom', { exact: true }).fill('Robin');
  await parent.locator('#nouvel-classe').selectOption('CE2');
  await parent.getByRole('button', { name: 'Ajouter un enfant' }).click();
  await parent.locator('#choix-suivi select').selectOption({ label: 'Robin' });
  await expect(parent.locator('#choix-suivi select option:checked')).toHaveText('Robin');
  await expect(parent.locator('#uq-erreur')).toHaveCount(0);
  expect(page.url()).toBe('http://emulateur.test/');
  expect(erreurs).toEqual([]);
});

test('SQ-JEU-002 · saisie vide, casse, espaces, variante, erreur et suivi filtré par matière et période', async ({ page, famille }) => {
  const titreSaisie = 'Recette Playwright — réponses saisies';
  const questions = [
    { question: 'Quel animal miaule ?', ligne: 'chat;le chat', saisie: '  LE CHAT  ', acceptee: true, explication: 'Le chat miaule.' },
    { question: 'Quel animal aboie ?', ligne: 'chien', saisie: 'CHIEN', acceptee: true, explication: 'Le chien aboie.' },
    { question: 'Quel animal hennit ?', ligne: 'cheval', saisie: 'mouton', acceptee: false, explication: 'Le cheval hennit.' },
  ];
  await ouvrirImport(page, famille);
  await importer(page, [
    `T|${titreSaisie}|Identifier des animaux|sciences|🐾|⭐`,
    ...questions.map(q => `S|${q.question}|${q.ligne}|${q.explication}`),
  ].join('\n'));
  await expect(cadre(page).locator('#resultat .ok')).toContainText('3 questions');
  await importer(page, [entete, ...lignes].join('\n'));
  await expect(cadre(page).locator('#resultat .ok')).toContainText('5 questions');

  await page.goto(famille.enfant);
  const quiz = cadre(page);
  await quiz.locator('a.card').filter({ hasText: titreSaisie }).click();
  await quiz.getByRole('button', { name: /Costaud/ }).click();
  await quiz.getByRole('button', { name: /Commencer le quiz/ }).click();
  const champ = quiz.locator('#ans-input');
  await quiz.getByRole('button', { name: /Valider/ }).click();
  await expect(champ).toBeEnabled();
  await expect(quiz.locator('.score-badge')).toContainText('0 pt');
  await expect(quiz.locator('.explanation')).toHaveCount(0);

  const posees = new Set();
  for (let index = 0; index < questions.length; index++) {
    await expect(quiz.locator('.counter')).toHaveText(`Question ${index + 1} / 3`);
    const texte = (await quiz.locator('.question-text').innerText()).trim();
    const question = questions.find(q => q.question === texte);
    expect(question, texte).toBeDefined();
    expect(posees.has(texte), texte).toBe(false);
    posees.add(texte);
    await champ.fill(question.saisie);
    await quiz.getByRole('button', { name: /Valider/ }).click();
    await expect(champ).toHaveClass(new RegExp(question.acceptee ? '\\bok\\b' : '\\bko\\b'));
    await expect(quiz.locator('.explanation')).toContainText(question.explication);
    await quiz.locator('.next-btn').click();
  }
  await expect(quiz.locator('.result-score')).toHaveText('2/3');
  await expect.poll(famille.parties).toBe(1);
  await page.goto(famille.enfant);
  await quiz.locator('a.card').filter({ hasText: titre }).click();
  await jouerFormes(page);
  await expect.poll(famille.parties).toBe(2);

  await page.goto(famille.parent);
  const parent = cadre(page);
  const periode = parent.getByLabel('Période :');
  await periode.selectOption({ label: "Aujourd'hui" });
  const matiere = parent.getByRole('tabpanel', { name: 'Résultats' }).getByLabel('Matière :');
  const parties = parent.locator('.sess-h');
  const indicateur = libelle => parent.locator('.kpi').filter({ hasText: libelle }).locator('.v');

  for (const [choix, total, pourcentage, titreVisible, titreMasque] of [
    ['sciences', '3', '67 %', titreSaisie, titre],
    ['maths', '5', '100 %', titre, titreSaisie],
  ]) {
    await matiere.selectOption(choix);
    await expect(indicateur('parties terminées')).toHaveText('1');
    await expect(indicateur('questions répondues')).toHaveText(total);
    await expect(indicateur('de bonnes réponses')).toHaveText(pourcentage);
    await expect(parties.filter({ hasText: titreVisible })).toBeVisible();
    await expect(parties.filter({ hasText: titreMasque })).toHaveCount(0);
  }

  await matiere.selectOption('');
  await expect(indicateur('parties terminées')).toHaveText('2');
  await expect(indicateur('questions répondues')).toHaveText('8');
  await expect(indicateur('de bonnes réponses')).toHaveText('88 %');
  await expect(parties).toHaveCount(2);

  const aujourdhui = await page.evaluate(() => Date.now());
  const jour = 24 * 60 * 60 * 1000;
  const vide = parent.getByText('Aucune partie sur cette période / ce filtre.');
  await page.clock.setFixedTime(aujourdhui + 8 * jour);
  // Changer le filtre déclenche le recalcul avec la date simulée.
  for (const valeur of ['7', 'j']) {
    await periode.selectOption(valeur);
    await expect(vide).toBeVisible();
    await expect(parties).toHaveCount(0);
  }
  await periode.selectOption('30');
  await expect(parties).toHaveCount(2);
  await expect(indicateur('de bonnes réponses')).toHaveText('88 %');

  await page.clock.setFixedTime(aujourdhui + 31 * jour);
  await periode.selectOption('90');
  await expect(parties).toHaveCount(2);
  await periode.selectOption('30');
  await expect(vide).toBeVisible();
  await periode.selectOption('0');
  await expect(parties).toHaveCount(2);
  await expect(indicateur('questions répondues')).toHaveText('8');
});

test('QCM, vrai/faux et réponse numérique avec tolérance dans la même partie', async ({ page, famille }) => {
  const titreMixte = 'Recette Playwright — quiz mixte';
  const qcm = 'Quel quadrilatère a quatre angles droits et quatre côtés égaux ?';
  const nombre = 'Donne une valeur approchée de √2.';
  const vraiFaux = 'Un triangle possède trois sommets.';
  await ouvrirImport(page, famille);
  await importer(page, [
    `T|${titreMixte}|Réviser les formes et les nombres|maths|🔷|⭐`,
    `Q|${qcm}|Carré|Losange|Trapèze|exp=Le carré possède quatre côtés égaux et quatre angles droits.`,
    `N|${nombre}|1,414|0,01|La racine carrée de deux vaut environ 1,414.`,
    `V|${vraiFaux}|V|Un triangle a bien trois sommets.|`,
  ].join('\n'));
  await expect(cadre(page).locator('#resultat .ok')).toContainText('3 questions');

  await page.goto(famille.enfant);
  const quiz = cadre(page);
  await quiz.locator('a.card').filter({ hasText: titreMixte }).click();
  await quiz.getByRole('button', { name: /Moyen/ }).click();
  await quiz.getByRole('button', { name: /Commencer le quiz/ }).click();

  const attendues = new Set([qcm, nombre, vraiFaux]);
  for (let index = 0; index < 3; index++) {
    await expect(quiz.locator('.counter')).toHaveText(`Question ${index + 1} / 3`);
    const texte = (await quiz.locator('.question-text').innerText()).trim();
    expect(attendues.delete(texte), texte).toBe(true);
    if (texte === nombre) {
      await quiz.locator('#ans-input').fill('1,42');
      await quiz.getByRole('button', { name: /Valider/ }).click();
      await expect(quiz.locator('#ans-input')).toHaveClass(/\bok\b/);
      await expect(quiz.locator('.explanation')).toContainText('1,414');
    } else {
      const estQcm = texte === qcm;
      await expect(quiz.locator('.opt-btn')).toHaveCount(estQcm ? 3 : 2);
      const choix = estQcm ? 'Losange' : 'Vrai';
      await quiz.locator('.opt-btn').filter({ has: quiz.getByText(choix, { exact: true }) }).click();
      await expect(quiz.locator('.opt-btn.correct')).toContainText(estQcm ? 'Carré' : 'Vrai');
      if (estQcm) {
        await expect(quiz.locator('.opt-btn.wrong')).toContainText('Losange');
        await expect(quiz.locator('.explanation')).toContainText('quatre côtés égaux et quatre angles droits');
      }
    }
    await quiz.locator('.next-btn').click();
  }
  await expect(quiz.locator('.result-score')).toHaveText('2/3');
});

test('Annuler la sortie conserve la réponse, quitter abandonne la partie sans résultat', async ({ page, famille }) => {
  await creerQuiz(page, famille);
  await page.goto(famille.enfant);
  const quiz = cadre(page);
  const carte = quiz.locator('a.card').filter({ hasText: titre });
  await carte.click();
  await quiz.getByRole('button', { name: /Commencer le quiz/ }).click();
  const texte = (await quiz.locator('.question-text').innerText()).trim();
  const question = formes.find(([enonce]) => enonce === texte);
  expect(question, texte).toBeDefined();
  await quiz.locator('.opt-btn').filter({ has: quiz.getByText(question[1], { exact: true }) }).click();
  await quiz.locator('.next-btn').click();
  await expect(quiz.locator('.counter')).toHaveText('Question 2 / 5');

  const quitter = quiz.locator('.barre-quiz a.btn-myquiz');
  const dialogue = quiz.getByRole('alertdialog', { name: 'Quitter le quiz ?' });
  await quitter.click();
  await expect(dialogue).toBeVisible();
  await dialogue.getByRole('button', { name: 'Continuer', exact: true }).click();
  await expect(dialogue).toBeHidden();
  await expect(quiz.locator('.counter')).toHaveText('Question 2 / 5');
  await expect(quiz.locator('.score-badge')).toContainText('1 pt');

  await quitter.click();
  await dialogue.getByRole('button', { name: 'Quitter', exact: true }).click();
  await expect(carte).toBeVisible();
  expect(await famille.parties()).toBe(0);
  await page.goto(famille.parent);
  await expect(cadre(page).getByText(/Aucune partie enregistrée/)).toBeVisible();
});

test('Texte à trous, mots à toucher et remise en ordre avec corrections', async ({ page, famille }) => {
  const titreInteractif = 'Recette Playwright — grammaire interactive';
  const mots = 'Touche les deux verbes.';
  const ordre = 'Remets les mots dans l’ordre.';
  const textes = [
    `T|${titreInteractif}|Réviser la grammaire|francais|📘|⭐`,
    'G|Hier, il [jouait] et il [chantait;fredonnait].|Les deux verbes sont à l’imparfait.',
    `X|${mots}|Le chat *dort* et le chien *aboie*.|Dort et aboie sont les verbes conjugués.`,
    `O|${ordre}|Les enfants|jouent|dans la cour.|exp=`,
  ];
  await ouvrirImport(page, famille);
  await importer(page, textes.join('\n'));
  await expect(cadre(page).locator('#resultat .ok')).toContainText('3 questions');

  await page.goto(famille.enfant);
  const quiz = cadre(page);
  await quiz.locator('a.card').filter({ hasText: titreInteractif }).click();
  await quiz.getByRole('button', { name: /Costaud/ }).click();
  await quiz.getByRole('button', { name: /Commencer le quiz/ }).click();
  const attendues = new Set(['Complète.', mots, ordre]);
  const valider = quiz.getByRole('button', { name: /Valider/ });

  for (let index = 0; index < textes.length - 1; index++) {
    await expect(quiz.locator('.counter')).toHaveText(`Question ${index + 1} / 3`);
    const texte = (await quiz.locator('.question-text').innerText()).trim();
    expect(attendues.delete(texte), texte).toBe(true);
    if (texte === 'Complète.') {
      const premier = quiz.getByRole('textbox', { name: 'Trou 1' });
      const second = quiz.getByRole('textbox', { name: 'Trou 2' });
      await premier.fill('jouait');
      await valider.click();
      await expect(second).toBeFocused();
      await expect(quiz.locator('.explanation')).toHaveCount(0);
      await second.fill('fredonnait');
      await valider.click();
      await expect(quiz.locator('.ex-mot.ok')).toHaveCount(2);
      await expect(quiz.locator('.explanation')).toContainText('Les deux verbes sont à l’imparfait.');
    } else if (texte === mots) {
      await expect(quiz.getByRole('button', { name: 'Touche au moins un mot' })).toBeDisabled();
      await quiz.getByRole('button', { name: 'dort', exact: true }).click();
      await quiz.getByRole('button', { name: 'chat', exact: true }).click();
      await valider.click();
      await expect(quiz.locator('.ex-motbtn.ok')).toContainText('dort');
      await expect(quiz.locator('.ex-motbtn.ko')).toContainText('chat');
      await expect(quiz.locator('.ex-motbtn.manque')).toContainText('aboie');
      await expect(quiz.locator('.explanation')).toContainText('Dort et aboie sont les verbes conjugués.');
    } else {
      const mauvaisDepart = quiz.getByRole('button', { name: 'jouent', exact: true });
      await mauvaisDepart.click();
      await quiz.locator('.ex-ligne.ordre').getByRole('button', { name: 'jouent', exact: true }).click();
      await expect(quiz.locator('.ex-ligne.ordre button')).toHaveCount(0);
      for (const element of ['Les enfants', 'jouent', 'dans la cour.']) {
        await quiz.getByRole('button', { name: element, exact: true }).click();
      }
      await valider.click();
      await expect(quiz.locator('.ex-ligne.ordre .ok')).toHaveCount(3);
    }
    await quiz.locator('.next-btn').click();
  }
  await expect(quiz.locator('.result-score')).toHaveText('2/3');
});

test('Association et classement avec modification des choix et correction', async ({ page, famille }) => {
  const titreInteractif = 'Recette Playwright — mots et catégories';
  const associer = 'Associe chaque mot anglais à sa traduction.';
  const classer = 'Classe les noms et les verbes.';
  const vraiFaux = 'Une phrase se termine par un signe de ponctuation.';
  await ouvrirImport(page, famille);
  await importer(page, [
    `T|${titreInteractif}|Réviser le vocabulaire|francais|📘|⭐`,
    `A|${associer}|dog=chien|house=maison|tree=arbre`,
    `C|${classer}|Noms: chat;maison|Verbes: courir;lire`,
    `V|${vraiFaux}|V|Un point peut terminer une phrase.|`,
  ].join('\n'));
  await expect(cadre(page).locator('#resultat .ok')).toContainText('3 questions');

  await page.goto(famille.enfant);
  const quiz = cadre(page);
  await quiz.locator('a.card').filter({ hasText: titreInteractif }).click();
  await quiz.getByRole('button', { name: /Commencer le quiz/ }).click();
  const attendues = new Set([associer, classer, vraiFaux]);
  const bouton = nom => quiz.getByRole('button', { name: nom, exact: true });
  const valider = quiz.getByRole('button', { name: /Valider/ });

  for (let index = 0; index < 3; index++) {
    await expect(quiz.locator('.counter')).toHaveText(`Question ${index + 1} / 3`);
    const texte = (await quiz.locator('.question-text').innerText()).trim();
    expect(attendues.delete(texte), texte).toBe(true);
    if (texte === associer) {
      await expect(quiz.getByRole('button', { name: 'Encore 3 paires à former' })).toBeDisabled();
      await bouton('dog').click();
      await bouton('maison').click();
      await expect(quiz.locator('.ex-paires .pose')).toHaveCount(2);

      // Reprendre une traduction déjà liée, puis compléter les deux autres paires.
      await quiz.locator('.ex-paires .pose').filter({ hasText: 'maison' }).click();
      await bouton('house').click();
      await bouton('dog').click();
      await bouton('chien').click();
      await bouton('tree').click();
      await bouton('arbre').click();
      await valider.click();
      await expect(quiz.locator('.ex-paires .ok')).toHaveCount(6);
    } else if (texte === classer) {
      await expect(quiz.locator('.ex-valider')).toBeDisabled();
      const rangerDans = categorie => bouton(`Ranger dans « ${categorie} »`).click();
      await bouton('chat').click();
      await rangerDans('Verbes');
      await quiz.locator('.ex-case').filter({ hasText: 'Verbes' }).getByRole('button', { name: 'chat', exact: true }).click();
      await rangerDans('Noms');
      for (const [mot, categorie] of [['maison', 'Verbes'], ['courir', 'Verbes'], ['lire', 'Verbes']]) {
        await bouton(mot).click();
        await rangerDans(categorie);
      }
      await valider.click();
      await expect(quiz.locator('.ex-cases .ok')).toHaveCount(3);
      await expect(quiz.locator('.ex-cases .ko')).toContainText('maison');
      await expect(quiz.locator('.explanation')).toContainText('Noms : chat, maison');
    } else {
      await quiz.locator('.opt-btn').filter({ has: quiz.getByText('Vrai', { exact: true }) }).click();
      await expect(quiz.locator('.opt-btn.correct')).toContainText('Vrai');
    }
    await quiz.locator('.next-btn').click();
  }
  await expect(quiz.locator('.result-score')).toHaveText('2/3');
});

test('Schéma de la bibliothèque : zone à toucher, légendes et rejet d’une zone inconnue', async ({ page, famille, hasTouch }) => {
  const titreSchema = 'Recette Playwright — cellule animale';
  const toucher = 'Touche le noyau.';
  const legender = 'Légende les deux structures.';
  const vraiFaux = 'Une cellule animale possède une membrane.';
  await ouvrirImport(page, famille);
  await importer(page, [
    `T|${titreSchema}|Observer la cellule animale|sciences|🔬|⭐`,
    'F|cellule|bibli:cellule-animale',
    `Z|${toucher}|noyau|Le noyau est la grande zone ronde du schéma.|sch=cellule`,
    `E|${legender}|noyau=Noyau|mitochondrie=Mitochondrie|Chaque étiquette identifie une structure de la cellule.|sch=cellule`,
    'Z|Touche le chloroplaste.|chloroplaste|Cette zone ne figure pas sur ce schéma.|sch=cellule',
    `V|${vraiFaux}|V|La membrane délimite la cellule.|`,
  ].join('\n'));
  await expect(cadre(page).locator('#resultat .ok')).toContainText('3 questions');

  await page.goto(famille.enfant);
  const quiz = cadre(page);
  await quiz.locator('a.card').filter({ hasText: titreSchema }).click();
  await quiz.getByRole('button', { name: /Moyen/ }).click();
  await quiz.getByRole('button', { name: /Commencer le quiz/ }).click();

  const attendues = new Set([toucher, legender, vraiFaux]);
  const schema = quiz.locator('.ex-schema svg');
  const noyau = schema.locator('#noyau');
  const mitochondrie = schema.locator('#mitochondrie');
  for (let index = 0; index < 3; index++) {
    await expect(quiz.locator('.counter')).toHaveText(`Question ${index + 1} / 3`);
    const texte = (await quiz.locator('.question-text').innerText()).trim();
    expect(attendues.delete(texte), texte).toBe(true);
    if (texte === toucher) {
      await expect(noyau).toBeVisible();
      await captureEcranPlaquette(page,'15-schema-zone');
      if (hasTouch) await mitochondrie.tap();
      else {
        await expect(mitochondrie).toHaveAttribute('role', 'button');
        await expect(mitochondrie).toHaveAttribute('aria-label', /^Zone \d+$/);
        await mitochondrie.focus();
        await expect(mitochondrie).toBeFocused();
        await page.keyboard.press('Enter');
      }
      await expect(mitochondrie).toHaveClass(/\bko\b/);
      await expect(noyau).toHaveClass(/\bok\b/);
      await expect(quiz.locator('.explanation')).toContainText('Le noyau est la grande zone ronde du schéma.');
      await captureEcranPlaquette(page,'16-schema-correction');
    } else if (texte === legender) {
      await expect(quiz.locator('.ex-valider')).toBeDisabled();
      await captureEcranPlaquette(page,'17-schema-legendes');
      await quiz.getByRole('button', { name: 'Noyau', exact: true }).click();
      if (hasTouch) await noyau.tap();
      else {
        await noyau.focus();
        await page.keyboard.press('Space');
        await expect(noyau).toBeFocused();
      }
      await expect(noyau).toHaveClass(/\bpose\b/);
      await expect(quiz.locator('.ex-valider')).toBeDisabled();
      await quiz.getByRole('button', { name: 'Mitochondrie', exact: true }).click();
      if (hasTouch) await mitochondrie.tap();
      else {
        await mitochondrie.focus();
        await page.keyboard.press('Enter');
        await expect(mitochondrie).toBeFocused();
      }
      await quiz.getByRole('button', { name: /Valider/ }).click();
      await expect(schema.locator('.sq-pastille.ok')).toHaveCount(2);
      await expect(quiz.locator('.explanation')).toContainText('Chaque étiquette identifie une structure de la cellule.');
    } else {
      await quiz.locator('.opt-btn').filter({ has: quiz.getByText('Vrai', { exact: true }) }).click();
      await expect(quiz.locator('.opt-btn.correct')).toContainText('Vrai');
    }
    await quiz.locator('.next-btn').click();
  }
  await expect(quiz.locator('.result-score')).toHaveText('2/3');
});

test('Partager un quiz puis supprimer uniquement la copie en gardant son résultat', async ({ context, page, famille }) => {
  await creerQuiz(page, famille);
  await page.goto(famille.parent);
  const parent = cadre(page);
  await parent.getByRole('tab', { name: /Réglages/ }).click();
  await parent.getByPlaceholder('Prénom', { exact: true }).fill('Robin');
  await parent.locator('#nouvel-classe').selectOption('CE2');
  await parent.getByRole('button', { name: 'Ajouter un enfant' }).click();
  await expect(parent.locator('#choix-suivi select option').filter({ hasText: /^Robin$/ })).toHaveCount(1);

  await parent.getByRole('tab', { name: /^Quiz/ }).click();
  const ligne = parent.getByRole('row').filter({ hasText: titre });
  const partager = ligne.getByRole('button', { name: 'Partager', exact: true });
  const dialogue = parent.getByRole('dialog');
  for (const confirmation of ['Partagé avec Robin', 'Déjà présent chez Robin']) {
    await partager.click();
    await expect(dialogue.getByRole('checkbox', { name: /Robin/ })).toBeChecked();
    await dialogue.getByRole('button', { name: 'Partager', exact: true }).click();
    await expect(dialogue).toContainText(confirmation);
    await dialogue.getByRole('button', { name: 'OK', exact: true }).click();
  }
  await expect(ligne).toHaveCount(1);

  await parent.locator('#choix-suivi select').selectOption({ label: 'Robin' });
  await expect(parent.locator('#choix-suivi select option:checked')).toContainText('Robin');
  const adresseParentRobin = page.url();
  await expect(parent.getByText(/Aucune partie enregistrée/)).toBeVisible();
  await parent.getByRole('tab', { name: /^Quiz/ }).click();
  await expect(ligne).toHaveCount(1);

  await expect(parent.locator('#lien-enfant')).toHaveCount(0);
  const adresseEnfant = new URL(famille.enfant);
  adresseEnfant.searchParams.set('e', new URL(adresseParentRobin).searchParams.get('e'));
  const siteRobin = await context.newPage();
  await siteRobin.goto(adresseEnfant.href);
  const carte = cadre(siteRobin).locator('a.card').filter({ hasText: titre });
  await expect(carte).toHaveCount(1);
  await carte.click();
  const [enregistrement] = await Promise.all([
    siteRobin.waitForResponse(reponse => {
      const requete = reponse.request();
      return requete.method() === 'POST' && requete.postDataJSON()?.api === 'enregistrer';
    }),
    jouerFormes(siteRobin),
  ]);
  expect(enregistrement.ok()).toBe(true);
  await siteRobin.close();

  await page.goto(adresseParentRobin);
  const nombreParties = parent.locator('.kpi').filter({ hasText: 'parties terminées' }).locator('.v');
  await expect(nombreParties).toHaveText('1');

  await parent.getByRole('tab', { name: /^Quiz/ }).click();
  const supprimer = ligne.getByRole('button', { name: 'Supprimer', exact: true });
  await supprimer.click();
  await expect(dialogue).toContainText('Supprimer ce quiz ?');
  await expect(dialogue).toContainText(titre);
  await dialogue.getByRole('button', { name: 'Annuler', exact: true }).click();
  await expect(dialogue).toHaveCount(0);
  await expect(ligne).toHaveCount(1);

  await supprimer.click();
  await dialogue.getByRole('button', { name: 'Supprimer', exact: true }).click();
  await expect(ligne).toHaveCount(0);
  await page.reload();
  await expect(nombreParties).toHaveText('1');
  await parent.getByRole('tab', { name: /^Quiz/ }).click();
  await expect(parent.locator('#liste-quiz').getByRole('row').filter({ hasText: 'Les capitales' })).toBeVisible();
  await expect(ligne).toHaveCount(0);

  await page.goto(adresseEnfant.href);
  await expect(cadre(page).locator('a.card').filter({ hasText: 'Les capitales' })).toBeVisible();
  await expect(cadre(page).locator('a.card').filter({ hasText: titre })).toHaveCount(0);

  await page.goto(famille.parent);
  await expect(parent.locator('#choix-suivi select option:checked')).toContainText('Camille');
  await expect(parent.getByText(/Aucune partie enregistrée/)).toBeVisible();
  await parent.getByRole('tab', { name: /^Quiz/ }).click();
  await expect(ligne).toHaveCount(1);
});

test('Une révision réussie est comptée dans le suivi sans débloquer de badge', async ({ page, famille }) => {
  await creerQuiz(page, famille);
  await page.goto(famille.enfant);
  const quiz = cadre(page);
  await quiz.locator('a.card').filter({ hasText: titre }).click();
  const questionRatee = await jouerFormes(page, true);
  await expect.poll(famille.parties).toBe(1);

  await quiz.getByRole('button', { name: /Refaire mes erreurs \(1\)/ }).click();
  await expect(quiz.locator('.counter')).toHaveText('Question 1 / 1');
  await expect(quiz.locator('.question-text')).toHaveText(questionRatee);
  const reponse = formes.find(([enonce]) => enonce === questionRatee)[1];
  await quiz.locator('.opt-btn').filter({ has: quiz.getByText(reponse, { exact: true }) }).click();
  const [enregistrement] = await Promise.all([
    page.waitForRequest(requete => requete.method() === 'POST' && requete.postDataJSON()?.api === 'enregistrer'),
    quiz.locator('.next-btn').click(),
  ]);
  expect(JSON.parse(enregistrement.postDataJSON().d)).toMatchObject({ mode: 'erreurs', score: 1, total: 1 });
  await expect(quiz.locator('.result-score')).toHaveText('1/1');
  await expect(quiz.locator('.bp-nouveau')).toHaveCount(0);
  await expect(quiz.locator(`a.bp-badge.verrou[aria-label^="« ${titre} »"]`)).toHaveCount(1);
  await expect.poll(famille.parties).toBe(2);

  await page.goto(famille.parent);
  const parent = cadre(page);
  const indicateur = libelle => parent.locator('.kpi').filter({ hasText: libelle }).locator('.v');
  await expect(indicateur('parties terminées')).toHaveText('2');
  await expect(indicateur('questions répondues')).toHaveText('6');
  await expect(indicateur('de bonnes réponses')).toHaveText('83 %');
  const scores = parent.locator('.sess').filter({ hasText: titre }).locator('.sess-h .pill');
  await expect(scores).toHaveText(['1/1', '4/5']);
});

for (const [scenario, fermerOnglet] of [
  ['au retour du réseau sans fermer l’onglet', false],
  ['en rouvrant le quiz après avoir fermé l’onglet hors connexion', true],
]) {
  test(`Une partie hors connexion est synchronisée une seule fois ${scenario}`, async ({ context, page, famille }) => {
    await creerQuiz(page, famille);
    await page.goto(famille.enfant);
    const quiz = cadre(page);
    await quiz.locator('a.card').filter({ hasText: titre }).click();

    await expect(quiz.getByRole('button', { name: /Commencer le quiz/ })).toBeVisible();

    const adresseQuiz = page.url();

    // Le Drive simulé passe par un intercepteur. Couper aussi les requêtes vers cet intercepteur.
    const bloquerDrive = route => route.abort('internetdisconnected');
    await context.route('**/exec**', bloquerDrive);
    await context.setOffline(true);
    try {
      await jouerFormes(page);
      await expect(quiz.locator('.attente-envoi')).toContainText('Des résultats restent à envoyer. Réessaie lorsque la connexion revient.');
      expect(await famille.parties()).toBe(0);
      if (fermerOnglet) await page.close();
    } finally {
      await context.unroute('**/exec**', bloquerDrive);
      await context.setOffline(false);
    }

    const site = fermerOnglet ? await context.newPage() : page;
    if (fermerOnglet) {
      expect(await famille.parties()).toBe(0);
      await site.goto(adresseQuiz);
    }
    const quizRepris = cadre(site);
    await expect.poll(famille.parties).toBe(1);
    await expect.poll(() => quizRepris.locator('body').evaluate(() => window.Suivi.enAttente())).toBe(0);

    await site.reload();
    await expect(quizRepris.getByRole('button', { name: /Commencer le quiz/ })).toBeVisible();
    expect(await famille.parties()).toBe(1);
    await site.goto(famille.parent);
    const parent = cadre(site);
    await expect(parent.locator('.kpi').filter({ hasText: 'parties terminées' }).locator('.v')).toHaveText('1');
    const scores = parent.locator('.sess').filter({ hasText: titre }).locator('.sess-h .pill');
    await expect(scores).toHaveText(['5/5']);
  });
}

test('Deux quiz terminés pendant la même coupure sont synchronisés sans doublon', async ({ context, page, famille }) => {
  const autreTitre = 'Recette Playwright — les formes à revoir';
  await ouvrirImport(page, famille);
  for (const nom of [titre, autreTitre]) {
    const enteteQuiz = entete.replace(titre, nom);
    await importer(page, [enteteQuiz, ...lignes].join('\n'));
    await expect(cadre(page).locator('#resultat .ok')).toContainText('5 questions');
  }

  const autreOnglet = await context.newPage();
  const partiesHorsLigne = [
    { onglet: page, nom: titre, erreur: false, score: '5/5' },
    { onglet: autreOnglet, nom: autreTitre, erreur: true, score: '4/5' },
  ];
  for (const { onglet, nom } of partiesHorsLigne) {
    await onglet.goto(famille.enfant);
    const quiz = cadre(onglet);
    await quiz.locator('a.card').filter({ has: quiz.getByText(nom, { exact: true }) }).click();
    await expect(quiz.getByRole('button', { name: /Commencer le quiz/ })).toBeVisible();
  }
  const adresseQuiz = page.url();

  const bloquerDrive = route => route.abort('internetdisconnected');
  await context.route('**/exec**', bloquerDrive);
  await context.setOffline(true);
  try {
    for (const { onglet, erreur } of partiesHorsLigne) {
      await jouerFormes(onglet, erreur);
      await expect(cadre(onglet).locator('.attente-envoi')).toContainText('Des résultats restent à envoyer. Réessaie lorsque la connexion revient.');
    }
    expect(await famille.parties()).toBe(0);
    await page.close();
    await autreOnglet.close();
  } finally {
    await context.unroute('**/exec**', bloquerDrive);
    await context.setOffline(false);
  }

  expect(await famille.parties()).toBe(0);
  const site = await context.newPage();
  await site.goto(adresseQuiz);
  const quizRepris = cadre(site);
  await expect.poll(famille.parties).toBe(2);
  await expect.poll(() => quizRepris.locator('body').evaluate(() => window.Suivi.enAttente())).toBe(0);
  await site.reload();
  await expect(quizRepris.getByRole('button', { name: /Commencer le quiz/ })).toBeVisible();

  await site.goto(famille.parent);
  const parent = cadre(site);
  await expect(parent.locator('.kpi').filter({ hasText: 'parties terminées' }).locator('.v')).toHaveText('2');
  await expect(parent.locator('.kpi').filter({ hasText: 'questions répondues' }).locator('.v')).toHaveText('10');
  const historique = parent.locator('.sess');
  await expect(historique).toHaveCount(2);
  for (const { nom, score } of partiesHorsLigne) {
    const partie = historique.filter({ has: parent.getByText(nom, { exact: true }) });
    await expect(partie.locator('.sess-h .pill')).toHaveText(score);
  }
});

test('Une confirmation perdue déclenche un nouvel envoi sans dupliquer la partie', async ({ page, famille }) => {
  await creerQuiz(page, famille);
  await page.goto(famille.enfant);
  const quiz = cadre(page);
  await quiz.locator('a.card').filter({ hasText: titre }).click();

  const estEnregistrement = requete =>
    requete.method() === 'POST' && requete.postDataJSON()?.api === 'enregistrer';
  const tentatives = [];
  page.on('request', requete => {
    if (estEnregistrement(requete)) tentatives.push(JSON.parse(requete.postDataJSON().d)._id);
  });
  famille.perdreProchaineConfirmation();
  await jouerFormes(page);
  await expect(quiz.locator('.attente-envoi')).toContainText('Des résultats restent à envoyer. Réessaie lorsque la connexion revient.');
  expect(await famille.parties()).toBe(1);
  expect(tentatives).toHaveLength(1);
  expect(tentatives[0]).toBeTruthy();

  const [confirmation] = await Promise.all([
    page.waitForResponse(reponse => estEnregistrement(reponse.request())),
    page.reload(),
  ]);
  expect(await confirmation.json()).toMatchObject({ ok: true, deja: true });
  expect(tentatives).toEqual([tentatives[0], tentatives[0]]);
  await expect.poll(() => quiz.locator('body').evaluate(() => window.Suivi.enAttente())).toBe(0);
  expect(await famille.parties()).toBe(1);

  await page.goto(famille.parent);
  const parent = cadre(page);
  await expect(parent.locator('.kpi').filter({ hasText: 'parties terminées' }).locator('.v')).toHaveText('1');
  const scores = parent.locator('.sess').filter({ hasText: titre }).locator('.sess-h .pill');
  await expect(scores).toHaveText(['5/5']);
});

test('Deux onglets renvoient la même partie sans doubler le résultat', async ({ context, page, famille }) => {
  await creerQuiz(page, famille);
  await page.goto(famille.enfant);
  const quiz = cadre(page);
  await quiz.locator('a.card').filter({ hasText: titre }).click();
  const demarrer = { name: /Commencer le quiz/ };
  await expect(quiz.getByRole('button', demarrer)).toBeVisible();

  const autreOnglet = await context.newPage();
  await autreOnglet.goto(page.url());
  await expect(cadre(autreOnglet).getByRole('button', demarrer)).toBeVisible();

  const bloquerDrive = route => route.abort('internetdisconnected');
  await context.route('**/exec**', bloquerDrive);
  await context.setOffline(true);
  try {
    await jouerFormes(page);
    await expect(quiz.locator('.attente-envoi')).toContainText('Des résultats restent à envoyer. Réessaie lorsque la connexion revient.');
    expect(await famille.parties()).toBe(0);
  } finally {
    await context.unroute('**/exec**', bloquerDrive);
  }

  const estEnregistrement = requete =>
    requete.method() === 'POST' && requete.postDataJSON()?.api === 'enregistrer';
  const tentatives = [];
  const { promise: reprise, resolve: liberer } = Promise.withResolvers();
  // Attendre que chaque onglet ait lu la file locale avant de laisser partir les requêtes.
  const attendreDeuxEnvois = async route => {
    const requete = route.request();
    if (estEnregistrement(requete)) {
      tentatives.push(JSON.parse(requete.postDataJSON().d)._id);
      await reprise;
    }
    await route.fallback();
  };
  await context.route('**/exec**', attendreDeuxEnvois);
  const confirmations = Promise.all([page, autreOnglet].map(onglet =>
    onglet.waitForResponse(reponse => estEnregistrement(reponse.request()))
  )).then(reponses => Promise.all(reponses.map(reponse => reponse.json())));
  // En cas d'échec avant la reprise, laisser Playwright fermer les attentes avec le contexte.
  confirmations.catch(() => {});
  try {
    await context.setOffline(false);
    await expect.poll(() => tentatives.length).toBe(2);
    expect(tentatives[0]).toBeTruthy();
    expect(tentatives[1]).toBe(tentatives[0]);
    liberer();
    const reponses = await confirmations;
    expect(reponses.every(reponse => reponse.ok)).toBe(true);
    expect(reponses.filter(reponse => reponse.deja)).toHaveLength(1);
    await expect.poll(() => quiz.locator('body').evaluate(() => window.Suivi.enAttente())).toBe(0);
  } finally {
    liberer();
    await context.unroute('**/exec**', attendreDeuxEnvois);
  }

  expect(await famille.parties()).toBe(1);
  await page.goto(famille.parent);
  const parent = cadre(page);
  await expect(parent.locator('.kpi').filter({ hasText: 'parties terminées' }).locator('.v')).toHaveText('1');
  const scores = parent.locator('.sess').filter({ hasText: titre }).locator('.sess-h .pill');
  await expect(scores).toHaveText(['5/5']);
});

for (const [scenario, jouerRobin] of [
  ['Une partie hors connexion reste dans la file de son profil', false],
  ['Deux profils synchronisent chacun leur propre partie hors connexion', true],
]) {
  test(scenario, async ({ context, page, famille }) => {
    await creerQuiz(page, famille);
    await page.goto(famille.parent);
    const parent = cadre(page);
    await parent.getByRole('tab', { name: /Réglages/ }).click();
    await parent.getByPlaceholder('Prénom', { exact: true }).fill('Robin');
    await parent.locator('#nouvel-classe').selectOption('CE2');
    await parent.getByRole('button', { name: 'Ajouter un enfant' }).click();
    await parent.locator('#choix-suivi select').selectOption({ label: 'Robin' });
    await expect(parent.locator('#choix-suivi select option:checked')).toContainText('Robin');
    const adresseParentRobin = page.url();
    const idRobin = new URL(adresseParentRobin).searchParams.get('e');
    expect(idRobin).toBeTruthy();
    const adresseEnfantRobin = new URL(famille.enfant);
    adresseEnfantRobin.searchParams.set('e', idRobin);

    let quizRobin;
    let adresseQuizRobin;
    if (jouerRobin) {
      await formulaireImport(page, /Robin/);
      await importer(page, [entete, ...lignes].join('\n'));
      await expect(cadre(page).locator('#resultat .ok')).toContainText('5 questions');
      quizRobin = await context.newPage();
      await quizRobin.goto(adresseEnfantRobin.href);
      const contenuRobin = cadre(quizRobin);
      await contenuRobin.locator('a.card').filter({ hasText: titre }).click();
      await expect(contenuRobin.getByRole('button', { name: /Commencer le quiz/ })).toBeVisible();
      adresseQuizRobin = quizRobin.url();
    }

    await page.goto(famille.enfant);
    const quizCamille = cadre(page);
    await quizCamille.locator('a.card').filter({ hasText: titre }).click();
    await expect(quizCamille.getByRole('button', { name: /Commencer le quiz/ })).toBeVisible();
    const adresseQuizCamille = page.url();

    const bloquerDrive = route => route.abort('internetdisconnected');
    await context.route('**/exec**', bloquerDrive);
    await context.setOffline(true);
    try {
      await jouerFormes(page);
      await expect(quizCamille.locator('.attente-envoi')).toContainText('Des résultats restent à envoyer. Réessaie lorsque la connexion revient.');
      await expect.poll(() => quizCamille.locator('body').evaluate(() => window.Suivi.enAttente())).toBe(1);
      expect(await famille.parties()).toBe(0);
      if (quizRobin) {
        await jouerFormes(quizRobin, true);
        await expect(cadre(quizRobin).locator('.attente-envoi')).toContainText('Des résultats restent à envoyer. Réessaie lorsque la connexion revient.');
        await expect.poll(() => cadre(quizRobin).locator('body').evaluate(() => window.Suivi.enAttente())).toBe(1);
        expect(await famille.parties()).toBe(0);
        await quizRobin.close();
      }
      await page.close();
    } finally {
      await context.unroute('**/exec**', bloquerDrive);
      await context.setOffline(false);
    }

    const site = await context.newPage();
    const requetes = [];
    site.on('request', requete => {
      if (requete.method() === 'POST' && requete.postDataJSON()?.api === 'enregistrer') {
        requetes.push(requete.postDataJSON());
      }
    });
    const cadreSite = cadre(site);
    await site.goto(jouerRobin ? adresseQuizRobin : adresseEnfantRobin.href);
    if (!jouerRobin) await cadreSite.locator('a.card').filter({ hasText: 'Les capitales' }).click();
    await expect(cadreSite.getByRole('button', { name: /Commencer le quiz/ })).toBeVisible();
    const enAttente = () => cadreSite.locator('body').evaluate(() => window.Suivi.enAttente());
    await expect.poll(enAttente).toBe(0);

    const indicateurParties = cadreSite.locator('.kpi').filter({ hasText: 'parties terminées' }).locator('.v');
    const scores = cadreSite.locator('.sess').filter({ hasText: titre }).locator('.sess-h .pill');
    async function verifierSuiviRobin() {
      await site.goto(adresseParentRobin);
      if (jouerRobin) {
        await expect(indicateurParties).toHaveText('1');
        await expect(scores).toHaveText(['4/5']);
      } else {
        await expect(cadreSite.getByText(/Aucune partie enregistrée/)).toBeVisible();
      }
    }

    await verifierSuiviRobin();
    expect(requetes.map(requete => requete.e || '')).toEqual(jouerRobin ? [idRobin] : []);
    expect(await famille.parties()).toBe(0);
    await site.goto(adresseQuizCamille);
    await expect.poll(famille.parties).toBe(1);
    await expect.poll(enAttente).toBe(0);
    expect(requetes.map(requete => requete.e || '')).toEqual(jouerRobin ? [idRobin, ''] : ['']);

    await site.goto(famille.parent);
    await expect(indicateurParties).toHaveText('1');
    await expect(scores).toHaveText(['5/5']);
    await verifierSuiviRobin();
  });
}

async function lancerQuiz(page, nom) {
  const contenu = cadre(page);
  await contenu.locator('a.card').filter({ has: contenu.getByText(nom, { exact: true }) }).click();
  await expect(contenu.getByRole('button', { name: /Commencer le quiz/ })).toBeVisible();
  return contenu;
}

async function ajouterRobin(page, famille) {
  await page.goto(famille.parent);
  const parent = cadre(page);
  await parent.getByRole('tab', { name: /Réglages/ }).click();
  await parent.getByPlaceholder('Prénom', { exact: true }).fill('Robin');
  await parent.locator('#nouvel-classe').selectOption('CE2');
  await parent.getByRole('button', { name: 'Ajouter un enfant' }).click();
  await parent.locator('#choix-suivi select').selectOption({ label: 'Robin' });
  await expect(parent.getByRole('heading', { name: 'Suivi de Robin' })).toBeVisible();
  const adresseParent = page.url();
  const adresseEnfant = new URL(famille.enfant);
  adresseEnfant.searchParams.set('e', new URL(adresseParent).searchParams.get('e'));
  return { parent: adresseParent, enfant: adresseEnfant.href };
}

test('Carte à fond image : toucher proche, toucher lointain et légendes', async ({ page, famille, hasTouch }) => {
  const nom = 'Recette — carte du monde';
  const toucher = 'Montre l’Europe.';
  const legender = 'Légende l’Europe et l’Asie.';
  await ouvrirImport(page, famille);
  await importer(page, [
    `T|${nom}|Carte du monde|geographie|🌍|⭐`,
    'F|carte|bibli:continents-oceans',
    `Z|${toucher}|europe|L’Europe est à l’ouest de l’Asie.|sch=carte`,
    `E|${legender}|europe=Europe|asie=Asie|Ces continents sont voisins.|sch=carte`,
    'V|La Terre est ronde.|V|La Terre est presque sphérique.|',
  ].join('\n'));
  await expect(cadre(page).locator('#resultat .ok')).toContainText('3 questions');
  await page.goto(famille.enfant);
  const quiz = await lancerQuiz(page, nom);
  await quiz.getByRole('button', { name: /Moyen/ }).click();
  await quiz.getByRole('button', { name: /Commencer le quiz/ }).click();
  const carte = quiz.locator('.ex-schema svg');
  // En exercice, le SVG expose ses boutons dans un groupe accessible ; en correction, il redevient une image.
  const pointer = async (x, y) => {
    await expect(carte).toHaveAttribute('role', 'group');
    await expect(carte).toHaveAttribute('aria-label', 'Schéma interactif');
    const cadreCarte = await carte.boundingBox();
    expect(cadreCarte).not.toBeNull();
    const position = { x: cadreCarte.width * x, y: cadreCarte.height * y };
    if (hasTouch) await carte.tap({ position }); else await carte.click({ position });
  };
  for (let i = 0; i < 3; i++) {
    await expect(quiz.locator('.counter')).toHaveText(`Question ${i + 1} / 3`);
    const texte = await quiz.locator('.question-text').innerText();
    if (texte === toucher) {
      await pointer(0.02, 0.02);
      await expect(quiz.locator('.explanation')).toHaveCount(0);
      await pointer(0.55, 0.22);
      await expect(carte.locator('#europe')).toHaveClass(/\bok\b/);
    } else if (texte === legender) {
      await quiz.getByRole('button', { name: 'Europe', exact: true }).click();
      await pointer(0.55, 0.22);
      await quiz.getByRole('button', { name: 'Asie', exact: true }).click();
      await pointer(0.78, 0.28);
      await quiz.getByRole('button', { name: /Valider/ }).click();
      await expect(carte.locator('.sq-pastille.ok')).toHaveCount(2);
    } else {
      await quiz.getByRole('button', { name: /Vrai/ }).click();
    }
    await quiz.locator('.next-btn').click();
  }
  await expect(quiz.locator('.result-score')).toHaveText('3/3');
});

test('Révisions espacées à 1, 3, 7 et 21 jours', async ({ page, famille }) => {
  const jour = 864e5;
  let date = Date.UTC(2026, 10, 30, 12);
  await famille.fixerDate(date);
  await page.clock.setFixedTime(date);
  await creerQuiz(page, famille);
  await page.goto(famille.enfant);
  const quiz = await lancerQuiz(page, titre);
  const ratee = await jouerFormes(page, true);
  await expect.poll(famille.parties).toBe(1);
  const reponse = formes.find(([enonce]) => enonce === ratee)[1];
  const revisions = quiz.getByRole('link', { name: /Mes révisions/ });
  await page.goto(famille.enfant);
  await expect(quiz.locator('a.card').first()).toBeVisible();
  await expect(revisions).toHaveCount(0);

  for (const [index, delai] of [1, 3, 7, 21].entries()) {
    date += delai * jour;
    await famille.fixerDate(date);
    await page.clock.setFixedTime(date);
    await page.goto(famille.enfant);
    await revisions.click();
    await quiz.getByRole('button', { name: /Commencer le quiz/ }).click();
    await expect(quiz.locator('.counter')).toHaveText('Question 1 / 1');
    await expect(quiz.locator('.question-text')).toHaveText(ratee);
    await quiz.locator('.opt-btn').filter({ has: quiz.getByText(reponse, { exact: true }) }).click();
    await quiz.locator('.next-btn').click();
    await expect(quiz.locator('.result-score')).toHaveText('1/1');
    await expect(quiz.locator('.bp-nouveau')).toHaveCount(0);
    await expect.poll(famille.parties).toBe(index + 2);
    await page.goto(famille.enfant);
    await expect(quiz.locator('a.card').first()).toBeVisible();
    await expect(revisions).toHaveCount(0);
  }
});

test('Défi du mois : erreur du mois précédent rejouée sans badge', async ({ page, famille }) => {
  const novembre = Date.UTC(2026, 10, 30, 12);
  await famille.fixerDate(novembre);
  await page.clock.setFixedTime(novembre);
  await creerQuiz(page, famille);
  await page.goto(famille.enfant);
  const quiz = await lancerQuiz(page, titre);
  const ratee = await jouerFormes(page, true);
  await expect.poll(famille.parties).toBe(1);

  const decembre = Date.UTC(2026, 11, 1, 12);
  await famille.fixerDate(decembre);
  await page.clock.setFixedTime(decembre);
  await page.goto(famille.enfant);
  await quiz.getByRole('link', { name: /Défi de novembre/ }).click();
  await quiz.getByRole('button', { name: /Commencer le quiz/ }).click();
  await expect(quiz.locator('.counter')).toHaveText('Question 1 / 1');
  await expect(quiz.locator('.question-text')).toHaveText(ratee);
  const reponse = formes.find(([enonce]) => enonce === ratee)[1];
  await quiz.locator('.opt-btn').filter({ has: quiz.getByText(reponse, { exact: true }) }).click();
  await quiz.locator('.next-btn').click();
  await expect(quiz.locator('.result-score')).toHaveText('1/1');
  await expect(quiz.locator('.bp-nouveau')).toHaveCount(0);
  await expect.poll(famille.parties).toBe(2);
});

test('Niveaux Facile, Moyen et Costaud et choix recalculé en rejouant', async ({ page, famille }) => {
  const nom = 'Recette — choix de difficulté';
  await ouvrirImport(page, famille);
  await importer(page, [
    `T|${nom}|Les animaux|sciences|🐾|⭐`,
    'Q|Quel animal miaule ?|Le chat|Le chien|Le cheval|Le mouton|exp=Le chat miaule.',
    'Q|Quel animal aboie ?|Le chien|Le chat|Le cheval|Le mouton|exp=Le chien aboie.',
    'Q|Quel animal hennit ?|Le cheval|Le chat|Le chien|Le mouton|exp=Le cheval hennit.',
  ].join('\n'));
  await expect(cadre(page).locator('#resultat .ok')).toContainText('3 questions');
  await page.goto(famille.enfant);
  const quiz = await lancerQuiz(page, nom);
  const niveau = libelle => quiz.getByRole('button', { name: new RegExp(libelle) });
  await niveau('Moyen').click();
  await expect(niveau('Moyen')).toHaveAttribute('aria-pressed', 'true');
  await niveau('Facile').click();
  await expect(niveau('Facile')).toHaveAttribute('aria-pressed', 'true');
  await quiz.getByRole('button', { name: /Commencer le quiz/ }).click();
  await expect(quiz.locator('.question-text')).toBeVisible();
  await expect(quiz.getByRole('textbox')).toHaveCount(0);
  expect(await quiz.locator('.opt-btn').count()).toBeLessThanOrEqual(3);
  await expect(quiz.locator('.opt-btn').first()).toBeVisible();

  await page.goto(famille.enfant);
  await lancerQuiz(page, nom);
  await niveau('Costaud').click();
  await expect(niveau('Costaud')).toHaveAttribute('aria-pressed', 'true');
  await quiz.getByRole('button', { name: /Commencer le quiz/ }).click();
  let questionsCachees = 0;
  const reponses = { 'Quel animal miaule ?': 'Le chat', 'Quel animal aboie ?': 'Le chien', 'Quel animal hennit ?': 'Le cheval' };
  for (let i = 0; i < 3; i++) {
    await expect(quiz.locator('.counter')).toHaveText(`Question ${i + 1} / 3`);
    const reveler = quiz.getByRole('button', { name: /voir les choix/i });
    if (await reveler.isVisible()) {
      questionsCachees++;
      await expect(quiz.getByText(/Cherche la réponse dans ta tête/)).toBeVisible();
      await expect(quiz.locator('.opt-btn')).toHaveCount(0);
      await reveler.click();
    }
    const enonce = await quiz.locator('.question-text').innerText();
    const mauvaise = quiz.locator('.opt-btn').filter({ hasNotText: reponses[enonce] }).first();
    if (await quiz.getByRole('textbox').count()) {
      await quiz.getByRole('textbox').fill('Le zèbre');
      await quiz.getByRole('button', { name: /Valider/ }).click();
    } else {
      await mauvaise.click();
    }
    await quiz.locator('.next-btn').click();
  }
  expect(questionsCachees).toBeGreaterThan(0);
  await expect(quiz.locator('.result-score')).toHaveText('0/3');
  await quiz.getByRole('button', { name: 'Rejouer' }).click();
  for (let i = 0; i < 3; i++) {
    await expect(quiz.locator('.counter')).toHaveText(`Question ${i + 1} / 3`);
    await expect(quiz.getByRole('button', { name: /voir les choix/i })).toHaveCount(0);
    await expect(quiz.getByRole('textbox')).toHaveCount(0);
    await quiz.locator('.opt-btn').first().click();
    await quiz.locator('.next-btn').click();
  }
  await expect(quiz.locator('.result-score')).toBeVisible();
});

test('Bibliothèque locale : filtre par classe, aperçu, ajout et démarrage', async ({ page, famille }) => {
  await page.goto(famille.invitation);
  await fermerConseilInstallation(page);
  const parent = cadre(page);
  await parent.getByRole('tab', { name: /Bibliothèque/ }).click();
  const panneau = parent.getByRole('tabpanel', { name: /Bibliothèque/ });
  await panneau.getByLabel('Classe :').selectOption('PS');
  await expect(panneau.getByRole('heading', { name: 'Les spécialités niçoises' })).toBeVisible();
  await expect(panneau.getByRole('heading', { name: 'Listen and repeat' })).toHaveCount(0);
  await panneau.getByLabel('Classe :').selectOption('CE2');
  await expect(panneau.getByRole('heading', { name: 'Listen and repeat' })).toBeVisible();
  await captureEcranPlaquette(page,'18-bibliotheque');
  const carte = panneau.locator('.bib-carte').filter({ has: parent.getByRole('heading', { name: 'Les spécialités niçoises' }) });
  await carte.getByRole('button', { name: 'Aperçu' }).click();
  await expect(carte.getByText('Quelle spécialité est préparée à partir de pois chiches ?', { exact: true })).toBeVisible();
  await carte.getByRole('button', { name: 'Ajouter à mon site' }).click();
  await expect(carte.getByRole('button', { name: /Ajouté sur le site|Sur ton site/ })).toBeDisabled();
  await page.goto(famille.enfant);
  const quiz = await lancerQuiz(page, 'Les spécialités niçoises');
  await quiz.getByRole('button', { name: /Commencer le quiz/ }).click();
  await expect(quiz.locator('.counter')).toHaveText(/Question 1 \/ \d+/);
});

test('Application installée : choisir parmi les deux profils déjà ouverts', async ({ context, page, famille }) => {
  await creerQuiz(page, famille);
  const robin = await ajouterRobin(page, famille);
  await page.goto(famille.enfant);
  await lancerQuiz(page, titre);
  await jouerFormes(page);
  await expect.poll(famille.parties).toBe(1);
  await page.goto(robin.enfant);
  await expect(cadre(page).locator('a.card').first()).toBeVisible();

  const application = await context.newPage();
  await application.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
  await application.goto(famille.enfant);
  await expect(application.getByText('Qui révise ?', { exact: true })).toBeVisible();
  await expect(application.getByRole('button', { name: 'Camille', exact: true })).toBeVisible();
  await application.getByRole('button', { name: 'Robin', exact: true }).click();
  const enfant = cadre(application);
  await expect(enfant.locator('a.card').filter({ hasText: 'Les capitales' })).toBeVisible();
  await expect(enfant.locator('a.card').filter({ hasText: titre })).toHaveCount(0);
  await expect(enfant.locator('a.card .score')).toHaveCount(0);
  await application.close();

  const retour = await context.newPage();
  await retour.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
  await retour.goto(famille.enfant);
  await retour.getByRole('button', { name: 'Camille', exact: true }).click();
  const carte = cadre(retour).locator('a.card').filter({ hasText: titre });
  await expect(carte.locator('.score')).toContainText('100 %');
});

test('Remise à zéro confirmée : résultats archivés et quiz conservé ou supprimé', async ({ page, famille }) => {
  await creerQuiz(page, famille);
  await page.goto(famille.enfant);
  await lancerQuiz(page, titre);
  await jouerFormes(page);
  await expect.poll(famille.parties).toBe(1);

  await page.goto(famille.parent);
  const parent = cadre(page);
  const reglages = parent.getByRole('tab', { name: /Réglages/ });
  const danger = parent.locator('#suppr');
  const confirmer = danger.getByRole('textbox');
  const remettre = danger.getByRole('button', { name: 'Remettre à zéro' });
  await reglages.click();
  await danger.getByRole('checkbox', { name: /^Ses résultats et sa progression/ }).check();
  await confirmer.fill('Robin');
  await expect(remettre).toBeDisabled();
  await confirmer.fill('Camille');
  await remettre.click();
  await expect(danger.getByText(/résultats archivés/)).toBeVisible();

  await page.goto(famille.parent);
  await expect(parent.getByText(/Aucune partie enregistrée/)).toBeVisible();
  await parent.getByRole('tab', { name: /^Quiz/ }).click();
  await expect(parent.getByRole('row').filter({ hasText: titre })).toBeVisible();

  await reglages.click();
  await danger.getByRole('checkbox', { name: /^Ses quiz/ }).check();
  await confirmer.fill('Camille');
  await remettre.click();
  await expect(danger.getByText(/quiz à la corbeille/)).toBeVisible();
  await page.goto(famille.parent);
  await parent.getByRole('tab', { name: /^Quiz/ }).click();
  await expect(parent.locator('#liste-quiz').getByText(/Aucun quiz pour l'instant/)).toBeVisible();
});

test('Remise à zéro : la file hors connexion ne recrée pas une partie archivée', async ({ context, page, famille }) => {
  await creerQuiz(page, famille);
  await page.goto(famille.enfant);
  const quiz = await lancerQuiz(page, titre);
  const adresseQuiz = page.url();
  const bloquerDrive = route => route.abort('internetdisconnected');
  await context.route('**/exec**', bloquerDrive);
  await context.setOffline(true);
  try {
    await jouerFormes(page);
    await expect(quiz.locator('.attente-envoi')).toBeVisible();
    await page.close();
  } finally {
    await context.unroute('**/exec**', bloquerDrive);
    await context.setOffline(false);
  }

  const onglet = await context.newPage();
  const { promise: archive, resolve: liberer } = Promise.withResolvers();
  const envoisParent = [];
  // Faire arriver l’envoi issu du tableau de bord après l’archivage, comme sur une connexion lente.
  await onglet.route('**/exec**', async route => {
    const requete = route.request();
    if (requete.method() === 'POST' && requete.postDataJSON()?.action === 'apiEnregistrer') {
      envoisParent.push(requete);
      await archive;
    }
    await route.fallback();
  });
  const parent = cadre(onglet);
  try {
    await onglet.goto(famille.parent);
    await parent.getByRole('tab', { name: /Réglages/ }).click();
    const danger = parent.locator('#suppr');
    await danger.getByRole('checkbox', { name: /^Ses résultats et sa progression/ }).check();
    await danger.getByRole('textbox').fill('Camille');
    await danger.getByRole('button', { name: 'Remettre à zéro' }).click();
    await expect(danger.getByText(/résultats archivés/)).toBeVisible();
    const confirmations = envoisParent.map(requete => requete.response());
    liberer();
    await Promise.all(confirmations);
    expect(await famille.parties()).toBe(0);

    await onglet.goto(adresseQuiz);
    const enfant = cadre(onglet);
    await expect(enfant.getByRole('button', { name: /Commencer le quiz/ })).toBeVisible();
    await expect.poll(() => enfant.locator('body').evaluate(() => window.Suivi.enAttente())).toBe(0);
    expect(await famille.parties()).toBe(0);
  } finally {
    liberer();
  }
});

test('Supprimer un enfant parmi deux conserve le quiz et le suivi de l’autre', async ({ context, page, famille }) => {
  await creerQuiz(page, famille);
  const robin = await ajouterRobin(page, famille);
  const appareilRobin = await context.newPage();
  await appareilRobin.goto(robin.enfant);
  await expect(cadre(appareilRobin).locator('a.card').first()).toBeVisible();
  await page.goto(famille.enfant);
  await lancerQuiz(page, titre);
  await jouerFormes(page);
  await expect.poll(famille.parties).toBe(1);
  await page.goto(robin.parent);
  const parent = cadre(page);
  await expect(parent.getByRole('heading', { name: 'Suivi de Robin' })).toBeVisible();
  await parent.getByRole('tab', { name: /Réglages/ }).click();
  const danger = parent.locator('#suppr');
  await danger.getByRole('checkbox', { name: /Supprimer le compte de Robin/ }).check();
  await danger.getByRole('textbox').fill('Robin');
  await danger.getByRole('button', { name: 'Supprimer le compte de Robin' }).click();
  await expect(danger.getByText(/Robin n'est plus dans SoccaQuiz/)).toBeVisible();

  await appareilRobin.reload();
  await expect(appareilRobin.getByRole('heading', { name: /SoccaQuiz(?: de Robin)? n'existe plus/ })).toBeVisible();
  await page.goto(famille.parent);
  await expect(parent.getByRole('heading', { name: 'Suivi de Camille' })).toBeVisible();
  await expect(parent.locator('.sess-h').filter({ hasText: titre })).toContainText('5/5');
  await parent.getByRole('tab', { name: /^Quiz/ }).click();
  await expect(parent.getByRole('row').filter({ hasText: titre })).toBeVisible();
});

test('Créer sans Gemini : coller Q, G, A et R, jouer et renouveler l’addition', async ({ page, famille }) => {
  const nom = 'Recette — import sans Gemini';
  const qcm = 'Quel animal miaule ?';
  const associer = 'Associe les contraires.';
  await ouvrirImport(page, famille);
  await importer(page, [
    `T|${nom}|Quiz mixte|francais|📘|⭐`,
    `Q|${qcm}|Le chat|Le chien|Le cheval|exp=Le chat miaule.`,
    'G|Hier, il [jouait] dans la cour.|Le verbe est à l’imparfait.',
    `A|${associer}|haut=bas|jour=nuit`,
    'R|addition|100-999|1',
  ].join('\n'));
  await expect(cadre(page).locator('#resultat .ok')).toContainText('4 questions');
  const calculs = [];
  for (const graine of [101, 202]) {
    await page.goto(famille.enfant);
    const quiz = await lancerQuiz(page, nom);
    await quiz.locator('body').evaluate((_, valeur) => {
      // Deux suites pseudo-aléatoires reproductibles, sans modifier le moteur.
      let etat = valeur;
      Math.random = () => ((etat = (Math.imul(etat, 1664525) + 1013904223) >>> 0) / 4294967296);
    }, graine);
    await quiz.getByRole('button', { name: /Costaud/ }).click();
    await quiz.getByRole('button', { name: /Commencer le quiz/ }).click();
    for (let i = 0; i < 4; i++) {
      await expect(quiz.locator('.counter')).toHaveText(`Question ${i + 1} / 4`);
      const question = await quiz.locator('.question-text').innerText();
      const bouton = nom => quiz.getByRole('button', { name: nom, exact: true });
      const valider = quiz.getByRole('button', { name: /Valider/ });
      if (question === qcm) {
        const reveler = quiz.getByRole('button', { name: /voir les choix/i });
        if (await reveler.isVisible()) await reveler.click();
        if (await quiz.getByRole('textbox').count()) {
          await quiz.getByRole('textbox').fill('Le chat');
          await valider.click();
        } else {
          await quiz.locator('.opt-btn').filter({ has: quiz.getByText('Le chat', { exact: true }) }).click();
        }
      } else if (question === 'Complète.') {
        await quiz.getByRole('textbox', { name: 'Trou 1' }).fill('jouait');
        await valider.click();
      } else if (question === associer) {
        for (const mot of ['haut', 'bas', 'jour', 'nuit']) await bouton(mot).click();
        await valider.click();
      } else {
        const addition = question.match(/^Calcule : (\d{3}) \+ (\d{3})$/);
        expect(addition, question).not.toBeNull();
        calculs.push(question);
        await quiz.getByRole('textbox').fill(String(Number(addition[1]) + Number(addition[2])));
        await valider.click();
      }
      await quiz.locator('.next-btn').click();
    }
    await expect(quiz.locator('.result-score')).toHaveText('4/4');
  }
  expect(calculs).toHaveLength(2);
  expect(calculs[0]).not.toBe(calculs[1]);
});

/* Schémas du lot 02 (cœur, œil, oreille, squelette, dent) : chaque zone légendée, bonne et mauvaise réponse entre deux
   zones voisines, toucher hors des zones, légendage complet et partiel, cibles mesurées après redimensionnement. */
const catalogueSchemas = require('../../docs/illustrations/index.json');
for (const idSchema of ['coeur-et-circulation', 'oeil', 'oreille', 'squelette', 'dent']) {
  test(`Schéma ${idSchema} : 5 zones, voisines, hors zone, légendes complète et partielle`, async ({ page, famille, hasTouch }) => {
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(String(e)));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR_/.test(m.text())) erreurs.push(m.text()); });
    const zones = catalogueSchemas.items.find(it => it.id === idSchema).zones;
    expect(zones).toHaveLength(5);
    const nom = i => zones[i][1];
    const titreLot = `Recette lot 02 — ${idSchema}`;
    const q = {
      mauvaise: `Touche : ${nom(0)}.`, bonne: `Touche : ${nom(1)}.`, dehors: `Touche : ${nom(2)}.`,
      complet: 'Légende tout le schéma.', partiel: 'Légende ces deux parties.',
    };
    await ouvrirImport(page, famille);
    await importer(page, [
      `T|${titreLot}|Schéma du lot 02|sciences|🔬|🧪`,
      `F|s|bibli:${idSchema}`,
      `Z|${q.mauvaise}|${zones[0][0]}|Correction mauvaise réponse.|sch=s`,
      `Z|${q.bonne}|${zones[1][0]}|Correction bonne réponse.|sch=s`,
      `Z|${q.dehors}|${zones[2][0]}|Correction après toucher hors zone.|sch=s`,
      `E|${q.complet}|${zones.map(z => z[0] + '=' + z[1]).join('|')}|Correction légendage complet.|sch=s`,
      `E|${q.partiel}|${zones[3][0]}=${nom(3)}|${zones[4][0]}=${nom(4)}|Correction légendage partiel.|sch=s`,
    ].join('\n'));
    await expect(cadre(page).locator('#resultat .ok')).toContainText('5 questions');

    await page.goto(famille.enfant);
    const quiz = cadre(page);
    await quiz.locator('a.card').filter({ hasText: titreLot }).click();
    await quiz.getByRole('button', { name: /Moyen/ }).click();
    await quiz.getByRole('button', { name: /Commencer le quiz/ }).click();
    const schema = quiz.locator('.ex-schema svg');
    const zone = i => schema.locator(`[id="${zones[i][0]}"]`);
    const toucher = async loc => { if (hasTouch) await loc.tap(); else await loc.click(); };
    // chaque zone est bien celle qu'on touche en son centre (rien par-dessus) et mesure au moins 36 px à l'écran
    const mesurer = () => schema.evaluate((svg, ids) => { svg.scrollIntoView({ block: 'center' }); return ids.map(id => {
      const el = svg.querySelector(`[id="${id}"]`), b = el.getBoundingClientRect();
      const dessus = svg.ownerDocument.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
      return { id, l: Math.round(b.width), h: Math.round(b.height), neutre: el.classList.contains('neutre'), libre: !!dessus && (dessus === el || el.contains(dessus)), dessus: dessus && dessus.outerHTML.slice(0, 60) };
    }); }, zones.map(z => z[0]));
    // seuil : 24 px, cible minimale du WCAG 2.2 (critère 2.5.8) ; les plus petites mesures sont jointes au rapport du test
    const mesures = [];
    const controlerCibles = async etape => {
      const vp = page.viewportSize();
      for (const m of await mesurer()) {
        if (m.neutre) continue;                                      // zone hors de l'exercice : volontairement inactive
        expect(m.libre, `${m.id} masquée par ${m.dessus}`).toBe(true);
        expect(Math.min(m.l, m.h), `${m.id} trop petite`).toBeGreaterThanOrEqual(24);
        mesures.push({ etape, ecran: vp.width + '×' + vp.height, id: m.id, px: Math.min(m.l, m.h) });
      }
    };
    const vues = new Set();
    for (let index = 0; index < 5; index++) {
      await expect(quiz.locator('.counter')).toHaveText(`Question ${index + 1} / 5`);
      const texte = (await quiz.locator('.question-text').innerText()).trim();
      expect(Object.values(q)).toContain(texte);
      expect(vues.has(texte)).toBe(false); vues.add(texte);
      await expect(schema).toBeVisible();
      await expect(schema.locator('text')).toHaveCount(0);           // aucun texte dans le dessin avant de répondre
      await controlerCibles(texte);
      if (texte === q.mauvaise) {
        // zone la plus proche de la bonne : la confondre est l'erreur la plus probable
        const voisine = await schema.evaluate((svg, ids) => {
          const c = id => { const r = svg.querySelector(`[id="${id}"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
          const [x0, y0] = c(ids[0]);
          return ids.slice(1).map(id => [id, Math.hypot(c(id)[0] - x0, c(id)[1] - y0)]).sort((a, b) => a[1] - b[1])[0][0];
        }, zones.map(z => z[0]));
        await toucher(schema.locator(`[id="${voisine}"]`));
        await expect(schema.locator(`[id="${voisine}"]`)).toHaveClass(/\bko\b/);
        await expect(zone(0)).toHaveClass(/\bok\b/);
        await expect(quiz.locator('.explanation')).toContainText('Correction mauvaise réponse.');
      } else if (texte === q.bonne) {
        await toucher(zone(1));
        await expect(zone(1)).toHaveClass(/\bok\b/);
        await expect(schema.locator('.sq-zone.ko')).toHaveCount(0);
        await expect(quiz.locator('.explanation')).toContainText('Correction bonne réponse.');
      } else if (texte === q.dehors) {
        // point du schéma le plus éloigné de toutes les zones : un toucher là ne répond rien
        const point = await schema.evaluate((svg, ids) => {
          const b = svg.getBoundingClientRect(), centres = ids.map(id => { const r = svg.querySelector(`[id="${id}"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width / 2]; });
          let mieux = null;
          for (let x = b.x + 8; x < b.right - 8; x += 6) for (let y = b.y + 8; y < b.bottom - 8; y += 6) {
            const d = Math.min(...centres.map(([cx, cy, r]) => Math.hypot(x - cx, y - cy) - r));
            if (!mieux || d > mieux.d) mieux = { x: x - b.x, y: y - b.y, d };
          }
          return mieux;
        }, zones.map(z => z[0]));
        expect(point.d).toBeGreaterThan(10);
        // le fond du schéma ne capte pas les touchers (seules les zones les reçoivent) : force pour viser ce point quand même
        if (hasTouch) await schema.tap({ position: { x: point.x, y: point.y }, force: true });
        else await schema.click({ position: { x: point.x, y: point.y }, force: true });
        await page.waitForTimeout(300);
        await expect(schema.locator('.sq-zone.ok, .sq-zone.ko')).toHaveCount(0);
        await expect(quiz.locator('.question-text')).toHaveText(q.dehors);
        // redimensionnement (téléphone étroit, tablette, ordinateur) : cibles toujours libres et assez grandes
        const taille = page.viewportSize();
        for (const vp of [{ width: 360, height: 740 }, { width: 820, height: 1180 }, { width: 1366, height: 768 }]) {
          await page.setViewportSize(vp);
          await page.waitForTimeout(150);
          const b = await schema.boundingBox();
          expect(b.width).toBeLessThanOrEqual(vp.width);
          await controlerCibles('redimensionné');
        }
        await page.setViewportSize(taille);
        await toucher(zone(2));
        await expect(zone(2)).toHaveClass(/\bok\b/);
        await expect(quiz.locator('.explanation')).toContainText('Correction après toucher hors zone.');
      } else if (texte === q.complet) {
        for (let i = 0; i < 5; i++) {
          await expect(quiz.locator('.ex-valider')).toBeDisabled();
          await quiz.getByRole('button', { name: nom(i), exact: true }).click();
          await toucher(zone(i));
          await expect(zone(i)).toHaveClass(/\bpose\b/);
        }
        await quiz.getByRole('button', { name: /Valider/ }).click();
        await expect(schema.locator('.sq-pastille.ok')).toHaveCount(5);
        await expect(schema.locator('.sq-pastille.ko')).toHaveCount(0);
        await expect(quiz.locator('.explanation')).toContainText('Correction légendage complet.');
      } else {
        // les trois zones hors de l'exercice sont neutres : les toucher ne pose rien
        for (const i of [0, 1, 2]) await expect(zone(i)).toHaveClass(/\bneutre\b/);
        await quiz.getByRole('button', { name: nom(3), exact: true }).click();
        if (hasTouch) await zone(0).tap({ force: true }); else await zone(0).click({ force: true });   // zone neutre : ne reçoit pas les touchers
        await expect(zone(0)).not.toHaveClass(/\bpose\b/);
        await toucher(zone(4));                                       // inversion : correction attendue en rouge
        await quiz.getByRole('button', { name: nom(4), exact: true }).click();
        await toucher(zone(3));
        await quiz.getByRole('button', { name: /Valider/ }).click();
        await expect(schema.locator('.sq-pastille.ko')).toHaveCount(2);
        await expect(quiz.locator('.explanation')).toContainText('Correction légendage partiel.');
      }
      await quiz.locator('.next-btn').click();
    }
    await expect(quiz.locator('.result-score')).toHaveText('3/5');
    expect(erreurs, erreurs.join('\n')).toEqual([]);
    const plusPetites = {};
    for (const m of mesures) if (!plusPetites[m.ecran] || m.px < plusPetites[m.ecran].px) plusPetites[m.ecran] = m;
    await test.info().attach('cibles-' + idSchema, { body: JSON.stringify(plusPetites), contentType: 'application/json' });
    console.log('CIBLES', test.info().project.name, idSchema, JSON.stringify(Object.values(plusPetites).map(m => m.ecran + ':' + m.px + 'px(' + m.id + ')')));
  });
}

test('SQGE · aperçu local, choix de classe, enregistrement et jeu sans IA', async ({page, famille}) => {
  const ia = [];
  page.on('request', r => { if (r.url().includes('generativelanguage.googleapis.com')) ia.push(r.url()); });
  await ouvrirImport(page, famille);
  const c = cadre(page);
  await c.locator('#reponse').fill('Brouillon à conserver');
  // carte cachée depuis le 13 déc. 2026 : rien de visible pour le parent, le système reste testé
  await expect(c.locator('#maths-local')).toBeHidden();
  await c.locator('#maths-local').evaluate(e => { e.hidden = false; });
  await c.locator('#maths-local summary').click();
  await c.locator('#maths-classe').selectOption('CE1');
  await expect(c.locator('#maths-notion option')).toHaveCount(6);
  await c.locator('#maths-preparer').click();
  await expect(c.locator('#maths-apercu li').first()).toBeVisible();
  await c.locator('#maths-classe').selectOption('6e');
  await expect(c.locator('#maths-creer')).toBeHidden();
  await expect(c.locator('#maths-notion option')).toHaveCount(10);
  await c.locator('#maths-notion').selectOption('maths-conversion-longueur');
  if (test.info().project.use.isMobile) await c.locator('#maths-format').selectOption('N');
  await c.locator('#maths-preparer').click();
  await expect(c.locator('#maths-apercu li')).toHaveCount(10);
  await c.locator('#maths-creer').click();
  await expect(c.locator('#maths-resultat .ok')).toContainText('10 questions');
  await expect(c.locator('#reponse')).toHaveValue('Brouillon à conserver');
  await page.goto(famille.enfant);
  const quiz = await lancerQuiz(page, 'Conversions de longueurs · 6e · série 2');
  await quiz.getByRole('button', {name:/Commencer le quiz/}).click();
  await expect(quiz.locator('.question-text')).toContainText('Convertis');
  expect(ia).toEqual([]);
});

test('Maths sans IA · entraînement facultatif sans modifier le score', async ({page, famille}) => {
  await ouvrirImport(page, famille);
  const c = cadre(page);
  // carte cachée depuis le 13 déc. 2026 : rien de visible pour le parent, le système reste testé
  await expect(c.locator('#maths-local')).toBeHidden();
  await c.locator('#maths-local').evaluate(e => { e.hidden = false; });
  await c.locator('#maths-local summary').click();
  await expect(c.locator('#maths-aide-active')).toBeHidden();
  await c.locator('#maths-classe').selectOption('6e');
  await c.locator('#maths-format').selectOption('N');
  await c.locator('#maths-nb').selectOption('5');
  await expect(c.locator('#maths-aide-active')).not.toBeChecked();
  await c.locator('#maths-aide-active').check();
  await c.locator('#maths-preparer').click();
  const enonces = await c.locator('#maths-apercu li').allTextContents();
  await c.locator('#maths-creer').click();
  await expect(c.locator('#maths-resultat .ok')).toContainText('5 questions');
  await page.goto(famille.enfant);
  const quiz = await lancerQuiz(page, 'Multiplications · 6e · série 1');
  await quiz.getByRole('button',{name:/Commencer le quiz/}).click();
  for (let i=0;i<5;i++) {
    await quiz.locator('#ans-input').fill('99999');
    await quiz.locator('#ans-input').press('Enter');
    await quiz.locator('.next-btn').click();
  }
  await expect(quiz.locator('.result-score')).toHaveText('0/5');
  const aide = quiz.locator('.entrainement');
  await aide.locator('summary').click();
  const question = (await aide.locator('label').innerText()).trim();
  expect(enonces).not.toContain(question);
  const [a,b] = question.match(/\d+/g).map(Number);
  await aide.locator('input').fill('99999');
  await aide.locator('button').click();
  await expect(aide.locator('[role=status]')).toContainText('Voici la correction');
  await aide.locator('input').fill(String(a*b));
  await aide.locator('button').click();
  await expect(aide.locator('[role=status]')).toContainText('Bravo');
  await expect(quiz.locator('.result-score')).toHaveText('0/5');
  await expect(quiz.locator('.review-section .review-item')).toHaveCount(5);
});

test('UX-005 · plusieurs profils et génération automatique après un échec simulé', async ({page, famille}) => {
  test.setTimeout(120000);
  const capture = async nom => {
    if (process.env.SQ_UX) await page.screenshot({scale:'css',path: process.env.SQ_UX + '/' + nom + '.png'});
  };
  await page.goto(famille.invitation);
  await fermerConseilInstallation(page);
  const p = cadre(page);
  await p.getByRole('tab', { name: /Réglages/ }).click();
  await p.locator('#choix-classe').selectOption('6e');
  await expect(p.locator('#choix-classe option[selected]')).toHaveAttribute('value','6e');
  await expect(p.locator('#choix-classe')).toBeEnabled();
  await p.getByPlaceholder('Prénom', { exact: true }).fill('Robin');
  await p.locator('#nouvel-classe').selectOption('CE2');
  await p.getByRole('button', { name: 'Ajouter un enfant' }).click();
  await p.locator('#choix-suivi select').selectOption({ label: 'Robin' });
  await expect(p.locator('#choix-suivi select option:checked')).toContainText('Robin');
  await p.locator('#suite-profil a').click();
  await page.setViewportSize({width:390,height:844});
  await expect(p.locator('#changer-profil label')).toHaveCount(2);
  await expect(p.locator('#progression span')).toHaveCount(4);
  await p.getByRole('radio',{name:/Camille/}).check();
  await verifierLargeurs(page);
  await capture('long-1');
  await p.locator('#confirmer').click();
  await expect(p.locator('#destinataire')).toContainText('Camille');
  await expect(p.locator('#destinataire')).toContainText('6e');
  let panne = true;
  await page.route('https://generativelanguage.googleapis.com/**', async route => {
    if (route.request().method() === 'GET') return route.fulfill({json:{models:[]}});
    if (panne) return route.fulfill({status:403,json:{error:{message:'Refus simulé'}}});
    const text = route.request().postData().includes('inline_data') ? [entete, ...lignes].join('\n') : '[]';
    await route.fulfill({json:{candidates:[{content:{parts:[{text}]}}]}});
  });
  await p.locator('#g-photos').setInputFiles(require('node:path').join(__dirname, '../../docs/icone-96.png'));
  await expect(p.locator('#g-vignettes img')).toHaveCount(1);
  await expect(p.locator('#g-camera')).toHaveAttribute('capture','environment');
  await p.locator('#g-camera').setInputFiles(require('node:path').join(__dirname, '../../docs/icone-96.png'));
  await p.getByRole('button',{name:'Avancer la page 2'}).click();
  await p.getByRole('button',{name:'Retirer la page 1'}).click();
  await verifierLargeurs(page);
  await capture('long-2');
  await p.locator('#suivant').click();
  await p.locator('#parametres summary').click();
  await p.locator('#nb').selectOption('30');
  await p.locator('#precedent').click();
  await expect(p.locator('#g-vignettes img')).toHaveCount(1);
  await p.locator('#suivant').click();
  await expect(p.locator('#nb')).toHaveValue('30');
  await p.locator('#parametres summary').click();
  await capture('long-3');
  await p.locator('#g-configurer').click();
  await expect(p.locator('#progression')).toHaveText('✓✓✓45');
  await verifierLargeurs(page);
  await capture('07-photos');
  await p.locator('#g-retour').click();
  await expect(p.locator('#nb')).toHaveValue('30');
  await p.locator('#g-configurer').click();
  await p.locator('#g-cle').fill('incomplète');
  await p.locator('#g-enregistrer').click();
  await expect(p.locator('#g-etat')).toContainText('clé complète');
  await p.locator('#g-cle').fill('AQ.' + 'x'.repeat(35));
  await p.locator('#g-enregistrer').click();
  await expect(p.locator('#g-avec-cle')).toBeVisible();
  await expect(p.locator('#g-resultat .ko')).toBeVisible();
  await expect(p.locator('#progression [aria-current]')).toHaveText('3');
  await capture('08-erreur');
  panne = false;
  await p.locator('#g-creer').evaluate(b => { b.click(); b.click(); });
  await expect(p.locator('#g-resultat .ok')).toContainText(titre);
  await expect(p.locator('#g-vignettes img')).toHaveCount(0);
  await expect(p.locator('#g-resultat .principal')).toBeVisible();
  await expect(p.locator('#fin')).toContainText('Le quiz de Camille est prêt');
  await expect(p.locator('#fin .resume')).toContainText('5 questions');
  await verifierLargeurs(page);
  await capture('long-4');
  await p.locator('.encore').click();
  await expect(p.locator('#guide')).toBeVisible();
  await p.locator('#confirmer').click();
  await expect(p.locator('#pages')).toContainText('0 page');
  await expect(p.locator('#nb')).toHaveValue('20');
});

test('Création adulte sans photo et double clic', async ({page, famille}) => {
  await famille.essaiLocal();
  await famille.sansProfil();
  await page.goto(famille.invitation);
  const c = cadre(page);
  await c.locator('#premier-nom').fill('Alex');
  await c.locator('#premier-niveau').selectOption('adulte');
  await c.locator('#bienvenue button.principal').click();
  await c.locator('#suite-profil a').click();
  await ouvrirMethode(c);
  await expect(c.locator('#reponse')).toHaveAttribute('placeholder', /Collez ici/);
  expect(await c.locator('body').evaluate(() => window.__consignes.messageCourt())).toContain('Vouvoie l’apprenant adulte.');
  let publications = 0;
  page.on('request', r => { if (r.method() === 'POST' && r.postData()?.includes('apiAjouterQuiz')) publications++; });
  await c.locator('#reponse').fill([entete,...lignes].join('\n'));
  expect(await c.locator('#creer').evaluate(b => {
    b.click(); b.click();
    return b.ownerDocument.querySelector('#progression').textContent;
  })).toBe('✓✓3');
  await expect(c.locator('#fin')).toContainText('Votre quiz est prêt');
  await expect(c.locator('#fin')).not.toContainText('mon enfant');
  await expect(c.locator('#fin')).not.toContainText(/QR code/i);
  await c.locator('#fin .brille').click();
  await expect(c.frameLocator('#apercu-creation').locator('body')).toContainText('Commencer le quiz');
  expect(publications).toBe(1);
});

test('Création · changer de destinataire conserve le brouillon et publie sur le profil choisi', async ({page, famille}) => {
  test.setTimeout(120000);
  await page.goto(famille.invitation);
  await fermerConseilInstallation(page);
  const c = cadre(page);
  await c.getByRole('tab', {name:/Réglages/}).click();
  await c.getByPlaceholder('Prénom', {exact:true}).fill('Alex');
  await c.locator('#nouvel-classe').selectOption('adulte');
  await c.getByRole('button', {name:'Ajouter un profil adulte'}).click();
  await c.locator('#choix-suivi select').selectOption({ label: 'Alex' });
  await expect(c.locator('#choix-suivi select option:checked')).toContainText('Alex');
  const id = new URL(page.url()).searchParams.get('e');
  expect(id).toBeTruthy();
  await c.locator('#suite-profil a').click();
  await c.getByRole('radio',{name:/Camille/}).check();
  await c.locator('#confirmer').click();
  await expect(c.locator('#destinataire')).toContainText('Camille');
  await c.locator('#g-photos').setInputFiles(require('node:path').join(__dirname, '../../docs/icone-96.png'));
  await ouvrirMethode(c);
  const texte = [entete,...lignes].join('\n');
  await c.locator('#reponse').fill(texte);
  await c.locator('#precedent').click();
  await c.locator('#profils').click();
  await c.getByRole('radio',{name:/Alex/}).check();
  await c.locator('#confirmer').click();
  await expect(c.locator('#destinataire')).toContainText('Mes révisions');
  await expect(c.locator('#g-vignettes img')).toHaveCount(1);
  await c.locator('#suivant').click();
  await expect(c.locator('#reponse')).toBeVisible();
  await expect(c.locator('#reponse')).toHaveValue(texte);
  await c.locator('#creer').click();
  await expect(c.locator('#fin')).toContainText('Votre quiz est prêt');
  await expect(c.locator('#progression .fait')).toHaveText(['✓', '✓', '✓', '✓']);
  await expect(c.locator('#progression [aria-current]')).toHaveCount(0);
  await page.goto(famille.enfant + '&e=' + id);
  await expect(c.locator('a.card').filter({hasText:titre})).toHaveCount(1);
  await expect(c.locator('#salut')).toHaveText('Bonjour Alex !');
  await expect(c.locator('#accueil-consigne')).toContainText('Choisissez un quiz');
  await page.goto(famille.enfant);
  await expect(c.locator('#salut')).toHaveText('Salut Camille !');
  await expect(c.locator('#accueil-consigne')).toContainText('Choisis un quiz');
  await expect(c.locator('a.card').filter({hasText:titre})).toHaveCount(0);
});

test('Essai après création · retour au partage avant, pendant et après une partie parfaite', async ({page, famille}) => {
  await famille.essaiLocal();
  await creerQuiz(page, famille);
  const c = cadre(page);
  const quiz = c.frameLocator('#apercu-creation');
  const envois = [];
  page.on('request', r => {
    if (r.method() === 'POST' && /enregistrer|signaler|apiAjouterQuiz/i.test(r.postData() || '')) envois.push(r.url());
  });
  const ouvrir = async () => {
    await c.locator('#fin .brille').click();
    await expect(quiz.getByRole('button', {name:/Commencer le quiz/})).toBeVisible();
    expect(await quiz.locator('body').evaluate(() => window.__UQ.apercu)).toBe(true);
  };
  const retour = async () => {
    await c.getByRole('button', {name:'Fermer l’aperçu'}).click();
    await expect(c.locator('#apercu-creation')).toHaveCount(0);
    await expect(c.locator('#fin .principal')).toBeVisible();
    await expect(c.locator('#fin')).toContainText(titre);
    expect(await famille.parties()).toBe(0);
    expect(envois).toHaveLength(0);
  };
  await ouvrir();
  await retour();
  await ouvrir();
  await quiz.getByRole('button', {name:/Commencer le quiz/}).click();
  await expect(quiz.locator('.counter')).toHaveText('Question 1 / 5');
  await retour();
  await ouvrir();
  await jouerFormes(page, false, undefined, quiz);
  const merci = quiz.locator('#capy-overlay .capy-close');
  try {
    await merci.waitFor({state:'visible', timeout:2000});
    await merci.click();
  } catch (e) {
    if (e.name !== 'TimeoutError' || await merci.isVisible()) throw e;
  }
  await expect(quiz.locator('.bp-nouveau')).toHaveCount(0);
  expect(await quiz.locator('body').evaluate(() => Suivi.enAttente())).toBe(0);
  await retour();
});

for (const garde of [true, false]) {
  test(`Dernier enfant : écran de fin avec quiz ${garde ? 'conservés' : 'à la corbeille'}`, async ({ page, famille }) => {
    await page.goto(famille.invitation);
    await fermerConseilInstallation(page);
    // Le faux Google ne passe pas par le relais qui confirme la suppression complète.
    await page.route('**/exec**', async route => {
      const req = route.request();
      if (req.method() !== 'POST' || req.postDataJSON()?.action !== 'apiSupprimerSite') return route.fallback();
      await route.fulfill({ json: { r: { complet: true, garde } } });
    });
    const parent = cadre(page);
    await parent.getByRole('tab', { name: /Réglages/ }).click();
    const danger = parent.locator('#suppr');
    if (!garde) {
      await danger.locator('[data-raz="resultats"]').check();
      await danger.locator('[data-raz="quiz"]').check();
    }
    await danger.locator('#suppr-site').check();
    await danger.getByRole('textbox').fill('Camille');
    await danger.getByRole('button', { name: 'Supprimer le compte de Camille' }).click();
    await expect(parent.getByRole('heading', { name: /Merci d'avoir utilisé SoccaQuiz/ })).toBeInViewport();
    await expect(parent.getByText(garde ? /sont gardés dans votre Drive/ : /sont dans la corbeille de votre Drive/)).toBeVisible();
    const retour = parent.getByRole('link', { name: 'Revenir sur soccaquiz.fr' });
    await expect(retour).toBeVisible();
    await expect(retour).toHaveAttribute('href', 'https://soccaquiz.fr/');
  });
}
