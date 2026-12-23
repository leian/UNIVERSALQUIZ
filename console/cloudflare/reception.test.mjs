import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker,{normaliser,recevoir,correction} from './reception.mjs';
import admin from './worker.mjs';
const schema=readFileSync(new URL('./reception-schema.sql',import.meta.url),'utf8');
const T=1_800_000_000_000, now=()=>T;
const quiz='T|La fleur|Réviser la fleur|sciences\nQ|Question 1|Bonne|Fausse\nQ|Question 2|Bonne|Fausse\nQ|Question 3|Bonne|Fausse';
const prop={type:'proposition',texte:quiz,classe:'6e',version:'v1'};
const err={type:'erreur',code:'abcdefghijklmnopqrstuvwx',texte:quiz,titre:'La fleur',classe:'6e',motif:'question'};
const aide={type:'aide',email:'parent@example.invalid',message:'Je souhaite obtenir une aide.'};
const illus={type:'illus',titre:'Fleur',classe:'6e',matiere:'sciences',notions:['pistil','pétale'],part:20,cible:35,version:'v1'};
function makeDB({avecTriggers=false}={}){const sql=new DatabaseSync(':memory:');sql.exec(schema);
  function prepare(q){let p=[];return {q,bind(...a){p=a;return this;},async first(){return sql.prepare(q).get(...p);},async run(){return {meta:sql.prepare(q).run(...p)};},async all(){return {results:sql.prepare(q).all(...p)};},local(){const st=sql.prepare(q); // Node sqlite expects numbered placeholders as named bindings.
    const a=Object.fromEntries(p.map((v,i)=>[String(i+1),v]));
    const args=/\?\d/.test(q)?[a]:p;
    if(st.columns().length)return {results:st.all(...args),meta:{changes:0}};
    const avant=sql.prepare('SELECT total_changes() n').get().n;
    const meta=st.run(...args);
    if(avecTriggers)meta.changes=sql.prepare('SELECT total_changes() n').get().n-avant;
    return {results:[],meta};
  }};}
  return {sql,prepare,async batch(stmts){sql.exec('BEGIN IMMEDIATE');try{const r=stmts.map(s=>s.local());sql.exec('COMMIT');return r;}catch(e){sql.exec('ROLLBACK');throw e;}}};}
const rows=db=>db.sql.prepare('SELECT * FROM reception ORDER BY rowid').all();
const req=(path='/',opts={})=>new Request('https://recette.example.invalid'+path,opts);
const call=(d,env,origin='https://app.example.invalid')=>worker.fetch(req('/',{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8',Origin:origin},body:JSON.stringify(d)}),env);
test('Cinq contrats réels : formats, bornes, normalisation et aucune donnée étrangère',async()=>{
  const db=makeDB(); const p=await recevoir(db,{...prop,email:'ignored@example.invalid',prenom:'Ignoré',ip:'127.0.0.1'},now);assert.ok(p.id);
  assert.deepEqual(await recevoir(db,prop,now),{ok:true,deja:true});
  assert.deepEqual(await recevoir(db,err,now),{ok:true});assert.deepEqual(await recevoir(db,err,now),{ok:true,deja:true});
  assert.deepEqual(await recevoir(db,aide,now),{ok:true});assert.deepEqual(await recevoir(db,{...aide,email:aide.email.toUpperCase()},now),{ok:true,deja:true});
  assert.deepEqual(await recevoir(db,{type:'stat',evts:[{e:'installation',v:'relais',id:'secret'},{e:'suppression',v:'relais'},{e:'maj'}],email:'ignore'},now),{ok:true});
  assert.deepEqual(await recevoir(db,illus,now),{ok:true});assert.deepEqual(await recevoir(db,illus,now),{ok:true,doublon:true});
  assert.equal(rows(db).length,5);
  assert.deepEqual(JSON.parse(rows(db)[0].donnees),{titre:'La fleur',classe:'6e',matiere:'sciences',nb:3,texte:quiz,version:'v1',publie:''});
  assert.ok(!JSON.stringify(rows(db)).includes(err.code));assert.ok(!JSON.stringify(rows(db)).includes('127.0.0.1'));assert.ok(!JSON.stringify(rows(db)).includes('ignored@example.invalid'));
  assert.deepEqual(JSON.parse(rows(db)[3].donnees).evts,[{e:'installation',v:'relais'},{e:'suppression',v:'relais'}]);
  assert.deepEqual(await recevoir(db,{...aide,piege:'robot',message:'X'},now),{ok:true});assert.equal(rows(db).length,5);
});
test('Accusé de réception D1 : effets des triggers inclus dans changes, preuve des lignes dans le batch',async()=>{
  const db=makeDB({avecTriggers:true});
  const p=await recevoir(db,prop,now);assert.ok(p.id);
  assert.deepEqual(await recevoir(db,{type:'stat',evts:[{e:'installation',v:'relais'}]},now),{ok:true});
  assert.equal(rows(db).length,2);
  assert.equal(db.sql.prepare('SELECT count(*) n FROM reception_limites').get().n,2);
  const batch=db.batch.bind(db);
  db.batch=async stmts=>{const r=await batch(stmts);r[4].results=[{recu:1,limite:0}];return r;};
  await assert.rejects(recevoir(db,{...prop,texte:quiz+'\n# nouveau'},now),/Écriture non confirmée/);
});
test('Rejets et longueurs : chaque type, stat plafonnée, illus bornée',async()=>{
  for(const d of [null,[],{type:'x'},{...prop,texte:'court'},{...prop,texte:'x'.repeat(30001)},{...err,code:'court'},{...aide,email:'invalid'},{...aide,message:'x'.repeat(3001)},{type:'stat',evts:[{e:'maj'}]},{...illus,notions:[]}])assert.ok((await normaliser(d)).erreur);
  const l=await normaliser({...illus,notions:Array(20).fill('X'.repeat(90)),part:-2,cible:170}); assert.equal(l.donnees.notions.split(' ; ').length,15);assert.equal(l.donnees.notions.split(' ; ')[0].length,60);assert.equal(l.donnees.part,0);assert.equal(l.donnees.cible,100);
});
test('Limite partagée de 20 / 10 min : simultanéité logique, suppression admin sans réinitialisation',async()=>{
  const db=makeDB();const results=await Promise.all(Array.from({length:28},(_,i)=>recevoir(db,{...prop,texte:quiz+'\n#'+i},now)));
  assert.equal(results.filter(x=>x.ok).length,20);assert.equal(results.filter(x=>x.erreur).length,8);
  db.sql.exec("DELETE FROM reception WHERE type='proposition'");
  assert.ok((await recevoir(db,err,now)).erreur);assert.ok((await recevoir(db,err,()=>T+600_000)).ok);
});
test('Aide : 5 demandes distinctes par adresse / 6 h ; les renvois ne consomment pas',async()=>{
  const db=makeDB();for(let i=0;i<5;i++)assert.ok((await recevoir(db,{...aide,message:aide.message+i},now)).ok);
  assert.deepEqual(await recevoir(db,{...aide,message:aide.message+'0'},now),{ok:true,deja:true});
  assert.ok((await recevoir(db,{...aide,message:aide.message+'5'},()=>T+600_000)).erreur);
  assert.ok((await recevoir(db,{...aide,message:aide.message+'5'},()=>T+21_600_000)).ok);
  assert.equal(db.sql.prepare('SELECT count(*) n FROM reception_limites').get().n,1);
});
test('Capacité en attente 300 ; illus et stats indépendants ; dédoublonnage illus 6 h',async()=>{
  const db=makeDB();for(let i=0;i<300;i++)db.sql.prepare("INSERT INTO reception(id,type,date,statut,donnees) VALUES(?,'proposition',?,'nouveau','{}')").run(String(i),T);
  assert.ok((await recevoir(db,prop,now)).erreur);assert.ok((await recevoir(db,illus,now)).ok);
  assert.deepEqual(await recevoir(db,illus,()=>T+600_000),{ok:true,doublon:true});assert.ok((await recevoir(db,illus,()=>T+21_600_000)).ok);
  const stat={type:'stat',evts:[{e:'installation',v:'relais'}]};const result=await Promise.all(Array.from({length:305},()=>recevoir(db,stat,now)));assert.equal(result.filter(x=>x.ok).length,300);
});
test('Correction : code inconnu et probe, attente, corrigé, sans erreur, aucune fuite de champ',async()=>{
  const db=makeDB();assert.deepEqual(await correction(db,'0'),{statut:'inconnu'});await recevoir(db,err,now);assert.deepEqual(await correction(db,err.code),{statut:'attente'});
  assert.deepEqual(await correction(db,'zyxwvutsrqponmlkjihg'),{statut:'inconnu'});
  db.sql.exec("UPDATE reception SET statut='corrige',correction='Quiz corrigé',message='Merci' WHERE type='erreur'");assert.deepEqual(await correction(db,err.code),{statut:'corrige',texte:'Quiz corrigé',message:'Merci'});
  db.sql.exec("UPDATE reception SET statut='sans-erreur' WHERE type='erreur'");assert.deepEqual(await correction(db,err.code),{statut:'sans-erreur',message:'Merci'});
});
test('Routes : désactivées par défaut, CORS strict, no-store, aucun endpoint admin, taille bornée',async()=>{
  const db=makeDB(), env={RECEPTION_ACTIVE:'recette',RECEPTION_DB:db,ORIGINES_RECETTE:'https://app.example.invalid'};
  assert.equal((await call(prop,{})).status,503);assert.equal((await call(prop,{...env,RECEPTION_ACTIVE:'production'})).status,503);
  assert.equal((await call(prop,env,'https://autre.example.invalid')).status,403);assert.equal(rows(db).length,0);
  const r=await call(prop,env);assert.equal(r.status,200);assert.equal(r.headers.get('Access-Control-Allow-Origin'),'https://app.example.invalid');assert.equal(r.headers.get('Cache-Control'),'no-store');assert.ok((await r.json()).ok);
  assert.equal((await worker.fetch(req('/api/etat'),env)).status,404);
  assert.equal((await worker.fetch(req('/?correction=0'),env)).status,200);
  assert.equal((await worker.fetch(req('/',{method:'PUT'}),env)).status,405);
  const tooBig=await call({...prop,inconnu:'x'.repeat(140000)},env);assert.ok((await tooBig.json()).erreur);assert.equal(rows(db).length,1);
  const pre=await worker.fetch(req('/',{method:'OPTIONS',headers:{Origin:'https://app.example.invalid'}}),env);assert.equal(pre.status,204);assert.equal(pre.headers.get('Access-Control-Allow-Credentials'),null);
  const fail=await call(prop,{...env,RECEPTION_DB:{batch(){throw Error('détail confidentiel');},prepare:db.prepare}});assert.equal(fail.status,503);assert.doesNotMatch(await fail.text(),/confidentiel/);
});

test('Lecture admin : refus des anonymes, activation distincte, pagination déterministe, aucune empreinte exposée',async()=>{
  const db=makeDB();
  for(let i=0;i<30;i++)await recevoir(db,{...prop,texte:quiz+'\n#'+i},()=>T+Math.floor(i/10)*600_000);
  const env={ACCESS_AUD:'admin-recette',RECEPTION_ADMIN_ACTIVE:'recette',RECEPTION_DB:db};
  const auth={access:{aud:'admin-recette',getIdentity:async()=>({email:'soccaquiz@gmail.com'})}};
  const path='/api/reception?type=proposition';
  assert.equal((await admin.fetch(req(path),env,{})).status,403);
  assert.equal((await admin.fetch(req(path),{...env,RECEPTION_ADMIN_ACTIVE:''},auth)).status,503);
  const a=await (await admin.fetch(req(path),env,auth)).json();assert.equal(a.lignes.length,25);assert.ok(a.suite);
  assert.ok(a.lignes.every(x=>!('empreinte' in x)&&!('mail_hash' in x)));
  const b=await (await admin.fetch(req(path+'&avant='+a.suite.avant+'&id='+a.suite.id),env,auth)).json();
  assert.equal(b.lignes.length,5);assert.equal(new Set([...a.lignes,...b.lignes].map(x=>x.id)).size,30);assert.equal(b.suite,null);
  assert.equal((await admin.fetch(req(path+'&avant=1'),env,auth)).status,400);
});

import {moderer} from './admin-reception.mjs';
import {envoyerTest,messageBrut} from './mail.mjs';
import {convertir,produireSQL,relire} from './migration.mjs';
test('Modération : contrôle version, filtre parental, correction publique, refus et suppression',async()=>{
  const db=makeDB();const p=await recevoir(db,prop,now);await recevoir(db,err,now);
  const a=rows(db).find(r=>r.type==='erreur');
  assert.ok((await moderer(db,{id:a.id,attendu:T,action:'corrige',texte:quiz+'\nQ|insulte connard|x|y'}, {},now)).erreur);
  assert.ok((await moderer(db,{id:a.id,attendu:T,action:'corrige',texte:quiz,message:'Merci'}, {},now)).ok);
  assert.equal((await correction(db,err.code)).statut,'corrige');
  assert.ok((await moderer(db,{id:a.id,attendu:T,action:'nouveau'}, {},now)).erreur);
  assert.ok((await moderer(db,{id:p.id,attendu:T,action:'refuse'}, {},now)).ok);
  assert.ok((await moderer(db,{id:p.id,attendu:T+1,action:'supprimer'}, {},now)).ok);
});
test('Suppression en lot : propositions seulement, version contrôlée, envoi incertain préservé, sélection bornée',async()=>{
  const db=makeDB(),ids=[];
  for(const n of [1,2,3,4])ids.push((await recevoir(db,{...prop,texte:quiz.replace('Question 1','Question '+n+'0')},now)).id);
  await recevoir(db,err,now);const e=rows(db).find(r=>r.type==='erreur');
  db.sql.prepare("UPDATE reception SET statut='publie' WHERE id=?").run(ids[0]);
  db.sql.prepare("INSERT INTO mails_v2(id,date,reception_id,usage,statut) VALUES('m',?,?,'aide','incertain')").run(T,ids[2]);
  const lot=lignes=>moderer(db,{action:'supprimer-lot',lignes},{},now),l=id=>({id,attendu:T});
  for(const x of [undefined,[],[l(ids[0]),l(ids[0])],[{id:"x' OR 1",attendu:T}],[{id:ids[0]}],Array.from({length:26},(_,i)=>l('a'+i))])assert.ok((await lot(x)).erreur);
  assert.equal(rows(db).length,5);
  assert.deepEqual(await lot([l(ids[0]),{id:ids[1],attendu:T-1},l(ids[2]),l(ids[3]),l(e.id)]),{ok:true,n:2,refus:3});
  assert.deepEqual(rows(db).map(r=>r.id).sort(),[ids[1],ids[2],e.id].sort());
});
test('POST administration : Access, origine exacte, activation séparée',async()=>{
  const db=makeDB(),p=await recevoir(db,prop,now);
  const env={ACCESS_AUD:'recette',RECEPTION_ADMIN_ACTIVE:'recette',RECEPTION_DB:db};
  const ctx={access:{aud:'recette',getIdentity:async()=>({email:'soccaquiz@gmail.com'})}};
  const request=origin=>req('/api/reception',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({id:p.id,attendu:T,action:'refuse'})});
  assert.equal((await admin.fetch(request('https://recette.example.invalid'),env,{})).status,403);
  assert.equal((await admin.fetch(request('https://autre.example.invalid'),env,ctx)).status,403);
  assert.equal((await admin.fetch(request('https://recette.example.invalid'),env,ctx)).status,200);
});
test('Mail : mode recette seulement, destinataire fixe, jeton hors corps, aucune relance automatique',async()=>{
  const db=makeDB();await recevoir(db,aide,now);const a=rows(db)[0];
  const env={MAIL_ACTIVE:'recette',RECEPTION_ADMIN_ACTIVE:'recette',MAIL_PLAFOND_24H:'2',GMAIL_CLIENT_ID:'fictif',GMAIL_CLIENT_SECRET:'fictif',GMAIL_REFRESH_TOKEN:'fictif'};
  const d={id:a.id,attendu:T,action:'repondre-test',texte:'Réponse fictive',confirmer:true};
  let appels=0;
  const envoi=async()=>{appels++;throw Error('réseau');};
  assert.ok((await moderer(db,d,env,now,envoi)).erreur);
  assert.ok((await moderer(db,d,env,now,envoi)).erreur);assert.equal(appels,1);
  assert.equal(rows(db)[0].statut,'nouveau');
  const vus=[];await envoyerTest(env,'Essai','Réponse fictive',async(url,opts)=>{vus.push([url,opts]);return Response.json(vus.length===1?{access_token:'fictif'}:{id:'fictif'});});
  assert.equal(vus.length,2);const raw=JSON.parse(vus[1][1].body).raw;
  const mime=Buffer.from(raw,'base64url').toString('utf8');
  assert.ok(mime.includes('To: soccaquiz@gmail.com'));assert.ok(!mime.includes(aide.email));assert.throws(()=>messageBrut('x@example.invalid\r\nBcc: y@example.invalid','X','X'));
});
test('Migration : longs textes découpés sous la limite D1 de 100 000 octets, relus à l’identique',()=>{
  const date=new Date(T).toISOString(),long=s=>('T|'+s+"|6e|sciences|🌸\n"+"Q|Où se forme l’« été » ;?|À côté|l'eau|\t\\|Étrange 🐘\n".repeat(900)).slice(0,30000);
  const cols=['id','date','statut','code','titre','classe','biblio','question','attendu','motif','remarque','texte','version','correction','message','maj'];
  const {lignes}=convertir({version:1,feuilles:[
    {nom:'Propositions',lignes:[['id','date','statut','titre','classe','matiere','nb','texte','version','publie'],['long01',date,'nouveau','Long','6e','sciences',900,'é'.repeat(30000),'v1','']]},
    {nom:'Erreurs',lignes:[cols,['long02',date,'corrige',err.code,'Long','6e','','Q','R','question','',long('E'),'v1',long('C'),'Merci',date]]}]});
  const sql=produireSQL(lignes);
  assert.ok(Math.max(...sql.split('\n').map(x=>Buffer.byteLength(x)))<100000);assert.ok(sql.includes('UPDATE reception'));
  assert.ok(relire(sql,lignes));assert.ok(!relire(sql.split('\n').slice(0,-2).join('\n'),lignes));
});
test('Migration fictive : IDs, dates, archive, compteurs, correction par ancien code, collisions refusées',async()=>{
  const date=new Date(T).toISOString();
  const exp={version:1,feuilles:[
    {nom:'Propositions',lignes:[['id','date','statut','titre','classe','matiere','nb','texte','version','publie'],['ancien01',date,'publie','Fleur','6e','sciences',3,quiz,'v1','fleur']]},
    {nom:'Erreurs',lignes:[['id','date','statut','code','titre','classe','biblio','question','attendu','motif','remarque','texte','version','correction','message','maj'],['ancien02',date,'corrige',err.code,'Fleur','6e','','Q','R','question','',quiz,'v1',quiz,'Merci',date]]},
    {nom:'Statistiques (archive du 01/01/2026 10:00:00)',lignes:[['date','evenement','version','n'],[date,'installation','relais',12]]}
  ]};
  const {lignes,compte}=convertir(exp);assert.equal(lignes.length,3);assert.equal(compte.Propositions,1);
  const sql=produireSQL(lignes);assert.ok(!sql.includes(err.code));const db=makeDB();db.sql.exec(sql);
  assert.equal((await correction(db,err.code)).statut,'corrige');assert.equal(rows(db)[0].id,'ancien01');
  assert.equal(JSON.parse(rows(db)[2].donnees).evts[0].n,12);
  exp.feuilles[0].lignes.push(exp.feuilles[0].lignes[1]);assert.throws(()=>convertir(exp));
});
test('Adresses de bascule : anciennes acceptées, hôte exact, sonde Google distincte',()=>{
  const rx=/^https:\/\/(?:script\.google\.com\/macros\/s\/[\w-]+\/exec|soccaquiz-reception\.soccaquiz\.workers\.dev\/)$/;
  for(const s of ['https://script.google.com/macros/s/abc_123/exec','https://soccaquiz-reception.soccaquiz.workers.dev/'])assert.ok(rx.test(s));
  for(const s of ['https://soccaquiz-reception.soccaquiz.workers.dev.evil.invalid/','https://soccaquiz-reception.soccaquiz.workers.dev/admin','http://soccaquiz-reception.soccaquiz.workers.dev/','https://soccaquiz-reception.soccaquiz.workers.dev/?x=1','https://reception.soccaquiz.fr/','https://autre.soccaquiz.workers.dev/'])assert.ok(!rx.test(s));
  for(const p of ['../../src/page-ajouter.html','../../relais/coque-fin.js','../../moteur/tableau-de-bord.html'])assert.ok(readFileSync(new URL(p,import.meta.url),'utf8').includes(rx.source),p);
  for(const p of ['../../site/index.html','../../site/parent/index.html'])assert.match(readFileSync(new URL(p,import.meta.url),'utf8'),/c\.sondeGoogle \|\| c\.propositions/);
});

import {construireChangement,bibliotheque} from './bibliotheque.mjs';
import {repondreFamille,envoyerInvitation,invitation,journalMails} from './envois.mjs';
const catalog={version:1,quiz:[],retires:[]};
const draft={action:'publier',id:'fleur-test',titre:'La fleur',classes:['6e'],matiere:'sciences',texte:quiz};
test('Bibliothèque : publication validée, version, retraite, réintégration, données privées et filtre',()=>{
  const p=construireChangement(catalog,draft,now);
  const a=JSON.parse(p.fichiers[0].content);assert.equal(p.fichiers.length,2);assert.equal(a.quiz[0].nb,3);assert.equal(catalog.quiz.length,0);
  assert.throws(()=>construireChangement(a,draft,now));
  const b=JSON.parse(construireChangement(a,{...draft,remplacer:true},now).fichiers[0].content);assert.equal(b.quiz[0].v,2);
  const c=JSON.parse(construireChangement(b,{action:'retirer',id:draft.id,raison:'À revoir'},now).fichiers[0].content);assert.equal(c.quiz.length,0);assert.equal(c.retires[0].entree.v,2);
  const d=JSON.parse(construireChangement(c,{action:'reintegrer',id:draft.id},now).fichiers[0].content);assert.equal(d.quiz[0].v,2);assert.equal(d.retires.length,0);
  for(const x of [{...draft,id:'../autre'},{...draft,classes:['x']},{...draft,texte:quiz+'\nparent@example.invalid'},{...draft,texte:quiz+'\nQ|insulte connard|x|y'}])assert.throws(()=>construireChangement(catalog,x,now));
});
test('Bibliothèque en lot : un seul fichier, retrait puis oubli, tout ou rien',()=>{
  let c=catalog;for(const id of ['quiz-a','quiz-b','quiz-c'])c=JSON.parse(construireChangement(c,{...draft,id},now).fichiers[0].content);
  const p=construireChangement(c,{action:'retirer',ids:['quiz-a','quiz-c'],raison:'Doublon'},now),r=JSON.parse(p.fichiers[0].content);
  assert.equal(p.id,'2 quiz');assert.equal(p.fichiers.length,1);assert.deepEqual(r.quiz.map(q=>q.id),['quiz-b']);assert.ok(r.retires.every(x=>x.raison==='Doublon'&&x.entree));
  assert.equal(JSON.parse(construireChangement(r,{action:'oublier',ids:['quiz-a','quiz-c']},now).fichiers[0].content).retires.length,0);
  for(const x of [{action:'retirer',ids:[]},{action:'retirer',ids:['quiz-a','quiz-a']},{action:'retirer',ids:['quiz-a','absent']},{action:'reintegrer',ids:['quiz-a']},{action:'publier',ids:['quiz-a']}])assert.throws(()=>construireChangement(c,x,now));
});
test('Bibliothèque : aperçu sans écriture ; PR brouillon bornée à deux fichiers et idempotence',async()=>{
  const db=makeDB();let appels=[];const sha='a'.repeat(40);
  const fetcher=async(url,o)=>{
    const p=new URL(url).pathname.split('/UNIVERSALQUIZ')[1],body=o.body?JSON.parse(o.body):null;appels.push({p,method:o.method,body});
    if(p==='/git/ref/heads/main')return Response.json({object:{sha}});
    if(p==='/contents/docs/bibliotheque/index.json')return Response.json({encoding:'base64',content:Buffer.from(JSON.stringify(catalog)).toString('base64')});
    if(p==='/git/commits/'+sha)return Response.json({tree:{sha}});
    if(p==='/git/trees'||p==='/git/commits'||p==='/git/refs')return Response.json({sha});
    if(p==='/pulls')return Response.json({number:123});
    throw Error('Route imprévue.');
  };
  const env={BIBLIO_ACTIVE:'pr',GITHUB_BIBLIO_PR:'fictif'};
  const a=await bibliotheque(db,env,draft,fetcher,now);assert.equal(appels.filter(x=>x.method==='POST').length,0);
  const d={...draft,base:a.base,empreinte:a.empreinte,envoyer:true,confirmer:true,sansDonnees:true};
  assert.ok((await bibliotheque(db,{},d,fetcher,now)).erreur);
  assert.ok((await bibliotheque(db,env,{...d,texte:quiz+'\n# changé'},fetcher,now)).erreur);
  const p=await bibliotheque(db,env,d,fetcher,now);assert.equal(p.pr,123);
  const post=appels.filter(x=>x.method==='POST');assert.equal(post.length,4);assert.deepEqual(post[0].body.tree.map(x=>x.path),['docs/bibliotheque/index.json','docs/bibliotheque/fleur-test.txt']);
  assert.match(post[2].body.ref,/^refs\/heads\/console\/biblio-/);assert.equal(post[3].body.draft,true);assert.equal(post[3].body.base,'main');
  assert.ok((await bibliotheque(db,env,d,fetcher,now)).erreur);assert.equal(appels.filter(x=>x.method==='POST').length,4);
});
test('Bibliothèque : suppression directe sur main, avance rapide seulement ; publier et réintégrer restent en PR',async()=>{
  const sha='a'.repeat(40),neuf='b'.repeat(40);let index=catalog,appels=[],refuse=false;
  for(const id of ['quiz-a','quiz-b'])index=JSON.parse(construireChangement(index,{...draft,id},now).fichiers[0].content);
  const fetcher=async(url,o)=>{
    const p=new URL(url).pathname.split('/UNIVERSALQUIZ')[1],body=o.body?JSON.parse(o.body):null;appels.push({p,method:o.method,body});
    if(p==='/git/ref/heads/main')return Response.json({object:{sha}});
    if(p.startsWith('/contents/'))return Response.json({encoding:'base64',content:Buffer.from(p.endsWith('.json')?JSON.stringify(index):quiz).toString('base64')});
    if(p==='/git/commits/'+sha)return Response.json({tree:{sha}});
    if(p==='/git/refs/heads/main')return refuse?Response.json({},{status:422}):Response.json({object:{sha:body.sha}});
    if(p==='/git/commits')return Response.json({sha:neuf});
    if(p==='/git/trees'||p==='/git/refs')return Response.json({sha});
    if(p==='/pulls')return Response.json({number:123});
    throw Error('Route imprévue.');
  };
  const env={BIBLIO_ACTIVE:'pr',GITHUB_BIBLIO_PR:'fictif',BIBLIO_SUPPRESSION:'directe'};
  const jouer=async(d,e=env)=>{const db=makeDB(),a=await bibliotheque(db,e,d,fetcher,now);appels=[];return bibliotheque(db,e,{...d,base:a.base,empreinte:a.empreinte,envoyer:true,confirmer:true,sansDonnees:true},fetcher,now);};
  const lot={action:'retirer',ids:['quiz-a','quiz-b'],raison:''};
  assert.deepEqual(await jouer(lot),{ok:true,directe:true});
  assert.deepEqual(appels.filter(x=>x.p==='/git/refs/heads/main').map(x=>[x.method,x.body]),[['PATCH',{sha:neuf,force:false}]]);
  assert.ok(!appels.some(x=>x.p==='/pulls'||x.p==='/git/refs'));
  refuse=true;assert.match((await jouer(lot)).erreur,/non confirmée/);refuse=false;
  assert.equal((await jouer(lot,{...env,BIBLIO_SUPPRESSION:''})).pr,123);
  assert.equal((await jouer({...draft,id:'quiz-c'})).pr,123);assert.ok(!appels.some(x=>x.method==='PATCH'));
  index=JSON.parse(construireChangement(index,{action:'retirer',id:'quiz-a'},now).fichiers[0].content);
  assert.equal((await jouer({action:'reintegrer',id:'quiz-a'})).pr,123);assert.ok(!appels.some(x=>x.method==='PATCH'));
  assert.ok((await jouer(lot,{BIBLIO_SUPPRESSION:'directe'}).catch(()=>({erreur:1}))).erreur);
});
const prod={MAIL_ACTIVE:'production',ADMIN_ROLLOUT:'autorise',RECEPTION_ADMIN_ACTIVE:'production',MAIL_PLAFOND_24H:'2',GMAIL_CLIENT_ID:'fictif',GMAIL_CLIENT_SECRET:'fictif',GMAIL_REFRESH_TOKEN:'fictif',MAIL_DEDUP_KEY:'x'.repeat(32)};
test('Réponse réelle simulée : destinataire tiré de D1, activation explicite, journal, statut et quota',async()=>{
  const db=makeDB();await recevoir(db,aide,now);const row=rows(db)[0];let vus=[];
  const envoyer=async(...args)=>vus.push(args.slice(1,4));
  const d={id:row.id,attendu:T,texte:'Voici une réponse fictive.',email:'autre@example.invalid',confirmer:true};
  assert.ok((await repondreFamille(db,{...prod,RECEPTION_ADMIN_ACTIVE:'recette'},d,now,envoyer)).erreur);
  assert.ok((await repondreFamille(db,prod,d,now,envoyer)).ok);
  assert.equal(vus.length,1);assert.equal(vus[0][0],aide.email);assert.equal(rows(db)[0].statut,'repondu');assert.equal(JSON.parse(rows(db)[0].donnees).reponse,d.texte);
  assert.ok((await repondreFamille(db,prod,d,now,envoyer)).erreur);
  const i={email:'contact@example.invalid',prenom:'Test',signature:'SoccaQuiz',consentement:true,confirmer:true};
  assert.ok((await envoyerInvitation(db,prod,i,now,envoyer)).ok);
  assert.ok((await envoyerInvitation(db,prod,{...i,email:'autre@example.invalid'},now,envoyer)).erreur);
  assert.equal(vus.length,2);
  assert.ok(!JSON.stringify(db.sql.prepare('SELECT * FROM mails_v2').all()).includes(i.email));
});
test('Échec ambigu : aucune relance de courrier, modification de demande verrouillée',async()=>{
  const db=makeDB();await recevoir(db,aide,now);const row=rows(db)[0];
  const d={id:row.id,attendu:T,texte:'Réponse fictive',confirmer:true};
  let appels=0;const envoyer=async()=>{appels++;throw Error('réseau');};
  assert.ok((await repondreFamille(db,prod,d,now,envoyer)).erreur);
  assert.ok((await repondreFamille(db,prod,d,now,envoyer)).erreur);assert.equal(appels,1);
  assert.ok((await moderer(db,{id:row.id,attendu:T,action:'supprimer'},prod,now)).erreur);
  assert.ok((await moderer(db,{id:row.id,attendu:T,action:'classe'},prod,now)).erreur);
  assert.equal(rows(db)[0].statut,'nouveau');
});
test('Invitation : modèle original, échappement, consentement et essai isolé',async()=>{
  const m=invitation('<img onerror=alert(1)>','& signature');
  assert.match(m.html,/&lt;img/);assert.match(m.html,/&amp; signature/);
  const db=makeDB(),env={...prod,MAIL_ACTIVE:'recette',RECEPTION_ADMIN_ACTIVE:'recette',ADMIN_ROLLOUT:''};
  let vus=[];const envoyer=async(...args)=>vus.push(args);
  const d={email:'contact@example.invalid',prenom:'Test',confirmer:true};
  assert.ok((await envoyerInvitation(db,prod,d,now,envoyer)).erreur);
  assert.ok((await envoyerInvitation(db,env,{...d,essai:true},now,envoyer)).ok);
  assert.equal(vus[0][1],'soccaquiz@gmail.com');assert.ok(vus[0][5]);
  assert.ok((await envoyerInvitation(db,env,{...d,essai:true},now,envoyer)).erreur);
  assert.equal(vus.length,1);
});
test('Nouveaux endpoints : Access, origine, double activation production et aucun appel sans accord',async()=>{
  const db=makeDB(),ctx={access:{aud:'recette',getIdentity:async()=>({email:'soccaquiz@gmail.com'})}};
  const env={ACCESS_AUD:'recette',RECEPTION_DB:db,RECEPTION_ADMIN_ACTIVE:'recette'};
  for(const path of ['/api/invitation','/api/bibliotheque']){
    const post=origin=>req(path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:'{}'});
    assert.equal((await admin.fetch(post('https://recette.example.invalid'),env,{})).status,403);
    assert.equal((await admin.fetch(post('https://else.example.invalid'),env,ctx)).status,403);
    assert.equal((await admin.fetch(post('https://recette.example.invalid'),{...env,RECEPTION_ADMIN_ACTIVE:'production'},ctx)).status,503);
  }
  assert.equal((await admin.fetch(req('/api/invitation',{method:'POST',headers:{Origin:'https://recette.example.invalid','Content-Type':'application/json'},body:'{}'}),env,ctx)).status,400);
});

import {semaineParis} from './calendrier.mjs';
import {statistiques,archiver,bilanRelais} from './statistiques.mjs';
import {appliquerPlaces,modifierForce,saisons} from './saisons.mjs';
import {purgerLimites} from './reception.mjs';
test('Statistiques : semaines Paris, cycles atomiques, événements conservés, archives importées exclues',async()=>{
  assert.equal(semaineParis(Date.parse('2026-07-12T22:30:00Z')),'2026-07-13');
  assert.equal(semaineParis(Date.parse('2026-01-11T22:30:00Z')),'2026-01-05');
  const db=makeDB();await recevoir(db,{type:'stat',evts:[{e:'installation'},{e:'installation'},{e:'suppression'}]},now);
  await recevoir(db,illus,now);
  let s=await statistiques(db,now);assert.deepEqual(s.totaux,{installation:2,suppression:1});assert.equal(s.semaines.length,1);assert.equal(s.illus.envois,1);assert.equal(s.illus.notions.length,2);
  assert.ok((await archiver(db,{cycle:s.cycle,confirmer:true},now)).ok);
  assert.ok((await archiver(db,{cycle:s.cycle,confirmer:true},now)).erreur);
  s=await statistiques(db,now);assert.deepEqual(s.totaux,{installation:0,suppression:0});assert.equal(s.archives.length,1);assert.equal(rows(db).length,2);
  await recevoir(db,{type:'stat',evts:[{e:'installation'}]},now);
  assert.equal((await statistiques(db,now)).totaux.installation,1);
  assert.equal(db.sql.prepare('SELECT count(*) n FROM stats_affectation').get().n,2);
  db.sql.prepare("INSERT INTO reception(id,type,date,statut,donnees) VALUES('archive','stat',?,'recu',?)").run(T,JSON.stringify({archive:'ancienne',evts:[{e:'installation',n:10}],semaine:semaineParis(T)}));
  assert.equal((await statistiques(db,now)).totaux.installation,1);
});
test('Bilan relais : lecture seule fixe et filtrage des champs, absence de secret renvoyé',async()=>{
  let appel;
  const r=await bilanRelais({RELAIS_BILAN_TOKEN:'fictif'},async(url,opts)=>{appel={url,opts};return new Response(JSON.stringify({ok:true,familles:5,enfants:8,actives7:2,identifiant:'IGNORER',drive:{jours:[{jour:'2026-12-20',appels:42,refus:1,erreurs:2,secret:'IGNORER'}],pointeMinute:4}}));});
  assert.equal(appel.url,'https://soccaquiz-relais.soccaquiz.workers.dev/bilan');assert.equal(appel.opts.redirect,'manual');assert.equal(r.drive.total30,42);assert.equal(r.drive.quota30,1);assert.equal(r.familles,5);assert.ok(!JSON.stringify(r).includes('IGNORER'));assert.ok(!JSON.stringify(r).includes('fictif'));
});
test('Saisons : placement borné, suppression locale, saison forcée, refus hors catalogue',()=>{
  const k='petits-f/accueil',reg={[k]:{'bonnet-noel':[1,2,3,4]}};
  assert.deepEqual(appliquerPlaces(reg,{[k]:{'bonnet-noel':[3.7,4,5,6]}},['bonnet-noel'])[k]['bonnet-noel'],[4,4,5,6]);
  assert.deepEqual(appliquerPlaces(reg,{[k]:null},['bonnet-noel']),{});
  assert.throws(()=>appliquerPlaces(reg,{[k]:{'inconnu':[1,2,3,4]}},['bonnet-noel']));
  assert.throws(()=>appliquerPlaces(reg,{'../src':{}},['bonnet-noel']));
  assert.equal(modifierForce("const SAISON_EDITEUR_ = '';",'noel'),"const SAISON_EDITEUR_ = 'noel';");
  assert.throws(()=>modifierForce("const SAISON_EDITEUR_ = '';","invalide"));
});
test('Saisons : plan local seul sans secret, PR brouillon limitée à reglages.json',async()=>{
  const db=makeDB(),sha='a'.repeat(40),k='petits-f/accueil',calls=[],dir='/contents/docs/themes/accessoires-saison';
  const content=o=>({encoding:'base64',content:Buffer.from(typeof o==='string'?o:JSON.stringify(o)).toString('base64')});
  const fetcher=async(url,o)=>{const p=new URL(url).pathname.split('/UNIVERSALQUIZ')[1],body=o.body?JSON.parse(o.body):null;calls.push({p,body});
    if(p==='/git/ref/heads/main')return Response.json({object:{sha}});
    if(p===dir+'/catalogue.json')return Response.json(content({accessoires:[{id:'bonnet-noel',nom:'Bonnet',saison:'noel'}]}));
    if(p===dir+'/auto.json'||p===dir+'/reglages.json')return Response.json(content({[k]:{'bonnet-noel':[1,2,3,4]}}));
    if(p===dir)return Response.json([{type:'file',name:'bonnet-noel.png'}]);
    if(p==='/contents/src/Code.gs')return Response.json(content("const SAISON_EDITEUR_ = '';"));
    if(p==='/git/commits/'+sha)return Response.json({tree:{sha}});
    if(p==='/git/trees'||p==='/git/commits'||p==='/git/refs')return Response.json({sha});
    if(p==='/pulls')return Response.json({number:101});
    throw Error('Route imprévue.');
  };
  const d={base:sha,action:'places',lot:{[k]:{'bonnet-noel':[2,3,4,5]}},confirmer:true};
  const a=await saisons(db,{},d,fetcher,now);assert.ok(a.local);assert.equal(a.plan.path,'docs/themes/accessoires-saison/reglages.json');assert.equal(calls.filter(x=>x.body).length,0);
  const p=await saisons(db,{SAISONS_ACTIVE:'pr',GITHUB_SAISONS_PR:'fictif'},d,fetcher,now);assert.equal(p.pr,101);
  const post=calls.filter(x=>x.body);assert.equal(post.length,4);assert.equal(post[0].body.tree.length,1);assert.equal(post[0].body.tree[0].path,a.plan.path);assert.equal(post[3].body.draft,true);
});
test('Purge : seules empreintes de limitation expirées, aucune demande supprimée',async()=>{
  const db=makeDB();await recevoir(db,aide,now);assert.equal(db.sql.prepare('SELECT count(*) n FROM reception_limites').get().n,1);
  assert.equal(await purgerLimites(db,()=>T+6*3600e3),1);assert.equal(rows(db).length,1);
});
import {reconcilier} from './bibliotheque.mjs';
test('Rapprochement privé publication : aucune marque publiée avant fusion et contenu main exact',async()=>{
  const db=makeDB(),p=await recevoir(db,prop,now),sha='a'.repeat(40);
  let merged=false,branch='',index=catalog,texte='',planIndex;
  const content=o=>({encoding:'base64',content:Buffer.from(typeof o==='string'?o:JSON.stringify(o)).toString('base64')});
  const fetcher=async(url,o)=>{const path=new URL(url).pathname.split('/UNIVERSALQUIZ')[1],body=o.body?JSON.parse(o.body):null;
    if(path==='/git/ref/heads/main')return Response.json({object:{sha}});
    if(path==='/contents/docs/bibliotheque/index.json')return Response.json(content(index));
    if(path==='/contents/docs/bibliotheque/fleur-test.txt')return Response.json(content(texte));
    if(path==='/git/commits/'+sha)return Response.json({tree:{sha}});
    if(path==='/git/trees'){planIndex=JSON.parse(body.tree[0].content);texte=body.tree[1].content;return Response.json({sha});}
    if(path==='/git/commits')return Response.json({sha});
    if(path==='/git/refs'){branch=body.ref.replace('refs/heads/','');return Response.json({sha});}
    if(path==='/pulls')return Response.json({number:123});
    if(path==='/pulls/123')return Response.json({merged,base:{ref:'main'},head:{ref:branch}});
    throw Error('Route imprévue.');
  };
  const env={BIBLIO_ACTIVE:'pr',GITHUB_BIBLIO_PR:'fictif'},d={...draft,proposition:p.id,attendu:T};
  const a=await bibliotheque(db,env,d,fetcher,now);
  assert.ok((await bibliotheque(db,env,{...d,base:a.base,empreinte:a.empreinte,envoyer:true,confirmer:true,sansDonnees:true},fetcher,now)).ok);
  const rec={proposition:p.id,attendu:T,confirmer:true};
  assert.ok((await reconcilier(db,env,rec,fetcher,now)).erreur);assert.equal(rows(db)[0].statut,'nouveau');
  merged=true;assert.ok((await reconcilier(db,env,rec,fetcher,now)).erreur);
  index=planIndex;assert.ok((await reconcilier(db,env,rec,fetcher,now)).ok);
  assert.equal(rows(db)[0].statut,'publie');assert.equal(JSON.parse(rows(db)[0].donnees).publie,'fleur-test');
  assert.ok((await reconcilier(db,env,rec,fetcher,now)).erreur);
  assert.ok(!branch.includes(p.id));
});

test('Archives historiques : import, rapprochement, pagination et séparation des cycles',async()=>{
  const db=makeDB(),date=new Date(T).toISOString();
  const feuilles=[{nom:'Propositions',lignes:[['id','date','statut','titre','classe','matiere','nb','texte','version','publie']]}];
  for(let i=0;i<27;i++)feuilles.push({nom:'Statistiques (archive du '+String(i+1).padStart(2,'0')+')',lignes:[['date','evenement','version','n'],[date,'installation','v1',i+1],[date,'suppression','v1',2]]});
  const {lignes,compte}=convertir({version:1,feuilles});assert.equal(lignes.length,54);assert.equal(Object.keys(compte).length,28);
  db.sql.exec(produireSQL(lignes));
  await recevoir(db,{type:'stat',evts:[{e:'installation'},{e:'suppression'}]},now);
  await archiver(db,{cycle:1,confirmer:true},now);
  const a=await statistiques(db,now),b=await statistiques(db,now,a.archiveSuite);
  assert.deepEqual(a.totaux,{installation:0,suppression:0});
  assert.equal(a.archives[0].installation,1);assert.equal(a.archives[0].suppression,1);
  assert.equal(a.archivesImportees.length,25);assert.equal(b.archivesImportees.length,2);assert.equal(b.archiveSuite,null);
  const toutes=[...a.archivesImportees,...b.archivesImportees];
  assert.equal(new Set(toutes.map(x=>x.nom)).size,27);
  assert.equal(toutes.reduce((n,x)=>n+x.installation,0),378);
  assert.equal(toutes.reduce((n,x)=>n+x.suppression,0),54);
  assert.equal(rows(db).length,55);
});
test('Compteur indexé : reprise du schéma sans double comptage ni remise à zéro',async()=>{
  const db=makeDB();db.sql.exec('DROP TRIGGER reception_fenetres_compter; DROP TABLE reception_fenetres;');
  db.sql.prepare("INSERT INTO reception_limites(id,groupe,date) VALUES(?,'stats',?)").run('ancienne',T);
  db.sql.exec(schema); db.sql.exec(schema);
  const q=()=>db.sql.prepare("SELECT n FROM reception_fenetres WHERE groupe='stats'").get().n;
  assert.equal(q(),1);
  await recevoir(db,{type:'stat',evts:[{e:'installation'}]},now);
  assert.equal(q(),2);db.sql.exec(schema);assert.equal(q(),2);
  assert.equal(await purgerLimites(db,()=>T+21600000),2);assert.equal(q(),2);
});
test('Profil charge : 50 000 réceptions fictives, plafonds et isolation des groupes',async()=>{
  const db=makeDB(),stat={type:'stat',evts:[{e:'installation'}]};
  const debut=Math.floor(T/600000)*600000;
  // Pic de 6 000 dans la première fenêtre ; total de 50 000 sur 10 fenêtres.
  let n=0;
  for(let w=0;w<10;w++){
    const t=()=>debut+w*600000,taille=w===0?6000:w===9?4000:5000;
    for(let i=0;i<taille;i++){assert.ok((await recevoir(db,stat,t,'charge-50000')).ok);n++;}
    if(w===0){
      assert.ok((await recevoir(db,stat,t,'charge-50000')).erreur);
      assert.ok((await recevoir(db,illus,t,'charge-50000')).ok);
      assert.ok((await recevoir(db,aide,t,'charge-50000')).ok);
    }
  }
  assert.equal(n,50000);
  assert.equal((await statistiques(db,now)).totaux.installation,50000);
  assert.equal(db.sql.prepare("SELECT count(*) n FROM reception WHERE type='stat'").get().n,50000);
  assert.equal((await call(stat,{RECEPTION_ACTIVE:'recette',RECEPTION_PROFIL:'invalide',RECEPTION_DB:db,ORIGINES_RECETTE:'https://app.example.invalid'})).status,503);
});

test('Mail : plafond atomique commun aux essais aide/invitations, historique inclus, aucun renouvellement',async()=>{
  const db=makeDB();await recevoir(db,aide,now);const a=rows(db)[0];
  const env={...prod,MAIL_ACTIVE:'recette',RECEPTION_ADMIN_ACTIVE:'recette',ADMIN_ROLLOUT:'',MAIL_PLAFOND_24H:'1'};
  const d={id:a.id,attendu:T,action:'repondre-test',texte:'Réponse fictive',confirmer:true};
  let appels=0;const envoyer=async()=>{appels++;};
  assert.ok((await moderer(db,d,{...env,MAIL_PLAFOND_24H:''},now,envoyer)).erreur);
  assert.ok((await moderer(db,d,{...env,RECEPTION_ADMIN_ACTIVE:'production'},now,envoyer)).erreur);
  assert.equal(appels,0);
  const [x,y]=await Promise.all([moderer(db,d,env,now,envoyer),envoyerInvitation(db,env,{essai:true,confirmer:true},now,envoyer)]);
  assert.equal([x,y].filter(r=>r.ok).length,1);assert.equal(appels,1);
  assert.equal((await journalMails(db,env,now)).tentatives24h,1);
  assert.equal(rows(db)[0].statut,'nouveau');
  const autre=makeDB();await recevoir(autre,aide,now);const row=rows(autre)[0];
  autre.sql.prepare("INSERT INTO reception_mails(id,reception_id,date,statut) VALUES(?,?,?,'envoye')").run('ancien',row.id,T);
  assert.ok((await envoyerInvitation(autre,env,{essai:true,confirmer:true},now,envoyer)).erreur);
  assert.ok((await moderer(autre,{...d,id:row.id},{...env,MAIL_PLAFOND_24H:'2'},now,envoyer)).erreur);
  assert.equal(appels,1);assert.equal((await journalMails(autre,env,now)).tentatives24h,1);
  assert.equal((await journalMails(autre,env,()=>T+86400001)).tentatives24h,0);
});
test('Journal mail : lecture Access seule, données minimales et plafond invalide désactivé',async()=>{
  const db=makeDB();
  db.sql.prepare("INSERT INTO mails_v2 VALUES(?,?,?,?,?)").run('reference-privee',Date.now(),'demande-privee','aide','incertain');
  const env={ACCESS_AUD:'recette',RECEPTION_ADMIN_ACTIVE:'recette',RECEPTION_DB:db,MAIL_PLAFOND_24H:'101'};
  const ctx={access:{aud:'recette',getIdentity:async()=>({email:'soccaquiz@gmail.com'})}};
  assert.equal((await admin.fetch(req('/api/journal-mails'),env,{})).status,403);
  const r=await admin.fetch(req('/api/journal-mails'),env,ctx);assert.equal(r.status,200);
  const data=await r.json();assert.equal(data.plafond,null);assert.equal(data.tentatives24h,1);
  assert.deepEqual(Object.keys(data.lignes[0]).sort(),['date','statut','usage']);
  assert.equal(data.lignes[0].statut,'incertain');assert.ok(!JSON.stringify(data).includes('privee'));
  assert.equal((await admin.fetch(req('/api/journal-mails'),{...env,RECEPTION_ADMIN_ACTIVE:''},ctx)).status,503);
});
