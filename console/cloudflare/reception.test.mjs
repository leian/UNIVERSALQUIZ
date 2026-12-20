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
function makeDB(){const sql=new DatabaseSync(':memory:');sql.exec(schema);
  function prepare(q){let p=[];return {q,bind(...a){p=a;return this;},async first(){return sql.prepare(q).get(...p);},async all(){return {results:sql.prepare(q).all(...p)};},local(){const st=sql.prepare(q); // Node sqlite expects numbered placeholders as named bindings.
    const a=Object.fromEntries(p.map((v,i)=>[String(i+1),v]));
    const args=/\?\d/.test(q)?[a]:p;
    if(st.columns().length)return {results:st.all(...args),meta:{changes:0}};
    return {results:[],meta:st.run(...args)};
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
  assert.deepEqual(JSON.parse(rows(db)[3].donnees),{evts:[{e:'installation',v:'relais'},{e:'suppression',v:'relais'}]});
  assert.deepEqual(await recevoir(db,{...aide,piege:'robot',message:'X'},now),{ok:true});assert.equal(rows(db).length,5);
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
