# Prompt ChatGPT — lot SQLQ-015 v1.0

> Yan transmet seulement l'adresse de ce fichier à ChatGPT. ChatGPT le lit en entier, puis travaille.

Tu travailles avec Claude sur SoccaQuiz (dépôt public GitHub leian/UNIVERSALQUIZ), chantier SQLQ (qualité de la langue des questions). Toi : règles, tests, corpus, recettes ; Claude : intégration et recette ; Yan : validation. Contraintes permanentes : déterministe et local, aucun appel IA, aucune clé, aucune dépendance réseau, **observation seulement** (rien n'est refusé ni réécrit automatiquement), terme inconnu jamais jugé faux, SQKE et quiz historiques intacts, licence CC BY-NC 4.0 (attribution SoccaQuiz, leian). Rien n'est déployé sans Yan.

## 1. LIRE (sans compte, adresses directes)
- Demande du lot : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/DEMANDE-SQLQ-015.md
- Retour de Claude sur ton lot 014 (ajouts à reprendre, mesure du bruit) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/RETOUR-CLAUDE-SQLQ-014.md
- Ton lot 014 tel qu'intégré (couverture des 49 cas, bloc) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/A-REPRENDRE-014.md
- Les 49 défauts relevés dans des quiz réels : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/CAS-RELECTURE-014.md
- Contrat en vigueur : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/CONTRAT-SQLQ-v1.md
- Code intégré du moteur (règles en service, ajouts de Claude au lot 014, mots outils) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/src/sqlq.js
- Règles existantes à ne pas dupliquer : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/regles-014.json, https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/regles-008.json (var/num), https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/regles-007.json (exp), https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/regles-004.json (neg/amb/agr), https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/regles-002.json (nat/qst), https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/regles-001.json (typ/coh/lang)
- Tests de Claude : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/tests/test-sqlq.mjs
- Quiz réels pour mesurer le bruit : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/docs/bibliotheque/index.json (fichiers `<id>.txt` dans le même dossier)
- Format des lignes du parseur (avec la ligne FIN) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/src/consignes.txt
- Mode d'emploi des échanges : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/echanges/README.md

Si une adresse ne s'ouvre pas, dis-le et demande le fichier à Yan au lieu de deviner.

## 2. DÉCISIONS DE YAN (à respecter, ne pas rediscuter)
- Contrat v1 validé ; SQLQ reste en **observation**. Depuis le 13 déc. 2026, les constats `review`/`block` sont **montrés à toutes les familles** (encadré replié « conseils de relecture ») : une règle imprécise va en `info` (comptée, non affichée).
- Abstention sur les accords dans tout V/F de français (faute volontaire possible).
- Formats L et K hors périmètre définitif.
- Toute extension d'adaptateur (genre du profil, autres quiz de l'enfant) est validée par Yan avant d'être codée : n'en propose une qu'en étude.
- Règles `sqk-*` (référentiel SQKE) : ne pas y toucher.

## 3. FAIRE (détail dans DEMANDE-SQLQ-015.md)
1. **`qst-008` v2** : intègre dans la règle les quatre abstentions ajoutées par Claude au lot 014 (citations, alternatives « A ou B », nom après « quel », réponse oui/non/si) et traite l'écho « Quel est le X ? → Le X … ». Version 2, même id.
2. **Nouvelles règles** du tableau de la demande (`sty-001` puis les prochains ids libres de `var-`, `exp-`, `lang-` ou `qst-`, `amb-`, `nom-` : vérifie-les dans `src/sqlq.js`). Patrons fermés, abstentions documentées, gravités de la demande.
3. **Mesure du bruit** sur les 16 quiz de la bibliothèque : constats `review`/`block` par règle (cible : au plus 1 pour 50 questions ; sinon `info`).
4. **Recouvrements** avec les règles existantes : signalés, jamais de retrait d'une ancienne règle.
5. **Corpus de non-régression** : ligne fautive (constat attendu) + ligne corrigée (aucun constat), tirées de `CAS-RELECTURE-014.md`.

Hors périmètre : genre du profil, comparaison entre quiz, erreurs de faits, correction tolérante, parseur, adaptateur, `page-ajouter.html`, tout fichier hors `echanges/sqlq/`. Jamais « // » dans une chaîne de code.

## 4. DÉPOSER
- Dossier `echanges/sqlq/SQLQ-015-v1.0/`, fichiers décompressés (pas de zip) :
  - `A-REPRENDRE.md` : patrons, abstentions, recouvrements, mesure du bruit, bloc à intégrer dans `src/sqlq.js` (après le bloc du lot 014), recette reproductible ;
  - `regles-015.json` ;
  - `tests-structures-015.json` (au moins 6 cas par règle, positifs et pièges) ;
  - `corpus-015.json`, lignes au format exact du parseur (explications de bourrage : `x`).
- Branche `lot/SQLQ-015-v1.0`, pull request vers `main` intitulée « Lot SQLQ-015 v1.0 ». Ne touche à aucun autre dossier.
- Si tu ne peux pas écrire dans le dépôt, donne à Yan un zip contenant exactement ce dossier ; il le déposera par GitHub (Add file > Upload files > Create a new branch).

## 5. TERMINE
Par un message court pour Yan : nom du lot, nombre de règles, de tests et de cas de corpus, bruit mesuré sur la bibliothèque, défauts couverts, et la phrase à transmettre à Claude :
« Lot SQLQ-015 déposé dans echanges/, PR n »
