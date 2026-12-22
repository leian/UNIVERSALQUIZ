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

 
// Vérifier l'ordre des phases Drive et le refus d'une écriture après perte du bail.
async function phasesDrive({sale = [], jete = false, nouveau = false, echec = 0} = {}) {
  const fn = src.slice(src.indexOf('async function enregistrerMagasin_('), src.indexOf('/* ---------- faire tourner Code.gs ---------- */'));
  const ordre = [];
  let verifs = 0;
  const verifier = async () => { ordre.push('verifier'); if (++verifs === echec) throw Error('bail perdu'); };
  const faire = new Function('acces_', 'verifierVerrou_', 'attendreEcritures_', 'drive_', 'jsonOk_', 'ecrireFichier_', 'creerFichier_', 'nomFichierTableur_', fn + '\nreturn enregistrerMagasin_;')(
    async () => 'jeton-fictif', verifier, ps => Promise.all(ps), async () => { ordre.push('corbeille'); }, async () => {},
    async (_, id) => { ordre.push(id === 'index-drive' ? 'index' : 'tableur'); },
    async () => { ordre.push('creation'); return 'nouveau-drive'; }, () => 'test'
  );
  const magasin = { dossiers:{}, tableurs:{ t:{ name:'test', feuilles:[], trashed:jete } }, permissions:{} };
  const fichiers = nouveau ? {} : {t:'tableur-drive'};
  let erreur;
  try { await faire({}, {id:'fam-test', index_id:'index-drive', dossier:'dossier'}, {magasin,sale:new Set(sale)}, fichiers, 123); }
  catch(e) { erreur = e.message; }
  return {ordre, erreur};
}
test('aucune vérification supplémentaire pour une phase Drive vide',async()=>{
  assert.deepEqual(await phasesDrive(), {ordre:[], erreur:undefined});
  assert.deepEqual(await phasesDrive({sale:['t']}), {ordre:['verifier','tableur'], erreur:undefined});
  assert.deepEqual(await phasesDrive({sale:['index']}), {ordre:['verifier','index'], erreur:undefined});
});
test('chaque phase réelle Drive conserve le contrôle du bail',async()=>{
  assert.deepEqual(await phasesDrive({sale:['t'],nouveau:true}), {ordre:['verifier','creation','verifier','index'], erreur:undefined});
  assert.deepEqual(await phasesDrive({sale:['t'],jete:true}), {ordre:['verifier','corbeille','verifier','index'], erreur:undefined});
  assert.deepEqual(await phasesDrive({sale:['t'],echec:1}), {ordre:['verifier'], erreur:'bail perdu'});
  assert.deepEqual(await phasesDrive({sale:['t'],nouveau:true,echec:2}), {ordre:['verifier','creation','verifier'], erreur:'bail perdu'});
});
