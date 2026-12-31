// Banc d'essai : lit le corpus dans un vrai Chrome avec le code du prototype.
// Usage : PLAYWRIGHT=… node evaluation/banc.mjs <corpus> <sortie.json> [--moteur sqocr|ppocrv5|tesseract] [--ensemble test] [--fils 1] [--onglets 2] [--reglages '{}'] [--prive]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { demarrer } from '../outils/serveur.mjs';
import { bilan, mesurer } from './mesures.mjs';
import { verifierContrat } from '../prototype/moteur/contrat.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core');
const [corpus, sortie, ...a] = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const moteur = opt('moteur', 'sqocr'), ens = opt('ensemble'), fils = +opt('fils', 1), onglets = +opt('onglets', 3), reglages = JSON.parse(opt('reglages', '{}')), prive = a.includes('--prive');
const V = JSON.parse(readFileSync(join(corpus, 'verite.json'), 'utf8')).filter(v => !ens || v.ensemble === ens);
const s = await demarrer(0, corpus), url = `http://127.0.0.1:${s.address().port}`, nav = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const file = V.slice(), R = [], charge = [];
await Promise.all(Array.from({ length: Math.min(onglets, V.length) }, async () => {
  const p = await nav.newPage(); await p.goto(url + '/banc.html'); await p.waitForFunction('window.pret');
  for (let v; (v = file.shift());) {
    const r = await p.evaluate(async ({ f, moteur, fils, reglages }) => {
      const b = await (await fetch(f)).blob();
      if (moteur === 'tesseract') { const { images } = await L.lireFichier(b, { fils }), x = await L.lireTesseract(b, images[0]); return { texte: x.texte, ms: x.temps, charge: x.chargement }; }
      const { doc } = await L.lireFichier(b, { modele: moteur, fils, reglages }); return { texte: doc.transcription_brute, doc, ms: doc.temps_ms.pages[0].total, etapes: doc.temps_ms.pages[0], charge: doc.temps_ms.pages[0].chargement_modele };
    }, { f: '/corpus/' + v.fichier, moteur, fils, reglages });
    const e = r.doc ? verifierContrat(r.doc) : []; if (e.length) console.log('CONTRAT', v.id, e.slice(0, 2)); charge.push(r.charge);
    // Le texte lu des pages privées n'est écrit que dans la sortie détaillée demandée par --prive.
    R.push({ id: v.id, type: v.type, ecriture: v.ecriture, degradation: v.degradation, matiere: v.matiere, ...mesurer(v.lignes, r.texte, r.doc), ms: r.ms, etapes: r.etapes, orientation: r.doc?.pages[0].preparation.quarts_de_tour, feuille: r.doc?.pages[0].preparation.feuille_redressee, contrat: !e.length, ...(prive ? { lu: r.texte } : {}) });
  }
}));
await nav.close(); s.close();
const groupe = k => Object.fromEntries([...new Set(R.map(r => r[k]).filter(Boolean))].sort().map(g => [g, bilan(R.filter(r => r[k] === g))]));
const out = { date: new Date().toISOString().slice(0, 10), moteur, ensemble: ens || 'tout', fils, reglages, chargement_ms: Math.min(...charge.filter(Boolean)), global: bilan(R), par_type: groupe('type'), par_ecriture: groupe('ecriture'), par_degradation: groupe('degradation'), pages: R.sort((x, y) => x.id < y.id ? -1 : 1) };
writeFileSync(sortie, JSON.stringify(out, null, 1)); console.log(moteur, out.ensemble, JSON.stringify(out.global)); for (const [k, v] of Object.entries(out.par_type)) console.log(' ', k, JSON.stringify(v));
