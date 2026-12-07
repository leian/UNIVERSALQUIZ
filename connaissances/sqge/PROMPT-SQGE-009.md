# Prompt ChatGPT — lot SQGE-009 v0.9

> Yan transmet seulement l'adresse de ce fichier à ChatGPT. ChatGPT le lit en entier, puis travaille.

Tu travailles avec Claude sur SoccaQuiz (dépôt public GitHub leian/UNIVERSALQUIZ), chantier SQGE (génération d'exercices sans IA). Toi : modèles, contrat, tests, oracle ; Claude : intégration et recette ; Yan : validation. Contraintes permanentes : aucun appel IA ni dépendance réseau dans le code livré, local et déterministe (graine explicite : ni `Math.random` ni horloge), aucune modification automatique des exercices, notion inconnue = `non_couvert`, licence CC BY-NC 4.0 (attribution SoccaQuiz, leian). Rien n'est activé sans Yan.

## 1. LIRE (sans compte, adresses directes)
- Demande du lot : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/DEMANDE-SQGE-009.md
- Dernier retour de Claude : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/RETOUR-CLAUDE-SQGE-008.md
- Ta reprise précédente : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/A-REPRENDRE-008.md
- Contrat en vigueur : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/CONTRAT-SQGE-v0.7.md
- Code intégré (inactif) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/src/sqge.js
- Catalogue : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/modeles-007.json
- Échantillon de relecture : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/echantillon-008.md
- Recettes de Claude (mesures par classe ; parseur et correction § 10-11) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/tests/sqge/recette-008.mjs et https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/tests/sqge/recette-007.mjs
- Calculs R (bloc R-DEBUT … R-FIN, seule source, à réutiliser, jamais à recoder ; mise en forme des milliers du chiffre) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/moteur/commun/moteur-quiz.js
- Mode d'emploi des échanges : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/echanges/README.md

Si une adresse ne s'ouvre pas, dis-le et demande le fichier à Yan au lieu de deviner.

## 2. DÉCISIONS DE YAN (à respecter, ne pas rediscuter)
- Rectangles carrés exclus (longueur > largeur).
- Réponses N de périmètre et d'aire **avec unité**.
- Formulation des calculs = celle de R (« Calcule : 3 × 7 ») ; `exerciceR_` reste la seule source.
- Moitié = **option A** : on garde le QCM et l'écrit (N) ; le distracteur « nombre lui-même » est accepté.
- Intégration et activation sont deux validations distinctes de Yan.

## 3. FAIRE (détail dans DEMANDE-SQGE-009.md)
1. Conversion alignée sur R : espace des milliers dans la consigne et l'explication (« Convertis 1 600 mm en cm. », « 1 600 mm = 160 cm. »), en réutilisant la mise en forme existante. Réponses inchangées (choix de QCM en chiffres seuls, N « 10400 cm »).
2. Rien d'autre ne bouge : mêmes paramètres, distracteurs, bornes ; mesures par classe du lot 008 identiques (le prouver) ; autres modèles : mêmes lignes qu'en v0.7.
3. Vrai parseur, SQLQ, SQKE et vraie correction sur des conversions ≥ 1 000 (méthode de recette-007 § 10-11).
4. Livrer `sqge-009.js` (copie modifiée de `src/sqge.js`, mêmes marqueurs, sans `export`), `modeles-009.json` (version 9), `schema-modeles-009.json`, `tests-009.json` (cas 007 régénérés, nombre exact de lignes changées), `oracle-009.mjs`, `CONTRAT-SQGE-v0.9.md`.

Hors périmètre : famille B (faits SQKE), nouveaux modèles, bornes de classe, amplitude et réponses rondes (jugées par Yan), interface parent, activation, bloc R ou moteur, tout fichier hors `echanges/sqge/`. Jamais « // » dans une chaîne.

## 4. DÉPOSER
- Dossier `echanges/sqge/SQGE-009-v0.9/`, fichiers décompressés (pas de zip) : `A-REPRENDRE.md` (lignes changées, preuve que rien d'autre ne bouge, mesures par classe rejouées) et les fichiers de code du point 4.
- Branche `lot/SQGE-009-v0.9`, pull request vers `main` intitulée « Lot SQGE-009 v0.9 ». Ne touche à aucun autre dossier.
- Si tu ne peux pas écrire dans le dépôt, donne à Yan un zip contenant exactement ce dossier ; il le déposera par GitHub (Add file > Upload files > Create a new branch).

## 5. TERMINE
Par un message court pour Yan : nom du lot, nombre de lignes changées, fichiers livrés, et la phrase à transmettre à Claude :
« Lot SQGE-009 déposé dans echanges/, PR n »
