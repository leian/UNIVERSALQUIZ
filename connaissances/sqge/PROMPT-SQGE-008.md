# Prompt ChatGPT — lot SQGE-008 v0.8

> Yan transmet seulement l'adresse de ce fichier à ChatGPT. ChatGPT le lit en entier, puis travaille.

Tu travailles avec Claude sur SoccaQuiz (dépôt public GitHub leian/UNIVERSALQUIZ), chantier SQGE (génération d'exercices sans IA). Toi : modèles, contrat, tests, oracle ; Claude : intégration et recette ; Yan : validation. Contraintes permanentes : aucun appel IA ni dépendance réseau dans le code livré, local et déterministe (graine explicite : ni `Math.random` ni horloge), aucune modification automatique des exercices, notion inconnue = `non_couvert`, licence CC BY-NC 4.0 (attribution SoccaQuiz, leian). Rien n'est activé sans Yan.

## 1. LIRE (sans compte, adresses directes)
- Demande du lot : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/DEMANDE-SQGE-008.md
- Dernier retour de Claude : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/RETOUR-CLAUDE-SQGE-007.md
- Ta reprise précédente : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/A-REPRENDRE-007.md
- Contrat en vigueur : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/CONTRAT-SQGE-v0.7.md
- Code intégré (inactif) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/src/sqge.js
- Catalogue : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/modeles-007.json
- Recette de Claude (section 9) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/tests/sqge/recette-007.mjs
- Calculs R (bloc R-DEBUT … R-FIN, seule source, à réutiliser, jamais à recoder) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/moteur/commun/moteur-quiz.js
- Mode d'emploi des échanges : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/echanges/README.md

Si une adresse ne s'ouvre pas, dis-le et demande le fichier à Yan au lieu de deviner.

## 2. DÉCISIONS DE YAN (à respecter, ne pas rediscuter)
- Rectangles carrés exclus (longueur > largeur).
- Réponses N de périmètre et d'aire **avec unité**.
- Formulation des calculs = celle de R (« Calcule : 3 × 7 ») ; `exerciceR_` reste la seule source.
- Moitié = **option A** : on garde le QCM et l'écrit (N) ; le distracteur « nombre lui-même » est accepté.
- Intégration et activation sont deux validations distinctes de Yan.

## 3. FAIRE (détail dans DEMANDE-SQGE-008.md)
1. Mesures par classe : pour chaque modèle et chaque classe (300 graines × 5 QCM), part de chaque confusion nommée, variété, conversions par sens (facteur parmi les cas entiers, oubli), amplitude des nombres imprimés. Signaler toute classe hors objectifs 007 (oubli mm → cm > 70 %, facteur < 40 %, une confusion > 70 % hors moitié) ; proposer au besoin un ajustement des **bornes de classe seulement**, justifié.
2. Moitié : appliquer l'option A (rien à changer).
3. `echantillon-008.md` : par modèle et par classe, 3 QCM et 2 N générés par graines fixes (graines listées), lignes telles quelles, aucun texte inventé.
4. Code : si rien ne change de comportement, ne livrer ni `sqge-008.js` ni `tests-008.json` (version 7 conservée) ; sinon `sqge-008.js` (copie modifiée de `src/sqge.js`, mêmes marqueurs, sans `export`), modèles version 8, `schema-modeles-008.json`, `tests-008.json`, `oracle-008.mjs`, `CONTRAT-SQGE-v0.8.md`.

Hors périmètre : famille B (faits SQKE), nouveaux modèles, interface parent, activation, bloc R ou moteur, tout fichier hors `echanges/sqge/`. Jamais « // » dans une chaîne.

## 4. DÉPOSER
- Dossier `echanges/sqge/SQGE-008-v0.8/`, fichiers décompressés (pas de zip) : `A-REPRENDRE.md` (tableaux par classe, décisions proposées), `echantillon-008.md` et, selon le point 4, les fichiers de code.
- Branche `lot/SQGE-008-v0.8`, pull request vers `main` intitulée « Lot SQGE-008 v0.8 ». Ne touche à aucun autre dossier.
- Si tu ne peux pas écrire dans le dépôt, donne à Yan un zip contenant exactement ce dossier ; il le déposera par GitHub (Add file > Upload files > Create a new branch).

## 5. TERMINE
Par un message court pour Yan : nom du lot, classes signalées, nombre de lignes de l'échantillon, fichiers livrés, et la phrase à transmettre à Claude :
« Lot SQGE-008 déposé dans echanges/, PR n »
