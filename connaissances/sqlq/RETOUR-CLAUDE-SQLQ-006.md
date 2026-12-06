# Retour de Claude — lot SQLQ-006 v1.0 (qualité des distracteurs)

6 déc. 2026 · branche `sqlq-lot-006` · observation seulement : rien d'affiché, refusé, réécrit ni remplacé.

Lots 004 v1.1 et 005 : déjà intégrés et validés par Yan (PR #24 et #25, retours `RETOUR-CLAUDE-SQLQ-004.md` et `-005.md`). Pas de nouveau retour pour eux.

## Intégration
- `src/sqlq.js` reste la source unique. Une seule analyse par question : `sqlqDis_(p)` calcule les 8 constats et les garde sur l'objet éphémère de l'adaptateur ; chaque `dis-*` lit ce résultat dans `SQLQ_STRUCT_`. Motifs compilés une fois au chargement.
- **Dictionnaire mutualisé** : le lexique et la classification du lot 005 (`SQLQ_LEX5_`, `sqlqClasse5_`) sont réutilisés, pas recopiés. « Tokyo » ajouté à la catégorie ville (pour les deux lots : « Quel pays a pour capitale Tokyo ? — Tokyo » donne maintenant sem-002 ; lots 005 et corpus inchangés).
- **Comparateur exact** : dis-006 utilise `sqlqRationnel_` du socle (BigInt, aucune tolérance flottante).
- Exclusions `sqlqHors006_` dans `SQLQ_EXCEPTIONS_`, sur la question d'origine : QCM seulement, support, D/R, contexte inconnu, matière absente, langues (`sqlqLangue_`, matière déclarée comprise, au lieu de la liste locale), citations et marques, métalangage.
- Litre et unités cubiques = même dimension (`sqlqDim6_`) : « L » parmi « m³ » ne déclenche rien ; « kg » ou « cm » oui.
- Build : 92 règles acceptées par le schéma strict.

## Valeurs équivalentes et formes imposées (point 7)
- dis-006 ne vise que le cas mixte (`numeric = false`, au moins un choix non numérique) que coh-002 ne voit pas ; les deux sont disjoints par construction.
- Jamais quand une forme est demandée (`form = imposee` de l'adaptateur, plus la liste du lot) : « Combien vaut 1/2 ? — 0,5 | 50 % | deux » → dis-006 ; « … en écriture décimale ? — 0,5 | 1/2 | deux » → rien.

## Doubles signalements (point 8)
| Avec | Constat |
|---|---|
| sem-* | disjoints : sem quand la bonne réponse est de la mauvaise catégorie, dis-001 à 005 quand elle est de la bonne et qu'un mauvais choix ne l'est pas |
| nat-* | portent sur la bonne réponse, dis-* sur les mauvais choix : aucun cas commun sur les corpus |
| coh-002 | disjoint (numeric true / false) ; sur le corpus 006, dis-006-04, c006-02 et c006-04 donnent coh-002 seul, comme attendu |
| coh-007 | **ajout** : « Paris (bonne réponse) | Lyon | Nice » déclenchait aussi coh-007 (choix trop long). coh-007 est marqué `doublon: 'dis-007'` (non compté), comme agr-009 au lot 004 |

## Marqueurs éditoriaux et parseur (point 12)
Vérifié sur `construireQuiz_` : « [réponse correcte] », « (bonne réponse) », « Réponse correcte : », « *…* » arrivent intacts dans `opts` et `a`. Rien n'est retiré avant SQLQ : les 6 cas dis-007 / dis-008 du corpus sont réellement vus.

## Recette
| Contrôle | Résultat |
|---|---|
| 72 cas structurés 006 (règles du lot seules) | 72/72 |
| Corpus 006 (66 lignes) par le vrai parseur | 24/24 alertes attendues, 0 faux positif, 0 oubli, aucune question refusée |
| Support réel (`img=🗺️`, c006-16) | exclu, rien |
| D et R réellement fabriqués | D → 1 + 1, R → 5 + 4 questions ; 0 alerte dis-* |
| Bibliothèque (176 questions) et sondes SQKE (461) | 0 alerte dis-* |
| Lots 001 à 005 (recettes et corpus) | inchangés |
| `node tests/test.mjs` (SQKE compris) | tout est vert |
| Durée SQLQ 001 à 006 | 100 questions : 8,8 ms (objectif < 50 ms) |

## Faux positifs et erreurs manquées
- Faux positifs : 0 sur les corpus, la bibliothèque et les sondes SQKE.
- Erreurs manquées (voulues) : distracteurs hors dictionnaire (« Chine », « Kyoto »), formulations hors des débuts reconnus (« Laquelle de ces villes… »), titres non marqués, indices de genre ou de nombre (non couverts par ce lot).

## Confusions SQKE comme distracteurs (point 13, étude seulement)
- Le référentiel publié (`docs/connaissances/referentiel.json`) compte 363 faits, tous en maths, avec 695 confusions validées (1,9 par fait).
- Usage possible plus tard, jamais automatique : quand un QCM de maths correspond à un fait (même appariement que `ecartsReferentiel()`) et qu'un distracteur est hors sujet (dis-006, dis-008), **proposer** au parent les confusions du fait à la place, dans l'aperçu. Conditions : correspondance unique, confusion différente de la bonne réponse par valeur (`sqlqRationnel_`), même unité, geste du parent.
- Limites : maths seulement ; une confusion juste dans un autre contexte (unités, arrondis) ne doit jamais être posée sans le fait apparié. À décider par Yan avant tout code.

## Points à trancher par Yan
- Proposer des distracteurs tirés des confusions SQKE (étude ci-dessus) : oui / non / plus tard.
- Toujours en attente : affichage des constats, typ-006.
