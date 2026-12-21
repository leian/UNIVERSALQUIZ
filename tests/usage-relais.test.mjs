import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../relais/coque-fin.js', import.meta.url), 'utf8');
const bloc = src.split('/* USAGE-RELAIS-DEBUT */')[1]?.split('/* USAGE-RELAIS-FIN */')[0];
assert.ok(bloc);
async function fixture(t, ancien = false) {
  const sql = new DatabaseSync(':memory:');
  let maintenant = Date.parse(t), fail = -1;
  const logs = [], ecritures = [];
  class Horloge extends Date { static now() { return maintenant; } }
  const statuts = [];
  const f = new Function('Date', 'fetch', 'console', bloc + '\nreturn { schemaUsage_, drive_, enregistrerAppels_, compacterUsage_, bilanUsage_, jourParis_ };')(
    Horloge, async () => ({ status: statuts.shift() ?? 200 }), { error: x => logs.push(x) }
  );
  const env = { DB: {
    prepare: q => ({ bind: (...args) => ({
      first: async () => sql.prepare(q).get(...args) || null,
      all: async () => ({results: sql.prepare(q).all(...args)}),
      run: async () => sql.prepare(q).run(...args),
      executer: () => { const r = sql.prepare(q).run(...args); return {q, changes:Number(r.changes)}; }
    }), run: async () => sql.prepare(q).run() }),
    batch: async req => {
      sql.exec('BEGIN');
      const changements = [];
      try {
        for (const [i, st] of req.entries()) {
          if (fail === i) { fail = -1; throw new Error('incident simulé'); }
          changements.push(st.executer());
        }
        sql.exec('COMMIT'); ecritures.push(...changements); return changements;
      } catch (e) { sql.exec('ROLLBACK'); throw e; }
    }
  } };
  if (ancien) {
    sql.exec('CREATE TABLE usage_jour (jour TEXT PRIMARY KEY, appels INTEGER NOT NULL DEFAULT 0, refus INTEGER NOT NULL DEFAULT 0, erreurs INTEGER NOT NULL DEFAULT 0); CREATE TABLE usage_minute (minute INTEGER PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0)');
    sql.prepare('INSERT INTO usage_jour VALUES (?,?,?,?)').run(f.jourParis_(maintenant),10,1,2);
    sql.prepare('INSERT INTO usage_minute VALUES (?,?)').run(Math.floor(maintenant/60000),7);
  }
  await f.schemaUsage_(env);
  return { ...f, sql, env, logs, ecritures, temps: () => maintenant,
    avancer: t => { maintenant = Date.parse(t); }, panne: i => { fail=i; },
    appel: status => { statuts.push(status); return f.drive_('fictif','https://drive.test'); },
    flush: () => f.enregistrerAppels_(env),
    bilan: () => f.bilanUsage_(env, maintenant) };
}

test('une écriture logique par minute et par flush, pas deux ; aucun identifiant', async () => {
  const x = await fixture('2026-12-21T09:00:00Z');
  await x.appel(200); await x.appel(429); await x.appel(503);
  await Promise.all([x.flush(),x.flush()]);
  assert.equal(x.ecritures.length,1);
  assert.equal(x.ecritures[0].changes,1);
  await x.appel(200); await x.flush();
  assert.equal(x.ecritures.length,2);
  assert.deepEqual(x.sql.prepare('SELECT n,refus,erreurs FROM usage_minute_v2').all().map(r=>({...r})),[{n:4,refus:1,erreurs:1}]);
  assert.equal(x.sql.prepare('SELECT COUNT(*) AS n FROM usage_jour').get().n,0);
  assert.deepEqual(await x.bilan(),{jours:[{jour:'2026-12-21',appels:4,refus:1,erreurs:1}],pointeMinute:4,pointeA:'2026-12-21T09:00:00.000Z'});
});
test('les appels répartis autour de minuit Paris restent dans leur propre jour', async () => {
  const x=await fixture('2026-12-20T22:59:59Z');
  await x.appel(429); x.avancer('2026-12-20T23:00:01Z'); await x.appel(500); await x.flush();
  assert.equal(x.ecritures.length,2);
  assert.deepEqual((await x.bilan()).jours,[{jour:'2026-12-21',appels:1,refus:0,erreurs:1},{jour:'2026-12-20',appels:1,refus:1,erreurs:0}]);
});
test('ancien historique conservé, pic combiné pendant la transition', async () => {
  const x=await fixture('2026-12-21T09:00:00Z',true);
  await x.appel(200); await x.appel(429); await x.flush();
  assert.deepEqual(await x.bilan(),{jours:[{jour:'2026-12-21',appels:12,refus:2,erreurs:2}],pointeMinute:9,pointeA:'2026-12-21T09:00:00.000Z'});
  x.avancer('2026-12-24T09:00:00Z');
  assert.deepEqual((await x.bilan()).jours,[{jour:'2026-12-21',appels:12,refus:2,erreurs:2}]);
  assert.equal(x.sql.prepare('SELECT COUNT(*) AS n FROM usage_minute_v2').get().n,0);
  assert.equal(x.sql.prepare('SELECT COUNT(*) AS n FROM usage_minute').get().n,0);
  assert.equal((await x.bilan()).jours[0].appels,12); // rejeu du lot sans double comptage
});
test('échec entre agrégation et suppression : annulation atomique et reprise exacte', async () => {
  const x=await fixture('2026-12-21T09:00:00Z');
  await x.appel(200); await x.flush(); x.avancer('2026-12-24T09:00:00Z');
  x.panne(1);
  assert.equal((await x.bilan()).jours[0].appels,1);
  assert.equal(x.sql.prepare('SELECT COUNT(*) AS n FROM usage_jour').get().n,0);
  assert.equal(x.sql.prepare('SELECT COUNT(*) AS n FROM usage_minute_v2').get().n,1);
  await Promise.all([x.compacterUsage_(x.env,x.temps()),x.compacterUsage_(x.env,x.temps())]);
  assert.equal((await x.bilan()).jours[0].appels,1);
  assert.equal(x.sql.prepare('SELECT COUNT(*) AS n FROM usage_minute_v2').get().n,0);
});
test('reprise bornée après absence prolongée, bilan inclut aussi les minutes non consolidées', async () => {
  const x=await fixture('2026-12-01T09:00:00Z');
  for(const t of ['2026-12-01T09:00:00Z','2026-12-10T09:00:00Z','2026-12-20T09:00:00Z']) {
    x.avancer(t); await x.appel(200); await x.flush();
  }
  x.avancer('2026-12-21T09:00:00Z');
  const b=await x.bilan();
  assert.equal(b.jours.reduce((n,j)=>n+j.appels,0),3);
  assert.equal(x.sql.prepare('SELECT COUNT(*) AS n FROM usage_minute_v2').get().n,2);
  assert.equal((await x.bilan()).jours.reduce((n,j)=>n+j.appels,0),3);
  assert.equal(x.sql.prepare('SELECT COUNT(*) AS n FROM usage_minute_v2').get().n,1);
});
test('un flush D1 non confirmé n’est pas rejoué aveuglément', async () => {
  const x=await fixture('2026-12-21T09:00:00Z');
  await x.appel(200); x.panne(0); await x.flush(); await x.flush();
  assert.equal(x.logs.length,1);
  assert.equal(x.sql.prepare('SELECT COUNT(*) AS n FROM usage_minute_v2').get().n,0);
});

test('50 000 flushes fictifs, exactitude du total et mesure des écritures logiques', async () => {
  const x = await fixture('2026-12-20T23:00:00Z');
  const debut = x.temps(), N = 50000;
  let refus = 0, erreurs = 0;
  for (let i=0;i<N;i++) {
    x.avancer(new Date(debut + Math.floor(i*1440/N)*60000).toISOString());
    const status = i%100===0 ? 429 : i%40===0 ? 503 : 200;
    if(status===429) refus++; else if(status>=400) erreurs++;
    await x.appel(status); await x.flush();
  }
  const ecrituresChaudes = x.ecritures.reduce((n,x)=>n+x.changes,0);
  assert.equal(ecrituresChaudes,N);
  assert.equal(x.sql.prepare('SELECT COUNT(*) AS n FROM usage_minute_v2').get().n,1440);
  assert.deepEqual((await x.bilan()).jours,[{jour:'2026-12-21',appels:N,refus,erreurs}]);
  x.avancer('2026-12-25T00:00:00Z');
  assert.deepEqual((await x.bilan()).jours,[{jour:'2026-12-21',appels:N,refus,erreurs}]);
  const total = x.ecritures.reduce((n,x)=>n+x.changes,0);
  assert.equal(total,N+1440+1);
  console.log('MESURE_USAGE_D1 '+JSON.stringify({flushes:N,anciennesEcrituresMin:N*2,ecrituresChaudes,totalAvecConsolidation:total,refus,erreurs}));
});
