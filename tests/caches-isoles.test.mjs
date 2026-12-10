import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const site=readFileSync(new URL('../site/sw.js',import.meta.url),'utf8');
const appli=readFileSync(new URL('../appli/sw.js',import.meta.url),'utf8');

function simuler(source, type) {
  const courant=type==='site'?'soccaquiz-test':'sq-app-v4';
  const ancien=type==='site'?'soccaquiz-old':'sq-app-v3';
  const autre=type==='site'?'sq-app-v4':'soccaquiz-test';
  const noms=new Set([courant,ancien,autre,'tiers-v1']);
  const handlers={}, trace=[];
  const caches={keys:async()=>[...noms],delete:async k=>{trace.push('delete:'+k);return noms.delete(k);},
    open:async k=>({match:async()=>k===courant?{id:'local'}:{id:'tiers'},put:async()=>{},addAll:async()=>{}}),
    match:async()=>({id:'tiers'})};
  const location=new URL(type==='site'?'https://test.invalid/sw.js':'https://test.invalid/appli/sw.js');
  const self={addEventListener:(k,fn)=>handlers[k]=fn,clients:{claim:async()=>trace.push('claim')},skipWaiting:async()=>{}};
  new Function('self','caches','location','fetch','Response','URL',source.replace('__VERSION__','test').replace('__FICHIERS__','[]'))(self,caches,location,async()=>{throw Error('offline');},{error:()=>({id:'error'})},URL);
  return {noms,courant,ancien,autre,trace,async activer(){let p;handlers.activate({waitUntil:v=>p=v});await p;},async lire(url,method='GET'){let p;handlers.fetch({request:{url,method},respondWith:v=>p=v,waitUntil:()=>{}});return p?await p:null;}};
}
for(const type of ['site','appli']){
  const source=type==='site'?site:appli;
  test(type+' : isolation du nettoyage',async()=>{const s=simuler(source,type);await s.activer();assert.deepEqual([...s.noms],[s.courant,s.autre,'tiers-v1']);});
  test(type+' : activation sans prise de contrôle anticipée pour le site',async()=>{const s=simuler(source,type);await s.activer();assert.deepEqual(s.trace,type==='site'?['delete:'+s.ancien]:['delete:'+s.ancien,'claim']);});
  test(type+' : secours hors ligne dans son propre cache',async()=>{const s=simuler(source,type);assert.equal((await s.lire('https://test.invalid/appli/page')).id,'local');});
  test(type+' : ne capture pas POST',async()=>{const s=simuler(source,type);assert.equal(await s.lire('https://test.invalid/appli/page','POST'),null);});
  test(type+' : ne capture pas une origine tierce',async()=>{const s=simuler(source,type);assert.equal(await s.lire('https://autre.invalid/appli/page'),null);});
}
test('site : connexion exclue',async()=>assert.equal(await simuler(site,'site').lire('https://test.invalid/connexion/index.html'),null));
test('appli : hors périmètre exclu',async()=>assert.equal(await simuler(appli,'appli').lire('https://test.invalid/autre/page'),null));
