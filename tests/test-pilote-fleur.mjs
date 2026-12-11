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
  'return { ajouterQuestionsFleur, ajouterQuestionsIllustrees, illustrations };');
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
const reponseGrok = `T|La fleur et les organes de la plante|Découvre les secrets de la fleur et de la plante !|sciences|🌸|🌱
# Notions : pétale, sépale, pistil, étamine, ovaire, pédoncule floral, fleur, fruit, tige, entre-nœud, bourgeon axillaire, feuille, limbe, pétiole, racine pivotante, racine latérale, système caulinaire, système racinaire
# Supports : fleur-en-coupe|organes-plante
Q|Quel est le nom de la partie colorée de la fleur qui attire les insectes ?|Pétale|Sépale|Étamine|exp=Le pétale est la pièce colorée de la fleur qui attire les pollinisateurs.
Q|Comment s'appelle la partie verte située à la base de la fleur qui protège le bourgeon ?|Sépale|Pétale|Pistil|exp=Le sépale est la pièce verte qui protège la fleur avant son éclosion.
V|L'étamine est l'organe mâle de la fleur.|V|L'étamine produit le pollen et constitue l'organe reproducteur mâle.
S|Quel organe de la fleur contient l'ovaire ?|Le pistil|Le pistil est l'organe femelle qui porte l'ovaire à sa base.
Q|Quelle partie de la fleur porte le pistil et les étamines ?|Pédoncule floral|Pétale|Limbe|exp=Le pédoncule floral est la tige qui soutient la fleur.
V|L'ovaire se trouve au sommet du pistil.|F|L'ovaire est situé à la base du pistil.
S|Nomme les deux parties principales d'une feuille.|Limbe et pétiole|Le limbe est la partie plate et le pétiole relie la feuille à la tige.
Q|Comment s'appelle la tige souterraine qui ancre la plante et absorbe l'eau ?|Racine|Tige|Pétiole|exp=La racine fixe la plante dans le sol et absorbe l'eau et les sels minéraux.
V|Le système caulinaire est la partie aérienne de la plante.|V|Le système caulinaire comprend la tige, les feuilles et les fleurs.
O|Ordonne les organes de la plante de haut en bas.|Fleur|Tige|Racine|exp=La fleur est en haut, la tige au milieu et la racine en bas.
Q|Quel organe se développe après la fleur et contient les graines ?|Fruit|Bourgeon axillaire|Entre-nœud|exp=Le fruit se forme après la fécondation et protège les graines.
S|Comment s'appelle l'espace entre deux nœuds sur la tige ?|Entre-nœud|L'entre-nœud est la portion de tige située entre deux nœuds.
V|Le bourgeon axillaire se trouve à l'aisselle d'une feuille.|V|Le bourgeon axillaire est situé à l'angle formé par la feuille et la tige.`;
const grokEnrichi = pilote.ajouterQuestionsFleur(reponseGrok);
assert.ok(grokEnrichi, 'La réponse brute de Grok utilise | entre les deux supports');
const grokCompile = compiler(await pilote.illustrations(grokEnrichi), '', '', true);
assert.deepEqual([grokCompile.nb, grokCompile.jouables, grokCompile.illustrees], [20, 20, 7]);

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

// Les leçons partielles ne déclenchent que les zones explicitement étudiées.
const lecon = (notions, q) => ['T|Révision|La leçon|sciences|📘|⭐', '# Notions : ' + notions, q].join('\n');
const eau = lecon('évaporation ; condensation ; précipitations', questions[0]);
const eauEnrichie = pilote.ajouterQuestionsIllustrees(eau, catalogue, '6e');
assert.match(eauEnrichie, /bibli:cycle-naturel-eau/);
assert.match(eauEnrichie, /^E\|/m);
assert.doesNotMatch(eauEnrichie, /ruissellement|\|fleuve=/);
assert.equal(pilote.ajouterQuestionsIllustrees(eau, catalogue, 'CP'), eau);
const notionsGrok = "vaporisation (évaporation) ; élévation de la vapeur d’eau ; liquéfaction et formation des nuages ; précipitation (pluie, neige, grêle) ; solidification ; fusion ; infiltration et nappes souterraines ; ruissellement et cours d’eau ; cycle fermé de l’eau ; quantité d’eau constante sur Terre";
const eauGrok = pilote.ajouterQuestionsIllustrees(lecon(notionsGrok, questions[0]), catalogue, '6e');
assert.match(eauGrok, /bibli:cycle-naturel-eau/);
assert.match(eauGrok, /\|evaporation\|/);
assert.match(eauGrok, /\|condensation\|/);
assert.match(eauGrok, /\|precipitations=/);
assert.match(eauGrok, /\|ruissellement=/);
assert.doesNotMatch(eauGrok, /\|fleuve[|=]/);
assert.match(eauGrok, /bibli:eau-changements-etat/);
assert.match(eauGrok, /\|fusion\|/);
assert.match(eauGrok, /\|solidification\|/);
assert.doesNotMatch(eauGrok, /\|(?:vaporisation|liquefaction)[|=]/);
assert.equal(compiler(await pilote.illustrations(eauGrok), '', '', 20).illustrees, 5);
const etats = pilote.ajouterQuestionsIllustrees(lecon('fusion ; solidification ; vaporisation ; liquéfaction', questions[0]), catalogue, '6e');
assert.match(etats, /bibli:eau-changements-etat/);
assert.doesNotMatch(etats, /bibli:cycle-naturel-eau/);
assert.equal(compiler(await pilote.illustrations(etats), '', '', 20).illustrees, 3);
const glace = pilote.ajouterQuestionsIllustrees(lecon('fusion', questions[0]), catalogue, '6e');
assert.match(glace, /\|fusion\|/);
assert.doesNotMatch(glace, /\|(?:solidification|vaporisation|liquefaction)[|=]/);
assert.equal(compiler(await pilote.illustrations(glace), '', '', 20).illustrees, 1);
const synonymesEau = pilote.ajouterQuestionsIllustrees(lecon('vaporisation ; liquéfaction', questions[0]), catalogue, '6e');
assert.equal(compiler(await pilote.illustrations(synonymesEau), '', '', 20).illustrees, 2);
const lune = lecon('pleine Lune', questions[0]);
const luneEnrichie = pilote.ajouterQuestionsIllustrees(lune, catalogue, '6e');
assert.match(luneEnrichie, /bibli:lune-quatre-phases/);
assert.doesNotMatch(luneEnrichie, /premier quartier/);
const sansVisuel = lecon('orbites des planètes', questions[0]);
assert.equal(pilote.ajouterQuestionsIllustrees(sansVisuel, catalogue, '6e'), sansVisuel);
assert.equal(pilote.ajouterQuestionsIllustrees(eau, null, '6e'), eau);
const eauCompile = compiler(await pilote.illustrations(eauEnrichie), '', '', 20);
assert.deepEqual([eauCompile.nb, eauCompile.illustrees], [3, 2]);
assert.deepEqual([compiler(sansVisuel, '', '', 20).nb, compiler(sansVisuel, '', '', 20).illustrees], [1, 0]);
assert.ok(compiler(sansVisuel).erreur);
const sansDessins = compiler(await sansCatalogue.illustrations(eauEnrichie), '', '', 20);
assert.deepEqual([sansDessins.nb, sansDessins.illustrees], [1, 0]);

// Une notion ambiguë ne suffit pas à déclencher un schéma d’une autre matière.
const cercle = lecon('centre du cercle ; rayon ; diamètre', questions[0]).replace('|sciences|', '|mathématiques|');
const cercleEnrichi = pilote.ajouterQuestionsIllustrees(cercle, catalogue, '6e');
assert.match(cercleEnrichi, /bibli:cercle-rayon-corde/);
assert.doesNotMatch(cercleEnrichi, /corde=/);
assert.equal(compiler(await pilote.illustrations(cercleEnrichi), '', '', 20).illustrees, 2);
const diagnosticCercle = {};
const cercleObserve = pilote.ajouterQuestionsIllustrees(
  lecon('cercle ; centre ; rayon ; diamètre ; corde', questions[0]).replace('|sciences|', '|mathématiques|'),
  catalogue, '6e', diagnosticCercle);
assert.deepEqual(diagnosticCercle.candidats, ['cercle-rayon-corde (rayon, diametre, corde)']);
assert.deepEqual(diagnosticCercle.planches, ['cercle-rayon-corde']);
assert.match(cercleObserve, /\|rayon\|/);
assert.match(cercleObserve, /\|diametre=diamètre\|corde=corde\|/);
assert.equal(compiler(await pilote.illustrations(cercleObserve), '', '', 20).illustrees, 2);

const cercleSciences = cercle.replace('|mathématiques|', '|sciences|');
assert.equal(pilote.ajouterQuestionsIllustrees(cercleSciences, catalogue, '6e'), cercleSciences);

const fractions = lecon('un quart ; trois quarts', questions[0]).replace('|sciences|', '|maths|');
const fractionsEnrichies = pilote.ajouterQuestionsIllustrees(fractions, catalogue, '6e');
assert.match(fractionsEnrichies, /bibli:fraction-surface-quarts/);
assert.doesNotMatch(fractionsEnrichies, /deux-quarts|quatre-quarts/);
assert.equal(compiler(await pilote.illustrations(fractionsEnrichies), '', '', 20).illustrees, 2);

const carte = lecon('Amérique du Nord ; océan Atlantique', questions[0]).replace('|sciences|', '|Géographie|');
const carteEnrichie = pilote.ajouterQuestionsIllustrees(carte, catalogue, '6e');
assert.match(carteEnrichie, /bibli:continents-oceans/);
assert.match(carteEnrichie, /\|amerique-nord\|/);
assert.match(carteEnrichie, /\|atlantique\|/);
assert.equal(compiler(await pilote.illustrations(carteEnrichie), '', '', 20).illustrees, 2);

const classementGrok = "C|Classe ces changements d'état|Passage à l'état gazeux: vaporisation; Passage à l'état solide: solidification|Passage à l'état liquide: fusion; liquéfaction|exp=Chaque catégorie correspond à l’état final.";
const lireFormat = runInContext('lireFormatLignes_', contexte);
const groupesGrok = lireFormat(lecon('changements d’état', classementGrok)).questions[0].groupes;
assert.deepEqual(JSON.parse(JSON.stringify(groupesGrok.map(g => g.items))), [['vaporisation'], ['solidification'], ['fusion', 'liquéfaction']]);

// Passation du 11 déc. 2026 : notions et matières telles que les IA les écrivent réellement.
const planches = (texte, classe) => { const d = {}; pilote.ajouterQuestionsIllustrees(texte, catalogue, classe, d); return d.planches.join(','); };
const cercleIA = notions => lecon(notions, questions[0]).replace('|sciences|', '|maths|');
for (const notions of ['Le cercle ; le centre ; le rayon ; le diamètre ; la corde', 'cercle ; centre ; rayons ; diamètres ; cordes',
  'rayon : segment du centre au cercle ; diamètre : corde passant par le centre ; corde : segment joignant deux points du cercle']) {
  const enrichiIA = pilote.ajouterQuestionsIllustrees(cercleIA(notions), catalogue, '6e');
  assert.match(enrichiIA, /^Z\|Touche le rayon représenté\.\|rayon\|/m, notions);
  assert.match(enrichiIA, /^E\|[^\n]*\|diametre=diamètre\|corde=corde\|/m, notions);
  assert.equal(compiler(await pilote.illustrations(enrichiIA), '', '', 20).illustrees, 2, notions);
}
assert.equal(planches(cercleIA('rayon ; diamètre ; corde').replace('|maths|', '|Géométrie|'), '6e'), 'cercle-rayon-corde');
for (const m of ['Sciences et technologie', 'Sciences de la vie et de la Terre', 'Physique-chimie', 'SVT'])
  assert.equal(planches(lecon(notionsGrok, questions[0]).replace('|sciences|', '|' + m + '|'), '6e'), 'cycle-naturel-eau,eau-changements-etat', m);
assert.equal(planches(lecon('fusion', questions[0]).replace('|sciences|', '|Sciences économiques et sociales|'), '6e'), '');
for (const m of ['Histoire-géographie', 'Histoire-Géo'])
  assert.equal(planches(lecon('Afrique ; Asie ; océan Atlantique', questions[0]).replace('|sciences|', '|' + m + '|'), 'CM1'), 'continents-oceans', m);
// « condensation » au sens du gaz vers le solide ne donne jamais l’étiquette « liquéfaction ».
for (const notions of ['fusion ; solidification ; condensation (passage direct du gaz au solide)', 'fusion ; solidification ; condensation solide (givre)']) {
  const gazSolide = pilote.ajouterQuestionsIllustrees(lecon(notions, questions[0]), catalogue, '6e');
  assert.match(gazSolide, /\|fusion\|/);
  assert.doesNotMatch(gazSolide, /liquefaction|\|condensation[|=]/, notions);
}
// Une leçon de sécurité limitée aux équipements ne reçoit jamais la planche CLP, quel que soit son titre.
for (const titreSecurite of ['Les règles de sécurité', 'Les pictogrammes de sécurité', 'Sécurité en laboratoire']) {
  const equipements = ['T|' + titreSecurite + '|Révision|Chimie|🧪|🥽', '# Notions : blouse ; lunettes de protection ; gants ; cheveux attachés ; produits toxiques',
    'Q|Que signifie le pictogramme avec des lunettes ?|Port de lunettes obligatoire|Produit inflammable|Gaz sous pression|exp=C’est une obligation.'].join('\n');
  assert.equal(planches(equipements, 'adulte'), '', titreSecurite);
}

// Réponse Grok originale sur l’eau (message complet, transmis par Yan le 11 déc. 2026), importée à la main en 6e.
const grokEau = lire('tests/recettes/grok-eau-original.md');
const diagnosticGrok = {};
const grokEauEnrichi = pilote.ajouterQuestionsIllustrees(grokEau, catalogue, '6e', diagnosticGrok);
assert.deepEqual(diagnosticGrok.planches, ['cycle-naturel-eau', 'eau-changements-etat']);
const grokEauCompile = compiler(await pilote.illustrations(grokEauEnrichi), '', '', 20);
assert.deepEqual([grokEauCompile.nb, grokEauCompile.jouables, grokEauCompile.illustrees], [20, 20, 5], JSON.stringify(grokEauCompile.avert));
const classementEau = runInContext('lireFormatLignes_', contexte)(grokEau).questions.find(q => q.groupes);
assert.deepEqual(JSON.parse(JSON.stringify(classementEau.groupes.map(g => g.items))), [['vaporisation'], ['solidification'], ['fusion', 'liquéfaction']]);
const suspectsPage = new Function(fonction('  function suspects(', '  window.__suspects') + 'return suspects;')();
const etatsSignales = suspectsPage(grokEau).filter(x => x.motifs.some(m => /changement d’état/.test(m)));
assert.deepEqual(etatsSignales.map(x => x.ligne.slice(0, 60)), ['V|La transformation de la vapeur en cristaux de glace est un']);
assert.match(etatsSignales[0].motifs.join(), /condensation solide/);
const etatsJustes = ['T|t|a|sciences|💧|💦', 'Q|Comment s’appelle le passage de l’eau liquide à l’état de vapeur ?|vaporisation|fusion|solidification|exp=x',
  'V|Le passage direct de l’état gazeux à l’état solide est une condensation solide.|V|x', 'S|Comment appelle-t-on le passage de la glace à l’eau liquide ?|fusion|x'].join('\n');
assert.equal(suspectsPage(etatsJustes).filter(x => x.motifs.some(m => /changement d’état/.test(m))).length, 0);
assert.equal(suspectsPage('V|La fusion est le passage de l’état solide à l’état liquide.|F|x')[0].motifs[0], 'changement d’état : l’affirmation semble juste mais est marquée fausse');
assert.match(suspectsPage('Q|Comment s’appelle le passage direct du gaz au solide ?|sublimation|fusion|vaporisation|exp=x')[0].motifs[0], /condensation solide/);

// Les schémas sans modèle dédié utilisent le titre et les zones du catalogue.
const clp = lecon('pictogrammes CLP ; inflammable ; corrosif ; gaz sous pression ; toxique', questions[0])
  .replace('|sciences|', '|technique|');
const clpEnrichi = pilote.ajouterQuestionsIllustrees(clp, catalogue, 'adulte');
assert.match(clpEnrichi, /bibli:pictogrammes-clp/);
assert.doesNotMatch(clpEnrichi, /\|environnement[|=]|\|irritant[|=]/);
assert.equal(compiler(await pilote.illustrations(clpEnrichi), '', '', 20).illustrees, 3);
assert.equal(pilote.ajouterQuestionsIllustrees(clp, catalogue, '6e'), clp);
const securite = lecon('toxique ; nocif irritant ; dangereux pour l’environnement ; gaz sous pression ; comburant', questions[0])
  .replace('T|Révision|', 'T|Sécurité en laboratoire|');
const diagnosticSecurite = {};
const securiteEnrichie = pilote.ajouterQuestionsIllustrees(securite, catalogue, 'adulte', diagnosticSecurite);
assert.equal(diagnosticSecurite.matiere, 'sciences');
assert.match(diagnosticSecurite.notions, /toxique/);
assert.ok(diagnosticSecurite.candidats.some(x => x.startsWith('pictogrammes-clp (')));
assert.deepEqual(diagnosticSecurite.planches, ['pictogrammes-clp']);
assert.match(securiteEnrichie, /bibli:pictogrammes-clp/);
assert.match(securiteEnrichie, /\|toxicite-aigue\|/);
assert.match(securiteEnrichie, /\|irritant\|/);
assert.match(securiteEnrichie, /\|environnement=/);
assert.doesNotMatch(securiteEnrichie, /\|comburant[|=]/);
assert.equal(compiler(await pilote.illustrations(securiteEnrichie), '', '', 20).illustrees, 3);
const securiteSansDangers = securite.replace(/# Notions : [^\n]*/, '# Notions : lunettes de sécurité ; blouse ; gants');
assert.equal(pilote.ajouterQuestionsIllustrees(securiteSansDangers, catalogue, 'adulte'), securiteSansDangers);
const securiteSansNotions = securite.replace(/^# Notions.*\n/m, '');
const diagnosticSansNotions = {};
assert.equal(pilote.ajouterQuestionsIllustrees(securiteSansNotions, catalogue, 'adulte', diagnosticSansNotions), securiteSansNotions);
assert.equal(diagnosticSansNotions.notions, '');
assert.deepEqual(diagnosticSansNotions.planches, []);
const retourGemini = [
  'T|Sécurité en laboratoire|Révision|Chimie|🧪|⚠️',
  '# Notions : Pictogramme de sécurité ; Règle impérative ; Équipement de protection ; Manipulation de tube ; Risque chimique ; Danger environnemental',
  'Q|Quel danger indique le pictogramme de la flamme ?|Inflammable|Corrosif|Gaz sous pression|exp=La flamme indique un danger d’incendie.',
  'Q|Que signifie le pictogramme de la bouteille ?|Gaz sous pression|Inflammable|Corrosif|exp=La bouteille signale un gaz sous pression.'
].join('\n');
const clpDepuisReponses = pilote.ajouterQuestionsIllustrees(retourGemini, catalogue, 'adulte');
assert.match(clpDepuisReponses, /bibli:pictogrammes-clp/);
assert.match(clpDepuisReponses, /\|inflammable\|/);
assert.match(clpDepuisReponses, /\|gaz-pression=/);
assert.doesNotMatch(clpDepuisReponses, /\|corrosif[|=]/);
assert.equal(compiler(await pilote.illustrations(clpDepuisReponses), '', '', 20).illustrees, 2);
const sansQuestionsVisuelles = retourGemini.replace(/pictogramme de la /g, 'danger de la ');
assert.equal(pilote.ajouterQuestionsIllustrees(sansQuestionsVisuelles, catalogue, 'adulte'), sansQuestionsVisuelles);
assert.match(pilote.ajouterQuestionsIllustrees(clp.replace('|technique|', '|sciences|'), catalogue, 'adulte'), /bibli:pictogrammes-clp/);
const ambigu = lecon('membrane', questions[0]);
assert.equal(pilote.ajouterQuestionsIllustrees(ambigu, catalogue, '6e'), ambigu);
const explicite = clp + '\nF|manuel|bibli:pictogrammes-clp';
assert.equal(pilote.ajouterQuestionsIllustrees(explicite, catalogue, 'adulte'), explicite);

// Chaque entrée du catalogue dispose d’un chemin de génération et de rendu.
for (const item of catalogue.items) {
  const texte = [
    ['T', item.titre, 'Révision', item.matiere, '📘', '⭐'].join('|'),
    '# Notions : ' + item.zones.flatMap(([id, libelle]) => [id, libelle]).join(' ; '),
    'V|La fiche porte un titre.|V|Le titre indique le thème.'
  ].join('\n');
  const enrichi = pilote.ajouterQuestionsIllustrees(texte, catalogue, item.classes[0]);
  assert.ok(enrichi.includes('|bibli:' + item.id + '\n'), item.id);
  const resultat = compiler(await pilote.illustrations(enrichi), '', '', 20);
  assert.ok(resultat.illustrees > 0, item.id + ' ' + JSON.stringify(resultat.avert));
}

// Vérifier l’enregistrement automatique des quiz courts et sans schéma.
let publications = 0;
contexte.enregistrer = () => { publications++; };
runInContext(`
  interdit_ = () => false;
  installer_ = () => ({ dossier: { createFile: enregistrer } });
  nomLibre_ = () => 'revision';
  viderCatalogue_ = () => {};
  copierAussi_ = () => [];
  compteTest_ = () => false;
  var MimeType = { HTML: 'text/html' };
`, contexte);
const publier = runInContext('apiAjouterQuiz', contexte);
assert.equal(publier(avecZoneInconnue, [], '', '', 20).ok, true);
assert.equal(publier(resolu.replace(questions[0] + '\n', ''), [], '', '', 20).nb, 19);
assert.equal(publier(sansVisuel, [], '', '', 20).ok, true);
assert.ok(publier(sansVisuel, [], '', '', false).erreur);
assert.equal(publications, 3);
console.log('Quiz illustrés : sélection locale, leçons partielles et publication automatique vérifiées.');
