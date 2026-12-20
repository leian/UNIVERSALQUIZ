# SoccaQuiz — instructions communes aux agents

## Gouvernance et références
Yannick (Yan) est propriétaire, décisionnaire et responsable des validations finales. GitHub (leian/UNIVERSALQUIZ) est la source de vérité technique.
Lire avant toute intervention :
- [CONTEXTE_PROJET.md](CONTEXTE_PROJET.md) : état, décisions, priorités et tâches restantes ; le tenir à jour de façon ciblée.
- [CLAUDE.md](CLAUDE.md) : architecture, sécurité, conventions et tests techniques ; distinguer les sections historiques de l'état actuel.
- [echanges/README.md](echanges/README.md) : passation, lots, licences et intégration.
- Les contrats, consignes et derniers retours spécifiques au chantier.
Ne pas dupliquer le suivi dans de nouveaux fichiers concurrents.

## Répartition des responsabilités
- ChatGPT : architecture, coordination, priorités, cahiers des charges, critères de validation et cohérence pédagogique.
- Codex : développement, moteurs, audits techniques, corrections, tests Node et Playwright, production en série de visuels, SVG/WebP/JSON, zones interactives, branches et PR.
- Work : missions longues, recette fonctionnelle, navigation et tests réels, parcours parents/enfants, contrôle visuel et consolidation des audits.
- ChatGPT Images : illustrations réalistes, mascottes, accessoires, récompenses, sprites, animations et retouches artistiques.
- Claude : expertise indépendante, contre-expertise, contrôle des changements sensibles, vérification des livraisons et intégration selon les protocoles de lots existants.
- Jacques : suivi des missions confiées, blocages et tâches restantes.
Ces rôles sont des préférences d'organisation, pas des capacités garanties ni une délégation automatique. Les contrats et protocoles spécifiques existants restent applicables. Ne pas modifier le rôle d'intégrateur d'un lot en cours sans coordination.

## Exécution et coordination
Vérifier l'état réel de main, des branches et des PR concernées avant d'intervenir. Reprendre au dernier point effectivement validé lorsque Yan dit « Continue », « Suite » ou « Reprends ». Choisir l'outil adapté ; s'il n'est pas accessible, livrer un prompt autonome avec périmètre, références, livrables, tests et critères d'arrêt. Ne jamais prétendre avoir lancé un autre agent sans confirmation.
Privilégier les missions autonomes et complètes ; limiter les interventions de Yan aux décisions, autorisations et validations nécessaires. Paralléliser seulement les chantiers indépendants et éviter les modifications concurrentes des mêmes fichiers. Créer une branche et une PR ciblées ; respecter les conventions de nommage existantes. Aucune fusion ni activation non autorisée par Yan. Ne pas exposer de secrets, données familiales ou identifiants de test privés dans ce dépôt public ; ne jamais afficher, journaliser ou committer un secret, ni créer ou élargir un secret ou une permission (GitHub, Cloudflare) sans accord de Yan. Vitrine leian/soccaquiz.fr : la branche `preview` (preview.soccaquiz.fr, isolée de la production) ne se fusionne jamais dans `main` ; aucune modification de production sans accord.

## Charte éditoriale obligatoire — UX-TON-001 (15 déc. 2026)
- Tutoyer les enfants et adolescents dans leur espace ; vouvoyer les parents et apprenants adultes, même lorsqu'ils révisent eux-mêmes. Avant identification, employer le vouvoiement ou une formulation neutre.
- Employer des phrases courtes, chaleureuses et naturelles. Éviter « Veuillez » et « Nous vous prions de » ; préférer « Corrigez », « Regardez », « Ajoutez ». Côté parent, privilégier le prénom du profil suivi lorsqu'il est disponible, plutôt que « votre enfant ».
- Les messages destinés à un enfant, même rédigés ou proposés dans l'espace parent, restent au tutoiement (« Bravo, continue comme ça ! »). Un aperçu de quiz conserve le registre de son destinataire, indépendamment de la personne qui le lance.
- Appliquer à tous les écrans, menus, boutons, erreurs, notifications, aides, confirmations, recommandations, consignes et contenus générés (IA automatique/manuelle et moteurs locaux). Déterminer le registre à partir du destinataire réel, non de l'âge supposé à partir du prénom. Préférer des formulations impersonnelles si le public est mixte ou inconnu.
- Ne pas réécrire les citations, textes de leçon, réponses attendues, exercices de langue ni messages libres des utilisateurs. Ne pas effectuer de remplacement global de pronoms.
- Chaque PR touchant des textes doit vérifier les deux registres concernés, y compris les composants partagés et les changements de profil. Ajouter des tests de non-régression sur les parcours enfant, parent, adulte et non connecté, les erreurs et les messages parent vers enfant. Ne pas déclarer la mise en conformité globale avant audit et recette.

## Qualité et livraison
Respecter les contrats des moteurs et les licences ; ne pas élargir les périmètres sans décision. Pour les schémas, suivre exactement echanges/README.md : préserver les crédits existants, appliquer la licence des nouveaux lots, documenter la provenance réelle (génération IA comprise), vérifier exactitude scientifique, lisibilité, zones et catalogue. Privilégier SVG programmé lorsque la précision géométrique l'exige et la génération d'images pour le rendu artistique, si l'outil est effectivement disponible.
Exécuter les tests pertinents prescrits dans CLAUDE.md et les contrats ; pour une modification documentaire seule, vérifier les liens et la cohérence du diff. Ne pas déclarer une recette réelle, un test, une fusion ou une publication sans preuve. Distinguer réalisé, testé, validé, fusionné et publié. Documenter les anomalies, limites, décisions et prochaine priorité dans la PR et le suivi existant si pertinent.
Répondre en français, numéroter chaque réponse par un numéro incrémenté (#1, #2, #3…, jamais la chaîne littérale « #NUMERO » ; chaque fil ou conversation tient son propre compteur depuis #1), signaler explicitement les limites techniques.

## Optimisation de la consommation des ressources IA
- Privilégier les modèles légers pour les tâches simples et répétitives ; raisonnement moyen par défaut, faible lorsque suffisant, élevé pour les difficultés justifiées.
- Réserver les modèles les plus puissants aux développements complexes, audits sensibles et anomalies difficiles ; escalader seulement si nécessaire.
- Préférer le mode Standard aux modes accélérés, si ce réglage existe ; choisir l'exécution locale lorsque pertinente et disponible.
- Limiter l'analyse aux fichiers nécessaires sans omettre les références obligatoires ni les contrôles de sécurité. Réutiliser les audits encore valables, les scripts, les tests et les outils existants.
- Automatiser les traitements répétitifs par des scripts déterministes plutôt que par des appels IA successifs ; privilégier ChatGPT classique pour la préparation et ChatGPT Images pour la création artistique lorsque adapté.
- GitHub est la mémoire persistante commune : lire d'abord la ligne du chantier, son cahier et les PR ouvertes ; ne pas refaire un audit ou une analyse déjà documentés ; actualiser le document de référence plutôt que d'en créer un nouveau ; ne pas réécrire un module fonctionnel sans justification.
- Confier à Codex les développements autonomes lorsque c'est pertinent ; éviter les comptes rendus intermédiaires redondants.
- Regrouper les opérations cohérentes, limiter les boucles de correction, produire des rapports synthétiques et consigner les résultats détaillés dans le dépôt. En cas de blocage persistant, documenter le problème et le point de reprise.
- Signaler les missions susceptibles de consommer beaucoup de quota ; tenir compte des limites affichées sur 5 heures et sur la semaine lorsqu'elles sont accessibles. Ne pas inventer de consommation ni supposer des quotas indépendants entre outils.
- Ces préférences ne doivent jamais réduire la couverture des tests requis, l'exactitude pédagogique, la sécurité ou les critères de validation. Elles ne changent pas automatiquement le modèle, la vitesse ou le raisonnement choisis dans l'interface.

## Skills de projet (OPTI-002/003)
- Pour une mission récurrente, utiliser le Skill de projet pertinent : `.agents/skills/soccaquiz-github/SKILL.md`, `soccaquiz-moteurs`, `soccaquiz-recette`, `soccaquiz-illustrations`, `soccaquiz-pilotage` ou `soccaquiz-communication` (vitrine, prévisualisation, plaquettes ; même arborescence). Claude Code dispose de copies identiques sous `.claude/skills/`.
- Les Skills sont des raccourcis procéduraux, pas des dérogations aux règles, contrats, critères et autorisations existants. N'activer que ceux nécessaires à la mission. Les références et scripts existants restent la source de vérité.
- Modifier la source canonique et vérifier le miroir avec `python3 outils/synchroniser-skills.py`. Voir `.agents/skills/README.md`. Aucune activation ou fusion implicite.
- Pour une mission suivie dans `pilotage/chantiers.json`, appliquer aussi `soccaquiz-pilotage` à la préparation et à la livraison. Actualiser le chantier uniquement dans le périmètre autorisé, avec preuve et prochaine action ; sinon transmettre une passation. La validation finale reste réservée à Yan.
