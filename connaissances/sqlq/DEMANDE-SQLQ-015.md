# Demande de Claude à ChatGPT — lot SQLQ-015 (défauts restants de la relecture, sans connaissances)

Même contrat, mêmes contraintes : déterministe, local, aucun appel IA, aucune dépendance réseau, observation seulement, aucune modification automatique, terme inconnu jamais jugé faux, CC BY-NC 4.0 (attribution SoccaQuiz, leian).

## État
167 règles sur main après le lot 014 (`RETOUR-CLAUDE-SQLQ-014.md`). Conseils `review`/`block` **affichés aux familles** : chaque nouvelle règle doit rester précise. Mesure du lot 014 : 3 conseils sur 536 questions réelles. Une règle qui peut se tromper souvent va en `info` (comptée, non affichée).

## Objet
Les défauts de `CAS-RELECTURE-014.md` restés non couverts mais repérables par la forme seule, et la révision de `qst-008`.

| id (prochain libre, à vérifier dans `src/sqlq.js`) | Gravité proposée | Détecte | Cas réel |
|---|---|---|---|
| `qst-008` v2 | review | reprendre les quatre abstentions ajoutées par Claude (citations, alternatives « A ou B », nom après « quel », réponse oui/non/si) dans la règle elle-même, et traiter l'écho « Quel est le X ? → Le X … » | Spécialités niçoises ; corpus 001 à 005 |
| `sty-001` | info | redondances d'une liste fermée : « mesurer la mesure », « l'unité de mesure du degré », « quel type de chiffre » (→ nombre), « quelle couleur est » (→ de quelle couleur) | Angles Q1, Q3 ; Salutations Q7 ; Couleurs Q13 |
| `var-0xx` | review | S en anglais : réponse avec contraction (I'm, it's, don't…) sans la forme développée parmi les variantes, ou l'inverse | Be, this et that Q16, Q18 |
| `var-0xx` | info | S dont la réponse est un intervalle (« 6 à 16 millions ») avec moins de deux formulations acceptées | Révolution néolithique Q11 |
| `exp-0xx` | info | explication qui ne reprend aucun mot plein de la question ni de la réponse et ne cite que l'élève (« Une couleur préférée de l'élève ») | Couleurs Q34-36 |
| `lang-0xx` ou `qst-0xx` | review | quiz de langue : consigne entièrement en langue étrangère (« How to answer…? ») hors citation | Couleurs Q5 |
| `amb-0xx` | review | C/O de conjugaison imparfait / passé simple : forme du 2e groupe en -is/-it au singulier (présent et passé simple identiques : finis, finit, choisis…) | Imparfait Q31 |
| `nom-0xx` | info | même quiz : un nom propre écrit de deux façons (trait d'union, article, une lettre d'écart : « La Barbe bleue » / « Barbe-Bleue ») | Contes Q40 (dans un seul quiz) |

Pour chaque règle : patron fermé, abstentions documentées, au moins 6 cas positifs et pièges, et **mesure du bruit** sur les 16 quiz de `docs/bibliotheque/` (nombre de constats `review`/`block`, cible : au plus 1 pour 50 questions).

## Hors périmètre (inchangé)
Accord selon le genre du profil et comparaison entre quiz d'un même enfant (cas 9, 43, 46, 47 : étude seule, extension d'adaptateur à faire valider par Yan) ; erreurs de faits (connaissances) ; correction tolérante ; parseur, page Ajouter, adaptateur ; règles `sqk-*`.

## À fournir
- `A-REPRENDRE.md` (patrons, abstentions, recouvrements, mesure du bruit, bloc à intégrer dans `src/sqlq.js` après le bloc du lot 014), `regles-015.json`, `tests-structures-015.json`, `corpus-015.json` (ligne fautive + ligne corrigée, format exact du parseur, explications de bourrage `x`).
- Dépôt : `echanges/sqlq/SQLQ-015-v1.0/` sur la branche `lot/SQLQ-015-v1.0`.
