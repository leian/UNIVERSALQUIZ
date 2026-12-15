// SQLQ : qualité de la langue des questions, en observation (src/sqlq.js, connaissances/sqlq/). Sans navigateur.
// Lot 001 de ChatGPT (91 cas), validation des règles, protection des formules / langues / citations,
// adaptateur sur le vrai parseur (build/Code.gs), corpus annoté, quiz de la bibliothèque, durée.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ICI = dirname(fileURLToPath(import.meta.url)), RACINE = join(ICI, '..'), DS = join(RACINE, 'connaissances', 'sqlq');
let echecs = 0;
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if (!c) echecs++; };
const lire = f => JSON.parse(readFileSync(join(DS, f), 'utf8'));
// SQLQ-012 : comme au build, le référentiel SQKE (docs/connaissances/referentiel.json) remplace le marqueur /*__SQLQ_REF12__*/null
const REF12 = JSON.parse(readFileSync(join(RACINE, 'docs', 'connaissances', 'referentiel.json'), 'utf8'));
const moteurAvec = ref => new Function(readFileSync(join(RACINE, 'src', 'sqlq.js'), 'utf8').replace('/*__SQLQ_REF12__*/null', () => JSON.stringify(ref)) + '\nreturn { sqlqDernieres_, sqlqRegles_, sqlqInspecter_, sqlqAdapter_, sqlqMasque_, sqlqRationnel_, SQLQ_STRUCT_, sqkRef12_, sqkQuestionCle12_, sqkFactCle12_ };')();
const S = moteurAvec(REF12);
const brutes = readdirSync(DS).filter(f => /^regles-\d{3}\.json$/.test(f)).sort().flatMap(lire);
const R0 = S.sqlqRegles_(brutes, S.SQLQ_STRUCT_);
const R = S.sqlqRegles_(S.sqlqDernieres_(brutes), S.SQLQ_STRUCT_);
ok(R.erreurs.length === 0 && R.regles.length === 167, 'règles SQLQ-001 à 014 : 167 acceptées par le schéma strict — ' + R.erreurs.join(' ; '));
const versions2 = ['exp-010','ora-001','sqk-001','sqk-002','sqk-003'];
ok(R0.erreurs.length === versions2.length && versions2.every(id =>
  R0.erreurs.includes(id + ' : id en double') && R.regles.filter(r => r.id === id && r.v === 2).length === 1),
  'Les cinq règles révisées remplacent leur v1 sans doublon actif');

// 1. recette du lot (règle par règle) : regex sur le champ visé, structurées sur l'objet de l'adaptateur
const ids = (p, regles = R.regles) => S.sqlqInspecter_(p, regles).map(c => c.id);
const tests = lire('tests-001.json'), struct = lire('tests-structures-001.json');
const ko = tests.filter(t => { const r = R.regles.find(x => x.id === t.rule_id), p = r.champ === 'answer' ? { type: 'Q', question: 'Quelle est la couleur du ciel ?', answer: t.text, choices: [t.text, 'x'] } : { type: 'S', question: t.text, answer: 'x' };
  return ids(p, [r]).includes(t.rule_id) !== t.expected; }).map(t => t.id);
ok(ko.length === 0, `lot 001 : ${tests.length} cas regex conformes — ` + ko.join(' '));
const ko2 = struct.filter(t => JSON.stringify(ids(t.question).sort()) !== JSON.stringify(t.expected.slice().sort())).map(t => t.id + ':' + ids(t.question).join(','));
ok(ko2.length === 0, `lot 001 : ${struct.length} cas structurés conformes — ` + ko2.join(' '));
const IDS2 = lire('regles-002.json').map(r => r.id), R2 = R.regles.filter(r => IDS2.includes(r.id)), struct2 = lire('tests-structures-002.json');
ok(R2.length === 16 && lire('tests-002.json').length === 0, 'lot 002 : 16 règles structurées, aucune regex');
const ko3 = struct2.filter(t => JSON.stringify(ids(Object.assign({}, t.question), R2).sort()) !== JSON.stringify(t.expected.slice().sort())).map(t => t.id + ':' + ids(Object.assign({}, t.question), R2).join(','));
ok(ko3.length === 0, `lot 002 : ${struct2.length} cas structurés conformes — ` + ko3.join(' '));
const R3 = R.regles.filter(r => /^agr-00[1-8]$/.test(r.id)), struct3 = lire('tests-structures-003.json');
ok(R3.length === 8 && lire('tests-003.json').length === 0, 'lot 003 : 8 règles structurées, aucune regex');
const ko4 = struct3.filter(t => JSON.stringify(ids(Object.assign({}, t.question), R3).sort()) !== JSON.stringify(t.expected.slice().sort())).map(t => t.id + ':' + ids(Object.assign({}, t.question), R3).join(','));
ok(ko4.length === 0, `lot 003 : ${struct3.length} cas structurés conformes — ` + ko4.join(' '));
const IDS4 = lire('regles-004.json').map(r => r.id), R4 = R.regles.filter(r => IDS4.includes(r.id)), struct4 = lire('tests-structures-004.json');
ok(R4.length === 16 && lire('tests-004.json').length === 0, 'lot 004 : 16 règles structurées, aucune regex');
const ko5 = struct4.filter(t => JSON.stringify(ids(Object.assign({}, t.question), R4).sort()) !== JSON.stringify(t.expected.slice().sort())).map(t => t.id + ':' + ids(Object.assign({}, t.question), R4).join(','));
ok(ko5.length === 0, `lot 004 : ${struct4.length} cas structurés conformes — ` + ko5.join(' '));
const IDS5 = lire('regles-005.json').map(r => r.id), R5 = R.regles.filter(r => IDS5.includes(r.id)), struct5 = lire('tests-structures-005.json');
ok(R5.length === 12 && lire('tests-005.json').length === 0, 'lot 005 : 12 règles structurées, aucune regex');
const ko6 = struct5.filter(t => JSON.stringify(ids(Object.assign({}, t.question), R5).sort()) !== JSON.stringify(t.expected.slice().sort())).map(t => t.id + ':' + ids(Object.assign({}, t.question), R5).join(','));
ok(ko6.length === 0, `lot 005 : ${struct5.length} cas structurés conformes — ` + ko6.join(' '));
const u5 = (a) => ids({ type: 'Q', question: 'Quelle unité de longueur utilise-t-on ?', answer: a, choices: [a, 'x'], matiere: 'maths' }, R5);
ok(u5('t').includes('sem-007') && !u5('T').length && u5('L').includes('sem-007') && !u5('M').length && !u5('année-lumière').length && !u5('m').length, 'lot 005 : casse des symboles (t tonne, T refusé, L litre, M refusé), terme inconnu jamais classé');
const IDS6 = lire('regles-006.json').map(r => r.id), R6 = R.regles.filter(r => IDS6.includes(r.id)), struct6 = lire('tests-structures-006.json');
ok(R6.length === 22 && lire('tests-006.json').length === 0, 'lot 006 v1.1 : 22 règles structurées, aucune regex');
const ko7 = struct6.filter(t => JSON.stringify(ids(Object.assign({}, t.question), R6).sort()) !== JSON.stringify(t.expected.slice().sort())).map(t => t.id + ':' + ids(Object.assign({}, t.question), R6).join(','));
ok(ko7.length === 0, `lot 006 : ${struct6.length} cas structurés conformes — ` + ko7.join(' '));
const IDS7 = lire('regles-007.json').map(r => r.id), R7 = R.regles.filter(r => IDS7.includes(r.id)), struct7 = lire('tests-structures-007.json');
ok(R7.length === 10 && lire('tests-007.json').length === 0, 'lot 007 : 10 règles structurées, aucune regex');
const ko8 = struct7.filter(t => JSON.stringify(ids(Object.assign({}, t.question), R7).sort()) !== JSON.stringify(t.expected.slice().sort())).map(t => t.id + ':' + ids(Object.assign({}, t.question), R7).join(','));
ok(ko8.length === 0, `lot 007 : ${struct7.length} cas structurés conformes — ` + ko8.join(' '));
const IDS8 = lire('regles-008.json').map(r => r.id), R8 = R.regles.filter(r => IDS8.includes(r.id)), struct8 = lire('tests-structures-008.json');
ok(R8.length === 11 && lire('tests-008.json').length === 0, 'lot 008 : 10 règles nouvelles + exp-010 v2, structurées, aucune regex');
const ko9 = struct8.filter(t => JSON.stringify(ids(Object.assign({}, t.question), R8).sort()) !== JSON.stringify(t.expected.slice().sort())).map(t => t.id + ':' + ids(Object.assign({}, t.question), R8).join(','));
ok(ko9.length === 0, `lot 008 : ${struct8.length} cas structurés conformes — ` + ko9.join(' '));
const IDS9 = lire('regles-009.json').map(r => r.id), R9 = R.regles.filter(r => IDS9.includes(r.id)), struct9 = lire('tests-structures-009.json');
ok(R9.length === 16 && lire('tests-009.json').length === 0, 'lot 009 : 16 règles G, A, C, O, X structurées, aucune regex');
const ko10 = struct9.filter(t => JSON.stringify(ids(Object.assign({}, t.question), R9).sort()) !== JSON.stringify(t.expected.slice().sort())).map(t => t.id + ':' + ids(Object.assign({}, t.question), R9).join(','));
ok(ko10.length === 0, `lot 009 : ${struct9.length} cas structurés conformes — ` + ko10.join(' '));
const IDS10 = lire('regles-010.json').map(r => r.id), R10 = R.regles.filter(r => IDS10.includes(r.id)), struct10 = lire('tests-structures-010.json');
ok(R10.length === 9 && lire('tests-010.json').length === 0, 'lot 010 : 9 règles Z, E, P structurées, aucune regex');
const ko11 = struct10.filter(t => JSON.stringify(ids(Object.assign({}, t.question), R10).sort()) !== JSON.stringify(t.expected.slice().sort())).map(t => t.id + ':' + ids(Object.assign({}, t.question), R10).join(','));
ok(ko11.length === 0, `lot 010 : ${struct10.length} cas structurés conformes — ` + ko11.join(' '));
const IDS11 = lire('regles-011.json').map(r => r.id), R11 = R.regles.filter(r => IDS11.includes(r.id)), struct11 = lire('tests-structures-011.json');
ok(R11.length === 3 && lire('tests-011.json').length === 0, 'lot 011 : zon-003, leg-005, ora-001 v2 structurées, aucune regex');
const ko12 = struct11.filter(t => JSON.stringify(ids(Object.assign({}, t.question), R11).sort()) !== JSON.stringify(t.expected.slice().sort())).map(t => t.id + ':' + ids(Object.assign({}, t.question), R11).join(','));
ok(struct11.length === 36 && ko12.length === 0, `lot 011 : ${struct11.length} cas structurés conformes — ` + ko12.join(' '));
// zones du catalogue (docs/illustrations/index.json) : consigne juste « Touche le/la <nom> » → jamais zon-003 ; autre zone enregistrée → zon-003 si le nom est l'identifiant
{ const idx = JSON.parse(readFileSync(join(RACINE, 'docs', 'illustrations', 'index.json'), 'utf8')).items, Z11 = R11.filter(r => r.id === 'zon-003');
  let essais = 0, vrais = 0; const fp = [];
  for (const it of idx) { const z = (it.zones || []).map(x => x[0]); if (z.length < 2) continue;
    for (const [id, nom] of it.zones) { for (const art of ['le', 'la', "l'"]) {
      const q = { type: 'Z', question: `Touche ${art === "l'" ? "l'" : art + ' '}${nom}.`, matiere: 'sciences', contexte: 'inconnu', zone: id, zonesSchema: z };
      essais++; if (ids(q, Z11).length) fp.push(it.id + ':' + id);
      const autre = z.find(x => x !== id); if (ids(Object.assign({}, q, { zone: autre }), Z11).length) vrais++; } } }
  console.log(`   zon-003 sur le catalogue : ${essais} consignes justes, ${vrais} alertes quand la zone enregistrée est une autre`);
  ok(fp.length === 0, `zon-003 : aucune alerte sur ${essais} consignes justes des ${idx.length} schémas du catalogue — ` + fp.slice(0, 10).join(' ')); }
{ const e10 = struct7.filter(t => t.id.startsWith('exp-010')), k = e10.filter(t => ids(Object.assign({}, t.question), R7).includes('exp-010') !== t.expected.includes('exp-010')).map(t => t.id);
  ok(e10.length >= 12 && k.length === 0, `exp-010 v2 : non-régression des ${e10.length} cas du lot 007 (maths inchangé) — ` + k.join(' ')); }
{ const n = (a, tol, e) => ids({ type: 'N', question: 'Combien vaut 1 + 1 ?', answer: a, tolerance: tol, explanation: e, matiere: 'maths', contexte: 'connu', numeric: true, form: 'value' }, R8);
  ok(!n('8', '0', 'Le résultat est 8.0000000001.').includes('exp-011') && n('8', '0', 'Le résultat est 8.01.').includes('exp-011'), 'exp-011 N : même marge que la correction du site (1e-9), jamais une valeur acceptée signalée'); }
const ddp = (q, a) => S.sqlqInspecter_({ type: 'Q', question: q, answer: a, choices: [a, 'y'], matiere: 'sciences' }, R.regles);
const d1 = ddp('Quel planète est rouge ?', 'La planète Mars'), d2 = ddp('Quel planète est rouge ?', 'Mars');
ok(d1.find(c => c.id === 'agr-009' && c.doublon === 'agr-008') && d1.some(c => c.id === 'agr-008' && !c.doublon) && d2.some(c => c.id === 'agr-009' && !c.doublon),
  'agr-008 et agr-009 sur le même accord : agr-009 marqué doublon (non compté) ; seul, agr-009 compte');
{ const d3 = S.sqlqInspecter_({ type: 'Q', question: 'Quelle est la capitale ?', answer: 'Paris (bonne réponse)', choices: ['Paris (bonne réponse)', 'Lyon', 'Nice'], matiere: 'geographie', form: 'value', numeric: false, contexte: 'connu' }, R.regles);
  ok(d3.some(c => c.id === 'dis-007' && !c.doublon) && d3.some(c => c.id === 'coh-007' && c.doublon === 'dis-007'), 'dis-007 et coh-007 : coh-007 marqué doublon (repère qui allonge le choix)'); }

// 2. schéma strict : ce qui doit être refusé
const base = { id: 'zzz-001', version: 1, description: 'x', field: 'question', pattern: 'a', flags: 'iu', severity: 'review', action: 'none', formats: ['Q'], exceptions: [] };
const refus = [['champ inconnu', { code: 'x' }], ['id', { id: 'Z1' }], ['version', { version: 0 }], ['gravité', { severity: 'fatal' }], ['action', { action: 'eval' }],
  ['répétition imbriquée', { pattern: '(a+)+$' }], ['référence arrière', { pattern: '(a)\\1' }], ['invalide', { pattern: '(' }], ['options', { flags: 'gg' }],
  ['structurée inconnue', { field: 'structured', pattern: undefined, flags: undefined, id: 'coh-099' }], ['remplacement', { action: 'replace' }]]
  .filter(([m, d]) => S.sqlqRegles_([Object.assign({}, base, d)], S.SQLQ_STRUCT_).erreurs.length !== 1).map(x => x[0]);
ok(refus.length === 0 && S.sqlqRegles_([base, base], S.SQLQ_STRUCT_).erreurs.length === 1, 'schéma strict : champ inconnu, id, version, gravité, action, regex coûteuse ou invalide, structurée inconnue, id en double refusés — ' + refus.join(', '));

// 3. protection : formules, citations, trous, coordonnées, langues étrangères
const m = S.sqlqMasque_('Dans « l\'arbre  vert », calcule 5! + 3² − 1/2 et place A(2 ; −3) [trou] *mot*.');
ok(!/arbre|5!|3²|1\/2|−3|trou|mot\*/.test(m.m) && m.rendre(m.m) === 'Dans « l\'arbre  vert », calcule 5! + 3² − 1/2 et place A(2 ; −3) [trou] *mot*.', 'masque : citation, formule, coordonnées, trou et *mot* protégés puis rendus à l\'identique');
const prop = S.sqlqInspecter_({ type: 'Q', question: 'Que veut dire « I don\'t  know » dans l\'histoire  ?', answer: 'a', choices: ['a', 'b'], matiere: 'francais' }, R.regles);
const p6 = prop.find(c => c.id === 'typ-006'), p1 = prop.find(c => c.id === 'typ-001');
ok(p6 && p6.proposition.includes('« I don\'t  know »') && p6.proposition.includes('l’histoire') && p1 && p1.proposition.includes('« I don\'t  know »'), 'propositions typographiques : jamais dans une citation (anglais gardé tel quel)');
ok(!ids({ type: 'Q', question: 'What\'s  your name?', answer: 'a', choices: ['a', 'b'], matiere: 'anglais' }).some(x => /^typ-00[16]/.test(x)), 'anglais : pas de typographie française sur une phrase anglaise');
ok(ids({ type: 'Q', question: 'Quelle est la  traduction de cat ?', answer: 'a', choices: ['a', 'b'], matiere: 'anglais' }).includes('typ-001'), 'anglais : consigne en français corrigée comme du français');
ok(!ids({ type: 'Q', question: 'Calcule 2 , 5 + 1.', answer: 'a', choices: ['a', 'b'], matiere: 'maths' }).includes('typ-002'), 'formule : « 2 , 5 » non touché');
ok(JSON.stringify(['1/2', '0,5', '50 %', '-3', '1 000', '2/0', '1e3', '9'.repeat(19)].map(x => { const r = S.sqlqRationnel_(x); return r && r.map(String).join('/'); })) === '["1/2","5/10","50/100",null,null,null,null,null]'.replace('null,null,null,null,null', '"-3/1",null,null,null,null'),
  'valeurs exactes : fractions, décimaux, pourcentages, négatifs ; milliers, division par 0, notation e, plus de 18 chiffres refusés');

// 4. adaptateur sur le vrai parseur (build/Code.gs) et corpus annoté
const ctx = { console }; vm.createContext(ctx);
vm.runInContext(readFileSync(join(RACINE, 'build', 'Code.gs'), 'utf8'), ctx, { filename: 'Code.gs' });
const g = n => vm.runInContext(n, ctx);
// AUD-071 : les deux plafonds indiquent combien de constats ont été masqués.
for (const n of [50, 51, 200, 201]) {
  const questions = Array.from({ length: n }, () => ({ type: 'qcm', q: 'Quelle est la  traduction de cat ?', a: 'chat', opts: ['chat', 'chien'] }));
  const observation = g('sqlqObserver_')(questions, { matiere: 'anglais' });
  const apercu = g('sqlqPourTest_')(observation);
  ok(observation.totalConstats === n && observation.tronque === (n > 200) && observation.constats.length === Math.min(n, 200),
    'AUD-071 observation : seuil de 200, ' + n + ' constats');
  ok(apercu.totalConstats === n && apercu.tronque === (n > 50) && apercu.constats.length === Math.min(n, 50),
    'AUD-071 aperçu : seuil de 50, ' + n + ' constats');
}

// SQLQ pour tous (13 déc. 2026) : conseils des familles = constats review/block seulement, plus graves d'abord, 50 au plus, info comptés
{
  const obs = { compte: { info: 3, review: 60, block: 1 }, constats: [
    ...Array.from({ length: 60 }, (_, i) => ({ id: 'nat-002', gravite: 'review', i: i + 1, q: 'q' + i })),
    { id: 'typ-006', gravite: 'info', i: 0 }, { id: 'coh-001', gravite: 'block', i: 61, q: 'grave' }, { id: 'agr-009', gravite: 'review', i: 2, doublon: 'agr-008' }] };
  const a = g('sqlqPourParent_')(obs);
  ok(a.totalConstats === 61 && a.tronque && a.constats.length === 50 && a.mineures === 3 && a.constats[0].id === 'coh-001' && a.constats[0].n === 62
    && a.constats.every(c => c.gravite !== 'info' && c.id !== 'agr-009') && a.constats[1].n === 2, 'SQLQ pour tous : tri par gravité, info et doublons écartés, 50 sur 61');
  ok(g('sqlqPourParent_')({ erreur: 'x' }) === null && g('sqlqPourParent_')(null) === null, 'SQLQ pour tous : panne = rien à afficher');
  const page = readFileSync(join(RACINE, 'src', 'page-ajouter.html'), 'utf8');
  const code = page.slice(page.indexOf('  const FAMILLES_SQLQ'), page.indexOf('  window.__conseilsLangue'));
  const h = x => String(x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const conseils = new Function('h', code + 'return conseilsLangue;')(h);
  const html = conseils(a);
  ok(conseils(null) === '' && conseils({ constats: [], mineures: 4, totalConstats: 0 }) === '', 'SQLQ pour tous : rien affiché sans conseil important (remarques mineures seules)');
  ok(/<details class="petit conseils-langue">/.test(html) && !/ open/.test(html.slice(0, 60)) && /61 conseils de relecture \(facultatif\)/.test(html) && /jouable tel quel/.test(html) && /Vous pouvez les ignorer/.test(html)
    && /Voir les 40 autres/.test(html) && /50 conseils affichés sur 61/.test(html) && /Et 3 remarques mineures/.test(html) && html.indexOf('Important') < html.indexOf('À vérifier')
    && !/nat-002|typ-006/.test(html), 'SQLQ pour tous : affichage replié, facultatif, plus graves d\'abord, 10 puis « Voir les autres », « 50 sur N », sans identifiant de règle');
  ok(/mauvais choix/.test(conseils({ totalConstats: 1, constats: [{ n: 1, id: 'dis-001', gravite: 'review', description: 'Ville attendue : distracteur classé comme pays', question: '<b>' }] }))
    && /&#60;b&#62;/.test(conseils({ totalConstats: 1, constats: [{ n: 1, id: 'x-1', gravite: 'review', question: '<b>' }] })), 'SQLQ pour tous : vocabulaire simplifié (« distracteur » → « mauvais choix »), texte échappé');
}

// Migration de fixtures historiques uniquement : les Q des corpus ont tous une explication
// positionnelle documentée (2 à 4 choix) ; les O du corpus 009 n'en ont aucune.
// Les données et les attentes originales restent immuables. Aucun usage en production.
function ligneRecetteExplicite(l) {
  if (!/^[QO]\|/.test(l) || /(?:^|\|)\s*exp\s*=/i.test(l)) return l;
  const a = l.split('|');
  let fin = a.findIndex((v,i) => i>1 && /^(dire|notes|portee|portée|indice|langue|img|fig|sch|rg)\s*=|^g\s*=\s*f\d|^r\s*=\s*1$/i.test(v));
  if (fin < 0) fin = a.length;
  if (a[0] === 'O') a.splice(fin,0,'exp=');
  else {
    if (fin < 5 || fin > 7) throw new Error('Fixture Q non documentée : '+l);
    a[fin-1] = 'exp='+a[fin-1];
  }
  return a.join('|');
}
ok(ligneRecetteExplicite('Q|q|a|b|c|d|x|dire=abc') === 'Q|q|a|b|c|d|exp=x|dire=abc' &&
   ligneRecetteExplicite('Q|q|a|b|x') === 'Q|q|a|b|exp=x' &&
   ligneRecetteExplicite('O|q|a|b|Longue phrase finale.') === 'O|q|a|b|Longue phrase finale.|exp=' &&
   ligneRecetteExplicite('Q|q|a|b|exp=') === 'Q|q|a|b|exp=',
   'migration historique SQLQ : choix et éléments conservés, champ nommé idempotent');

const construire = (lignes, matiere) => g('construireQuiz_')(`T|Essai|x|${matiere}|🧪|🔬\n` + lignes.map(ligneRecetteExplicite).join('\n'));
const corpus = lire('corpus-claude-001.json').cas;
let vp = 0, fp = [], fn = [];
for (const c of corpus) {
  const q = construire([c.ligne, 'V|Paris est en France.|V|x', 'V|La Lune est une planète.|F|x'], c.matiere);
  if (!q.sqlq || q.sqlq.erreur) { fn.push(c.id + ' (pas de résultat)'); continue; }
  const vus = q.sqlq.constats.filter(x => x.i === 0 && x.gravite !== 'info').map(x => x.id);
  c.attendu.forEach(a => vus.includes(a) ? vp++ : fn.push(c.id + ':' + a));
  vus.filter(a => !c.attendu.includes(a)).forEach(a => fp.push(c.id + ':' + a));
}
ok(fp.length === 0 && fn.length === 0, `corpus annoté (${corpus.length} questions, tous formats) : ${vp} alertes attendues trouvées, ${fp.length} faux positif(s), ${fn.length} oubli(s) — ` + fp.concat(fn).join(' '));
// corpus SQLQ-002 par le vrai parseur et l'adaptateur : alertes nat/qst comparées, alertes 001 relevées à part,
// lignes D et R jugées sur tous les objets réellement fabriqués (aucune fabrication = échec)
const BOUCHE = ['V|Paris est en France.|V|x', 'V|La Lune est une planète.|F|x', 'Q|Combien de côtés a un carré ?|4|3|5|exp=x'];
function rejouer(fichier, lot, est) {
  const cas = lire(fichier).cas; let vp = 0; const fp = [], fn = [], autres = [], refusees = [];
  for (const c of cas) {
    const genere = /^[DR]\|/.test(c.ligne), q = construire([c.ligne].concat(BOUCHE), c.matiere);
    if (!q.sqlq || q.sqlq.erreur) { fn.push(c.id + ' (pas de résultat)'); continue; }
    const propres = q.nb - BOUCHE.length;
    if (propres < 1) { refusees.push(c.id); fn.push(c.id + (genere ? ' (rien de fabriqué)' : ' (refusée à la création)')); continue; }
    const miens = q.sqlq.constats.filter(x => genere ? x.i < propres : x.i === 0);
    const vus = [...new Set(miens.filter(x => est(x.id)).map(x => x.id))];
    c.attendu.forEach(a => vus.includes(a) ? vp++ : fn.push(c.id + ':' + a));
    vus.filter(a => !c.attendu.includes(a)).forEach(a => fp.push(c.id + ':' + a));
    miens.filter(x => !est(x.id) && x.gravite !== 'info' && !x.deja && !x.doublon).forEach(x => autres.push(c.id + ':' + x.id));
  }
  ok(fp.length === 0 && fn.length === 0, `corpus ${lot} (${cas.length} cas, vrai parseur) : ${vp} alertes attendues trouvées, ${fp.length} faux positif(s), ${fn.length} oubli(s) — ` + fp.concat(fn).join(' '));
  console.log(`   ${lot} : questions refusées à la création : ` + (refusees.join(' ') || 'aucune') + ' ; alertes des autres lots (review/block) : ' + (autres.length > 15 ? Object.entries(autres.reduce((n, x) => (n[x.split(':')[1]] = (n[x.split(':')[1]] || 0) + 1, n), {})).map(([k, v]) => k + ' × ' + v).join(', ') : autres.join(' ') || 'aucune'));
}
rejouer('corpus-002.json', 'SQLQ-002', id => IDS2.includes(id));
rejouer('corpus-003.json', 'SQLQ-003', id => /^agr-00[1-8]$/.test(id));
rejouer('corpus-006.json', 'SQLQ-006', id => /^dis-/.test(id));
rejouer('corpus-005.json', 'SQLQ-005', id => /^sem-/.test(id));
rejouer('corpus-007.json', 'SQLQ-007', id => /^exp-/.test(id) && lire('regles-007.json').some(r => r.id === id && r.severity !== 'info'));
rejouer('corpus-008.json', 'SQLQ-008', id => IDS8.includes(id) && lire('regles-008.json').some(r => r.id === id && r.severity !== 'info'));
// lot 009 par le vrai parseur et l'adaptateur étendu (validé par Yan le 6 déc. 2026) : règles 009 seules sur G, A, C, O, X.
// Le corpus écrit G|consigne|texte|x, or le parseur lit G|texte|explication (consigne toujours « Complète. ») : lignes G ramenées au vrai format.
// trou-003-017 (« Complète avec la conjonction ») : faux positif connu, la consigne G n'est pas transmise ; gravité info.
{ const cas = lire('corpus-009.json').cas, B9 = ['V|Paris est en France.|V|x', 'Q|Combien de côtés a un carré ?|4|3|5|exp=x', 'V|Le Soleil est une étoile.|V|x'], CONNUS = ['trou-003-017:trou-003'];
  const ligne = l => /^G\|[^|\[]*\|/.test(l) ? 'G|' + l.split('|').slice(2).join('|') : l;
  let vp = 0; const fp = [], fn = [], refus = [], conv = [], autres = [];
  for (const c of cas) {
    const q = construire([ligne(c.ligne)].concat(B9), c.matiere);
    if (!q.sqlq || q.sqlq.erreur) { fn.push(c.id + ' (pas de résultat)'); continue; }
    if (q.nb <= B9.length) {
      const brut = g('lireFormatLignes_')(`T|Essai|x|${c.matiere}|🧪|🔬\n` + ligneRecetteExplicite(ligne(c.ligne)));
      const av = [], normalisee = brut.questions.length === 1 ? g('normaliserQuestion_')(brut.questions[0], 0, av, {}) : undefined;
      if (q.nb === B9.length && normalisee === null && av.length) refus.push(c.id);
      else fn.push(c.id + ' (refus non confirmé)');
      continue;
    }
    const t = { G: 'trous', A: 'paires', C: 'classer', O: 'ordre', X: 'cliquer' }[c.ligne[0]];
    const qs = g('lireFormatLignes_')(`T|Essai|x|${c.matiere}|🧪|🔬\n` + [ligne(c.ligne)].concat(B9).map(ligneRecetteExplicite).join('\n')).questions.map((x, i) => g('normaliserQuestion_')(x, i, [], {})).filter(Boolean);
    if (t && qs[0].type !== t) conv.push(c.id + ' ' + t + '→' + qs[0].type);
    const miens = q.sqlq.constats.filter(x => /^[DR]\|/.test(c.ligne) ? x.i < q.nb - B9.length : x.i === 0);
    const vus = [...new Set(miens.filter(x => IDS9.includes(x.id)).map(x => x.id))];
    miens.filter(x => !IDS9.includes(x.id)).forEach(x => autres.push(c.id + ':' + x.id));
    c.attendu.forEach(a => vus.includes(a) ? vp++ : fn.push(c.id + ':' + a)); vus.filter(a => !c.attendu.includes(a)).forEach(a => fp.push(c.id + ':' + a));
  }
  const fp2 = fp.filter(x => !CONNUS.includes(x));
  ok(fp2.length === 0 && fn.length === 0 && JSON.stringify(refus.slice().sort()) === JSON.stringify(['clic-002-091','conversion-XG','conversion-XO']) && autres.length === 0 && conv.length === 0,
    `corpus SQLQ-009 (${cas.length} cas, vrai parseur, adaptateur étendu) : ${vp} alertes attendues trouvées, ${fp2.length} faux positif(s) (+ ${fp.length - fp2.length} connu, info), ${fn.length} oubli(s), aucune ancienne règle sur G/A/C/O/X — ` + fp2.concat(fn, refus, autres).join(' '));
  console.log('   SQLQ-009 : refus explicites attendus : ' + refus.join(', ') + ' ; conversions : ' + conv.join(', '));
  const P = (q) => S.sqlqAdapter_(q, { matiere: 'sciences' });
  const long = Array.from({ length: 21 }, (_, k) => 'e' + k), gros = P({ type: 'trous', q: 'Complète.', texte: 'Le [chat]  dort.', img: '' });
  ok(!P({ type: 'ordre', q: 'Range.', items: long }).ordre && !P({ type: 'paires', q: 'Relie.', paires: long.map(x => [x, x + 'b']) }).paires &&
    !P({ type: 'classer', q: 'Classe.', groupes: [{ nom: 'a', items: long.slice(0, 11) }, { nom: 'b', items: long.slice(11) }] }).categories &&
    !P({ type: 'trous', q: 'Complète.', texte: '[a] ' + 'x'.repeat(600) }).trous && P({ type: 'ordre', q: 'Range.', items: long.slice(1) }).ordre.length === 20,
    'adaptateur 009 : jamais de champ partiel (21 éléments, C à plus de 20 éléments, texte G de plus de 600 caractères : champ absent)');
  ok(gros.support === false && gros.trous.reponses[0] === 'chat' && gros.contexte === 'inconnu' && P({ type: 'cliquer', q: 'Clique.', texte: 'Le *chat*.', img: '🐱' }).support === true &&
    P({ type: 'qcm', q: 'Quel texte ?', a: 'a', opts: ['a', 'b'], texte: 'Un texte.' }).support === true,
    'adaptateur 009 : le texte G/X n\'est pas un support, une image l\'est ; support inchangé pour les autres formats');
  const o = g('sqlqObserver_')([{ type: 'trous', q: 'Complète.', texte: 'Le  chat est un [chat] .' }, { type: 'zone', q: 'Touche.', zone: 'a' }], { matiere: 'sciences' });
  ok(o.horsPerimetre === 2 && o.partielles === 1 && o.examinees === 0 && o.constats.every(c => IDS9.includes(c.id)),
    'observateur : G examiné par les règles 009 seules, compté à part (partielles), jamais déclaré examiné ni valide ; Z hors périmètre — ' + JSON.stringify(o.constats.map(c => c.id))); }
// lot 010 par le vrai parseur et l'adaptateur étendu (validé par Yan le 6 déc. 2026) : règles 010 seules sur Z, E, P.
// « bibli:ID » est résolu par la page Ajouter (illustrations()) : le test met à sa place docs/illustrations/<ID>.svg.
{ const cas = lire('corpus-010.json').cas, B10 = ['V|Paris est en France.|V|x', 'Q|Combien de côtés a un carré ?|4|3|5|exp=x'];
  const svgDe = id => readFileSync(join(RACINE, 'docs', 'illustrations', id + '.svg'), 'utf8').replace(/\s*\n\s*/g, ' ').replace(/\|/g, ' ');
  const lignes = l => l.replace(/bibli:([a-z0-9-]+)/g, (m, id) => svgDe(id)).split('\n');
  let vp = 0; const fp = [], fn = [], refus = [], autres = [];
  for (const c of cas) {
    const q = g('construireQuiz_')(`T|Essai|x|${c.matiere}|🧪|🔬\n` + lignes(c.ligne).concat(B10).join('\n'));
    if (!q.sqlq || q.sqlq.erreur) { fn.push(c.id + ' (pas de résultat)'); continue; }
    if (q.nb <= B10.length) { refus.push(c.id); continue; }
    const miens = q.sqlq.constats.filter(x => x.i === 0), vus = [...new Set(miens.filter(x => IDS10.includes(x.id)).map(x => x.id))];
    // lot 011 : « Place « noyau » sur la membrane » alors que noyau=noyau : leg-005, vraie contradiction consigne / paires
    miens.filter(x => !IDS10.includes(x.id) && c.id + ':' + x.id !== 'leg-003-010-017:leg-005').forEach(x => autres.push(c.id + ':' + x.id));
    c.attendu.forEach(a => vus.includes(a) ? vp++ : fn.push(c.id + ':' + a)); vus.filter(a => !c.attendu.includes(a)).forEach(a => fp.push(c.id + ':' + a));
  }
  ok(fp.length === 0 && fn.length === 0 && refus.length === 0 && autres.length === 0,
    `corpus SQLQ-010 (${cas.length} cas, vrai parseur, adaptateur étendu) : ${vp} alertes attendues trouvées, ${fp.length} faux positif(s), ${fn.length} oubli(s), aucune autre règle sur Z/E/P — ` + fp.concat(fn, refus, autres).join(' '));
  const P = q => S.sqlqAdapter_(q, { matiere: 'sciences' }), svg = '<svg><circle id="a"/><circle id="b"/></svg>';
  const neuf = Array.from({ length: 9 }, (_, k) => ['z' + k, 'e' + k]), trop = '<svg>' + Array.from({ length: 21 }, (_, k) => `<circle id="z${k}"/>`).join('') + '</svg>';
  ok(!P({ type: 'legende', q: 'Légende.', legendes: neuf }).legendes && P({ type: 'legende', q: 'Légende.', legendes: neuf.slice(0, 8) }).legendes.length === 8 &&
    !P({ type: 'zone', q: 'Touche.', zone: 'z1', svg: trop }).zone && !P({ type: 'zone', q: 'Touche.', zone: 'c', svg }).zone &&
    P({ type: 'zone', q: 'Touche.', zone: 'a', svg }).zonesSchema.join() === 'a,b' && !P({ type: 'parler', q: 'Répète.', phrase: 'x'.repeat(201) }).phrase,
    'adaptateur 010 : jamais de champ partiel (9 étiquettes, 21 zones, zone absente du schéma, phrase de plus de 200 caractères : champ absent)');
  const o = g('sqlqObserver_')([{ type: 'parler', q: 'Répète la phrase.', phrase: 'Je voudrais un verre d’eau.', dire: 'Je voudrais un verre d’eau.' }, { type: 'placer', q: 'Place.', notes: ['G4'] }], { matiere: 'anglais' });
  ok(o.horsPerimetre === 2 && o.partielles === 1 && o.examinees === 0 && o.constats.length === 1 && o.constats[0].id === 'ora-001',
    'observateur : P examiné par les règles 010 seules, compté à part (partielles), jamais déclaré examiné ; L hors périmètre — ' + JSON.stringify(o.constats.map(c => c.id))); }
// lot 011 par le vrai parseur et l'adaptateur 010 : règles 010 et 011 sur Z, E, P ; attendus limités aux règles du lot 011
{ const cas = lire('corpus-011.json').cas, B11 = ['V|Paris est en France.|V|x', 'Q|Combien de côtés a un carré ?|4|3|5|exp=x'];
  const svgDe = id => readFileSync(join(RACINE, 'docs', 'illustrations', id + '.svg'), 'utf8').replace(/\s*\n\s*/g, ' ').replace(/\|/g, ' ');
  let vp = 0; const fp = [], fn = [], refus = [], autres = [];
  for (const c of cas) {
    const q = g('construireQuiz_')(`T|Essai|x|${c.matiere}|🧪|🔬\n` + c.ligne.replace(/bibli:([a-z0-9-]+)/g, (m, id) => svgDe(id)).split('\n').concat(B11).join('\n'));
    if (!q.sqlq || q.sqlq.erreur) { fn.push(c.id + ' (pas de résultat)'); continue; }
    if (q.nb <= B11.length) { refus.push(c.id); continue; }
    const miens = q.sqlq.constats.filter(x => x.i === 0), vus = [...new Set(miens.filter(x => IDS11.includes(x.id)).map(x => x.id))];
    const CONNUS11 = ['zon-003-011-026:zon-002', 'leg-005-011-034:leg-001', 'leg-005-011-036:leg-003'];   // le cas relève aussi d'une règle du lot 010
    miens.filter(x => !IDS11.includes(x.id) && !CONNUS11.includes(c.id + ':' + x.id)).forEach(x => autres.push(c.id + ':' + x.id));
    c.attendu.forEach(a => vus.includes(a) ? vp++ : fn.push(c.id + ':' + a)); vus.filter(a => !c.attendu.includes(a)).forEach(a => fp.push(c.id + ':' + a));
  }
  ok(cas.length === 36 && fp.length === 0 && fn.length === 0 && refus.length === 0 && autres.length === 0,
    `corpus SQLQ-011 (${cas.length} cas, vrai parseur, adaptateur 010) : ${vp} alertes attendues trouvées, ${fp.length} faux positif(s), ${fn.length} oubli(s), 3 recouvrements connus avec le lot 010 (zon-002, leg-001, leg-003), aucune autre règle — ` + fp.concat(fn, refus, autres).join(' '));
  // allemand, espagnol, italien : ramenés à « autre » par le site ; matière déclarée et langue= gardées jusqu'à SQLQ
  const lg = (m, l) => { const q = g('construireQuiz_')(`T|Essai|x|${m}|🧪|🔬\n${l}\n` + B11.join('\n')); return q.sqlq.constats.filter(x => x.i === 0).map(x => x.id); };
  ok(lg('allemand', 'P|Répète la phrase.|What is your name?|x').includes('ora-001') && lg('espagnol', 'P|Répète la phrase.|Wie heißt du?|x').includes('ora-001') &&
    lg('italien', 'P|Répète la phrase.|¿Cómo te llamas?|x').includes('ora-001') && !lg('italien', 'P|Répète la phrase.|Come ti chiami?|x').length &&
    !lg('espagnol', 'P|Répète la phrase.|¿Cómo te llamas?|x').length && !lg('allemand', 'P|Répète la phrase.|Wie heißt du?|x').length &&
    lg('anglais', 'P|Répète la phrase.|Come ti chiami?|x|langue=de-DE|dire=Come ti chiami?').includes('ora-001') && !lg('anglais', 'P|Répète la phrase.|Wie heißt du?|x|langue=de-DE|dire=Wie heißt du?').length &&
    lg('anglais', 'P|Répète la phrase.|Wie heißt du?|x|langue=de-DE').includes('ora-001'),
    'ora-001 v2 : allemand, espagnol, italien reconnus par le vrai parseur (matière déclarée de la ligne T, ou langue= avec dire= : sans dire=, normaliserQuestion_ ne garde pas langue=), phrase juste jamais signalée'); }
rejouer('corpus-004.json', 'SQLQ-004', id => lire('regles-004.json').some(r => r.id === id));
const types = construire(corpus.map(c => c.ligne), 'francais');
ok(types.sqlq && types.sqlq.examinees + types.sqlq.horsPerimetre === types.nb && types.sqlq.horsPerimetre === 5, 'adaptateur : Q, V, S, N examinés ; G, X, O, A, C hors périmètre v1 (comptés, jamais validés) — ' + JSON.stringify(types.sqlq && { ex: types.sqlq.examinees, hors: types.sqlq.horsPerimetre, nb: types.nb }));
const sans = g('construireQuiz_')('T|Essai|x|maths|🧪|🔬\nQ|Calcule 2 + 3.|5|6|7|exp=x\nQ|Calcule 4 + 3.|7|6|8|exp=x\nV|Le soleil est une étoile.|V|x');
ok(sans.nb === 3 && /MoteurQuiz/.test(sans.html) && sans.sqlq.constats.length === 0, 'création inchangée : même nombre de questions, page produite, aucun constat sur un quiz propre');

// lot 012 (rapprochement SQKE, référentiel embarqué au build) : tests structurés, inertie, collisions, corpus par le vrai parseur, sondes d'identification
{ const IDS12 = lire('regles-012.json').map(r => r.id), R12 = R.regles.filter(r => IDS12.includes(r.id)), struct12 = lire('tests-structures-012.json');
  const de = (M, q, regles) => M.sqlqInspecter_(Object.assign({}, q), regles).map(c => c.id).filter(id => IDS12.includes(id)).sort();
  const ko12s = struct12.filter(t => JSON.stringify(de(S, t.question, R12)) !== JSON.stringify(t.expected.slice().sort())).map(t => t.id + ':' + de(S, t.question, R12).join(','));
  ok(struct12.length === 66 && ko12s.length === 0, `SQLQ-012 : ${struct12.length - ko12s.length}/${struct12.length} tests structurés (référentiel injecté) — ` + ko12s.join(' '));
  const pos = struct12.filter(t => t.expected.length);
  const sansRef = moteurAvec(null), Rn = sansRef.sqlqRegles_(sansRef.sqlqDernieres_(brutes), sansRef.SQLQ_STRUCT_).regles.filter(r => IDS12.includes(r.id));
  ok(pos.every(t => !de(sansRef, t.question, Rn).length), `SQLQ-012 : référentiel absent (marqueur null) → abstention sur les ${pos.length} positifs`);
  const autre = moteurAvec(Object.assign({}, REF12, { v: 2 })), Ra = autre.sqlqRegles_(autre.sqlqDernieres_(brutes), autre.SQLQ_STRUCT_).regles.filter(r => IDS12.includes(r.id));
  const mauvais = moteurAvec(Object.assign({}, REF12, { attribution: 'x' })), Rm = mauvais.sqlqRegles_(mauvais.sqlqDernieres_(brutes), mauvais.SQLQ_STRUCT_).regles.filter(r => IDS12.includes(r.id));
  ok(pos.every(t => !de(autre, t.question, Ra).length && !de(mauvais, t.question, Rm).length), 'SQLQ-012 : version de schéma inconnue ou attribution invalide → abstention');
  const f0 = REF12.faits.find(f => S.sqkFactCle12_(f) && S.sqkRef12_()[S.sqkFactCle12_(f).k]);
  const doubleCle = moteurAvec(Object.assign({}, REF12, { faits: REF12.faits.concat([Object.assign({}, f0, { id: f0.id + '-bis' })]) }));
  ok(f0 && doubleCle.sqkRef12_()[S.sqkFactCle12_(f0).k] === null && S.sqkRef12_()[S.sqkFactCle12_(f0).k].id === f0.id, 'SQLQ-012 : deux faits de même clé → clé bloquée (' + (f0 && f0.id) + ')');
  const avant = JSON.stringify(struct12), audit = lire('audit-013.json');
  const idx = S.sqkRef12_(), anciens = new Map(audit.cles012), nouveaux = new Map(audit.cles);
  const construit = g('sqkRef12_')();
  const attendues = new Map([...anciens,...nouveaux]);
  const conforme = index => Object.keys(index).filter(k=>index[k]).length === attendues.size &&
    [...attendues].every(([k,id])=>index[k]?.id === id);
  ok(anciens.size===62 && nouveaux.size===42 && attendues.size===104 && conforme(idx) && conforme(construit),
    'SQLQ-013 : 62 clés historiques conservées et 42 nouvelles dans la source et le build');
  ok(g('SQLQ_REGLES_').filter(r=>IDS12.includes(r.id) && r.version===2).length===3,
    'SQLQ-013 : trois règles SQKE v2 embarquées');
  struct12.forEach(t => S.sqlqInspecter_(t.question, R12));
  ok(JSON.stringify(struct12) === avant, `SQLQ-012 : objets de l'adaptateur jamais modifiés`);
  rejouer('corpus-012.json', 'SQLQ-012', id => IDS12.includes(id));
  const q12 = g('construireQuiz_')('T|Essai|x|maths|🧪|🔬\nS|Que vaut 100 ÷ 4 ?|50|x\nQ|Combien font 10 × 10 ?|100|30|40|exp=x\nV|Paris est en France.|V|x');
  ok(q12.nb === 3 && q12.sqlq.constats.some(c => c.id === 'sqk-003' && c.deja === 'ecartsReferentiel') && /MoteurQuiz/.test(q12.html), 'SQLQ-012 : build réel (référentiel embarqué) : sqk-003 marqué deja=ecartsReferentiel, quiz inchangé (3 questions, page produite)');
  // sondes : pour chaque fait indexé, consignes canoniques → même fait unique côté SQLQ et dans ecartsReferentiel (copie instrumentée, jamais la page en service)
  const html = readFileSync(join(RACINE, 'src', 'page-ajouter.html'), 'utf8'); let src = html.slice(html.indexOf('function ecartsReferentiel(quiz, ref) {')); src = src.slice(0, src.indexOf('\n  }\n') + 4);
  const ancre = '      cand.filter(c => c.manque === mini && c.lus === maxi).forEach(({ x }) => {';
  const ecarts = src.includes(ancre) ? new Function(src.replace(ancre, '      ecartsReferentiel.vus.push(cand.filter(c => c.manque === mini && c.lus === maxi).map(c => c.x.f.id));\n' + ancre) + '\nreturn ecartsReferentiel;')() : null;
  const sondes = [];
  for (const f of REF12.faits) {
    const c = S.sqkFactCle12_(f); if (!c || anciens.get(c.k) !== f.id) continue;
    const m = f.fait.match(/^(.+?)\s*=\s*(.+)\.$/), d = f.fait.match(/^(Le double|La moitié) de (\S+) est/i), a = f.fait.match(/^Un (angle plein|demi-tour) mesure/i);
    const formes = e => ['Combien font ' + e + ' ?', 'Que vaut ' + e + ' ?', 'Calcule ' + e + '.'];
    if (m) { const e = m[1].trim(), o = e.match(/^(\S+)\s*([×÷+−-])\s*(\S+)$/), neg = o && (/^[−-]/.test(o[1]) || /^[−-]/.test(o[3]));
      formes(e).forEach(q => sondes.push({ f, q }));
      if (o && '+×'.includes(o[2]) && o[1] !== o[3]) formes(o[3] + ' ' + o[2] + ' ' + o[1]).forEach(q => sondes.push({ f, q, contre: neg })); }
    else if (d) sondes.push({ f, q: (/double/i.test(d[1]) ? 'Quel est le double de ' : 'Quelle est la moitié de ') + d[2] + ' ?' });
    else if (a) sondes.push({ f, q: 'Combien de degrés mesure un ' + a[1] + ' ?' });
  }
  const ko12 = [], kc = []; let bons = 0, contres = 0;
  for (const s of sondes) {
    const k = S.sqkQuestionCle12_(s.q), sq = k && idx[k] ? idx[k].id : null;
    ecarts.vus = []; ecarts(`T|x|x|maths|x|x\nS|${s.q}|${s.f.confusions[0]}|x`, REF12); const nav = ecarts.vus[0] || [];
    if (s.contre) { sq === null ? contres++ : kc.push(s.q); continue; }
    sq === s.f.id && nav.length === 1 && nav[0] === s.f.id ? bons++ : ko12.push(s.q + ' (sqlq ' + sq + ', navigateur ' + nav.join(',') + ')');
  }
  ok(ecarts && bons > 150 && !ko12.length && contres === 3 && !kc.length, `SQLQ-012 : ${bons}/${bons + ko12.length} sondes d'identification (même fait unique côté SQLQ et ecartsReferentiel), ${contres}/3 formes à opérande négatif inversé ignorées — ` + ko12.concat(kc).join(' '));
  const cas13 = lire('tests-structures-013.json'), trace13 = JSON.stringify(cas13);
  const ko13 = cas13.filter(t => JSON.stringify(de(S,t.question,R12)) !== JSON.stringify(t.expected.slice().sort()));
  ok(cas13.length===52 && !ko13.length && trace13===JSON.stringify(cas13),
    'SQLQ-013 : 52 tests structurés, sans mutation — '+ko13.map(t=>t.id).join(' '));
  ok(cas13.every(t=>!de(sansRef,t.question,Rn).length), 'SQLQ-013 : sans référentiel, abstention');
  rejouer('corpus-013.json','SQLQ-013',id=>IDS12.includes(id));
  const indexer = g('sqkIndex12_'), question = g('sqkQuestionCle12_');
  const faits = new Map(REF12.faits.map(f=>[f.id,f]));
  const proteges = [...nouveaux].every(([k,id])=>{
    const f = faits.get(id);
    return indexer({...REF12,faits:[f,{...f,id:'collision'}]})[k]===null &&
      indexer({...REF12,faits:[{...f,exceptions:['restriction']} ]})[k]===null;
  });
  ok(proteges,'SQLQ-013 : 42 collisions et 42 exceptions bloquées');
  const essais = lire('sondes-013.json'), ecarts13 = [];
  for (const t of essais) {
    const id = construit[question(t.q)]?.id || null;
    ecarts.vus = [];
    ecarts(`T|x|x|maths|x|x\nS|${t.q}|${faits.get(t.id).confusions[0]}|x`, REF12);
    const nav = ecarts.vus[0] || [];
    if (id!==t.serveur || JSON.stringify(nav)!==JSON.stringify(t.navigateur) ||
        (t.positive ? id!==t.id : id===t.id) || (id && (nav.length!==1 || nav[0]!==id))) ecarts13.push(t.q);
  }
  ok(essais.length===272 && essais.filter(t=>t.positive).length===146 &&
     new Set(essais.filter(t=>t.positive).map(t=>t.id)).size===42 && !ecarts13.length,
    'SQLQ-013 : 146 sondes positives et 126 contre-exemples — '+ecarts13.join(' '));
 }

// SQLQ-014 (relecture de quiz réels, 11 règles, observation seulement) : recette du lot reprise telle quelle
// (78 tests structurés avec leur contexte, 19 paires fautif/corrigé rejouées par le vrai parseur, en souple puis en création standard)
{ const IDS14 = lire('regles-014.json').map(r => r.id), R14 = R.regles.filter(r => IDS14.includes(r.id)), st14 = lire('tests-structures-014.json'), trace14 = JSON.stringify(st14);
  ok(R14.length === 11 && R14.every(r => r.v === 1) && lire('regles-014.json').every(r => r.action === 'none'), 'SQLQ-014 : 11 règles structurées v1, aucune action');
  const avec6 = (id, w) => /^(raw )?1-/.test(id) ? w.concat('typ-006') : w, meme = (v, w) => JSON.stringify([...new Set(v)].sort()) === JSON.stringify(w.slice().sort());
  const ko14 = st14.filter(t => !meme(S.sqlqInspecter_(Object.assign({}, t.question), R14, t.ctx).map(c => c.id), avec6(t.id, t.expected))).map(t => t.id);
  ok(st14.length === 78 && ko14.length === 0 && JSON.stringify(st14) === trace14, `SQLQ-014 : ${st14.length} tests structurés conformes, sans mutation — ` + ko14.join(' '));
  const cas14 = lire('corpus-014.json').cas, ko = [], lot = [];
  for (const t of cas14) {
    const lignes = [t.ligne, ...(t.suite || []), 'V|Paris est en France.|V|x', 'V|La Lune est une planète.|F|x', 'Q|Combien de côtés a un carré ?|4|3|5|exp=x'];
    const texte = ['T|Essai|x|' + t.matiere + '|🧪|🔬', ...lignes, 'FIN'].join('\n'), premier = x => t.ligne.startsWith('D|') ? x.i >= lignes.length - 1 : x.i === 0;
    const brut = g('lireFormatLignes_')(texte), obs = g('sqlqObserver_')(brut.questions.map((q, i) => g('normaliserQuestion_')(q, i, [], brut, true)), brut);
    const vus = obs.constats.filter(premier).map(x => x.id);
    if (!meme(vus, avec6('raw ' + t.id, t.attendu))) ko.push('souple ' + t.id + ':' + vus.join(','));
    const z = g('construireQuiz_')(texte);
    if (!(z.nb >= lignes.length && z.sqlq && z.sqlq.constats)) { ko.push(t.id + ' (refusé)'); continue; }
    const vus2 = z.sqlq.constats.filter(premier).map(x => x.id);
    if (!meme(vus2, avec6(t.id, t.attendu.filter(id => id !== 'aud-001')))) ko.push(t.id + ':' + vus2.join(','));
    if (/apres$/.test(t.id)) vus2.filter(id => IDS14.includes(id)).forEach(id => lot.push(t.id + ':' + id));
  }
  ok(cas14.length === 38 && ko.length === 0, `SQLQ-014 : ${cas14.length} cas (19 paires) par le vrai parseur, souple puis création standard — ` + ko.join(' '));
  ok(lot.length === 0, 'SQLQ-014 : versions corrigées sans constat du lot — ' + lot.join(' '));
}

// 5. quiz réels de la bibliothèque : ce que SQLQ y signale (observation)
const BIB = join(RACINE, 'docs', 'bibliotheque');
const bib = readdirSync(BIB).filter(f => f.endsWith('.txt')).map(f => { const q = g('construireQuiz_')(readFileSync(join(BIB, f), 'utf8')); return { f, nb: q.nb, s: q.sqlq }; });
const alertesBib = bib.flatMap(b => (b.s ? b.s.constats : []).filter(c => c.gravite !== 'info' && !c.deja).map(c => b.f + '#' + c.i + ':' + c.id));
console.log('   bibliothèque : ' + bib.map(b => `${b.f} ${b.nb} q, ${b.s ? b.s.compte.info + ' info / ' + b.s.compte.review + ' review / ' + b.s.compte.block + ' block' : 'erreur'}`).join(' ; '));
// SQLQ-014 : trois réponses lues dans la question (qst-008, vrais positifs) attendues dans les spécialités niçoises
const BIB_CONNUES = ['autre-les-specialites-nicoises.txt#0:qst-008', 'autre-les-specialites-nicoises.txt#16:qst-008', 'autre-les-specialites-nicoises.txt#19:qst-008'];
const nouvellesBib = alertesBib.filter(a => !BIB_CONNUES.includes(a));
ok(bib.every(b => b.s && !b.s.erreur) && nouvellesBib.length === 0 && BIB_CONNUES.every(a => alertesBib.includes(a)), `bibliothèque (${bib.length} quiz, ${bib.reduce((a, b) => a + b.nb, 0)} questions) : seulement les ${BIB_CONNUES.length} alertes connues (qst-008) — ` + nouvellesBib.join(' '));

// 6. durée : quiz de 20, 50, 100 questions (examen seul, après le parseur)
const lignes = n => Array.from({ length: n }, (_, k) => k % 4 === 0 ? `Q|D'après le texte, combien  de pattes a l'insecte n°${k} ?|6|4|8|exp=x` : k % 4 === 1 ? `V|L'eau bout à ${k} °C !!|F|x` : k % 4 === 2 ? `S|Écris « ${k} » en lettres.|mot${k}|x` : `N|Combien font ${k} + 1 ?|${k + 1}|0|x`);
const durees = [20, 50, 100].map(n => { const qs = g('lireFormatLignes_')(`T|Essai|x|maths|🧪|🔬\n` + lignes(n).join('\n')).questions.map((q, i) => g('normaliserQuestion_')(q, i, [], {})).filter(Boolean);
  const t = process.hrtime.bigint(); for (let k = 0; k < 20; k++) g('sqlqObserver_')(qs, { matiere: 'maths' }); return [n, Number(process.hrtime.bigint() - t) / 20e6]; });
console.log('   durée SQLQ : ' + durees.map(([n, ms]) => `${n} q = ${ms.toFixed(2)} ms`).join(', '));
ok(durees.every(([n, ms]) => ms < 50), 'durée : moins de 50 ms pour 100 questions');

console.log(echecs ? `\n${echecs} test(s) SQLQ en échec.` : '\nSQLQ : tout est vert.');
process.exit(echecs ? 1 : 0);
