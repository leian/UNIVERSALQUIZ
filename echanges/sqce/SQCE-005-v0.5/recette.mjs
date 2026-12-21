// SoccaQuiz (leian) — CC BY-NC 4.0
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import {observer as precedent} from '../SQCE-003-v0.3/observer.mjs';
import {charger} from '../tolerances-moteur/charger.mjs';
import {observer as ancien} from '../SQCE-002-v0.2/observer.mjs';
import {observer as version4} from '../SQCE-004-v0.4/observer.mjs';
import {observer} from './observer.mjs';

const ici = import.meta.dirname, base = resolve(ici,'../../..');
const {chromium} = createRequire(base+'/tests/playwright/package.json')('playwright');
const lire = f => readFileSync(f,'utf8');
const sauver = (f,s) => writeFileSync(ici+'/'+f,s+'\n');
const v4=resolve(ici,'../SQCE-004-v0.4');
const v3=resolve(ici,'../SQCE-003-v0.3');
const h=resolve(process.argv[2]), actuelle=resolve(process.argv[3]);
assert.equal(execFileSync('git',['-C',actuelle,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),
  '2cc5cdb364ff403445b7deb37f02b05ce99cb332');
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
for (const ligne of lire(v3+'/arbitrage-003.tsv').trim().split('\n').slice(1)) {
  const [id,a,v,s,decision]=ligne.split('\t');
  assert.equal(decision,'?');
  arbitrages.set(Number(id),{a,v,s,decision});
}
assert.deepEqual([...arbitrages.keys()],[93,96,99,102,105]);
for (const nom of ['003','003b','003c','003d']) {
  const communs = new Map();
  for (const l of lire((nom==='003d'?ici:nom==='003c'?v4:v3)+'/corpus-inedit-'+nom+'.txt').trim().split('\n').slice(2)) {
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
const versions = [ancien,precedent,version4,observer];
const [,ligne]=lire(v4+'/arbitrage-004.tsv').trim().split('\n');
const [corpus,idCas,vue,aCas,vCas,brut,decision]=ligne.split('\t');
assert.deepEqual([corpus,idCas,vue,brut,decision],['Claude','25','actuelle','-','?']);
function arbitrer(x,ref) {
  let choix;
  if (x.nom==='003') choix=arbitrages.get(x.id);
  if (x.nom===corpus && x.id===Number(idCas) && ref===vue)
    choix={a:aCas,v:vCas,s:brut,decision};
  if (!choix) return x;
  assert.deepEqual([x.e.explicites[0],x.e.val,x.s],[choix.a,choix.v,choix.s]);
  return {...x,s:choix.decision};
}

// Contrôles de contrat hors corpus, sans les intégrer aux taux.
for (const [q,a,val,code,attendu] of [
  ['Quel est le symbole du litre ?', 'l','L',1,'abstention'],
  ['Quel est le symbole du millilitre ?', 'mL','ml',1,'abstention'],
  ['Quel est le symbole du millilitre ?', 'mL','ML',1,'casse'],
  ['Quel est le symbole chimique ?', 'Xx','xx',1,'abstention'],
  ['Quel est le symbole de la France ?', 'Coq','coq',1,'abstention'],
  ['Quel sigle ?', 'Paris','paris',1,'abstention'],
  ['Que signifie « gracias » en espagnol ?', 'merci','merçi',3,'abstention'],
  ['Comment dit-on « fenêtre » en allemand ?', 'Fenster','Fenstar',3,'langue'],
  ['Quel roi ?', 'V','X',1,'romain'],
  ['Quel pape ?', 'I','V',1,'romain'],
  ['Quel siècle ?', 'X','V',1,'romain'],
  ['Quel chiffre romain ?', 'I','X',1,'romain'],
  ['Respecte la casse.', 'Nom','nom',1,'abstention'],
  ['Quel symbole chimique ?', 'Fe','fe',1,'abstention'],
  ['Quel est le symbole de la tension ?', 'V','v',1,'abstention'],
  ['Quel est le symbole du volt ?', 'V','v',1,'casse'],
  ['Quel est le symbole du volt ?', 'N','n',1,'abstention'],
  ['Quel est le symbole du point cardinal nord ?', 'N','n',1,'abstention'],
  ['Quel est le symbole de la masse ?', 'm','M',1,'abstention'],
  ['Quel sigle ?', 'ONU','Onu',1,'abstention'],
  ['Donne le sigle en majuscules de cet organisme.', 'ONU','Onu',1,'casse'],
  ['Donne le sigle en majuscules de cet organisme.', 'ONU','oNu',1,'abstention'],
  ['Quel sigle ?', 'SMIC','smic',1,'abstention'],
  ['Quel est le symbole de la tension exprimée en volts ?', 'U','u',1,'abstention'],
  ['Quel est le symbole du carbone ?', 'C','c',1,'casse'],
  ['Quel sigle ?', 'ONU','oNu',1,'abstention'],
  ['Quel sigle ?', 'ONU','onu',1,'casse'],
  ['Quel sigle ?', 'SIDA','sida',1,'abstention'],
  ['Quel symbole chimique (casse libre) ?', 'Fe','fe',1,'abstention'],
  ['Quelle ville ?', 'Rome','rome',1,'abstention'],
  ['Traduis « poisson » en français depuis le mot en allemand.', 'poisson','poison',3,'abstention'],
  ['Traduis le mot « merci » en espagnol.', 'gracias','grasias',3,'langue'],
  ['Quel est le symbole de la mole ?', 'mol','moL',1,'casse'],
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
      const [avant,,v04,apres]=signaux;
      if (['003','003b','003c'].includes(nom) && s==='-' && alerte(v04))
        assert.ok(alerte(apres),q+' / '+val);
      if (nom==='003c' && id<=11 && s==='-') assert.equal(apres,'casse');
      if (nom==='003d' && id<=17)
        assert.equal(apres,[11,12,13,14,16].includes(id)?'casse':'abstention',q);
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
  assert.deepEqual(compte,{Claude:57,Oracle:300,'003':195,'003b':57,'003c':82,'003d':68});
  return lignes;
}
const navigateur=await chromium.launch({executablePath:process.env.CHROME});
const jeux=[];
try {
  for (const arbre of [h,actuelle]) {
    const page=await navigateur.newPage({offline:true});
    await page.setContent('<div id="app"></div>');
    jeux.push(await jouer(arbre,page));
    await page.close();
  }
} finally { await navigateur.close(); }

const rapport=['# SQCE-004 · résultats comparés','',
  'Les lignes arbitrées ne sont répétées que lorsque les signes changent. Les 22 sondes sont les 22 premiers cas de 003d et ne sont pas ajoutées au total.','',
  'Base | Corpus | v | N | + | − | ? | FP moteur/− | FN moteur/+ | Admis | VP/FP moteur | Fausses/+ admis | Alertes ? | Omissions | Abst. | Couverture/admis | µs',
  Array(17).fill('---').join('|')];
const ratio=(a,b)=>b?a+'/'+b:'N/A';
const seuils=[];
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
  if (i===3 && nom===(ref==='historique'?'Claude':'Claude arbitré')) {
    assert.equal(fp,ref==='historique'?10:4);
    const minimum=ref==='historique'?9:Math.ceil(0.9*fp);
    seuils.push(ref+' — '+(fp ? obsVP+'/'+fp+' (minimum '+minimum+') '+(obsVP>=minimum?'atteint':'non atteint') : 'N/A'));
    // Terminer les sorties même si le seuil contractuel échoue.
    if (obsVP<minimum) process.exitCode=1;
  }
  rapport.push([ref,nom,'0.'+(2+i),l.length,plus,moins,l.length-plus-moins,ratio(fp,moins),ratio(fn,plus),
    admis,ratio(obsVP,fp),ratio(obsFP,plus-fn),n(x=>al(x)&&x.s==='?'),fp-obsVP,abst,
    ratio(admis-abst,admis),duree(l,versions[i])].join(' | '));
}

const gel=lire(v4+'/decisions.tsv').trim().split('\n').slice(1);
assert.equal(gel.length,691);
const details=['corpus\tid\tbrut\tarbitré H\tcode H\tv02 H\tv03 H\tv04 H\tv05 H\tarbitré A\tcode A\tv02 A\tv03 A\tv04 A\tv05 A'];
for (const [k,x] of jeux[0].entries()) {
  const y=jeux[1][k];
  assert.deepEqual([x.nom,x.id,x.s,x.e.val],[y.nom,y.id,y.s,y.e.val]);
  const colonnes=[x.nom,x.id,x.s,arbitrer(x,'historique').s,x.e.code,...x.signaux,
    arbitrer(y,'actuelle').s,y.e.code,...y.signaux];
  // Comparer chaque ancienne colonne, y compris les deux signes arbitrés.
  if (k<gel.length) assert.equal(colonnes.filter((_,i)=>i!==8 && i!==14).join('\t'),gel[k]);
  details.push(colonnes.join('\t'));
}
for (const [j,lignes] of jeux.entries()) {
  const ref=j?'actuelle':'historique';
  for (const nom of ['Claude','Oracle','003','003b','003c','003d','Sondes']) {
    const l=lignes.filter(x=>nom==='Sondes'?x.nom==='003d'&&x.id<=22:x.nom===nom);
    const arbitre=l.map(x=>arbitrer(x,ref));
    for (const i of versions.keys()) bilan(ref,nom,l,i);
    if (l.some((x,k)=>x.s!==arbitre[k].s))
      for (const i of versions.keys()) bilan(ref,nom+' arbitré',arbitre,i);
  }
}
rapport.push('','## Seuils v0.5 sur Claude','',...seuils.map(x=>'- '+x));
assert.equal(seuils.length,2);
sauver('decisions.tsv',details.join('\n'));
sauver('mesures.md',rapport.join('\n'));
console.log(seuils);
