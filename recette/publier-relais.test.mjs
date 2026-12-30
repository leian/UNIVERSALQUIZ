import test from 'node:test';
import assert from 'node:assert/strict';
import { publierRelais } from './publier-relais.mjs';
const WORKER = 'soccaquiz-relais-recette';
function fixture({ existing = false, key = false, lost = false, bad = false, deny = false, failPut = false } = {}) {
  const calls = [], values = new Map(), stats = { deploy: 0, random: 0 };
  if (key) values.set('CLE_CHIFFREMENT', 'ancienne (factice)');
  const opts = {
    env: { CLOUDFLARE_ACCOUNT_ID: 'a'.repeat(32), CLOUDFLARE_API_TOKEN: 'factice', GOOGLE_SECRET: 'google-factice' },
    deploy() { stats.deploy++; if (lost) values.delete('CLE_CHIFFREMENT'); },
    hasard(n) { stats.random++; assert.equal(n, 32); return Buffer.alloc(n, 7); },
    fetcher: async (url, opts) => {
      const path = new URL(url).pathname.split('/workers/scripts')[1];
      assert.ok(path === '' || path === '/' + WORKER + '/secrets');
      calls.push({path, method: opts.method});
      if (deny) return Response.json({success:false}, {status:403});
      if (path === '') return Response.json({success:true, result:bad ? {} : (existing ? [{id: WORKER}] : [{id: 'soccaquiz-relais'}])});
      if (opts.method === 'PUT') {
        if (failPut) return Response.json({success:false}, {status:500});
        const data = JSON.parse(opts.body);
        assert.equal(data.type, 'secret_text');
        values.set(data.name, data.text);
        return Response.json({success:true});
      }
      return Response.json({success:true, result:[...values.keys()].map(name=>({name}))});
    }
  };
  return {opts, calls, values, stats};
}
test('premier déploiement: clé 32 octets et secret Google', async () => {
  const f=fixture(); await publierRelais(f.opts);
  assert.equal(f.stats.random,1); assert.equal(f.stats.deploy,1);
  assert.equal(Buffer.from(f.values.get('CLE_CHIFFREMENT'),'base64').length,32);
  assert.equal(f.values.get('GOOGLE_CLIENT_SECRET'),'google-factice');
});
test('redéploiement: clé existante conservée', async () => {
  const f=fixture({existing:true,key:true}); await publierRelais(f.opts);
  assert.equal(f.stats.random,0); assert.equal(f.stats.deploy,1);
  assert.equal(f.values.get('CLE_CHIFFREMENT'),'ancienne (factice)');
});
test('Worker existant sans clé: aucun déploiement ni génération', async () => {
  const f=fixture({existing:true}); await assert.rejects(publierRelais(f.opts),/sans clé/);
  assert.deepEqual(f.stats,{deploy:0,random:0});
});
test('clé perdue après déploiement: arrêt sans régénération', async () => {
  const f=fixture({existing:true,key:true,lost:true}); await assert.rejects(publierRelais(f.opts),/non conservée/);
  assert.equal(f.stats.random,0); assert.equal(f.calls.filter(c=>c.method==='PUT').length,0);
});
test('réponse inattendue: arrêt sans déploiement', async () => {
  const f=fixture({bad:true}); await assert.rejects(publierRelais(f.opts),/invalide/); assert.equal(f.stats.deploy,0);
});
test('accès API refusé: arrêt sans déploiement', async () => {
  const f=fixture({deny:true}); await assert.rejects(publierRelais(f.opts),/refusée/); assert.equal(f.stats.deploy,0);
});
test('écriture du secret échouée: arrêt', async () => {
  const f=fixture({failPut:true}); await assert.rejects(publierRelais(f.opts),/refusée/); assert.equal(f.values.size,0);
});
