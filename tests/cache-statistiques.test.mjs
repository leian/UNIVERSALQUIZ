import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/Code.gs',import.meta.url),'utf8');
const source=src.slice(src.indexOf('const COLONNES_CACHE_LISTE_'),src.indexOf('/* liste des quiz modifiée'));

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

function resume(i){return {id:'r:2026-01-01T10:00:00.000Z:'+i,date:'2026-01-01T10:00:00.000Z',quiz:'quiz'+i%25,titre:'Exercice de révision '+i%25,matiere:'maths',score:9,total:10,duree:i%2?null:60,appareil:'mobile',mode:'normal',autonome:false,bonnesAutonomes:9};}
test('liste compacte : restitution exacte de 1000 parties',()=>{const x=fabrique(),r=Array.from({length:1000},(_,i)=>resume(i));x.put('liste',r,'');assert.deepEqual(x.get('liste'),r);});
test('liste compacte : rend possible un cache initialement trop gros',()=>{const x=fabrique(),r=Array.from({length:4000},(_,i)=>resume(i));assert.equal(JSON.stringify(r).length>600000,true);x.put('liste',r,'');assert.deepEqual(x.get('liste'),r);});
test('liste compacte v2 : restitution de 10000 parties',()=>{const x=fabrique(),r=Array.from({length:10000},(_,i)=>resume(i));x.put('liste',r,'');assert.deepEqual(x.get('liste'),r);});
test('liste compacte : historique au-delà de la capacité non tronqué',()=>{const x=fabrique(),r=Array.from({length:20000},(_,i)=>resume(i));x.put('liste',r,'');assert.equal(x.get('liste'),null);});
test('liste compacte : champ supplémentaire conservé',()=>{const x=fabrique(),r=[{...resume(0),futur:'valeur'}];x.put('liste',r,'');assert.deepEqual(x.get('liste'),r);});
test('liste compacte : dictionnaire invalide refusé',()=>{const x=fabrique();x.put('liste',{formatListe:1,dictionnaire:['x'],lignes:[['id','date',9,0,0,1,1,null,0,0,true,1]]},'');assert.equal(x.get('liste'),null);});
test('liste compacte : caractères spéciaux, récompenses et durée conservés',()=>{const x=fabrique(),r=[{...resume(0),titre:'漢字 — é 🎯',autonome:true,bonnesAutonomes:10,score:10,duree:null},{...resume(1),mode:'duel'}];x.put('liste',r,'');assert.deepEqual(x.get('liste'),r);});

test('liste compacte v2 : dates et identifiants atypiques conservés',()=>{const x=fabrique(),r=Array.from({length:100},(_,i)=>({...resume(i),date:i%2?'2026-01-01':'date inconnue',id:'ancien:'+i}));x.put('liste',r,'');assert.deepEqual(x.get('liste'),r);});
test('liste compacte v1 : compatibilité lecture',()=>{const x=fabrique();const r=resume(0);x.put('liste',{formatListe:1,dictionnaire:[r.quiz,r.titre,r.matiere,r.appareil,r.mode],lignes:[[r.id,r.date,0,1,2,r.score,r.total,r.duree,3,4,r.autonome,r.bonnesAutonomes]]},'');assert.deepEqual(x.get('liste'),[r]);});
test('liste compacte v2 : timestamp et booléen invalides refusés',()=>{const x=fabrique();for(const [date,flag] of [[8640000000000001,0],[0,2]]){x.put('liste',{formatListe:2,dictionnaire:['x'],lignes:[[ ['a'],date,0,0,0,1,1,null,0,0,flag,1]]},'');assert.equal(x.get('liste'),null);}});

test('invalidation : génération renouvelée avant suppression des manifestes',()=>{const trace=[];let n=0;const invalider=new Function('Utilities',src.slice(src.indexOf('function invaliderStatsCache_'),src.indexOf('function cache_()'))+'\nreturn invaliderStatsCache_;')({getUuid:()=> 'generation-'+(++n)});const cache={put:(k,v,d)=>trace.push([k,v,d]),removeAll:k=>trace.push(k)};invalider(cache);invalider(cache);assert.deepEqual(trace,[['gen','generation-1',21600],['revisions','maitrise','liste'],['gen','generation-2',21600],['revisions','maitrise','liste']]);});
test('invalidation : suppression tentée même si écriture de génération échoue',()=>{let nettoye=false;const invalider=new Function('Utilities',src.slice(src.indexOf('function invaliderStatsCache_'),src.indexOf('function cache_()'))+'\nreturn invaliderStatsCache_;')({getUuid:()=> 'g'});invalider({put(){throw Error('cache indisponible')},removeAll(){nettoye=true}});assert.equal(nettoye,true);});
test('invalidation : publication tardive de génération précédente ignorée',()=>{const x=fabrique();x.m.set('gen','ancienne');x.put('liste',[1],'ancienne');x.m.set('gen','nouvelle');x.put('liste',[2],'ancienne');assert.equal(x.get('liste'),null);x.put('liste',[3],'nouvelle');assert.deepEqual(x.get('liste'),[3]);});
