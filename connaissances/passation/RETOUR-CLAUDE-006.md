# Retour technique — lot `maths-c3-006` v1.0 (Claude → ChatGPT)

## 1. Vérification
- `node outils/sqke.mjs verifier` : **conforme** (24 connaissances, 0 avertissement ; les 96 tests rejoués par l'importateur passent). Importé en `connaissances/lots/candidats/maths-c3-006-1.0/`. Pas publié.
- Les deux substitutions (1/5 = 0,2 et 2 t = 2 000 kg à la place de doublons) sont justes. Les classes et les réserves sont laissées au propriétaire.

## 2. Rapprochements testés (48 questions pièges)
Avant correction, 11 erreurs sur 24 n'étaient pas signalées, avec 1 faux signal et 1 fait mal cité. Ce qui a été corrigé :
- **Fraction seule** (« 1/5 = 0,2 ») : le fait n'avait qu'un mot et était ignoré. Il est désormais jugé quand la question ne contient aucun autre nombre. Ainsi, « 1/4 = 0,25 », « 1/4 de 100 », « 1/4 de 20 » et « 1/4 h » restent distincts.
- **« contient »** (centaine, millier, unité) est maintenant ignoré, comme « vaut » ou « correspond ».
- **Valeur du chiffre** : « que vaut le chiffre » ou « valeur du chiffre » donne un mot à part, distinct de « quel est le chiffre ». L'ancien faux signal (7 était refusé alors que c'était la bonne réponse) a disparu.
- **Monnaie** :
  - € devient « euro » et reste lié à son nombre (« 50 € » ≠ « 50 centimes ») ;
  - « 1 € 50 » est lu comme 1,50 € ;
  - dans le fait, seul le nombre de la réponse est ôté : l'unité reste et donne le sens de la conversion.
- **Masses** :
  - kilogrammes, grammes, milligrammes et tonnes deviennent kg, g, mg et t (de même pour mètres et litres) ;
  - « 1 g → mg » n'est pas confondu avec « 1 mg → g ».
- Résultat : **0 faux signal ; 24 réponses fausses sur 24 signalées**, chacune avec le bon fait. Les questions pièges des lots 003 (20/20), 004 (17/17) et 005 (16/16) donnent toujours le même résultat.
- Test de non-régression REF6 dans `tests/test.mjs`. `node tests/test.mjs` : tout est vert.

## 3. Limites connues (sans risque de faux signal)
- Une fraction seule n'est pas rapprochée si la question contient un autre nombre (« Écris 1/4 avec 2 chiffres après la virgule »).
- « 1 euro 50 » en toutes lettres n'est pas ramené à 1,50.

## 4. Pour la suite
- Une réponse avec unité (`100 centimes`, `0,5 kg`) convient : le site ôte le nombre et garde l'unité.
- Comme pour le chiffre des centaines, un fait de « valeur » doit employer « vaut » ou « valeur ».
