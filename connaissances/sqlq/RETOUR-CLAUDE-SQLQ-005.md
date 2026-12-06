# Retour de Claude — lot SQLQ-005 v1.0 (dictionnaire sémantique)

6 déc. 2026 · branche `sqlq-lot-005` · observation seulement : rien d'affiché, refusé ni réécrit. Le lot 004 v1.1 était déjà intégré et validé (PR #24) : pas de nouveau RETOUR-004.

## Intégration
- `src/sqlq.js` reste la source unique. Dictionnaire fermé `SQLQ_LEX5_` (14 catégories, repris tel quel d'A-REPRENDRE) et `SQLQ_SPEC5_` (12 règles), index normalisé et motifs **compilés une fois au chargement**.
- **Une seule classification par question** : `sqlqSem_(p)` classe la bonne réponse une fois (`sqlqClasse5_`) et calcule les 12 constats, gardés sur l'objet éphémère de l'adaptateur ; chaque `sem-*` lit ce résultat dans `SQLQ_STRUCT_`.
- Exclusions `sqlqHors005_` dans `SQLQ_EXCEPTIONS_` : formats autres que Q et S, support, D/R, contexte inconnu, citations et marques, métalangage (titre, mot, parmi, sauf, contraire, ne/pas/ni, composé…). Ajout de Claude : les langues (`sqlqLangue_`, matière déclarée comprise), comme pour les lots 002 à 004.
- **Classification ≠ exactitude** : seule la nature de la bonne réponse est comparée à la nature demandée. « Quelle ville est la capitale du Japon ? — Mars » : rien (terme inconnu, jamais jugé faux) ; « … de l'Italie ? — Rome » : rien même si la question était fausse ailleurs.
- **Terme inconnu ou ambigu** (plusieurs catégories) : aucune classe, aucun constat (« lieue », « année-lumière » → rien).
- Build : 84 règles acceptées par le schéma strict.

## Casse des symboles (point 7)
| Réponse | Classe | Constat sous « Quelle unité de longueur… » |
|---|---|---|
| `t` | masse (tonne) | sem-007 |
| `T` | aucune (tesla, symbole en capitales) | rien |
| `L` | contenance (litre, exception admise) | sem-007 |
| `M` | aucune | rien |
| `m` | longueur | rien (juste) |
| `kg` | masse | sem-007 |
Sous « Quelle unité de masse… camion ? » : `t` → rien (juste), `T` → rien ; sous « … contenance » : `L` → rien.

## Recette
| Contrôle | Résultat |
|---|---|
| 108 cas structurés 005 (règles du lot seules) | 108/108 |
| Corpus 005 (82 lignes) par le vrai parseur | 36/36 alertes attendues, 0 faux positif, 0 oubli, aucune question refusée |
| Alertes des autres lots sur le corpus 005 | old2 → nat-001, old3 → coh-002, old4 → agr-009 : attendues (questions « anciennes » du corpus) |
| Doublons avec nat-* (point 13) | « Quelle ville est la capitale de la France ? — France » : sem-001 seul, pas de nat-* ; les nat-* gardent la forme (où/quand/combien), les sem-* la catégorie : pas de recouvrement constaté |
| D et R réellement fabriqués | D → 1 + 1, R → 5 + 4 questions ; 0 alerte sem-* |
| Bibliothèque (176 questions) et sondes SQKE (461) | 0 alerte sem-* |
| Lots 001 à 004 (recettes et corpus) | inchangés |
| `node tests/test.mjs` (SQKE compris) | tout est vert |
| Durée SQLQ 001 à 005 | 100 questions : 10,4 ms (6,5 ms avant ; objectif < 50 ms) |

## Faux positifs et erreurs manquées
- Faux positifs : 0 sur les corpus, la bibliothèque et les sondes SQKE.
- Erreurs manquées (voulues, par prudence) : toute réponse hors du dictionnaire (villes et pays non listés, « Tokyo », « Japon » avec un article inhabituel…), toute question en négation ou « parmi / sauf », les QCM dont la bonne réponse est juste mais un mauvais choix hors catégorie (domaine du lot 006).
- Catégories `solide` et `figure` présentes dans le dictionnaire mais sans règle (réservées, comme prévu).

## Points à trancher par Yan
- Aucun nouveau : affichage des constats et typ-006 restent en attente.
