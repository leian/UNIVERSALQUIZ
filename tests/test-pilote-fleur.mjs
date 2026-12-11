import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const lire = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const page = lire('src/page-ajouter.html');
const fonction = (nom, fin) => page.slice(page.indexOf(nom), page.indexOf(fin));
const catalogue = JSON.parse(lire('docs/illustrations/index.json'));
const chargerQuiz = new Function('chargerIllus', 'fetch', 'URL_ILLUS',
  fonction('  async function illustrations(', '  window.__illustrations') +
  fonction('  function ajouterQuestionsFleur(', '  async function creer(') +
  'return { ajouterQuestionsFleur, illustrations };');
const ressources = async url => ({ ok: true, text: async () => lire('docs/illustrations/' + url.split('/').pop()) });
const pilote = chargerQuiz(async () => catalogue, ressources, 'https://leian.github.io/UNIVERSALQUIZ/illustrations/');

const questions = [
  'S|Que transporte le pollen ?|Les cellules reproductrices mâles|Le pollen les contient.',
  'V|Une fleur peut devenir un fruit.|V|Le fruit se forme après la fécondation.',
  'Q|Que deviennent les ovules fécondés ?|Des graines|Des feuilles|Des racines|exp=Ils se transforment en graines.',
  'S|Comment appelle-t-on le transport du pollen ?|Pollinisation|Le pollen arrive sur une fleur.',
  'Q|Quel animal peut transporter le pollen ?|Une abeille|Un poisson|Un escargot|exp=Le pollen adhère au corps de l’abeille.',
  'V|Le vent peut transporter du pollen.|V|Le pollen de certaines plantes voyage par le vent.',
  'Q|Quel gaz les feuilles prélèvent-elles pour fabriquer des sucres ?|Dioxyde de carbone|Oxygène|Hélium|exp=Les feuilles utilisent le dioxyde de carbone.',
  'V|Les feuilles utilisent la lumière pour fabriquer des sucres.|V|C’est la photosynthèse.',
  'S|Que prélève la plante dans le sol avec les sels minéraux ?|De l’eau|L’eau et les sels minéraux sont absorbés ensemble.',
  'Q|Quelle partie de la fleur se transforme en fruit ?|L’ovaire|Le pétale|Le sépale|exp=L’ovaire se développe après la fécondation.',
  'V|Un grain de pollen pèse autant qu’une graine.|F|Le pollen est généralement bien plus petit.',
  'O|Range ces étapes de la reproduction.|Pollinisation|Fécondation|Formation des graines|exp=Le pollen arrive avant la fécondation.',
  'S|Que peut donner une graine qui germe ?|Une jeune plante|La germination permet le développement de la plantule.'
];
const bloc = ['T|La plante à fleurs|Révision|sciences|🌼|🌱', '# Notions : reproduction et organes',
  '# Supports : fleur-en-coupe;organes-plante', ...questions].join('\n');
assert.equal(pilote.ajouterQuestionsFleur(bloc.replace(';organes-plante', '')), null);
const enrichi = pilote.ajouterQuestionsFleur(bloc);
assert.ok(pilote.ajouterQuestionsFleur(bloc.replace(';organes-plante', '|organes-plante')));
const resolu = await pilote.illustrations(enrichi);
const contexte = createContext({});
runInContext(lire('build/Code.gs'), contexte);
const compiler = runInContext('construireQuiz_', contexte);
const r = compiler(resolu);
assert.deepEqual([r.nb, r.jouables, r.illustrees], [20, 20, 7], JSON.stringify(r.avert));
const reserve = await pilote.illustrations(pilote.ajouterQuestionsFleur(bloc + '\n' +
  questions[0] + '\nQ|Question sans explication ?|Oui|Non|Peut-être\n' +
  'S|Comment nomme-t-on une plante juste après sa germination ?|Plantule|La plantule se développe à partir de la graine.'));
const avecReserve = compiler(reserve, '', '', true);
assert.deepEqual([avecReserve.nb, avecReserve.jouables, avecReserve.illustrees], [20, 20, 7]);
assert.equal(compiler(reserve).nb, 21);
const avecZoneInconnue = await pilote.illustrations(enrichi.replace('|petale|', '|inconnue|'));
assert.equal(compiler(avecZoneInconnue).illustrees, 6);
const sansCatalogue = chargerQuiz(async () => { throw new Error('indisponible'); }, ressources, '');
assert.equal(compiler(await sansCatalogue.illustrations(enrichi)).illustrees, 0);

// Vérifier le refus avant toute tentative de publication Drive.
runInContext('interdit_ = () => false; installer_ = () => { throw new Error("Écriture inattendue"); };', contexte);
const publier = runInContext('apiAjouterQuiz', contexte);
assert.match(publier(avecZoneInconnue, [], '', '', true).erreur, /6 illustrées/);
assert.match(publier(resolu.replace(questions[0] + '\n', ''), [], '', '', true).erreur, /19 questions/);
console.log('Pilote fleur : 20 questions jouables dont 7 illustrées, zones et publication contrôlées.');
