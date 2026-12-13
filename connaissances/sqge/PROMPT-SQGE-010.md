# Prompt ChatGPT — lot SQGE-010 v1.0

> Yan transmet seulement l'adresse de ce fichier à ChatGPT. ChatGPT le lit en entier, puis travaille.

Tu travailles avec Claude sur SoccaQuiz (dépôt public GitHub leian/UNIVERSALQUIZ), chantier SQGE (génération d'exercices sans IA). Ton rôle : modèles, contrat, tests et oracle. Claude intègre et fait la recette ; Yan valide. Contraintes permanentes : aucun appel à une IA ni dépendance au réseau dans le code livré ; local et déterministe (graine explicite, ni `Math.random` ni horloge) ; aucune modification automatique des exercices ; notion inconnue = `non_couvert` ; licence CC BY-NC 4.0 (attribution SoccaQuiz, leian). **SQGE est en service pour les familles** : rien n'est fusionné sans Yan.

## 1. LIRE (sans compte, adresses directes)
- Demande du lot : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/DEMANDE-SQGE-010.md
- Dernier retour de Claude : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/RETOUR-CLAUDE-SQGE-009.md
- Ta reprise précédente : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/A-REPRENDRE-009.md
- Contrat en vigueur : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/CONTRAT-SQGE-v0.9.md (base : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/CONTRAT-SQGE-v0.7.md)
- Code intégré (en service) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/src/sqge.js
- Catalogue : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/modeles-009.json
- Recettes de Claude (rejeu, oracle, parseur, SQLQ, correction ; mesures par classe) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/tests/sqge/recette-009.mjs et https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/tests/sqge/recette-009-mesures.mjs
- Tests de l'intégration (page Ajouter, entraînement facultatif, séries « 7 ») : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/tests/test-sqge.mjs
- Calculs R (bloc R-DEBUT … R-FIN, cas `heure` : seule source, à réutiliser, jamais à recoder) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/moteur/commun/moteur-quiz.js
- Dessin de l'horloge : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/moteur/commun/dessins.js ; serveur (`DESSIN_`, `preparerEntrainement_`) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/src/Code.gs
- Mode d'emploi des échanges : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/echanges/README.md

Si une adresse ne s'ouvre pas, dis-le et demande le fichier à Yan au lieu de deviner.

## 2. DÉCISIONS DE YAN (à respecter, ne pas rediscuter)
- Rectangles carrés exclus (longueur > largeur).
- Réponses N de périmètre et d'aire **avec unité**.
- Formulation des calculs = celle de R (« Calcule : 3 × 7 ») ; `exerciceR_` reste la seule source.
- Moitié = **option A** : on garde le QCM et l'écrit (N) ; le distracteur « nombre lui-même » est accepté.
- Conversions : espace des milliers dans la consigne et l'explication, jamais dans la réponse (v0.9).
- Rien n'entre dans `main` sans la validation de Yan (SQGE est déjà en service).

## 3. FAIRE (détail dans DEMANDE-SQGE-010.md)
1. Nouveau modèle `maths-heure` (version 10), en QCM seulement. Consigne, horloge `img=heure:…`, bonne réponse et explication viennent de `exerciceR_('heure', …)` avec un hasard à graine. Pas des minutes selon la classe : du CE1 au CM1, avec des bornes justifiées.
2. Distracteurs nommés : aiguilles inversées, heure ± 1, minutes lues comme des heures, demi-heure confondue. Mesures par classe avec la méthode 008 (300 graines × 5 QCM), aucune confusion au-dessus de 70 %.
3. Vrai parseur (après `ligneMaths`), `DESSIN_`, SQLQ, SQKE et vraie correction : 10 questions jouables par série, sans avertissement.
4. Rien d'autre ne bouge : les dix modèles existants produisent les mêmes lignes qu'en version 9 (le prouver). Les séries enregistrées avec le marqueur `# Entrainement … 9 …` restent reconnues : propose et prouve la règle. `maths-heure` reste hors entraînement.
5. Livre `sqge-010.js` (copie modifiée de `src/sqge.js`, mêmes marqueurs, sans `export`), `modeles-010.json` (catalogue 1.0, version 10), `schema-modeles-010.json`, `tests-010.json`, `oracle-010.mjs` et `CONTRAT-SQGE-v1.0.md`.

Hors périmètre : famille B (faits SQKE), autres nouveaux modèles, format N ou S pour l'heure, bornes des modèles existants, amplitude et réponses rondes des conversions, interface parent, bloc R, moteur ou dessin, et tout fichier hors de `echanges/sqge/`. Jamais « // » dans une chaîne.

## 4. DÉPOSER
- Dossier `echanges/sqge/SQGE-010-v1.0/`, fichiers décompressés (pas de zip) : `A-REPRENDRE.md` (mesures par classe, preuve que rien d'autre ne bouge, règle des séries enregistrées) et les fichiers du point 5.
- Branche `lot/SQGE-010-v1.0`, pull request vers `main` intitulée « Lot SQGE-010 v1.0 ». Ne touche à aucun autre dossier.
- Si tu ne peux pas écrire dans le dépôt, donne à Yan un zip contenant exactement ce dossier ; il le déposera par GitHub (Add file > Upload files > Create a new branch).

## 5. TERMINE
Par un message court pour Yan : nom du lot, modèle ajouté, lignes changées dans les modèles existants (0 attendu), fichiers livrés, et la phrase à transmettre à Claude :
« Lot SQGE-010 déposé dans echanges/, PR n »
