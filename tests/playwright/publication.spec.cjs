const { test, expect, cadre } = require('./soccaquiz.fixture.cjs');

test('Publication · confirmation perdue, réessai sans nouveau quiz', async ({page, famille}) => {
  const titre = 'Recette publication unique navigateur';
  const texte = [
    'T|' + titre + '|Les formes|maths|🔷|⭐',
    'V|Un triangle a trois côtés.|V|Compte les côtés.',
    'V|Un rectangle a deux côtés.|F|Il possède quatre côtés.',
    'V|Un cercle a des coins.|F|Son contour est rond.',
    'V|Un carré a quatre côtés.|V|Ils ont la même longueur.',
    'V|Un triangle a quatre sommets.|F|Il en possède trois.'
  ].join('\n');
  await page.goto(famille.invitation);
  if (test.info().project.use.isMobile) await page.locator('#astuce').getByRole('button',{name:'OK'}).click();
  const c = cadre(page);
  await c.getByRole('tab',{name:/^Quiz/}).click();
  await c.locator('#p-quiz').getByRole('link',{name:'Créer un quiz',exact:true}).click();
  await c.locator('#importer-quiz').click();
  await c.locator('#reponse').fill(texte);
  const publications = [];
  page.on('request', r => {
    if (r.method() !== 'POST') return;
    try { const d = r.postDataJSON(); if (d?.action === 'apiAjouterQuiz') publications.push(d.args); } catch (_) {}
  });
  famille.perdreProchainePublication();
  await c.locator('#creer').click();
  await expect(c.getByRole('button',{name:'Réessayer la publication',exact:true})).toBeVisible();
  await expect(c.locator('#fin')).toBeHidden();
  await c.getByRole('button',{name:'Réessayer la publication',exact:true}).click();
  await expect(c.locator('#fin')).toContainText('Aucun doublon');
  expect(publications).toHaveLength(2);
  expect(publications[0][5]).toMatch(/^[a-f0-9]{32}$/);
  expect(publications[1]).toEqual(publications[0]);
  await page.goto(famille.enfant);
  await expect(c.locator('a.card').filter({has:c.getByText(titre,{exact:true})})).toHaveCount(1);
});


test('Publication · fermeture du formulaire après confirmation perdue', async ({page, famille}) => {
  const titre = 'Recette publication à retrouver';
  const texte = [
    'T|' + titre + '|Les formes|maths|🔷|⭐',
    'V|Un triangle a trois côtés.|V|Compte les côtés.',
    'V|Un rectangle a deux côtés.|F|Il possède quatre côtés.',
    'V|Un cercle a des coins.|F|Son contour est rond.',
    'V|Un carré a quatre côtés.|V|Ils ont la même longueur.',
    'V|Un triangle a quatre sommets.|F|Il en possède trois.'
  ].join('\n');
  await page.goto(famille.invitation);
  if (test.info().project.use.isMobile) await page.locator('#astuce').getByRole('button',{name:'OK'}).click();
  const c = cadre(page);
  await c.getByRole('tab',{name:/^Quiz/}).click();
  await c.locator('#p-quiz').getByRole('link',{name:'Créer un quiz',exact:true}).click();
  await c.locator('#importer-quiz').click();
  await c.locator('#reponse').fill(texte);
  const publications = [];
  page.on('request', r => {
    if (r.method() !== 'POST') return;
    try { const d = r.postDataJSON(); if (d?.action === 'apiAjouterQuiz') publications.push(d.args); } catch (_) {}
  });
  famille.perdreProchainePublication();
  await c.locator('#creer').click();
  await expect(c.getByRole('button',{name:'Réessayer la publication',exact:true})).toBeVisible();
  const marqueurs = await c.locator('body').evaluate(() => Object.keys(localStorage).filter(k=>k.startsWith('sq.pub.v1.')).map(k=>[k,localStorage.getItem(k)]));
  expect(marqueurs).toHaveLength(1);
  expect(marqueurs[0][0]).toMatch(/^sq\.pub\.v1\.[a-f0-9]{64}\.[a-f0-9]{32}$/);
  expect(marqueurs[0][1]).toMatch(/^\d+$/);
  await page.reload();
  await expect(c.locator('#reprise-publication-etat')).toContainText('Un quiz déjà enregistré a été retrouvé.');
  expect(publications).toHaveLength(1);
  await c.locator('#reprise-publication-fermer').click();
  await expect(c.locator('#reprise-publication')).toBeHidden();
  await page.reload();
  await expect(c.locator('#reponse')).toBeAttached();
  await expect(c.locator('#reprise-publication')).toBeHidden();
  await page.goto(famille.enfant);
  await expect(c.locator('a.card').filter({has:c.getByText(titre,{exact:true})})).toHaveCount(1);
});
