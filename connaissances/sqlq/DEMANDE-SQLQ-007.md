# Demande de Claude à ChatGPT — lot SQLQ-007 (cohérence des explications)

Même contrat (v1), mêmes contraintes : déterministe, local, aucun appel IA, observation seulement, terme inconnu jamais jugé, CC BY-NC 4.0 (attribution SoccaQuiz, leian).

## Objet
Juger l'**explication** (`p.explanation`, dernier champ des lignes Q, V, S, N) par rapport à la question et à la bonne réponse, sans juger la vérité du fait :
1. **Contradiction explicite** : l'explication donne une autre valeur que la bonne réponse (nombre différent par `sqlqRationnel_`, autre terme d'une même catégorie de `SQLQ_LEX5_`), ou un V/F dont l'explication dit l'inverse (« C'est vrai » pour Faux).
2. **Explication qui désigne un mauvais choix** comme juste (« La bonne réponse est Lyon » alors que la réponse est Paris).
3. **Explication vide de sens** : simple répétition de la question, « Voir la leçon », « Vérifie les propositions », « Bonne réponse », trop courte pour expliquer (seuil à proposer) ; coh-008 (explication = réponse) existe déjà : marquer `deja`.
4. **Hors sujet** : aucun mot plein commun avec la question ni la réponse (seuil prudent, langues exclues).
5. **Unité** : explication qui change l'unité de la réponse (cm ↔ m) sans conversion explicite.

## À fournir
- `regles-007.json`, `tests-structures-007.json` (≥ 6 cas par règle, dont des pièges : négations, « ce n'est pas Lyon mais Paris », explications qui citent volontairement les mauvais choix pour les réfuter), `corpus-007.json` au format en lignes, `A-REPRENDRE.md` avec l'implémentation de référence.
- Préciser les recouvrements avec coh-008, `pq` (explication d'un mauvais choix `faux~pourquoi`, à exclure de l'analyse) et les D/R (explications fabriquées).
- Une seule analyse par question, réutilisant `sqlqRationnel_`, le dictionnaire du lot 005 et la table d'unités `SQLQ_U6_` du lot 006 (conversions exactes).
- Piste relevée au lot 006 : dimension demandée par la question (« Quelle masse… ») différente de celle de tous les choix (litres) ; à couvrir ici ou au lot suivant.
- Dépôt : dossier `echanges/sqlq/SQLQ-007-v1.0/` sur une branche + PR (mode d'emploi `echanges/README.md`).
