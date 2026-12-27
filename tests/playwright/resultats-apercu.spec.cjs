const { test, expect, cadre } = require('./soccaquiz.fixture.cjs');

async function partieConfirmationPerdue(page, famille, titre) {
  const formes = [
    ['Un triangle a trois côtés.', 'Vrai', 'Compte les côtés.'],
    ['Un rectangle a deux côtés.', 'Faux', 'Il possède quatre côtés.'],
    ['Un cercle a des coins.', 'Faux', 'Son contour est rond.'],
    ['Un carré a quatre côtés.', 'Vrai', 'Ils ont la même longueur.'],
    ['Un triangle a quatre sommets.', 'Faux', 'Il en possède trois.']
  ];
  const texte = ['T|' + titre + '|Les formes|maths|🔷|⭐',
    ...formes.map(([q,r,exp])=>'V|'+q+'|'+r[0]+'|'+exp)].join('\n');
  await page.goto(famille.invitation);
  if (test.info().project.use.isMobile) await page.locator('#astuce').getByRole('button',{name:'OK'}).click();
  const c = cadre(page);
  await c.getByRole('tab',{name:/^Quiz/}).click();
  await c.locator('#p-quiz').getByRole('link',{name:'Créer un quiz',exact:true}).click();
  await c.locator('#importer-quiz').click();
  await c.locator('#reponse').fill(texte);
  await c.locator('#creer').click();
  await expect(c.locator('#resultat .ok')).toContainText('5 questions');
  await page.goto(famille.enfant);
  await c.locator('a.card').filter({hasText:titre}).click();
  await expect(c.getByRole('button',{name:/Commencer le quiz/})).toBeVisible();
  const estEnregistrement = r => r.method()==='POST' && r.postDataJSON()?.api==='enregistrer';
  const tentatives=[];
  page.on('request',r=>{if(estEnregistrement(r))tentatives.push(JSON.parse(r.postDataJSON().d)._id);});
  famille.perdreProchaineConfirmation();
  await c.getByRole('button',{name:/Commencer le quiz/}).click();
  for(let i=0;i<formes.length;i++){
    await expect(c.locator('.counter')).toHaveText('Question '+(i+1)+' / 5');
    const question=(await c.locator('.question-text').innerText()).trim();
    const f=formes.find(x=>x[0]===question);
    expect(f).toBeDefined();
    await c.locator('.opt-btn').filter({has:c.getByText(f[1],{exact:true})}).click();
    await c.locator('.next-btn').click();
  }
  await expect(c.locator('.result-score')).toHaveText('5/5');
  await expect(c.locator('.attente-envoi')).toHaveAttribute('data-etat','attente');
  return {c, estEnregistrement, tentatives};
}

test('Résultats · un aperçu parent ne vide pas la partie enfant en attente', async ({page, famille}) => {
  const {c, estEnregistrement, tentatives}=await partieConfirmationPerdue(page, famille, 'Recette résultat conservé pendant un aperçu');
  const vrai=page.url(), apercu=new URL(vrai);
  apercu.searchParams.set('apercu','1');
  expect(tentatives).toHaveLength(1);
  expect(await famille.parties()).toBe(1);
  await page.goto(apercu.href);
  await expect(c.getByRole('button',{name:/Commencer le quiz/})).toBeVisible();
  await expect.poll(()=>c.locator('body').evaluate(()=>window.__UQ.apercu)).toBe(true);
  // Même file locale que le vrai quiz ; un envoi demandé explicitement ne doit pas la vider.
  const reste=await c.locator('body').evaluate(async()=>{
    await window.Suivi.envoyerFile();
    return window.Suivi.partiesEnAttente().map(r=>r._id);
  });
  expect(reste).toEqual(tentatives);
  expect(tentatives).toHaveLength(1);
  const [confirmation]=await Promise.all([
    page.waitForResponse(r=>estEnregistrement(r.request())),
    page.goto(vrai),
  ]);
  expect(await confirmation.json()).toMatchObject({ok:true,deja:true});
  await expect.poll(()=>c.locator('body').evaluate(()=>window.Suivi.enAttente())).toBe(0);
  expect(tentatives).toEqual([tentatives[0],tentatives[0]]);
  expect(await famille.parties()).toBe(1);
});


test('Résultats · confirmation perdue, réessai automatique sans recharger ni reconnecter', async ({page, famille}) => {
  await page.clock.install();
  const {c, estEnregistrement, tentatives}=await partieConfirmationPerdue(page, famille, 'Recette reprise résultat automatique');
  const adresse=page.url();
  expect(tentatives).toHaveLength(1);
  expect(await famille.parties()).toBe(1);
  await expect.poll(()=>c.locator('body').evaluate(()=>window.Suivi.enAttente())).toBe(1);
  const [confirmation]=await Promise.all([
    page.waitForResponse(r=>estEnregistrement(r.request())),
    page.clock.fastForward(36000),
  ]);
  expect(await confirmation.json()).toMatchObject({ok:true,deja:true});
  await expect.poll(()=>c.locator('body').evaluate(()=>window.Suivi.enAttente())).toBe(0);
  await expect(c.locator('.attente-envoi')).toHaveAttribute('data-etat','confirme');
  await expect(c.locator('.attente-envoi')).toHaveText('Résultat enregistré.');
  await expect(c.locator('.attente-envoi')).toHaveAttribute('role','status');
  await expect(c.locator('.attente-envoi')).toHaveCount(1);
  expect(page.url()).toBe(adresse);
  expect(tentatives).toEqual([tentatives[0],tentatives[0]]);
  expect(await famille.parties()).toBe(1);
});
