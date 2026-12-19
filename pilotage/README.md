# Pilotage de SoccaQuiz — PILOTAGE-001/002

Le manifeste `chantiers.json` est l'index opérationnel du projet, en complément des contrats et décisions de `CONTEXTE_PROJET.md`. Ne pas recopier des rapports, des corpus, des secrets, des données familles ni les états GitHub dans le manifeste : le dépôt est public et ces états sont lus par la console. Lien via `pr` (numéro), `reference` (chemin dans main).

## Maintenir le suivi
Actualiser uniquement les lignes concernées par une mission, dans sa PR quand c'est pertinent ; réviser `revue` (date ISO) et ne marquer `valide` qu'après la validation réellement requise. `livre` signifie livré mais à qualifier, `recette` que la recette reste à confirmer, `a_faire`, `suspendu` et `valide` ont leur sens habituel. Priorités P0 à P3 ; intitulé, responsable, dépendances, critère de validation et prochaine action sont obligatoires. Ne pas enregistrer un statut technique GitHub dans `etat`. Supprimer/archiver une ligne seulement après décision et conserver les preuves dans les PR et passations d'origine.

Le manifeste est borné à 25 chantiers, 12 PR distinctes et 24 000 caractères. Pour les lots ultérieurs, maintenir un périmètre actif plutôt que cumuler un historique. L'onglet repère également les PR ouvertes non associées (liste GitHub limitée à 50, affichage de 15). Il ne modifie rien sur GitHub.

## Recette
`node tests/test-console.mjs` vérifie le manifeste, les contrôles d'accès, les états, la tête exacte de la recette CI, le cache, les pannes, la lecture seule et, si Chromium est disponible, les interactions desktop/mobile. La CI pré-fusion existante lance cette suite. Aucune permission supplémentaire n'est demandée ; tester le jeton de la console après déploiement. Si l'accès GitHub aux PR ou Actions n'est pas disponible, afficher les limites et ne pas étendre silencieusement les permissions.

Les tests du 19 décembre 2026 utilisent les simulateurs du dépôt avec les fixtures réelles récupérées depuis main. La recette complète (dépôt et navigateur) reste à vérifier dans GitHub Actions avant fusion. Pas de modification ou de déploiement des applications familles. Le manifeste ne remplace pas les validations de Yan.
