// CC BY-NC 4.0 — SoccaQuiz (leian)
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src = readFileSync(new URL('../../../moteur/commun/moteur-quiz.js',import.meta.url),'utf8');
function bloc(a,b) {
  const i=src.indexOf(a), j=src.indexOf(b,i);
  assert.ok(i>=0 && j>i,a);
  return src.slice(i,j);
}
const saisie=Function('C',bloc('const SIGNES =','const FAMILLES_SYMB =')+bloc('const UNIT_FR =','function attendu(q)')+';return bonneSaisie');
const cas=[
 ['maths','codage','un codage'],
 ['maths','codage','le codage'],
 ['maths','codage','symbole'],
 ['anglais','4th September','September 4th'],
 ['anglais','4th September;September 4th','September 4th'],
 ['anglais','Je vais bien','Ça va bien'],
 ['anglais','Je vais bien;Ça va bien','Ça va bien !'],
 ['anglais',"I'm fine, thank you.","I’m fine thank you"],
 ['histoire','squelette blessé par une flèche','squelette'],
 ['histoire','squelette blessé par une flèche;squelette','squelette'],
 ['sciences','cellule','cellules'],
 ['sciences','chat','chats'],
 ['francais','école','ecole'],
 ['francais','pomme','la pomme'],
 ['sciences','photosynthèse','photosyntèse'],
 ['sciences','mélange','mélangeur'],
 ['sciences','solution','solutions'],
 ['sciences','proton','photon'],
 ['sciences','électron','élection'],
 ['histoire','poisson','poison'],
 ['histoire','poisson','poison','Quel animal ?', ['poison']],
 ['maths','12','douze'],
 ['maths','12','douze','Écris en chiffres.'],
 ['sciences','eau et sel','sel et eau'],
 ['sciences','eau et sel','sel et eau','Dans quel ordre ?'],
 ['maths','-4','4'],
 ['anglais','a cat','the cat','Complète avec le bon article.'],
 ['francais','la maison','maison','Recopie le groupe nominal.']
];
const codes=cas.map(([matiere,att,val,q='Quelle réponse ?',opts])=>{
 const item={type:'input',ans:att.split(';'),q,opts};
 const code=saisie({matiere,questions:[item]})(item,val);
 console.log(matiere,att,'→',val,code);
 return code;
});
// Instantané du moteur actuel, et non résultats pédagogiques souhaités.
assert.deepEqual(codes,[1,1,0,0,1,0,1,1,0,1,3,0,2,1,3,0,3,0,3,3,0,1,0,1,0,0,1,1]);
import {observer} from './observer.mjs';
const alertes=[];
cas.forEach(([matiere,att,val,q],i)=>{
 const r=observer({attendus:att.split(';'),val,q,code:codes[i]});
 if(r) alertes.push([i+1,r]);
});
assert.deepEqual(alertes,[[19,'mot-distinct'],[20,'mot-distinct'],[27,'article-cible'],[28,'article-cible']]);
for(const [attendus,val,code,q] of [
 [['poison'],'poisson',3], [['élection'],'electron',3],
 [['poisson','poison'],'poison',1], [['poisson'],'poison',0],
 [['le chat'],'le chat',1,'Recopie le groupe nominal.'],
 [['la pomme','pomme'],'pomme',1,'Recopie le groupe nominal.']
]) assert.equal(observer({attendus,val,code,q}),code===3?'mot-distinct':null);
console.log('28 décisions reproduites, 4 signaux ciblés, 6 contrôles complémentaires réussis.');
