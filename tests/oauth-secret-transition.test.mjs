// Exerce exactement la fonction source de l'échange OAuth, avec des identifiants fictifs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source=readFileSync(new URL('../relais/coque-fin.js',import.meta.url),'utf8');
const debut=source.indexOf('async function jetonGoogle_(env, corps, etape)');
const fin=source.indexOf('async function acces_(env, fam)',debut);
assert.ok(debut>=0&&fin>debut);
const env={GOOGLE_CLIENT_ID:'client-fictif',GOOGLE_CLIENT_SECRET:'ancien-fictif'};
function fixture(status=200,body={access_token:'fictif'}) {
  const appels=[];
  const fetcher=async (url,options)=>{
    appels.push({url,params:new URLSearchParams(options.body),method:options.method});
    return Response.json(body,{status});
  };
  const fonction=new Function('fetch','jsonOk_',source.slice(debut,fin)+'\nreturn jetonGoogle_;')(fetcher,r=>r.json());
  return {appels,fonction};
}
test('compatibilité : ancien binding lorsque le nouveau est absent',async()=>{
  const f=fixture();
  assert.equal((await f.fonction(env,{grant_type:'authorization_code',code:'code-fictif'},'connexion')).access_token,'fictif');
  assert.equal(f.appels.length,1);
  assert.equal(f.appels[0].params.get('client_secret'),'ancien-fictif');
  assert.equal(f.appels[0].params.get('client_id'),'client-fictif');
  assert.equal(f.appels[0].params.get('grant_type'),'authorization_code');
});
test('le binding sécurisé est prioritaire pour un renouvellement, le corps ne peut écraser les identifiants',async()=>{
  const f=fixture();
  await f.fonction({...env,GOOGLE_CLIENT_SECRET_SECURISE:'nouveau-fictif'},
    {grant_type:'refresh_token',refresh_token:'renouvellement-fictif',client_secret:'intrus',client_id:'intrus'},'renouvellement');
  assert.equal(f.appels.length,1);
  assert.equal(f.appels[0].params.get('client_secret'),'nouveau-fictif');
  assert.equal(f.appels[0].params.get('client_id'),'client-fictif');
  assert.equal(f.appels[0].params.get('refresh_token'),'renouvellement-fictif');
  assert.equal(f.appels[0].url,'https://oauth2.googleapis.com/token');
  assert.equal(f.appels[0].method,'POST');
});
test('le nouveau binding seul suffit lorsque l’ancien a été retiré',async()=>{
  const f=fixture();
  await f.fonction({GOOGLE_CLIENT_ID:'client-fictif',GOOGLE_CLIENT_SECRET_SECURISE:'nouveau-fictif'},{},'connexion');
  assert.equal(f.appels[0].params.get('client_secret'),'nouveau-fictif');
});
test('binding vide ou absent : arrêt avant réseau sans repli silencieux',async()=>{
  for (const e of [
    {...env,GOOGLE_CLIENT_SECRET_SECURISE:''},
    {...env,GOOGLE_CLIENT_SECRET_SECURISE:null},
    {GOOGLE_CLIENT_ID:'client-fictif'},
    {...env,GOOGLE_CLIENT_ID:''}
  ]) {
    const f=fixture();
    await assert.rejects(f.fonction(e,{},'connexion'),x=>x.statut===503&&!x.google);
    assert.equal(f.appels.length,0);
  }
});
test('erreur du nouveau client : un seul appel, 503, aucun identifiant divulgué',async()=>{
  for(const error of ['invalid_client','unauthorized_client']){
    const f=fixture(401,{error,error_description:'nouveau-fictif et autre donnée'});
    await assert.rejects(f.fonction({...env,GOOGLE_CLIENT_SECRET_SECURISE:'nouveau-fictif'},{},'connexion'),x=>
      x.statut===503&&!x.google&&!x.message.includes('fictif'));
    assert.equal(f.appels.length,1);
    assert.equal(f.appels[0].params.get('client_secret'),'nouveau-fictif');
  }
});
test('invalid_grant : statut Google conservé sans le corps de réponse',async()=>{
  const f=fixture(400,{error:'invalid_grant',error_description:'information-fictive'});
  await assert.rejects(f.fonction(env,{},'connexion'),x=>x.google===400&&!x.message.includes('fictive'));
  assert.equal(f.appels.length,1);
});
