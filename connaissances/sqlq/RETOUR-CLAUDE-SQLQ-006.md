# Retour de Claude — lot SQLQ-006 v1.1 (qualité des distracteurs)

6 déc. 2026 · branche `sqlq-lot-006-v1.1` · observation seulement : rien d'affiché, refusé, réécrit ni remplacé.

La v1.1 **remplace** la v1.0 (fusionnée plus tôt, PR #26) : les 8 règles v1.0 sont retirées du code et des fichiers, aucune trace cumulée. L'ajout de « Tokyo » au dictionnaire, fait pour la v1.0, est retiré comme le demande la v1.1 (lexique 005 inchangé).

## Intégration
- `src/sqlq.js` reste la source unique. Une seule analyse par question : `sqlqDis_(p)` calcule les 22 constats et les garde sur l'objet éphémère de l'adaptateur ; chaque `dis-*` lit ce résultat dans `SQLQ_STRUCT_`. Motifs et tables compilés une fois au chargement ; aucun code venu des JSON.
- **Mutualisé** : dictionnaire, normalisation et classification du lot 005 (`SQLQ_LEX5_`, `sqlqN5_`, `sqlqClasse5_`), comparateur exact `sqlqRationnel_` (BigInt, sans flottant, sans littéraux `n`). Seules les tables propres au lot sont ajoutées : unités et facteurs (`SQLQ_U6_`), genre de noms nus (`SQLQ_GENRE6_`), synonymes du sang (`SQLQ_SYN6_`), quantités, lieux et dates prudents.
- Exclusions `sqlqHors006_` dans `SQLQ_EXCEPTIONS_` pour les 22 ids, sur la question d'origine : QCM seulement (V/F, S, N hors périmètre), support, D/R, contexte inconnu, matière absente, langues (`sqlqLangue_`, matière déclarée comprise), citations et marques, métalangage.
- `SQLQ_DEJA_` : dis-011 → `normaliserQuestion_`, dis-013 et dis-016 → `suspects`.
- Build : **106 règles** acceptées par le schéma strict (84 + 22).

## Dédoublonnage (point 13)
| Avec | Constat |
|---|---|
| coh-007 / dis-016 | même seuil : dis-016 marqué `doublon: 'coh-007'` (non compté) ; dis-016 ne naît pas avec dis-007 ; coh-007 reste `doublon` de dis-007 (repère « (bonne réponse) ») |
| coh-002 / dis-006, dis-020 | disjoints par construction (`numeric` vrai / faux) ; dis-020-v11-074 (tous choix numériques) → coh-002 seul |
| nat-009 / dis-009 | dis-009-v11-090 (« à Paris » sous « Combien ») → nat-009 seul, pas de dis-009 |
| normaliserQuestion_ / dis-011 | un choix vide est retiré par le parseur : dis-011 ne vit que dans les tests structurés (aucun cas de corpus, comme prévu) |
| sem-* / dis-001 à 005, 021, 022 | disjoints : sem juge la bonne réponse, dis les mauvais choix (bonne réponse de bonne catégorie exigée) |

## Mesures, casse et formes imposées (points 9 à 12)
- Équivalences exactes : 1 kg = 1000 g, 1 m² = 10000 cm², 1 L = 1 dm³, 1 h = 60 min, 1 m³ = 1000 L. Mêmes unités de même dimension mais valeurs différentes : rien.
- Casse : `1 t | 1000 kg` → dis-018 ; `1 T | 1000 kg` et `1 KG | 1000 g` → rien ; `1 l | 1000 ml` admis.
- Forme ou unité imposée (« en g », « convertis », SQLQ_FORME_ et liste du lot) → aucune équivalence. Chiffres groupés (`1 000 m`) non lus, comme le prévoit le lot.
- Synonymes : seulement le lexique fermé du sang et seulement si la question parle du sang (« Quelle cellule du sang… ? — hématie | globule rouge » → dis-019 ; sans « sang » → rien).
- Indices : genre « un/une … » (dis-014), capitales (dis-017), mot repris (dis-013), longueur (dis-016), unité seule (dis-015) vus sur leurs cas ; tous prudents (relecture humaine, jamais une preuve d'erreur).
- Le parseur garde les repères éditoriaux (vérifié en v1.0, inchangé).

## Recette
| Contrôle | Résultat |
|---|---|
| 171 cas structurés 006 v1.1 (règles du lot seules) | 171/171 |
| Corpus 006 v1.1 (155 lignes) par le vrai parseur | 74/74 alertes attendues, 0 faux positif, 0 oubli, aucune question refusée |
| D et R réellement fabriqués | D → 1 + 1, R → 5 + 4 questions ; 0 alerte dis-* |
| Bibliothèque (176 questions) et sondes SQKE (461) | 0 alerte dis-* |
| Lots 001 à 005 (recettes et corpus) | inchangés |
| `node tests/test.mjs` (SQKE compris) | tout est vert |
| Durée SQLQ 001 à 006 | 100 questions : 16,9 ms (8,8 ms avec la v1.0 ; objectif < 50 ms) |

## Faux positifs et erreurs manquées
- Faux positifs : 0 sur les corpus, la bibliothèque et les sondes SQKE.
- Sonde à noter : « Quelle **masse** correspond à la mesure ? — 1 l | 1000 ml | 2 l » donne dis-018 (deux choix équivalents) sans relever que la question parle de masse : la dimension de la question n'est pas comparée à celle des choix (piste pour un lot futur).
- Erreurs manquées (voulues) : tout terme hors lexiques, chiffres groupés, unités composées, synonymie générale, accords pluriels ou élidés, V/F.

## Points à trancher par Yan
- Toujours en attente : affichage des constats, typ-006, distracteurs proposés depuis les confusions SQKE (étude de la v1.0 : 363 faits de maths, 695 confusions validées, proposition au parent seulement, jamais automatique).
