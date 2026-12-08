import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/Code.gs', import.meta.url), 'utf8');
const bloc = src.split('/*T02-DEBUT*/')[1]?.split('/*T02-FIN*/')[0];
assert.ok(bloc, 'garde T02 absente');
const cible = new Function('enfants_', bloc + '\nreturn cibleEnfant_;')(() => [{id:'a'}, {id:'b'}]);
const cas = [["a",null,null,"a"],["b",null,null,"b"],[null,null,null,""],["","b",null,"b"],["b","b","b","b"],["b","a",null,"error"],["b",null,"a","error"],["bad!",null,null,"error"],[123,null,null,"error"],[{},null,null,"error"],["z",null,null,"deleted"],[null,"z",null,"deleted"],[null,null,"z","deleted"],["A",null,null,"error"],[" a",null,null,"error"],["aaaaaaaaaaaaa",null,null,"error"],[false,null,null,"error"]];
for (const [a,b,c,attendu] of cas) test(JSON.stringify([a,b,c]), () => { const r = cible(a,b,c); assert.equal(r.supprime?'deleted':r.erreur?'error':r.id, attendu); });
