import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../relais/coque-fin.js',import.meta.url),'utf8');
const bloc=src.split('/*T04B-DEBUT*/')[1]?.split('/*T04B-FIN*/')[0];assert.ok(bloc);
async function scenario(bloc,c) {
 const clock={now:()=>100};
 let row=c.row?{...c.row}:null;
 const env={DB:{prepare:sql=>({bind:(...args)=>({
 first:async()=>row&&{rev:row.rev,verrou:row.verrou},
 run:async()=>{if(sql.startsWith('UPDATE familles SET props_c')){const [props,nb,now,id,rev,bail,lim]=args;if(row&&id==='f'&&row.rev===rev&&row.verrou===bail&&row.verrou>lim){row={rev:rev+1,verrou:0,props};return {meta:{changes:1}}}}
 else if(sql.startsWith('UPDATE familles SET verrou = 0')){const [id,rev,bail]=args;if(row&&id==='f'&&row.rev===rev&&row.verrou===bail){row.verrou=0;return {meta:{changes:1}}}}
 else throw Error('SQL inattendu');
 return {meta:{changes:0}};}
 })})}};
 const f=new Function('Date',bloc+'\nreturn {verifierVerrou_,validerVerrou_,libererVerrou_,attendreEcritures_};')(clock);
 let ok=true; try {if(c.action==='verifier')await f.verifierVerrou_(env,{id:'f',rev:1},c.bail);else if(c.action==='valider')await f.validerVerrou_(env,{id:'f',rev:1},c.bail,'p',1);else await f.libererVerrou_(env,{id:'f',rev:1},c.bail);}catch(e){if(e.statut!==503)throw e;ok=false}
 return {ok,row};
}
const cas=[
  {
    "action": "verifier",
    "row": {
      "rev": 1,
      "verrou": 150
    },
    "bail": 150,
    "attendu": {
      "ok": true,
      "row": {
        "rev": 1,
        "verrou": 150
      }
    }
  },
  {
    "action": "verifier",
    "row": {
      "rev": 1,
      "verrou": 200
    },
    "bail": 150,
    "attendu": {
      "ok": false,
      "row": {
        "rev": 1,
        "verrou": 200
      }
    }
  },
  {
    "action": "verifier",
    "row": {
      "rev": 2,
      "verrou": 150
    },
    "bail": 150,
    "attendu": {
      "ok": false,
      "row": {
        "rev": 2,
        "verrou": 150
      }
    }
  },
  {
    "action": "verifier",
    "row": {
      "rev": 1,
      "verrou": 100
    },
    "bail": 100,
    "attendu": {
      "ok": false,
      "row": {
        "rev": 1,
        "verrou": 100
      }
    }
  },
  {
    "action": "verifier",
    "row": null,
    "bail": 150,
    "attendu": {
      "ok": false,
      "row": null
    }
  },
  {
    "action": "valider",
    "row": {
      "rev": 1,
      "verrou": 150
    },
    "bail": 150,
    "attendu": {
      "ok": true,
      "row": {
        "rev": 2,
        "verrou": 0,
        "props": "p"
      }
    }
  },
  {
    "action": "valider",
    "row": {
      "rev": 1,
      "verrou": 200
    },
    "bail": 150,
    "attendu": {
      "ok": false,
      "row": {
        "rev": 1,
        "verrou": 200
      }
    }
  },
  {
    "action": "valider",
    "row": {
      "rev": 2,
      "verrou": 150
    },
    "bail": 150,
    "attendu": {
      "ok": false,
      "row": {
        "rev": 2,
        "verrou": 150
      }
    }
  },
  {
    "action": "valider",
    "row": {
      "rev": 1,
      "verrou": 100
    },
    "bail": 100,
    "attendu": {
      "ok": false,
      "row": {
        "rev": 1,
        "verrou": 100
      }
    }
  },
  {
    "action": "valider",
    "row": null,
    "bail": 150,
    "attendu": {
      "ok": false,
      "row": null
    }
  },
  {
    "action": "liberer",
    "row": {
      "rev": 1,
      "verrou": 150
    },
    "bail": 150,
    "attendu": {
      "ok": true,
      "row": {
        "rev": 1,
        "verrou": 0
      }
    }
  },
  {
    "action": "liberer",
    "row": {
      "rev": 1,
      "verrou": 200
    },
    "bail": 150,
    "attendu": {
      "ok": true,
      "row": {
        "rev": 1,
        "verrou": 200
      }
    }
  },
  {
    "action": "liberer",
    "row": {
      "rev": 2,
      "verrou": 150
    },
    "bail": 150,
    "attendu": {
      "ok": true,
      "row": {
        "rev": 2,
        "verrou": 150
      }
    }
  },
  {
    "action": "liberer",
    "row": {
      "rev": 1,
      "verrou": 100
    },
    "bail": 100,
    "attendu": {
      "ok": true,
      "row": {
        "rev": 1,
        "verrou": 0
      }
    }
  },
  {
    "action": "liberer",
    "row": null,
    "bail": 150,
    "attendu": {
      "ok": true,
      "row": null
    }
  }
];
for(const c of cas)test(JSON.stringify(c),async()=>assert.deepEqual(await scenario(bloc,c),c.attendu));
test('attend une écriture encore en cours malgré un rejet parallèle',async()=>{const f=new Function(bloc+'\nreturn attendreEcritures_;')();let resolve,termine=false,retour=false;const p=new Promise(r=>resolve=r).then(()=>{termine=true;});const fin=f([Promise.reject(new Error('incident')),p]).catch(e=>{retour=true;assert.equal(e.message,'incident');assert.ok(termine);});await new Promise(r=>setImmediate(r));assert.equal(retour,false);resolve();await fin;assert.ok(retour);});
