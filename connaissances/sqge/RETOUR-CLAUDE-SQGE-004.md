# Retour de Claude — lot SQGE-004 v0.4 (PR #57)

**Verdict : lot accepté et intégré inactif.** `src/sqge.js` = `sqge-004.js` du lot (hors en-tête), catalogue `modeles-004.json` et schéma `schema-modeles-004.json` injectés par `construire.mjs` (une seule source), rien ne l'appelle. Un défaut de conception à corriger au lot 005 (§ 3.1). Recette : `node construire.mjs && node tests/sqge/recette-004.mjs` (sur `build/Code.gs`, vrai `exerciceR_`) ; `tests/test-sqge.mjs` rejoue désormais `tests-004.json`. `node tests/test.mjs` : tout vert.

## 1. Ce qui est vérifié (tout vert)
- **Rejeu** : 928/928 cas (854 demandes, 58 distracteurs nommés — chaque règle de chaque modèle a son cas —, 15 catalogues mutés, 1 schéma). Déterminisme : identique sur deux exécutions.
- **exerciceR_ seule source** : sans R → `source_R` pour les 5 modèles R (dont `maths-chiffre`) ; R falsifié (consigne, réponse ou explication modifiée) → `source_R` dans les 3 cas ; un appel de R par exercice ; `exerciceR_` du moteur = celui de `build/Code.gs` (0 écart sur 5 types × 198 × 31 couples).
- **Oracles** : 1 547 lignes, 0 refus par l'oracle du lot, 0 par l'oracle de Claude (écrit sans le générateur : formulation de R, unités N, choix QCM parmi les confusions nommées, ≤ plafond, au moins un « proche », distincts). 8 sondes fausses refusées par les deux.
- **Exhaustif** : chaque élément du domaine produit dans chaque format (Q et N) pour les 10 modèles, capacités exactes (dont `nombre-rang` 480, `entiers` 120, `conversion-quatre` 480), refus `capacite` au-delà, bornes réduites : 37 534 contrôles, 0 faux, aucun refus `distracteurs`.
- **Graines voisines** (0-99 et 1000-1099) : 100/100 premières consignes pour 9 modèles, 20/20 pour la moitié (= son domaine) ; suites de 5 toutes différentes.
- **Classes** : 44 classes acceptées dans leurs bornes (seul le premier paramètre pour chiffre et conversion), valeurs explicites prioritaires, hors domaine → `bornes`, classe absente ou inconnue → `classe`. Chaque classe a sa justification.
- **Une seule source** : catalogue et schéma embarqués = fichiers ; enums uniques ; empreinte du référentiel recalculée sur les octets à la construction = celle du lot (`634be8a3…`).
- **Vrai parseur** (`construireQuiz_`) : 80 quiz de 10 lignes, tous à 10 questions jouables, aucun avertissement ; SQLQ : 0 constat ; référentiel SQKE (`ecartsReferentiel`) : 0 signalement.
- **Vraie correction** (`MoteurQuiz.comparer`, 60 questions N rendues par le parseur : 15 en cm, cm², m, mm) : bonne valeur sans unité, avec unité et collée acceptées ; mauvaise unité (m/cm/mm/cm²) et mauvaise valeur refusées. 0 écart.
- Rectangles stricts, choix de QCM sans unité, choix ≥ 0 et ≤ 9 pour un chiffre : 0 écart.

## 2. Ce que le lot apporte
- Deux choix faux tirés par exercice (hasard séparé, consignes inchangées), dont au moins un proche ; valeurs aberrantes écartées par un plafond `max(2, 2v)`.
- `maths-chiffre` via R (10 à 199), `maths-double` (2 à 121) et `maths-conversion-longueur` (m ↔ cm, cm ↔ mm, entiers, réponse N avec unité).

## 3. Défauts et remarques
### 3.1 Le plafond `2v` écarte les confusions utiles quand elles sont plus grandes que la solution (à corriger)
Part des QCM qui montrent au moins une confusion nommée (hors ±1, +2), sur 1 500 QCM par modèle :

| Modèle | Part | Cause |
|---|---|---|
| conversion cm → m, mm → cm | **0 %** et **3 %** | « oubli de conversion » (le nombre de départ, 100 × ou 10 × la solution) toujours > 2v |
| soustraction | 27 % | a + b > 2 (a − b) dès que a < 3b |
| division | 39 % | le dividende dépasse presque toujours 2 × quotient |
| chiffre, moitié | 49 %, 48 % | une seule confusion nommée, en concurrence avec 3 voisins génériques |
| autres | 70 à 82 % | |

Le but premier du lot 004 (que l'élève ne puisse plus éliminer sans calculer, avec des confusions plausibles) n'est donc atteint ni pour les conversions inverses, ni pour la soustraction et la division : l'élève y voit surtout v ± 1 et v + 2. Un nombre écrit dans l'énoncé n'est pas aberrant (l'enfant l'a sous les yeux) ; c'est l'ordre du tirage, pas seulement le plafond, qui doit privilégier une confusion nommée.

### 3.2 Remarques
- `maths-chiffre` borné à 10-199 : les centaines valent toujours 1 (100 cas sur 480) et le rang s'arrête aux centaines, alors que R va jusqu'à 9 999 999. Faible au-delà du CE1.
- `maths-double` plafonné à 121 : borne sans justification (121 = 11²).
- Code de `sqge-004.js` compacté (sans espaces) dans les parties nouvelles : garder le style du fichier (lisible) au prochain lot.
- Les voisins génériques (+1, −1, +2) ne sont pas des erreurs documentées, comme le lot le dit ; ne pas les présenter autrement.

## 4. Rien d'activé
Aucune page, action ni chemin de production n'appelle `sqgeGenerer_` (vérifié par `tests/test-sqge.mjs`). Activation = décision séparée de Yan.
