import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../site/index.html',import.meta.url),'utf8');
const source=src.slice(src.indexOf('  var quizMemoire = new Map()'),src.indexOf('  /* ---------- pages'));

function fabrique(quota=Infinity){
 const data=Object.create(null),prefix='sq-quiz:site.a:';
 const storage=new Proxy(data,{get(t,k){if(k==='getItem')return x=>t[x]??null;if(k==='removeItem')return x=>delete t[x];if(k==='setItem')return (x,v)=>{const total=Object.keys(t).filter(k=>k!==x).reduce((a,k)=>a+t[k].length,0)+v.length;if(total>quota){const e=Error('quota');e.name='QuotaExceededError';throw e;}t[x]=v;};return t[k];}});
 let offline=false, appels=0;
 const x=new Function('K_QUIZ','localStorage','lireJ','ecrireJ','api',source+'\nreturn {quiz,quizMemoire,garderQuizMemoire,lireQuizMemoire,garderQuizLocal,ordreQuizLocal,toucherQuizLocal};')(prefix,storage,k=>{try{return JSON.parse(storage.getItem(k));}catch{return null;}},(k,v)=>{try{storage.setItem(k,JSON.stringify(v));return true;}catch{return false;}},async()=>{appels++;if(offline)throw Error('offline');return {html:'page '+appels};});
 return {...x,data,storage,prefix,offline:()=>offline=true,appels:()=>appels};
}
test('mémoire : limite et LRU',()=>{const x=fabrique();for(let i=0;i<12;i++)x.garderQuizMemoire('q'+i,{html:'x'});x.lireQuizMemoire('q0');x.garderQuizMemoire('q12',{html:'x'});assert.equal(x.quizMemoire.size,12);assert.equal(x.quizMemoire.has('q1'),false);assert.equal(x.quizMemoire.has('q0'),true);});
test('mémoire : limite de volume',()=>{const x=fabrique();x.garderQuizMemoire('a',{html:'x'.repeat(1100000)});x.garderQuizMemoire('b',{html:'x'.repeat(1100000)});assert.equal(x.quizMemoire.has('a'),false);assert.equal(x.quizMemoire.has('b'),true);x.garderQuizMemoire('c',{html:'x'.repeat(2100000)});assert.equal(x.quizMemoire.has('c'),false);});
test('local : limite et LRU par profil',()=>{const x=fabrique();x.data['sq-quiz:site.b:q']='autre';for(let i=0;i<30;i++)assert.equal(x.garderQuizLocal(x.prefix+i,{html:'x'}),true);x.toucherQuizLocal(x.prefix+0);x.garderQuizLocal(x.prefix+30,{html:'x'});assert.equal(x.data[x.prefix+1],undefined);assert.equal(typeof x.data[x.prefix+0],'string');assert.equal(x.data['sq-quiz:site.b:q'],'autre');});
test('local : quota saturé sans effacer un autre profil',()=>{const x=fabrique(2000);x.data['sq-quiz:site.b:q']='x'.repeat(1500);x.data[x.prefix+'a']=JSON.stringify({html:'x'.repeat(200)});assert.equal(x.garderQuizLocal(x.prefix+'b',{html:'x'.repeat(300)}),true);assert.equal(x.data[x.prefix+'a'],undefined);assert.equal(x.data['sq-quiz:site.b:q'].length,1500);});
test('local : quota impossible respecte autres profils et réglages',()=>{const x=fabrique(500);x.data['sq-quiz:site.b:q']='x'.repeat(400);x.data['sq-etat:site.a']='etat';assert.equal(x.garderQuizLocal(x.prefix+'a',{html:'x'.repeat(200)}),false);assert.equal(x.data['sq-quiz:site.b:q'].length,400);assert.equal(x.data['sq-etat:site.a'],'etat');});
test('local : entrée trop grande ne déclenche pas de purge',()=>{const x=fabrique();x.garderQuizLocal(x.prefix+'a',{html:'x'});assert.equal(x.garderQuizLocal(x.prefix+'b',{html:'x'.repeat(1600000)}),false);assert.equal(typeof x.data[x.prefix+'a'],'string');});
test('hors ligne : exercice conservé',async()=>{const x=fabrique();await x.quiz('a');x.quizMemoire.clear();x.offline();const q=await x.quiz('a');assert.equal(q.html,'page 1');assert.equal(q.garde,true);});
test('révisions et défi : jamais en cache',async()=>{const x=fabrique();for(const p of ['revisions','defi']){x.data[x.prefix+p]=JSON.stringify({html:'ancien'});assert.equal((await x.quiz(p)).garde,undefined);assert.equal(x.quizMemoire.has(p),false);}assert.equal(x.appels(),2);});
test('local : métadonnées étrangères ignorées',()=>{const x=fabrique();x.data['sq-quiz:site.b:q']='autre';x.data[x.prefix+':lru']=JSON.stringify(['sq-quiz:site.b:q',x.prefix+'absent']);assert.deepEqual(x.ordreQuizLocal(),[]);});
