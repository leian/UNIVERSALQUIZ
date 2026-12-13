// Recette de Claude du lot SQGE-009 v0.9, mesures (hors tests/test.mjs) : recette-008 rejouée sur la version 9.
// Le lot ne change que la typographie des conversions (espace des milliers dans la consigne et l'explication) : les
// mesures par classe recalculées avec l'analyse indépendante de Claude (conversion lue avec l'espace des milliers, exigée
// exacte) doivent rester celles du dossier 008 (44 classes, 16 sens, seuils 007) ; l'échantillon 008 régénéré ne doit
// différer que par cette espace, sur un nombre de lignes compté ; empreintes des fichiers intégrés.
// Usage : node construire.mjs && node tests/sqge/recette-009-mesures.mjs connaissances/sqge/A-REPRENDRE-008.md connaissances/sqge/echantillon-008.md (≈ 10 s)
// CC BY-NC 4.0 — SoccaQuiz (leian).
import { readFileSync } from 'fs'; import vm from 'vm'; import { execFileSync } from 'child_process';
import { join, dirname } from 'path'; import { fileURLToPath } from 'url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), S = join(R, 'connaissances', 'sqge');
const lire = f => readFileSync(f, 'utf8');
const V = 9;
const ctx = { console }; vm.createContext(ctx); vm.runInContext(lire(join(R, 'build', 'Code.gs')), ctx);
const G = n => vm.runInContext(n, ctx);
const sqgeGenerer = G('sqgeGenerer_'), CAT = G('SQGE_CATALOGUE_');
const moteur = lire(join(R, 'moteur', 'commun', 'moteur-quiz.js'));
const blocR = moteur.slice(moteur.indexOf('/*R-DEBUT*/'), moteur.indexOf('/*R-FIN*/'));
const exerciceR = new Function(blocR + '\nreturn exerciceR_;')();
const gen = d => sqgeGenerer(d, exerciceR);
const out = {};
// 0. empreintes git des fichiers que le lot dit avoir exécutés
const h = f => execFileSync('git', ['hash-object', join(R, f)]).toString().trim();
const ATT = { 'src/sqge.js': '33d9f74fecce62af7c0d39d10282c7230e78dd34', 'connaissances/sqge/modeles-009.json': '47cb1af8fdaf0b646f48655c32f114ada83df5e7',
  'connaissances/sqge/schema-modeles-009.json': 'c0f1b1555a66e65f8d51eec630e86e3299f866e7', 'connaissances/sqge/oracle-009.mjs': '9663b845a56c767febfc55527e9b778762be12a0',
  'docs/connaissances/referentiel.json': 'a1c24bcb7e652c9dcaf76c7f05f16bb9f84a909f' };
out.empreintes = Object.fromEntries(Object.entries(ATT).map(([f, x]) => [f, h(f) === x]));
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
// noms du lot ↔ clés de l'analyse de Claude (générique ±2 fusionné : le lot n'en garde qu'un)
const NOMS = { 'maths-multiplication': { addition: 'add', 'table-suivante': 'suiv', 'table-precedente': 'prec' },
  'maths-perimetre-rectangle': { 'demi-perimetre': 'demi', aire: 'aire', 'oubli-un-cote': 'oubli' },
  'maths-aire-rectangle': { perimetre: 'perim', 'demi-perimetre': 'demi', 'cote-supplementaire': 'cote' },
  'maths-fraction-moitie': { 'nombre-lui-meme': 'lui', double: 'double', 'moitie-voisin-pair': 'voisin' },
  'maths-addition': { 'multiplication-au-lieu-addition': 'mult', 'oubli-un-terme': 'oubli', 'double-premier-terme': 'double', 'addition-voisine': 'p1' },
  'maths-soustraction': { 'addition-au-lieu-soustraction': 'add', 'oubli-soustraire': 'oubli', 'soustraction-voisine': 'p1' },
  'maths-division': { 'dividende-conserve': 'dividende', 'diviseur-confondu': 'diviseur', 'quotient-voisin-superieur': 'p1', 'quotient-voisin-inferieur': 'm1' },
  'maths-chiffre': { 'chiffre-rang-voisin': 'rangAuDessus', 'chiffre-autre-rang-voisin': 'rangAuDessous', 'chiffre-plus-un': 'p1', 'chiffre-moins-un': 'm1', 'chiffre-deux-ecarts': 'd2' },
  'maths-double': { 'nombre-lui-meme': 'lui', 'triple-au-lieu-double': 'triple' },
  'maths-conversion-longueur': { 'conversion-oubliee': 'oubli', 'facteur-errone': 'facteur' } };
const GEN = { 'voisin-plus-un': 'p1', 'voisin-moins-un': 'm1', 'voisin-plus-deux': 'd2' };
// 1. mesures par classe (300 graines × 5 QCM, demande classe sans min/max), et par sens pour la conversion
const nombres = s => (s.match(/\d+(?: \d{3})*/g) || []).map(x => +x.replace(/ /g, ''));
const mesure = (m, classe) => { const s = { qcm: 0, n: {}, deux: 0, nDeux: {}, imp: [Infinity, -Infinity], rep: [Infinity, -Infinity], sens: {}, horsBornes: 0 };
  const cl = m.classes.find(c => c.classe === classe);
  for (let g = 0; g < 300; g++) for (const e of gen({ modele: m.id, version: V, format: 'Q', nombre: 5, graine: g, classe }).exercices || []) {
    const c = e.ligne.split('|'), A = analyse(c[1]); s.qcm++; const ch = [+c[3], +c[4]];
    const p0 = e.parametres[0]; if (p0 < cl.min || p0 > cl.max) s.horsBornes++;
    const F = Object.assign({}, A.faux); if ('p2' in F || 'm2' in F) { F.d2 = F.p2 ?? F.m2; delete F.p2; delete F.m2; }
    const noms = [...new Set(ch.flatMap(y => Object.keys(F).filter(k => F[k] === y)))];
    noms.forEach(k => s.n[k] = (s.n[k] || 0) + 1);
    // moitié : le lot range « moitie-voisin-pair » (= v + 1) parmi les voisins génériques, pas parmi les structures
    const cog = m.id === 'maths-fraction-moitie' ? A.cog.filter(k => k !== 'voisin') : A.cog, cogAdm = A.cogAdm.filter(k => cog.includes(k));
    const deux = new Set(cogAdm.map(k => A.faux[k])).size >= 2;
    if (deux) { s.deux++; noms.filter(k => cog.includes(k)).forEach(k => s.nDeux[k] = (s.nDeux[k] || 0) + 1); }
    for (const x of nombres(c[1])) { s.imp[0] = Math.min(s.imp[0], x); s.imp[1] = Math.max(s.imp[1], x); }
    s.rep[0] = Math.min(s.rep[0], A.v); s.rep[1] = Math.max(s.rep[1], A.v);
    const sens = (c[1].match(/ (m|cm|mm) en (m|cm|mm)\./) || []).slice(1).join('→');
    if (sens) { const p = s.sens[sens] = s.sens[sens] || { qcm: 0, fe: 0, fm: 0, oubli: 0 }; p.qcm++;
      if (Number.isInteger(A.faux.facteur)) { p.fe++; if (ch.includes(A.faux.facteur)) p.fm++; } if (ch.includes(A.faux.oubli)) p.oubli++; } }
  s.max = s.deux ? Object.entries(s.nDeux).sort((x, y) => y[1] - x[1])[0].map((x, i) => i ? +(100 * x / s.deux).toFixed(2) : x) : null;
  return s; };
// tableaux du lot
const AR = lire(process.argv[2]), lot = {}, lotSens = {};
let mod = null;
for (const l of AR.split('\n')) { const t = l.match(/^### (maths-[\w-]+)/); if (t) { mod = t[1]; continue; } if (/^## Conversions/.test(l)) mod = 'SENS';
  const c = l.split('|').map(x => x.trim()); if (c.length < 10 || !/^(CE1|CE2|CM1|CM2|6e)$/.test(c[1])) continue;
  if (mod === 'SENS') lotSens[c[1] + ' ' + c[2]] = { qcm: +c[3], imp: c[4], rep: c[5], deux: +c[7], facteur: c[8].split(' ')[0], oubli: c[9].split(' ')[0], max: c[11], ecart: c[12] };
  else (lot[mod] = lot[mod] || {})[c[1]] = { bornes: c[2], qcm: +c[3], imp: c[4], rep: c[5], deux: +c[7], conf: Object.fromEntries(c[8].split(' ; ').map(x => { const y = x.match(/^([\w-]+): (\d+)/); return [y[1], +y[2]]; })), max: c[9], ecart: c[10] }; }
const ecarts = [], seuils = [], parClasse = {}, mm = x => x[0] + '–' + x[1];
for (const m of CAT.modeles) for (const c of m.classes) { const s = mesure(m, c.classe), L = (lot[m.id] || {})[c.classe], k = m.id + '/' + c.classe;
  parClasse[k] = { qcm: s.qcm, imp: mm(s.imp), rep: mm(s.rep), deux: s.deux, max: s.max, conf: s.n };
  if (s.horsBornes) ecarts.push(k + ' paramètre hors bornes ×' + s.horsBornes);
  if (!L) { ecarts.push(k + ' absent du lot'); continue; }
  if (L.bornes !== c.min + '–' + c.max) ecarts.push(k + ' bornes ' + L.bornes + ' ≠ ' + c.min + '–' + c.max);
  if (L.qcm !== s.qcm) ecarts.push(k + ' qcm'); if (L.imp !== mm(s.imp)) ecarts.push(k + ' imprimés ' + L.imp + ' ≠ ' + mm(s.imp));
  if (L.rep !== mm(s.rep)) ecarts.push(k + ' réponses ' + L.rep + ' ≠ ' + mm(s.rep)); if (L.deux !== s.deux) ecarts.push(k + ' ≥2 ' + L.deux + ' ≠ ' + s.deux);
  // chiffre : le lot compte « rang voisin » (le seul voisin, ou le premier) et « autre rang voisin » (le second) ;
  // Claude compte rang au-dessus / au-dessous : seule la somme est comparable
  if (m.id === 'maths-chiffre') { const a = L.conf['chiffre-rang-voisin'] + L.conf['chiffre-autre-rang-voisin'], b = (s.n.rangAuDessus || 0) + (s.n.rangAuDessous || 0);
    if (a !== b) ecarts.push(k + ' rangs voisins ' + a + ' ≠ ' + b); delete L.conf['chiffre-rang-voisin']; delete L.conf['chiffre-autre-rang-voisin']; }
  for (const [nom, n] of Object.entries(L.conf)) { const cle = NOMS[m.id][nom] || GEN[nom]; if ((s.n[cle] || 0) !== n) ecarts.push(k + ' ' + nom + ' ' + n + ' ≠ ' + (s.n[cle] || 0)); }
  if (!s.max && !L.max.startsWith('—')) ecarts.push(k + ' max ' + L.max + ' ≠ —');
  if (s.max && !L.max.includes(s.max[1].toFixed(2))) ecarts.push(k + ' max ' + L.max + ' ≠ ' + s.max.join(' '));
  // seuils 007 : aucune confusion structurelle > 70 % parmi les QCM à deux valeurs admissibles (hors moitié, exception de Yan)
  if (s.max && s.max[1] > 70 && m.id !== 'maths-fraction-moitie') seuils.push(k + ' variété ' + s.max.join(' '));
  for (const [sens, p] of Object.entries(s.sens)) { const ks = c.classe + ' ' + sens, Ls = lotSens[ks];
    const fac = 100 * p.fm / p.fe, oub = 100 * p.oubli / p.qcm;
    if (fac < 40) seuils.push(ks + ' facteur ' + fac.toFixed(2)); if (sens === 'mm→cm' && oub > 70) seuils.push(ks + ' oubli ' + oub.toFixed(2));
    if (!Ls) { ecarts.push(ks + ' absent du lot'); continue; }
    if (Ls.qcm !== p.qcm || Ls.facteur !== p.fm + '/' + p.fe || Ls.oubli !== p.oubli + '/' + p.qcm) ecarts.push(ks + ' lot ' + JSON.stringify(Ls) + ' Claude ' + JSON.stringify(p));
    (parClasse[k].sens = parClasse[k].sens || {})[sens] = p.fm + '/' + p.fe + ' facteur (' + fac.toFixed(2) + ' %), oubli ' + p.oubli + '/' + p.qcm + ' (' + oub.toFixed(2) + ' %)'; } }
out.mesuresParClasse = { associations: Object.keys(parClasse).length, lignesLot: Object.values(lot).reduce((a, x) => a + Object.keys(x).length, 0), sensLot: Object.keys(lotSens).length, ecarts, seuilsNonTenus: seuils };
out.moitie = Object.fromEntries(Object.entries(parClasse).filter(([k]) => k.startsWith('maths-fraction-moitie')).map(([k, v]) => [k, 'lui ' + (v.conf.lui || 0) + '/' + v.qcm]));
out.maxVarieteHorsMoitie = Object.entries(parClasse).filter(([k, v]) => v.max && !k.startsWith('maths-fraction-moitie')).sort((a, b) => b[1].max[1] - a[1].max[1])[0].flat().slice(0, 1).concat(Object.entries(parClasse).filter(([k, v]) => v.max && !k.startsWith('maths-fraction-moitie')).sort((a, b) => b[1].max[1] - a[1].max[1])[0][1].max);
// 2. échantillon : chaque bloc régénéré (Q graine 42 × 3, N graine 314159 × 2, demande classe), lignes identiques une fois
// l'espace des milliers retirée des seules lignes de conversion (lignes ainsi modifiées comptées) ; chaque ligne v0.9 passe l'oracle de Claude ; réponses rondes (multiples de 10) comptées pour la relecture de Yan
const EC = lire(process.argv[3]), blocs = [...EC.matchAll(/## (maths-[\w-]+) — (\w+)\n\nGraines : Q = 42 \(nombre 3\), N = 314159 \(nombre 2\)\.\n\n```text\n([\s\S]*?)```/g)];
const ech = { blocs: blocs.length, attendus: CAT.modeles.reduce((a, m) => a + m.classes.length, 0), differents: [], oracleClaude: [], lignes: 0, typographie: [] };
const v07 = x => /^[QN]\|Convertis /.test(x) ? x.replace(/(\d) (?=\d{3}(?!\d))/g, '$1') : x;
for (const [, m, c, txt] of blocs) { const l = txt.trim().split('\n');
  const att = [...gen({ modele: m, version: V, format: 'Q', nombre: 3, graine: 42, classe: c }).exercices, ...gen({ modele: m, version: V, format: 'N', nombre: 2, graine: 314159, classe: c }).exercices].map(e => e.ligne);
  ech.lignes += l.length; if (l.join('\n') !== att.map(v07).join('\n')) ech.differents.push(m + '/' + c);
  att.forEach((x, i) => { if (x !== l[i]) ech.typographie.push(l[i] + '  →  ' + x); });
  att.filter(x => !oraC(x)).forEach(x => ech.oracleClaude.push(x)); }
out.echantillon = ech;
// réponses rondes de la conversion mm→cm par classe (constat du lot : 8 coefficients sur 10 → multiple de 10 cm)
const conv = CAT.modeles.find(m => m.id === 'maths-conversion-longueur');
out.mmcmRondes = Object.fromEntries(conv.classes.map(c => { let n = 0, r = 0; for (let g = 0; g < 300; g++) for (const e of gen({ modele: conv.id, version: V, format: 'Q', nombre: 5, graine: g, classe: c.classe }).exercices) {
  const x = e.ligne.match(/^Q\|Convertis ([\d ]+) mm en cm\.\|(\d+)\|/); if (x) { n++; if (+x[2] % 10 === 0) r++; } } return [c.classe, r + '/' + n + ' (' + (100 * r / n).toFixed(1) + ' %)']; }));
console.log(JSON.stringify(out, null, 1));

// Dossier 008 figé (8 lignes de l'échantillon ne diffèrent que par l'espace des milliers, décompte du lot 009) : un écart doit être détectable par le code de sortie.
const mesures = out.mesuresParClasse;
if (!Object.values(out.empreintes).every(Boolean) ||
    mesures.associations !== 44 || mesures.lignesLot !== 44 || mesures.sensLot !== 16 ||
    mesures.ecarts.length || mesures.seuilsNonTenus.length ||
    ech.blocs !== 44 || ech.attendus !== 44 || ech.lignes !== 220 ||
    ech.differents.length || ech.oracleClaude.length || ech.typographie.length !== 8) process.exitCode = 1;
