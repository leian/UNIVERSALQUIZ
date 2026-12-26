import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {configProduction,ORIGINES,PHASES} from './config-production.mjs';
import reception,{modeReception} from './reception.mjs';
import {pageConsole} from './worker.mjs';
import {mailConfigure} from './mail.mjs';
const a={account_id:'1'.repeat(32),access_aud:'2'.repeat(64),console_db_id:'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',reception_db_id:'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'};
const hash=createHash('sha256').update(JSON.stringify(Object.values(a))).digest('hex');
const G={GMAIL_CLIENT_ID:'fictif',GMAIL_CLIENT_SECRET:'fictif',GMAIL_REFRESH_TOKEN:'fictif'};
test('production verrouillée tant que Yan n’a pas validé les identifiants',()=>{
  assert.throws(()=>configProduction(JSON.stringify(a),'fermee'));
  for(const c of [undefined,'bad','null',JSON.stringify({...a,extra:'x'}),JSON.stringify({...a,reception_db_id:a.console_db_id}),JSON.stringify({...a,access_aud:'3'.repeat(64)})])assert.throws(()=>configProduction(c,'fermee',hash));
  for(const p of [undefined,'','toString','OUVERTE'])assert.throws(()=>configProduction(JSON.stringify(a),p,hash));
});
test('chaque phase n’ouvre que ce qu’elle annonce',()=>{
  for(const [phase,p] of Object.entries(PHASES)){
    const c=configProduction(JSON.stringify(a),phase,hash);
    assert.equal(modeReception(c.reception.vars),p.reception?'production':'');
    assert.equal(c.console.vars.RECEPTION_ADMIN_ACTIVE==='production'&&c.console.vars.ADMIN_ROLLOUT==='autorise',p.admin);
    assert.equal(!!mailConfigure({...c.console.vars,...G},true),p.mails);
    assert.ok(!mailConfigure({...c.console.vars,...G}));
    for(const k of ['console','reception']){
      assert.doesNotMatch(JSON.stringify(c[k]),/recette/i);
      assert.equal(c[k].preview_urls,false);assert.equal(c[k].observability.enabled,false);assert.equal(c[k].routes,undefined);
    }
    assert.equal(c.console.vars.BIBLIO_ACTIVE,p.admin?'pr':''); // sans le secret GITHUB_BIBLIO_PR, aucune écriture
    assert.equal(c.console.vars.BIBLIO_SUPPRESSION,p.admin?'directe':'');assert.equal(c.console.vars.SAISONS_ACTIVE,'');
  }
});
test('réception de production : deux verrous et origines propres',async()=>{
  const DB={prepare:()=>({bind:()=>({first:async()=>null})})};
  const env={RECEPTION_ACTIVE:'production',RECEPTION_ROLLOUT:'autorise',ORIGINES_PRODUCTION:ORIGINES.join(','),ORIGINES_RECETTE:'https://recette.example.invalid',RECEPTION_DB:DB};
  const lire=(e,origin)=>reception.fetch(new Request('https://x.invalid/?correction='+'a'.repeat(32),{headers:origin?{Origin:origin}:{}}),e);
  for(const o of ORIGINES){const r=await lire(env,o);assert.equal(r.status,200);assert.equal(r.headers.get('Access-Control-Allow-Origin'),o);}
  assert.equal((await lire(env)).status,200);
  for(const o of ['https://recette.example.invalid','https://soccaquiz.fr.evil.invalid','null'])assert.equal((await lire(env,o)).status,403);
  for(const x of [{RECEPTION_ROLLOUT:''},{RECEPTION_ACTIVE:''},{RECEPTION_ACTIVE:'recette'},{RECEPTION_DB:null}])assert.equal((await lire({...env,...x},ORIGINES[0])).status,503);
});
test('la page de production ne se présente pas comme la recette',()=>{
  assert.match(pageConsole({}),/Recette — Pilotage/);
  assert.doesNotMatch(pageConsole(configProduction(JSON.stringify(a),'fermee',hash).console.vars),/recette/i);
});
test('familles : seule l’adresse Cloudflare exacte est acceptée, partout la même',()=>{
  const rx='soccaquiz-reception\\.soccaquiz\\.workers\\.dev\\/)$/';
  for(const [f,n] of [['src/page-ajouter.html',1],['moteur/tableau-de-bord.html',3],['relais/coque-fin.js',1]]){
    const t=readFileSync(new URL('../../'+f,import.meta.url),'utf8');
    assert.equal(t.split(rx).length-1,n,f);assert.ok(!t.includes('reception\\.soccaquiz\\.fr'),f);
  }
});
import {verifier} from './verifier-production.mjs';
test('contrôle après déploiement : Access obligatoire, réception conforme à la phase',async()=>{
  const faux=(access,statut)=>async u=>u.includes('soccaquiz-console')?new Response('',access?{status:302,headers:{location:'https://essai.cloudflareaccess.com/x'}}:{status:200}):new Response('',{status:statut});
  assert.match(await verifier('fermee',faux(true,503),0),/fermée/);assert.match(await verifier('ouverte',faux(true,200),0),/ouverte/);
  await assert.rejects(verifier('fermee',faux(true,200),0),/au lieu de 503/);await assert.rejects(verifier('fermee',faux(false,503),0),/Access/);
  await assert.rejects(verifier('autre',faux(true,503),0));
});
test('workflow de production : manuel, depuis main, avec approbation, sans secret dans la première étape',()=>{
  // L'instantané de recette garde une copie documentaire, jamais un workflow exécutable.
  const actif=new URL('../../.github/workflows/console-production.yml',import.meta.url);
  const copie=new URL('../../recette/fixtures/console-production.yml.txt',import.meta.url);
  if(existsSync(copie)) {
    assert.equal(existsSync(actif),false,'Le workflow de production ne doit pas être actif en recette');
    assert.deepEqual(readdirSync(new URL('../../.github/workflows/',import.meta.url)).filter(f=>/\.ya?ml$/.test(f)).sort(),['recette.yml']);
  }
  const w=readFileSync(existsSync(copie)?copie:actif,'utf8');
  assert.match(w,/environment: console-production/);assert.match(w,/github\.ref == 'refs\/heads\/main'/);assert.doesNotMatch(w,/\n  (push|pull_request|schedule)/);
  assert.doesNotMatch(w,/RECETTE|soccaquiz-relais|secrets\.CLOUDFLARE_API_TOKEN/);
});
