import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {controler,ecarts} from './verifier-sauvegarde.mjs';
const schema=readFileSync(new URL('./reception-schema.sql',import.meta.url),'utf8');
const ligne=(id,texte)=>"INSERT INTO reception(id,type,date,statut,donnees) VALUES('"+id+"','aide',1,'nouveau','{\"m\":\""+texte+"\"}');";
test('Sauvegarde : même contenu reconnu quel que soit l’ordre, moindre écart signalé',()=>{
  const a=controler(schema+ligne('a','x')+ligne('b','y')),b=controler(schema+ligne('b','y')+ligne('a','x'));
  assert.deepEqual(ecarts(a,b),[]);assert.equal(a.tables.reception.lignes,2);
  assert.deepEqual(ecarts(a,controler(schema+ligne('a','x')+ligne('b','z'))),['reception : 2 / 2 lignes']);
  assert.deepEqual(ecarts(a,controler(schema+ligne('a','x'))),['reception : 2 / 1 lignes']);
  assert.deepEqual(ecarts(a,controler(schema+ligne('a','x')+ligne('b','y')+'DROP TRIGGER stats_agreger;')),['absent du second : trigger:stats_agreger']);
  assert.doesNotMatch(JSON.stringify(a),/"m"/);
});
test('Sauvegarde : export tronqué ou incomplet refusé',()=>{
  assert.throws(()=>controler(schema.slice(0,900)));
  assert.throws(()=>controler('CREATE TABLE reception(id TEXT);'),/Tables absentes/);
});
