// Recette de bout en bout des unités des réponses N de SQGE (audit AUD-066). Hors tests/test.mjs.
// Usage : node construire.mjs && node tests/sqge/recette-aud066.mjs
// Chaîne réelle : sqgeGenerer_ (build/Code.gs, catalogue intégré, vrai exerciceR_) → ligne N → construireQuiz_ (vrai parseur)
// → question {a, tol, unit} → bonneNombreN du moteur (bloc NOMBRE-STRICT de moteur-quiz.js, extrait tel quel).
// Pour chaque modèle N et chaque graine : saisies justes (nombre seul, avec la bonne unité, espaces, virgule) acceptées ;
// mauvaise unité, unité d'une autre grandeur, préfixe numérique (« 12abc », « 12/5 », « 12+3 »), valeur voisine refusés.
// CC BY-NC 4.0 — SoccaQuiz (leian).
import { readFileSync } from 'fs'; import vm from 'vm'; import { join, dirname } from 'path'; import { fileURLToPath } from 'url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const ctx = { console }; vm.createContext(ctx); vm.runInContext(readFileSync(join(R, 'build', 'Code.gs'), 'utf8'), ctx);
const gen = vm.runInContext('sqgeGenerer_', ctx), cat = vm.runInContext('SQGE_CATALOGUE_', ctx), exR = vm.runInContext('exerciceR_', ctx), construire = vm.runInContext('construireQuiz_', ctx);
const mq = readFileSync(join(R, 'moteur', 'commun', 'moteur-quiz.js'), 'utf8');
const bloc = mq.slice(mq.indexOf('/*NOMBRE-STRICT-DEBUT*/'), mq.indexOf('/*NOMBRE-STRICT-FIN*/'));
// le bloc utilise forme(), UNITES et UNITE_CANON définis juste avant lui dans le moteur : on reprend ces lignes telles quelles
const avant = mq.slice(mq.indexOf('  const UNITES ='), mq.indexOf('/*NOMBRE-STRICT-DEBUT*/'));
const forme = mq.slice(mq.indexOf('  function forme('), mq.indexOf('\n  }\n', mq.indexOf('  function forme(')) + 4);
const bonneNombreN = new Function('const STRICT = {}, SANS_ACC = {};\n' + forme + avant + bloc + '\nreturn bonneNombreN;')();
const fr = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const AUTRE = { cm: ['m', 'mm', 'cm²', 'km'], 'cm²': ['cm', 'm²', 'mm²'], mm: ['cm', 'm'], m: ['cm', 'mm'] };
const out = { modeles: {}, ecarts: [] }; let essais = 0;
for (const m of cat.modeles) {
  const st = { lignes: 0, unites: {}, juste: 0, refuse: 0 };
  for (let g = 0; g < 40; g++) {
    const r = gen({ modele: m.id, version: m.version, format: 'N', nombre: 20, graine: g }, exR);
    if (r.statut !== 'candidat') { out.ecarts.push(m.id + ' g' + g + ' ' + r.raison); continue; }
    const q = construire('T|E|x|maths|🧪|🔬\n' + r.exercices.map(e => e.ligne).join('\n'));
    if (!q.html) { out.ecarts.push(m.id + ' g' + g + ' parseur ' + JSON.stringify(q).slice(0, 120)); continue; }
    const qs = JSON.parse(q.html.match(/"questions":\s*(\[.*?\])\s*[,}]/s)[1]);
    if (qs.length !== r.exercices.length) out.ecarts.push(m.id + ' g' + g + ' ' + qs.length + '/' + r.exercices.length);
    qs.forEach((x, i) => {
      st.lignes++; const ligne = r.exercices[i].ligne, val = ligne.split('|')[2], u = x.unit || '';
      st.unites[u || '(aucune)'] = (st.unites[u || '(aucune)'] || 0) + 1;
      const attendueLigne = (val.match(/^\d+ (.+)$/) || [])[1] || '';
      if (u !== attendueLigne) out.ecarts.push(m.id + ' unité perdue : ' + ligne);
      const a = x.a, sp = u ? ' ' + u : '';
      const justes = [String(a), String(a) + sp, fr(a) + sp, ' ' + a + ' ', String(a) + ',0' + sp, String(a) + u];
      const faux = [String(a + 1), String(a) + 'abc', a + '/5', a + '+3', '1 ' + a].concat(a ? ['-' + a] : []).concat((AUTRE[u] || (u ? [] : ['cm'])).map(w => a + ' ' + w));
      if (!u) faux.splice(faux.indexOf(a + ' cm'), 1); // sans unité attendue, « 12 cm » est une unité ajoutée : jugé à part
      justes.forEach(s => { essais++; if (bonneNombreN(x, s)) st.juste++; else out.ecarts.push(m.id + ' refusé à tort « ' + s + ' » pour ' + ligne); });
      faux.forEach(s => { essais++; if (!bonneNombreN(x, s)) st.refuse++; else out.ecarts.push(m.id + ' accepté à tort « ' + s + ' » pour ' + ligne); });
    });
  }
  out.modeles[m.id] = st;
}
out.essais = essais; out.nbEcarts = out.ecarts.length; out.ecarts = out.ecarts.slice(0, 15);
console.log(JSON.stringify(out, null, 1));
process.exit(out.nbEcarts ? 1 : 0);
