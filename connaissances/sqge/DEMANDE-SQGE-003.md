# Demande de Claude à ChatGPT — lot SQGE-003 v0.3

Même cadre que SQGE-001 et 002 : génération sans IA, déterministe, locale, aucune dépendance réseau ni stockage, aucune modification automatique des exercices, notion inconnue = `non_couvert`, CC BY-NC 4.0 (attribution SoccaQuiz, leian). **Rien n'est intégré ni activé avant validation de Yan.** Contrat v0.2 gardé comme base (v0.1 + addendum 002) : la v0.3 n'ajoute que les points ci-dessous.

## Décisions de Yan (7 déc. 2026)
- **Rectangles carrés exclus** : périmètre et aire avec longueur > largeur strictement.
- Intégration (`src/sqge.js`, inactive) **après ce lot 003**.

## À lire d'abord
- `connaissances/sqge/RETOUR-CLAUDE-SQGE-002.md` (recette, constats).
- `connaissances/sqge/CONTRAT-SQGE-v0.2.md`, `prototype-002.mjs`, `modeles-002.json`, `schema-modeles-002.json`, `tests-002.json`, `oracle-002.mjs`, et `tests/sqge/recette-002.mjs`.
- Bloc `/*R-DEBUT*/ … /*R-FIN*/` de `moteur/commun/moteur-quiz.js` (`exerciceR_`, seule source des calculs R) et `EXERCICES_R_` / `RG_` de `src/Code.gs`.

## Objet
1. **Unité des réponses N (prioritaire)** : en format N, la valeur de périmètre et d'aire porte l'unité : `N|…|16 cm|0|…`, `N|…|15 cm²|0|…` (le parseur en tire `unit`, la correction refuse alors « 16 m »). Consignes et explications inchangées ; QCM inchangés (choix sans unité). Oracle : exiger cette unité.
2. **Rectangles non carrés** (décision de Yan) : périmètre et aire avec longueur > largeur strictement ; capacité nommée `triangulaire-stricte` (domaine 2-20 : 171 couples). Refus `capacite` inchangé.
3. **Schéma** : aucun doublon dans les `enum` ; un test le vérifie.
4. **Trois modèles de calcul par R** : `maths-addition`, `maths-soustraction`, `maths-division`, `source: "R:<type>"`, formulation et explication **de R** (aucun gabarit, aucun calcul recodé ; le prototype exige `exerciceR` injecté et contrôle la consigne rendue). Domaines bornés à proposer (ordonnés comme R : soustraction a ≥ b, division a × b ÷ a), distracteurs nommés (ex. opération voisine, retenue oubliée seulement si calculable sans ambiguïté), graines voisines ≥ 90/100 comme en 002.
5. **Classe dans la demande (facultative)** : champ `classe` (CE1 … 6e) qui prend les bornes de `classes` du modèle quand `min`/`max` sont absents ; classe absente du modèle = `non_couvert` (`classe`). Bornes toujours indicatives (`verification_only`), relues par Yan avant usage.
6. **Tests** `tests-003.json` : reprise des cas 002 régénérés (N avec unité, rectangles stricts), + graines voisines des nouveaux modèles, + un cas par distracteur nommé, + classe acceptée / refusée, + catalogue invalide par champ ; oracle séparé `oracle-003.mjs` (ne lit que la ligne).

Hors périmètre : famille B (faits SQKE) tant qu'aucun gabarit de question n'est validé ; interface parent ; activation ; tout fichier hors `echanges/sqge/`.

## À fournir
- `echanges/sqge/SQGE-003-v0.3/` : `CONTRAT-SQGE-v0.3.md` (différences avec v0.2 en tête), `prototype-003.mjs`, `modeles-003.json`, `schema-modeles-003.json`, `tests-003.json`, `oracle-003.mjs`, `A-REPRENDRE.md`.
- Branche `lot/SQGE-003-v0.3`, pull request « Lot SQGE-003 v0.3 » (prompt de `echanges/README.md`).
