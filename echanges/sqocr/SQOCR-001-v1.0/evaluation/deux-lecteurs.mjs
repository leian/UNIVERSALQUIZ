// Que vaut un second lecteur ? Lit chaque ligne avec les deux modèles et compare les règles de choix. Aucun texte n'est écrit.
// Usage : PLAYWRIGHT=… node evaluation/deux-lecteurs.mjs <corpus> <htr|pylaia> <sortie.json> [ensemble] [pages max]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { demarrer } from '../outils/serveur.mjs';
import { bilan, mesurer, normaliser, passage } from './mesures.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core'), [corpus, second, sortie, ens, max] = process.argv.slice(2);
const V = JSON.parse(readFileSync(join(corpus, 'verite.json'), 'utf8')).filter(v => !ens || v.ensemble === ens).slice(0, +max || 1e9), file = V.slice(), R = [];
const s = await demarrer(0, corpus), nav = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
await Promise.all([1, 2, 3].map(async () => {
  const p = await nav.newPage(); await p.goto(`http://127.0.0.1:${s.address().port}/banc.html`); await p.waitForFunction('window.pret');
  for (let v; (v = file.shift());) R.push({ v, L: await p.evaluate(async ({ f, modele }) => { const im = await L.pixels(await (await fetch(f)).blob()); return (await L.demander({ modele, reglages: { diagnostic: true }, fils: 1, numero: 1, w: im.w, h: im.h, pixels: im.d.buffer }, [im.d.buffer])).diagnostic.map(l => l.deux.map(({ texte, confiance }) => ({ texte, confiance }))); }, { f: '/corpus/' + v.fichier, modele: 'sqocr+' + second }) });
}));
await nav.close(); s.close();
const faux = (t, P) => { const n = normaliser(t); return n ? passage(n, P).d / n.length : 1; };
const REGLES = {
  'premier seul': a => a, 'second seul': (a, b) => b, 'le plus sûr': (a, b) => b.confiance > a.confiance ? b : a, 'second si écriture supposée manuscrite': (a, b) => a.confiance < .93 ? b : a,
  'choix parfait (plafond théorique)': (a, b, P) => faux(b.texte, P) < faux(a.texte, P) ? b : a,
};
const out = {}; for (const [nom, f] of Object.entries(REGLES)) { const M = R.map(({ v, L }) => ({ type: v.type, ...mesurer(v.lignes, L.map(([a, b]) => f(a, b, normaliser(v.lignes.join(' '))).texte).join('\n')) })), c = t => { const b = bilan(M.filter(m => !t || m.type === t)); return { pages: b.pages, cer_lignes: b.cer_lignes, wer_lignes: b.wer_lignes }; }; out[nom] = { global: c(), ...Object.fromEntries([...new Set(M.map(m => m.type))].sort().map(t => [t, c(t)])) }; console.log(nom.padEnd(42), Object.entries(out[nom]).map(([k, x]) => k + ' ' + x.cer_lignes).join('  ')); }
writeFileSync(sortie, JSON.stringify({ date: new Date().toISOString().slice(0, 10), second, regles: out }, null, 1));
