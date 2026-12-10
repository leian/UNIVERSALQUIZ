import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../site/index.html',import.meta.url),'utf8');
const accueil=readFileSync(new URL('../moteur/index.html',import.meta.url),'utf8');
const COMMUN={"moteur-quiz.css":"moteur-quiz-css","themes.css":"themes-css","suivi.js":"suivi-js","recompenses.js":"recompenses-js","moteur-quiz.js":"moteur-quiz-js","animations.js":"animations-js","dessins.js":"dessins-js","badges.js":"badges-js"};

function fabrique(fetch,extra={}){
  const charger=src.slice(src.indexOf('  var L = {},'),src.indexOf('  function lib('));
  const afficher=src.slice(src.indexOf('  function afficher(page)'),src.indexOf('  /* ---------- ce que les pages'));
  return new Function('COMMUN','fetch','extra',charger+'\n'+
    'var pageCourante=null,numeroAffichage=0,etat={reglages:{}},barre={classList:{add(){},remove(){}}},navigator={onLine:true},document={querySelector:()=>true}; var montre=[]; function montrer(x){montre.push(x)} function assembler(h,p){return p} function reglages(){return {}} function lib(n){return L[n]} function arreter(){} function versAncienneAppli(){} function siteSupprime(){} function quiz(p){return extra.quiz(p)}\n'+afficher+'\nreturn {chargerLib,chargerLibsPage,afficher,montre,L};')(COMMUN,fetch,extra);
}
const ok=t=>({ok:true,text:async()=>t});
const script='<script src="commun/moteur-quiz.js"></'+'script>';
test('accueil réel : cinq dépendances plus son HTML',async()=>{const appels=[];const x=fabrique(async u=>{appels.push(u);return ok('');});await x.chargerLibsPage(accueil);assert.deepEqual(appels.sort(),['lib/pont.html','lib/themes-css.html','lib/badges-js.html','lib/animations-js.html','lib/suivi-js.html'].sort());});
test('exercice : dépendances injectées par assembleur',async()=>{const appels=[];const x=fabrique(async u=>{appels.push(u);return ok('');});await x.chargerLibsPage(script+'<link href="commun/moteur-quiz.css">');assert.deepEqual(appels.sort(),['pont','themes-css','moteur-quiz-js','moteur-quiz-css','badges-js','animations-js','dessins-js'].map(n=>'lib/'+n+'.html').sort());});
test('bibliothèque facultative indisponible ne bloque pas accueil',async()=>{const x=fabrique(async u=>u.includes('recompenses')?{ok:false}:ok(''));await x.chargerLibsPage(accueil);});
test('demandes simultanées mutualisées',async()=>{let n=0;const x=fabrique(async()=>{n++;return ok('abc');});assert.deepEqual(await Promise.all([x.chargerLib('pont'),x.chargerLib('pont')]),['abc','abc']);await x.chargerLib('pont');assert.equal(n,1);});
test('échec HTTP puis nouvel essai',async()=>{let n=0;const x=fabrique(async()=>++n===1?{ok:false}:ok('abc'));await assert.rejects(x.chargerLib('pont'));assert.equal(await x.chargerLib('pont'),'abc');});
test('échec réseau puis nouvel essai',async()=>{let n=0;const x=fabrique(async()=>{if(++n===1)throw Error('offline');return ok('abc');});await assert.rejects(x.chargerLib('pont'));assert.equal(await x.chargerLib('pont'),'abc');});
test('accès direct exercice',async()=>{const x=fabrique(async()=>ok(''),{quiz:async()=>({html:script})});await x.afficher('quiz-a');assert.deepEqual(x.montre,['quiz-a']);});
test('quiz introuvable : retour accueil',async()=>{const x=fabrique(async u=>ok(u.includes('page-index')?accueil:''),{quiz:async()=>null});await x.afficher('quiz-a');assert.deepEqual(x.montre,['index']);});
test('navigation rapide : ancienne réponse ignorée',async()=>{let finir;const x=fabrique(async()=>ok(''),{quiz:p=>p==='a'?new Promise(r=>finir=r):Promise.resolve({html:script})});const a=x.afficher('a');await x.afficher('b');finir({html:script});await a;assert.deepEqual(x.montre,['b']);});
test('navigation rapide : ancien chargement de bibliothèque ignoré',async()=>{let finir;const x=fabrique(async u=>u.includes('moteur-quiz-js')?new Promise(r=>finir=r):ok(u.includes('page-index')?accueil:''),{quiz:async()=>({html:script})});const a=x.afficher('a');for(let i=0;i<20&&!finir;i++)await Promise.resolve();assert.equal(typeof finir,'function');await x.afficher('index');finir(ok(''));await a;assert.deepEqual(x.montre,['index']);});
