import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import vm from 'node:vm';
import worker, { autorise, collecter, pilotage, diagnosticGithub } from './worker.mjs';
import {transportGithub} from './bibliotheque.mjs';
import { pilotageManifeste_, CLIENT } from './dist/commun.mjs';
const env={ACCESS_AUD:'recette'};
const auth={access:{aud:'recette',getIdentity:async()=>({email:'soccaquiz@gmail.com'})}};
const request=(path='/', options={})=>new Request('https://console.example.invalid'+path,options);
const c=(i)=>({id:'LOT-'+i,priorite:'P1',etat:'a_faire',titre:'Test',responsable:'Yan',dependances:'Aucune',validation:'Recette',action:'Tester',pr:i});
const sha='a'.repeat(40);
function mock(count=2, allOpen=false) {
  const appels=[];
  const m={version:1,revue:'2026-12-20',chantiers:Array.from({length:count},(_,i)=>c(i+1))};
  const p=n=>({number:n,state:'open',head:{sha},title:'PR',draft:false});
  const f=async (url, opts)=>{
    appels.push([url,opts]);
    const path=new URL(url).pathname;
    if(path.endsWith('/chantiers.json')) return Response.json({encoding:'base64',content:Buffer.from(JSON.stringify(m)).toString('base64')});
    if(path.endsWith('/pulls')) return Response.json(allOpen?m.chantiers.map(x=>p(x.pr)):[p(1)]);
    if(/\/pulls\/\d+$/.test(path)) return Response.json(p(+path.split('/').pop()));
    if(path.endsWith('/actions/runs')) return Response.json({workflow_runs:[{id:12,head_sha:sha,event:'pull_request',path:'.github/workflows/recette.yml',pull_requests:[{number:1}],status:'completed',conclusion:'success'}]});
    throw new Error('inattendu');
  };
  return {appels,f,m};
}
function db() {
  const sql=new DatabaseSync(':memory:'); sql.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
  return {prepare(q){const st=sql.prepare(q);let params=[];return {bind(...p){params=p;return this;},async first(){return st.get(...params);},async run(){return {meta:st.run(...params)};}};}};
}
test('Access : refus absent, AUD incorrect, compte distinct, en-tête forgé, panne',async()=>{
  assert.equal(await autorise(auth,env),true);
  for(const ctx of [{}, {access:{...auth.access,aud:'production'}},{access:{aud:'recette',getIdentity:async()=>({email:'autre@example.invalid'})}},{access:{aud:'recette',getIdentity:async()=>{throw Error();}}}]) assert.equal(await autorise(ctx,env),false);
  assert.equal(await autorise(auth,{}),false);
  assert.equal((await worker.fetch(request('/',{headers:{'Cf-Access-Authenticated-User-Email':'soccaquiz@gmail.com'}}),env,{})).status,403);
});
test('Toutes les routes sont réservées, seule lecture autorisée, noindex et no-store',async()=>{
  for(const path of ['/','/console.css','/console.js','/api/pilotage']) assert.equal((await worker.fetch(request(path),env,{})).status,403);
  const html=await worker.fetch(request(),env,auth); assert.equal(html.status,200); assert.match(await html.text(),/Recette — Pilotage/); assert.match(html.headers.get('Cache-Control'),/no-store/); assert.match(html.headers.get('X-Robots-Tag'),/noindex/);
  assert.equal((await worker.fetch(request('/api/pilotage',{method:'POST'}),env,auth)).status,405);
  assert.equal((await worker.fetch(request('/api/jeton'),env,auth)).status,404);
  assert.equal((await worker.fetch(request('/api/pilotage'),env,auth)).status,503);
  new vm.Script(CLIENT); assert.doesNotMatch(CLIENT,/google\.script/);
});
test('Validateur commun et tête exacte de CI ; GET uniquement vers le dépôt fixé',async()=>{
  const {f,appels,m}=mock(); assert.equal(pilotageManifeste_(JSON.stringify(m)).chantiers.length,2);
  const d=await collecter({},f); assert.equal(d.prs[0].ci.etat,'reussie'); assert.equal(d.prs[1].ci.etat,'absente');
  assert.ok(appels.every(([url,opt])=>url.startsWith('https://api.github.com/repos/leian/UNIVERSALQUIZ/')&&opt.method==='GET'&&opt.redirect==='manual'));
});
test('Plafond 24 PR, budget 40 GET et absence de fausse réussite',async()=>{
  const {f,appels}=mock(24); const d=await collecter({},f); assert.equal(d.prs.length,24); assert.ok(d.partiel); assert.equal(appels.length,40); assert.equal(d.prs.at(-1).ci.etat,'non_verifiee');
});
test('Cache 15 min ; actualisation forcée espacée ; secours borné',async()=>{
  let t=1_000_000_000, n=0; const d=db(); const collecte=async()=>({date:t,prs:[],chantiers:[],n:++n});
  assert.equal((await pilotage(d,false,collecte,()=>t)).n,1);
  t+=10_000; assert.equal((await pilotage(d,false,collecte,()=>t)).n,1); assert.equal((await pilotage(d,true,collecte,()=>t)).ancien,true);
  t+=60_000; assert.equal((await pilotage(d,true,collecte,()=>t)).n,2);
  t+=1_000_000; const fail=async()=>{throw Error('panne');}; assert.equal((await pilotage(d,false,fail,()=>t)).ancien,true);
  t+=22_000_000; assert.ok((await pilotage(d,false,fail,()=>t)).erreur);
});
test('Bail D1 atomique : une seule collecte en cours',async()=>{
  const d=db(); let resolve; const gate=new Promise(r=>resolve=r); const t=1_000_000_000;
  let calls=0; const collect=async()=>{calls++; await gate; return {date:t};};
  const a=pilotage(d,true,collect,()=>t); await new Promise(r=>setImmediate(r));
  const b=await pilotage(d,true,collect,()=>t); assert.ok(b.erreur); assert.equal(calls,1); resolve(); assert.equal((await a).date,t);
});

test('Diagnostic GitHub : trois GET fixes, quota numérique et aucune fuite',async()=>{
  const {f}=mock();const appels=[];
  const d=await diagnosticGithub({GITHUB_LECTURE:'FAUX_JETON_TEST'},async(url,opt)=>{
    appels.push([url,opt]);assert.equal(opt.headers.Authorization,'Bearer FAUX_JETON_TEST');
    if(url.endsWith('/git/ref/heads/main'))return Response.json({object:{sha},secret:'FAUX_JETON_TEST'});
    return f(url,opt);
  });
  assert.equal(d.mode,'authentifié');assert.deepEqual(d.tests.map(t=>t.etat),['OK','OK','OK']);
  assert.equal(appels.length,3);assert.ok(appels.every(([url,opt])=>url.startsWith('https://api.github.com/repos/leian/UNIVERSALQUIZ/')&&opt.method==='GET'&&opt.redirect==='manual'&&opt.signal));
  assert.doesNotMatch(JSON.stringify(d),/FAUX_JETON_TEST/);
});
test('Diagnostic : quota, accès, authentification, contenu et réseau sans répétition',async()=>{
  for(const [status,headers,etat] of [[403,{'x-ratelimit-remaining':'0','x-ratelimit-limit':'60'},'quota ou limitation'],[429,{'retry-after':'90'},'quota ou limitation'],[403,{},'accès refusé'],[401,{},'authentification refusée'],[404,{},'ressource introuvable'],[503,{},'service indisponible'],[200,{},'contenu invalide']]){
    let n=0;
    const d=await diagnosticGithub({},async()=>{n++;return new Response('NE_PAS_RESTITUER',{status,headers:{...headers,'x-ratelimit-reset':'non numérique'}});});
    assert.equal(n,1);assert.equal(d.tests[0].etat,etat);assert.equal(d.tests[0].reinitialisation,null);assert.doesNotMatch(JSON.stringify(d),/NE_PAS_RESTITUER/);
  }
  const d=await diagnosticGithub({},async()=>{throw Error('NE_PAS_RESTITUER');});assert.equal(d.tests[0].etat,'erreur de transport');assert.equal(d.tests.length,2);assert.doesNotMatch(JSON.stringify(d),/NE_PAS_RESTITUER/);
});
test('Diagnostic inaccessible hors recette et sans Access ; POST interdit',async()=>{
  const path='/api/diagnostic-github';
  assert.equal((await worker.fetch(request(path),{...env,RECEPTION_ADMIN_ACTIVE:'recette'},{})).status,403);
  for(const mode of [undefined,'production'])assert.equal((await worker.fetch(request(path),{...env,RECEPTION_ADMIN_ACTIVE:mode},auth)).status,404);
  assert.equal((await worker.fetch(request(path,{method:'POST'}),{...env,RECEPTION_ADMIN_ACTIVE:'recette'},auth)).status,405);
});

test('Diagnostic : transport indépendant brut sans jeton, redirection jamais suivie',async()=>{
  const {m}=mock();const appels=[];
  const d=await diagnosticGithub({GITHUB_LECTURE:'FAUX_JETON_TEST'},async(url,opt)=>{
    appels.push([url,opt]);if(url.startsWith('https://api.github.com/'))throw Error('getaddrinfo ENOTFOUND FAUX_JETON_TEST');
    assert.equal(opt.headers.Authorization,undefined);return new Response(JSON.stringify(m));
  });
  assert.equal(appels.length,2);assert.equal(d.tests[0].etat,'résolution DNS');assert.equal(d.tests[1].etat,'OK');assert.doesNotMatch(JSON.stringify(d),/FAUX_JETON_TEST/);
  const x=await diagnosticGithub({},async(url,opt)=>{assert.equal(opt.redirect,'manual');return new Response('',{status:302,headers:{Location:'https://example.invalid/'}});});
  assert.equal(x.tests.length,1);assert.equal(x.tests[0].etat,'redirection refusée');
});

test('Transport : annulation au délai sans nouvel appel et sans divulgation',async()=>{
  let n=0;
  await assert.rejects(transportGithub('https://api.github.com/repos/leian/UNIVERSALQUIZ',{method:'GET'},5,async(_url,opt)=>{
    n++;return new Promise((_res,rej)=>opt.signal.addEventListener('abort',()=>rej(Error('FAUX_SECRET')), {once:true}));
  },()=>assert.fail('Pas de réponse')),e=>e.message==='délai dépassé');
  assert.equal(n,1);
});

import {QUOTAS_REFERENCE,niveauQuota,projeterQuotas} from './quota-model.mjs';
test('seuils 70/85/95/100, zéro distinct de l’inconnu',()=>{
 const l=100000;
 for(const [v,etat] of [[null,'Non renseigné'],[0,'Sous le seuil de vigilance'],[69999,'Sous le seuil de vigilance'],[70000,'Vigilance'],[85000,'Très élevé'],[95000,'Critique'],[100000,'Plafond atteint ou dépassé'],[120000,'Plafond atteint ou dépassé']])assert.equal(niveauQuota(v,l).etat,etat);
 assert.equal(niveauQuota(null,l).ratio,null);
 assert.equal(niveauQuota(120000,l).ratio,120);
 assert.equal(QUOTAS_REFERENCE.length,4);
});
test('50 000 actifs, mêmes hypothèses que la recette parent et le modèle documenté',()=>{
 const a=projeterQuotas(50000,{actifsPct:100,ongletsPct:0,cachePct:20,picPct:10});
 assert.equal(a.relais,315000);assert.equal(a.workers,316100);
 assert.equal(a.d1Lectures,480000);assert.equal(a.d1Ecritures,310500);
 assert.equal(a.media,189000);assert.equal(a.ecriture,165000);
 assert.equal(a.drive,460500);
 assert.equal(projeterQuotas(50000,{actifsPct:100,ongletsPct:100}).relais,335000);
});
test('les choix de scénario ont un effet et les valeurs invalides sont refusées',()=>{
 const bas=projeterQuotas(5000,{actifsPct:5,cachePct:0}), haut=projeterQuotas(5000,{actifsPct:100,cachePct:100});
 assert.equal(bas.actifs,250);assert.equal(bas.media,0);assert.ok(haut.drive>bas.drive);
 assert.throws(()=>projeterQuotas(50001));assert.throws(()=>projeterQuotas(100,{cachePct:-1}));assert.throws(()=>projeterQuotas(100,{picPct:NaN}));
});

import {lireAnalytics} from './analytics.mjs';
const analyticsEnv={...env,RECEPTION_ADMIN_ACTIVE:'recette',CLOUDFLARE_ANALYTICS_TOKEN:'FAUX_JETON_ANALYTICS',CLOUDFLARE_ANALYTICS_ACCOUNT_ID:'b'.repeat(32)};
const instant=()=>Date.parse('2026-12-21T00:02:03Z');
const donneesAnalytics=(workers=30000,reads=12345,writes=0)=>({data:{viewer:{accounts:[{workersInvocationsAdaptive:[{sum:{requests:workers}}],d1AnalyticsAdaptiveGroups:[{sum:{rowsRead:reads,rowsWritten:writes}}]}]}},errors:null});
test('Analytics : deux POST GraphQL fixes et indépendants, journée UTC, totaux compte, aucune fuite',async()=>{
 const appels=[];
 const d=await lireAnalytics(analyticsEnv,async(url,opt)=>{
   assert.equal(url,'https://api.cloudflare.com/client/v4/graphql');assert.equal(opt.method,'POST');assert.equal(opt.redirect,'manual');assert.ok(opt.signal);
   assert.equal(opt.headers.Authorization,'Bearer FAUX_JETON_ANALYTICS');
   const {query,variables}=JSON.parse(opt.body);assert.doesNotMatch(query,/scriptName:|databaseId:|mutation/);
   if(query.includes('workersInvocationsAdaptive')){
     appels.push('workers');assert.doesNotMatch(query,/d1AnalyticsAdaptiveGroups/);
     assert.deepEqual(variables,{accountTag:'b'.repeat(32),start:'2026-12-21T00:00:00.000Z',end:'2026-12-21T00:02:03.000Z'});
   }else{
     appels.push('d1');assert.match(query,/d1AnalyticsAdaptiveGroups/);assert.deepEqual(variables,{accountTag:'b'.repeat(32),day:'2026-12-21'});
   }
   return Response.json(donneesAnalytics());
 },instant);
 assert.deepEqual(appels.sort(),['d1','workers']);assert.equal(d.etat,'ok');assert.deepEqual(d.mesures,{workers:30000,d1Lectures:12345,d1Ecritures:0});
 assert.deepEqual(d.diagnostics,{workers:{etat:'ok',cause:'aucune',http:200},d1:{etat:'ok',cause:'aucune',http:200}});
 assert.doesNotMatch(JSON.stringify(d),/FAUX_JETON|b{32}/);
});
test('Analytics : désactivé sans les deux réglages ou sans mode autorisé ; route GET Access uniquement',async()=>{
 for(const e of [{...analyticsEnv,CLOUDFLARE_ANALYTICS_TOKEN:undefined},{...analyticsEnv,CLOUDFLARE_ANALYTICS_ACCOUNT_ID:'invalide'},{...analyticsEnv,RECEPTION_ADMIN_ACTIVE:'production'},{...analyticsEnv,RECEPTION_ADMIN_ACTIVE:''}]){
   let appels=0;const d=await lireAnalytics(e,async()=>{appels++;},instant);assert.equal(d.etat,'non_configure');assert.equal(appels,0);
 }
 const prod=await lireAnalytics({...analyticsEnv,RECEPTION_ADMIN_ACTIVE:'production',ADMIN_ROLLOUT:'autorise'},async()=>Response.json(donneesAnalytics(1,2,3)),instant);assert.deepEqual(prod.mesures,{workers:1,d1Lectures:2,d1Ecritures:3});
 const path='/api/quotas-cloudflare';
 assert.equal((await worker.fetch(request(path),analyticsEnv,{})).status,403);
 assert.equal((await worker.fetch(request(path,{method:'POST'}),analyticsEnv,auth)).status,405);
 const r=await worker.fetch(request(path+'?account=autre'),env,auth);assert.equal(r.status,200);assert.equal((await r.json()).etat,'non_configure');assert.match(r.headers.get('Cache-Control'),/no-store/);
});
test('Analytics : inconnues distinctes de zéro, pas de total trompeur en cas GraphQL incomplet',async()=>{
 const p=donneesAnalytics(0,123,0);p.data.viewer.accounts[0].d1AnalyticsAdaptiveGroups=[];
 let d=await lireAnalytics(analyticsEnv,async()=>Response.json(p),instant);
 assert.equal(d.etat,'partiel');assert.deepEqual(d.mesures,{workers:0,d1Lectures:null,d1Ecritures:null});
 for(const resultat of [{data:{viewer:{accounts:[]}}},{...donneesAnalytics(),errors:[{message:'FAUX_JETON_ANALYTICS'}]},{errors:'invalide'}]){
   d=await lireAnalytics(analyticsEnv,async()=>Response.json(resultat),instant);
   assert.equal(d.etat,'indisponible');assert.ok(Object.values(d.mesures).every(v=>v===null));assert.doesNotMatch(JSON.stringify(d),/FAUX_JETON/);
 }
 d=await lireAnalytics(analyticsEnv,async()=>Response.json(donneesAnalytics('0',-1,null)),instant);assert.equal(d.etat,'sans_donnees');
});
test('Analytics : aucun retry, redirection, réponse invalide, limite ou délai sans message brut',async()=>{
 for(const [status,etat] of [[401,'refuse'],[403,'refuse'],[429,'limite'],[302,'indisponible'],[503,'indisponible'],[200,'indisponible']]){
   let n=0;const d=await lireAnalytics(analyticsEnv,async()=>{n++;return new Response('FAUX_JETON_ANALYTICS',{status});},instant);
   assert.equal(n,2);assert.equal(d.etat,etat);assert.doesNotMatch(JSON.stringify(d),/FAUX_JETON/);
 }
 const grand=await lireAnalytics(analyticsEnv,async()=>new Response('x'.repeat(65537)),instant);assert.equal(grand.etat,'indisponible');
 const timeout=await lireAnalytics(analyticsEnv,async(_url,opt)=>new Promise((_res,rej)=>opt.signal.addEventListener('abort',()=>rej(Error('FAUX_JETON_ANALYTICS')),{once:true})),instant,5);
 assert.equal(timeout.etat,'indisponible');assert.doesNotMatch(JSON.stringify(timeout),/FAUX_JETON/);
});


test('Analytics : un échec GraphQL D1 laisse le total Workers indépendant, diagnostic fermé',async()=>{
 const d=await lireAnalytics(analyticsEnv,async(_url,opt)=>JSON.parse(opt.body).query.includes('workersInvocationsAdaptive')
   ?Response.json(donneesAnalytics(0,123,456))
   :Response.json({...donneesAnalytics(),errors:[{message:'does not have access to the path FAUX_JETON_ANALYTICS',extensions:{secret:'b'.repeat(32)}}]}),instant);
 assert.equal(d.etat,'partiel');assert.deepEqual(d.mesures,{workers:0,d1Lectures:null,d1Ecritures:null});
 assert.deepEqual(d.diagnostics.d1,{etat:'refuse',cause:'graphql_acces',http:200});
 assert.doesNotMatch(JSON.stringify(d),/FAUX_JETON|b{32}|does not have access/);
});
test('Analytics : catégories fixes pour schéma, refus HTTP, quota, compte, JSON, taille et délai',async()=>{
 const cas=[
   [()=>Response.json({errors:[{message:'Cannot query field FAUX_JETON_ANALYTICS'}]}),'graphql_schema',200],
   [()=>Response.json({errors:[{message:'Too many requests FAUX_JETON_ANALYTICS'}]}),'graphql_limite',200],
   [()=>Response.json({errors:[{message:'FAUX_JETON_ANALYTICS'}]}),'graphql',200],
   [()=>new Response('FAUX_JETON_ANALYTICS',{status:403}),'http',403],
   [()=>Response.json({data:{viewer:{accounts:[]}}}),'compte',200],
   [()=>new Response('FAUX_JETON_ANALYTICS'),'reponse',200],
   [()=>new Response('x'.repeat(65537)),'taille',200],
   [()=>{throw Error('FAUX_JETON_ANALYTICS')},'reseau',null],
   [(_url,opt)=>new Promise((_res,rej)=>opt.signal.addEventListener('abort',()=>rej(Error('FAUX_JETON_ANALYTICS')),{once:true})),'delai',null]
 ];
 for(const [f,cause,http] of cas){
   const d=await lireAnalytics(analyticsEnv,f,instant,10);
   assert.equal(d.diagnostics.workers.cause,cause);assert.equal(d.diagnostics.d1.cause,cause);
   assert.equal(d.diagnostics.workers.http,http);assert.ok(Object.values(d.mesures).every(v=>v===null));
   assert.doesNotMatch(JSON.stringify(d),/FAUX_JETON/);
 }
});

test('Diagnostic Gmail : renouvellement seul, garde-fous et résultats sans données sensibles',async()=>{
  const {diagnosticGmail}=await import('./mail.mjs');
  const g={...env,RECEPTION_ADMIN_ACTIVE:'recette',GMAIL_CLIENT_ID:'client-fictif',GMAIL_CLIENT_SECRET:'secret-fictif',GMAIL_REFRESH_TOKEN:'refresh-fictif'};
  let n=0;
  const mock=async(url,opts)=>{
    n++;assert.equal(url,'https://oauth2.googleapis.com/token');assert.equal(opts.method,'POST');assert.equal(opts.redirect,'manual');assert.ok(opts.signal instanceof AbortSignal);assert.equal(opts.headers['Content-Type'],'application/x-www-form-urlencoded');
    return Response.json({access_token:'access-fictif',scope:'donnee-fictive'});
  };
  for(const a of [{...g,MAIL_ACTIVE:'recette'},{...g,ADMIN_ROLLOUT:'autorise'},{...g,RECEPTION_ADMIN_ACTIVE:'production'}])assert.equal((await diagnosticGmail(a,mock)).etat,'desactive');
  assert.equal((await diagnosticGmail({...g,GMAIL_REFRESH_TOKEN:''},mock)).etat,'non_configure');assert.equal(n,0);
  assert.deepEqual(await diagnosticGmail(g,mock),{etat:'ok',cause:'aucune',http:200});assert.equal(n,1);
  for(const [status,data,cause] of [[400,{error:'invalid_grant',error_description:'secret-fictif'},'invalid_grant'],[401,{error:'invalid_client'},'invalid_client'],[400,{error:'secret-fictif'},'http'],[429,{},'quota'],[503,{},'service'],[200,{},'reponse_invalide'],[200,{access_token:'x'.repeat(17000)},'reponse_invalide']]){
    assert.deepEqual(await diagnosticGmail(g,async()=>Response.json(data,{status})),{etat:'echec',cause,http:status});
  }
  assert.deepEqual(await diagnosticGmail(g,async()=>{throw Error('secret-fictif');}),{etat:'echec',cause:'reseau',http:null});
  assert.deepEqual(await diagnosticGmail(g,async()=>{throw new DOMException('secret-fictif','AbortError');}),{etat:'echec',cause:'delai',http:null});
  assert.deepEqual(await diagnosticGmail(g,async()=>new Response(null,{status:302,headers:{Location:'https://example.invalid'}})),{etat:'echec',cause:'redirection',http:302});
});
test('Diagnostic Gmail : transport indépendant de AbortSignal.timeout, envoi toujours verrouillé',async()=>{
  const {diagnosticGmail,envoyerGmail}=await import('./mail.mjs');
  const g={RECEPTION_ADMIN_ACTIVE:'recette',GMAIL_CLIENT_ID:'client-fictif',GMAIL_CLIENT_SECRET:'secret-fictif',GMAIL_REFRESH_TOKEN:'refresh-fictif'};
  const initial=AbortSignal.timeout;let n=0;
  try{
    AbortSignal.timeout=()=>{throw Error('API simulée indisponible');};
    const mock=async(url,o)=>{n++;assert.ok(o.signal instanceof AbortSignal);return Response.json(url.includes('/token')?{access_token:'fictif'}:{id:'fictif'});};
    assert.equal((await diagnosticGmail(g,mock)).etat,'ok');
    await assert.rejects(envoyerGmail(g,'soccaquiz@gmail.com','Test','Test',mock));
    assert.equal(n,1);
    await envoyerGmail({...g,MAIL_ACTIVE:'recette'},'soccaquiz@gmail.com','Test','Test',mock);
    assert.equal(n,3);
  }finally{AbortSignal.timeout=initial;}
});
test('Diagnostic Gmail : POST protégé par Access et origine, désactivé pendant envoi',async()=>{
  const g={...env,RECEPTION_DB:db(),RECEPTION_ADMIN_ACTIVE:'recette',MAIL_ACTIVE:'recette'};
  const req=origin=>request('/api/diagnostic-gmail',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:'{}'});
  assert.equal((await worker.fetch(req('https://console.example.invalid'),g,{})).status,403);
  assert.equal((await worker.fetch(req('https://autre.invalid'),g,auth)).status,403);
  assert.equal((await worker.fetch(request('/api/diagnostic-gmail'),g,auth)).status,404);
  assert.deepEqual(await (await worker.fetch(req('https://console.example.invalid'),g,auth)).json(),{etat:'desactive',cause:'mode',http:null});
});
