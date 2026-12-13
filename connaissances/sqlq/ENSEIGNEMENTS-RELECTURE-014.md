# Ce que la relecture des quiz d'un enfant apprend au moteur (13 déc. 2026)

Ce document part des 49 points relevés dans 27 quiz, soit 631 questions (voir `CAS-RELECTURE-014.md`). Pour chaque famille d'erreur, il dit ce qui pourrait la repérer sans IA et sans réseau. **Ce sont des propositions : rien n'est codé.** SQLQ reste en observation, comme le prévoit le contrat v1.

## 1. Réponse de l'IA coupée (🔴, 7 questions)

- *Exemples* : Révolution néolithique, « l'élevage : l'élevage d'animaux pour se nourrir ou s » ; Premières cités-États, Q15 « … commerçants y tr ».
- *Cause probable* : la réponse de l'IA s'est arrêtée en pleine ligne (limite de longueur), et le serveur a gardé cette dernière ligne incomplète. Dans les deux cas, c'est la dernière ligne écrite par l'IA. Pour la ligne D, le défaut est démultiplié : 1 fait coupé a donné 6 questions coupées.
- *Détection déterministe* :
  - **Contrôle de structure** (dans `construireQuiz_`, pas dans SQLQ) : si la dernière ligne ne se termine pas comme une ligne complète (pas de ponctuation finale dans l'explication, dernier mot sans voyelle ou de 1 à 2 lettres hors liste blanche : à, y, a, ou, et, en…), on écarte cette ligne et on l'indique dans les avertissements.
  - **Consigne de génération** : demander une ligne finale `FIN` à l'IA. Si elle manque, la réponse est incomplète : prévenir le parent (« la réponse de l'IA semble coupée, relance-la »).
  - **Règle SQLQ** `cut-001` : un champ (énoncé, réponse, explication, définition) qui finit par un mot sans voyelle, ou par 1 à 2 lettres hors liste blanche.

## 2. Définition circulaire (🔴)

- *Exemple* : « l'élevage » défini par « l'élevage d'animaux… ».
- *Règle SQLQ* `def-001` : dans une ligne D, la définition commence par le terme (hors article). Gravité `review`.

## 3. Bonne réponse refusée : réponses acceptées trop étroites (🟠, 11 questions)

- *Exemples* : « 4th September » seul accepté alors que l'explication dit « September 4th » ; « I'm fine, thank you. » ; « squelette blessé par une flèche » ; « codage » sans « un codage ».
- *Règles SQLQ* :
  - `ans-001` : une forme citée dans l'explication (entre guillemets, ou en tête « X signifie / s'écrit ») n'est pas dans les réponses acceptées.
  - `ans-002` : réponse à écrire de plus de 4 mots ou de plus de 30 caractères, ce qui fait une question S/N presque impossible à réussir mot pour mot. On propose de la passer en QCM.
- *Moteur* (à valider) : à la correction, ignorer l'article de tête (le, la, l', un, une) et la ponctuation finale. Cela réglerait d'un coup « un codage », « I'm French » sans point, « rennes / renne » (si on ajoute le pluriel simple en -s).

## 4. Plusieurs bonnes réponses dans un QCM (🔴, 3 questions)

- *Exemples* : trois formats de date anglais tous justes ; maisons néolithiques « en pierre » contre « en bois » et « en terre » ; « Asie mineure » donné comme faux.
- *Difficile à détecter sans connaissances.* Deux pistes déterministes :
  - `dis-0xx` : les choix ne diffèrent que par l'ordre ou la ponctuation des mêmes mots (« 12 December 2025 » / « December 12, 2025 ») : signalé `review`.
  - **SQKE** : ajouter au référentiel des faits « plusieurs réponses justes » (matériaux des maisons néolithiques, foyers de néolithisation, formats de date GB/US), pour que `sqk-*` signale un distracteur juste.
- *Consigne de génération* : « chaque mauvais choix doit être faux dans tous les cas, pas seulement d'après la leçon ; en cas de doute, utilise une question S ».

## 5. Faits numériques ou comparaisons faux (🔴)

- *Exemples* : « 3 km², soit la moitié de Nice » (Nice ≈ 72 km²) ; « environ 2 % de carbone » ; « -4000 av. J.-C. » (double négatif).
- *Règles SQLQ* :
  - `num-001` : un nombre négatif suivi de « av. J.-C. ». Sûr, aucun faux positif attendu.
  - `num-002` : une comparaison chiffrée (« soit la moitié de / le double de / autant que » + lieu) est signalée pour vérification humaine.
- *SQKE* : ajouter les superficies et populations des grandes villes (Nice, Paris, Marseille), que les IA aiment comparer.

## 6. Traduction fausse ou question sans le son annoncé (🔴/🟡)

- *Exemples* : « une brioche » → cake ; « le mot que tu entends » sans ligne `dire=`.
- *Règles SQLQ* :
  - `aud-001` : l'énoncé contient « entends / entendu / écoute » et la question n'a pas de `dire=`. Sûr et facile.
  - `trd-001` : petit lexique déterministe FR↔EN des 300 mots du primaire et du collège ; on signale une paire traduction ↔ réponse absente du lexique, sans l'affirmer fausse.

## 7. Bonne réponse marquée par erreur (« cliquer ») (🔴)

- *Exemple* : Sport, « Jumping Jack » marqué `*…*` alors que l'explication cite trois exercices sans lui.
- *Règle SQLQ* `clq-001` : le nombre de mots marqués `*` n'est pas égal au nombre d'éléments cités dans l'explication, quand l'explication les énumère.

## 8. Contradiction entre deux quiz du même enfant (🔴)

- *Exemple* : « dénouement = la fin » (Monstres) contre « dénouement = moment où le problème est résolu » (Schéma narratif).
- *Idée* : à l'ajout d'un quiz, comparer ses définitions (lignes D, paires « X = … ») à celles des autres quiz de l'enfant (`QUIZ` déjà en mémoire) : même terme et définitions de sens différent → avertissement au parent. C'est déterministe (comparaison de mots), mais ça demande une extension que Yan doit valider.

## 9. Réponse donnée dans la question (🟡, 9 questions)

- *Exemple* : « Quel ingrédient sucré est mentionné dans le nom des panisses frites *au sucre* ? » → sucre.
- *Règle SQLQ* `qst-0xx` : un mot de 4 lettres ou plus de la réponse attendue figure tel quel dans l'énoncé (hors mots outils et hors quiz de langue). Gravité `review`.

## 10. Forme et langue (🟡)

`agr-0xx` : « Que désigne « les X » » au pluriel ; « Que + voyelle » (Que inventent) ; vouvoiement isolé (« Donnez ») dans un quiz au tutoiement ; « fatigué / français » quand le profil est une fille (accord selon le genre du profil, déjà connu : `apiGenre`).

## 11. Phrases fabriquées par le moteur lui-même (🟡)

- *Exemples* : « Que désigne « les péripéties » ? » (accord au singulier) et « De quoi s'agit-il » avec une apostrophe droite. Ces deux phrases viennent du modèle de `faitsEnQuestions_` (lignes D), pas de l'IA : les corriger dans le quiz ne sert à rien, il faut corriger le modèle.
- *Correction du moteur* (petite, à valider) : « Que désignent » quand le terme commence par « les / des », et l'apostrophe typographique ’ dans les modèles.

---

## Proposition

1. **Tout de suite** (petite PR, à valider) : le contrôle de structure « dernière ligne coupée » et la ligne `FIN` dans les consignes (§1). C'est le seul défaut qui fabrique plusieurs questions fausses d'un coup.
2. **Lot SQLQ-014** (après le lot 013 en cours) : `cut-001`, `def-001`, `ans-001`, `ans-002`, `num-001`, `num-002`, `aud-001`, `clq-001`, `qst-0xx`, `agr-0xx` en observation, avec ces 49 cas comme corpus de non-régression.
3. **À trancher par Yan** : correction tolérante (articles, ponctuation, pluriel simple, §3) et comparaison entre quiz d'un même enfant (§8).
