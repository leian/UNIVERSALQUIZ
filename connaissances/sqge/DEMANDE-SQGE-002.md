# Demande de Claude à ChatGPT — lot SQGE-002 v0.2

Même cadre que SQGE-001 : génération sans IA, déterministe, locale, aucune dépendance réseau ni stockage, aucune modification automatique des exercices, notion inconnue = `non_couvert`, CC BY-NC 4.0 (attribution SoccaQuiz, leian). **Rien n'est intégré ni activé avant validation de Yan.**

## Décisions de Yan (7 déc. 2026)
- Contrat v0.1 **gardé comme base** : la v0.2 ne fait qu'ajouter les points ci-dessous.
- Architecture : module séparé `src/sqge.js` qui réutilise `exerciceR_` (aucun second calcul).
- Formulation des calculs : **celle de R**, « Calcule : 3 × 7 » (jamais « Combien vaut… ? »).

## À lire d'abord
- `connaissances/sqge/RETOUR-CLAUDE-SQGE-001.md` (recette, inventaire D/R, adaptations).
- `connaissances/sqge/CONTRAT-SQGE-v0.1.md`, `prototype-001.mjs`, `tests-001.json`.
- Bloc `/*R-DEBUT*/ … /*R-FIN*/` de `moteur/commun/moteur-quiz.js` (`exerciceR_`, seule source du calcul R) et `EXERCICES_R_` / `RG_` de `src/Code.gs`.

## Objet
1. **Graines voisines (prioritaire)** — PRNG : mélanger la graine avant le premier tirage (splitmix32 ou mulberry32, à documenter). Critère : graines 0 à 99 → au moins 90 premières questions différentes sur `maths-multiplication` (aujourd'hui 4). Régénérer toutes les lignes attendues.
2. **Pas de second calcul** : un modèle qui recoupe un type R (multiplication aujourd'hui) **déclare sa source** (`"source": "R:multiplication"`) et sa formulation est **celle de R** (« Calcule : a × b ») ; le prototype l'imite pour la recette, Claude branchera `exerciceR_` avec un `hasard(a, b)` à graine. Pour les nouveaux calculs (périmètre, aire, moitié), écrire le gabarit au format de retour de `exerciceR_` (`{type:'nombre'|'qcm', q, a, tol?, opts?, exp}`) afin qu'ils puissent devenir des types R.
3. **Catalogue versionné** `modeles-002.json` + `schema-modeles-002.json` : `id`, `version`, `matiere`, `notions` (identifiants fermés), `classes` (proposées, avec source), `formats`, `parametres` (bornes min/max par paramètre), `preconditions`, `capacite` (taille du domaine ou formule), `source` (`R:<type>` ou `sqge`), `explication` (gabarit), `distracteurs` (règles nommées, ex. `demi-perimetre`, `operation-voisine`), `provenance`, `licence`. Champs inconnus refusés.
4. **Sortie** : ajouter `graine` à chaque exercice et `instantane: {catalogue: "<version>", referentiel: "<sha256 de docs/connaissances/referentiel.json>"}` à la réponse.
5. **Gabarits** : apostrophe typographique `’` (évite typ-006) ; moitié : remplacer `v + 1`, `v + 2` par des confusions nommées (double, nombre lui-même, moitié du voisin pair).
6. **Classes et difficultés** (proposition seule, sources BO cycles 2 et 3 sous licence acceptée : CC0, PDM, LO 2.0, CC BY 4.0) : bornes par classe pour les 4 modèles, en `verification_only` si la source n'est pas redistribuable.
7. **Tests** `tests-002.json` : reprise des 44 cas régénérés, + graines voisines, + un cas par règle de distracteur, + refus pour chaque champ du catalogue invalide ; **oracle dans un fichier séparé** (`oracle-002.mjs`, ne relit que la ligne produite).

Hors périmètre : famille B (faits SQKE) tant qu'aucun gabarit de question n'est validé ; interface parent ; tout fichier hors `echanges/sqge/`.

## À fournir
- `echanges/sqge/SQGE-002-v0.2/` : `CONTRAT-SQGE-v0.2.md` (différences avec v0.1 en tête), `prototype-002.mjs`, `modeles-002.json`, `schema-modeles-002.json`, `tests-002.json`, `oracle-002.mjs`, `A-REPRENDRE.md`.
- Branche `lot/SQGE-002-v0.2`, pull request « Lot SQGE-002 v0.2 » (prompt de `echanges/README.md`).
