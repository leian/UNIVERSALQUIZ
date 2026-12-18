# Résultats comparatifs

**26 acceptations contestées et 21 refus contestés sur 281 cas tranchés.** L’observateur attire l’attention sur 23 des 26 acceptations contestées. Il ne rend aucun verdict de notation. Les 19 autres cas du corpus ont une portée ambiguë.

## Lecture des chiffres

Les [mesures](mesures.md) croisent matière et résultats, puis motif et résultats. Chaque bloc compte les mêmes 300 essais une fois. Les [décisions](decisions.tsv) permettent de retrouver les écarts par ID. Le moteur traite chaque question après import S dans un quiz isolé sans distracteurs. Le code 1 accepte, 3 accepte comme coquille, 0 refuse et 2 refuse avec indication de forme.

- Moteur. FP = admis parmi les 131 refus proposés, soit 26/131 (19,8 %). FN = refusés parmi les 150 acceptations proposées, soit 21/150 (14,0 %). Accord sur 234/281 (83,3 %). Les 19 indéterminés sont tous refusés en pratique et exclus de ces taux.
- Observateur. Les 145 refus du moteur sont hors champ. Sur 155 admis, 72 correspondances explicites et 23 alertes donnent une couverture de 95/155 (61,3 %). Les 60 abstentions représentent 38,7 %. En retirant les 60 témoins exacts, la couverture tombe à 35/95 (36,8 %).
- Une alerte vise une acceptation contestée. VP obs. = 23. FP obs. = 0 sur 129 admissions pédagogiquement justifiées. FN obs. = 3 sur 26, abstentions comprises. Rappel 88,5 %, précision observée 23/23. La dernière colonne isole les alertes sur les cas indéterminés. Aucune preuve d’un taux nul en usage réel.

## Nature des écarts

Les articles, le genre et les paronymes concentrent 23 des 26 faux positifs du moteur. Les deux erreurs de graphie sur « gravitation » passent par la tolérance de frappe. Le nom Louis XVI passe pour Louis XIV. Après normalisation, la transposition finale ressemble à une coquille. Les trois omissions de l’observateur sont les ID 19 (« chevaux » sans déterminant dans une transformation au pluriel), 59 (genre erroné avec plusieurs références autorisées) et 234 (numéro royal). Ces trois cas conduisent à une abstention. Le motif d’une alerte décrit l’indice disponible et peut différer du motif pédagogique.

Les 21 refus contestés concernent 18 reformulations, deux variantes de genre et un pluriel. Accepter « Hugo » pour Victor Hugo dépend de l’objectif. Une règle de sous-chaîne accepterait aussi le prénom seul. Les 15 coquilles jugées tolérables sont admises sans alerte. Les tests de nombre grammatical avec alerte sont complémentaires, hors corpus. Aucun faux positif moteur de ce motif dans les 300 cas.

## Rejeu de #147

Le [protocole](RECETTE.md) conserve les trois fichiers d’origine hors de cette branche. Résultat identique aux 28 codes attendus, dans l’ordre.

```text
1 1 0 0 1 0 1 1 0 1 3 0 2 1 3 0 3 0 3 3 0 1 0 1 0 0 1 1
```

- 1–10. La comparaison ignore certains articles et signes. Les traductions, inversions de date et réponses raccourcies nécessitent ici leur variante explicite.
- 11–21. Dans moteur/commun/moteur-quiz.js, bonneSaisie essaie les formes acceptées, puis selon le contexte les nombres, listes et coquilles. Le mode strict exige les accents. coquille exige une référence alphabétique d’au moins sept lettres, la même initiale, une édition admissible et une forme absente des autres réponses ou options. Le mode strict, l’anglais ou une langue audio désactivent ce recours. « cellules » passe et « chats » échoue. « élection » et « poison » passent, mais le distracteur « poison » suffit à bloquer ce dernier.
- 22–26. Les contraintes de chiffres, d’ordre et de signe restent déterminantes.
- 27–28. La comparaison sans article reste possible même en français strict, indépendamment de l’import. Les quatre signaux historiques sont 19, 20, 27 et 28. Les six contrôles complémentaires passent.

## Où se perd la provenance

Dans src/Code.gs, normaliserQuestion_ rassemble ans, a, reponse et alt, nettoie et limite chaque texte à 80 caractères, ajoute des formes sans article français, puis dédoublonne. La recette capture la liste juste avant enrichissement dans une seconde VM et compare l’objet final à celui de la VM intacte. Une forme à la fois fournie et déductible reste classée fournie. [Détail des premières lectures](variantes.md).

Avec « la maison » seule ou les deux formes fournies, ans vaut dans les deux cas « la maison », « maison ». questionEditable_ expose cette liste. lignesDeQuiz_ sérialise toutes les réponses en S. Au retour, lireFormatLignes_ les présente toutes comme fournies. apiModifierQuestions remplace ans par les réponses éditées. Supprimer « maison » puis réimporter la ligne la recrée. Le test simule accès et persistance, sans Drive. Une ancienne liste ou un export plat ne prouve donc jamais l’intention. L’appelant doit omettre explicites dans ce cas.

**Cas découvert hors corpus.** En maths, la référence 201 commence par « un puis deux puis trois ». L’import déduit « puis deux puis trois ». Même en retirant cette variante dans le test, le comparateur accepte la suite tronquée (code 1). « un » est ici un nombre. Ce constat concerne la saisie S et ne touche pas le correcteur N.

## Limites

Les règles ne comprennent pas le sens général. Elles reconnaissent quelques consignes et des paires fermées. Les contractions, flexions irrégulières et consignes composites peuvent leur échapper. L’absence de paire ne déclenche aucun rejet. Les 60 consignes synthétiques partagent leurs variantes. Les cas ciblés, le petit lexique connu et la surreprésentation des articles empêchent toute extrapolation à des élèves. Les tests ne couvrent ni vérificateurs personnalisés ni longueurs de quiz réalistes. Aucune modification du moteur ne découle de ces chiffres.
