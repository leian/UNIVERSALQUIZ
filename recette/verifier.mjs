// Test d'isolation sur le véritable Worker assemblé, faux Google et fausse D1 uniquement.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
const origin='https://soccaquiz-relais-recette.soccaquiz.workers.dev';
const client='client-test-fictif.apps.googleusercontent.com';
const envConstruction={...process.env,RECETTE_GOOGLE_CLIENT:client,RECETTE_GOOGLE_EMAIL:'recette@example.invalid',RECETTE_D1_ID:'00000000-0000-4000-8000-000000000001'};
for (const f of ['construire.mjs','relais/construire.mjs','recette/preparer.mjs'])
  execFileSync(process.execPath,[f],{env:envConstruction,stdio:'inherit'});
const {default:worker}=await import('../relais/dist/worker.js');
const sql=[], appels=[];
const env={RECETTE_ACTIVE:'oui',GOOGLE_CLIENT_ID:client,GOOGLE_CLIENT_SECRET:'factice',CLE_CHIFFREMENT:Buffer.alloc(32).toString('base64'),
  DB:{prepare(q){sql.push(q);const o={run:async()=>({}),bind(){return o},first:async()=>null};return o;},batch:async()=>[]}};
const ancien=globalThis.fetch;
globalThis.fetch=async (url, opts={})=>{
  appels.push({url:String(url),method:opts.method||'GET'});
  if (String(url)==='https://oauth2.googleapis.com/token') return Response.json({access_token:'factice',refresh_token:'factice',scope:'https://www.googleapis.com/auth/drive.file'});
  if (String(url).startsWith('https://www.googleapis.com/drive/v3/about?')) return Response.json({user:{emailAddress:'interdit@example.invalid'}});
  throw new Error('Appel externe inattendu : '+url);
};
try {
  assert.equal((await worker.fetch(new Request('https://soccaquiz-relais.soccaquiz.workers.dev/sante'),env)).status,503);
  assert.equal((await worker.fetch(new Request(origin+'/sante'),{...env,RECETTE_ACTIVE:''})).status,503);
  assert.deepEqual(await (await worker.fetch(new Request(origin+'/sante'),env)).json(),{ok:true,recette:true});
  const refuse=await worker.fetch(new Request(origin+'/connexion',{method:'POST',headers:{Origin:'https://soccaquiz-recette.pages.dev'},body:JSON.stringify({code:'factice'})}),env);
  assert.equal(refuse.status,403);
  assert.match((await refuse.json()).erreur,/non autorisé/);
  assert.equal(appels.length,2);
  assert.ok(!sql.some(q=>/^(?:SELECT|INSERT INTO|UPDATE|DELETE FROM) familles/i.test(q)));
  console.log('Isolation recette : mauvais hôte refusé, configuration absente refusée, santé recette confirmée, compte non autorisé refusé sans écriture de famille.');
} finally {globalThis.fetch=ancien;}
