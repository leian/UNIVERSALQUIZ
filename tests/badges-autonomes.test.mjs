import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/Code.gs',import.meta.url),'utf8');
const badges=readFileSync(new URL('../moteur/commun/badges.js',import.meta.url),'utf8');
function extraire(s,n,fin){const a=s.indexOf('function '+n+'('),b=s.indexOf(fin,a);assert.ok(a>=0&&b>a);return s.slice(a,b);}
const serveur=new Function(extraire(src,'autonomeResume_','\nfunction listeResumee_')+'\nreturn autonomeResume_;')();
const client=new Function(extraire(badges,'partieAutonome','\n  function noter(')+'\nreturn partieAutonome;')();
for(const [nom,score,total,questions,attendu] of [["parfait autonome",3,3,[{"ok":true},{"ok":true,"i":0},{"ok":true}],true],["indice",3,3,[{"ok":true},{"ok":true,"i":1},{"ok":true}],false],["erreur",2,3,[{"ok":true},{"ok":true},{"ok":false}],false],["détails manquants",3,3,[],false],["détails incomplets",3,3,[{"ok":true}],false],["partie vide",0,0,[],false],["score incohérent",4,3,[{"ok":true},{"ok":true},{"ok":true}],false],["réponse non booléenne",1,1,[{"ok":1}],false],["détail nul",1,1,[null],false],["total fractionnaire",1.5,1.5,[{"ok":true}],false]]) test(nom,()=>{assert.equal(serveur({score,total,questions:JSON.stringify(questions)}),attendu);assert.equal(client(score,total,questions),attendu);});
test('JSON historique invalide',()=>assert.equal(serveur({score:1,total:1,questions:'!'}),false));

const synchroniser = new Function('fetch','localStorage','window','Suivi','location',
  'const gagnes=new Map(), meilleurs=new Map(); const cle=x=>x;\n' +
  extraire(badges,'partieAutonome','  function rendre()') +
  '\nreturn async()=>{chargerLocal(); await chargerDistant(); return gagnes.has("a");};');
const parfait=[{ok:true},{ok:true},{ok:true}];
const aide=[{ok:true,i:1},{ok:true},{ok:true}];
const distant={quiz:'a',score:3,total:3,autonome:true};
const attente={quiz:'a',score:3,total:3,questions:parfait};
for (const [nom,remote,pending,local,attendu] of [
  ['badge distant autonome',[distant],[],[],true],
  ['badge distant assisté',[{...distant,autonome:false}],[],[],false],
  ['historique local obsolète',[],[],[distant],false],
  ['badge en attente hors ligne',[],[attente],[],true],
  ['partie assistée en attente',[],[{...attente,questions:aide}],[],false],
  ['mode famille',[{...distant,mode:'famille'}],[],[],false]
]) test(nom,async()=>{
  const suivi={partiesEnAttente:()=>pending};
  const run=synchroniser(async()=>({ok:true,json:async()=>({resultats:remote})}),
    {getItem:()=>JSON.stringify(local)},{Suivi:suivi},suivi,{protocol:'https:'});
  assert.equal(await run(),attendu);
});

const animations=readFileSync(new URL('../moteur/commun/animations.js',import.meta.url),'utf8');
const posesSource=animations.slice(animations.indexOf('  const POSES ='),animations.indexOf('  /* les 6 images'));
const poses=new Function('window','localStorage',posesSource+'\nreturn etatPoses();');
for(const [n,attendu,mode,college,preview] of [[0,0],[9,0],[10,1],[34,1],[35,2],[59,2],[60,3],[1000,3],[100,0,'duel'],[100,null,'normal',false],[0,3,'normal',true,true]]) {
  test('postures '+JSON.stringify([n,mode,college,preview]),()=>{
    const r=poses({__UQ:{poses:{n:['six-seven','moue','for-sure'],college:college!==false},resultats:[{score:n,bonnesAutonomes:n,mode}]}},{getItem:()=>preview?'1':null});
    assert.equal(r?r.gagnees.length:null,attendu);
  });
}
