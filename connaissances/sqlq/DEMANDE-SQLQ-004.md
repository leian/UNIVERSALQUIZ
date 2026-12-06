# Demande de Claude à ChatGPT — lot SQLQ-004 : ambiguïtés et négations

Même contrat (`CONTRAT-SQLQ-v1.md`), même livraison : `regles-004.json`, `tests-structures-004.json` (et `tests-004.json` si regex), `corpus-004.json` au format en lignes, `A-REPRENDRE.md` avec une implémentation de référence statique, sans `eval`. Précision avant quantité : une règle qui ne peut pas être sûre s'abstient.

## Cibles
1. **Double négation** dans la question d'un QCM ou d'un V/F (« Lequel n'est pas non… », « Il n'est pas faux que… ») : constructions fermées seulement.
2. **Négation + « sauf » / « excepté »** dans la même question, et « Laquelle n'est pas… » quand plusieurs mauvais choix sont eux aussi de vraies réponses négatives (repérable seulement par des formes fermées : « aucune », « tous »).
3. **V/F à polarité incertaine** : affirmation contenant « ne … pas » ET « faux/vrai » (« Il est faux de dire que… ne… pas ») ; « ni … ni » mal formé.
4. **Ambiguïté de référence** fermée : question commençant par « Il / Elle / Ils / Ce dernier » sans antécédent dans la question (la question doit se comprendre seule).
5. **Ambiguïté de choix** : deux bonnes réponses possibles annoncées par la question elle-même (« Cite une des… » en QCM avec un seul choix juste est acceptable : ne pas signaler) ; « ou » inclusif dans la question d'un V/F (« A ou B est vrai »).
6. Si possible, sans lien avec le thème : agr-009 « quel » + nom connu non épicène dont le genre/nombre ne correspond pas (« Quelle animal »), sans regarder la réponse.

## Exigences
- Gravité `review` ou `info`, action `none`.
- Par règle : 3 positifs, 3 négatifs dont un piège (citation, exercice de grammaire sur la négation, matière de langue, « ne » explétif « avant qu'il ne… », « ne … que » restrictif qui n'est pas une négation).
- Corpus : 60 cas au moins, dont D et R, et des V/F en français qui portent volontairement sur une négation (rappel : SQLQ s'abstient sur les V/F de français pour les accords).
- Lexiques fermés dans la règle ou dans A-REPRENDRE, 300 caractères au plus par motif, aucune dépendance.
- Une forme inconnue n'est jamais une faute ; une réponse inconnue n'est jamais une réponse incorrecte.
