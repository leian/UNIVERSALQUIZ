# Corpus de la filière non commerciale

Point de départ : modèle G de SQOCR-001. Mêmes corpus que la filière commerciale (sauf TIME US, non repris), plus BRESSAY, RIMES (11 032 lignes de courriers) et **ÉMA**.

## ÉMA : ce qui a été extrait
| Étape | Nombre |
|---|---|
| Fichiers du dépôt | 2 337 (et 2 fichiers de présentation) |
| Couples élève et devoir avec transcription | 469 |
| Dont scan présent et nom apparié | 457 |
| Pages converties en images | 841 |
| Morceaux de lignes détectés | 21 415 |
| Associés à un passage transcrit | environ 12 900 |
| **Lignes sûres gardées** | **10 805** |

| Ensemble | Lignes | Élèves ou groupes | Niveaux |
|---|---|---|---|
| Apprentissage | 7 689 | 164 | CP à CM2, 6e, 5e, 1re |
| Validation | 1 296 | 41 | CP à CM2, 6e, 3e, 1re |
| Test final | 1 820 | 55 | CP à CM2, 6e, 3e, 2de |

L'objectif de 10 000 lignes scolaires est atteint en tout, mais 7 689 servent à apprendre. Les 20 000 lignes ne sont pas atteintes.

## Règles de préparation (`outils/`)
- Transcription **fidèle** : fautes de l'élève gardées. Mots barrés par l'élève retirés, corrections du professeur retirées.
- Lignes écartées : nom masqué, mot illisible, flèche ou signe hors alphabet, plus de 30 % de ratures, association peu sûre (seuil plus sévère pour les lignes courtes).
- 28 pages de la classe de 2de sont des transcriptions **dactylographiées** jointes au scan : écartées.
- Consignes et textes communs à 4 élèves ou plus : écartés. Une phrase présente dans un test est retirée de l'apprentissage.
- **Un élève est dans un seul ensemble**, avec toutes ses versions et tous ses devoirs. Les devoirs de groupe (5e, 6e) comptent pour un scripteur et servent seulement à apprendre. Les deux séries de 3e, peut-être la même classe, ne sont jamais dans l'apprentissage.
- Test final : deux classes entières (CM1-CM2 et 3e) et la classe de 2de n'ont aucun élève ni aucun devoir dans l'apprentissage.

## Limites
- Les lignes que le moteur n'arrive pas du tout à lire sont rarement associées : le taux mesuré ligne à ligne est un peu optimiste. Une mesure par page entière le complète (BENCHMARK.md).
- Devoirs de français seulement : presque pas de maths, d'unités ni de schémas.
- Scans de scanner, pas de photos au téléphone.
