// Transport sortant du Worker : le runtime Cloudflare n'est pas Node.
// Avec notre date de compatibilité, fetch(…, {redirect:'error'}) y lève un TypeError avant toute connexion
// (indicateur fetch_redirect_error absent), alors que Node l'accepte : la panne était invisible en local.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {messageBrut,envoyerGmail,envoyerTest,detailEchec} from './mail.mjs';
import {envoyerInvitation} from './envois.mjs';
import {lireAnalytics} from './analytics.mjs';
import {bilanRelais} from './statistiques.mjs';
const G={RECEPTION_ADMIN_ACTIVE:'recette',MAIL_ACTIVE:'recette',MAIL_PLAFOND_24H:'5',GMAIL_CLIENT_ID:'client-fictif',GMAIL_CLIENT_SECRET:'secret-fictif',GMAIL_REFRESH_TOKEN:'refresh-fictif'};
const ADMIN='soccaquiz@gmail.com';
// Reproduit le refus du runtime Workers.
const commeWorkers=f=>async(url,o={})=>{
  if(o.redirect!==undefined&&!['follow','manual'].includes(o.redirect))throw new TypeError('Invalid redirect value.');
  return f(String(url),o);
};
const google=(reponse,vus=[])=>commeWorkers((url,o)=>{vus.push([url,o]);return url.includes('/token')?Response.json({access_token:'jeton-fictif'}):reponse();});
const echec=async(f,env=G)=>{try{await envoyerGmail(env,ADMIN,'Essai','Texte',f);}catch(e){return e;}assert.fail('échec attendu');};

test('Aucun module serveur n’emploie redirect:error ni AbortSignal.timeout pour Google',()=>{
  for(const f of ['mail','envois','analytics','statistiques','bibliotheque','saisons','worker','reception','admin-reception']){
    const code=readFileSync(new URL('./'+f+'.mjs',import.meta.url),'utf8').replace(/\/\/.*$/gm,'');
    assert.doesNotMatch(code,/redirect\s*:\s*['"`]error/,f);
  }
});
test('Envoi Gmail : accepté par le transport Workers, identifiant Gmail rendu',async()=>{
  const vus=[];
  assert.deepEqual(await envoyerTest(G,'Essai','Texte',google(()=>Response.json({id:'18c0ffee'}),vus)),{id:'18c0ffee'});
  assert.equal(vus.length,2);assert.equal(vus[1][1].redirect,'manual');
});
test('Envoi Gmail : échecs en catégories fermées, sans jeton ni réponse brute, un seul appel d’envoi',async()=>{
  for(const [reponse,cause,http] of [
    [()=>Response.json({error:{message:'secret-fictif'}},{status:400}),'http',400],
    [()=>Response.json({},{status:401}),'acces',401],[()=>Response.json({},{status:403}),'acces',403],
    [()=>Response.json({},{status:429}),'quota',429],[()=>Response.json({},{status:503}),'service',503],
    [()=>new Response(null,{status:302,headers:{Location:'https://example.invalid'}}),'redirection',302],
    [()=>new Response('pas du JSON'),'reponse_invalide',200],[()=>Response.json({}),'reponse_invalide',200],
    [()=>{throw Error('secret-fictif');},'reseau',null],[()=>{throw new TypeError('secret-fictif');},'transport',null]
  ]){
    const vus=[],e=await echec(google(reponse,vus));
    assert.deepEqual(e.diagnostic,{etape:'envoi',cause,http});assert.equal(vus.length,2);
    assert.doesNotMatch(detailEchec(e)+e.message,/fictif/);
  }
  const e=await echec(commeWorkers(()=>Response.json({error:'invalid_grant'},{status:400})));
  assert.equal(detailEchec(e),' (étape autorisation, invalid_grant, HTTP 400)');
  assert.equal(detailEchec(Error('secret-fictif')),'');
  assert.equal(detailEchec({diagnostic:{etape:'envoi',cause:'secret-fictif',http:1}}),'');
});
test('Analytics et bilan du relais : même transport, redirection refusée',async()=>{
  const a={RECEPTION_ADMIN_ACTIVE:'recette',CLOUDFLARE_ANALYTICS_TOKEN:'fictif',CLOUDFLARE_ANALYTICS_ACCOUNT_ID:'a'.repeat(32)};
  const d=await lireAnalytics(a,commeWorkers(()=>new Response(null,{status:302,headers:{Location:'https://example.invalid'}})));
  assert.deepEqual(d.diagnostics.workers,{etat:'indisponible',cause:'redirection',http:302});
  const ok=await lireAnalytics(a,commeWorkers((_u,o)=>Response.json({data:{viewer:{accounts:[o.body.includes('workersInvocations')?{workersInvocationsAdaptive:[{sum:{requests:3}}]}:{d1AnalyticsAdaptiveGroups:[{sum:{rowsRead:4,rowsWritten:5}}]}]}}})));
  assert.deepEqual(ok.mesures,{workers:3,d1Lectures:4,d1Ecritures:5});
  assert.equal((await bilanRelais({RELAIS_BILAN_TOKEN:'fictif'},commeWorkers(()=>Response.json({ok:true,familles:2})))).familles,2);
  await assert.rejects(bilanRelais({RELAIS_BILAN_TOKEN:'fictif'},commeWorkers(()=>new Response(null,{status:302}))));
});
test('Message : sujet long découpé en mots encodés de 75 caractères au plus, texte intact',()=>{
  const sujet="SoccaQuiz : des quiz de révision à partir d'une photo de leçon 🥞";
  const mime=Buffer.from(messageBrut(ADMIN,sujet,'Bonjour é','<p>é</p>'),'base64url').toString('utf8');
  const entete=mime.match(/^Subject: ([\s\S]*?)\r\nMIME-Version/m)[1],mots=entete.split('\r\n ');
  assert.ok(mots.length>1);for(const m of mots)assert.ok(m.length<=75);
  assert.equal(mots.map(m=>Buffer.from(m.slice(10,-2),'base64').toString('utf8')).join(''),sujet);
  assert.ok(mime.split('\r\n').every(l=>l.length<=998));
});
test('Invitation d’essai : l’échec détaillé reste « incertain », sans relance le même jour',async()=>{
  const lignes=new Map();
  const db={prepare:q=>({bind:(...p)=>({run:async()=>{
    if(q.startsWith('INSERT')){if(lignes.has(p[0]))return {meta:{changes:0}};lignes.set(p[0],'en_cours');return {meta:{changes:1}};}
    const statut=/statut='(\w+)'/.exec(q)[1];lignes.set(p[0],statut);return {meta:{changes:1}};
  }})})};
  let n=0;const envoyer=async()=>{n++;throw Object.assign(Error('x'),{diagnostic:{etape:'envoi',cause:'acces',http:403}});};
  const d={essai:true,confirmer:true};
  assert.match((await envoyerInvitation(db,G,d,()=>1e12,envoyer)).erreur,/étape envoi, acces, HTTP 403.*sans renvoyer/);
  assert.deepEqual([...lignes.values()],['incertain']);
  assert.match((await envoyerInvitation(db,G,d,()=>1e12,envoyer)).erreur,/non réservé/);assert.equal(n,1);
});
