import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { attendreDemarrage } from './demarrage.mjs';

const lancer = code => spawn(process.execPath, ['-e', code], { stdio: ['ignore', 'pipe', 'ignore'] });
test('attend le signal complet, même fractionné, et ignore les logs précédents', async () => {
  const enfant = lancer("console.log('init'); process.stdout.write('faux Google prêt sur 8'); setTimeout(() => console.log('765'), 40); setTimeout(() => {}, 2000)");
  const ferme = once(enfant, 'close');
  try { assert.equal(await attendreDemarrage(enfant, { port: 8765 }), 8765); }
  finally { enfant.kill(); await ferme; }
});
test('refuse un arrêt avant disponibilité', async () => {
  const enfant = lancer("process.exit(3)");
  await assert.rejects(attendreDemarrage(enfant), /arrêté avant disponibilité/);
});
test('borne l’attente et arrête le processus', async () => {
  const enfant = lancer("setInterval(() => {}, 1000)");
  const ferme = once(enfant, 'close');
  await assert.rejects(attendreDemarrage(enfant, { delai: 200 }), /délai de démarrage dépassé/);
  const [, signal] = await ferme;
  assert.equal(signal, 'SIGTERM');
});
test('refuse un port inattendu', async () => {
  const enfant = lancer("console.log('faux Google prêt sur 8766'); setTimeout(() => {}, 2000)");
  const ferme = once(enfant, 'close');
  await assert.rejects(attendreDemarrage(enfant, { port: 8765 }), /Port inattendu/);
  await ferme;
});
test('accepte un port attribué dynamiquement', async () => {
  const enfant = lancer("console.log('faux Google prêt sur 49152'); setTimeout(() => {}, 2000)");
  const ferme = once(enfant, 'close');
  try { assert.equal(await attendreDemarrage(enfant), 49152); }
  finally { enfant.kill(); await ferme; }
});
