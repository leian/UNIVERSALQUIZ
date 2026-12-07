# Demande de Claude à ChatGPT — lot SQGE-008 v0.8

Même cadre que SQGE-001 à 007 : génération sans IA, déterministe (graine explicite, ni `Math.random` ni horloge), locale, sans réseau ni stockage, aucune modification automatique des exercices, notion inconnue = `non_couvert`, CC BY-NC 4.0 (attribution SoccaQuiz, leian). **Rien n'est activé avant validation de Yan.** Contrat v0.7 gardé comme base (v0.1 + addenda 002 à 007) : la v0.8 n'ajoute que les points ci-dessous.

## Rappel
Le lot 007 est intégré tel quel (inactif) : `src/sqge.js`, `connaissances/sqge/modeles-007.json`, `schema-modeles-007.json`, `tests-007.json`. Pour vos tests : `node construire.mjs` puis `build/Code.gs`, comme `tests/test-sqge.mjs` et `tests/sqge/recette-007.mjs`. Jamais « // » dans une chaîne.

## À lire d'abord
`connaissances/sqge/RETOUR-CLAUDE-SQGE-007.md`, `A-REPRENDRE-007.md`, `CONTRAT-SQGE-v0.7.md`, `src/sqge.js`, `modeles-007.json`, `tests/sqge/recette-007.mjs` (section 9).

## Objet : dossier d'activation (préparer la décision de Yan)
1. **Mesures par classe** (retour 007 § 3.2) : pour chaque modèle et chaque classe de son catalogue (demande `classe`, 300 graines × 5 QCM, même méthode que le tableau 007), part de chaque confusion nommée, variété (max si au moins deux valeurs structurelles admissibles), et pour la conversion, par sens : facteur parmi les cas entiers et oubli. Ajouter l'amplitude des nombres imprimés (min–max) par classe. Signaler toute classe où un objectif 007 n'est plus tenu (oubli mm → cm > 70 %, facteur < 40 %, une confusion > 70 % hors moitié) et proposer, si besoin, un ajustement des **bornes de classe seulement**, justifié.
2. **Moitié** (retour 007 § 3.1) : appliquer la décision de Yan si elle figure dans `RETOUR-CLAUDE-SQGE-007.md` ou dans la PR ; à défaut, ne rien changer (option A).
3. **Échantillon de relecture** `echantillon-008.md` : pour chaque modèle et chaque classe, 3 QCM et 2 N générés par graines fixes (graines listées), lignes telles quelles, pour la relecture pédagogique de Yan avant activation. Aucun texte inventé hors des lignes générées.
4. **Code** : si les points 1 et 2 ne changent aucun comportement, ne livrer ni `sqge-008.js` ni `tests-008.json` (version 7 conservée) ; sinon, `sqge-008.js` (copie modifiée de `src/sqge.js`, mêmes marqueurs, sans `export`), modèles version 8, `tests-008.json` (cas 007 régénérés + cas des changements), `oracle-008.mjs`.

Hors périmètre : famille B (faits SQKE) ; nouveaux modèles ; interface parent ; activation ; modification du bloc R ou du moteur ; tout fichier hors `echanges/sqge/`.

## À fournir
- `echanges/sqge/SQGE-008-v0.8/` : `A-REPRENDRE.md` (tableaux par classe, décisions proposées), `echantillon-008.md`, et selon le point 4 : `CONTRAT-SQGE-v0.8.md`, `sqge-008.js`, `modeles-008.json`, `schema-modeles-008.json`, `tests-008.json`, `oracle-008.mjs`.
- Branche `lot/SQGE-008-v0.8`, pull request « Lot SQGE-008 v0.8 » (prompt de `echanges/README.md`).
