import assert from 'node:assert/strict';
import {diagnostic} from '../src/sqpe-001.mjs';
const avis = (...motifs) => diagnostic('aire', motifs.map(motif => ({
  notion:motif === 'autre' ? 'duree' : 'aire', ok:motif === 'correct', motif
})));
for (const m of ['unite','format','valeur']) {
  assert.equal(avis(m).action,'observer');
  assert.equal(avis(m,'correct',m).action,'observer');
  assert.equal(avis(m,'autre','vide','reference',m).motif,m);
}
assert.deepEqual(avis('unite','unite'),{action:'distinguer_unites',motif:'unite'});
assert.equal(avis('format','format').action,'illustrer_saisie');
assert.equal(avis('valeur','valeur').action,'revoir_calcul');
assert.equal(avis('valeur','unite').action,'observer');
assert.equal(avis('format','format','correct').action,'observer');
assert.equal(avis('inconnu','inconnu').action,'observer');
assert.equal(diagnostic('',[]).action,'observer');
