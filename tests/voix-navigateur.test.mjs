// « Écouter » avec la voix du navigateur : une voix muette (PC, voix en ligne) est remplacée, puis signalée.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const moteur = readFileSync(new URL('../moteur/commun/moteur-quiz.js', import.meta.url), 'utf8');
const bloc = (debut, fin) => { const a = moteur.indexOf(debut), b = moteur.indexOf(fin, a); assert.ok(a >= 0 && b > a, debut); return moteur.slice(a, b); };
const code = bloc('  let dernierCancel = 0', '  function jouerNotes(') + bloc('  function voixPossibles(', '  // iOS ignore la synthèse');
const EN_LIGNE = { name: 'Google UK English', lang: 'en-GB', localService: false }, LOCALE = { name: 'Zira', lang: 'en-US', localService: true }, FR = { name: 'Hortense', lang: 'fr-FR', localService: true };

function poste({ voix, tactile = false, reaction }) {
  let maintenant = 1000, n = 0; const minuteries = new Map(), lues = [], note = { hidden: true, textContent: '' };
  const speechSynthesis = { speaking: false, pending: false, getVoices: () => voix, addEventListener() {},
    cancel() { this.speaking = false; }, speak(u) { lues.push(u.voice ? u.voice.name : null); this.speaking = true; reaction(u); } };
  class SpeechSynthesisUtterance { constructor(t) { this.text = t; } }
  const setTimeout = (f, d) => { minuteries.set(++n, { f, quand: maintenant + d }); return n; };
  const avancer = ms => { const fin = maintenant + ms; for (;;) {
    const p = [...minuteries].filter(([, m]) => m.quand <= fin).sort((x, y) => x[1].quand - y[1].quand)[0]; if (!p) break;
    minuteries.delete(p[0]); maintenant = p[1].quand; p[1].f(); } maintenant = fin; };
  const api = new Function('window', 'speechSynthesis', 'SpeechSynthesisUtterance', 'setTimeout', 'clearTimeout', 'Date', 'document', 'TACTILE', 'langueLue', 'sons',
    code + '\nreturn { direPhrase, couperSon };')({ speechSynthesis }, speechSynthesis, SpeechSynthesisUtterance, setTimeout, id => minuteries.delete(id),
    { now: () => maintenant }, { getElementById: () => note }, tactile, () => 'en-GB', []);
  return { ...api, avancer, lues, note };
}
const Q = { dire: 'The ball is under the table.' };

test('Voix qui démarre : une seule lecture, aucun message', () => {
  const p = poste({ voix: [FR, EN_LIGNE, LOCALE], reaction: u => u.onstart() });
  p.direPhrase(Q); p.avancer(10000);
  assert.deepEqual(p.lues, ['Google UK English']); assert.equal(p.note.hidden, true);
});
test('PC : voix en ligne muette, la voix installée prend le relais', () => {
  const p = poste({ voix: [FR, EN_LIGNE, LOCALE], reaction: u => { if (u.voice === LOCALE) u.onstart(); } });
  p.direPhrase(Q); p.avancer(10000);
  assert.deepEqual(p.lues, ['Google UK English', 'Zira']); assert.equal(p.note.hidden, true);
});
test('Aucune voix ne démarre : message, sans boucle', () => {
  const p = poste({ voix: [FR, EN_LIGNE], reaction: () => {} });
  p.direPhrase(Q); p.avancer(20000);
  assert.deepEqual(p.lues, ['Google UK English']); assert.match(p.note.textContent, /Le son ne démarre pas/); assert.equal(p.note.hidden, false);
});
test('Erreur annoncée : relais immédiat, aussi sur écran tactile', () => {
  const p = poste({ voix: [EN_LIGNE, LOCALE], tactile: true, reaction: u => u.voice === LOCALE ? u.onstart() : u.onerror({ error: 'network' }) });
  p.direPhrase(Q); p.avancer(200);
  assert.deepEqual(p.lues, ['Google UK English', 'Zira']);
});
test('Écran tactile sans événement de départ : la lecture n’est pas coupée', () => {
  const p = poste({ voix: [LOCALE], tactile: true, reaction: () => {} });
  p.direPhrase(Q); p.avancer(20000);
  assert.deepEqual(p.lues, ['Zira']); assert.equal(p.note.hidden, true);
});
test('Lecture coupée par l’élève : ni relais ni message', () => {
  const p = poste({ voix: [EN_LIGNE, LOCALE], reaction: () => {} });
  p.direPhrase(Q); p.avancer(500); p.couperSon(); p.avancer(20000);
  assert.deepEqual(p.lues, ['Google UK English']); assert.equal(p.note.hidden, true);
});

test('Annulation pendant le chargement des voix : aucune lecture tardive', () => {
  const p = poste({ voix: [], reaction: u => u.onstart() });
  p.direPhrase(Q); p.avancer(200); p.couperSon(); p.avancer(5000);
  assert.deepEqual(p.lues, []);
});
test('Exception synchrone de speak sur tactile : message sans boucle', () => {
  const p = poste({ voix: [LOCALE], tactile: true, reaction: () => { throw Error('speak failed'); } });
  p.direPhrase(Q); p.avancer(5000);
  assert.equal(p.note.hidden, false);
  assert.equal(p.lues.length, 1);
});
test('Une nouvelle lecture réussie efface le précédent message d’échec', () => {
  let ok = false;
  const p = poste({ voix: [LOCALE], reaction: u => { if (ok) u.onstart(); } });
  p.direPhrase(Q); p.avancer(5000); assert.equal(p.note.hidden, false);
  ok = true; p.direPhrase(Q); p.avancer(5000); assert.equal(p.note.hidden, true);
});
