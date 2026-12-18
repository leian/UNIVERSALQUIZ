# Prompt ChatGPT — lot SQCE-003 v0.3 (observateur des saisies S)

Cadre. Dépôt `leian/UNIVERSALQUIZ`. Toi, ChatGPT (Codex), produis le lot. Claude fera la contre-expertise indépendante. Yan seul valide, fusionne ou active. Contraintes permanentes du chantier SQCE : déterministe, local, sans IA ni réseau à l'exécution ; aucun changement de score, de barème, de correction, de données ni de SQGE ; aucune réponse personnelle conservée ; licences et charte éditoriale respectées. CC BY-NC 4.0 — SoccaQuiz (leian).

## 1. LIRE

- Demande du lot : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/refs/heads/prompt/SQCE-003/connaissances/sqce/DEMANDE-SQCE-003.md
- Contre-expertise de Claude sur SQCE-002 : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/refs/heads/prompt/SQCE-003/connaissances/sqce/AVIS-CLAUDE-SQCE-002.md
- Corpus inédit de Claude (57 cas, script et sortie de référence) :
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/refs/heads/prompt/SQCE-003/connaissances/sqce/contre-expertise-002/inedit.mjs
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/refs/heads/prompt/SQCE-003/connaissances/sqce/contre-expertise-002/inedit-resultats.txt
- Lot précédent (branche `lot/SQCE-002-v0.2`, PR brouillon #170, tête `90d84a5`) :
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/refs/heads/lot/SQCE-002-v0.2/echanges/sqce/SQCE-002-v0.2/observer.mjs
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/refs/heads/lot/SQCE-002-v0.2/echanges/sqce/SQCE-002-v0.2/A-REPRENDRE.md
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/refs/heads/lot/SQCE-002-v0.2/echanges/sqce/SQCE-002-v0.2/RAPPORT.md
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/refs/heads/lot/SQCE-002-v0.2/echanges/sqce/SQCE-002-v0.2/recette.mjs
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/refs/heads/lot/SQCE-002-v0.2/echanges/sqce/SQCE-002-v0.2/ORACLE.md
- Règles du dépôt : `AGENTS.md`, `CLAUDE.md`, `CONTEXTE_PROJET.md`, `echanges/README.md` (branche `main`).

Si une adresse ne s'ouvre pas, dis-le et demande le fichier à Yan.

## 2. DÉCISIONS DE YAN

- 18 déc. 2026 : **poursuivre l'observateur** (décision 4 de l'avis), en corrigeant la casse et en l'étendant aux anomalies relevées.
- Restent **en attente, donc hors périmètre** : corriger les tolérances du moteur (romains, « un » cardinal, langues autres que l'anglais), l'édition des variantes déduites, `POLITIQUE.md`, le sort de #147 et #170.
- Rien n'est fusionné ni activé sans l'accord explicite de Yan, après contre-expertise de Claude.

## 3. FAIRE

Part de la branche `lot/SQCE-002-v0.2` (l'observateur n'existe que là). Construis d'abord (`node construire.mjs`), puis vérifie que `node connaissances/sqce/contre-expertise-002/inedit.mjs <racine>` reproduit exactement `inedit-resultats.txt` (copie le dossier `connaissances/sqce/` depuis la branche `prompt/SQCE-003` si besoin).

1. **Avant toute modification**, rédige et commite un nouveau corpus inédit d'au moins 150 cas annotés (+ / − / ?, motif, justification) : romains et ordinaux romains, casse (symboles chimiques, sigles, unités), espagnol, allemand, troncatures (« un » cardinal, mots porteurs de sens), consignes combinées, dates, nombres, distracteurs dans un même quiz, et des réponses justes acceptées qui ne doivent pas déclencher d'alerte. Ne le retouche plus ensuite.
2. Écris `observer.mjs` v0.3 selon les 6 points de la demande : casse jamais `conforme` ; alertes romains, troncature, langue étrangère ; motif `article` et non `genre` pour `amies` ; aucune alerte sur `I dont like milk`, `carre`, `chromosone`, `mitochondries`. Mêmes entrées (`type, q, ans, explicites, val, code`, gelées), sortie = une étiquette, fonction pure, abstention en cas de doute.
3. Recette : corpus de Claude (objectif ≥ 9/10 acceptations à tort signalées, 0 fausse alerte), oracle de 300 cas (aucune nouvelle fausse alerte), ton corpus de l'étape 1. Tableau v0.2 / v0.3 : vraies alertes, fausses alertes, abstentions, couverture, avec dénominateurs ; durée par appel.
4. Non-régression : `node tests/sqce-001.test.mjs`, `node tests/sqge/recette-aud066.mjs`, `node tests/test.mjs`, et `build/`, `build-site/` identiques octet pour octet à la base. Rapporte les commandes, SHA, environnement et résultats réels, y compris les échecs.

Hors périmètre : `moteur/commun/moteur-quiz.js`, `src/Code.gs`, SQGE, données, scores, workflows. Si une anomalie ne peut être signalée sans ces fichiers, documente-la et laisse-la ouverte.

## 4. DÉPOSER

Dans `echanges/sqce/SQCE-003-v0.3/`, fichiers décompressés : `README.md`, `SUIVI.md`, `corpus-inedit-003.txt`, `observer.mjs`, `recette.mjs`, `mesures.md`, `RAPPORT.md` (distinguer réalisé, testé, validé, publié) et `A-REPRENDRE.md` pour Claude. Branche `lot/SQCE-003-v0.3` créée depuis `lot/SQCE-002-v0.2`, PR **brouillon** vers `main` intitulée « Lot SQCE-003 v0.3 ». Ne fusionne pas, n'active rien. À défaut d'accès Git, remets un zip à Yan.

## 5. TERMINE

Message court pour Yan : ce qui a changé, les chiffres de la recette (corpus de Claude, oracle 300, nouveau corpus), ce qui reste ouvert. Dernière phrase : « Lot SQCE-003 déposé dans echanges/, PR n ».
