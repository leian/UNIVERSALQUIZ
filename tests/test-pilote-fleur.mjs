import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const lire = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const page = lire('src/page-ajouter.html');
const fonction = (nom, fin) => page.slice(page.indexOf(nom), page.indexOf(fin));
const catalogue = JSON.parse(lire('docs/illustrations/index.json'));
const chargerQuiz = new Function('chargerIllus', 'fetch', 'SQIllustrations',
  fonction('  const illustrations = ', '  window.__illustrations') +
  fonction('  // Chaque question déclare', '  async function creer(') +
  'return { ajouterQuestionsIllustrees, illustrations };');
const ressources = async url => { const t = lire('docs/illustrations/' + url.split('/').pop()); return { ok: true, text: async () => t, json: async () => JSON.parse(t) }; };
// commun/illustrations.js : même code pour « Coller et créer » et la bibliothèque de quiz du tableau de bord
const contexteIllus = createContext({ fetch: ressources });
runInContext('var window = this;' + lire('moteur/commun/illustrations.js'), contexteIllus);
const SQIllustrations = contexteIllus.SQIllustrations;
const pilote = chargerQuiz(async () => catalogue, ressources, SQIllustrations);

const question = 'S|Que transporte le pollen ?|Les cellules reproductrices mâles|Le pollen les contient.';
const contexte = createContext({});
runInContext(lire('build/Code.gs'), contexte);
const compiler = runInContext('construireQuiz_', contexte);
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
const grokEnrichi = pilote.ajouterQuestionsIllustrees(reponseGrok, catalogue, '6e');
assert.match(grokEnrichi, /bibli:fleur-en-coupe/);
assert.match(grokEnrichi, /bibli:organes-plante/);
const grokCompile = compiler(await pilote.illustrations(grokEnrichi), '', '', 20);
assert.ok(grokCompile.illustrees > 0 && grokCompile.nb <= 20);

// Les leçons partielles ne déclenchent que les zones explicitement étudiées.
const lecon = (notions, q) => ['T|Révision|La leçon|sciences|📘|⭐', '# Notions : ' + notions, q].join('\n');
const eau = lecon('évaporation ; condensation ; précipitations', question);
const eauEnrichie = pilote.ajouterQuestionsIllustrees(eau, catalogue, '6e');
assert.match(eauEnrichie, /bibli:cycle-naturel-eau/);
assert.match(eauEnrichie, /^E\|/m);
assert.doesNotMatch(eauEnrichie, /ruissellement|\|fleuve=/);
assert.match(pilote.ajouterQuestionsIllustrees(eau, catalogue, 'CP'), /bibli:cycle-naturel-eau/);
// 16 déc. 2026 (Yan) : la classe départage les schémas, elle n'en écarte plus aucun (un professeur peut faire réviser une autre classe)
assert.match(pilote.ajouterQuestionsIllustrees(eau, catalogue, 'PS'), /bibli:cycle-naturel-eau/);
assert.match(pilote.ajouterQuestionsIllustrees(eau, catalogue, '2de'), /bibli:cycle-naturel-eau/);
const notionsGrok = "vaporisation (évaporation) ; élévation de la vapeur d’eau ; liquéfaction et formation des nuages ; précipitation (pluie, neige, grêle) ; solidification ; fusion ; infiltration et nappes souterraines ; ruissellement et cours d’eau ; cycle fermé de l’eau ; quantité d’eau constante sur Terre";
const eauGrok = pilote.ajouterQuestionsIllustrees(lecon(notionsGrok, question), catalogue, '6e');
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
assert.equal(compiler(await pilote.illustrations(eauGrok), '', '', 20).illustrees, 7);
const etats = pilote.ajouterQuestionsIllustrees(lecon('fusion ; solidification ; vaporisation ; liquéfaction', question), catalogue, '6e');
assert.match(etats, /bibli:eau-changements-etat/);
assert.doesNotMatch(etats, /bibli:cycle-naturel-eau/);
assert.equal(compiler(await pilote.illustrations(etats), '', '', 20).illustrees, 5);
const glace = pilote.ajouterQuestionsIllustrees(lecon('fusion', question), catalogue, '6e');
assert.match(glace, /\|fusion\|/);
assert.doesNotMatch(glace, /\|(?:solidification|vaporisation|liquefaction)[|=]/);
assert.equal(compiler(await pilote.illustrations(glace), '', '', 20).illustrees, 1);
const synonymesEau = pilote.ajouterQuestionsIllustrees(lecon('vaporisation ; liquéfaction', question), catalogue, '6e');
assert.equal(compiler(await pilote.illustrations(synonymesEau), '', '', 20).illustrees, 2);
const lune = lecon('pleine Lune', question);
const luneEnrichie = pilote.ajouterQuestionsIllustrees(lune, catalogue, '6e');
assert.match(luneEnrichie, /bibli:lune-quatre-phases/);
assert.doesNotMatch(luneEnrichie, /premier quartier/);
const sansVisuel = lecon('orbites des planètes', question);
assert.equal(pilote.ajouterQuestionsIllustrees(sansVisuel, catalogue, '6e'), sansVisuel);
assert.equal(pilote.ajouterQuestionsIllustrees(eau, null, '6e'), eau);
const eauCompile = compiler(await pilote.illustrations(eauEnrichie), '', '', 20);
assert.deepEqual([eauCompile.nb, eauCompile.illustrees], [5, 4]);
assert.deepEqual([compiler(sansVisuel, '', '', 20).nb, compiler(sansVisuel, '', '', 20).illustrees], [1, 0]);
assert.ok(compiler(sansVisuel).erreur);
const contexteSansCatalogue = createContext({ fetch: async url => { if (url.endsWith('index.json')) throw new Error("Catalogue indisponible"); return ressources(url); } });
runInContext('var window = this;' + lire('moteur/commun/illustrations.js'), contexteSansCatalogue);
const sansCatalogue = chargerQuiz(async () => { throw new Error("Catalogue indisponible"); }, ressources, contexteSansCatalogue.SQIllustrations);
const sansDessins = compiler(await sansCatalogue.illustrations(eauEnrichie), '', '', 20);
assert.deepEqual([sansDessins.nb, sansDessins.illustrees], [1, 0]);

// Une notion ambiguë ne suffit pas à déclencher un schéma d’une autre matière.
const cercle = lecon('centre du cercle ; rayon ; diamètre', question).replace('|sciences|', '|mathématiques|');
const cercleEnrichi = pilote.ajouterQuestionsIllustrees(cercle, catalogue, '6e');
assert.match(cercleEnrichi, /bibli:cercle-rayon-corde/);
assert.doesNotMatch(cercleEnrichi, /corde=/);
assert.equal(compiler(await pilote.illustrations(cercleEnrichi), '', '', 20).illustrees, 4);
const diagnosticCercle = {};
const cercleObserve = pilote.ajouterQuestionsIllustrees(
  lecon('cercle ; centre ; rayon ; diamètre ; corde', question).replace('|sciences|', '|mathématiques|'),
  catalogue, '6e', diagnosticCercle);
assert.deepEqual(diagnosticCercle.candidats, ['cercle-rayon-corde (rayon, diametre, corde)']);
assert.deepEqual(diagnosticCercle.planches, ['cercle-rayon-corde']);
assert.match(cercleObserve, /\|rayon\|/);
assert.match(cercleObserve, /\|diametre=diamètre\|corde=corde\|/);
assert.equal(compiler(await pilote.illustrations(cercleObserve), '', '', 20).illustrees, 4);

const cercleSciences = cercle.replace('|mathématiques|', '|sciences|');
assert.equal(pilote.ajouterQuestionsIllustrees(cercleSciences, catalogue, '6e'), cercleSciences);

const fractions = lecon('un quart ; trois quarts', question).replace('|sciences|', '|maths|');
const fractionsEnrichies = pilote.ajouterQuestionsIllustrees(fractions, catalogue, '6e');
assert.match(fractionsEnrichies, /bibli:fraction-surface-quarts/);
assert.doesNotMatch(fractionsEnrichies, /deux-quarts|quatre-quarts/);
assert.equal(compiler(await pilote.illustrations(fractionsEnrichies), '', '', 20).illustrees, 2);

const carte = lecon('Amérique du Nord ; océan Atlantique', question).replace('|sciences|', '|Géographie|');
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
const cercleIA = notions => lecon(notions, question).replace('|sciences|', '|maths|');
for (const notions of ['Le cercle ; le centre ; le rayon ; le diamètre ; la corde', 'cercle ; centre ; rayons ; diamètres ; cordes',
  'rayon : segment du centre au cercle ; diamètre : corde passant par le centre ; corde : segment joignant deux points du cercle']) {
  const enrichiIA = pilote.ajouterQuestionsIllustrees(cercleIA(notions), catalogue, '6e');
  assert.match(enrichiIA, /^Z\|Touche le rayon représenté\.\|rayon\|/m, notions);
  assert.match(enrichiIA, /^E\|[^\n]*\|diametre=diamètre\|corde=corde\|/m, notions);
  assert.equal(compiler(await pilote.illustrations(enrichiIA), '', '', 20).illustrees, 4, notions);
}
assert.equal(planches(cercleIA('rayon ; diamètre ; corde').replace('|maths|', '|Géométrie|'), '6e'), 'cercle-rayon-corde');
for (const m of ['Sciences et technologie', 'Sciences de la vie et de la Terre', 'Physique-chimie', 'SVT'])
  assert.equal(planches(lecon(notionsGrok, question).replace('|sciences|', '|' + m + '|'), '6e'), 'cycle-naturel-eau,eau-changements-etat', m);
assert.equal(planches(lecon('fusion', question).replace('|sciences|', '|Sciences économiques et sociales|'), '6e'), '');
for (const m of ['Histoire-géographie', 'Histoire-Géo'])
  assert.equal(planches(lecon('Afrique ; Asie ; océan Atlantique', question).replace('|sciences|', '|' + m + '|'), 'CM1'), 'continents-oceans', m);
// « condensation » au sens du gaz vers le solide ne donne jamais l’étiquette « liquéfaction ».
for (const notions of ['fusion ; solidification ; condensation (passage direct du gaz au solide)', 'fusion ; solidification ; condensation solide (givre)']) {
  const gazSolide = pilote.ajouterQuestionsIllustrees(lecon(notions, question), catalogue, '6e');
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
assert.deepEqual([grokEauCompile.nb, grokEauCompile.jouables, grokEauCompile.illustrees], [20, 20, 7], JSON.stringify(grokEauCompile.avert));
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
const clp = lecon('pictogrammes CLP ; inflammable ; corrosif ; gaz sous pression ; toxique', question)
  .replace('|sciences|', '|technique|');
const clpEnrichi = pilote.ajouterQuestionsIllustrees(clp, catalogue, 'adulte');
assert.match(clpEnrichi, /bibli:pictogrammes-clp/);
assert.doesNotMatch(clpEnrichi, /\|environnement[|=]|\|irritant[|=]/);
assert.equal(compiler(await pilote.illustrations(clpEnrichi), '', '', 20).illustrees, 5);
assert.match(pilote.ajouterQuestionsIllustrees(clp, catalogue, '6e'), /bibli:pictogrammes-clp/);   // classe = bonus, plus un filtre
const securite = lecon('toxique ; nocif irritant ; dangereux pour l’environnement ; gaz sous pression ; comburant', question)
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
assert.equal(compiler(await pilote.illustrations(securiteEnrichie), '', '', 20).illustrees, 5);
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
assert.equal(compiler(await pilote.illustrations(clpDepuisReponses), '', '', 20).illustrees, 3);
const sansQuestionsVisuelles = retourGemini.replace(/pictogramme de la /g, 'danger de la ');
assert.equal(pilote.ajouterQuestionsIllustrees(sansQuestionsVisuelles, catalogue, 'adulte'), sansQuestionsVisuelles);
assert.match(pilote.ajouterQuestionsIllustrees(clp.replace('|technique|', '|sciences|'), catalogue, 'adulte'), /bibli:pictogrammes-clp/);
const ambigu = lecon('membrane', question);
assert.equal(pilote.ajouterQuestionsIllustrees(ambigu, catalogue, '6e'), ambigu);
const explicite = clp + '\nF|manuel|bibli:pictogrammes-clp';
assert.equal(pilote.ajouterQuestionsIllustrees(explicite, catalogue, 'adulte'), explicite);

// 16 déc. 2026 (Yan) : score par zones citées, classes équivalentes, mots souples, part illustrée visée de 25 à 45 %.
const quizDe = (titre, matiere, notions, n = 10) => ['T|' + titre + '|Révision|' + matiere + '|📘|⭐', '# Notions : ' + notions,
  ...Array.from({ length: n }, (_, i) => 'Q|Question ' + i + ' ?|bonne|faux|faux|faux|exp=x')].join('\n');
const choixIllus = (texte, classe) => { const d = {}; pilote.ajouterQuestionsIllustrees(texte, catalogue, classe, d); return d; };
const respiration = quizDe('La respiration', 'SVT', 'poumons ; trachée ; bronches ; alvéoles pulmonaires ; diaphragme ; dioxygène ; dioxyde de carbone');
assert.equal(choixIllus(respiration, '5e').planches[0], 'appareil-respiratoire', 'zones citées avant les mots-clés, égalité jamais vide');
for (const classe of ['6ème', '6è', 'sixième', '6EME']) assert.deepEqual(choixIllus(quizDe('Le cercle', 'Mathématiques', 'centre ; rayon ; diamètre ; corde'), classe).planches, ['cercle-rayon-corde'], classe);
assert.ok(choixIllus(quizDe('Les triangles', 'Maths', 'triangle isocèle ; triangle équilatéral'), '5e').planches.includes('triangles-cotes'), 'triangle isocèle ↔ triangle isocèle non équilatéral');
assert.ok(!choixIllus(quizDe('La cellule', 'SVT', 'noyau ; membrane ; cytoplasme'), '5e').planches.includes('terre-interieur'), 'noyau ≠ noyau externe');
const long = choixIllus(quizDe('Les êtres vivants', 'SVT', 'noyau ; membrane ; cytoplasme ; poumons ; trachée ; bronches ; diaphragme ; artères ; veines ; capillaires', 40), '5e');
assert.equal(long.planches.length, 3, '40 questions : jusqu’à 3 schémas');
assert.ok(long.part > 0 && long.part <= 45 && long.cible === 45, 'part illustrée sous 45 % — ' + long.part);
const court = choixIllus(quizDe('Le cercle', 'Maths', 'centre ; rayon ; diamètre ; corde'), '6e');
assert.ok(court.part >= 25 && court.part <= 45 && court.cible === 25 && !court.sansSchema.length, '10 questions : 25 % au moins, rien au journal — ' + court.part);
const rate = choixIllus(quizDe('Rome', 'Histoire', 'Romulus et Rémus ; forum ; Sénat'), '6e');
assert.deepEqual(rate.sansSchema, ['Romulus et Rémus', 'forum', 'Sénat'], 'journal des ratés : notions sans schéma');

// Images d'illustration (type « illustration », sans zone) posées par le site sur les questions qui les nomment.
const avecImages = JSON.parse(JSON.stringify(catalogue));
avecImages.items = avecImages.items.filter(i => i.type !== 'illustration');   // images d’essai seulement
avecImages.items.push(...[['ogre-essai', 'L’ogre', ['ogre', 'ogres']], ['monstre-essai', 'Un monstre', ['monstre', 'monstres', 'créature']]]
  .map(([id, titre, mots]) => ({ id, titre, type: 'illustration', matiere: 'francais', classes: ['6e'], mots, image: id + '.webp', w: 1000, h: 700, zones: [] })));
const conte = ['T|Les monstres|Révision|francais|👹|🧌', '# Notions : monstre ; ogre ; apparence',
  'Q|Qu’est-ce qu’un monstre ?|Un être très différent|Un animal|Une plante|exp=x',
  'Q|Quel personnage veut manger le Petit Poucet ?|L’ogre|Le loup|La fée|exp=x',
  'V|L’ogre du Petit Poucet fait peur.|V|x',
  'S|Que veut manger l’ogre ?|les enfants|x',
  'Q|Une créature effrayante peut-elle être bonne ?|Oui|Non|Jamais|exp=x',
  ...Array.from({ length: 5 }, (_, i) => 'V|Affirmation ' + i + '.|V|x')].join('\n');
const dImages = {};
const conteIllustre = pilote.ajouterQuestionsIllustrees(conte, avecImages, '6e', dImages);
assert.ok(dImages.images.length >= 3 && dImages.part >= 25, 'français : images posées jusqu’à la part visée — ' + JSON.stringify(dImages));
assert.doesNotMatch(conteIllustre, /Petit Poucet \?\|L’ogre\|[^\n]*img=illus/, 'jamais d’image qui donne la bonne réponse');
assert.match(conteIllustre, /^V\|L’ogre du Petit Poucet fait peur\.\|V\|x\|img=illus:ogre-essai$/m);
assert.equal(pilote.ajouterQuestionsIllustrees(conte, { ...avecImages, items: avecImages.items.filter(i => i.type !== 'illustration') }, '6e'), conte, 'sans image au catalogue : rien ne change');
const compileImages = compiler(conteIllustre, '', '', 0);
assert.ok(/"img":"illus:ogre-essai"/.test(compileImages.html || ''), 'img=illus:<id> gardé par le serveur — ' + JSON.stringify(compileImages.erreur || compileImages.avert));
assert.equal(pilote.ajouterQuestionsIllustrees(conte.replace('|francais|', '|maths|'), avecImages, '6e'), conte.replace('|francais|', '|maths|'), 'image d’une autre matière : non posée');

// 21 déc. 2026 : une image ne montre jamais la réponse (`montre`, autres déclencheurs) et n'est pas posée hors sujet (`sauf`), avec le vrai catalogue.
const imagesDe = question => { const d = {}; pilote.ajouterQuestionsIllustrees(['T|Lecture|Révision|francais|📖|📚', '# Notions : lecture', question,
  ...Array.from({ length: 9 }, (_, i) => 'V|Affirmation ' + i + '.|V|x')].join('\n'), catalogue, '6e', d); return d.images || []; };
for (const question of ['Q|Combien d’yeux possède le Cyclope ?|un seul|deux|trois|x', 'N|Combien d’yeux a le Cyclope ?|1|0|x', 'V|Le Cyclope a un seul œil.|V|x',
  'Q|Quelle tête a le Minotaure ?|une tête de taureau|une tête de lion|une tête de loup|x', 'Q|Qu’a Méduse à la place des cheveux ?|des serpents|des plumes|des algues|x',
  'Q|En quelle matière est le cheval de Troie ?|en bois|en pierre|en bronze|x', 'Q|En quoi est changée la citrouille ?|en carrosse|en lampe|en pont|x',
  'Q|Dans quel légume est fabriqué le carrosse de Cendrillon ?|une citrouille|une courgette|un navet|x',
  'Q|Qui a écrit Le Petit Prince ?|Saint-Exupéry|Hugo|Verne|x', 'Q|Dans « Elle allume la lampe du salon », quel est le verbe ?|allume|salon|elle|x',
  'Q|De quelle teinte est la barbe de Barbe-Bleue ?|bleue|rouge|noire|x', 'V|La barbe de Barbe-Bleue est bleue.|V|x',
  // Son nom est aussi un attribut visible : abstention conservatrice pour toute pose automatique de ce portrait.
  'Q|Quel secret cache Barbe-Bleue ?|une chambre interdite|un palais|un navire|x',
  'Q|De quelle teinte est le pelage du renard des fables ?|orange|bleu|noir|x', 'V|Le renard des fables a quatre pattes.|V|x',
  // 26 déc. 2026 : revue des 38 images ; description (combien de, que porte, « est / a / porte » en vrai ou faux) et attributs visibles, vrais ou faux.
  'V|Le dragon peut voler.|V|x', 'V|La sorcière est âgée.|V|x', 'V|Le pirate a une jambe de bois.|F|x', 'Q|Que tient le géant dans la main ?|un bâton|une épée|un livre|x',
  'Q|Combien de rames a le navire d’Ulysse ?|six|deux|zéro|x', 'V|Le renard des fables est assis.|F|x', 'Q|Avec quoi le Cyclope est-il habillé ?|une peau|une toge|rien|x'])
  assert.deepEqual(imagesDe(question), [], 'image qui donne la réponse ou hors sujet : ' + question);
for (const [question, id] of [['Q|Que garde le dragon ?|un trésor|un pont|un livre|x', 'dragon'], ['Q|Où vit le Cyclope Polyphème ?|sur une île|en ville|au pôle|x', 'cyclope'],
  ['Q|Qui réveille la princesse ?|le prince|le loup|le roi|x', 'princesse'], ['Q|Que sort Aladin de la lampe merveilleuse ?|un génie|un chat|un pain|x', 'lampe-merveilleuse'], ['Q|Quel animal est trompé par le renard des fables ?|le corbeau|le chat|le loup|x', 'renard-fable'],
  ['V|La fée aide Cendrillon.|V|x', 'fee'], ['S|Combien de temps dure le voyage d’Ulysse ?|dix ans|x', 'ulysse-navire'], ['Q|Pourquoi le roi est-il triste ?|son fils est parti|il pleut|il a faim|x', 'roi-conte']])
  assert.deepEqual(imagesDe(question), [id], 'image attendue : ' + question);

// 26 déc. 2026 : revue visuelle des 38 portraits et objets du lot 017.
const auditVisuel017 = [
  ["dragon","Quelle couleur a le dragon ?","vert","Le dragon est vert.","Que garde le dragon ?","un trésor"],
  ["geant","Quel objet tient le géant ?","un bâton","Le géant tient un bâton.","Quel héros rencontre le géant ?","Jack"],
  ["petit-poucet","Quelle pièce de vêtement porte le Petit Poucet ?","un gilet","Le Petit Poucet porte un gilet.","Que sème le Petit Poucet pour retrouver son chemin ?","des cailloux"],
  ["prince","Quel accessoire porte le prince ?","une cape","Le prince porte une cape.","Pourquoi le prince part-il en voyage ?","pour délivrer un ami"],
  ["princesse","Quel habit porte la princesse ?","une robe","La princesse porte une robe.","Qui réveille la princesse ?","le prince"],
  ["roi-conte","Que porte le roi sur les épaules ?","un manteau","Le roi porte un manteau.","Pourquoi le roi organise-t-il une fête ?","pour célébrer la victoire"],
  ["reine-conte","Quelle est la couleur de la robe de la reine ?","verte","La reine porte une robe.","Pourquoi la reine interroge-t-elle son reflet ?","par jalousie"],
  ["chevalier-conte","De quoi est équipé le chevalier ?","une épée","Le chevalier porte une armure.","Quelle mission confie-t-on au chevalier ?","libérer un prisonnier"],
  ["lutin","Que porte le lutin sur la tête ?","un bonnet","Le lutin porte un bonnet.","Quel service rend le lutin ?","il répare les souliers"],
  ["maratre","Quel habit porte la marâtre ?","une robe","La marâtre porte une robe.","Pourquoi la marâtre rejette-t-elle sa belle-fille ?","par jalousie"],
  ["grotte-conte","De quoi est constituée la grotte ?","des rochers","La grotte est entourée de rochers.","Quel secret cache la grotte ?","un trésor"],
  ["palais-conte","Quels arbres entourent le palais merveilleux ?","des palmiers","Le palais merveilleux a des coupoles.","Qui habite le palais merveilleux ?","un sultan"],
  ["cle-barbe-bleue","En quelle matière est la clé de Barbe-Bleue ?","du métal","La clé de Barbe-Bleue a un anneau.","Pourquoi la clé de Barbe-Bleue est-elle interdite ?","elle ouvre une chambre secrète"],
  ["baguette-magique","Quelle forme termine la baguette magique ?","une étoile","La baguette magique se termine par une étoile.","Quel pouvoir a la baguette magique ?","transformer les objets"],
  ["miroir-magique","Quelle est la forme du miroir magique ?","ovale","Le miroir magique est ovale.","Que répond le miroir magique à la reine ?","que Blanche-Neige est la plus belle"],
  ["carrosse-citrouille","De quel légume vient le carrosse de Cendrillon ?","une citrouille","Le carrosse de Cendrillon a des roues.","À quelle heure le carrosse de Cendrillon disparaît-il ?","minuit"],
  ["pantoufle-verre","Quelle matière compose la pantoufle de verre ?","du verre","La pantoufle de verre a un talon.","Qui perd la pantoufle de verre ?","Cendrillon"],
  ["haricot-geant","Jusqu’où monte le haricot géant ?","aux nuages","Le haricot géant a des feuilles.","Comment Jack obtient-il le haricot géant ?","en échangeant sa vache"],
  ["lampe-merveilleuse","De quelle couleur est la lampe merveilleuse ?","dorée","La lampe merveilleuse a une anse.","Que sort Aladin de la lampe merveilleuse ?","un génie"],
  ["cyclope","Combien d’yeux a le Cyclope ?","un","Le Cyclope porte une ceinture.","Où vit le Cyclope Polyphème ?","sur une île"],
  ["minotaure","Quel animal évoque la tête du Minotaure ?","un taureau","Le Minotaure a des cornes.","Qui vainc le Minotaure ?","Thésée"],
  ["ulysse-navire","Comment avance le navire d’Ulysse ?","avec des rames","Le navire d’Ulysse a une voile.","Pourquoi le navire d’Ulysse rentre-t-il à Ithaque ?","pour retrouver Pénélope"],
  ["cheval-troie","De quoi est fait le cheval de Troie ?","du bois","Le cheval de Troie a des roues.","Que cachent les Grecs dans le cheval de Troie ?","des soldats"],
  ["meduse-mythologie","Qu’a Méduse à la place des cheveux ?","des serpents","Méduse a des serpents sur la tête.","Qui affronte Méduse ?","Persée"],
  ["pirate-aventure","Quel couvre-chef porte le pirate ?","un chapeau","Le pirate porte des bottes.","Pourquoi le pirate cherche-t-il une carte ?","pour trouver un trésor"],
  ["ile-tresor","Quels arbres poussent sur l’île au trésor ?","des palmiers","L’île au trésor possède une plage.","Qui cherche l’île au trésor ?","Jim Hawkins"],
  ["bottes-sept-lieues","De quelle matière sont les bottes de sept lieues ?","du cuir","Les bottes de sept lieues ont des boucles.","Quel pouvoir ont les bottes de sept lieues ?","parcourir de grandes distances"],
  ["renard-fable","De quelle teinte est le renard des fables ?","roux","Le renard des fables a quatre pattes.","Quel animal est trompé par le renard des fables ?","le corbeau"],
  ["ogre","Quel accessoire porte l’ogre ?","une ceinture","L’ogre porte des bottes.","Pourquoi l’ogre poursuit-il les enfants ?","pour les dévorer"],
  ["sorciere","Quel couvre-chef porte la sorcière ?","un chapeau","La sorcière porte une cape.","Quel sort lance la sorcière ?","un sort de sommeil"],
  ["fee","Qu’a la fée dans le dos ?","des ailes","La fée porte une robe.","Que promet la fée à son protégé ?","de l’aider"],
  ["loup","Quelle couleur a le loup ?","gris","Le loup a une queue.","Qui le loup tente-t-il de tromper ?","le Petit Chaperon rouge"],
  ["bete-conte","À quel animal ressemble le visage de la Bête ?","un sanglier","La Bête a un groin.","Pourquoi la Bête est-elle victime d’un sort ?","pour son orgueil"],
  ["barbe-bleue","De quelle teinte est la barbe de Barbe-Bleue ?","bleue","La barbe de Barbe-Bleue est bleue.",null,null],
  ["chateau-conte","Que voit-on au sommet du château ?","des drapeaux","Le château a des tourelles.","Quel événement a lieu dans le château ?","un bal"],
  ["foret-sombre","Que trouve-t-on dans la forêt sombre ?","des arbres","La forêt sombre comporte un chemin.","Pourquoi les enfants traversent-ils la forêt sombre ?","pour rentrer chez eux"],
  ["chaumiere","De quoi est fait le toit de la chaumière ?","de paille","La chaumière a une cheminée.","Qui accueille le voyageur dans la chaumière ?","une vieille dame"],
  ["tour-conte","De quelle forme est la tour isolée ?","ronde","La tour isolée est faite de pierre.","Pourquoi Raiponce est-elle enfermée dans la tour isolée ?","par un sort"]
];
for (const [id, question, reponse, affirmation, contexte, bonneReponse] of auditVisuel017) {
  for (const ligne of ['Q|' + question + '|' + reponse + '|autre possibilité|sans rapport|x', 'V|' + affirmation + '|V|x'])
    assert.deepEqual(imagesDe(ligne), [], id + ' révèle la réponse ou déclenche une image hors sujet : ' + ligne);
  if (contexte)
    assert.ok(imagesDe('Q|' + contexte + '|' + bonneReponse + '|autre possibilité|sans rapport|x').includes(id), id + ' doit rester disponible pour la narration : ' + contexte);
}
assert.equal(auditVisuel017.length, 38);

// Chaque entrée du catalogue dispose d’un chemin de génération et de rendu.
for (const item of catalogue.items.filter(i => i.type !== 'illustration')) {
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

// Le vocabulaire seul suffit, sans titre de planche ni identifiants de zones.
for (const item of catalogue.items.filter(i => i.id.startsWith('en-'))) {
  const mots = item.zones.map(z => z[1]).join(' ; ');
  const texte = 'T|English|Vocabulary|anglais|🌍|⭐\n# Notions : ' + mots + '\nV|Test|V|Explication.';
  for (const classe of ['6e', '5e', '4e', '3e']) {
    assert.ok(pilote.ajouterQuestionsIllustrees(texte, catalogue, classe).includes('|bibli:' + item.id + '\n'), item.id + ' ' + classe);
  }
}

// Les traductions reprennent exactement les mêmes identifiants de zone.
for (const langue of ['anglais', 'espagnol', 'italien', 'allemand']) {
  for (let serie = 1; serie <= 3; serie++) {
    const fichier = 'outils/visuels/lot016/quiz/' + langue + '-' + serie + '.txt';
    const rendu = await SQIllustrations.resoudre(lire(fichier));
    const q = compiler(rendu, '', '', 0);
    assert.equal(q.illustrees, 10, fichier);
    assert.equal(q.avert.length, 0, fichier);
  }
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
const avecZoneInconnue = await pilote.illustrations(grokEnrichi.replace(/^(Z\|[^|]*\|)[^|]+/m, '$1inconnue'));
assert.equal(publier(avecZoneInconnue, [], '', '', 20).ok, true);
const quizCourt = publier(await pilote.illustrations(eauEnrichie), [], '', '', 20);
assert.equal(quizCourt.nb, eauCompile.nb);
assert.ok(quizCourt.nb < 20);
assert.equal(publier(sansVisuel, [], '', '', 20).ok, true);
assert.ok(publier(sansVisuel, [], '', '', false).erreur);
assert.equal(publications, 3);
// schéma muet et définitions sur un schéma de la bibliothèque : « mode=… » n'est pas une zone (la ligne E reste)
const muet = await pilote.illustrations(['T|Filtrer|x|sciences|⚗️|🫗', 'F|f|bibli:filtration-du-sable',
  'E|Complète le schéma muet.|filtre=Papier filtre|residu=Résidu|filtrat=Filtrat|Retiens-les.|sch=f|mode=muet',
  'E|Place chaque définition.|filtre=Feuille poreuse qui retient les grains.|residu=Matière solide retenue.|filtrat=Liquide recueilli après le filtre.|Retiens-les.|sch=f|mode=definir',
  'E|Zone absente.|filtre=Papier filtre|bouchon=Bouchon|x|sch=f|mode=muet'].join('\n'));
assert.equal(muet.split('\n').filter(l => /^E\|/.test(l)).length, 2);
assert.doesNotMatch(muet, /bouchon/);
assert.equal(runInContext('lireFormatLignes_', contexte)(muet).questions.map(q => q.mode).join(','), 'muet,definir');
console.log('Quiz illustrés : sélection locale, leçons partielles et publication automatique vérifiées.');

// Bibliothèque de quiz (tableau de bord → « Ajouter à mon site » / « Mettre à jour ») : le texte publié garde F|nom|bibli:id ;
// sans la résolution des dessins, le serveur ignorait toutes les questions avec schéma (quiz de sciences 6e, 13 déc. 2026).
{
  const tdb = lire('moteur/tableau-de-bord.html');
  assert.match(tdb, /<script src="commun\/illustrations\.js"><\/script>/);
  assert.match(tdb, /texte\(q\.id\)\.then\(t => SQIllustrations\.resoudre\(t\)\)\.then\(t => \{\s*google\.script\.run/);
  assert.match(tdb, /\.then\(t => SQIllustrations\.resoudre\(t\)\)\s*\.then\(t => Sig\.appel\("apiRemplacerQuiz"/);
  assert.match(page, /<script src="commun\/illustrations\.js"><\/script>/);
  const attendus = {
    'sciences-separer-les-constituants-d-un-melange': 5,
    'sciences-melange-homogene-ou-heterogene': 4,
    'sciences-realiser-des-melanges': 2
  };
  for (const [id, n] of Object.entries(attendus)) {
    const brut = lire('docs/bibliotheque/' + id + '.txt');
    assert.equal(compiler(brut, id, '1', 0).illustrees, 0, id + ' : sans résolution, aucune question avec schéma (le défaut corrigé)');
    const q = compiler(await SQIllustrations.resoudre(brut), id, '1', 0);
    assert.equal(q.illustrees, n, id + ' : questions avec schéma gardées');
    assert.equal(q.avert.filter(a => /schéma|zone|étiquettes/.test(a)).join(' / '), '', id);
  }
  console.log('✅ bibliothèque de quiz : les questions avec schéma sont gardées à l\'ajout et à la mise à jour');
}


// Réponse de l'IA coupée (limite de longueur) : sans ligne FIN, une dernière ligne qui s'arrête au milieu d'un mot est
// retirée avec un avertissement (relecture des quiz de Lana, 13 déc. 2026 : « … pour se nourrir ou s », « … y tr »).
{
  const base = 'T|Test|x|histoire|🌾|🏘️\nQ|Que fait-on ?|a|b|c|exp=x.\nQ|Que fait-on encore ?|a|b|c|exp=x.\nV|Vrai ?|V|Oui.\n';
  const coupe = t => compiler(base + t, '', '', 0).avert.some(a => /Dernière ligne retirée/.test(a));
  assert.ok(coupe('D|la poterie|la fabrication de vases\nD|la cuisson|le fait de chauffer\nD|l’élevage|l’élevage d’animaux pour se nourrir ou s'));
  assert.ok(coupe('V|L’artisanat se développait.|V|Oui, potiers, vanniers et commerçants y tr'));
  assert.equal(compiler(base + 'V|L’artisanat se développait.|V|Oui, potiers, vanniers et commerçants y tr', '', '', 0).nb, 3);
  // ligne FIN : la réponse est complète, rien n'est retiré, et FIN ne devient pas une question
  assert.ok(!coupe('V|L’artisanat se développait.|V|Oui, potiers, vanniers et commerçants y tr\nFIN'));
  assert.equal(compiler(base + 'V|Encore ?|V|Oui.\nFIN', '', '', 0).nb, 4);
  // fins légitimes : unité après un nombre, réponse V/F, sigle, phrase ponctuée
  for (const t of ['S|Quelle longueur ?|9|La muraille mesure 9 km', 'S|Durée ?|10|Elle dure 10 s', 'V|Vrai encore ?|V', 'S|Le roi ?|Louis XIV|C’est Louis XIV', 'M|On retient la règle.'])
    assert.ok(!coupe(t), t);
  // aucune fausse alerte sur les quiz de la bibliothèque
  for (const f of readdirSync(new URL('../docs/bibliotheque/', import.meta.url)).filter(f => f.endsWith('.txt')))
    assert.ok(!compiler(lire('docs/bibliotheque/' + f), '', '', 0).avert.some(a => /Dernière ligne retirée/.test(a)), f);
  console.log('✅ réponse de l\'IA coupée : dernière ligne inachevée retirée, ligne FIN reconnue');
}

{
  // X : la phrase à *mots* écrite dans la consigne (Gemini, 16 déc. 2026) est reprise au lieu d'ignorer la question
  const r = compiler('T|Le conte merveilleux|x|francais|🧚|✨\nX|Touche les mots qui décrivent le monde du conte merveilleux : un univers *imaginaire* peuplé d\'êtres *magiques*, pas du tout réel|Le monde est imaginaire.\nQ|Quelle couleur ?|rouge|bleu|vert|exp=x\nQ|Quel animal ?|chat|chien|loup|exp=x', '', '', 0);
  assert.equal(r.nb, 3, JSON.stringify(r.avert));
  assert.ok(r.html.includes('"q":"Touche les mots qui décrivent le monde du conte merveilleux.","exp":"Le monde est imaginaire.","type":"cliquer","texte":"un univers *imaginaire* peuplé d\'êtres *magiques*, pas du tout réel"'));
  // relecture sans IA : la réponse n'est « lisible dans la question » que si tous ses mots porteurs y sont
  const susp = suspectsPage('T|Le conte merveilleux|x|francais|🧚|✨\nQ|Un conte merveilleux s\'appelle aussi...|un conte de fées|un roman|une fable|exp=x\nQ|Quels êtres le conte merveilleux met-il en scène ?|des êtres magiques|des robots|des savants|exp=x\nX|Touche les mots qui décrivent le monde : un univers *imaginaire* peuplé d\'êtres *magiques*, pas réel|x');
  assert.deepEqual(susp.map(x => x.i), [], JSON.stringify(susp));
  console.log('✅ X à phrase dans la consigne repris ; « réponse dans la question » seulement si tous ses mots y sont');
}
