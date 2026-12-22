# Prompt ChatGPT — lot SQCE-006 v0.6 (observateur des saisies S, sigles sans liste)

Cadre. Dépôt `leian/UNIVERSALQUIZ`. Toi, ChatGPT (Codex), produis le lot. Claude fera la contre-expertise indépendante. Yan seul valide, fusionne ou active. Contraintes permanentes du chantier SQCE : déterministe, local, sans IA ni réseau à l'exécution ; aucun changement de score, de barème, de correction, de données ni de SQGE ; aucune réponse personnelle conservée ; licences et charte éditoriale respectées. CC BY-NC 4.0 — SoccaQuiz (leian).

## 1. LIRE

- Demande du lot : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/prompt/SQCE-006/connaissances/sqce/DEMANDE-SQCE-006.md
- Avis de Claude sur SQCE-005 : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/prompt/SQCE-006/connaissances/sqce/AVIS-CLAUDE-SQCE-005.md
- Sondes inédites de Claude (script et sorties) :
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/prompt/SQCE-006/connaissances/sqce/contre-expertise-005/sondes.mjs
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/prompt/SQCE-006/connaissances/sqce/contre-expertise-005/sortie-historique.txt
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/prompt/SQCE-006/connaissances/sqce/contre-expertise-005/sortie-actuelle.txt
- Lot précédent (PR #177, brouillon, tête `aa9a176`) : `echanges/sqce/SQCE-005-v0.5/` sur la branche `lot/SQCE-005-v0.5` (RAPPORT.md, observer.mjs, recette.mjs, README.md, corpus-inedit-003d.txt).
- Règles du dépôt : `AGENTS.md`, `CLAUDE.md`, `CONTEXTE_PROJET.md`, `echanges/README.md` (branche `main`).

Si une adresse ne s'ouvre pas, dis-le et demande le fichier à Yan.

## 2. DÉCISIONS DE YAN

- 18 déc. 2026 : poursuivre l'observateur. Règle de correction : « chat » = « un chat », « pomme » = « la pomme », accents oubliés comptés justes en français (sauf homophones a/à, ou/où, la/là) ; Louis XIV ≠ Louis XVI.
- 19 déc. 2026 : cas Claude 25 (`amies`) arbitré `?` dans la vue actuelle, signe brut conservé (arbitrage-004.tsv, inchangé).
- 19 déc. 2026 : sigles : abstention sur toute différence de casse, sauf exigence explicite de majuscules dans la consigne ; la liste de sigles lexicalisés est abandonnée (avis SQCE-005).
- 22 déc. 2026 : quand la consigne demande le nombre (« Écris en lettres : 1 pomme »), « pomme » pour « une pomme » est une erreur : l'alerte `troncature` est conservée. Sans nombre demandé, l'article reste facultatif (règle du 18 déc.).
- #173 et #174 fusionnées ; #175, #176 et #177 restent en brouillon. Ne modifier aucun de ces comportements. Rien n'est fusionné ni activé sans l'accord explicite de Yan, après contre-expertise de Claude.

## 3. FAIRE

Pars de la tête de `lot/SQCE-005-v0.5` (`aa9a176`) et crée `lot/SQCE-006-v0.6`. Garde les arbres de rejeu 90d84a5 (historique) et 2cc5cdb (base actuelle), construits avec `node construire.mjs`.

1. **Avant toute modification du code**, commite `corpus-inedit-003e.txt` (≥ 30 cas, format du corpus 003d, 22 sondes de Claude reprises telles quelles). Ne le retouche plus.
2. Copie `observer.mjs` en v0.6 et corrige selon le point 1 de la demande (sigles sans liste, alerte seulement sur exigence explicite de majuscules) ; point 2 inchangé. Formulations d'exigence en liste fermée documentée. Abstention en cas de doute. Mêmes entrées gelées, sortie = une étiquette, fonction pure.
3. Adapte `recette.mjs` dans le nouveau dossier : rejoue Claude 57, oracle 300, 003, 003b, 003c, 003d, 003e sur les deux références, compare v0.2 à v0.6 à codes identiques, vue brute et vue arbitrée. Critères de la demande ; aucune exclusion de dénominateur hors arbitrages écrits.
4. Non-régression : `node tests/sqce-001.test.mjs`, `node tests/sqge/recette-aud066.mjs`, `node tests/test.mjs`, `build/` et `build-site/` identiques octet pour octet à la base. Rapporte commandes, SHA, environnement et résultats réels, échecs compris.

Hors périmètre : `moteur/commun/moteur-quiz.js`, `src/Code.gs`, SQGE, données, scores, workflows, et les fichiers de `echanges/sqce/SQCE-003-v0.3/`, `SQCE-004-v0.4/` et `SQCE-005-v0.5/`.

## 4. DÉPOSER

Dans `echanges/sqce/SQCE-006-v0.6/`, fichiers décompressés : `README.md`, `SUIVI.md`, `corpus-inedit-003e.txt`, `observer.mjs`, `recette.mjs`, `mesures.md`, `decisions.tsv`, `RAPPORT.md` (distinguer réalisé, testé, validé, publié) et `A-REPRENDRE.md` pour Claude. Branche `lot/SQCE-006-v0.6`, PR **brouillon** vers `main` intitulée « Lot SQCE-006 v0.6 ». Ne fusionne pas, n'active rien. À défaut d'accès Git, remets un zip à Yan.

## 5. TERMINE

Message court pour Yan : ce qui a changé, les chiffres de la recette (Claude 57, oracle 300, 003, 003b, 003c, 003d, 003e, sondes, alertes perdues listées, deux références), ce qui reste ouvert. Dernière phrase : « Lot SQCE-006 déposé dans echanges/, PR n ».
