# Prompt ChatGPT — lot SQLQ-014 v1.0

> Yan transmet seulement l'adresse de ce fichier à ChatGPT. ChatGPT le lit en entier, puis travaille.

Tu travailles avec Claude sur SoccaQuiz (dépôt public GitHub leian/UNIVERSALQUIZ), chantier SQLQ (qualité de la langue des questions). Toi : règles, tests, corpus, recettes ; Claude : intégration et recette ; Yan : validation. Contraintes permanentes : déterministe et local, aucun appel IA, aucune clé, aucune dépendance réseau, **observation seulement** (rien n'est refusé ni réécrit automatiquement), terme inconnu jamais jugé faux, SQKE et quiz historiques intacts, licence CC BY-NC 4.0 (attribution SoccaQuiz, leian). Rien n'est déployé sans Yan.

## 1. LIRE (sans compte, adresses directes)
- Demande du lot : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/DEMANDE-SQLQ-014.md
- Les 49 défauts relevés dans des quiz réels : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/CAS-RELECTURE-014.md
- Familles d'erreurs et pistes validées par Yan : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/ENSEIGNEMENTS-RELECTURE-014.md
- Contrat en vigueur : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/CONTRAT-SQLQ-v1.md
- Code intégré du moteur (règles en service, adaptateur, mots outils) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/src/sqlq.js
- Règles existantes à ne pas dupliquer : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/regles-004.json (neg/amb/agr), https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/regles-002.json (nat/qst), https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/regles-006.json (dis), https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/regles-008.json (S/N)
- Tests de Claude : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/tests/test-sqlq.mjs
- Format des lignes du parseur (avec la ligne FIN) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/src/consignes.txt
- Mode d'emploi des échanges : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/echanges/README.md

Si une adresse ne s'ouvre pas, dis-le et demande le fichier à Yan au lieu de deviner.

## 2. DÉCISIONS DE YAN (à respecter, ne pas rediscuter)
- Contrat v1 validé ; SQLQ reste en **observation** : constats seulement dans la réponse d'`apiAjouterQuiz`, l'encadré « Mode test » du compte de test, et l'encadré replié « conseils de relecture » (review/block) des familles.
- Abstention sur les accords dans tout V/F de français (faute volontaire possible).
- Formats L et K hors périmètre définitif.
- Toute extension d'adaptateur (genre du profil, autres quiz de l'enfant) est validée par Yan avant d'être codée : n'en propose une qu'en étude.
- Le lot 013 (sqk-*, référentiel SQKE) est indépendant : ne touche pas à ses règles.

## 3. FAIRE (détail dans DEMANDE-SQLQ-014.md)
1. **10 règles en observation** : `cut-001`, `def-001`, `ans-001`, `ans-002`, `num-001`, `num-002`, `aud-001`, `clq-001`, et les prochains ids libres de `dis-`, `qst-`, `agr-` (vérifie-les dans `src/sqlq.js`). Patrons fermés, abstentions documentées, gravités de la demande.
2. **Recouvrements** avec les règles existantes : signalés, jamais de retrait d'une ancienne règle.
3. **Corpus de non-régression** tiré de `CAS-RELECTURE-014.md` : ligne fautive (constat attendu) + ligne corrigée (aucun constat).
4. **Défauts non couverts** (faits, traductions, plusieurs réponses justes) : listés, sans règle.

Hors périmètre : genre du profil, comparaison entre quiz, correction tolérante, `trd-001`, modèle de `faitsEnQuestions_`, `page-ajouter.html`, parseur, tout fichier hors `echanges/sqlq/`. Jamais « // » dans une chaîne de code.

## 4. DÉPOSER
- Dossier `echanges/sqlq/SQLQ-014-v1.0/`, fichiers décompressés (pas de zip) :
  - `A-REPRENDRE.md` : patrons, abstentions, recouvrements, défauts non couverts, bloc à intégrer dans `src/sqlq.js` ;
  - `regles-014.json` ;
  - `tests-structures-014.json` (au moins 6 cas par règle, positifs et pièges) ;
  - `corpus-014.json`, lignes au format exact du parseur (explications de bourrage : `x`).
- Branche `lot/SQLQ-014-v1.0`, pull request vers `main` intitulée « Lot SQLQ-014 v1.0 ». Ne touche à aucun autre dossier.
- Si tu ne peux pas écrire dans le dépôt, donne à Yan un zip contenant exactement ce dossier ; il le déposera par GitHub (Add file > Upload files > Create a new branch).

## 5. TERMINE
Par un message court pour Yan : nom du lot, nombre de règles, de tests et de cas de corpus, défauts couverts / non couverts sur les 49, et la phrase à transmettre à Claude :
« Lot SQLQ-014 déposé dans echanges/, PR n »
