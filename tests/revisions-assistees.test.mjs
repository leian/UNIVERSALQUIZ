import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/Code.gs',import.meta.url),'utf8');
const a=src.indexOf('const DELAIS_REVISION'), b=src.indexOf('/* ---------------- Maîtrise',a);
assert.ok(a>=0&&b>a);
const f=new Function('cache_','lireCache_','dict_','lireLignes_','complet_','questionRatee_','mettreEnCache_',src.slice(a,b)+'\nreturn revisions_;');
const cases=[
  {
    "n": "erreur seule",
    "r": [],
    "now": 1,
    "att": 1
  },
  {
    "n": "indice à échéance",
    "r": [
      [
        1,
        true,
        1
      ]
    ],
    "now": 1,
    "att": 1
  },
  {
    "n": "autonome à échéance",
    "r": [
      [
        1,
        true,
        0
      ]
    ],
    "now": 1,
    "att": 0
  },
  {
    "n": "autonome prématurée",
    "r": [
      [
        0.5,
        true,
        0
      ]
    ],
    "now": 1,
    "att": 1
  },
  {
    "n": "indice ne décale pas échéance",
    "r": [
      [
        1,
        true,
        1
      ]
    ],
    "now": 2,
    "att": 1
  },
  {
    "n": "quatre succès autonomes",
    "r": [
      [
        1,
        true,
        0
      ],
      [
        4,
        true,
        0
      ],
      [
        11,
        true,
        0
      ],
      [
        32,
        true,
        0
      ]
    ],
    "now": 60,
    "att": 0
  },
  {
    "n": "quatrième succès assisté",
    "r": [
      [
        1,
        true,
        0
      ],
      [
        4,
        true,
        0
      ],
      [
        11,
        true,
        0
      ],
      [
        32,
        true,
        1
      ]
    ],
    "now": 60,
    "att": 1
  },
  {
    "n": "erreur remet à zéro",
    "r": [
      [
        1,
        true,
        0
      ],
      [
        4,
        true,
        0
      ],
      [
        5,
        false,
        0
      ]
    ],
    "now": 6,
    "att": 1
  }
];
for(const c of cases) test(c.n,()=>{
 const base=Date.UTC(2026,0,1), date=d=>new Date(base+d*864e5);
 const rows=[[0,false,0],...c.r].map(([d,ok,i])=>({date:date(d).toISOString(),questions:[{k:'q',ok,i,o:'q'}]}));
 const rev=f(()=>({get:()=>null}),()=>null,()=>Object.create(null),()=>rows,x=>x,x=>({k:x}),()=>{});
 assert.equal(rev(date(c.now)).aRevoir.length,c.att);
});
