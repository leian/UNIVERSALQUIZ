const { test, expect, cadre } = require('./soccaquiz.fixture.cjs');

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

async function formulaireImport(page) {
  const parent = cadre(page);
  await parent.getByRole('tab', { name: /^Exercices/ }).click();
  await parent.locator('#p-quiz').getByRole('link', { name: 'Créer un exercice', exact: true }).click();
  await expect(page).toHaveURL(/#ajouter$/);
  await cadre(page).getByText('Ça ne marche pas ?', { exact: true }).click();
}

async function importer(page, texte) {
  const contenu = cadre(page);
  await contenu.locator('#reponse').fill(texte);
  await contenu.getByRole('button', { name: /Créer l'exercice/ }).click();
}

async function creerQuiz(page, famille) {
  await ouvrirImport(page, famille);
  await importer(page, [entete, ...lignes].join('\n'));
  await expect(cadre(page).locator('#resultat .ok')).toContainText('5 questions');
}

async function jouerFormes(page, faireUneErreur = false) {
  const quiz = cadre(page);
  await quiz.getByRole('button', { name: /Commencer la mission/ }).click();
  const vues = new Set();
  let questionRatee;
  for (let numero = 0; numero < formes.length; numero++) {
    await expect(quiz.locator('.counter')).toHaveText(`Question ${numero + 1} / 5`);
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
    await expect(quiz.locator('.opt-btn.correct')).toContainText(reponse);
    await expect(quiz.locator('.score-badge')).toContainText(`${numero + 1 - Number(faireUneErreur)} pts`);
    await quiz.locator('.next-btn').click();
  }
  await expect(quiz.locator('.result-score')).toHaveText(faireUneErreur ? '4/5' : '5/5');
  return questionRatee;
}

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

test('SQ-QUI-001 · rejette le texte libre et un quiz trop court', async ({ page, famille }) => {
  await ouvrirImport(page, famille);
  for (const [texte, message] of [
    ['Voici une leçon sans question à importer.', /ne trouve pas le quiz dans ce texte/i],
    [[entete, lignes[0]].join('\n'), /1 question\(s\) valable/],
  ]) {
    await importer(page, texte);
    await expect(cadre(page).locator('#resultat .ko')).toContainText(message);
    await expect(cadre(page).locator('#resultat .ok')).toHaveCount(0);
  }
  await page.goto(famille.enfant);
  await expect(cadre(page).locator('a.card')).toHaveCount(1);
  await expect(cadre(page).getByText(titre, { exact: true })).toHaveCount(0);
});

test('SQ-QUI-002/005 · import, filtre et persistance du quiz', async ({ page, famille }) => {
  await creerQuiz(page, famille);
  await page.goto(famille.enfant);
  const accueil = cadre(page);
  const recherche = accueil.getByRole('searchbox', { name: 'Chercher une mission' });
  await recherche.fill('zzrecetteaucun');
  await expect(accueil.getByText('Aucune mission ne correspond à ta recherche.')).toBeVisible();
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
  await parent.getByRole('tab', { name: /^Exercices/ }).click();
  const bilan = parent.getByRole('row').filter({ hasText: titre });
  const envois = [];
  page.on('request', request => {
    if (request.method() === 'POST' && /enregistrer|signaler/.test(request.postData() || '')) {
      envois.push(request.url());
    }
  });
  await bilan.getByRole('link', { name: 'Tester' }).click();
  await expect(page).toHaveURL(/apercu=1/);
  await jouerFormes(page);
  await expect(cadre(page).locator('.bp-nouveau')).toHaveCount(0);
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
  const nomAffiche = parent.locator('#famille summary');
  const reglages = parent.getByRole('tab', { name: /Réglages/ });
  await reglages.click();
  await parent.getByPlaceholder('Prénom', { exact: true }).fill('Robin');
  await parent.locator('#nouvel-classe').selectOption('CE2');
  await parent.getByRole('button', { name: 'Ajouter un enfant' }).click();
  await parent.getByRole('link', { name: /Ouvrir l'espace parent de Robin/ }).click();
  await expect(nomAffiche).toContainText('Robin CE2');
  await parent.getByRole('tab', { name: /^Exercices/ }).click();
  await expect(parent.locator('#liste-quiz')).not.toContainText(titre);

  await reglages.click();
  await parent.getByLabel('Nouveau prénom :').fill('Nino');
  await parent.locator('#renommer-go').click();
  await expect(nomAffiche).toContainText('Nino CE2');
  await page.reload();
  await expect(nomAffiche).toContainText('Nino CE2');

  await nomAffiche.click();
  await parent.locator('#famille').getByRole('link', { name: /Camille/ }).click();
  await expect(nomAffiche).toContainText('Camille');
  await parent.getByRole('tab', { name: /^Exercices/ }).click();
  await expect(parent.locator('#liste-quiz')).toContainText(titre);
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
  await quiz.getByRole('button', { name: /Commencer la mission/ }).click();
  const champ = quiz.locator('#ans-input');
  await quiz.getByRole('button', { name: /Valider/ }).click();
  await expect(champ).toBeEnabled();
  await expect(quiz.locator('.score-badge')).toContainText('0 pts');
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
    `Q|${qcm}|Carré|Losange|Trapèze|Le carré possède quatre côtés égaux et quatre angles droits.`,
    `N|${nombre}|1,414|0,01|La racine carrée de deux vaut environ 1,414.`,
    `V|${vraiFaux}|V|Un triangle a bien trois sommets.|`,
  ].join('\n'));
  await expect(cadre(page).locator('#resultat .ok')).toContainText('3 questions');

  await page.goto(famille.enfant);
  const quiz = cadre(page);
  await quiz.locator('a.card').filter({ hasText: titreMixte }).click();
  await quiz.getByRole('button', { name: /Moyen/ }).click();
  await quiz.getByRole('button', { name: /Commencer la mission/ }).click();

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
  await quiz.getByRole('button', { name: /Commencer la mission/ }).click();
  const texte = (await quiz.locator('.question-text').innerText()).trim();
  const question = formes.find(([enonce]) => enonce === texte);
  expect(question, texte).toBeDefined();
  await quiz.locator('.opt-btn').filter({ has: quiz.getByText(question[1], { exact: true }) }).click();
  await quiz.locator('.next-btn').click();
  await expect(quiz.locator('.counter')).toHaveText('Question 2 / 5');

  const quitter = quiz.locator('.barre-quiz a.btn-myquiz');
  const dialogue = quiz.getByRole('alertdialog', { name: 'Quitter la mission ?' });
  await quitter.click();
  await expect(dialogue).toBeVisible();
  await dialogue.getByRole('button', { name: 'Continuer', exact: true }).click();
  await expect(dialogue).toBeHidden();
  await expect(quiz.locator('.counter')).toHaveText('Question 2 / 5');
  await expect(quiz.locator('.score-badge')).toContainText('1 pts');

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
    `O|${ordre}|Les enfants|jouent|dans la cour.`,
  ];
  await ouvrirImport(page, famille);
  await importer(page, textes.join('\n'));
  await expect(cadre(page).locator('#resultat .ok')).toContainText('3 questions');

  await page.goto(famille.enfant);
  const quiz = cadre(page);
  await quiz.locator('a.card').filter({ hasText: titreInteractif }).click();
  await quiz.getByRole('button', { name: /Costaud/ }).click();
  await quiz.getByRole('button', { name: /Commencer la mission/ }).click();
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
  await quiz.getByRole('button', { name: /Commencer la mission/ }).click();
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
  await quiz.getByRole('button', { name: /Commencer la mission/ }).click();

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
      await mitochondrie.click();
      await expect(mitochondrie).toHaveClass(/\bko\b/);
      await expect(noyau).toHaveClass(/\bok\b/);
      await expect(quiz.locator('.explanation')).toContainText('Le noyau est la grande zone ronde du schéma.');
    } else if (texte === legender) {
      await expect(quiz.locator('.ex-valider')).toBeDisabled();
      await quiz.getByRole('button', { name: 'Noyau', exact: true }).click();
      if (hasTouch) await noyau.tap();
      else await noyau.click();
      await expect(noyau).toHaveClass(/\bpose\b/);
      await expect(quiz.locator('.ex-valider')).toBeDisabled();
      await quiz.getByRole('button', { name: 'Mitochondrie', exact: true }).click();
      await mitochondrie.click();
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

test('Partager un quiz puis supprimer uniquement la copie en gardant son résultat', async ({ page, famille }) => {
  await creerQuiz(page, famille);
  await page.goto(famille.parent);
  const parent = cadre(page);
  await parent.getByRole('tab', { name: /Réglages/ }).click();
  await parent.getByPlaceholder('Prénom', { exact: true }).fill('Robin');
  await parent.locator('#nouvel-classe').selectOption('CE2');
  await parent.getByRole('button', { name: 'Ajouter un enfant' }).click();
  await expect(parent.getByRole('link', { name: /Ouvrir l'espace parent de Robin/ })).toBeVisible();

  await parent.getByRole('tab', { name: /^Exercices/ }).click();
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

  await parent.locator('#famille summary').click();
  await parent.locator('#famille').getByRole('link', { name: /Robin/ }).click();
  await expect(parent.locator('#famille summary')).toContainText('Robin');
  const adresseParentRobin = page.url();
  await expect(parent.getByText(/Aucune partie enregistrée/)).toBeVisible();
  await parent.getByRole('tab', { name: /^Exercices/ }).click();
  await expect(ligne).toHaveCount(1);

  const [siteRobin] = await Promise.all([
    page.waitForEvent('popup'),
    parent.locator('#lien-enfant').click(),
  ]);
  const adresseEnfant = new URL(famille.enfant);
  adresseEnfant.searchParams.set('e', new URL(adresseParentRobin).searchParams.get('e'));
  await expect(siteRobin).toHaveURL(adresseEnfant.href);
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

  await parent.getByRole('tab', { name: /^Exercices/ }).click();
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
  await parent.getByRole('tab', { name: /^Exercices/ }).click();
  await expect(parent.locator('#liste-quiz').getByRole('row').filter({ hasText: 'Les capitales' })).toBeVisible();
  await expect(ligne).toHaveCount(0);

  await page.goto(adresseEnfant.href);
  await expect(cadre(page).locator('a.card').filter({ hasText: 'Les capitales' })).toBeVisible();
  await expect(cadre(page).locator('a.card').filter({ hasText: titre })).toHaveCount(0);

  await page.goto(famille.parent);
  await expect(parent.locator('#famille summary')).toContainText('Camille');
  await expect(parent.getByText(/Aucune partie enregistrée/)).toBeVisible();
  await parent.getByRole('tab', { name: /^Exercices/ }).click();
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

    await expect(quiz.getByRole('button', { name: /Commencer la mission/ })).toBeVisible();

    const adresseQuiz = page.url();

    // Le Drive simulé passe par un intercepteur. Couper aussi les requêtes vers cet intercepteur.
    const bloquerDrive = route => route.abort('internetdisconnected');
    await context.route('**/exec**', bloquerDrive);
    await context.setOffline(true);
    try {
      await jouerFormes(page);
      await expect(quiz.locator('.attente-envoi')).toContainText('Résultat gardé sur cet appareil');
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
    await expect(quizRepris.getByRole('button', { name: /Commencer la mission/ })).toBeVisible();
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
    await expect(quiz.getByRole('button', { name: /Commencer la mission/ })).toBeVisible();
  }
  const adresseQuiz = page.url();

  const bloquerDrive = route => route.abort('internetdisconnected');
  await context.route('**/exec**', bloquerDrive);
  await context.setOffline(true);
  try {
    for (const { onglet, erreur } of partiesHorsLigne) {
      await jouerFormes(onglet, erreur);
      await expect(cadre(onglet).locator('.attente-envoi')).toContainText('Résultat gardé sur cet appareil');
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
  await expect(quizRepris.getByRole('button', { name: /Commencer la mission/ })).toBeVisible();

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
  await expect(quiz.locator('.attente-envoi')).toContainText('Résultat gardé sur cet appareil');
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
  const demarrer = { name: /Commencer la mission/ };
  await expect(quiz.getByRole('button', demarrer)).toBeVisible();

  const autreOnglet = await context.newPage();
  await autreOnglet.goto(page.url());
  await expect(cadre(autreOnglet).getByRole('button', demarrer)).toBeVisible();

  const bloquerDrive = route => route.abort('internetdisconnected');
  await context.route('**/exec**', bloquerDrive);
  await context.setOffline(true);
  try {
    await jouerFormes(page);
    await expect(quiz.locator('.attente-envoi')).toContainText('Résultat gardé sur cet appareil');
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
    await parent.getByRole('link', { name: /Ouvrir l'espace parent de Robin/ }).click();
    await expect(parent.locator('#famille summary')).toContainText('Robin');
    const adresseParentRobin = page.url();
    const idRobin = new URL(adresseParentRobin).searchParams.get('e');
    expect(idRobin).toBeTruthy();
    const adresseEnfantRobin = new URL(famille.enfant);
    adresseEnfantRobin.searchParams.set('e', idRobin);

    let quizRobin;
    let adresseQuizRobin;
    if (jouerRobin) {
      await formulaireImport(page);
      await importer(page, [entete, ...lignes].join('\n'));
      await expect(cadre(page).locator('#resultat .ok')).toContainText('5 questions');
      quizRobin = await context.newPage();
      await quizRobin.goto(adresseEnfantRobin.href);
      const contenuRobin = cadre(quizRobin);
      await contenuRobin.locator('a.card').filter({ hasText: titre }).click();
      await expect(contenuRobin.getByRole('button', { name: /Commencer la mission/ })).toBeVisible();
      adresseQuizRobin = quizRobin.url();
    }

    await page.goto(famille.enfant);
    const quizCamille = cadre(page);
    await quizCamille.locator('a.card').filter({ hasText: titre }).click();
    await expect(quizCamille.getByRole('button', { name: /Commencer la mission/ })).toBeVisible();
    const adresseQuizCamille = page.url();

    const bloquerDrive = route => route.abort('internetdisconnected');
    await context.route('**/exec**', bloquerDrive);
    await context.setOffline(true);
    try {
      await jouerFormes(page);
      await expect(quizCamille.locator('.attente-envoi')).toContainText('Résultat gardé sur cet appareil');
      await expect.poll(() => quizCamille.locator('body').evaluate(() => window.Suivi.enAttente())).toBe(1);
      expect(await famille.parties()).toBe(0);
      if (quizRobin) {
        await jouerFormes(quizRobin, true);
        await expect(cadre(quizRobin).locator('.attente-envoi')).toContainText('Résultat gardé sur cet appareil');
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
    await expect(cadreSite.getByRole('button', { name: /Commencer la mission/ })).toBeVisible();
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
  await expect(contenu.getByRole('button', { name: /Commencer la mission/ })).toBeVisible();
  return contenu;
}

async function ajouterRobin(page, famille) {
  await page.goto(famille.parent);
  const parent = cadre(page);
  await parent.getByRole('tab', { name: /Réglages/ }).click();
  await parent.getByPlaceholder('Prénom', { exact: true }).fill('Robin');
  await parent.locator('#nouvel-classe').selectOption('CE2');
  await parent.getByRole('button', { name: 'Ajouter un enfant' }).click();
  await parent.getByRole('link', { name: /Ouvrir l'espace parent de Robin/ }).click();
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
  await quiz.getByRole('button', { name: /Commencer la mission/ }).click();
  const carte = quiz.getByRole('img', { name: 'Schéma' });
  const pointer = async (x, y) => {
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
    await quiz.getByRole('button', { name: /Commencer la mission/ }).click();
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
  await quiz.getByRole('button', { name: /Commencer la mission/ }).click();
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
    'Q|Quel animal miaule ?|Le chat|Le chien|Le cheval|Le mouton|Le chat miaule.',
    'Q|Quel animal aboie ?|Le chien|Le chat|Le cheval|Le mouton|Le chien aboie.',
    'Q|Quel animal hennit ?|Le cheval|Le chat|Le chien|Le mouton|Le cheval hennit.',
  ].join('\n'));
  await expect(cadre(page).locator('#resultat .ok')).toContainText('3 questions');
  await page.goto(famille.enfant);
  const quiz = await lancerQuiz(page, nom);
  const niveau = libelle => quiz.getByRole('button', { name: new RegExp(libelle) });
  await niveau('Moyen').click();
  await expect(niveau('Moyen')).toHaveAttribute('aria-pressed', 'true');
  await niveau('Facile').click();
  await expect(niveau('Facile')).toHaveAttribute('aria-pressed', 'true');
  await quiz.getByRole('button', { name: /Commencer la mission/ }).click();
  await expect(quiz.locator('.question-text')).toBeVisible();
  await expect(quiz.getByRole('textbox')).toHaveCount(0);
  expect(await quiz.locator('.opt-btn').count()).toBeLessThanOrEqual(3);
  await expect(quiz.locator('.opt-btn').first()).toBeVisible();

  await page.goto(famille.enfant);
  await lancerQuiz(page, nom);
  await niveau('Costaud').click();
  await expect(niveau('Costaud')).toHaveAttribute('aria-pressed', 'true');
  await quiz.getByRole('button', { name: /Commencer la mission/ }).click();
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
  const carte = panneau.locator('.bib-carte').filter({ has: parent.getByRole('heading', { name: 'Les spécialités niçoises' }) });
  await carte.getByRole('button', { name: 'Aperçu' }).click();
  await expect(carte.getByText('Quelle spécialité est préparée à partir de pois chiches ?', { exact: true })).toBeVisible();
  await carte.getByRole('button', { name: 'Ajouter à mon site' }).click();
  await expect(carte.getByRole('button', { name: /Ajouté sur le site|Sur ton site/ })).toBeDisabled();
  await page.goto(famille.enfant);
  const quiz = await lancerQuiz(page, 'Les spécialités niçoises');
  await quiz.getByRole('button', { name: /Commencer la mission/ }).click();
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
  await parent.getByRole('tab', { name: /^Exercices/ }).click();
  await expect(parent.getByRole('row').filter({ hasText: titre })).toBeVisible();

  await reglages.click();
  await danger.getByRole('checkbox', { name: /^Ses exercices/ }).check();
  await confirmer.fill('Camille');
  await remettre.click();
  await expect(danger.getByText(/exercice\(s\) à la corbeille/)).toBeVisible();
  await page.goto(famille.parent);
  await parent.getByRole('tab', { name: /^Exercices/ }).click();
  await expect(parent.locator('#liste-quiz').getByText(/Aucun exercice pour l'instant/)).toBeVisible();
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
    await expect(enfant.getByRole('button', { name: /Commencer la mission/ })).toBeVisible();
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
  await parent.getByRole('tab', { name: /^Exercices/ }).click();
  await expect(parent.getByRole('row').filter({ hasText: titre })).toBeVisible();
});

test('Créer sans Gemini : coller Q, G, A et R, jouer et renouveler l’addition', async ({ page, famille }) => {
  const nom = 'Recette — import sans Gemini';
  const qcm = 'Quel animal miaule ?';
  const associer = 'Associe les contraires.';
  await ouvrirImport(page, famille);
  await importer(page, [
    `T|${nom}|Quiz mixte|francais|📘|⭐`,
    `Q|${qcm}|Le chat|Le chien|Le cheval|Le chat miaule.`,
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
    await quiz.getByRole('button', { name: /Commencer la mission/ }).click();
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
