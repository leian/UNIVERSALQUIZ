# Prompt ChatGPT — lot SQCE-003 v0.3 (observateur des saisies S)

Cadre. Dépôt `leian/UNIVERSALQUIZ`. Toi, ChatGPT (Codex), produis le lot. Claude fera la contre-expertise indépendante. Yan seul valide, fusionne ou active. Contraintes permanentes du chantier SQCE : déterministe, local, sans IA ni réseau à l'exécution ; aucun changement de score, de barème, de correction, de données ni de SQGE ; aucune réponse personnelle conservée ; licences et charte éditoriale respectées. CC BY-NC 4.0 — SoccaQuiz (leian).

## 1. LIRE

- Demande du lot : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqce/DEMANDE-SQCE-003.md
- Contre-expertise de Claude sur SQCE-002 : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqce/AVIS-CLAUDE-SQCE-002.md
- Corpus inédit de Claude (57 cas, script et sortie de référence) :
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqce/contre-expertise-002/inedit.mjs
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqce/contre-expertise-002/inedit-resultats.txt
- Lot précédent (PR #170 archivée dans main sans activation, référence historique gelée `90d84a5`) :
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/90d84a5d69528189780a930a49843577994965d8/echanges/sqce/SQCE-002-v0.2/observer.mjs
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/90d84a5d69528189780a930a49843577994965d8/echanges/sqce/SQCE-002-v0.2/A-REPRENDRE.md
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/90d84a5d69528189780a930a49843577994965d8/echanges/sqce/SQCE-002-v0.2/RAPPORT.md
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/90d84a5d69528189780a930a49843577994965d8/echanges/sqce/SQCE-002-v0.2/recette.mjs
  https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/90d84a5d69528189780a930a49843577994965d8/echanges/sqce/SQCE-002-v0.2/ORACLE.md
- Règles du dépôt : `AGENTS.md`, `CLAUDE.md`, `CONTEXTE_PROJET.md`, `echanges/README.md` (branche `main`).

Si une adresse ne s'ouvre pas, dis-le et demande le fichier à Yan.

## 2. DÉCISIONS DE YAN

- 18 déc. 2026 : **poursuivre l'observateur** (décision 4 de l'avis), en corrigeant la casse et en l'étendant aux anomalies relevées.
- #147 fermée sans fusion ; #170 fusionnée comme étude documentaire, son observateur n'est ni intégré ni activé ; #173 (édition) et #174 (tolérances) fusionnées. Ne modifier aucun de ces comportements ; POLITIQUE.md reste une proposition. Lire aussi `echanges/sqce/tolerances-moteur/RAPPORT.md` sur main et les PR #173 et #174.
- Rien n'est fusionné ni activé sans l'accord explicite de Yan, après contre-expertise de Claude.

## 3. FAIRE

Pars de **main actualisée** après #170/#172/#173/#174 et relève son SHA ; crée `lot/SQCE-003-v0.3` depuis cette base. Garde une copie de travail séparée au SHA historique `90d84a5d69528189780a930a49843577994965d8` pour reproduire exactement la recette v0.2 sur les 57 et 300 cas (utilise le script Claude de main en pointant vers la copie historique, sans changer les sources historiques, construis d'abord avec `node construire.mjs`). Sur la base actuelle, recalcule les codes via le véritable import et la véritable correction ; adapte le harnais dans le lot 003, pas les scripts historiques. Attention : les scripts historiques comptent seulement 1/3 comme justes ; main compte 1/3/4, code 2 faux ; ne pas réutiliser aveuglément les extractions historiques si les dépendances ont changé. Vérifie la parité avec le véritable moteur, dont la langue déclarée lorsqu'elle est disponible.

1. **Avant toute modification**, rédige et commite un nouveau corpus inédit d'au moins 150 cas annotés (+ / − / ?, motif, justification) : romains et ordinaux romains, casse (symboles chimiques, sigles, unités), espagnol, allemand, troncatures (« un » cardinal, mots porteurs de sens), consignes combinées, dates, nombres, distracteurs dans un même quiz, et des réponses justes acceptées qui ne doivent pas déclencher d'alerte. Ne le retouche plus ensuite.
2. Écris `observer.mjs` v0.3 selon les 6 points de la demande : casse différente jamais `conforme` ; alertes romains, troncature, langue étrangère ; motif `article` et non `genre` pour `amies` ; aucune alerte sur `I dont like milk`, `carre`, `chromosone`, `mitochondries`. Mêmes entrées (`type, q, ans, explicites, val, code`, gelées), sortie = une étiquette, fonction pure, abstention en cas de doute.
3. Recette sur les **deux références** selon DEMANDE-SQCE-003.md : 57 cas Claude (historique ≥ 9/10 acceptations à tort signalées ; actuel ≥ 90 % des acceptations erronées résiduelles, arrondi supérieur ; N/A si zéro, jamais 100 % fictif), 300 cas historiques et ton corpus ≥ 150 cas. Zéro fausse alerte sur les corpus 57 et nouveau, aucune nouvelle sur l'oracle 300 ; aucun faux conforme de casse. Rapporte v0.2/v0.3 à codes identiques par référence : faux positifs/négatifs du moteur, alertes justes/fausses, abstentions, couverture, dénominateurs, durée par appel, verdicts changés par #174 et justification des désaccords pédagogiques sans réécriture rétroactive. Ne confonds pas les refus déjà corrigés par #174 avec des omissions de l'observateur.
4. Non-régression : `node tests/sqce-001.test.mjs`, `node tests/sqge/recette-aud066.mjs`, `node tests/test.mjs`, et `build/`, `build-site/` identiques octet pour octet à la base. Rapporte les commandes, SHA, environnement et résultats réels, y compris les échecs.

Hors périmètre : `moteur/commun/moteur-quiz.js`, `src/Code.gs`, SQGE, données, scores, workflows. Si une anomalie ne peut être signalée sans ces fichiers, documente-la et laisse-la ouverte.

## 4. DÉPOSER

Dans `echanges/sqce/SQCE-003-v0.3/`, fichiers décompressés : `README.md`, `SUIVI.md`, `corpus-inedit-003.txt`, `observer.mjs`, `recette.mjs`, `mesures.md`, `RAPPORT.md` (distinguer réalisé, testé, validé, publié) et `A-REPRENDRE.md` pour Claude. Branche `lot/SQCE-003-v0.3` créée depuis `main` actualisée, PR **brouillon** vers `main` intitulée « Lot SQCE-003 v0.3 ». Ne fusionne pas, n'active rien. À défaut d'accès Git, remets un zip à Yan.

## 5. TERMINE

Message court pour Yan : ce qui a changé, les chiffres de la recette (corpus de Claude, oracle 300, nouveau corpus, deux références, limites), ce qui reste ouvert. Dernière phrase : « Lot SQCE-003 déposé dans echanges/, PR n ».
