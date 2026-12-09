import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src = readFileSync(new URL('../relais/coque-fin.js',import.meta.url),'utf8');
const bloc = src.split('/*T03-DEBUT*/')[1]?.split('/*T03-FIN*/')[0];
assert.ok(bloc,'bloc T03 absent');
async function scenario(bloc, c) {
  const ordre = [];
  const fam = { id: 'fam-test', rev: 2, verrouSuppression: 12345, dossier: 'dossier-test', jeton_c: 'chiffre' };
  const rep = statut => { if (statut === 'network') throw new Error('détail confidentiel fictif'); return {ok: statut >= 200 && statut < 300}; };
  const acces = async () => { ordre.push('acces'); if (c.acces === false) throw new Error('secret'); return 'jeton'; };
  const drive = async () => { ordre.push('drive'); return rep(c.drive); };
  const fetch = async () => { ordre.push('revoke'); return rep(c.revoke); };
  const env = { DB: { prepare: sql => ({ bind: (...args) => ({ run: async () => { ordre.push('delete'); if (!sql.includes('AND rev = ? AND verrou = ?') || args.slice(0,3).join(',') !== 'fam-test,2,12345') throw new Error('garde D1 absente'); if (c.db === 'network') throw new Error('secret D1'); return {meta:{changes:c.db}}; } }) }) } };
  const fn = new Function('acces_', 'drive_', 'fetch', 'dechiffrer_', 'verifierVerrou_', bloc + '\nreturn supprimerFamilleConfirmee_;')(acces,drive,fetch,async () => 'jeton-test', async () => {});
  let ok = true, erreur = '';
  try { await fn(env,fam,c.garde); } catch(e) { ok=false; erreur=e.statut===503 && !/secret|confidentiel/.test(e.message) ? '' : String(e); }
  return {ok, ordre:ordre.join(','), erreur};
}
const cas = [
  {
    "nom": "normal",
    "drive": 200,
    "revoke": 200,
    "db": 1,
    "garde": false,
    "ok": true,
    "ordre": "acces,drive,revoke,delete"
  },
  {
    "nom": "conserver Drive",
    "drive": 403,
    "revoke": 200,
    "db": 1,
    "garde": true,
    "ok": true,
    "ordre": "revoke,delete"
  },
  {
    "nom": "Drive 403",
    "drive": 403,
    "revoke": 200,
    "db": 1,
    "garde": false,
    "ok": false,
    "ordre": "acces,drive"
  },
  {
    "nom": "Drive 429",
    "drive": 429,
    "revoke": 200,
    "db": 1,
    "garde": false,
    "ok": false,
    "ordre": "acces,drive"
  },
  {
    "nom": "Drive 500",
    "drive": 500,
    "revoke": 200,
    "db": 1,
    "garde": false,
    "ok": false,
    "ordre": "acces,drive"
  },
  {
    "nom": "Drive 404",
    "drive": 404,
    "revoke": 200,
    "db": 1,
    "garde": false,
    "ok": false,
    "ordre": "acces,drive"
  },
  {
    "nom": "Drive 401",
    "drive": 401,
    "revoke": 200,
    "db": 1,
    "garde": false,
    "ok": false,
    "ordre": "acces,drive"
  },
  {
    "nom": "Drive network",
    "drive": "network",
    "revoke": 200,
    "db": 1,
    "garde": false,
    "ok": false,
    "ordre": "acces,drive"
  },
  {
    "nom": "révocation 400",
    "drive": 200,
    "revoke": 400,
    "db": 1,
    "garde": false,
    "ok": false,
    "ordre": "acces,drive,revoke"
  },
  {
    "nom": "révocation 403",
    "drive": 200,
    "revoke": 403,
    "db": 1,
    "garde": false,
    "ok": false,
    "ordre": "acces,drive,revoke"
  },
  {
    "nom": "révocation 429",
    "drive": 200,
    "revoke": 429,
    "db": 1,
    "garde": false,
    "ok": false,
    "ordre": "acces,drive,revoke"
  },
  {
    "nom": "révocation 500",
    "drive": 200,
    "revoke": 500,
    "db": 1,
    "garde": false,
    "ok": false,
    "ordre": "acces,drive,revoke"
  },
  {
    "nom": "révocation network",
    "drive": 200,
    "revoke": "network",
    "db": 1,
    "garde": false,
    "ok": false,
    "ordre": "acces,drive,revoke"
  },
  {
    "nom": "D1 conflit",
    "drive": 200,
    "revoke": 200,
    "db": 0,
    "garde": false,
    "ok": false,
    "ordre": "acces,drive,revoke,delete"
  },
  {
    "nom": "D1 erreur",
    "drive": 200,
    "revoke": 200,
    "db": "network",
    "garde": false,
    "ok": false,
    "ordre": "acces,drive,revoke,delete"
  },
  {
    "nom": "accès refusé",
    "drive": 200,
    "revoke": 200,
    "db": 1,
    "garde": false,
    "acces": false,
    "ok": false,
    "ordre": "acces"
  }
];
for(const c of cas) test(c.nom, async()=> {const v=await scenario(bloc,c);assert.deepEqual(v,{ok:c.ok,ordre:c.ordre,erreur:''});});
