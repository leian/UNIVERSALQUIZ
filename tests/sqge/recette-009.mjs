// Recette de Claude du lot SQGE-009 v0.9 (hors tests/test.mjs) : recette-007 rejouée sur la version 9 (fichiers 009),
// oracle de Claude adapté à l'espace des milliers des conversions (consigne et explication ; réponse sans espace), sondes v0.9.
// La preuve « rien d'autre ne bouge » (v0.7 → v0.9) et les mesures 008 sont dans recette-009-mesures.mjs.
// Usage : node construire.mjs && node tests/sqge/recette-009.mjs [sqge-009.js du lot]
// ——— en-tête de recette-007 ———
// Recette de Claude du lot SQGE-007 v0.7. Le lot modifie src/sqge.js : la recette porte sur
// build/Code.gs (src/sqge.js intégré, catalogue et schéma de connaissances/sqge/ injectés, vrai exerciceR_ recopié).
// v0.7 : mm→cm à deux familles (10a mm pour deux résidus tournants par dizaine de a, sinon 100a mm), oubli ≤ 70 %, facteur ≥ 40 %
// dans les quatre sens ; nouveaux cas catalogue-reference, cardinalite, domaine rejoués ; famille mm→cm vérifiée par l'oracle de Claude.
// v0.6 : exception 10v (v/10) des trois confusions d'ordre de grandeur, variété (aucune confusion > 70 % quand deux
// sont admissibles), mauvais facteur par sens parmi les cas entiers, catalogue de référence désaligné refusé à la construction.
// Rejeu des 1 060 cas, sans R / R falsifié, déterminisme, oracle du lot + oracle de Claude (formulation R, unités,
// distracteurs nommés, plafond 2v sauf nombres visibles, bornes, proximité), domaines et capacités, graines voisines, classes, une seule source,
// empreinte du référentiel, vrai parseur + SQLQ, vraie correction (unités m/cm/mm/cm²), part des confusions nommées
// (mesure de Claude, indépendante de celle du lot), chiffre 10–9 999 par domaine virtuel (bijection vérifiée).
// CC BY-NC 4.0 — SoccaQuiz (leian).
import { readFileSync } from 'fs'; import vm from 'vm'; import { createHash } from 'crypto';
import { join, dirname } from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), S = join(R, 'connaissances', 'sqge');
const lire = f => readFileSync(f, 'utf8'), json = f => JSON.parse(lire(join(S, f)));
const { oracle } = await import(pathToFileURL(join(S, 'oracle-009.mjs')).href);
const tests = json('tests-009.json'), MODELES = json('modeles-009.json'), SCHEMA = json('schema-modeles-009.json');
const V = 9;
const ctx = { console }; vm.createContext(ctx); vm.runInContext(lire(join(R, 'build', 'Code.gs')), ctx);
const G = n => vm.runInContext(n, ctx);
const sqgeGenerer = G('sqgeGenerer_'), leurres = G('sqgeLeurres_'), valide = G('sqgeValideCatalogue_'), CAT = G('SQGE_CATALOGUE_'), SCH = G('SQGE_SCHEMA_'), INST = G('SQGE_INSTANTANE_');
const moteur = lire(join(R, 'moteur', 'commun', 'moteur-quiz.js'));
const blocR = moteur.slice(moteur.indexOf('/*R-DEBUT*/'), moteur.indexOf('/*R-FIN*/'));
const exerciceR = new Function(blocR + '\nreturn exerciceR_;')();
const gen = d => sqgeGenerer(d, exerciceR);
const out = {};
const enumsDoublons = s => { const d = []; (function v(x, c) { if (!x || typeof x !== 'object') return;
  if (Array.isArray(x.enum) && new Set(x.enum).size !== x.enum.length) d.push(c); for (const k of Object.keys(x)) v(x[k], c + '/' + k); })(s, ''); return d; };

// 0. src/sqge.js = sqge-009.js du lot (hors en-tête) ; Code.gs utilise bien l'exerciceR_ du moteur
const corps = t => t.slice(t.indexOf('*/') + 2);
// (argument facultatif : chemin de sqge-009.js du lot, ex. extrait de la PR #139)
if (process.argv[2]) out.sourceIdentiqueAuLot = corps(lire(join(R, 'src', 'sqge.js'))) === corps(lire(process.argv[2]));
const srcSqge = lire(join(R, 'src', 'sqge.js')), esc2 = o => JSON.stringify(o).replace(/\//g, '\\/');
const construit = c => new Function(srcSqge.replace('/*__SQGE_CATALOGUE__*/null', () => esc2(c)).replace('/*__SQGE_SCHEMA__*/null', () => esc2(SCHEMA)).replace('/*__SQGE_REFERENTIEL__*/null', "'x'") + '\nreturn sqgeValideCatalogue_(SQGE_CATALOGUE_);')();
// 1. rejeu des cas
const ko = []; let n = 0;
for (const t of tests) { n++; let bon;
  if (t.type === 'distracteur') { const [a, b] = t.parametres, m = MODELES.modeles.find(x => x.id === t.modele);
    bon = m.distracteurs.includes(t.regle) && leurres(t.modele, a, b, t.reponse)[m.distracteurs.indexOf(t.regle)] === t.attendu; }
  else if (t.type === 'catalogue') { const c = JSON.parse(JSON.stringify(CAT)), { index, champ, valeur } = t.mutation;
    c.modeles[index][champ] = valeur; const r = sqgeGenerer({ modele: 'maths-multiplication', version: V, format: 'Q', nombre: 1, graine: 1 }, exerciceR, c);
    bon = valide(c) === t.attendu && (t.attendu ? r.statut === 'candidat' : r.raison === 'catalogue'); }
  else if (t.type === 'catalogue-reference') { const c = JSON.parse(JSON.stringify(MODELES)), { index, champ, valeur } = t.mutation; c.modeles[index][champ] = valeur;
    bon = construit(c) === t.attendu && G('sqgeValideSchema_')(c, SCHEMA) === t.schemaAttendu; }
  else if (t.type === 'cardinalite') { const m = MODELES.modeles.find(x => x.id === t.modele), B = t.balayage; let k = true;
    for (const [a, b, v] of t.parametres) k = k && leurres(t.modele, a, b, v).length === t.attendu;
    for (let a = B.aMin; a <= B.aMax; a += B.aPas) for (let b = B.bMin; b <= B.bMax; b++) for (const v of B.reponses) k = k && leurres(t.modele, a, b, v).length === t.attendu;
    bon = k && m.distracteurs.length === t.attendu; }
  else if (t.type === 'domaine') { const vus = new Set(), par = new Set(); let mul = 0, aut = 0;
    for (let g = t.graines.debut; g <= t.graines.fin; g++) { const e = gen({ modele: t.modele, version: V, format: t.format, nombre: 1, graine: g, min: t.min, max: t.max }).exercices[0];
      if (vus.has(e.ligne.split('|')[1])) continue; vus.add(e.ligne.split('|')[1]); par.add(e.parametres.join());
      const x = e.ligne.match(/Convertis ([\d ]+) mm en cm/); if (x) +x[1].replace(/ /g, '') % 100 ? aut++ : mul++; }
    const a = t.attendu; bon = vus.size === a.consignesDistinctes && par.size === a.consignesDistinctes && a.capacite === a.consignesDistinctes
      && (!a.mmCm || (mul === a.mmCm.multiples100 && aut === a.mmCm.autres)); }
  else if (t.type === 'schema') bon = (enumsDoublons(SCH).length === 0) === t.attendu;
  else { const r = gen(t.demande), a = t.attendu;
    bon = r.statut === a.statut && r.raison === a.raison && JSON.stringify(r.instantane) === JSON.stringify(a.instantane)
      && JSON.stringify(r.exercices.map(e => e.ligne)) === JSON.stringify(a.lignes) && r.exercices.every(e => e.graine === t.demande.graine); }
  if (!bon) ko.push(t.id); }
out.rejeu = { ok: n - ko.length, total: n, ko: ko.slice(0, 10) };
out.couvertureTests = Object.fromEntries(CAT.modeles.map(m => [m.id, { demandes: tests.filter(t => t.demande && t.demande.modele === m.id).length,
  distracteurs: tests.filter(t => t.modele === m.id && t.type === 'distracteur').map(t => t.regle).length + '/' + m.distracteurs.length }]));
// 2. exerciceR_ seule source : sans R → refus ; R falsifié → refus ; appels comptés
const MR = CAT.modeles.filter(m => m.source.startsWith('R:'));
out.sansR = Object.fromEntries(MR.map(m => [m.id, sqgeGenerer({ modele: m.id, version: V, format: 'N', nombre: 1, graine: 1 }, null).raison]));
out.Rfalsifie = Object.fromEntries(MR.map(m => [m.id, [q => ({ q: q.q + ' ' }), q => ({ a: q.a + 1 }), q => ({ exp: q.exp.replace('.', ' !') })].map(f =>
  sqgeGenerer({ modele: m.id, version: V, format: 'N', nombre: 1, graine: 1 }, (t, p, h) => { const q = exerciceR(t, p, h); return Object.assign({}, q, f(q)); }).raison).join()]));
out.appelsR = Object.fromEntries(MR.map(m => { const types = []; sqgeGenerer({ modele: m.id, version: V, format: 'Q', nombre: 7, graine: 3 }, (t, p, h) => { types.push(t); return exerciceR(t, p, h); });
  return [m.id, types.length + '×' + [...new Set(types)].join()]; }));
const exRGs = G('exerciceR_'); let diffGs = 0;
for (const t of ['addition', 'soustraction', 'multiplication', 'division', 'chiffre']) for (let a = 2; a <= 199; a++) for (let b = 0; b <= 30; b++) {
  const f = () => { const p = [a, b]; let j = 0; return () => p[j++]; }; let x, y; try { x = JSON.stringify(exerciceR(t, '2-199', f())); } catch (e) { x = 'e'; } try { y = JSON.stringify(exRGs(t, '2-199', f())); } catch (e) { y = 'e'; } if (x !== y) diffGs++; }
let diffCh = 0, rangs4 = 0;
for (let a = 10; a <= 9999; a++) for (let b = 0; b < String(a).length; b++) {
  const f = () => { const p = [a, b]; let j = 0; return () => p[j++]; }; const x = JSON.stringify(exerciceR('chiffre', '10-9999', f())), y = JSON.stringify(exRGs('chiffre', '10-9999', f()));
  if (x !== y || JSON.parse(x).a !== +String(a)[String(a).length - 1 - b]) diffCh++; if (b === 3 && JSON.parse(x).q.includes('unités de mille')) rangs4++; }
out.exerciceRCodeGs = { ecarts: diffGs, chiffre10a9999: { ecarts: diffCh, unitesDeMille: rangs4 } };
// 3. déterminisme
out.determinisme = tests.filter(t => t.demande).every(t => JSON.stringify(gen(t.demande)) === JSON.stringify(gen(t.demande)));
// 4. oracle du lot + oracle de Claude (écrit sans le générateur)
const fr = k => String(k).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const RANGS = ['unités', 'dizaines', 'centaines', 'unités de mille'];
// renvoie { v, u, faux: {nom: valeur}, cognitifs: [noms], max } ou null
// visibles : nombres écrits dans l'énoncé (seuls autorisés au-delà du plafond 2v, jamais pour le chiffre)
const analyse = q => { let x, v, u = '', faux, exp, max = null, cog, vis = [], og = [];
  if ((x = q.match(/^Calcule : ([\d ]+) ([+−×÷]) ([\d ]+)$/))) { const a = +x[1].replace(/ /g, ''), b = +x[3].replace(/ /g, ''); vis = [a, b];
    if (x[2] === '+') { v = a + b; faux = { mult: a * b, oubli: a, double: 2 * a }; og = ['mult']; }
    else if (x[2] === '−') { if (a < b) return null; v = a - b; faux = { add: a + b, oubli: a }; og = ['add']; }
    else if (x[2] === '×') { v = a * b; faux = { add: a + b, suiv: v + a, prec: v - a }; }
    else { if (a % b || a / b < 2) return null; v = a / b; faux = { dividende: a, diviseur: b }; }
    exp = x[1] + ' ' + x[2] + ' ' + x[3] + ' = ' + fr(v) + '.'; }
  else if ((x = q.match(/^Quel est le périmètre, en cm, d’un rectangle de longueur (\d+) cm et de largeur (\d+) cm \?$/))) { const L = +x[1], l = +x[2];
    if (L <= l) return null; vis = [L, l]; v = 2 * (L + l); u = ' cm'; faux = { demi: L + l, aire: L * l, oubli: v - l }; exp = 'P = 2 × (' + L + ' + ' + l + ') = ' + v + ' cm.'; }
  else if ((x = q.match(/^Quelle est l’aire, en cm², d’un rectangle de longueur (\d+) cm et de largeur (\d+) cm \?$/))) { const L = +x[1], l = +x[2];
    if (L <= l) return null; vis = [L, l]; v = L * l; u = ' cm²'; faux = { perim: 2 * (L + l), demi: L + l, cote: v + l }; exp = 'A = ' + L + ' × ' + l + ' = ' + v + ' cm².'; }
  else if ((x = q.match(/^Calcule la moitié de (\d+)\.$/))) { const a = +x[1]; if (a % 2) return null; vis = [a]; v = a / 2; faux = { lui: a, double: 2 * a, voisin: v + 1 }; exp = a + ' ÷ 2 = ' + v + '.'; }
  else if ((x = q.match(/^Calcule le double de (\d+)\.$/))) { const a = +x[1]; vis = [a]; v = 2 * a; faux = { lui: a, triple: 3 * a }; exp = a + ' × 2 = ' + v + '.'; }
  else if ((x = q.match(/^Dans ([\d ]+), quel est le chiffre des (unités de mille|unités|dizaines|centaines) \?$/))) { const s = x[1].replace(/ /g, ''), r = RANGS.indexOf(x[2]);
    if (r >= s.length || x[1] !== fr(+s)) return null; v = +s[s.length - 1 - r]; max = 9; faux = {};
    if (r + 1 < s.length) faux.rangAuDessus = +s[s.length - 2 - r]; if (r > 0) faux.rangAuDessous = +s[s.length - r];
    exp = 'Dans ' + x[1] + ', le chiffre des ' + x[2] + ' est ' + v + '.'; }
  else if ((x = q.match(/^Convertis ([\d ]+) (m|cm|mm) en (m|cm|mm)\.$/))) { const n = +x[1].replace(/ /g, ''); if (x[1] !== fr(n)) return null; const k = { 'm>cm': 100, 'cm>m': -100, 'cm>mm': 10, 'mm>cm': -10 }[x[2] + '>' + x[3]];
    if (!k) return null; if (k < 0 && n % -k) return null;
    if (k === -10) { const g = n % 100 === 0, a0 = n / (g ? 100 : 10), d = Math.floor((a0 - 1) / 10), r = a0 % 10;
      if (!Number.isInteger(a0) || a0 < 1 || a0 > 120 || (r === 1 + (2 * d) % 9 || r === 1 + (2 * d + 1) % 9) === g) return null; } v = k > 0 ? n * k : n / -k; u = ' ' + x[3]; vis = [n];
    const k2 = Math.abs(k) === 100 ? 10 : 100; faux = { oubli: n, facteur: k > 0 ? n * k2 : n / k2 }; og = ['facteur']; exp = fr(n) + ' ' + x[2] + ' = ' + fr(v) + ' ' + x[3] + '.'; }
  else return null;
  cog = Object.keys(faux); const gen2 = max === 9 && v > 7 ? { m2: v - 2 } : { p2: v + 2 }; Object.assign(faux, { p1: v + 1, m1: v - 1 }, gen2);
  if (max === null) max = Math.max(2, 2 * v);
  // admissible pour la clé k : plafond, nombre visible, ou confusion d'ordre de grandeur entre v/10 et 10v
  const admK = (k, y) => Number.isSafeInteger(y) && y >= 0 && y !== v && (y <= max || (max !== 9 && (vis.includes(y) || (og.includes(k) && y >= v / 10 && y <= 10 * v))));
  const adm = y => Object.keys(faux).some(k => faux[k] === y && admK(k, y));
  return { v, u, faux, cog, max, exp, adm, og, cogAdm: cog.filter(k => admK(k, faux[k])) }; };
const oraC = l => { const c = l.split('|'), [f, q, rep] = c, A = analyse(q); if (!A || c[c.length - 1] !== A.exp) return false;
  if (f === 'N') return c.length === 5 && rep === A.v + A.u && c[3] === '0';
  const ch = [c[3], c[4]], vals = Object.values(A.faux);
  return f === 'Q' && c.length === 6 && rep === String(A.v) && ch[0] !== ch[1] && ch.every(y => /^\d+$/.test(y) && vals.includes(+y) && A.adm(+y))
    && ch.some(y => Math.abs(+y - A.v) <= Math.max(1, A.v / 10))
    && (!A.cogAdm.length || ch.some(y => A.cogAdm.some(k => A.faux[k] === +y))); };
const lignesDe = d => (gen(d).exercices || []).map(e => e.ligne);
const toutes = []; for (const t of tests.filter(t => t.demande)) toutes.push(...lignesDe(t.demande));
out.oracles = { lignes: toutes.length, oracleLot: toutes.filter(l => !oracle(l)).slice(0, 5), oracleClaude: toutes.filter(l => !oraC(l)).slice(0, 5) };
out.sondesRefusees = ['N|Calcule : 3 × 7|22|0|3 × 7 = 22.', 'N|Convertis 3 m en cm.|300|0|3 m = 300 cm.', 'N|Convertis 3 m en cm.|30 cm|0|3 m = 30 cm.',
  'N|Convertis 7 mm en cm.|0 cm|0|7 mm = 0 cm.', 'N|Convertis 30 mm en cm.|3 cm|0|30 mm = 3 cm.', 'N|Convertis 110 mm en cm.|11 cm|0|110 mm = 11 cm.', 'Q|Calcule le double de 4.|8|12|16|4 × 2 = 8.', 'Q|Dans 47, quel est le chiffre des dizaines ?|4|7|10|Dans 47, le chiffre des dizaines est 4.', 'Q|Dans 1234, quel est le chiffre des centaines ?|2|3|1|Dans 1234, le chiffre des centaines est 2.',
  'Q|Dans 1 234, quel est le chiffre des centaines ?|2|3|5|Dans 1 234, le chiffre des centaines est 2.', 'Q|Calcule : 12 − 5|7|8|6|12 − 5 = 7.', 'Q|Calcule : 24 ÷ 12|2|3|1|24 ÷ 12 = 2.',
  'Q|Dans 47, quel est le chiffre des centaines ?|0|1|4|Dans 47, le chiffre des centaines est 0.', 'Q|Calcule : 9 + 8|17|72|9|9 + 8 = 17.',
  'Q|Calcule : 30 + 20|50|600|51|30 + 20 = 50.', 'Q|Calcule : 20 − 18|2|3|38|20 − 18 = 2.', 'Q|Calcule le double de 9.|18|19|180|9 × 2 = 18.',
  // v0.9 : espace des milliers exigé dans la consigne et l'explication des conversions, jamais dans la réponse
  'N|Convertis 1600 mm en cm.|160 cm|0|1600 mm = 160 cm.', 'N|Convertis 1 600 mm en cm.|160 cm|0|1600 mm = 160 cm.', 'N|Convertis 16 00 mm en cm.|160 cm|0|16 00 mm = 160 cm.',
  'N|Convertis 104 m en cm.|10 400 cm|0|104 m = 10 400 cm.', 'N|Convertis 104 m en cm.|10400 cm|0|104 m = 10400 cm.', 'Q|Convertis 104 m en cm.|10 400|1040|104|104 m = 10 400 cm.'].map(l => !oraC(l) && !oracle(l));
// 5. exhaustif : chaque élément du domaine dans chaque format, capacité exacte pour des bornes réduites
const tailleDom = (m, a, b) => { const k = b - a + 1; if (k <= 0) return 0; const I = Array.from({ length: k }, (_, i) => a + i);
  return { pairs: I.filter(x => x % 2 === 0).length, carre: k * k, 'triangulaire-stricte': k * (k - 1) / 2, entiers: k, 'conversion-quatre': 4 * k,
    'nombre-rang': I.reduce((s, x) => s + String(x).length, 0) }[m.capacite] ?? k * (k + 1) / 2; };
out.exhaustif = {}; let ctl = 0;
for (const m of CAT.modeles) for (const f of m.formats) { const lo = m.parametres.min.min, hi = m.parametres.max.max, cap = tailleDom(m, lo, hi);
  const vus = new Set(); let faux = 0, g = 0, refus = 0, doublons = 0;
  for (; g < cap; g++) { const r = gen({ modele: m.id, version: V, format: f, nombre: 1, graine: g }); if (r.statut !== 'candidat') { refus++; continue; }
    for (const e of r.exercices) { ctl++; vus.add(e.parametres.join(',')); if (!oracle(e.ligne) || !oraC(e.ligne)) faux++; } }
  for (let h = 0; h < 300; h++) { const r = gen({ modele: m.id, version: V, format: f, nombre: Math.min(20, cap), graine: 100000 + h * 7919 });
    if (r.statut !== 'candidat') { refus++; continue; } if (new Set(r.exercices.map(e => e.parametres.join())).size !== r.exercices.length) doublons++;
    for (const e of r.exercices) { ctl++; if (!oracle(e.ligne) || !oraC(e.ligne)) faux++; } }
  const cap2 = []; const pas = hi - lo > 60 ? 7 : 1;
  for (let a = lo; a <= hi; a += pas) for (let b = a; b <= Math.min(hi, a + 12); b++) { const k = tailleDom(m, a, b);
    if (!k) { if (gen({ modele: m.id, version: V, format: f, nombre: 1, graine: 1, min: a, max: b }).raison !== 'capacite') cap2.push('vide ' + a + ',' + b); continue; }
    if (k > 20) continue;
    const r = gen({ modele: m.id, version: V, format: f, nombre: k, graine: a * 31 + b, min: a, max: b }); ctl++;
    if (r.statut !== 'candidat' || new Set(r.exercices.map(e => e.ligne)).size !== k || r.exercices.some(e => !oracle(e.ligne) || !oraC(e.ligne))) cap2.push(a + ',' + b + ':' + r.raison);
    if (k < 20 && gen({ modele: m.id, version: V, format: f, nombre: k + 1, graine: 7, min: a, max: b }).raison !== 'capacite') cap2.push('capacité ' + a + ',' + b); }
  out.exhaustif[m.id + '/' + f] = { domaine: cap, couverts: vus.size, refus, faux, doublons, ecartsCapacite: cap2.slice(0, 5) }; }
out.exhaustif.controles = ctl;
// 6. graines voisines (première consigne et suite de 5)
out.grainesVoisines = {};
for (const m of CAT.modeles) { const prem = g => gen({ modele: m.id, version: V, format: 'N', nombre: 5, graine: g }).exercices;
  const w = base => { const e = Array.from({ length: 100 }, (_, i) => prem(base + i)); return [new Set(e.map(x => x[0].ligne)).size, new Set(e.map(x => x.map(y => y.ligne).join())).size]; };
  out.grainesVoisines[m.id] = { capacite: tailleDom(m, m.parametres.min.min, m.parametres.max.max), '0-99': w(0), '1000-1099': w(1000) }; }
// 7. classes (seul le premier paramètre borné pour chiffre et conversion)
const cl = { acceptees: 0, ecarts: [] }, unSeul = m => ['nombre-rang', 'conversion-quatre'].includes(m.capacite);
for (const m of CAT.modeles) { for (const c of m.classes) { const k = Math.min(20, tailleDom(m, c.min, c.max));
    const r = gen({ modele: m.id, version: V, format: 'N', nombre: k, graine: 11, classe: c.classe });
    const dans = r.statut === 'candidat' && r.exercices.length === k && r.exercices.every(e => (unSeul(m) ? e.parametres.slice(0, 1) : e.parametres).every(p => p >= c.min && p <= c.max));
    if (dans) cl.acceptees++; else cl.ecarts.push(m.id + '/' + c.classe + ':' + r.raison);
    if (!c.justification) cl.ecarts.push('justification ' + m.id + '/' + c.classe);
    if (gen({ modele: m.id, version: V, format: 'N', nombre: 1, graine: 11, classe: c.classe, min: m.parametres.min.min, max: m.parametres.max.max }).statut !== 'candidat') cl.ecarts.push('explicite ' + m.id + '/' + c.classe);
    if (gen({ modele: m.id, version: V, format: 'N', nombre: 1, graine: 11, classe: c.classe, max: m.parametres.max.max + 1 }).raison !== 'bornes') cl.ecarts.push('hors domaine ' + m.id); }
  for (const c of ['CP', 'CE1', 'CE2', 'CM1', 'CM2', '6e', 'ce1', ''].filter(c => !m.classes.some(x => x.classe === c)))
    if (gen({ modele: m.id, version: V, format: 'N', nombre: 1, graine: 11, classe: c }).raison !== 'classe') cl.ecarts.push('refus ' + m.id + '/' + c); }
cl.tableau = Object.fromEntries(CAT.modeles.map(m => [m.id, m.classes.map(c => c.classe + ' ' + c.min + '-' + c.max + ' « ' + c.justification + ' »').join(' ; ')]));
out.classes = cl;
// 8. une seule source, enums, empreinte
out.identite = { catalogue: JSON.stringify(CAT) === JSON.stringify(MODELES), schema: JSON.stringify(SCH) === JSON.stringify(SCHEMA), fichierValide: valide(MODELES) };
out.enumDoublons = enumsDoublons(SCHEMA);
const sha = createHash('sha256').update(readFileSync(join(R, 'docs', 'connaissances', 'referentiel.json'))).digest('hex');
out.referentielSha = { depot: sha, codeGs: INST.referentiel, egal: sha === INST.referentiel, catalogue: INST.catalogue };
// 9. distracteurs : part des QCM montrant au moins une confusion « cognitive » (non générique ±1/+2), par modèle ;
// variété : part de chaque confusion parmi les QCM où au moins deux valeurs cognitives distinctes sont admissibles ;
// mauvais facteur par sens parmi les QCM où il est entier (dénominateur de la demande 006 § 1)
const st = {};
for (const m of CAT.modeles) { const s = st[m.id] = { qcm: 0, admissible: 0, avecCognitive: 0, deuxGeneriques: 0, nommes: {}, deuxAdm: 0, nommesDeuxAdm: {}, parSens: {} };
  for (let g = 0; g < 300; g++) for (const e of gen({ modele: m.id, version: V, format: 'Q', nombre: 5, graine: g }).exercices || []) {
    const c = e.ligne.split('|'), A = analyse(c[1]); s.qcm++; const ch = [+c[3], +c[4]];
    // une valeur commune à plusieurs clés : chacune est comptée (alias), une fois par QCM
    const noms = [...new Set(ch.flatMap(y => Object.keys(A.faux).filter(k => A.faux[k] === y)))];
    noms.forEach(k => s.nommes[k] = (s.nommes[k] || 0) + 1);
    const deux = new Set(A.cogAdm.map(k => A.faux[k])).size >= 2;
    if (deux) { s.deuxAdm++; noms.filter(k => A.cog.includes(k)).forEach(k => s.nommesDeuxAdm[k] = (s.nommesDeuxAdm[k] || 0) + 1); }
    const sens = (c[1].match(/ (m|cm|mm) en (m|cm|mm)\./) || []).slice(1).join('→'), ps = sens && (s.parSens[sens] = s.parSens[sens] || { qcm: 0, facteurEntier: 0, facteurMontre: 0, oubli: 0 });
    const avec = noms.some(k => A.cog.includes(k)); if (A.cogAdm.length) s.admissible++;
    if (ps) { ps.qcm++; if (Number.isInteger(A.faux.facteur)) { ps.facteurEntier++; if (ch.includes(A.faux.facteur)) ps.facteurMontre++; } if (ch.includes(A.faux.oubli)) ps.oubli++; }
    if (avec) s.avecCognitive++; else s.deuxGeneriques++; }
  s.partSurAdmissibles = (100 * s.avecCognitive / s.admissible).toFixed(2) + ' %';
  s.maxDeuxAdm = s.deuxAdm ? Object.entries(s.nommesDeuxAdm).map(([k, n]) => [k, +(100 * n / s.deuxAdm).toFixed(2)]).sort((x, y) => y[1] - x[1])[0] : null;
  for (const k in s.parSens) { const ps = s.parSens[k]; ps.partFacteur = (100 * ps.facteurMontre / ps.facteurEntier).toFixed(2) + ' %'; } }
out.distracteurs = st;
out.variete = Object.fromEntries(Object.entries(st).map(([k, s]) => [k, { deuxAdmissibles: s.deuxAdm + '/' + s.qcm, max: s.maxDeuxAdm, plus70: !!(s.maxDeuxAdm && s.maxDeuxAdm[1] > 70) }]));
// 10. vrai parseur, contrôles de création et SQLQ
const construire = G('construireQuiz_');
// v0.9 : les Q passent par le vrai adaptateur de la page Ajouter (ligneMaths : exp= exigé par l'importateur depuis l'activation)
const pageAj = lire(join(R, 'build', 'lib', 'page-ajouter.html'));
const ligneMaths = new Function(pageAj.slice(pageAj.indexOf('function ligneMaths('), pageAj.indexOf('    preparer.onclick')) + ';return ligneMaths')();
const quizDe = l => 'T|Essai SQGE|x|maths|🧪|🔬\n' + l.map(x => ligneMaths({ ligne: x })).join('\n');
const parTest = [], constats = {}, exConstats = {}, ecarts = [];
for (const t of tests.filter(t => t.demande && t.attendu.statut === 'candidat' && t.attendu.lignes.length === 10)) {
  const q = construire(quizDe(t.attendu.lignes)); parTest.push([t.id, q.nb, q.jouables]);
  if (q.nb !== 10 || (q.avert || []).length) ecarts.push(t.id + ' nb=' + q.nb + ' ' + JSON.stringify(q.avert || q.erreur));
  (q.sqlq && q.sqlq.constats || []).forEach(x => { constats[x.id] = (constats[x.id] || 0) + 1; exConstats[x.id] = exConstats[x.id] || x; }); }
out.parseur = { quiz: parTest.length, tousA10: !ecarts.length, ecarts: ecarts.slice(0, 5), jouablesMin: Math.min(...parTest.map(x => x[2] ?? 10)) };
out.sqlqConstats = constats; out.sqlqExemples = exConstats;
// 11. vraie correction : N rectangles et conversions rendus par le parseur, puis MoteurQuiz.comparer
const noop = () => {}, el = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : el, apply: () => el, construct: () => el });
const cm = { console, setTimeout, clearTimeout, localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, navigator: { userAgent: 'node' }, document: el, location: { href: 'about:blank', search: '' }, addEventListener: noop };
cm.window = cm; vm.createContext(cm); vm.runInContext(moteur, cm);
const nU = [...new Set(toutes.filter(l => /^N\|(Quel(le)? est (le périmètre|l’aire)|Convertis)/.test(l)))];
const parU = u => nU.filter(l => l.split('|')[2].endsWith(' ' + u)).slice(0, 15);
// v0.9 : + 15 conversions dont la consigne porte l'espace des milliers, et le cas témoin « Convertis 1 600 mm en cm. »
const groupees = nU.filter(l => /^N\|Convertis \d{1,3} \d{3} /.test(l)).slice(0, 15);
const temoin = 'N|Convertis 1 600 mm en cm.|160 cm|0|1 600 mm = 160 cm.';
const qr = construire(quizDe([...new Set([...['cm', 'cm²', 'm', 'mm'].flatMap(parU), ...groupees, temoin])]));
const qsR = JSON.parse(qr.html.match(/"questions":\s*(\[.*?\])\s*[,}]/s)[1]);
const corr = { questions: qsR.length, parUnite: {}, sansUnite: 0, ecarts: [] };
const AUTRES = { cm: ['m', 'mm', 'cm²'], 'cm²': ['cm', 'm'], m: ['cm', 'mm'], mm: ['cm', 'm'] };
for (const q of qsR) { const u = q.unit, v = q.a, Q = Object.assign({ mat: 'maths', langue: 'fr-FR' }, q);
  if (!u) { corr.sansUnite++; continue; } corr.parUnite[u] = (corr.parUnite[u] || 0) + 1;
  const att = { [v]: 1, [v + ' ' + u]: 1, [v + u]: 1, [(+v + 1) + ' ' + u]: 0 }; for (const w of AUTRES[u]) att[v + ' ' + w] = 0;
  for (const [s, b] of Object.entries(att)) if (cm.MoteurQuiz.comparer([String(v)], s, Q) !== b) corr.ecarts.push(q.q.slice(0, 40) + ' a=' + v + ' « ' + s + ' » attendu ' + b); }
corr.groupees = groupees.length; const qt = qsR.find(q => q.q === 'Convertis 1 600 mm en cm.');
corr.temoin = !!qt && qt.a === 160 && qt.unit === 'cm' && qt.tol === 0 && ['160', '160 cm', '160cm'].every(s => cm.MoteurQuiz.comparer(['160'], s, Object.assign({ mat: 'maths', langue: 'fr-FR' }, qt)))
  && !cm.MoteurQuiz.comparer(['160'], '160 mm', Object.assign({ mat: 'maths', langue: 'fr-FR' }, qt)) && !qr.avert.length;
out.correction = corr;
// 12. référentiel SQKE côté navigateur
const html = lire(join(R, 'src', 'page-ajouter.html')); let src = html.slice(html.indexOf('function ecartsReferentiel(quiz, ref) {')); src = src.slice(0, src.indexOf('\n  }\n') + 4);
const ecartsRef = new Function(src + '\nreturn ecartsReferentiel;')(), REF = JSON.parse(lire(join(R, 'docs', 'connaissances', 'referentiel.json')));
let signal = 0; const exSig = [];
for (const t of tests.filter(t => t.demande && t.attendu.statut === 'candidat')) { const r = ecartsRef(quizDe(t.attendu.lignes), REF) || [];
  signal += r.length; if (r.length && exSig.length < 3) exSig.push(r[0]); }
out.referentielSQKE = { signalements: signal, exemples: exSig };
// 13. invariants : rectangles stricts, QCM sans unité, choix ≥ 0
out.rectanglesNonStricts = toutes.filter(l => { const x = l.match(/longueur (\d+) cm et de largeur (\d+) cm/); return x && +x[1] <= +x[2]; }).length;
out.qcmAvecUnite = toutes.filter(l => /^Q\|/.test(l) && l.split('|').slice(2, 5).some(x => !/^\d+$/.test(x))).length;
// 14. invariant de cardinalité : longueur de sqgeLeurres_ constante par modèle (le lot ne vérifie qu'un appel témoin),
// et catalogue de référence désaligné (règle en trop / en moins) refusé à la construction
const longueurs = {};
for (const m of CAT.modeles) { const L = new Set(); for (let a = 2; a <= 120; a += 3) for (let b = 0; b <= 12; b++) for (const v of [0, 1, 2, 9, 50, 999]) { try { L.add(leurres(m.id, a, b, v).length); } catch (e) { L.add('e'); } }
  longueurs[m.id] = [...L].join() + ' / ' + m.distracteurs.length; }
out.cardinalite = longueurs;
const mut = f => { const c = JSON.parse(JSON.stringify(MODELES)); f(c.modeles[0].distracteurs); return construit(c); };
out.constructionDesalignee = { reference: construit(MODELES), regleEnTrop: mut(d => d.push('facteur-errone')), regleEnMoins: mut(d => d.pop()) };
console.log(JSON.stringify(out, null, 1));
