# Corpus

## Ce qui existe
| Corpus | Pages | Nature | Où |
|---|---|---|---|
| **Synthétique** | 108 : 54 entraînement, 18 validation, 36 test | 36 leçons écrites pour ce lot, polices libres, dégradations simulées | régénérable par `outils/generer-corpus.mjs` (graine fixe) |
| **Réel** | 10 photos transcrites, sur 15 photos différentes | cahiers et manuels de 6e transmis par Yannick | **hors GitHub**, dossier privé du projet |

L'objectif de 100 documents est atteint **seulement avec le synthétique**. Il n'est pas atteint avec des documents réels.

## Synthétique
- 36 leçons originales (`evaluation/contenus.txt`), cycles 2, 3 et 4 : mathématiques, français, sciences, histoire, géographie, anglais… Aucun manuel recopié.
- Trois présentations : imprimé, manuscrit, mixte. Lignes Seyès, soulignements, tableaux, listes, fractions, accents, symboles, schémas légendés.
- Six états : net, incliné, ombre, flou, perspective, tourné.
- **Une leçon et une police n'appartiennent qu'à un seul ensemble.** Transcription exacte par construction.
- Limite : une police répète toujours la même lettre. Ces pages sont bien plus faciles qu'un vrai cahier et leurs résultats ne disent rien de la lecture d'écritures d'enfants.
- L'ensemble « entraînement » n'a pas servi : aucun modèle n'a été entraîné.

## Réel
- 7 pages manuscrites **d'une seule élève**, 2 pages imprimées, 1 page mixte. Toutes les photos étaient tournées.
- Transcriptions faites par Claude, ligne par ligne, avec les fautes d'origine. **Elles n'ont pas encore été vérifiées par une personne** : c'est la première réserve à lever.
- 5 photos non transcrites ; 7 doublons écartés.
- Les pages portent une écriture et parfois un nom : données personnelles d'une mineure. Ni images, ni transcriptions, ni noms ne figurent dans ce dépôt ; les résultats publiés ne contiennent que des nombres.
- Ces pages ont servi à choisir trois réglages (redressement de feuille, contraste du second lecteur, seuil de 0,97). Les scores réels sont donc légèrement optimistes et il faudra un test neuf.

## Pour un vrai corpus (SQOCR-002)
Demander à des volontaires adultes et à des familles, avec accord écrit des parents, des pages **sans nom ni visage**. Séparer par scripteur. Aucune collecte automatique depuis l'application. Le corpus RIMES est sous licence non commerciale : à utiliser au plus pour évaluer, voir [LICENCES.md](LICENCES.md).
