import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../moteur/commun/suivi.js',import.meta.url),'utf8');
const bloc=src.split('/*T06-DEBUT*/')[1]?.split('/*T06-FIN*/')[0];assert.ok(bloc);
const fn=new Function(bloc+'\nreturn statutEnvoi_;')();
const cas=[[200,{"ok":true},"confirme"],[201,{"ok":true,"deja":true},"confirme"],[200,{"ok":true,"ignore":"remise à zéro"},"ignore"],[200,{"supprime":true},"refuse"],[200,{"erreur":"incident"},"attente"],[200,{"ok":true,"erreur":"incident"},"attente"],[200,null,"attente"],[200,"invalid","attente"],[400,{},"refuse"],[413,{},"refuse"],[422,{},"refuse"],[401,{},"attente"],[429,{},"attente"],[500,{},"attente"],[503,{},"attente"],[404,{},"attente"]];
for(const [i,[status,d,expected]] of cas.entries())test('T06 réponse '+(i+1),async()=>assert.equal(await fn({status,ok:status>=200&&status<300,json:async()=>{if(d==='invalid')throw Error('JSON');return d}}),expected));
