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

const calculMaitrise=new Function('lireLignes_','complet_','jour_','dict_','cache_','lireCache_','mettreEnCache_',
 src.slice(src.indexOf('let HISTORIQUE_PEDAGOGIQUE_'),src.indexOf('function revisions_'))+'\n'+src.slice(src.indexOf('function niveauNotion_()')>=0?src.indexOf('function niveauNotion_()'):src.indexOf('function niveauNotion_('),src.indexOf('/* page de quiz fabriquée'))+'\nreturn maitrise_();');
const ligne=(j,qs,cat='c')=>({date:'2026-01-'+String(j).padStart(2,'0'),quiz:'a',questions:qs.map(ok=>({ok,cat}))});
const calcul=(historique,cache=null)=>calculMaitrise(()=>historique,x=>x,d=>d.toISOString().slice(0,10),()=>Object.create(null),()=>({get:()=>''}),()=>cache,()=>{});
const acquis=[ligne(1,[true,true,true,true,true]),ligne(2,[true,true,true,true,true])];
const oubli=ligne(3,Array(10).fill(false));
test('collection : acquisition initiale',()=>assert.deepEqual(calcul(acquis).notions.a.c,[3,100,10,2,3,1]));
test('collection : oubli sans perte du maximum',()=>assert.deepEqual(calcul([...acquis,oubli]).notions.a.c,[1,0,20,2,3,1]));
test('collection : réacquisition sans duplication',()=>assert.deepEqual(calcul([...acquis,oubli,ligne(4,Array(10).fill(true))]).notions.a.c,[3,100,30,3,3,1]));
test('collection : remise à zéro',()=>assert.deepEqual(calcul([]).notions,{}));
test('collection : ancien cache recalculé',()=>assert.deepEqual(calcul(acquis,{notions:{}}).notions.a.c,[3,100,10,2,3,1]));
test('collection : pas de récompense transitoire au milieu de partie',()=>assert.equal(calcul([ligne(1,[true,true,true,false,false,false,false,false,false,false])]).notions.a.c[4],1));
test('collection : jour initialement réussi puis dégradé',()=>assert.deepEqual(calcul([ligne(1,[true,true,true]),ligne(1,[false,false,false]),ligne(2,Array(10).fill(true))]).notions.a.c,[2,100,16,1,2,null]));

const accueil=readFileSync(new URL('../moteur/index.html',import.meta.url),'utf8');
const definitions=accueil.split('\n').filter(l=>/^const (esc|nb|niv|nivRecompense|cle) =/.test(l)).join('\n');
const collections=new Function('document','window','localStorage','QUIZ',definitions+'\n'+accueil.slice(accueil.indexOf('const ORDRE_ALBUM'),accueil.indexOf('function calculerStats'))+'\nalbum();socca();curiosites();');
function afficheCollections(theme, valeurs, disponible=true) {
  const elements=Object.fromEntries(['album','socca','curiosites'].map(k=>[k,{innerHTML:'',querySelector:()=>({}),querySelectorAll:()=>[],addEventListener(){}}]));
  const document={documentElement:{dataset:{theme}},getElementById:k=>elements[k],querySelector:()=>null,addEventListener(){}};
  const data={a:Object.fromEntries(valeurs.map((v,i)=>['notion '+i,v]))};
  collections(document,{__UQ:{maitrise:{notions:data},recompenses:{curiosites:disponible}}},{getItem:()=>null,setItem(){}},[{fichier:'a.html',matiere:'maths',titre:'Quiz A'}]);
  return Object.fromEntries(Object.entries(elements).map(([k,v])=>[k,v.innerHTML.match(/class="alb-n">(\d+)\//)?.[1]??null]));
}
const maitris=[1,0,20,2,3,1], acquisNotion=[1,0,20,1,2], nonAcquis=[1,50,5,0,1];
for(const [theme,valeurs,dispo,attendu] of [
 ['petits',[maitris,acquisNotion,nonAcquis],true,{album:null,socca:'2',curiosites:null}],
 ['lecteurs',[maitris,acquisNotion,nonAcquis],true,{album:'1',socca:null,curiosites:null}],
 ['explorateurs',Array(30).fill(maitris),true,{album:'24',socca:null,curiosites:null}],
 ['petits',Array(30).fill(acquisNotion),true,{album:null,socca:'12',curiosites:null}],
 ['lycee',Array(30).fill(maitris),true,{album:null,socca:null,curiosites:'24'}],
 ['parent',[maitris],true,{album:null,socca:null,curiosites:'1'}],
 ['lycee',[maitris],false,{album:null,socca:null,curiosites:null}],
 ['college',[maitris],true,{album:null,socca:null,curiosites:null}],
 ['lecteurs',[[3,100,10,2]],true,{album:'1',socca:null,curiosites:null}],
 ['petits',[],true,{album:null,socca:'0',curiosites:null}]
]) test('interface collections '+theme+' '+valeurs.length+' '+dispo,()=>assert.deepEqual(afficheCollections(theme,valeurs,dispo),attendu));

test('rang historique : acquisitions successives',()=>{
  const r=calcul([...acquis,ligne(3,[true,true,true],'d'),ligne(4,[true,true,true],'d')]);
  assert.equal(r.notions.a.c[5],1);assert.equal(r.notions.a.d[5],2);
});
const ordreCollections=new Function('window','QUIZ',definitions+'\n'+accueil.slice(accueil.indexOf('const ORDRE_ALBUM'),accueil.indexOf('function album()'))+'\nreturn notionsGagnees().map(x=>x.n);');
test('collections : ordre indépendant du catalogue et sans doublons',()=>{
  const w={__UQ:{maitrise:{notions:{a:{premiere:[3,100,10,2,3,1]},b:{seconde:[3,100,10,2,3,2]}}}}};
  const a={fichier:'a.html'},b={fichier:'b.html'};
  assert.deepEqual(ordreCollections(w,[b,a,b]),['premiere','seconde']);
  assert.deepEqual(ordreCollections(w,[a,b]),['premiere','seconde']);
});
