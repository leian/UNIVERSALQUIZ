# Retour de Claude — lot SQGE-001 v0.1 (SoccaQuiz Generation Engine)

Lot de ChatGPT (PR #49) relu, rejoué et confronté au vrai code. **Aucun changement de l'application** : le lot est rangé dans `connaissances/sqge/` (contrat, prototype, tests, A-REPRENDRE inchangés, renommés `-001`), la recette de Claude est dans `tests/sqge/recette-001.mjs` (non lancée par `tests/test.mjs`). Licence CC BY-NC 4.0 — SoccaQuiz (leian).

## 1. Verdict
Lot **conforme et sain comme prototype**, avec un défaut à corriger avant toute intégration : le **générateur pseudo-aléatoire** donne presque la même série pour des graines voisines (§ 3.1). Contrat v0.1 **acceptable comme base**, à compléter (§ 4). Rien à activer.

## 2. Recette (Node 22, `node construire.mjs && node tests/sqge/recette-001.mjs`)
| Contrôle | Résultat |
|---|---|
| Rejeu des 44 cas de `tests-001.json` | **44/44** (32 générations de 10, 12 refus avec la bonne raison) |
| Déterminisme (deux appels identiques) | identique sur les 44 |
| Oracle indépendant (recalcul depuis le **texte de la consigne**, pas depuis les paramètres) | **320/320** justes ; QCM : 3 choix distincts ; N : tolérance `0` |
| Tous les domaines (chaque couple isolé par ses bornes) | 66 + 190 + 190 + 20 couples × Q/N = **932 générations, 0 refus** (toujours 2 distracteurs) |
| Vrai parseur (`construireQuiz_` du `build/Code.gs`) | 32 quiz, **10/10 questions gardées et jouables** chacun, 0 avertissement, 0 contradiction |
| N lu par le site | `{type:'nombre', a:36, tol:0}` : identique aux exercices R |
| SQLQ (156 règles) | seul constat : **typ-006** (apostrophe droite, `info`) sur les 160 consignes « d'un rectangle » |
| Référentiel SQKE (`ecartsReferentiel` de la page Ajouter, 363 faits) | **0 signalement** : aucune bonne réponse n'est une confusion connue |
| Graines voisines | **graines 0 à 99 : 4 premières questions différentes seulement** (gen-0 et gen-1 commencent tous deux par 3 × 7) |

## 3. Constats
1. **PRNG** : LCG dont l'état de départ est la graine brute ; le premier tirage `floor(état × n / 2³²)` ne dépend presque que des bits hauts, quasi égaux pour des graines proches. Reproductible mais peu varié si l'interface donne des graines successives (1, 2, 3…). Correctif : **mélanger la graine** (splitmix32 / mulberry32) avant le premier tirage. Les lignes attendues de `tests-001.json` changent donc (v0.2).
2. **Doublon avec R** : `maths-multiplication` recoupe le type R `multiplication` (formulation « Calcule : a × b » côté R, « Combien vaut a × b ? » côté SQGE ; R en N seulement, tables 2-9 par défaut, a et b indépendants ; SQGE 2-12 avec a ≤ b). Deux formulations du même calcul dans un quiz donnent deux clés de question différentes : **une seule formulation** à garder.
3. **Distracteurs** : pertinents pour périmètre/aire (demi-périmètre a + b, aire ↔ périmètre : exactement les confusions SQKE) et multiplication (a + b = confusion des opérations, v ± a = table voisine). Moitié : `a` (le nombre lui-même) est bon ; `v + 1`, `v + 2` sont faibles. Bonne réponse toujours en 1re position dans la ligne : sans effet (le moteur mélange les choix), à garder ainsi.
4. **Typographie** : apostrophe droite dans « d'un rectangle » → typ-006 (règle connue comme bruyante, non tranchée). Écrire `’` dans les gabarits évite le bruit.
5. **Format N** : tolérance 0 et valeur entière : correct pour les 4 modèles. Une moitié de nombre impair (3,5) ou une unité tapée par l'enfant (« 36 cm² ») restent à rejouer dans la vraie correction (`MoteurQuiz.comparer`) avant activation.
6. **Contrat** : sortie sans instantané de versions (catalogue, référentiel) ni graine par exercice ; pas de schéma du catalogue ; classes absentes (refus `demande` si `niveau` : cohérent).

## 4. Générateurs D/R existants (inventaire)
| Rôle | Où | Hasard |
|---|---|---|
| **Calcul d'une question R** (addition, soustraction, multiplication, division, heure, chiffre, ranger, note) | `exerciceR_` — `moteur/commun/moteur-quiz.js`, bloc `/*R-DEBUT*/…/*R-FIN*/` (seule source), recopié dans `build/Code.gs` par `construire.mjs` (`/*__EXERCICE_R__*/`) | paramètre **`hasard(a, b)` injectable** (défaut `Math.random`) ; exception : `note` tire ses mauvais choix par `Math.random` en direct |
| Liste et recette R | `EXERCICES_R_`, `RG_` (`src/Code.gs`) ; `rg: 'type:min-max'` réécrit par `lignesDeQuiz_` | — |
| Premier lot à la création | `exercicesGeneres_` (`src/Code.gs`) : 12 lignes R, 12 questions par ligne, 20 essais, dédoublonnage par clé | `Math.random` (via `exerciceR_`) |
| Nouveaux nombres à chaque partie | `nouveauR` (`moteur-quiz.js`) : 15 essais, jamais deux fois la même dans une partie | `Math.random` |
| **Lignes D** (fait → 2 QCM, 1 V/F, 1 « Relie » par lot de 4) | `faitsEnQuestions_` (`src/Code.gs`) | `Math.random` (`melange`) |
| Autres formes côté moteur (QCM ↔ V/F, banque de mots, horloge, droite, socca) | `varier`, `versAutreForme`, `leurres`, exercices `horloge` / `droite` / `socca` (`moteur-quiz.js`) | `Math.random` |

Conséquence : **le calcul R est déjà mutualisable** sans le réécrire — il suffit de lui passer un `hasard` à graine (et de faire passer `note` par `hasard`). Aucune fonction D/R n'est reproductible aujourd'hui ; ce n'est pas un défaut pour le site (variété voulue), seulement pour SQGE.

## 5. Mutualisation
- **SQLQ** : déjà automatique — toute ligne SQGE passe par `construireQuiz_`, donc par les 156 règles (observation). Rien à ajouter ; à garder comme contrôle de sortie, jamais comme preuve de justesse (le contrat le dit).
- **SQKE** : le référentiel (363 faits : `fait`, `reponse`, `variantes`, `confusions`) n'a **ni gabarit de question ni classe** → la famille B ne peut pas générer sans gabarits validés (le contrat le dit aussi). Deux usages immédiats et sûrs : (a) **contrôle** : bonne réponse générée ≠ confusion connue (`ecartsReferentiel`, 0 signalement ici) ; (b) **source de distracteurs** : `confusions` d'un fait reconnu (aire ↔ périmètre…) — rejoint la question encore ouverte du lot SQLQ-006. Repères de couverture brute : 22 faits mentionnent l'aire, 7 le périmètre, 7 la moitié, 60 un « × ».
- **Fonctions communes** à ne pas dupliquer : `lireFormatLignes_`, `normaliserQuestion_`, `contradictions_`, `nombreStrict_` (grammaire des nombres), `fr()` de `exerciceR_` (espaces de milliers).

## 6. Adaptations techniques proposées (rien n'est codé avant validation de Yan)
**Architecture choisie par Yan le 7 déc. 2026 : module SQGE séparé qui réutilise R.**
1. **`src/sqge.js`, source unique** (comme `src/sqlq.js`) : catalogue, validation de la demande, PRNG à graine mélangée, provenance, refus explicites. Les modèles qui recoupent R **appellent `exerciceR_`** avec un `hasard` à graine (aucun second calcul) ; les nouveaux calculs deviennent de nouveaux types R dans le bloc `R-DEBUT/R-FIN`, ce qui les rend aussi disponibles aux lignes R.
2. Correctif mineur de `exerciceR_` : `note` tire ses mauvais choix par `hasard` (comportement du site inchangé).
3. Outil hors production `outils/sqge.mjs generer <demande.json>` + `tests/test-sqge.mjs` (lancé par `tests/test.mjs` seulement après validation) ; **aucune** lecture par le site, aucune ligne dans `Code.gs` tant que Yan n'a pas activé.
4. Catalogue versionné JSON (`connaissances/sqge/modeles-NNN.json`) validé au build, comme les règles SQLQ (schéma strict, une erreur bloque).
5. Sortie : ajouter `graine` et `instantane: {catalogue, referentiel: sha256}` ; formulation unique alignée sur R pour la multiplication.
6. Classes et difficultés : à proposer par ChatGPT avec sources (BO cycles 2-3, licences acceptées), validées par Yan ; jusque-là, aucune promesse de niveau.

## 7. Décisions de Yan (7 déc. 2026)
1. Architecture : module SQGE séparé (`src/sqge.js`) qui réutilise `exerciceR_`.
2. Contrat SQGE v0.1 **gardé comme base** (la v0.2 n'y ajoute que les points de la demande 002).
3. Formulation des calculs : **celle de R** (« Calcule : 3 × 7 »), pour ne pas dédoubler les clés de questions ni perdre l'historique. Les règles SQKE de SQLQ (`sqkQuestionCle12_`) ne reconnaissent pas encore « Calcule : … » avec deux-points (ni « Combien vaut… ? ») : à ajouter dans un lot SQLQ.
