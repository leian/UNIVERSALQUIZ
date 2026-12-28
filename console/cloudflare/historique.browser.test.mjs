// Exécution locale, réseau extérieur bloqué : CHROME=/usr/bin/chromium node historique.browser.test.mjs
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import admin from './worker.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,headless:true,args:['--no-sandbox']});
const origine='https://console.example.invalid',ctx={access:{aud:'recette',getIdentity:async()=>({email:'soccaquiz@gmail.com'})}};
const k='lecteurs-f/accueil',positions={[k]:{'bonnet-noel':[100,30,50,0]}};
let postes=0;
try{
 for(const viewport of [{width:1200,height:800},{width:375,height:812}]){
  const page=await browser.newPage({viewport});const erreurs=[];let bilanDisponible=false,lecturesBilan=0,lecturesCF=0,cfDisponible=false,cfPartiel=false,lecturesJournal=0,diagnosticsGmail=0;page.on('pageerror',e=>erreurs.push(e.message));page.on('dialog',d=>d.accept());
  await page.route('**/*',async route=>{
   const u=new URL(route.request().url());if(u.origin!==origine)return route.abort();
   let data;
   if(u.pathname==='/api/pilotage')data={erreur:'Recette simulée'};
   if(u.pathname==='/api/saisons')data=route.request().method()==='POST'?(postes++,{forcee:'hiver',local:true,plan:{path:'src/Code.gs',forcee:'hiver'}}):{base:'a'.repeat(40),catalogue:{accessoires:[{id:'bonnet-noel',nom:'Bonnet',saison:'noel',place:'tete'}]},auto:positions,reglages:{},dispo:['bonnet-noel'],forcee:'',jeton:false};
   if(u.pathname==='/api/journal-mails'){assert.equal(route.request().method(),'GET');lecturesJournal++;data={plafond:5,tentatives24h:2,lignes:[{date:1790000000000,usage:'essai',statut:'incertain'},{date:1790000000001,usage:'invitation',statut:'envoye'}]};}
   if(u.pathname==='/api/reglages')data={access:true,mode:'recette',githubLecture:false,gmailConfigure:true,mail:'inactif'};
   if(u.pathname==='/api/diagnostic-gmail'){assert.equal(route.request().method(),'POST');diagnosticsGmail++;data={etat:'echec',cause:'invalid_grant',http:400};}
   assert.notEqual(u.pathname,'/api/invitation');
   if(u.pathname==='/api/statistiques')data={cycle:1,totaux:{installation:5,suppression:1},semaines:[{semaine:'2026-12-14',installation:5,suppression:1}],archives:[{id:0,ferme:1790000000000,installation:8,suppression:2}],archivesImportees:[{nom:'Statistiques (archive du 01/01/2026)',installation:12,suppression:3}],archiveSuite:null,illus:{envois:1,partMoyenne:12,notions:[{notion:'pistil',n:1,classes:['6e'],matieres:['sciences']}]}};
   if(u.pathname==='/api/bilan-relais'){lecturesBilan++;data=bilanDisponible?{drive:{jours:[{jour:'2026-12-20',appels:42,refus:1,erreurs:2}],total30:42,pointeMinute:4,quota30:1,erreurs30:2}}:{sansJeton:true};}
   if(u.pathname==='/api/quotas-cloudflare'){lecturesCF++;data=cfPartiel?{etat:'partiel',jourUTC:'2026-12-21',luA:'2026-12-21T12:00:00Z',mesures:{workers:30000,d1Lectures:null,d1Ecritures:null},diagnostics:{workers:{cause:'aucune',http:200},d1:{cause:'graphql_schema',http:200,message:'NE_PAS_AFFICHER'}}}:cfDisponible?{etat:'ok',jourUTC:'2026-12-21',luA:'2026-12-21T12:00:00Z',mesures:{workers:30000,d1Lectures:12000,d1Ecritures:0}}:{etat:'non_configure'};}
   if(data)return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
   const r=await admin.fetch(new Request(u),{ACCESS_AUD:'recette'},ctx);return route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:await r.text()});
  });
  await page.goto(origine);
  const theme={Pilotage:'Administration',Statistiques:'Administration',Quotas:'Administration',Liens:'Administration',Architecture:'Administration','Réglages':'Administration',Propositions:'À traiter',Erreurs:'À traiter','Schémas manquants':'À traiter',Aide:'Messages',Invitations:'Messages'};
  const nav=page.locator('#reception-nav'),tab=label=>({async click(){await nav.getByRole('button',{name:theme[label]||'Contenu',exact:true}).click();await nav.locator('.rang:not([hidden])').getByRole('button',{name:label,exact:true}).click();},getAttribute:a=>nav.getByRole('button',{name:label,exact:true}).getAttribute(a)});
  await tab('Mascottes').click();await page.locator('#m-quoi').waitFor();await page.locator('#m-quoi').selectOption('college');assert.match(await page.locator('#m-prompt').inputValue(),/Collège/);
  await tab('Récompenses').click();await page.locator('#historique textarea').first().waitFor();
  await tab('Saisons').click();await page.locator('#sa-forcee').waitFor();await page.locator('#sa-forcee').selectOption('hiver');await page.getByText('Plan local uniquement',{exact:false}).waitFor();assert.equal(await page.locator('#historique').getByText('Plan local uniquement',{exact:false}).count(),1);
  await tab('Statistiques').click();await page.getByText('pistil',{exact:true}).waitFor();await page.getByText('Statistiques (archive du 01/01/2026)',{exact:true}).waitFor();await page.getByText('Bilan non relié.',{exact:false}).waitFor();
  const verdict=page.locator('.quota-verdict'),rafraichir=page.getByRole('button',{name:'Actualiser',exact:true});
  await tab('Quotas').click();await page.getByText('Secret à ajouter : RELAIS_BILAN_TOKEN.',{exact:false}).waitFor();
  await page.getByText('Secret à ajouter : CLOUDFLARE_ANALYTICS_TOKEN.',{exact:false}).waitFor();
  await verdict.getByText('Relevé incomplet',{exact:true}).waitFor();assert.equal(await page.getByText('Mesure indisponible',{exact:true}).count(),4);
  for(const mot of ['Workers','D1, lectures','D1, écritures','Drive API'])await page.locator('.quota-grille small').getByText(mot,{exact:true}).waitFor();
  assert.equal(lecturesBilan,2);assert.equal(lecturesCF,1); // aucune lecture périodique
  cfDisponible=true;bilanDisponible=true;await rafraichir.click();
  await verdict.getByText('✓ Tout va bien',{exact:true}).waitFor();assert.match(await verdict.innerText(),/remplie à 30 % \(Demandes traitées\)/);
  await page.getByText(/^30.000 sur 100.000 requêtes par jour$/).waitFor();await page.getByText(/^0 sur 100.000 lignes par jour$/).waitFor();
  await page.getByText(/^800 sur 1.000.000 unités par minute$/).waitFor();
  assert.equal(lecturesCF,2);assert.equal(lecturesBilan,3);
  if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/quotas-'+viewport.width+'.png',fullPage:true});
  cfPartiel=true;await rafraichir.click();
  await page.getByText('D1 : Schéma ou paramètres GraphQL refusés (HTTP 200).',{exact:false}).waitFor();
  await verdict.getByText('Relevé incomplet',{exact:true}).waitFor(); // jamais « Tout va bien » avec une mesure manquante
  assert.equal(await page.getByText('Mesure indisponible',{exact:true}).count(),2);
  assert.doesNotMatch(await page.locator('#reception').innerText(),/NE_PAS_AFFICHER/);
  await page.getByText('Modifier les hypothèses',{exact:true}).click();await page.locator('#quota-actifs').selectOption('100');
  assert.match(await page.locator('#quota-projections').innerText(),/50.000\s+50.000\s+Demandes traitées\s+[\d,]+ % \(dépassée\)/);
  assert.equal(lecturesBilan,4);assert.equal(lecturesCF,3); // Les hypothèses ne déclenchent aucune requête
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),viewport.width);
  await tab('Invitations').click();await page.getByText('2 tentative(s) sur 24 h — plafond : 5.',{exact:true}).waitFor();await page.getByText('Incertain — ne pas renvoyer',{exact:true}).waitFor();
  assert.equal(lecturesJournal,1);await Promise.all([page.waitForResponse(r=>r.url().endsWith('/api/journal-mails')),page.getByRole('button',{name:'Actualiser le journal'}).click()]);assert.equal(lecturesJournal,2);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),viewport.width);
  await tab('Liens').click();await page.getByRole('link',{name:'Quota Drive'}).waitFor();
  for(const [nom,url] of [
    ['Application de production','https://app.soccaquiz.fr/'],
    ['Connexion familles (production)','https://app.soccaquiz.fr/connexion/'],
    ['Application de recette (essais isolés)','https://soccaquiz-recette.pages.dev/'],
    ['Connexion Google de recette (compte de test)','https://soccaquiz-recette.pages.dev/connexion/'],
    ['Santé du relais de recette','https://soccaquiz-relais-recette.soccaquiz.workers.dev/sante'],
    ['Clients OAuth de recette','https://console.cloud.google.com/auth/clients?project=soccaquiz-application-recette'],
    ['Clients OAuth de production','https://console.cloud.google.com/auth/clients?project=soccaquiz'],
    ['Console administrative de recette (accès protégé)','https://soccaquiz-console-recette.soccaquiz.workers.dev/']
  ]){
    const l=page.getByRole('link',{name:nom,exact:true});
    assert.equal(await l.getAttribute('href'),url);
    assert.equal(await l.getAttribute('rel'),'noopener noreferrer');
  }
  assert.equal(await page.locator('a[href*="essai.soccaquiz.pages.dev"],a[href*="soccaquiz-recette-151.pages.dev"]').count(),0);
  await page.getByText('Pour les essais de l’application, utilisez la recette isolée.',{exact:false}).waitFor();
  const architectureRequetes=[];const ecouterArchitecture=r=>architectureRequetes.push(r.url());page.on('request',ecouterArchitecture);
  await tab('Architecture').click();await page.getByRole('heading',{name:'Architecture de SoccaQuiz'}).waitFor();
  assert.equal(await page.locator('.architecture-flux').count(),5);
  await page.getByRole('heading',{name:'Comptes et responsabilités'}).waitFor();
  assert.equal(await page.getByRole('link',{name:'Application de recette',exact:true}).getAttribute('href'),'https://soccaquiz-recette.pages.dev/');
  assert.doesNotMatch(await page.locator('#reception').innerText(),/@|apps\.googleusercontent\.com/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),viewport.width);
  assert.deepEqual(architectureRequetes,[]);page.off('request',ecouterArchitecture);
  await tab('Réglages').click();await page.getByText('Aperçu seulement',{exact:true}).waitFor();
  assert.equal(diagnosticsGmail,0);await page.getByRole('button',{name:'Tester l’autorisation Gmail (sans envoi)'}).click();await page.getByText('Autorisation de renouvellement refusée (invalid_grant). HTTP 400.',{exact:true}).waitFor();assert.equal(diagnosticsGmail,1);
  assert.deepEqual(erreurs,[]);await page.close();
 }
 assert.equal(postes,2);console.log('2 formats : 9 onglets contrôlés par format, saison locale sans écriture distante.');
}finally{await browser.close();}

