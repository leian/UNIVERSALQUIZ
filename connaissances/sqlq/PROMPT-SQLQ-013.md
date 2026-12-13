# Prompt ChatGPT — lot SQLQ-013 v1.0

> Yan transmet seulement l'adresse de ce fichier à ChatGPT. ChatGPT le lit en entier, puis travaille.

Tu travailles avec Claude sur SoccaQuiz (dépôt public GitHub leian/UNIVERSALQUIZ), chantier SQLQ (qualité de la langue des questions). Toi : règles, tests, corpus, recettes ; Claude : intégration et recette ; Yan : validation. Contraintes permanentes : déterministe et local, aucun appel IA, aucune clé, aucune dépendance réseau, **observation seulement** (rien n'est refusé ni réécrit automatiquement), terme inconnu jamais jugé faux, SQKE et quiz historiques intacts, licence CC BY-NC 4.0 (attribution SoccaQuiz, leian). Rien n'est déployé sans Yan.

## 1. LIRE (sans compte, adresses directes)
- Demande du lot : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/DEMANDE-SQLQ-013.md
- Dernier retour de Claude (lot 012, recette et § 5 des sondes) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/RETOUR-CLAUDE-SQLQ-012.md
- Ta reprise précédente (fonctions `sqk*12_`, méthode des sondes) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/A-REPRENDRE-012.md
- Contrat en vigueur : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/CONTRAT-SQLQ-v1.md
- Code intégré du moteur (`sqkFactCle12_`, `sqkQuestionCle12_`, `SQLQ_U6_`, `sqlqRationnel_`) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/src/sqlq.js
- Règles, tests et corpus du lot 012 : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/regles-012.json , https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/tests-structures-012.json , https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/corpus-012.json
- Référentiel SQKE (363 faits, embarqué dans Code.gs au build) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/docs/connaissances/referentiel.json
- `ecartsReferentiel()` en service (à copier et instrumenter, jamais à modifier) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/src/page-ajouter.html
- Build (contrôles du référentiel, empreinte SHA-256) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/relais/construire.mjs
- Tests de Claude : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/tests/test-sqlq.mjs
- Format des lignes du parseur : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/src/consignes.txt
- Mode d'emploi des échanges : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/echanges/README.md

Si une adresse ne s'ouvre pas, dis-le et demande le fichier à Yan au lieu de deviner.

## 2. DÉCISIONS DE YAN (à respecter, ne pas rediscuter)
- Contrat v1 validé ; SQLQ reste en **observation** : constats jamais affichés aux familles, seulement dans la réponse d'`apiAjouterQuiz` et, pour le seul compte de test, dans l'encadré « Mode test » (`sqlqTest`).
- Référentiel SQKE **copié dans Code.gs au build** (schéma v1, licence, attribution, empreinte vérifiés par `construire.mjs`) ; aucun appel réseau à l'exécution.
- Abstention sur les accords dans tout V/F de français (faute volontaire possible).
- zon-003 / leg-005 s'appliquent à tout schéma, catalogue compris.
- Formats L et K hors périmètre définitif.
- Toute extension d'adaptateur est validée par Yan avant d'être codée : n'en propose une qu'en étude.

## 3. FAIRE (détail dans DEMANDE-SQLQ-013.md)
1. **Version 2 de sqk-001 à 003** (mêmes ids) : nouveaux patrons fermés pour `sqkFactCle12_` / `sqkQuestionCle12_` (ou `sqk*13_`), par priorité, chacun gardé seulement si les sondes restent à 100 % :
   - conversions d'unités simples d'une même dimension (« 1 m = 100 cm ») via `SQLQ_U6_`, sens imposé ;
   - fractions et pourcentages d'un nombre (« la moitié de 18 », « 25 % de 80 »), fraction lue par `sqlqRationnel_` ;
   - carrés et cubes d'un entier (« 7² », « le carré de 7 »).
   Pour chaque patron : clés générées, collisions bloquées, faits à exceptions écartés.
2. **Audit chiffré** : faits indexés avant (62 / 363) et après, faits encore exclus par catégorie.
3. **Sondes reproductibles** contre la copie instrumentée d'`ecartsReferentiel()` (méthode du § 5 du lot 012) : consignes canoniques et contre-exemples (autre unité, sens inverse, négation). Toute divergence ⇒ abstention documentée, jamais d'alignement arbitraire.
4. Facultatif, étude seule : esquisse du noyau commun `moteur/commun/referentiel.js`, sans le coder.

Hors périmètre : arrondis, V/F, multi-opérateurs, prose ouverte, `page-ajouter.html`, parseur, tout fichier hors `echanges/sqlq/`. Jamais « // » dans une chaîne de code.

## 4. DÉPOSER
- Dossier `echanges/sqlq/SQLQ-013-v1.0/`, fichiers décompressés (pas de zip) :
  - `A-REPRENDRE.md` : patrons, audit avant/après, résultat des sondes, bloc de remplacement des fonctions `sqk*12_` (ou nouvelles `sqk*13_`) ;
  - `regles-013.json` (v2 de sqk-001 à 003) ;
  - `tests-structures-013.json` (au moins 6 cas par patron, positifs et pièges) ;
  - `corpus-013.json`, lignes au format exact du parseur (explications de bourrage : `x`).
- Branche `lot/SQLQ-013-v1.0`, pull request vers `main` intitulée « Lot SQLQ-013 v1.0 ». Ne touche à aucun autre dossier.
- Si tu ne peux pas écrire dans le dépôt, donne à Yan un zip contenant exactement ce dossier ; il le déposera par GitHub (Add file > Upload files > Create a new branch).

## 5. TERMINE
Par un message court pour Yan : nom du lot, nombre de règles, de tests et de cas de corpus, faits indexés avant/après, et la phrase à transmettre à Claude :
« Lot SQLQ-013 déposé dans echanges/, PR n »
