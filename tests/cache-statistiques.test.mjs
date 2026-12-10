import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/Code.gs',import.meta.url),'utf8');
const source=src.slice(src.indexOf('function mettreEnCache_'),src.indexOf('/* liste des quiz modifiée'));

function fabrique(){
  const m=new Map();let seq=0,apresFragments=null,apresLecture=null;
  const c={get:k=>m.get(k),put:(k,v)=>m.set(k,v),putAll:o=>{Object.entries(o).forEach(([k,v])=>m.set(k,v));if(apresFragments)apresFragments();},getAll:keys=>{const o=Object.fromEntries(keys.filter(k=>m.has(k)).map(k=>[k,m.get(k)]));if(apresLecture)apresLecture();return o;}};
  const api=new Function('cache_','Utilities',source+'\nreturn {mettreEnCache_,lireCache_};')(()=>c,{getUuid:()=> 'id-'+(++seq)});
  return {m,put:api.mettreEnCache_,get:api.lireCache_,interrompre:f=>apresFragments=f,lecture:f=>apresLecture=f};
}
test('petites statistiques avec génération',()=>{const x=fabrique();x.m.set('gen','g');x.put('liste',[1,2],'g');assert.deepEqual(x.get('liste'),[1,2]);x.m.set('gen','h');assert.equal(x.get('liste'),null);});
test('fragment manquant',()=>{const x=fabrique();x.put('liste','x'.repeat(40000),'');x.m.delete('liste:id-1:0');assert.equal(x.get('liste'),null);});
test('deux publications indépendantes',()=>{const x=fabrique();const a='a'.repeat(40000),b='b'.repeat(40000);x.put('liste',a,'');x.put('liste',b,'');assert.equal(x.get('liste'),b);assert.equal(x.m.get('liste:id-1:0'),JSON.stringify(a).slice(0,30000));});
test('génération modifiée pendant écriture',()=>{const x=fabrique();x.interrompre(()=>x.m.set('gen','h'));x.put('liste',[1],'');assert.equal(x.get('liste'),null);});
test('génération modifiée pendant lecture',()=>{const x=fabrique();x.put('liste',[1],'');x.lecture(()=>x.m.set('gen','h'));assert.equal(x.get('liste'),null);});
test('ancienne statistique recalculée',()=>{const x=fabrique();x.m.set('liste','[1]');assert.equal(x.get('liste'),null);});
test('ancien cache quiz compatible',()=>{const x=fabrique();x.m.set('qz:x','#2');x.m.set('qz:x:0','"abc');x.m.set('qz:x:1','def"');assert.equal(x.get('qz:x'),'abcdef');});
test('limite exacte',()=>{const x=fabrique();x.put('liste','x'.repeat(599998),'');assert.equal(x.get('liste').length,599998);x.put('maitrise','x'.repeat(599999),'');assert.equal(x.get('maitrise'),null);});
test('manifestes invalides refusés',()=>{const x=fabrique();for(const n of [0,21,1.5,-1]){x.m.set('liste','@'+JSON.stringify({id:'id-1',n,gen:''}));assert.equal(x.get('liste'),null);}});
