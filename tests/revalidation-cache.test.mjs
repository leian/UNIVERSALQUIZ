import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const site=readFileSync(new URL('../site/sw.js',import.meta.url),'utf8');
const appli=readFileSync(new URL('../appli/sw.js',import.meta.url),'utf8');

function simuler(type, options={}){
 const handlers={}, trace=[]; let finir;
 const local={id:'local'}, reseau={id:'reseau',ok:true,clone(){return {id:'copie'}}};
 const c={match:async()=>options.absent?undefined:local,put:async(k,v)=>{trace.push('put:'+v.id);if(options.ecritureEchoue)throw Error('quota');if(options.lent)await new Promise(r=>finir=r);trace.push('fin');},addAll:async()=>trace.push('precharge')};
 const self={addEventListener:(k,f)=>handlers[k]=f,skipWaiting:async()=>trace.push('skip'),clients:{claim:async()=>{}}};
 const caches={open:async()=>{if(options.cacheEchoue)throw Error('cache');return c;}};
 const location=new URL('https://test.invalid/appli/sw.js');
 new Function('self','caches','location','fetch','Response','URL',(type==='site'?site:appli).replace('__VERSION__','test').replace('__FICHIERS__','[]'))(self,caches,location,async()=>{if(options.offline)throw Error('offline');return options.http?{id:'http',ok:false}:reseau;},{error:()=>({id:'error'})},URL);
 return {trace,finir:()=>finir(),lire(){let p,w;handlers.fetch({request:{url:'https://test.invalid/appli/page',method:'GET'},respondWith:x=>p=x,waitUntil:x=>w=x});return {p,w};},async installer(){let w;handlers.install({waitUntil:x=>w=x});await w;}};
}
for(const type of ['site','appli']){
 test(type+' : écriture attendue et réponse disponible',async()=>{const x=simuler(type,{lent:true});const {p,w}=x.lire();assert.equal((await p).id,type==='site'?'local':'reseau');let termine=false;w.then(()=>termine=true);for(let i=0;i<8;i++)await Promise.resolve();assert.equal(termine,false);assert.deepEqual(x.trace,['put:copie']);x.finir();await w;assert.deepEqual(x.trace,['put:copie','fin']);});
 test(type+' : erreur de quota ne bloque pas la réponse',async()=>{const x=simuler(type,{absent:true,ecritureEchoue:true});const {p,w}=x.lire();assert.equal((await p).id,'reseau');await w;});
 test(type+' : panne réseau sans cache renvoie une erreur explicite',async()=>{const x=simuler(type,{absent:true,offline:true});const {p,w}=x.lire();assert.equal((await p).id,'error');await w;assert.deepEqual(x.trace,[]);});
 test(type+' : panne du cache ne bloque pas le réseau',async()=>{const x=simuler(type,{cacheEchoue:true});const {p,w}=x.lire();assert.equal((await p).id,'reseau');await w;});
 test(type+' : réponse HTTP invalide ne remplace pas le cache',async()=>{const x=simuler(type,{http:true});const {p,w}=x.lire();assert.equal((await p).id,'local');await w;assert.deepEqual(x.trace,[]);});
 test(type+' : activation après préchargement',async()=>{const x=simuler(type);await x.installer();assert.deepEqual(x.trace,type==='site'?['precharge']:['precharge','skip']);});
}

function versionSimulee(absent=false, panne=false) {
 const trace=[],handlers={};
 const fichiers=['./','index.html','parent/','lib/pont.html'];
 const cache={match:async()=>absent?undefined:{id:'version-A'},addAll:async reqs=>{trace.push(...reqs.map(r=>r.cache));if(panne)throw Error('installation interrompue');},put:async()=>trace.push('put')};
 const self={addEventListener:(k,f)=>handlers[k]=f,skipWaiting:()=>trace.push('skip'),clients:{claim:()=>trace.push('claim')}};
 new Function('self','caches','location','fetch','Response','URL','Request',site.replace('__VERSION__','A').replace('__FICHIERS__',JSON.stringify(fichiers)))(self,{open:async()=>cache},new URL('https://test.invalid/sw.js'),async()=>{trace.push('fetch');return {id:'version-B',ok:true};},{error:()=>({id:'error'})},URL,class{constructor(f,o){this.url=f;this.cache=o.cache;}});
 return {trace,lire(url){let p;handlers.fetch({request:{url,method:'GET'},respondWith:x=>p=x,waitUntil:()=>trace.push('wait')});return p;},installer(){let p;handlers.install({waitUntil:x=>p=x});return p;}};
}
test('version : bibliothèques et pages préchargées sans réseau',async()=>{const x=versionSimulee();for(const p of ['/','/index.html?s=site','/parent/?s=site','/lib/pont.html'])assert.equal((await x.lire('https://test.invalid'+p)).id,'version-A');assert.deepEqual(x.trace,[]);});
test('version : fragment absent ne mélange pas deux versions',async()=>{const x=versionSimulee(true);assert.equal((await x.lire('https://test.invalid/lib/pont.html')).id,'error');assert.deepEqual(x.trace,[]);});
test('version : installation demande les fichiers frais sans activation forcée',async()=>{const x=versionSimulee();await x.installer();assert.deepEqual(x.trace,['reload','reload','reload','reload']);});
test('version : installation interrompue rejetée sans activation forcée',async()=>{const x=versionSimulee(false,true);await assert.rejects(x.installer());assert.deepEqual(x.trace,['reload','reload','reload','reload']);});
