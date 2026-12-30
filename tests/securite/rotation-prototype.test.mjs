import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { creerCodec, migrerLot, auditerLot, version, CHAMPS, PREFIXE } from './rotation-prototype.mjs';

// Le vrai chiffrement historique et le vrai schéma sont lus depuis la source du dépôt ; toutes les valeurs sont fictives.
const source=readFileSync(new URL('../../relais/coque-fin.js',import.meta.url),'utf8');
const debut=source.indexOf('let CLE_AES_ = null;');
const fin=source.indexOf('const hex_ =',debut);
assert.ok(debut>=0&&fin>debut);
const historique=new Function(source.slice(debut,fin)+'\nreturn {chiffrer_,dechiffrer_};')();
const schema=source.match(/'CREATE TABLE IF NOT EXISTS familles \([^']+\)'/)?.[0]?.slice(1,-1);
assert.ok(schema);
const K1=Buffer.alloc(32,7), K2=Buffer.alloc(32,9);
const env={CLE_CHIFFREMENT:K1.toString('base64')};
const codec=()=>creerCodec({ancienne:K1,nouvelle:K2});
const ancienne=texte=>historique.chiffrer_(env,texte);
const txt=(id,c)=>'factice-'+id+'-'+c+'-é🔒';
const ligne=(db,id)=>db.prepare('SELECT * FROM familles WHERE id=?').get(id);
function base(t) {
  const d=new DatabaseSync(':memory:');
  t.after(()=>d.close());
  d.exec(schema);
  return d;
}
async function inserer(db,id,{verrou=0,rev=0,maj=123}={}) {
  const b=await Promise.all(CHAMPS.map(c=>ancienne(txt(id,c))));
  db.prepare('INSERT INTO familles(id,email_h,email_c,jeton_c,props_c,rev,verrou,cree,maj) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(id,'hash-fictif-'+id,...b,rev,verrou,0,maj);
}
const horloge=()=>1000;
async function tour(db,c,limite=37) {
  let apres='',total={lus:0,migres:0,conflits:0,anomalies:0,verrouilles:0};
  for(let i=0;i<10000;i++){
    const r=await migrerLot(db,c,{apres,limite,maintenant:horloge});
    for(const k of Object.keys(total))total[k]+=r[k];
    if(r.termine)return total;
    assert.notEqual(r.suivant,apres); apres=r.suivant;
  }
  assert.fail('Tour non terminé');
}
async function audit(db,c,limite=37){
  let apres='',r={lus:0,restaurables:0,anciennes:0,anomalies:0};
  for(let i=0;i<10000;i++){
    const x=await auditerLot(db,c,{apres,limite});
    for(const k of Object.keys(r))r[k]+=x[k];
    if(x.termine)return r;
    assert.notEqual(x.suivant,apres);apres=x.suivant;
  }
  assert.fail('Audit non terminé');
}

test('format historique réel et nouveau format AES-GCM : texte Unicode et chaîne vide',async()=>{
  const c=await codec();
  for(const texte of ['','factice-élève-🔒']){
    const b=await ancienne(texte);
    assert.equal(version(b),1);
    assert.equal(await c.lire(b,'famille-factice','props_c'),texte);
    assert.equal(await historique.dechiffrer_(env,b),texte);
    const n=await c.ecrire(texte,'famille-factice','props_c');
    assert.equal(version(n),2);
    assert.equal(await c.lire(n,'famille-factice','props_c'),texte);
  }
  assert.notEqual(await c.ecrire('même','a','email_c'),await c.ecrire('même','a','email_c'));
});
test('rejet de substitution de famille/champ, bloc altéré, version inconnue et mauvaise clé',async()=>{
  const c=await codec(), b=await c.ecrire('factice','a','email_c');
  await assert.rejects(c.lire(b,'b','email_c'),/refusée/);
  await assert.rejects(c.lire(b,'a','props_c'),/refusée/);
  const alt=Buffer.from(b.slice(4),'base64');alt[alt.length-1]^=1;
  await assert.rejects(c.lire(PREFIXE+alt.toString('base64'),'a','email_c'),/refusée/);
  await assert.rejects(c.lire('sq3:'+b.slice(4),'a','email_c'),/inconnue/);
  const mauvais=await creerCodec({ancienne:K1,nouvelle:Buffer.alloc(32,11)});
  await assert.rejects(mauvais.lire(b,'a','email_c'),/refusée/);
  assert.equal(await mauvais.lire(await ancienne('x'),'a','email_c'),'x');
  const sansAncienne=await creerCodec({nouvelle:Buffer.alloc(32,11)});
  await assert.rejects(sansAncienne.lire(await ancienne('x'),'a','email_c'),/nécessaire/);
  await assert.rejects(creerCodec({ancienne:K1,nouvelle:K1}),/distinctes/);
  await assert.rejects(creerCodec({nouvelle:Buffer.alloc(31)}),/invalide/);
});
test('migration atomique, conservation des dates, reprise idempotente et ligne partiellement migrée',async t=>{
  const db=base(t),c=await codec();
  await inserer(db,'a',{rev:4,maj:42});
  await inserer(db,'b');
  const v2=await c.ecrire(txt('b','email_c'),'b','email_c');
  db.prepare('UPDATE familles SET email_c=? WHERE id=?').run(v2,'b');
  assert.deepEqual(await tour(db,c),{lus:2,migres:2,conflits:0,anomalies:0,verrouilles:0});
  assert.equal(ligne(db,'a').rev,5);assert.equal(ligne(db,'a').maj,42);
  assert.equal(ligne(db,'b').email_c,v2);
  for(const id of ['a','b']) for(const ch of CHAMPS) assert.equal(await c.lire(ligne(db,id)[ch],id,ch),txt(id,ch));
  assert.deepEqual(await tour(db,c),{lus:0,migres:0,conflits:0,anomalies:0,verrouilles:0});
  assert.equal(ligne(db,'a').rev,5);
});
test('reconnexion sans changement de rev : CAS des ciphertexts refuse l’écrasement et préserve le jeton',async t=>{
  const db=base(t),c=await codec();
  await inserer(db,'a');const avant=ligne(db,'a');
  const nouveau=await c.ecrire('jeton-fictif-renouvelé','a','jeton_c');
  const r=await migrerLot(db,c,{maintenant:horloge,avantEcriture:id=>db.prepare('UPDATE familles SET jeton_c=? WHERE id=?').run(nouveau,id)});
  assert.equal(r.conflits,1);assert.equal(r.migres,0);
  assert.equal(ligne(db,'a').rev,avant.rev);assert.equal(ligne(db,'a').email_c,avant.email_c);
  assert.equal(ligne(db,'a').jeton_c,nouveau);
  assert.equal((await tour(db,c)).migres,1);
  assert.equal(await c.lire(ligne(db,'a').jeton_c,'a','jeton_c'),'jeton-fictif-renouvelé');
});
test('verrou actif, modification de révision et suppression concurrente ne sont pas écrasés',async t=>{
  const db=base(t),c=await codec();
  await inserer(db,'a',{verrou:2000});await inserer(db,'b');await inserer(db,'c');
  const r=await migrerLot(db,c,{maintenant:horloge,avantEcriture:id=>{
    if(id==='b')db.prepare('UPDATE familles SET rev=rev+1, verrou=2000 WHERE id=?').run(id);
    if(id==='c')db.prepare('DELETE FROM familles WHERE id=?').run(id);
  }});
  assert.equal(r.verrouilles,1);assert.equal(r.conflits,2);assert.equal(r.migres,0);
  assert.equal(ligne(db,'c'),undefined);assert.equal(ligne(db,'b').rev,1);
  db.exec('UPDATE familles SET verrou=0');
  assert.equal((await tour(db,c)).migres,2);assert.equal(ligne(db,'c'),undefined);
});
test('bloc corrompu ou nul : aucune écriture sur la famille, audit ne valide pas un simple préfixe',async t=>{
  const db=base(t),c=await codec();
  await inserer(db,'a');await inserer(db,'b');await inserer(db,'c');
  db.prepare('UPDATE familles SET jeton_c=? WHERE id=?').run('corrompu','a');
  db.prepare('UPDATE familles SET props_c=NULL WHERE id=?').run('b');
  for(const ch of CHAMPS)db.prepare('UPDATE familles SET '+ch+'=? WHERE id=?').run(await c.ecrire(txt('c',ch),'c',ch),'c');
  const b=Buffer.from(ligne(db,'c').email_c.slice(4),'base64');b[b.length-1]^=1;
  db.prepare('UPDATE familles SET email_c=? WHERE id=?').run(PREFIXE+b.toString('base64'),'c');
  const avant=ligne(db,'a');const r=await tour(db,c);
  assert.equal(r.anomalies,2);assert.equal(r.migres,0);assert.deepEqual(ligne(db,'a'),avant);assert.equal(ligne(db,'b').props_c,null);
  assert.deepEqual(await audit(db,await creerCodec({nouvelle:K2})),{lus:3,restaurables:0,anciennes:0,anomalies:3});
});
test('audit : un bloc v2 corrompu ne devient pas une simple ancienne ligne mixte',async t=>{
  const db=base(t),c=await codec();await inserer(db,'a');
  const b=Buffer.from((await c.ecrire(txt('a','props_c'),'a','props_c')).slice(4),'base64');b[0]^=1;
  db.prepare('UPDATE familles SET props_c=? WHERE id=?').run(PREFIXE+b.toString('base64'),'a');
  assert.deepEqual(await audit(db,await creerCodec({nouvelle:K2})),{lus:1,restaurables:0,anciennes:0,anomalies:1});
});
test('lot borné à 100 et audit par curseur sans omission',async t=>{
  const db=base(t),c=await codec();await inserer(db,'a');await inserer(db,'b');
  for(const limite of [0,101,-1,1.5])await assert.rejects(migrerLot(db,c,{limite}),/invalide/);
  assert.equal((await migrerLot(db,c,{limite:1,maintenant:horloge})).migres,1);
  assert.deepEqual(await audit(db,await creerCodec({nouvelle:K2}),1),{lus:2,restaurables:1,anciennes:1,anomalies:0});
});
test('500 familles fictives : migration puis restauration SQLite avec la seule nouvelle clé sauvegardée',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'sq-rotation-factice-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const db=base(t),c=await codec(),N=500;
  for(let i=0;i<N;i++)await inserer(db,'f'+String(i).padStart(4,'0'));
  const r=await tour(db,c);
  assert.deepEqual(r,{lus:N,migres:N,conflits:0,anomalies:0,verrouilles:0});
  assert.equal((await tour(db,c)).lus,0);
  const chemin=join(dir,'copie-factice.sqlite');
  db.exec("VACUUM INTO '"+chemin.replaceAll("'","''")+"'");
  // Simule la récupération depuis le coffre : nouvelle instance sans ancienne clé, copie de la nouvelle clé fictive.
  const copie=new DatabaseSync(chemin,{readOnly:true});
  try {
    const recovery=await creerCodec({nouvelle:Buffer.from(K2.toString('base64'),'base64')});
    assert.deepEqual(await audit(copie,recovery),{lus:N,restaurables:N,anciennes:0,anomalies:0});
    for(const l of copie.prepare('SELECT * FROM familles').all()){
      for(const ch of CHAMPS)assert.equal(await recovery.lire(l[ch],l.id,ch),txt(l.id,ch));
      assert.equal(l.maj,123);assert.equal(l.rev,1);
    }
    assert.ok(!readFileSync(chemin).includes(Buffer.from('factice-f0000-jeton_c')));
  } finally {copie.close();}
  t.diagnostic('500 familles et 1500 champs fictifs restaurés sans ancienne clé.');
});
