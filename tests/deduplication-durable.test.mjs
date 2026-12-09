import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/Code.gs',import.meta.url),'utf8');
const bloc=src.split('/*T04-DEBUT*/')[1]?.split('/*T04-FIN*/')[0];
assert.ok(bloc);
const fn=new Function(bloc+'\nreturn retrouverPartie_;')();
function scenario(fn,c) {
  const lignes=Array.from({length:c.n},(_,i)=>['r:2026-01-01:partie'+i]);
  if(c.pos!==null) lignes[c.pos]=[c.idStocke];
  const lectures=[];
  const sh={getLastRow:()=>lignes.length+1,getRange:(debut,col,n,ncol)=>{if(col!==1||ncol!==1||debut<2||n>500||debut+n-2>lignes.length)throw Error('lecture invalide');lectures.push(n);return{getValues:()=>lignes.slice(debut-2,debut-2+n)}}};
  return {id:fn(sh,c.id),lectures:lectures.length};
}
const cas=[
  {
    "n": 0,
    "pos": null,
    "id": "abc",
    "attendu": null,
    "lectures": 0
  },
  {
    "n": 1,
    "pos": 0,
    "id": "abc",
    "idStocke": "r:date:abc",
    "attendu": "r:date:abc",
    "lectures": 1
  },
  {
    "n": 301,
    "pos": 0,
    "id": "abc",
    "idStocke": "r:date:abc",
    "attendu": "r:date:abc",
    "lectures": 1
  },
  {
    "n": 1001,
    "pos": 0,
    "id": "abc",
    "idStocke": "r:date:abc",
    "attendu": "r:date:abc",
    "lectures": 3
  },
  {
    "n": 1000,
    "pos": 500,
    "id": "abc",
    "idStocke": "r:date:abc",
    "attendu": "r:date:abc",
    "lectures": 1
  },
  {
    "n": 1000,
    "pos": 499,
    "id": "abc",
    "idStocke": "r:date:abc",
    "attendu": "r:date:abc",
    "lectures": 2
  },
  {
    "n": 1001,
    "pos": null,
    "id": "abc",
    "attendu": null,
    "lectures": 3
  },
  {
    "n": 1,
    "pos": 0,
    "id": "abc",
    "idStocke": "r:date:xabc",
    "attendu": null,
    "lectures": 1
  },
  {
    "n": 1,
    "pos": 0,
    "id": "abc",
    "idStocke": "other:abc",
    "attendu": null,
    "lectures": 1
  },
  {
    "n": 1000,
    "pos": null,
    "id": "",
    "attendu": null,
    "lectures": 0
  },
  {
    "n": 10000,
    "pos": 0,
    "id": "abc",
    "idStocke": "r:date:abc",
    "attendu": "r:date:abc",
    "lectures": 20
  }
];
for(const c of cas)test(JSON.stringify(c),()=>assert.deepEqual(scenario(fn,c),{id:c.attendu,lectures:c.lectures}));
