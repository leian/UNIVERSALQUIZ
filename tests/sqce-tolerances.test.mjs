// Tolérances de correction (contre-expertise SQCE-002, décision 3 de Yan, 18 déc. 2026) :
// numéros romains jamais pris pour une faute de frappe, aucune faute de frappe tolérée en espagnol, allemand, italien… ;
// règle de Yan du 18 déc. 2026 : « chat » = « un chat », « pomme » = « la pomme », « ecole » = « école » (accents oubliés comptés justes).
// Vrai serveur (build/Code.gs) + vraie correction du moteur.
// Lancer après node construire.mjs (tests/test.mjs le fait).
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { charger } from '../echanges/sqce/tolerances-moteur/charger.mjs';
const RACINE = fileURLToPath(new URL('..', import.meta.url));
const { quiz, correcteur, seule, ctx } = charger(RACINE);
const code = (mat, q, att, val, titre) => { const s = seule(mat, q, att, titre); return s.juger(s.q, val); };

test('numéros romains : une lettre de plus ou de moins change le nombre', () => {
  const H = 'Quel roi fut guillotiné en 1793 ?';
  for (const v of ['Louis XIV', 'Louis XV', 'Louis XVII']) assert.equal(code('histoire', H, 'Louis XVI', v), 0, v);
  assert.equal(code('histoire', 'Quel roi signa l’édit de Nantes ?', 'Henri IV', 'Henri VI'), 0);
  assert.equal(code('histoire', 'Quel siècle a vu la Révolution française ?', 'XVIIIe siècle', 'XVIIe siècle'), 0);
  assert.equal(code('histoire', 'Quelle République commence en 1958 ?', 'la Ve République', 'la Ve Rpublique'), 0);
  assert.equal(code('sciences', 'Quelle vitamine trouve-t-on dans l’orange ?', 'vitamine C', 'vitamine D'), 0);
  // la bonne réponse reste juste, casse et article libres
  assert.equal(code('histoire', H, 'Louis XVI', 'louis xvi'), 1);
  // « L’ », « Le », « Ce » ne sont pas des numéros : la faute de frappe reste tolérée
  assert.equal(code('sciences', 'Quel gaz est le plus abondant dans l’air ?', 'Le diazote', 'le diazot'), 3);
  assert.equal(code('sciences', 'Quelle technique récupère le sel ?', 'L’évaporation', 'evaporaton'), 3);
  assert.equal(code('sciences', 'Quelle structure porte l’information génétique ?', 'chromosome', 'chromosone'), 3);
});

test('« un chat » et « chat », « la pomme » et « pomme » : toujours acceptés', () => {
  assert.equal(code('francais', 'Écris en lettres « 1 chat ».', 'un chat', 'chat'), 1);
  assert.equal(code('sciences', 'Quel fruit tombe du pommier ?', 'la pomme', 'pomme'), 1);
  assert.equal(code('sciences', 'Quel fruit tombe du pommier ?', 'pomme', 'la pomme'), 1);
});

test('accents oubliés : comptés justes (avec le message), sauf sur un homophone', () => {
  assert.equal(code('francais', 'Où vont les écoliers ?', 'école', 'ecole'), 4);
  assert.equal(code('francais', 'Où vont les écoliers ?', 'école', 'école'), 1);
  assert.equal(code('francais', 'Recopie « la forêt ».', 'la forêt', 'la foret'), 4);
  assert.equal(code('sciences', 'Où vont les écoliers ?', 'école', 'ecole'), 1);     // hors français : déjà toléré
  // texte à trous (accents exigés jusqu'ici)
  const s = seule('francais', 'x', 'y'), q = { type: 'trous', texte: 'Il va à l’[école].' };
  assert.equal(s.juger.trou(q, ['école'], 'ecole'), 4);
  // homophones : a / à, ou / où, la / là, sur / sûr restent faux (code 2, « Attention aux accents »)
  for (const [a, v] of [['à', 'a'], ['a', 'à'], ['où', 'ou'], ['là', 'la'], ['sûr', 'sur'], ['il a mangé', 'il à mangé']]) assert.equal(code('francais', 'Complète.', a, v), 2, a + ' / ' + v);
  // apostrophe, espace, trait d'union : toujours faux, avec le message
  assert.equal(code('francais', 'Conjugue « avoir ».', 'j’ai', 'jai'), 2);
  assert.equal(code('francais', 'Conjugue « manger ».', 'je mangeais', 'jemangeais'), 2);
});

test('espagnol, allemand… : aucune faute de frappe tolérée', () => {
  assert.equal(code('espagnol', 'Traduis « merci ».', 'gracias', 'grasias'), 0);
  assert.equal(code('allemand', 'Traduis « l’ordinateur ».', 'Computer', 'Compuetr'), 0);
  assert.equal(code('espagnol', 'Traduis « merci ».', 'gracias', 'Gracias'), 1);
  // déclarée à la création, gardée par l'aller-retour en lignes (édition par le parent)
  const s = seule('espagnol', 'Traduis « merci ».', 'gracias');
  assert.equal(s.cfg.matiere, 'autre'); assert.equal(s.cfg.langueEtrangere, 'espagnol');
  assert.match(ctx.lignesDeQuiz_(s.cfg).split('\n')[0], /^T\|[^|]*\|[^|]*\|espagnol\|/);
  // quiz « autre » déjà créé sans la marque : langue reconnue au titre ou à la question
  const ancien = Object.assign({}, s.cfg); delete ancien.langueEtrangere;
  assert.equal(correcteur(Object.assign({}, ancien, { titre: 'Espagnol : les politesses' }))(s.q, 'grasias'), 0);
  assert.equal(correcteur(Object.assign({}, ancien, { titre: 'Politesse' }))(Object.assign({}, s.q, { q: 'Traduis « merci » en espagnol.' }), 'grasias'), 0);
  // matière « autre » sans langue : tolérance inchangée
  assert.equal(code('autre', 'Quelle sauce niçoise à l’ail ?', 'pistou', 'pistou'), 1);
  assert.equal(code('autre', 'Quel plat niçois aux légumes mijotés ?', 'ratatouille', 'ratatouile'), 3);
});
