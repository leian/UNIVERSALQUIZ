// SoccaQuiz (leian) — CC BY-NC 4.0
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import {inspect} from 'node:util';
import {charger} from '../tolerances-moteur/charger.mjs';
import {observer as ancien} from '../SQCE-002-v0.2/observer.mjs';
import {observer} from './observer.mjs';

const ici = import.meta.dirname, base = resolve(ici,'../../..');
const {chromium} = createRequire(base+'/tests/playwright/package.json')('playwright');
const lire = f => readFileSync(f,'utf8');
const sauver = (f,s) => writeFileSync(ici+'/'+f,s+'\n');
const h = resolve(process.argv[2]);
const sha = '90d84a5d69528189780a930a49843577994965d8';
assert.equal(execFileSync('git',['-C',h,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),sha);
const rep = base+'/connaissances/sqce/contre-expertise-002/';
const script = rep+'inedit.mjs', temoin = rep+'inedit-resultats.txt';
const lot = '/echanges/sqce/SQCE-002-v0.2/';
const node = (...args) => execFileSync(process.execPath,args,{encoding:'utf8'});
assert.equal(node(script,h),lire(temoin));
console.log(node(h+lot+'recette.mjs'));
for (const f of ['observer.mjs','corpus.txt','decisions.tsv'])
  assert.equal(lire(h+lot+f),lire(base+lot+f));

// Relire uniquement les données du script de Claude, y compris les quiz communs.
const source = lire(script);
const {C,ctx} = vm.runInNewContext(source.slice(source.indexOf('const H='),source.indexOf('const tab='))+';({C,ctx})');
const groupes = [];
function ajouter(nom,mat,qs,essais,commun=false) {
  groupes.push({nom,mat,qs,essais,commun});
}
for (const [m,q,a,v,s] of C) ajouter('Claude',m,[[q,a]],[[0,v,s]]);
for (const c of ctx) ajouter('Claude',c.mat,c.qs,c.essais,true);
let mat;
for (const l of lire(h+lot+'corpus.txt').split(/\r?\n/)) {
  if (!l || l.startsWith('#')) continue;
  if (l.startsWith('[')) { mat=l.slice(1,-1); continue; }
  const [q,a,...cas]=l.split('|');
  ajouter('Oracle',mat,[[q,a]],[[0,a.split(';')[0],'+'],...cas.map(x=>[0,x.slice(x.indexOf(':')+1),x[0]])]);
}
const arbitrages=new Map();
for (const ligne of lire(ici+'/arbitrage-003.tsv').trim().split('\n').slice(1)) {
  const [id,a,v,s,decision]=ligne.split('\t');
  assert.equal(decision,'?');
  arbitrages.set(Number(id),{a,v,s,decision});
}
assert.deepEqual([...arbitrages.keys()],[93,96,99,102,105]);
for (const [suffixe,nom] of [['003','Nouveau'],['003b','003b']]) {
  const communs = new Map();
  for (const l of lire(ici+'/corpus-inedit-'+suffixe+'.txt').trim().split('\n').slice(2)) {
    const [g,m,q,a,v,s,motif,raison] = l.split('|');
    assert.ok(motif && raison && ['+','-','?'].includes(s));
    if (g==='.') ajouter(nom,m,[[q,a]],[[0,v,s]]);
    else {
      if (!communs.has(g)) {
        ajouter(nom,m,[],[],true);
        communs.set(g,groupes.at(-1));
      }
      const {qs,essais}=communs.get(g);
      if (!qs.some(x=>x[0]===q)) qs.push([q,a]);
      essais.push([qs.findIndex(x=>x[0]===q),v,s]);
    }
  }
}
const decisions = lire(h+lot+'decisions.tsv').trim().split('\n');
const alerte = x => !['conforme','hors','abstention'].includes(x);
const versions = [ancien,observer];

// Contrôles de contrat hors corpus, sans les intégrer aux taux.
for (const [q,a,val,code,attendu] of [
  ['Quel roi ?', 'V','X',1,'romain'],
  ['Quel pape ?', 'I','V',1,'romain'],
  ['Quel siècle ?', 'X','V',1,'romain'],
  ['Quel chiffre romain ?', 'I','X',1,'romain'],
  ['Respecte la casse.', 'Nom','nom',1,'abstention'],
  ['Quel symbole chimique ?', 'Fe','fe',1,'casse'],
  ['Quel symbole chimique (casse libre) ?', 'Fe','fe',1,'abstention'],
  ['Quelle ville ?', 'Rome','rome',1,'abstention'],
  ['Quel roi ?', 'Henri IV','Henri VI',0,'hors'],
  ['Quel siècle ?', 'XIXe siècle','XXe siècle',3,'romain'],
  ['Traduis en italien.', 'ragazzo','ragazo',3,'langue'],
  ['Traduis.', 'ragazzo','ragazo',3,'abstention'],
  ['Quel animal ?', 'un chien','chien',1,'abstention'],
  ['Complète avec le mot « sans ».','sans sucre','sucre',1,'troncature'],
  ['Mets à la forme négative.', 'il ne lit pas','il lit pas',3,'troncature'],
  ['Recopie sans faute.', 'été','ete',4,'abstention'],
  ['Complète.', 'où','ou',2,'hors']
]) {
  const ans=Object.freeze([a]);
  const e=Object.freeze({type:'input',q,ans,explicites:ans,val,code});
  assert.equal(observer(e),attendu);
  if ([1,3,4].includes(code)) {
    for (const modif of [{explicites:undefined},{explicites:[]},{explicites:['inconnue']},
      {code:9},{type:'nombre'},{val:''},{ans:null}])
      assert.equal(observer({...e,...modif}),'abstention');
  }
}
async function jouer(arbre,page) {
  const historique=arbre===h, serveur=charger(arbre), lignes=[], compte={};
  await page.addScriptTag({path:arbre+'/moteur/commun/moteur-quiz.js'});
  for (const {nom,mat,qs,essais,commun} of groupes) {
    const texte=['T|Essai||'+mat+'|🐱','## Test',...qs.map(([q,a])=>'S|'+q+'|'+a+'|'),
      '## Témoins','V|Le ciel est bleu.|V|x','V|Le feu brûle.|V|x','V|La neige est froide.|V|x'].join('\n');
    const cfg=serveur.quiz(texte), corriger=serveur.correcteur(cfg);
    if (!historique && ['espagnol','allemand'].includes(mat)) assert.equal(cfg.langueEtrangere,mat);
    // Moteur intégral dans Chromium, configuration du serveur sans reconstruction.
    const codes=await page.evaluate(({cfg,essais})=>{
      MoteurQuiz.lancer(cfg);
      return essais.map(([i,v])=>MoteurQuiz._saisie(cfg.questions[i],v));
    },{cfg,essais});
    for (const [j,[i,val,s]] of essais.entries()) {
      const {type,q,ans}=cfg.questions[i], [question,a]=qs[i];
      assert.equal(q,question);
      assert.equal(type,'input');
      const explicites=Object.freeze(a.split(';'));
      assert.ok(explicites.every(x=>ans.includes(x)));
      const code=codes[j];
      assert.equal(code,corriger(cfg.questions[i],val),q);
      assert.ok((historique?[0,1,2,3]:[0,1,2,3,4]).includes(code));
      const e=Object.freeze({type,q,ans:Object.freeze([...ans]),explicites,val,code});
      const ok=[1,3,4].includes(code), id=compte[nom]=(compte[nom]||0)+1;
      const signaux=versions.map(f=>f(e));
      const [avant,apres]=signaux;
      assert.equal(apres,observer(e));
      if (!ok) assert.equal(apres,'hors');
      if (!explicites.includes(val) && explicites.some(x=>x.toLowerCase()===val.toLowerCase()))
        assert.notEqual(apres,'conforme');
      if (alerte(apres)) assert.equal(s,'-',q+' / '+val);
      if (nom==='Oracle' && historique)
        assert.deepEqual(decisions[id].split('\t').slice(3),[s,String(code),avant]);
      if (nom==='Claude') {
        if (id===25) assert.equal(apres,'abstention');
        if (id===27) assert.equal(apres,'article');
        if ([12,43,48,49].includes(id)) {
          assert.ok(ok);
          assert.equal(apres,'abstention');
        }
      }
      if (nom==='003b') {
        // Test complémentaire en admission forcée, hors mesures moteur.
        const signal=observer(Object.freeze({...e,code:1}));
        if (id>=43 && id<=50) assert.equal(signal,'abstention');
        else if (s==='-') assert.equal(signal,id<=30 || id>55?'casse':'article');
        else assert.equal(signal,'abstention');
      }
      lignes.push({nom,id,mat:mat+(commun?'*':''),s,ok,e,signaux});
    }
  }
  assert.deepEqual(compte,{Claude:57,Oracle:300,Nouveau:195,'003b':57});
  return lignes;
}
const navigateur=await chromium.launch({executablePath:process.env.CHROME});
const jeux=[];
try {
  for (const arbre of [h,base]) {
    const page=await navigateur.newPage({offline:true});
    await page.setContent('<div id="app"></div>');
    jeux.push(await jouer(arbre,page));
    await page.close();
  }
} finally { await navigateur.close(); }

function arbitrer(x) {
  const choix=arbitrages.get(x.id);
  if (!choix) return x;
  assert.deepEqual([x.e.explicites[0],x.e.val,x.s],[choix.a,choix.v,choix.s]);
  return {...x,s:choix.decision};
}
const seuils=[];
const rapport=['# Mesures sur les saisies synthétiques','',
  'Nouveau désigne les 195 cas bruts. Arbitré reprend ces mêmes essais avec les cinq décisions séparées de Yan. Les lignes compatibles excluent seulement les deux accents contestés (oracle 22 et 58). Voir RAPPORT.md. Durée médiane en µs par appel.','',
  'Base | Corpus | v | N | + | − | ? | FP moteur/− | FN moteur/+ | Admis | VP/FP moteur | Fausses/+ admis | Alertes ? | Omissions | Abst. | Couverture/admis | µs',
  Array(17).fill('---').join('|')];
const ratio=(a,b)=>b?a+'/'+b:'N/A';
function duree(l,f) {
  const temps=[];
  for (let k=0;k<110;k++) {
    const debut=performance.now();
    for (const {e} of l) f(e);
    if(k>=10) temps.push((performance.now()-debut)*1000/l.length);
  }
  temps.sort((a,b)=>a-b);
  return ((temps[49]+temps[50])/2).toFixed(3);
}
function bilan(ref,nom,l,i) {
  const n=f=>l.filter(f).length, sig=x=>x.signaux[i], al=x=>alerte(sig(x));
  const plus=n(x=>x.s==='+'), moins=n(x=>x.s==='-'), admis=n(x=>x.ok);
  const fp=n(x=>x.ok && x.s==='-'), fn=n(x=>!x.ok && x.s==='+');
  const obsVP=n(x=>al(x)&&x.s==='-'), obsFP=n(x=>al(x)&&x.s==='+');
  const abst=n(x=>sig(x)==='abstention');
  if (nom==='Claude' && i===1) {
    if(ref==='historique') assert.equal(fp,10);
    const minimum=ref==='historique'?9:Math.ceil(0.9*fp);
    seuils.push(ref+' — '+(fp ? obsVP+'/'+fp+' (minimum '+minimum+') '+(obsVP>=minimum?'atteint':'non atteint') : 'N/A'));
    // Terminer les sorties même si le seuil contractuel échoue.
    if (obsVP<minimum) process.exitCode=1;
  }
  rapport.push([ref,nom,'0.'+(2+i),l.length,plus,moins,l.length-plus-moins,ratio(fp,moins),ratio(fn,plus),
    admis,ratio(obsVP,fp),ratio(obsFP,plus-fn),n(x=>al(x)&&x.s==='?'),fp-obsVP,abst,
    ratio(admis-abst,admis),duree(l,versions[i])].join(' | '));
  return {n:l.length,fp,fn,admis,alertes:n(al),obsVP,obsFP,abst};
}
function sortie(l,i,stats) {
  const tab=[];
  for (const {mat,s,ok,e,signaux} of l) {
    const d=e.ans.filter(x=>!e.explicites.includes(x));
    if (d.length) tab.push('   (déduites: '+d.join(' • ')+')');
    tab.push([mat,e.q.slice(0,45),e.explicites[0],e.val,s,e.code,signaux[i],
      s==='-'&&ok?'FP':s==='+'&&!ok?'FN':''].join(' | '));
  }
  return [...tab,inspect(stats)].join('\n');
}
for (const [j,lignes] of jeux.entries()) {
  const ref=j?'actuelle':'historique';
  for (const nom of ['Claude','Oracle','Nouveau','Arbitré','003b','Compatible']) {
    const l=nom==='Arbitré'?lignes.filter(x=>x.nom==='Nouveau').map(arbitrer):lignes.filter(x=>nom==='Compatible'?x.nom==='Oracle'&&![22,58].includes(x.id):x.nom===nom);
    for (const i of [0,1]) {
      const stats=bilan(ref,nom,l,i);
      if (nom!=='Claude') continue;
      const brut=sortie(l,i,stats);
      if (!i && !j) assert.equal(brut+'\n',lire(temoin));
      if (!i) continue;
      const f='inedit-'+ref+'.txt';
      sauver(f,brut.replace(/ +$/gm,''));
      const diff=spawnSync('diff',['-Z','-U0','--label','inedit-resultats.txt','--label',f,temoin,ici+'/'+f],{encoding:'utf8'});
      assert.equal(diff.status,1);
      sauver(f+'.diff',diff.stdout.trimEnd());
    }
  }
}
rapport.push('','## Seuils Claude v0.3','',...seuils.map(x=>'- '+x),'','## Changements de code entre les deux bases','',
  'Corpus | ID | Référence | Saisie | Signe | Avant | Après','---|---|---|---|---|---|---');
const details=['corpus\tid\tsigne\tcode H\tv02 H\tv03 H\tcode A\tv02 A\tv03 A\tsigne arbitré'];
for(const [k,x] of jeux[0].entries()) {
  const y=jeux[1][k];
  assert.deepEqual([x.nom,x.id,x.s,x.e.val],[y.nom,y.id,y.s,y.e.val]);
  details.push([x.nom,x.id,x.s,x.e.code,...x.signaux,y.e.code,...y.signaux,x.nom==='Nouveau'?arbitrer(x).s:x.s].join('\t'));
  if (x.e.code!==y.e.code) rapport.push([x.nom,x.id,x.e.explicites[0],x.e.val,x.s,x.e.code,y.e.code].join(' | '));
}
sauver('decisions.tsv',details.join('\n'));
sauver('mesures.md',rapport.join('\n'));
console.log(rapport.slice(6,26).join('\n'),seuils);
