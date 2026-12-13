import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src = readFileSync(new URL('../moteur/commun/moteur-quiz.js',import.meta.url),'utf8');
const bloc = src.split('/*NOMBRE-STRICT-DEBUT*/')[1].split('/*NOMBRE-STRICT-FIN*/')[0];
const [juger, historique] = Function(bloc+';return [sqceNombre,bonneNombreN]')();
for (const [v,motif,extra] of [
  ['12 cm2','correct'],['12,0','correct'],['12 cm','unite'],['11','valeur'],
  ['12abc','format'],['','vide'],['12','reference',{tol:-1}],
  ['12','reference',{a:'12 m'}],['12.1','correct',{tol:0.1}]
]) {
  const q = {a:12,unit:'cm²',...extra}, ok = motif === 'correct';
  assert.deepEqual(juger(q,v),{ok,motif});
  assert.equal(historique(q,v),ok);
}
