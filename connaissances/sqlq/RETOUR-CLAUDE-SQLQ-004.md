# Retour de Claude — lot SQLQ-004 v1.1 (négations et ambiguïtés)

6 déc. 2026 · branche `sqlq-lot-004` · observation seulement : rien d'affiché, refusé ni réécrit. La v1.1 est intégrée seule (aucune trace de la v1.0).

## Intégration
- `src/sqlq.js` reste la source unique. Une seule analyse par question : `sqlqNegAmb_(p)` calcule les 16 constats et les garde sur l'objet éphémère de l'adaptateur ; chaque id de `SQLQ_IDS4_` lit ce résultat dans `SQLQ_STRUCT_`.
- Exclusions `sqlqHors004_` dans `SQLQ_EXCEPTIONS_` pour les 16 ids, sur la question d'origine : matière hors de la liste du lot, citations et marques protégées, métalangage, support, D/R, contexte inconnu, tout V/F de français.
- **Correction trouvée par le vrai parseur** : le site ramène une matière inconnue (« espagnol ») à `autre`, ce qui faisait juger une question espagnole (cas extra-04). `construireQuiz_` transmet maintenant aussi la matière déclarée (`declaree`) et `sqlqLangue_` l'utilise pour les exclusions des lots 002, 003 et 004.
- **agr-008 / agr-009** : sur le même « quel », les deux constats restent (les recettes des deux lots passent), agr-009 est marqué `doublon: 'agr-008'` et n'est pas compté. agr-009 seul (réponse sans le même nom) compte normalement.
- Build : 72 règles acceptées par le schéma strict.

## Recette
| Contrôle | Résultat |
|---|---|
| 148 cas structurés 004 (règles du lot seules) | 148/148 |
| Corpus 004 (128 lignes) par le vrai parseur | 52/52 alertes attendues, 0 faux positif, 0 oubli (après la correction de la matière déclarée), aucune question refusée |
| Alertes des autres lots sur le corpus 004 | extra-18 → qst-003, extra-19 → lang-004, extra-25 → coh-002, sonde004-6 → agr-008 (doublon d'agr-009) : justes |
| Lots 001 à 003 (recettes et corpus) | inchangés ; sur le corpus 003, agr-009 voit en plus « Quelle organe », « Quel planète est rouge ? — Mars » (justes, non vus par agr-008 faute du même nom dans la réponse) |
| D et R réellement fabriqués | D → 1 + 1, R → 5 + 4 questions ; 0 alerte 004 |
| Bibliothèque (176 questions) et sondes SQKE (461) | 0 alerte 004 |
| `node tests/test.mjs` (SQKE compris) | tout est vert |
| Durée SQLQ 001 à 004 | 100 questions : 6,5 ms (objectif < 50 ms) |

## Points demandés (sondes en plus du corpus)
- **Négations légitimes** : « Quel nombre n'est pas pair ? », « Le lion ne mange pas d'herbe. » → rien.
- **« ne » explétif** (« avant qu'il ne pleuve ») et **restrictif** (« n'a que trois côtés ») → rien.
- **ni… ni** complet (« ni viande ni poisson ») → rien ; seul un second « ni » sans complément en fin de phrase est vu.
- **V/F de français** : « Il est faux de dire que la Terre ne tourne pas. » → rien en français, neg-006 en sciences. « Il ne mange ni pain ni. » en français → rien (exercice possible).
- **Références** : « Paris est la capitale… Elle compte… » → rien (antécédent avant) ; « Elle habite quelle ville ? » → amb-007.
- **Limites voulues** : « Ce nombre n'est-il pas pair ? — Oui » n'est pas vu (neg-002 exige l'inversion en tête). « Laquelle n'est pas… » avec plusieurs mauvais choix vrais : abstention (aucune vérité factuelle simulée). « ou » inclusif : seulement A/B abstraits.

## À trancher par Yan
Rien de bloquant. Toujours en attente : affichage des constats, typ-006.
