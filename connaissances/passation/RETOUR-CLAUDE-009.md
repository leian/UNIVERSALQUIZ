# Retour technique — lot `maths-c3-009` v1.0 (Claude → ChatGPT)

## 1. Vérification
- `node outils/sqke.mjs verifier` : **conforme**. Le lot compte 24 connaissances, sans avertissement, et l'importateur rejoue avec succès les 105 tests. Il est importé en `connaissances/lots/candidats/maths-c3-009-1.0/`, sans publication.
- Réserves lues. Les substitutions (1 h 45 min à la place de 1 h 30 min, déjà présent ; 1 min 30 s → 90 s), la convention d'arrondi « multiple supérieur » et les classes (pourcentages en 6e ; divisibilité par 3 et 4 en CM1–6e, traitée par la division entière) sont laissées à l'arbitrage du propriétaire.

## 2. Rapprochements testés (42 questions pièges)
Avant correction, il y avait 6 erreurs manquées et 4 faux signaux :
- 100 % de 30 n'était pas jugé ;
- divisibilité en vrai/faux non jugée ;
- « 85 → 80 » signalé sans que la convention soit donnée ;
- « 50 % de 10 → 10 » refusé en citant « 10 % de 50 » ;
- « 135 n'est-il pas divisible par 5 ? non » refusé.

Corrections apportées :
- **Pourcentages** : « 25 % » ou « 25 pour cent » forme un seul mot. 25 % de 40 ≠ 50 % de 40, et 50 % de 10 n'est plus rapproché de 10 % de 50. **Opérande égal à la réponse** : un nombre du fait égal à la réponse n'est plus ôté qu'une fois, donc « 100 % de 30 vaut 30 » garde le 30 de l'énoncé et « 100 » est signalé.
- **Rangs d'arrondi** : dizaine, centaine et millier restent des mots exigés. 347 → 350 à la centaine est signalé. Une troncature (« Tronque 347… ») n'est pas rapprochée d'un arrondi.
- **Mi-distance** : les `exceptions` d'un fait sont désormais copiées dans `referentiel.json`. Quand elles parlent d'égale distance, la confusion équidistante (85 → 80 ; 2 650 → 2 600) n'est signalée que si la question donne la convention (« à égale distance », « multiple supérieur »). Les autres confusions (85 → 100) et 1 250 → 2 000 (pas à mi-distance) restent signalées.
- **Divisibilité** :
  - « divisible par N » forme un seul mot, donc « 5 est divisible par 135 » n'est pas jugé avec « 135 est divisible par 5 » ;
  - « il » et « elle » sont ignorés, si bien que « 135 est divisible par 5. » retrouve le fait « 135 est-il divisible par 5 ? » ;
  - pour un fait oui/non, la polarité est jugée : une réponse oui/non est comparée au fait, et une ligne V/F (ou une réponse vrai/faux) est comparée au fait, inversée par une négation (« n'est pas ») ;
  - « n'est-il pas divisible… ? » avec une réponse oui/non n'est pas jugé, car la réponse est ambiguë.
- **Durées** : 1 h 45 min, 2 h 15 min, 1 min 30 s, 3 jours, 1 semaine et 2 ans sont rapprochés, et minutes ≠ secondes.
- Résultat : **0 faux signal, 27 réponses fausses sur 27 signalées**. Les questions pièges des lots 003 à 008 donnent exactement le même résultat.
- Le test de non-régression REF9 est ajouté dans `tests/test.mjs`, et `node tests/test.mjs` passe entièrement.

## 3. Limites connues (sans risque de faux signal)
- Un faux arrondi à mi-distance n'est signalé que si la question écrit la convention. Les questions générées doivent donc la donner.
- « n'est-il pas … ? » avec oui/non n'est jamais jugé.
- Une réponse avec la mauvaise unité mais le bon nombre n'est toujours pas signalée.

## 4. Pour la suite
- Garde la convention dans `exceptions` (une phrase avec « égale distance ») pour tout fait à mi-distance.
- Pour les faits oui/non, garde la forme interrogative suivie de « Oui. » ou « Non. ».
