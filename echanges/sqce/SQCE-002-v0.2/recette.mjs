// SoccaQuiz (leian) — CC BY-NC 4.0
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {observer} from './observer.mjs';
import {lire,importer,lignes,cycle} from './import.mjs';

const fichier = nom => new URL(nom,import.meta.url);
const src = lire('moteur/commun/moteur-quiz.js');
function bloc(a,b) {
  const i = src.indexOf(a), j = src.indexOf(b,i);
  assert.ok(i >= 0 && j > i,a);
  return src.slice(i,j);
}
const moteur = Function('C',bloc('const SIGNES =','const FAMILLES_SYMB =')+
  bloc('const UNIT_FR =','function attendu(q)')+';return bonneSaisie');

const {a,b} = cycle();
const exemple = {...a,val:'maison',code:1};
assert.equal(observer(exemple),'article');
assert.equal(observer({...exemple,...b}),'conforme');
for (const modif of [{explicites:undefined},{explicites:[]},{code:8},{val:''},
  {type:'nombre'},{q:'Article facultatif'},{ans:null},{explicites:['inconnue']}])
  assert.equal(observer({...exemple,...modif}),'abstention');
for (const [q,ref,val,code,signal] of [
  ['Écris au féminin.','amie','ami',3,'genre'],
  ['Écris au pluriel.','cellules','cellule',3,'nombre'],
  ['Quelle est l’orthographe ?','école','ecole',1,'orthographe'],
  ['Quel processus ?','photosynthèse','photosyntèse',3,'abstention'],
  ['Quel animal ?','poisson','poison',0,'hors'],
  ['Quel terme ?','poison','poisson',3,'lexique'],
  ['Quel terme ?','chose','inconnu',3,'abstention']
]) assert.equal(observer({type:'input',q,val,code,ans:[ref],explicites:[ref]}),signal);

// Contrôles d'intégration supplémentaires, hors dénominateurs du corpus.
for (const [q,att,val,code,signal,opts] of [
  ['Écris au pluriel le nom de cette unité du vivant.','cellules','cellule',3,'nombre'],
  ['Écris au féminin.','avocate','avocat',3,'genre'],
  ['Quel animal ?','poisson','poison',3,'lexique'],
  ['Quel animal ?','poisson','poison',0,'hors',['poison']],
  ['Quel terme ?','poisson;poison','poison',1,'conforme'],
  ['Quel processus ?','photosynthèse','photosyntèse',3,'abstention'],
  ['Donne au singulier le nom du processus.','solution','solutions',3,'nombre']
]) {
  const item = importer(lignes('sciences',q,att));
  item.opts = opts;
  assert.equal(moteur({matiere:'sciences',questions:[item]})(item,val),code);
  assert.equal(observer({...item,val,code}),signal);
}

// « un » cardinal est indûment interprété comme un article par les deux couches.
const ordre = importer(lignes('maths','Dans quel ordre croissant ?', 'un puis deux puis trois'));
const tronque = 'puis deux puis trois';
assert.deepEqual(ordre.deduites,[tronque]);
for (const ans of [ordre.explicites,ordre.ans]) {
  const item = {...ordre,ans};
  const code = moteur({matiere:'maths',questions:[item]})(item,tronque);
  assert.equal(code,1);
  assert.equal(observer({...item,code,val:tronque}),'abstention');
}

const provenance = [], essais = [], effectifs = {}, uniques = new Set();
let mat;
for (const ligne of readFileSync(fichier('corpus.txt'),'utf8').split(/\r?\n/)) {
  if (!ligne || ligne.startsWith('#')) continue;
  if (ligne.startsWith('[')) {
    mat = ligne.slice(1,-1);
    continue;
  }
  const [q,att,...cas] = ligne.split('|');
  const item = importer(lignes(mat,q,att));
  assert.deepEqual(item.explicites,att.split(';'));
  if (item.deduites.length || item.explicites.length>1)
    provenance.push([essais.length+1,item.explicites.join(' • '),item.deduites.join(' • ') || '—'].join(' | '));
  const corriger = moteur({matiere:mat,questions:[item]});
  assert.equal(cas.length,4);
  for (const annotation of ['+exact:'+item.ans[0],...cas]) {
    const [,oracle,motif,val] = /^([+?-])([a-zéôè]+):(.+)$/u.exec(annotation) ?? [];
    assert.ok(val,annotation);
    const cle = JSON.stringify([mat,q,val]);
    assert.ok(!uniques.has(cle));
    uniques.add(cle);
    effectifs[mat] = (effectifs[mat]??0)+1;
    const code = corriger(item,val);
    assert.ok([0,1,2,3].includes(code));
    const entree = Object.freeze({type:item.type,q:item.q,ans:Object.freeze([...item.ans]),
      explicites:Object.freeze([...item.explicites]),val,code});
    const signal = observer(entree);
    assert.equal(signal,observer(entree));
    assert.equal(code,corriger(item,val));
    essais.push({id:essais.length+1,mat,motif,oracle,code,signal,entree});
  }
}
assert.deepEqual(effectifs,{francais:60,anglais:60,sciences:60,maths:30,histoire:40,autre:50});
function resume(nom,liste) {
  const n = filtre => liste.filter(filtre).length;
  const oui = e => [1,3].includes(e.code);
  const alerte = e => !['conforme','hors','abstention'].includes(e.signal);
  const decide = e => oui(e) && e.signal !== 'abstention';
  const plus = e => e.oracle === '+', moins = e => e.oracle === '-';
  const fp = n(e=>moins(e)&&oui(e)), fn = n(e=>plus(e)&&!oui(e));
  const vpObs = n(e=>moins(e)&&alerte(e));
  return [nom,liste.length,n(plus),n(moins),n(e=>e.oracle==='?'),fp,fn,n(oui),
    n(decide),n(e=>e.signal==='abstention'),vpObs,n(e=>plus(e)&&alerte(e)),
    fp-vpObs,n(e=>e.oracle==='?'&&alerte(e))].join(' | ');
}
const tableau = ['Groupe | N | + | − | ? | FP | FN | Admis | Traités | Abst. | VP obs. | FP obs. | FN obs. | Alertes ?',
  Array(14).fill('---').join('|'),resume('Total',essais)];
for (const axe of ['mat','motif']) for (const groupe of new Set(essais.map(e=>e[axe])))
  tableau.push(resume(groupe,essais.filter(e=>e[axe]===groupe)));
const resultats = {
  'variantes.md':'# Variantes à la première lecture du corpus synthétique\n\nQuestions enrichies ou à plusieurs références. Chaque ligne commence par le numéro de l’essai exact.\n\nID | Fournies | Ajoutées après dédoublonnage\n---|---|---\n'+provenance.join('\n')+'\n',
  'mesures.md':'# Mesures par matière puis par motif\n\nVoir RAPPORT.md pour les dénominateurs.\n\n'+tableau.join('\n')+'\n',
  'decisions.tsv':['id\tmatière\tmotif\toracle\tcode\tobservation',
    ...essais.map(({id,mat,motif,oracle,code,signal})=>[id,mat,motif,oracle,code,signal].join('\t'))].join('\n')+'\n'
};
for (const [nom,contenu] of Object.entries(resultats)) {
  if (process.argv.includes('--produire')) writeFileSync(fichier(nom),contenu);
  else assert.equal(readFileSync(fichier(nom),'utf8'),contenu,nom);
}
console.log(tableau[2]);
const tours = [];
let controle = 0;
for (let i=0;i<110;i++) {
  const debut = performance.now();
  for (const {entree} of essais) controle += observer(entree).length;
  if (i>=10) tours.push(performance.now()-debut);
}
tours.sort((a,b)=>a-b);
console.log({medianeMs:(tours[49]+tours[50])/2,p95Ms:tours[94],controle});
