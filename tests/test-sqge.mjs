// SQGE (génération d'exercices sans IA) : intégration INACTIVE de src/sqge.js dans build/Code.gs (lancé par tests/test.mjs,
// après la construction). Vérifie : 1) aucun appel de sqgeGenerer_ hors de sa définition (pages, Code.gs, moteur, site) ;
// 2) même sortie que le prototype recetté du lot SQGE-003 sur ses 552 cas, avec le vrai exerciceR_ de Code.gs ;
// 3) catalogue et schéma = fichiers de connaissances/sqge/, empreinte du référentiel sur ses octets, jamais « // ».
import { readFileSync, readdirSync, statSync } from 'fs'; import vm from 'vm'; import { createHash } from 'crypto';
import { join, dirname } from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..'), S = join(R, 'connaissances', 'sqge');
const lire = f => readFileSync(f, 'utf8');
let echecs = 0; const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + 'SQGE : ' + m); if (!c) echecs++; };
const code = lire(join(R, 'build', 'Code.gs'));
const ctx = { console }; vm.createContext(ctx); vm.runInContext(code, ctx);
const gen = vm.runInContext('sqgeGenerer_', ctx), cat = vm.runInContext('SQGE_CATALOGUE_', ctx);
// 1. inactif : sqgeGenerer_ / sqge… n'apparaît que dans src/sqge.js (et ses tests) ; Code.gs ne contient que la copie
const fichiers = []; (function f(d) { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) f(p); else if (/\.(gs|js|mjs|html)$/.test(n)) fichiers.push(p); } })(R + '/src');
for (const d of ['moteur', 'site', 'appli', 'relais']) (function f(x) { try { for (const n of readdirSync(x)) { const p = join(x, n); if (statSync(p).isDirectory()) { if (n !== 'dist' && n !== 'node_modules') f(p); } else if (/\.(gs|js|mjs|html)$/.test(n)) fichiers.push(p); } } catch (e) {} })(join(R, d));
const appelants = fichiers.filter(p => !p.endsWith(join('src', 'sqge.js')) && /sqge[A-Z]\w*_|\bSQGE_[A-Z]/.test(lire(p)));
ok(!appelants.length, 'aucune page, action ni chemin de production ne l’appelle (src/, moteur/, site/, appli/, relais/) ' + appelants.join(', '));
ok((code.match(/sqgeGenerer_\s*\(/g) || []).length === 1 && /function sqgeGenerer_\s*\(/.test(code), 'build/Code.gs : sqgeGenerer_ défini, jamais appelé');
// 2. équivalence avec le prototype recetté (552 cas)
const P = await import(pathToFileURL(join(S, 'prototype-003.mjs')).href), exR = vm.runInContext('exerciceR_', ctx);
const tests = JSON.parse(lire(join(S, 'tests-003.json'))); let diff = [];
for (const t of tests.filter(t => t.demande)) { const a = JSON.stringify(gen(t.demande)), b = JSON.stringify(P.sqgeGenerer(t.demande, exR)); if (a !== b) diff.push(t.id); }
for (const t of tests.filter(t => t.type === 'catalogue')) { const c = JSON.parse(JSON.stringify(cat)); c.modeles[t.mutation.index][t.mutation.champ] = t.mutation.valeur;
  const d = { modele: 'maths-multiplication', version: 3, format: 'Q', nombre: 1, graine: 1 };
  if (JSON.stringify(gen(d, undefined, c)) !== JSON.stringify(P.sqgeGenerer(d, exR, c))) diff.push(t.id); }
const att = tests.filter(t => t.demande).filter(t => JSON.stringify(gen(t.demande).exercices.map(e => e.ligne)) !== JSON.stringify(t.attendu.lignes)).map(t => t.id);
ok(!diff.length && !att.length, `même sortie que le prototype et que tests-003.json (${tests.length} cas) ${diff.concat(att).slice(0, 5)}`);
ok(gen({ modele: 'maths-addition', version: 3, format: 'N', nombre: 1, graine: 1 }, null).raison === 'source_R', 'sans exerciceR_ : refus source_R, jamais de calcul de secours');
// 3. une seule source, empreinte, Apps Script
ok(JSON.stringify(cat) === JSON.stringify(JSON.parse(lire(join(S, 'modeles-003.json')))) && JSON.stringify(vm.runInContext('SQGE_SCHEMA_', ctx)) === lire(join(S, 'schema-modeles-003.json')).replace(/\s+(?=(?:[^"]*"[^"]*")*[^"]*$)/g, ''),
  'catalogue et schéma embarqués = fichiers de connaissances/sqge/');
const sha = createHash('sha256').update(readFileSync(join(R, 'docs', 'connaissances', 'referentiel.json'))).digest('hex');
ok(vm.runInContext('SQGE_INSTANTANE_.referentiel', ctx) === sha && vm.runInContext('SQGE_INSTANTANE_.catalogue', ctx) === cat.version, 'instantané : version du catalogue et SHA-256 du référentiel (octets)');
const bloc = code.slice(code.indexOf('var SQGE_CATALOGUE_'), code.indexOf('var SQGE_CHAMPS_'));
ok(!bloc.includes('//'), 'données embarquées sans « // » (Apps Script)');
process.exit(echecs ? 1 : 0);
