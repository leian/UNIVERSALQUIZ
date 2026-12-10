import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../relais/coque-fin.js',import.meta.url),'utf8');

const fabrique=new Function(source.slice(source.indexOf('const MEMOIRE_MAX_'),source.indexOf('let FAMILLE_'))+'\n'+source.slice(source.indexOf('const LECTURES_DRIVE_MAX_'),source.indexOf('async function chargerMagasin_'))+'\nreturn {lireMemoire_,garderMemoire_,MEMOIRE_,lecturesBornees_};');
test('mémoire : plafond et LRU',()=>{const {lireMemoire_:get,garderMemoire_:set,MEMOIRE_:m}=fabrique();for(let i=0;i<8;i++)set('f'+i,{rev:i},0);get('f0',1);set('f8',{rev:8},2);assert.equal(m.size,8);assert.equal(m.has('f1'),false);assert.equal(m.has('f0'),true);});
test('mémoire : expiration et renouvellement',()=>{const {lireMemoire_:get,garderMemoire_:set,MEMOIRE_:m}=fabrique();set('a',{rev:1},0);assert.equal(get('a',299999).rev,1);assert.equal(get('a',599999),undefined);set('b',{rev:2},0);set('c',{rev:3},300000);assert.equal(m.size,1);assert.equal(get('c',300001).rev,3);});
test('mémoire : une éviction ne détruit pas la référence de la requête',()=>{const {garderMemoire_:set,MEMOIRE_:m}=fabrique();const a=set('a',{rev:7},0);for(let i=0;i<8;i++)set('f'+i,{rev:i},1);assert.equal(m.has('a'),false);assert.equal(a.rev,7);});
test('mémoire : séparation des familles',()=>{const {lireMemoire_:get,garderMemoire_:set}=fabrique();set('a',{rev:1},0);set('b',{rev:2},0);assert.equal(get('a',1).rev,1);assert.equal(get('b',1).rev,2);});
test('lectures : plafond et totalité',async()=>{const {lecturesBornees_:run}=fabrique();let active=0,peak=0;const done=[];await run(Array.from({length:18},(_,i)=>i),async i=>{active++;peak=Math.max(peak,active);await Promise.resolve();done.push(i);active--;});assert.equal(peak,4);assert.deepEqual(done.sort((a,b)=>a-b),Array.from({length:18},(_,i)=>i));});
test('lectures : liste vide',async()=>{const {lecturesBornees_:run}=fabrique();await run([],()=>{throw Error('appel inattendu');});});
test('lectures : échec arrête les nouveaux appels et attend les autres',async()=>{const {lecturesBornees_:run}=fabrique();let active=0;const started=[];let error;try{await run([0,1,2,3,4,5],async i=>{started.push(i);active++;try{await Promise.resolve();if(i===0)throw Error('Drive indisponible');await Promise.resolve();}finally{active--;}});}catch(e){error=e;}assert.equal(error?.message,'Drive indisponible');assert.equal(active,0);assert.deepEqual(started,[0,1,2,3]);});
