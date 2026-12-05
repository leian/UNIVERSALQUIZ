# Réserves et recette — maths-c3-006 v1.0

## Périmètre et décisions

- 24 faits candidats, 6 par notion, 48 confusions, 96 tests de réponse. Formulations originales destinées à CC BY-NC 4.0, attribution SoccaQuiz (leian), après validation du propriétaire. Deux programmes officiels consultés uniquement pour vérification, aucune reproduction de texte ni image ; licence documentaire non attribuée (`non-applicable`, conformément au contrat).
- Le 5 décembre 2026, `docs/connaissances/referentiel.json` de `main` contient 123 faits. Deux entrées imposées dans la demande sont déjà publiées : `maths-c3-demi-fraction` (0,5 = 1/2) et `maths-c3-t-kg` (1 t = 1000 kg). Pour conserver 24 faits nouveaux sans doublon, elles sont remplacées respectivement par 1/5 = 0,2 et 2 t = 2000 kg. Cette seconde entrée est une application de la conversion déjà connue, pas une nouvelle règle générale. Les trois autres conversions choisies sont 50 centimes en euros, 1 g en mg et 500 g en kg.
- Les six produits choisis (3×3, 3×4, 3×5, 3×6, 4×4, 5×8) sont absents des 18 produits antérieurs, dans les deux sens. Aucun identifiant ni fait textuellement identique aux archives 001–005. Le lien 1/10 = 0,1 combine deux faits antérieurs sur le dixième, mais vise explicitement le passage d'une fraction à une écriture décimale.
- Les quatre équivalences fraction/décimal demandent uniquement l'écriture décimale pour respecter `correction: numerique`. Une fraction mathématiquement équivalente n'est jamais un distracteur ; ne pas utiliser ces faits en saisie libre sans préciser la forme de réponse. Les deux fractions d'une quantité sont distinctes des simples équivalences.

## Niveaux scolaires

Sources : BO 31 octobre 2024 (cycle 2, applicable depuis 2025) et BO 17 avril 2025 (cycle 3, intégralement applicable en 2026–2027). Annexes consultées : cycle 2, calcul mental CE1, numération CE1/CE2, monnaie CE1 ; cycle 3, nombres décimaux CM1/CM2, fractions CM2, masses CM1.

| Groupe | Affectation | Réserve |
|---|---|---|
| Tables | CE1–6e | Acquisition au CE1, consolidation ensuite ; pas une prescription de ces six produits isolés. |
| Fractions vers décimaux | CM1–6e | Les dixièmes et centièmes sont explicites au CM1 ; le passage de fractions non décimales (1/5, 1/4, 3/4) vers la virgule est une application proposée, à confirmer au CM1. |
| Moitié de 10 | CE1–6e | Le double/moitié et les fractions simples sont abordés au CE1 ; vérifier la notation fractionnaire dans ce contexte. |
| Quart de 100 | CM2–6e | Fraction d'une quantité explicitement travaillée au CM2 ; une introduction concrète plus tôt est possible mais non retenue. |
| Dizaines, centaines, millier | CE1–6e | Le champ numérique va jusqu'à 1000 au CE1 ; les regroupements exacts proposés sont des applications. |
| Valeur du chiffre des centaines dans 3742 | CE2–6e | Champ numérique jusqu'à 10000 au CE2. |
| Centièmes / millièmes | CM1–6e / CM2–6e | Progression explicite du programme. |
| Monnaie | CE1–6e | Centimes et écriture à virgule dès CE1 ; les niveaux supérieurs sont des révisions. |
| Masses | CM1–6e | Unités de mg à kg et tonne au CM1 ; conversions proposées, maintien en révision. |

## Vérification technique

- Contrat v1.0 lu sur main. Contrôle de la structure, des identifiants, des sources, de la couverture des tests et des réponses ; 96/96 cas réussis sous Node avec les fonctions numériques `nombreStrict_` et `corriger` recopiées du code GitHub consulté (pas l'importateur complet). Le clonage/téléchargement direct depuis le conteneur échoue par résolution DNS ; `node outils/sqke.mjs verifier` reste à exécuter par Claude. SHA non figé, `reference_sha: null`.
- La grammaire accepte `centimes`, `€`, `kg`, `mg` ; elle ne garantit pas l'équivalence de toutes les graphies monétaires (par exemple euro/€ ou centime/centimes). Les variantes non prises en charge ne sont pas déclarées fausses sur le fond. Une réponse sans unité reste acceptée quand l'unité est imposée dans l'énoncé.
- Recette demandée : fonction `ecartsReferentiel()` récupérée de `main` et exécutée directement avec le référentiel GitHub de 123 faits, hors interface. Résultat 4/4 conforme : double de 25 → 75 signalé avec le bon fait ; 100 ÷ 10 → 1 signalé avec le bon fait ; 100 ÷ 4 → 25 et quart de tour → 90° non signalés. Aucun faux signal dans ces quatre cas ; ne pas extrapoler à tout le moteur.
- Nouveau lot non intégré au référentiel de production. Rapprochements à tester avant publication : `1/4` vs `1/4 de 100` et `1/2 h` ; `1/10` vs dixième ; centaine/dizaines et millier/dizaines ; valeur du chiffre vs chiffre seul ; `1 €` vs `1,50 €` vs `1 € 50` ; centimes vers euros et sens inverse ; `1 g` vers mg vs kg. Les symboles € et les fractions isolées peuvent être mal conservés lors de la tokenisation : hypothèse à vérifier, pas anomalie confirmée. Ne jamais confondre 50 centimes et 50 euros sous prétexte que les nombres sont identiques.
- Les confusions sont des erreurs plausibles, pas des statistiques observées chez les élèves. Aucune recette Playwright ni publication effectuée. Revue humaine pédagogique et arbitrage des substitutions nécessaires.
