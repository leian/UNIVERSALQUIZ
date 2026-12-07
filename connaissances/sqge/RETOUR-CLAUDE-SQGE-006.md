# Retour de Claude — lot SQGE-006 v0.6 (PR #61)

**Verdict : lot accepté et intégré inactif.** `src/sqge.js` = `sqge-006.js` du lot (vérifié octet par octet), catalogue `modeles-006.json` et schéma `schema-modeles-006.json` injectés par `construire.mjs` (une seule source), rien ne l'appelle. **L'objectif prioritaire est atteint** : le mauvais facteur des conversions est montré dans 45,71 à 52,88 % des QCM où il est entier, dans les quatre sens (mesure de Claude identique à celle du lot). Recette : `node construire.mjs && node tests/sqge/recette-006.mjs [sqge-006.js du lot]` (sur `build/Code.gs`, vrai `exerciceR_`, ≈ 2 min) ; `tests/test-sqge.mjs` rejoue désormais `tests-006.json`. `node tests/test.mjs` : tout vert (552 contrôles).

## 1. Ce qui est vérifié (tout vert)
- **Rejeu** : 1 060/1 060 cas (983 demandes, 59 distracteurs nommés, 17 catalogues mutés dont règle en trop / en moins, 1 schéma). Déterminisme : identique sur deux exécutions.
- **exerciceR_ seule source** : sans R → `source_R` (5 modèles R) ; R falsifié → `source_R` ; un appel de R par exercice ; `exerciceR_` du moteur = celui de `build/Code.gs` (0 écart, chiffre 10–9 999 compris : 38 880 couples).
- **Oracles** : 1 913 lignes, 0 refus par l'oracle du lot, 0 par l'oracle de Claude, mis à jour sans le générateur : exception au plafond **par règle** (seuls a × b en addition, a + b en soustraction et le mauvais facteur, entre v/10 et 10v), nombres visibles, au moins un choix proche, au moins une confusion nommée dès qu'une est admissible. 15 sondes fausses refusées par les deux, dont 3 nouvelles (a × b au-delà de 10v, a + b au-delà de 10v en soustraction, valeur hors règle pour le double).
- **Exhaustif** : couverture exacte de chaque domaine dans chaque format, 300 demandes de 20 sans doublon, bornes réduites et refus `capacite` : 219 756 contrôles, 0 faux, 0 refus.
- **Graines voisines** (0-99 et 1000-1099) : 100/100 premières consignes pour 9 modèles, 20/20 pour la moitié ; suites de 5 toutes différentes.
- **Classes** : 44 classes acceptées dans leurs bornes ; **chaque classe a désormais sa justification propre** (plus aucun « lot 003, à relire »), bornes inchangées.
- **Couplage (§ 3.3 du retour 005)** : `sqgeChoix_` reçoit le modèle du catalogue passé. Invariant de cardinalité : la longueur de `sqgeLeurres_` est constante par modèle sur 3 978 appels chacun (le lot n'en vérifie qu'un, témoin), et **un catalogue de référence désaligné (règle en trop ou en moins) est refusé à la construction** (vérifié par Claude, voir § 3.2).
- **Une seule source** : catalogue et schéma embarqués = fichiers ; enums uniques ; empreinte du référentiel = celle du lot (`634be8a3…`), catalogue `0.6`.
- **Vrai parseur** : 80 quiz de 10 lignes, tous à 10 questions jouables, aucun avertissement ; SQLQ : 0 constat ; référentiel SQKE : 0 signalement.
- **Vraie correction** (`MoteurQuiz.comparer`, 60 questions N : cm, cm², m, mm) : 0 écart. Rectangles stricts, QCM sans unité : 0 écart.

## 2. Mesure indépendante (300 graines × 5 QCM)
- **100 % des QCM admissibles** montrent une confusion nommée, pour les 10 modèles.
- **Mauvais facteur parmi les cas entiers** : m → cm 200/381 (52,49 %), cm → mm 194/381 (50,92 %), cm → m 193/365 (52,88 %), mm → cm 16/35 (45,71 %). Objectif ≥ 40 % atteint partout (005 : 45 %, 0 %, 0 %, 6 %).
- **Variété** (part de la confusion la plus fréquente parmi les QCM où au moins deux valeurs nommées sont admissibles) : de 34,9 % (multiplication) à 52,5 % (chiffre) ; aucune au-delà de 70 %. Seule exception : la moitié, 100 % pour « le nombre lui-même », acceptée explicitement par le lot (une seule confusion structurelle admissible, pas de source documentaire pour une autre).

## 3. Défauts et remarques
### 3.1 mm → cm : « oubli » presque toujours montré (à corriger)
Le mauvais facteur de mm → cm (n ÷ 100) n'est entier que dans 35 QCM sur 373 (9 %) : dans les autres, la seule confusion nommée admissible est l'oubli de conversion, montré dans **357/373 QCM (95,7 %)**. Même défaut que le § 3.2 du retour 005, limité à ce sens : l'enfant apprend à écarter « le nombre de l'énoncé ».

### 3.2 Les tests « règle en trop / en moins » ne prouvent pas l'invariant
`catalogue-regle-trop` et `catalogue-regle-moins` mutent un catalogue passé en argument : il est refusé parce que ses `distracteurs` diffèrent du catalogue de référence, avant même l'invariant de cardinalité. L'invariant ne sert que pour le catalogue de référence, à la construction ; la recette de Claude le prouve (§ 14 de `recette-006.mjs`), pas `tests-006.json`.

### 3.3 La moitié
Exception acceptée par le lot ; elle reste la seule confusion d'un modèle montrée à 100 %. À trancher par Yan avant activation (garder telle quelle, ou retirer la moitié des QCM pour ne la garder qu'en réponse écrite).

## 4. Suite
Demande : `DEMANDE-SQGE-007.md`. L'activation (interface parent, branchement à la création) reste une décision distincte de Yan.
