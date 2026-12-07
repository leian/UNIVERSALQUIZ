# Retour de Claude — lot SQGE-005 v0.5 (PR #59)

**Verdict : lot accepté et intégré inactif.** `src/sqge.js` = `sqge-005.js` du lot (hors en-tête, vérifié octet par octet), catalogue `modeles-005.json` et schéma `schema-modeles-005.json` injectés par `construire.mjs` (une seule source), rien ne l'appelle. L'objectif du lot 004 (§ 3.1) est atteint au sens de la mesure, mais la confusion la plus instructive des conversions (mauvais facteur) reste presque absente (§ 3.1). Recette : `node construire.mjs && node tests/sqge/recette-005.mjs [sqge-005.js du lot]` (sur `build/Code.gs`, vrai `exerciceR_`, ≈ 2 min) ; `tests/test-sqge.mjs` rejoue désormais `tests-005.json`. `node tests/test.mjs` : tout vert (552 contrôles).

## 1. Ce qui est vérifié (tout vert)
- **Rejeu** : 940/940 cas (865 demandes, 59 distracteurs nommés — chaque règle de chaque modèle a son cas —, 15 catalogues mutés, 1 schéma). Déterminisme : identique sur deux exécutions.
- **exerciceR_ seule source** : sans R → `source_R` (5 modèles R) ; R falsifié (consigne, réponse, explication) → `source_R` ; un appel de R par exercice ; `exerciceR_` du moteur = celui de `build/Code.gs` (0 écart), **y compris `chiffre` sur tout le domaine 10–9 999 et ses 38 880 couples** (9 000 « unités de mille », chiffre rendu = chiffre attendu).
- **Oracles** : 1 565 lignes, 0 refus par l'oracle du lot, 0 par l'oracle de Claude, mis à jour sans le générateur : plafond `max(2, 2v)` sauf nombres écrits dans l'énoncé (jamais pour le chiffre, toujours 0–9), au moins un choix proche, **au moins une confusion nommée dès qu'une est admissible**, rangs voisins des deux côtés, milliers espacés (« 1 234 »). 12 sondes fausses refusées par les deux (dont « 1234 » sans espace, « 24 ÷ 12 » sans confusion nommée).
- **Exhaustif** : couverture exacte de chaque domaine dans chaque format par la première consigne (graine 0 à capacité − 1) — **bijection de la permutation affine du chiffre vérifiée : 38 880/38 880** —, 300 demandes de 20 sans doublon par modèle et format, bornes réduites et refus `capacite` (échantillon, pas l'ancien parcours quadratique, comme demandé) : 219 756 contrôles, 0 faux, 0 refus.
- **Graines voisines** (0-99 et 1000-1099) : 100/100 premières consignes pour 9 modèles, 20/20 pour la moitié (= son domaine) ; suites de 5 toutes différentes.
- **Classes** : 44 classes acceptées dans leurs bornes (seul le premier paramètre pour chiffre et conversion), valeurs explicites prioritaires, hors domaine → `bornes`, classe absente ou inconnue → `classe`.
- **Une seule source** : catalogue et schéma embarqués = fichiers ; enums uniques ; empreinte du référentiel = celle du lot (`634be8a3…`), catalogue `0.5`.
- **Vrai parseur** (`construireQuiz_`) : 80 quiz de 10 lignes, tous à 10 questions jouables, aucun avertissement ; SQLQ : 0 constat ; référentiel SQKE : 0 signalement.
- **Vraie correction** (`MoteurQuiz.comparer`, 60 questions N : cm, cm², m, mm) : 0 écart. Rectangles stricts, QCM sans unité : 0 écart.

## 2. Mesure indépendante des confusions nommées (300 graines × 5 QCM)
Même résultat que le lot : **100 % des QCM admissibles** montrent une confusion nommée, pour les 10 modèles et les 4 sens de conversion ; le chiffre a 1 417 QCM admissibles sur 1 500 (94,47 % : chiffre voisin égal à la solution, ex. 55, 1 000).

Mais la répartition des confusions montrées est très inégale (nombre de QCM sur 1 500 où elle apparaît) :

| Modèle | Confusion dominante | Autres confusions nommées |
|---|---|---|
| moitié | le nombre lui-même : **1 500** | voisin pair 683 (générique) |
| conversion | oubli (nombre de l'énoncé) : **1 308** | mauvais facteur : **192** |
| soustraction | oubli (a) : **1 302** | a + b : 225 |
| aire | v + l : **1 342** | périmètre 750, demi-périmètre 702 |
| division | dividende : 988 | diviseur 754 |
| addition | oubli 950, double 784 | a × b : 67 |

## 3. Défauts et remarques
### 3.1 Le mauvais facteur des conversions n'est presque jamais montré (à corriger)
Mauvais facteur (×10 au lieu de ×100 et inversement) : m → cm 171/381 (45 %), mm → cm 21/373 (6 %), **cm → m 0/365, cm → mm 0/381**. Cause : la valeur (1 020 pour 10 200 cm → m, 3 000 pour 30 cm → mm) dépasse `2v` et n'est pas écrite dans l'énoncé. Le 100 % repose sur l'« oubli » (recopier le nombre de l'énoncé), la confusion la moins instructive. Même mécanisme, moins marqué, pour a × b en addition (67) et a + b en soustraction (225).

### 3.2 Distracteur prévisible
Une même confusion dans presque chaque QCM d'un modèle (moitié : le nombre de l'énoncé à 100 %, aire, soustraction, conversion > 85 %) apprend vite à l'enfant à écarter « le nombre de la question » sans calculer.

### 3.3 Couplage du code (mineur)
- `sqgeChoix_` lit les règles dans `SQGE_CATALOGUE_` (global) et non dans le catalogue passé à `sqgeGenerer_` : un catalogue de test ou futur n'agit pas sur le choix des distracteurs.
- Règles et valeurs de `sqgeLeurres_` sont associées par leur position : aucun invariant ne vérifie que la liste `distracteurs` du catalogue a la même longueur et le même ordre que ce que renvoie `sqgeLeurres_`.

### 3.4 Classes
Chiffre, double et conversion ont des justifications propres. Les 7 autres modèles gardent « Bornes indicatives du lot 003, à relire » : à justifier avant toute activation.

## 4. Suite
Demande : `DEMANDE-SQGE-006.md`. L'activation (interface parent, branchement à la création) reste une décision distincte de Yan.
