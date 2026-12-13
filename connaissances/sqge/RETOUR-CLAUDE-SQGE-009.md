# Retour de Claude — lot SQGE-009 v0.9 (PR #139)

**Verdict : lot accepté et intégré (PR de Claude, à valider par Yan).** `src/sqge.js` = `sqge-009.js` (corps identique, en-tête de Claude), catalogue `modeles-009.json` (0.9, version 9) et `schema-modeles-009.json` injectés par `construire.mjs`, `tests/test-sqge.mjs` rejoue `tests-009.json`. Le lot est rangé dans `connaissances/sqge/` (`A-REPRENDRE-009.md`, `CONTRAT-SQGE-v0.9.md`, `oracle-009.mjs`, `tests-009.json`) et son dossier `echanges/sqge/SQGE-009-v0.9/` est retiré.

**Attention : SQGE est déjà actif** (page Ajouter, PR #129, et entraînement facultatif, PR #132). Fusionner cette intégration met donc la v0.9 en service pour les familles : il n'y a pas de seconde étape d'activation. Ce qui change pour elles : l'espace des milliers dans la consigne et l'explication des conversions (« Convertis 1 600 mm en cm. »). Rien d'autre.

## 1. Ce qui est vérifié (tout vert)
- **Bloc de reproduction du lot** rejoué sur la base v0.7 (`main` 55447fb) : **353** lignes historiques et **2 808** lignes de QCM (44 classes × 300 graines × 5) ne diffèrent que par l'espace des milliers des conversions. Les sorties v0.9 sont identiques à v0.7 une fois cette espace posée, pour les 10 modèles.
- **Recette 009** (`node construire.mjs && node tests/sqge/recette-009.mjs`, ≈ 1 min) : c'est `recette-007` rejouée en version 9. L'oracle de Claude lit la conversion avec l'espace des milliers et l'exige exacte. Résultats : rejeu **1 270/1 270** ; **2 433/2 433** lignes acceptées par les deux oracles ; **23/23** sondes refusées, dont 6 nouvelles de typographie (« 1600 mm » sans espace, espace mal placée, espace dans une réponse N ou un choix Q). Domaines exhaustifs sans refus, faux ni doublon ; graines voisines, classes (44), déterminisme, R seule source et cardinalité inchangés. **90 quiz de 10 questions jouables** passés par le vrai parseur (Q adaptés par le vrai `ligneMaths` de la page), sans avertissement : **0 constat SQLQ, 0 signalement SQKE**. Correction réelle sur **67 questions avec unité**, dont 15 conversions avec espace des milliers : 0 écart. Cas témoin « Convertis 1 600 mm en cm. » : valeur 160, unité cm, tolérance 0 ; « 160 », « 160 cm » et « 160cm » sont acceptés, « 160 mm » est refusé.
- **Mesures 008 rejouées en version 9** (`node tests/sqge/recette-009-mesures.mjs connaissances/sqge/A-REPRENDRE-008.md connaissances/sqge/echantillon-008.md`, ≈ 10 s) : empreintes des fichiers intégrés vérifiées ; **0 écart** sur les 44 lignes par classe et les 16 lignes par sens ; seuils 007 tenus partout (maximum hors moitié : 52,53 %, chiffre CM1).
- **Échantillon 008 régénéré** : 220/220 lignes identiques après retrait de la seule espace des milliers. **8 lignes** changent (consigne ou explication), pas 13 comme je l'avais écrit dans le retour 008. Ma correction rejoint le décompte du lot. Les 220 lignes v0.9 passent l'oracle de Claude.
- **Suite complète** `node tests/test.mjs` : 601 ✅, 0 ❌. Avant l'intégration : 600 ; le contrôle ajouté est décrit au point 2. Les empreintes SQLQ et SQKE ne bougent pas. Recette Playwright des parcours SQGE et de l'entraînement : 4/4 (ordinateur et mobile).

## 2. Ajout de Claude à l'intégration : séries déjà enregistrées
Le marqueur `# Entrainement <modèle> <version> <classe> <graine>` d'une série enregistrée porte la version. Le générateur ne connaît que la version du catalogue (`x.version === d.version`). Sans précaution, les séries créées avec la version 7 depuis l'activation auraient perdu leur exercice d'entraînement à toute correction du quiz (`apiRemplacerQuiz`). Ce serait arrivé sans message : aucune note n'est faussée, mais l'aide disparaît.

`preparerEntrainement_` (Code.gs) rejoue désormais une série « 7 » en version 9. Elle compare les lignes sans l'espace des milliers. Les calculs sont identiques : c'est prouvé par les 2 808 lignes ci-dessus. Une ligne altérée ou une version inconnue sont toujours refusées. Le nouveau contrôle de `tests/test-sqge.mjs` le vérifie.

**Règle pour les lots suivants** : toute nouvelle version doit dire comment une série enregistrée d'une version antérieure est reconnue (même sortie, ou règle de correspondance prouvée).

## 3. Rien à corriger dans le lot
- L'en-tête de `sqge-009.js` est réécrit à l'intégration (rôle, source, état actif), comme pour les lots précédents. Le corps est identique octet pour octet (`sourceIdentiqueAuLot: true`).
- `recette-007.mjs` et `recette-008.mjs` restent figées sur la version 7 et ne se relancent plus sur `main`. Leurs versions 9 sont `recette-009.mjs` et `recette-009-mesures.mjs`.

## 4. Toujours à trancher par Yan (relecture de l'échantillon)
- Amplitude des conversions : jusqu'à 1 000 mm en CE2, 3 000 en CM1, 8 000 en CM2 et 12 000 en 6e.
- Réponses rondes en mm → cm : 78 à 81 % selon la classe (CE2 307/389, CM1 292/365, CM2 327/404, 6e 290/373, recalculé en v0.9).

## 5. Suite
Lot SQGE-010 v1.0 (`DEMANDE-SQGE-010.md`, prompt `PROMPT-SQGE-010.md`) : un modèle de plus, la lecture de l'heure, calculée par R.
