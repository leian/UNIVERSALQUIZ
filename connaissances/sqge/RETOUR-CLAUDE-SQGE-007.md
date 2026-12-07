# Retour de Claude — lot SQGE-007 v0.7 (PR #63)

**Verdict : lot accepté et intégré inactif.** `src/sqge.js` = `sqge-007.js` du lot (vérifié octet par octet hors en-tête), catalogue `modeles-007.json` et schéma `schema-modeles-007.json` injectés par `construire.mjs` (une seule source), rien ne l'appelle. **Les deux objectifs chiffrés sont atteints** : oubli de conversion mm → cm ramené de 95,7 % à 65,42 % des QCM de ce sens (objectif ≤ 70 %), mauvais facteur ≥ 44 % des cas entiers dans les quatre sens (objectif ≥ 40 %). Mesure de Claude identique à celle du lot. Recette : `node construire.mjs && node tests/sqge/recette-007.mjs [sqge-007.js du lot]` (sur `build/Code.gs`, vrai `exerciceR_`, ≈ 2 min 30) ; `tests/test-sqge.mjs` rejoue désormais `tests-007.json`. `node tests/test.mjs` : tout vert (552 contrôles).

## 1. Ce qui est vérifié (tout vert)
- **Rejeu** : 1 260/1 260 cas (1 169 demandes, 59 distracteurs nommés, 17 catalogues mutés, 1 schéma, et les trois nouveaux types : 2 `catalogue-reference`, 10 `cardinalite`, 2 `domaine`), rejoués par la recette de Claude selon le mode d'emploi du lot. Déterminisme : identique sur deux exécutions.
- **Nouveaux types** : catalogue de référence désaligné (règle en trop, en moins) reconstruit avec le vrai `src/sqge.js` → refusé par `sqgeValideCatalogue_`, schéma seul valide ; cardinalité : 6 triplets + balayage complet (40 × 13 × 6 appels) par modèle, longueur constante = nombre de règles ; domaine conversion Q et N : 480 consignes distinctes, 480 couples de paramètres, mm → cm 96 multiples de 100 et 24 autres.
- **Trois autres sens inchangés** : sur les 983 demandes communes aux lots 006 et 007, 946 donnent les mêmes lignes ; les 37 autres ne diffèrent que par des lignes mm → cm.
- **exerciceR_ seule source** : sans R ou R falsifié → `source_R` (5 modèles R) ; `exerciceR_` du moteur = celui de `build/Code.gs` (0 écart, chiffre 10–9 999 compris).
- **Oracles** : 2 333 lignes, 0 refus par l'oracle du lot, 0 par l'oracle de Claude, qui vérifie désormais l'appartenance de mm → cm à l'une des deux familles (inversion écrite sans le générateur). 17 sondes fausses refusées par les deux, dont 2 nouvelles (30 mm et 110 mm : multiples de 10 hors famille).
- **Exhaustif** : 219 756 contrôles, 0 faux, 0 refus, 0 doublon, capacités exactes pour les bornes réduites.
- **Graines voisines** (0-99 et 1000-1099) : 100/100 premières consignes pour 9 modèles, 20/20 pour la moitié (capacité 20) ; suites de 5 toutes différentes.
- **Classes** : 44 acceptées dans leurs bornes, justifications propres (conversion actualisée).
- **Une seule source** : catalogue et schéma embarqués = fichiers ; enums uniques ; empreinte du référentiel `634be8a3…`, catalogue `0.7`.
- **Vrai parseur** : 80 quiz de 10 lignes, tous à 10 questions jouables, aucun avertissement ; SQLQ : 0 constat ; référentiel SQKE : 0 signalement.
- **Vraie correction** (`MoteurQuiz.comparer`, 60 questions N : cm, cm², m, mm) : 0 écart. Rectangles stricts, QCM sans unité : 0 écart.

## 2. Mesure indépendante (300 graines × 5 QCM)
- **100 % des QCM admissibles** montrent une confusion nommée, pour les 10 modèles.
- **Conversions** : m → cm facteur 52,49 % / oubli 47,51 % ; cm → mm 50,92 % / 49,08 % ; cm → m 52,88 % / 47,12 % ; **mm → cm facteur 129/290 cas entiers (44,48 %), oubli 244/373 (65,42 %)** (006 : 45,71 % sur 35 cas, oubli 95,7 %).
- **Variété** : de 34,9 % (multiplication) à 52,5 % (chiffre) ; aucune au-delà de 70 %, sauf la moitié (100 % « nombre lui-même »).

## 3. Remarques
### 3.1 Moitié : décision de Yan à prendre avant activation
Le lot documente les deux options (A : garder Q et N, distracteur « nombre lui-même » dans 100 % des QCM ; B : N seulement, 20 consignes Q en moins, aucun effet sur les autres modèles). Rien n'est changé ; la décision est demandée à Yan.

### 3.2 mm → cm : nombres imprimés plus grands, réponses souvent rondes
Les bornes portent sur le coefficient : en CE2 (coefficient 1–10), mm → cm affiche 10 mm, 20 mm puis 300 à 1 000 mm ; en 6e jusqu'à 12 000 mm. Huit réponses mm → cm sur dix sont des multiples de 10 cm. Acceptable (le lot le signale et justifie les classes), mais à mesurer par classe avant activation : la proportion oubli / facteur d'une plage étroite peut différer de celle du domaine complet.

## 4. Suite
Demande : `DEMANDE-SQGE-008.md` (dossier d'activation : mesures par classe et échantillon de relecture). L'activation (interface parent, branchement à la création) reste une décision distincte de Yan.
