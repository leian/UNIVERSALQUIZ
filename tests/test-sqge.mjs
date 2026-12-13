// SQGE (génération d'exercices sans IA) : activation locale de src/sqge.js dans build/Code.gs (lancé par tests/test.mjs,
// après la construction). Vérifie : 1) appel limité à Ajouter et à la préparation facultative ;
// 2) même sortie que tests-009.json (lot SQGE-009 recetté), avec le vrai exerciceR_ de Code.gs ;
// 3) catalogue et schéma = fichiers de connaissances/sqge/, empreinte du référentiel sur ses octets, jamais « // ».
import { readFileSync, readdirSync, statSync } from 'fs'; import vm from 'vm'; import { createHash } from 'crypto';
import { join, dirname } from 'path'; import { fileURLToPath} from 'url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..'), S = join(R, 'connaissances', 'sqge');
const lire = f => readFileSync(f, 'utf8');
let echecs = 0; const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + 'SQGE : ' + m); if (!c) echecs++; };
const code = lire(join(R, 'build', 'Code.gs'));
const ctx = { console }; vm.createContext(ctx); vm.runInContext(code, ctx);
const gen = vm.runInContext('sqgeGenerer_', ctx), cat = vm.runInContext('SQGE_CATALOGUE_', ctx);
// 1. Génération réservée au parent sur la page Ajouter.
const fichiers = []; (function f(d) { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) f(p); else if (/\.(gs|js|mjs|html)$/.test(n)) fichiers.push(p); } })(R + '/src');
for (const d of ['moteur', 'site', 'appli', 'relais']) (function f(x) { try { for (const n of readdirSync(x)) { const p = join(x, n); if (statSync(p).isDirectory()) { if (n !== 'dist' && n !== 'node_modules') f(p); } else if (/\.(gs|js|mjs|html)$/.test(n)) fichiers.push(p); } } catch (e) {} })(join(R, d));
const appelants = fichiers.filter(p => !p.endsWith(join('src', 'sqge.js')) && /sqge[A-Z]\w*_|\bSQGE_[A-Z]/.test(lire(p)));
ok(appelants.length === 2 && ['page-ajouter.html','Code.gs'].every(f => appelants.includes(join(R,'src',f))), 'activation limitée à Ajouter et à son option sans note');
const page = lire(join(R,'build','lib','page-ajouter.html'));
ok((page.match(/sqgeGenerer_\s*\(/g) || []).length === 2 && !page.includes('/*__MATHS_LOCAL__*/'), 'moteur et appel présents dans la page construite');
ok((code.match(/sqgeGenerer_\s*\(/g) || []).length === 2 && /function sqgeGenerer_\s*\(/.test(code), 'build/Code.gs : sqgeGenerer_ défini et appelé uniquement dans la préparation facultative');
// Interface entre les lignes du catalogue 009 et le contrat actuel de l'importateur.
const adapter = new Function(page.slice(page.indexOf('function ligneMaths('), page.indexOf('    preparer.onclick')) + ';return ligneMaths')();
const construire = vm.runInContext('construireQuiz_', ctx);
const ecarts = [];
for (const m of cat.modeles) for (const {classe} of m.classes) for (const format of m.formats) {
  const d = {modele:m.id, version:m.version, classe, format, graine:1, nombre:5};
  const r = gen(d);
  const quiz = construire(['T|Test|Maths|maths|🧮|⭐', ...r.exercices.map(adapter)].join('\n'));
  if (!quiz.html || quiz.nb !== d.nombre || quiz.avert.length) ecarts.push(d);
}
ok(!ecarts.length, 'import Q et N par classe et modèle, écarts : ' + JSON.stringify(ecarts));
// 2. sorties attendues du lot recetté (tests-009.json : lignes, statut, raison, instantané ; catalogues mutés)
const tests = JSON.parse(lire(join(S, 'tests-009.json'))); const diff = [];
for (const t of tests.filter(t => t.demande)) { const r = gen(t.demande), a = t.attendu;
  if (r.statut !== a.statut || r.raison !== a.raison || JSON.stringify(r.instantane) !== JSON.stringify(a.instantane) || JSON.stringify(r.exercices.map(e => e.ligne)) !== JSON.stringify(a.lignes)) diff.push(t.id); }
for (const t of tests.filter(t => t.type === 'catalogue')) { const c = JSON.parse(JSON.stringify(cat)); c.modeles[t.mutation.index][t.mutation.champ] = t.mutation.valeur;
  const r = gen({ modele: 'maths-multiplication', version: 9, format: 'Q', nombre: 1, graine: 1 }, undefined, c);
  if ((r.statut === 'candidat') !== t.attendu) diff.push(t.id); }
ok(!diff.length, `même sortie que tests-009.json (${tests.length} cas) ${diff.slice(0, 5)}`);
ok(gen({ modele: 'maths-addition', version: 9, format: 'N', nombre: 1, graine: 1 }, null).raison === 'source_R', 'sans exerciceR_ : refus source_R, jamais de calcul de secours');
// 3. une seule source, empreinte, Apps Script
ok(JSON.stringify(cat) === JSON.stringify(JSON.parse(lire(join(S, 'modeles-009.json')))) && JSON.stringify(vm.runInContext('SQGE_SCHEMA_', ctx)) === lire(join(S, 'schema-modeles-009.json')).replace(/\s+(?=(?:[^"]*"[^"]*")*[^"]*$)/g, ''),
  'catalogue et schéma embarqués = fichiers de connaissances/sqge/');
const sha = createHash('sha256').update(readFileSync(join(R, 'docs', 'connaissances', 'referentiel.json'))).digest('hex');
ok(vm.runInContext('SQGE_INSTANTANE_.referentiel', ctx) === sha && vm.runInContext('SQGE_INSTANTANE_.catalogue', ctx) === cat.version, 'instantané : version du catalogue et SHA-256 du référentiel (octets)');
const bloc = code.slice(code.indexOf('var SQGE_CATALOGUE_'), code.indexOf('var SQGE_CHAMPS_'));
ok(!bloc.includes('//'), 'données embarquées sans « // » (Apps Script)');
// Passage SQGE → SQKE et SQLQ. Aucun ajout à la liste notée.
const construireSerie = (m,classe,nombre) => {
  const d = {modele:m.id,version:m.version,classe,graine:1,format:'N',nombre};
  const serie = gen(d);
  return ['T|Essai|x|maths|🧮|⭐',...serie.exercices.map(e=>e.ligne),'# Entrainement '+[m.id,m.version,classe,1].join(' ')].join('\n');
};
const ouvrir = texte => ctx.configQuiz_(construire(texte).html);
let total = 0, cibles = 0;
const anomalies = [];
for (const m of cat.modeles) for (const {classe} of m.classes) {
  const texte = construireSerie(m,classe,5);
  const base = ouvrir(texte.slice(0,texte.lastIndexOf('\n')));
  const produit = construire(texte), avec = ctx.configQuiz_(produit.html);
  const epuise = gen({modele:m.id,version:m.version,classe,graine:1,format:'N',nombre:6}).raison==='capacite';
  const incoherent = epuise
    ? avec.entrainement || !produit.avert.some(a=>a.includes('Aucun exercice supplémentaire'))
    : avec.entrainement?.notion!==m.id || avec.questions.some(q=>q.q===avec.entrainement?.exercice.q);
  total++;
  if (base.entrainement || JSON.stringify(base.questions)!==JSON.stringify(avec.questions) ||
      avec.nbQuestions!==5 || incoherent) anomalies.push(m.id+'/'+classe);
  if (avec.entrainement) cibles++;
}
ok(total===44 && cibles===43 && !anomalies.length, 'séries inchangées, exercices distincts : '+cibles+', domaines épuisés : '+(total-cibles)+' '+anomalies.join(', '));
const serie = construireSerie(cat.modeles[0],'6e',5);
ok(!ouvrir(serie.replace(' 6e 1',' 6e 2')).entrainement && !ouvrir(serie.replace(' 6e 1',' CM9 1')).entrainement &&
  !ouvrir(serie.replace('Calcule :','Calcule donc :')).entrainement, 'graine, classe et énoncé altérés : aucun exercice ajouté');
const observer = ctx.sqlqObserver_, reference = ctx.sqkRef12_;
let observes = 0, consultations = 0;
ctx.sqkRef12_=()=>{ consultations++; return reference(); };
ctx.sqlqObserver_=(qs,d)=>{
  if (qs.length===1) {observes++; return {compte:{review:1,block:0}};}
  return observer(qs,d);
};
const controle = construire(serie);
ok(observes===1 && consultations>0 && controle.nb===5 && controle.avert.some(a=>a.includes('sans note')) &&
  ctx.configQuiz_(controle.html).entrainement, 'SQKE consulté et conseil SQLQ distinct sans bloquer la série');
ctx.sqlqObserver_=observer;
ctx.sqkRef12_=reference;
const prefere = ouvrir(serie).entrainement.exercice;
ctx.sqkRef12_=()=>Object.create(null);
const repli = ouvrir(serie).entrainement.exercice;
ctx.sqkRef12_=reference;
ok(prefere.q==='Calcule : 8 × 3' && prefere.a===24 && repli.q==='Calcule : 8 × 12' && repli.a===96,
  'SQKE privilégie un fait connu, le calcul SQGE reste utilisable hors référentiel');
// Séries enregistrées avec le catalogue 0.7 (marqueur « 7 », conversions sans espace des milliers) : entraînement conservé.
const conv = cat.modeles.find(m => m.id === 'maths-conversion-longueur');
let graineV7 = 0, serieV7;
for (let g = 1; g < 200 && !serieV7; g++) { const r = gen({modele:conv.id,version:conv.version,classe:'6e',graine:g,format:'N',nombre:5});
  if (r.exercices.some(e => /\d \d{3}/.test(e.ligne))) { graineV7 = g; serieV7 = r; } }
const v7 = l => l.replace(/(\d) (?=\d{3}(?!\d))/g, '$1');
const texteV7 = ['T|Essai|x|maths|🧮|⭐', ...serieV7.exercices.map(e => v7(e.ligne)), '# Entrainement ' + [conv.id, 7, '6e', graineV7].join(' ')].join('\n');
const lignesV7 = texteV7.split('\n').slice(1, -1);
ok(conv.version === 9 && ouvrir(texteV7).entrainement?.notion === conv.id &&
  !ouvrir(texteV7.replace(lignesV7[0], lignesV7[0].replace(/(\d+) /, (x, n) => (Number(n) + 1) + ' '))).entrainement &&
  !ouvrir(texteV7.replace(' 7 6e ', ' 8 6e ')).entrainement, 'série du catalogue 0.7 (graine ' + graineV7 + ') : entraînement conservé, ligne altérée ou version inconnue refusées');
process.exit(echecs ? 1 : 0);
