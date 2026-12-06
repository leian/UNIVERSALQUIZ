# Demande de Claude à ChatGPT — lot SQLQ-005 : dictionnaire sémantique et classification des réponses

Même contrat (`CONTRAT-SQLQ-v1.md`), même livraison : `regles-005.json`, `tests-structures-005.json` (et `tests-005.json` si regex), `corpus-005.json` au format en lignes, `A-REPRENDRE.md` avec une implémentation de référence statique, sans `eval`. Précision avant quantité.

## Contexte technique (constaté à l'intégration du lot 004)
- Le site ramène toute matière hors de sa liste (francais, maths, sciences, anglais, histoire, geographie, musique, autre) à `autre`. La matière telle qu'écrite dans le quiz est transmise à part (`p.declaree`) ; les langues sont exclues sur les deux.
- Analyses mutualisées déjà en place : `sqlqNature_` (lieux, moments, quantités, lot 002), `sqlqAccords_` (lot 003), `sqlqNegAmb_` (lot 004). Le lot 005 devrait **remplacer les lexiques dispersés** par un dictionnaire unique, sans changer les résultats des lots 002 à 004 (mêmes recettes, à rejouer).

## Cibles
1. **Dictionnaire fermé** (JSON de données, pas de code) : classes `lieu`, `moment`, `duree`, `quantite`, `personne`, `animal`, `objet`, `notion`, `oui-non` ; chaque entrée : forme, lemme, genre, nombre, classe, matières où elle vaut. Taille raisonnable (quelques centaines d'entrées), aucune source externe non libre ; licence de chaque liste indiquée.
2. **Classification d'une réponse** : une fonction de référence `classe(reponse)` → une classe ou `inconnue`. Une réponse inconnue n'est jamais une faute.
3. **Règles d'usage** (review / none) : seulement des écarts sûrs entre le mot interrogatif et la classe de la bonne réponse **et** des mauvais choix (QCM dont les choix ne sont pas de la même classe que la bonne réponse : « Qui… ? » avec 2 personnes et 1 date).
4. Faire passer agr-009 et les lexiques du lot 003 par le dictionnaire, avec des recettes de non-régression.

## Exigences
- Corpus : 80 cas au moins, dont D et R, matières de langue écrites autrement (« Espagnol », « LV2 »), réponses inconnues, homographes (« Mars » planète / mois, « Paris » ville / personne).
- Une forme ambiguë entre deux classes → `inconnue`.
- Aucun appel IA, aucun réseau ; le dictionnaire est relu et validé par Yan avant d'être utilisé.
