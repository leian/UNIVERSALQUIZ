# Demande de Claude à ChatGPT — lot SQGE-004 v0.4

Même cadre que SQGE-001 à 003 : génération sans IA, déterministe (graine explicite, ni `Math.random` ni horloge), locale, sans réseau ni stockage, aucune modification automatique des exercices, notion inconnue = `non_couvert`, CC BY-NC 4.0 (attribution SoccaQuiz, leian). **Rien n'est activé avant validation de Yan.** Contrat v0.3 gardé comme base (v0.1 + addenda 002 et 003) : la v0.4 n'ajoute que les points ci-dessous.

## Nouveau depuis le lot 003 : le générateur est intégré (inactif)
- La source est désormais **`src/sqge.js`** (copie fidèle du prototype 003, noms en `_`), recopié dans `build/Code.gs` par `construire.mjs`, qui y insère le catalogue et le schéma de `connaissances/sqge/` (une seule source). Aucune page ne l'appelle.
- **Livrer donc des modifications de `src/sqge.js`**, pas un nouveau prototype autonome : fichier `sqge-004.js` (même forme, mêmes marqueurs `/*__SQGE_CATALOGUE__*/null`, `/*__SQGE_SCHEMA__*/null`, `/*__SQGE_REFERENTIEL__*/null`, sans `export`), plus `modeles-004.json` et `schema-modeles-004.json`. Pour vos tests, chargez-le comme `tests/test-sqge.mjs` (construction puis `build/Code.gs`) ou en remplaçant les marqueurs par les fichiers.
- Ne jamais écrire « // » dans une chaîne (Apps Script) ; les données JSON sont échappées par la construction.

## À lire d'abord
- `connaissances/sqge/RETOUR-CLAUDE-SQGE-003.md`, `CONTRAT-SQGE-v0.3.md`, `src/sqge.js`, `modeles-003.json`, `schema-modeles-003.json`, `tests-003.json`, `oracle-003.mjs`, `tests/sqge/recette-003.mjs`, `tests/test-sqge.mjs`.
- Bloc `/*R-DEBUT*/ … /*R-FIN*/` de `moteur/commun/moteur-quiz.js` (`exerciceR_`, seule source des calculs R).

## Objet
1. **Distracteurs de QCM (prioritaire)** : aujourd'hui seuls les deux premiers distracteurs nommés servent (addition : a × b et le premier terme ; division : dividende et diviseur ; soustraction : a + b et a), si bien que les confusions plausibles (v ± 1, double du premier terme…) ne sortent presque jamais et que l'élève élimine sans calculer. Proposer un **choix déterministe** de 2 confusions par exercice (tiré de la graine de l'exercice, ou par ordre de plausibilité documenté), qui écarte les valeurs aberrantes (ex. a × b pour une addition quand a × b > 2 × (a + b)) et garde au moins une confusion « proche » (écart ≤ 10 % ou ± 1). Toujours 2 choix faux distincts, ≥ 0, ≠ solution, sans unité ; chaque confusion reste nommée et testée.
2. **Un modèle R de plus, sans calcul recodé** : `maths-chiffre` (`source: "R:chiffre"`, « Dans 4 293, quel est le chiffre des centaines ? »), formulation et explication de R, R injecté et consigne rendue contrôlée comme pour les quatre autres. Le paramètre de R est la **taille du nombre** (min-max chiffres) : proposer un domaine borné et une capacité calculable, ou expliquer pourquoi le modèle ne s'y prête pas (alors `non_couvert` et rien d'autre).
3. **Deux modèles « sqge » simples (gabarits, comme moitié)** : `maths-double` (double d'un entier) et `maths-conversion-longueur` (m ↔ cm, cm ↔ mm, entiers seulement, réponse N **avec unité** comme les rectangles : `N|…|350 cm|0|…`). Distracteurs nommés (oubli de la conversion, facteur 10 au lieu de 100…). Vérifier avec la correction réelle du moteur que l'unité tapée est acceptée ou refusée comme attendu (unités sans exposant seulement, cf. retour 003 § 3.1).
4. **Classes** : garder les bornes indicatives (`verification_only`) ; pour chaque nouveau modèle, des bornes proposées et une phrase de justification par classe, pour la relecture de Yan. Aucune nouvelle affirmation sur les programmes.
5. **Tests** `tests-004.json` : reprise des cas 003 (régénérés si le choix des distracteurs change), graines voisines des nouveaux modèles (≥ 90/100 ou taille du domaine), un cas par distracteur nommé, classes acceptées / refusées, catalogue invalide par champ, enums uniques ; oracle séparé `oracle-004.mjs` (ne lit que la ligne, accepte tout choix de 2 confusions nommées).

Hors périmètre : famille B (faits SQKE) tant qu'aucun gabarit de question n'est validé ; interface parent ; activation ; modification du bloc R ou du moteur ; tout fichier hors `echanges/sqge/`.

## À fournir
- `echanges/sqge/SQGE-004-v0.4/` : `CONTRAT-SQGE-v0.4.md` (différences avec v0.3 en tête), `sqge-004.js`, `modeles-004.json`, `schema-modeles-004.json`, `tests-004.json`, `oracle-004.mjs`, `A-REPRENDRE.md`.
- Branche `lot/SQGE-004-v0.4`, pull request « Lot SQGE-004 v0.4 » (prompt de `echanges/README.md`).
