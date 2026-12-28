// Propositions et Bibliothèque : affichage compact et suppression en lot. Exécution locale, réseau extérieur bloqué.
// CAPTURES=<dossier> enregistre les écrans.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import admin from './worker.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,headless:true,args:['--no-sandbox']});
const origine='https://console.example.invalid',ctx={access:{aud:'recette',getIdentity:async()=>({email:'soccaquiz@gmail.com'})}};
const T=1_795_000_000_000,quiz='T|Spécialités|Test|autre\nQ|Question 1|Bonne|Fausse';
const prop=(id,titre,statut,plus={})=>({id,type:'proposition',date:T,maj:null,statut,correction:'',message:'',donnees:{titre,classe:'6e',matiere:'autre',nb:20,texte:quiz,version:'v3.14',...plus}});
const entree=(id,titre)=>({id,titre,matiere:'maths',classes:['CM2','6e'],nb:12,icone:'📐',ajoute:'2026-12-05'});
try{
 for(const [nom,viewport] of [['ordinateur',{width:1000,height:800}],['telephone',{width:375,height:812}]])for(const [actif,directe] of [[true,false],[true,true],[false,false]]){
  const page=await browser.newPage({viewport}),erreurs=[],postes=[];page.on('pageerror',e=>erreurs.push(e.message));page.on('dialog',d=>d.accept());
  let lignes=[prop('p1','Les volcans','nouveau'),prop('p2','<b>Fractions</b>','nouveau'),prop('p3','Le passé composé','nouveau'),prop('p4','Les spécialités niçoises','publie',{publie:'autre-nice'}),prop('p5','Essai','refuse')];
  await page.route('**/*',async route=>{
   const q=route.request(),u=new URL(q.url()),json=d=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(d)});
   if(u.origin!==origine)return route.abort();
   if(u.pathname==='/api/pilotage')return json({erreur:'Simulé'});
   if(u.pathname==='/api/reception'){
    if(q.method()==='GET')return json({lignes,suite:null});
    const b=q.postDataJSON();postes.push(b);lignes=lignes.filter(l=>!b.lignes?.some(x=>x.id===l.id));return json({ok:true,n:b.lignes?.length,refus:0});
   }
   if(u.pathname==='/api/bibliotheque'){
    if(q.method()==='GET')return json(u.searchParams.has('id')?{texte:quiz}:{quiz:[entree('maths-a','Angles'),entree('maths-b','Aires'),entree('maths-c','Volumes')],retires:[{id:'maths-r',titre:'Retiré un',date:'2026-12-12',raison:'Erreur',entree:entree('maths-r','Retiré un')}],publicationActive:actif,suppressionDirecte:directe});
    const b=q.postDataJSON();postes.push(b);return json(b.envoyer?(directe?{ok:true,directe:true}:{ok:true,pr:321}):{base:'a',empreinte:'e',action:b.action,id:'2 quiz',fichiers:['index.json']});
   }
   const r=await admin.fetch(new Request(u),{ACCESS_AUD:'recette'},ctx);return route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:await r.text()});
  });
  await page.goto(origine);
  const theme={Pilotage:'Administration',Statistiques:'Administration',Quotas:'Administration',Liens:'Administration',Architecture:'Administration','Réglages':'Administration',Propositions:'À traiter',Erreurs:'À traiter','Schémas manquants':'À traiter',Aide:'Messages',Invitations:'Messages'};
  const nav=page.locator('#reception-nav'),tab=label=>({async click(){await nav.getByRole('button',{name:theme[label]||'Contenu',exact:true}).click();await nav.locator('.rang:not([hidden])').getByRole('button',{name:label,exact:true}).click();},getAttribute:a=>nav.getByRole('button',{name:label,exact:true}).getAttribute(a)}),supprimer=()=>page.getByRole('button',{name:/^Supprimer les quiz sélectionnés/}),retirer=()=>page.getByRole('button',{name:/^Retirer les quiz sélectionnés/});
  const largeur=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),viewport.width);
  const photo=async n=>{if(process.env.CAPTURES&&(actif||n==='bibliotheque'))await page.screenshot({path:`${process.env.CAPTURES}/${n}-${nom}${actif?'':'-lecture'}.png`,fullPage:true});};
  await tab('Propositions').click();await page.getByText('À relire (3)').waitFor();
  assert.equal(await tab('Propositions').getAttribute('aria-current'),'page');
  assert.equal(await nav.locator('.theme').count(),4);assert.equal(await nav.locator('.onglet').count(),15);assert.equal(await nav.locator('.onglet:visible').count(),3);
  await tab('Erreurs').click();await nav.getByRole('button',{name:'Messages',exact:true}).click();await nav.getByRole('button',{name:'À traiter',exact:true}).click();
  assert.equal(await tab('Erreurs').getAttribute('aria-current'),'page'); // le thème rouvre son dernier onglet
  await tab('Propositions').click();await page.getByText('À relire (3)').waitFor();
  assert.equal(await page.locator('#reception b').count(),0); // titre échappé
  assert.ok(await supprimer().first().isDisabled());
  // marge d'une ligne : la police de secours, plus large sur certaines machines, peut couper le détail en deux
  const carte=await page.locator('#reception .carte').first().boundingBox();assert.ok(carte.height<(nom==='ordinateur'?125:240),'carte trop haute : '+carte.height);
  await page.getByLabel('Sélectionner Les volcans').check();await page.getByLabel('Sélectionner Le passé composé').check();
  await photo('propositions');await largeur();
  await supprimer().first().click();await page.getByText('À relire (1)').waitFor();
  assert.deepEqual(postes.at(-1),{action:'supprimer-lot',lignes:[{id:'p1',attendu:T},{id:'p3',attendu:T}]});
  await page.getByText('Déjà traitées (2)').click();assert.equal(await page.getByRole('button',{name:'Remettre à relire'}).count(),1); // refusée seulement, jamais publiée
  await page.getByRole('button',{name:'Relire et publier'}).click();await page.getByLabel('Texte de quiz à relire et anonymiser').waitFor();await largeur();await photo('relecture');
  postes.length=0;await tab('Bibliothèque').click();await page.getByText('Bibliothèque publiée (3)').waitFor();
  await page.getByLabel('Tout sélectionner').first().check();await page.getByLabel('Sélectionner Aires').uncheck();await photo('bibliotheque');await largeur();
  if(directe){
   await retirer().click();await page.getByText('2 quiz retirés de la bibliothèque',{exact:false}).waitFor();assert.equal(postes.length,2);assert.equal(await page.getByText('PR #').count(),0);
  }else if(actif){
   await retirer().click();await page.getByRole('link',{name:'PR #321'}).waitFor();
   assert.equal(postes.length,2);assert.deepEqual(postes[0],{action:'retirer',ids:['maths-a','maths-c'],raison:''});assert.equal(postes[1].envoyer,true);
   await page.getByLabel('Sélectionner Retiré un').check();await supprimer().click();await page.getByRole('link',{name:'PR #321'}).nth(1).waitFor();assert.equal(postes.at(-1).action,'oublier');
   await page.getByRole('button',{name:'Modifier',exact:true}).first().click();await page.getByLabel('Texte de quiz à relire et anonymiser').waitFor();
  }else{assert.ok(await retirer().isDisabled());assert.ok(await supprimer().isDisabled());await page.getByText('Lecture seule',{exact:false}).waitFor();assert.equal(postes.length,0);}
  assert.deepEqual(erreurs,[]);await page.close();
 }
 console.log('Propositions et Bibliothèque : compactes, suppression en lot vérifiée sur ordinateur et téléphone.');
}finally{await browser.close();}
