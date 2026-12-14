import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const source = readFileSync(new URL('../src/page-ajouter.html', import.meta.url), 'utf8');
const code = source.slice(source.indexOf('  const BUDGET_GEMINI'), source.indexOf('  const nbQuestions'));

function simulation(reponse) {
  let temps = 0;
  let timer;
  const appels = [];
  const context = {
    api: 'https://gemini.test/',
    Date: { now: () => temps },
    AbortController, window: { AbortController },
    setTimeout: (fn, delai) => { timer = { fn, delai }; return timer; },
    clearTimeout: () => { timer = null; },
    fetch: async (url, opts) => {
      appels.push({ url, delai: timer.delai });
      if (reponse(url) === 'expiration') {
        temps += timer.delai;
        timer.fn();
        assert.ok(opts.signal.aborted);
        throw new DOMException('Expiration simulée', 'AbortError');
      }
      return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'Quiz' }] } }] }) };
    },
  };
  const appel = new Function(...Object.keys(context),
    "const API_GEMINI = api, cle = 'fictive', RESEAU = 'Réseau';\n" + code + '\nreturn appelGemini;')(...Object.values(context));
  const creer = echeance => appel([], ['gemini-flash-latest', 'gemini-flash-lite-latest'], '', '', echeance);
  return { creer, appels, temps: () => temps };
}

test('Flash-Lite succède à Flash après dépassement du délai', async () => {
  const s = simulation(url => url.includes('-lite-') ? 'succès' : 'expiration');
  assert.equal(await s.creer(), 'Quiz');
  assert.match(s.appels[1].url, /gemini-flash-lite-latest/);
  assert.deepEqual(s.appels.map(x => x.delai), [45000, 45000]);
});

test('deux expirations respectent le budget partagé, sans troisième requête', async () => {
  const s = simulation(() => 'expiration');
  await assert.rejects(s.creer(60000), /trop de temps/);
  assert.deepEqual(s.appels.map(x => x.delai), [45000, 15000]);
  assert.equal(s.temps(), 60000);
  await assert.rejects(s.creer(60000), /trop de temps/);
  assert.equal(s.appels.length, 2);
});
