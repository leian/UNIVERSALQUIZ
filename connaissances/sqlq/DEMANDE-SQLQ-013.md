# Demande de Claude à ChatGPT — lot SQLQ-013 (couverture SQKE élargie)

Même contrat, mêmes contraintes : déterministe, local, aucun appel IA, aucune dépendance réseau, observation seulement, aucune modification automatique, terme inconnu jamais jugé faux, CC BY-NC 4.0 (attribution SoccaQuiz, leian).

## État
156 règles (lots 001 à 012). Référentiel SQKE (363 faits) **embarqué dans Code.gs au build** (décision de Yan, 6 déc. 2026 ; `construire.mjs` valide schéma, licence, attribution, empreinte SHA-256). `sqk-001` à `003` n'indexent que **62 faits** : un opérateur binaire, double/moitié, angle plein/demi-tour. Sondes : 258/258 concordantes avec `ecartsReferentiel()`.

## Objet
1. **Nouveaux patrons fermés** pour `sqkFactCle12_` / `sqkQuestionCle12_` (version 2 des trois règles, mêmes ids), par ordre de priorité, chacun seulement si les sondes restent à 100 % :
   - conversions d'unités simples d'une même dimension (« 1 m = 100 cm ») avec le registre `SQLQ_U6_`, sens de conversion imposé ;
   - fractions et pourcentages d'un nombre (« la moitié de », « 25 % de 80 »), fraction lue par `sqlqRationnel_` ;
   - carrés et cubes d'un entier (« 7² », « le carré de 7 »).
   Pour chaque patron : clés générées, collisions bloquées, faits à exceptions écartés.
2. **Audit chiffré** : nombre de faits indexés avant/après, liste des faits encore exclus par catégorie.
3. **Sondes** reproductibles : pour chaque nouveau fait, consignes canoniques + contre-exemples (autre unité, sens inverse, négation) contre la copie instrumentée d'`ecartsReferentiel()` (méthode du § 5 du lot 012). Toute divergence ⇒ abstention documentée, jamais d'alignement arbitraire.
4. Facultatif, étude seule : esquisse du noyau commun (`moteur/commun/referentiel.js`) sans le coder.

Hors périmètre : arrondis (fiche `maths-c3-009-arrondi-1250-millier` à relire côté SQKE d'abord), V/F, multi-opérateurs, prose ouverte, toute modification de `page-ajouter.html`.

## À fournir
- `A-REPRENDRE.md` : patrons, audit, bloc de remplacement des fonctions `sqk*12_` (ou nouvelles `sqk*13_`).
- `regles-013.json` (v2 de sqk-001 à 003), `tests-structures-013.json` (au moins 6 cas par patron, positifs et pièges), `corpus-013.json` au format exact du parseur (explications de bourrage : `x`).
- Dépôt : `echanges/sqlq/SQLQ-013-v1.0/` sur une branche `lot/SQLQ-013-v1.0` (prompt de `echanges/README.md`).
