import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {configRecette} from './config-recette.mjs';
const a={account_id:'1'.repeat(32),access_aud:'2'.repeat(64),console_db_id:'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',reception_db_id:'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'};
const hash=createHash('sha256').update(JSON.stringify(Object.values(a))).digest('hex');
test('la recette reste bornée au Worker et aux bases fictives configurées',()=>{
 const c=configRecette(JSON.stringify(a),hash);
 assert.equal(c.name,'soccaquiz-console-recette');assert.equal(c.workers_dev,true);assert.equal(c.preview_urls,false);
 assert.equal(c.vars.RECEPTION_ADMIN_ACTIVE,'recette');
 assert.equal(c.vars.CLOUDFLARE_ANALYTICS_ACCOUNT_ID,a.account_id);
 assert.equal(c.vars.CLOUDFLARE_ANALYTICS_TOKEN,undefined);
 assert.equal(c.keep_vars,undefined); // ne pas conserver aveuglément des réglages d’activation manuels
 for(const k of ['MAIL_ACTIVE','ADMIN_ROLLOUT','BIBLIO_ACTIVE','SAISONS_ACTIVE'])assert.equal(c.vars[k],'');
 assert.deepEqual(c.d1_databases.map(x=>[x.binding,x.database_id]),[['CONSOLE_DB',a.console_db_id],['RECEPTION_DB',a.reception_db_id]]);
 assert.equal(c.routes,undefined);assert.equal(c.assets,undefined);assert.equal(c.access,undefined);
});
test('configuration manquante, modifiée ou D1 identiques refusées',()=>{
 for(const c of [undefined,'bad',JSON.stringify({...a,account_id:'abc'}),JSON.stringify({...a,reception_db_id:a.console_db_id}),JSON.stringify({...a,access_aud:'3'.repeat(64)}),JSON.stringify({...a,extra:'x'}),JSON.stringify(null)])assert.throws(()=>configRecette(c,hash));
 assert.throws(()=>configRecette(JSON.stringify(a)));
});
