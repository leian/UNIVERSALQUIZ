# SoccaQuiz — mission Codex SQCE-002 v0.2
Statut : cahier des charges, production du lot à réaliser. CC BY-NC 4.0 — SoccaQuiz (leian).

## Reprise
Dépôt leian/UNIVERSALQUIZ. Travailler sur la branche existante lot/SQCE-002-v0.2, actualisée sur main si nécessaire sans écraser d'autres travaux. Lire AGENTS.md, CLAUDE.md, CONTEXTE_PROJET.md, echanges/README.md et les contrats SQCE existants. Lire la PR #147 (branche audit/sqce-002, commit 3030142f6c4840b603961e1c745460ddcce4d744) et ses trois fichiers ; elle n'est pas fusionnée. Rejouer son audit sur main en copie isolée ; ne pas supposer que ses scripts sont présents sur main. Ne pas fusionner #147.

## Mission
1. Examiner bonneSaisie, coquille dans moteur/commun/moteur-quiz.js et normaliserQuestion_ dans src/Code.gs, ainsi que l'édition de questions et les allers-retours import/export. Reproduire les 28 décisions et expliquer tout écart.
2. Tracer en test la provenance des variantes explicites et déduites à l'import, y compris si elles deviennent indiscernables dans les anciens quiz.
3. Développer un observateur isolé, sans effet sur la notation, des confusions lexicales et des consignes évaluant article, genre, nombre ou orthographe. Abstention si ambiguïté ; une variante explicitement autorisée n'est pas automatiquement rejetée. Proposer une politique distincte pour les nouveaux quiz, sans migration automatique.
4. Constituer un oracle indépendant annoté et justifié de 300 cas minimum : français 60, langues étrangères 60, sciences 60, maths 30, histoire-géo 40, connaissances générales 50. Couvrir acceptations, refus, ambiguïtés, accents, coquilles, homophones, paronymes, articles, pluriels, négation, synonymes et réponses incomplètes. Exemples obligatoires : poisson/poison, électron/élection, photosynthèse/photosyntèse, collision/collusion, irrigation/irritation, a cat/the cat, la maison/maison. Ne pas dériver les verdicts de l'implémentation. Distinguer proposition pédagogique et verdict actuel.
5. Mesurer faux positifs, faux négatifs, abstentions, couverture et performances ; documenter le dénominateur, les limites et divergences par catégorie.
6. Rejouer node tests/sqce-001.test.mjs, node tests/sqge/recette-aud066.mjs, node tests/test.mjs et tout test pertinent prescrit par le dépôt ; rapporter résultats réels, commandes, SHA, environnement et blocages.

## Contraintes
Déterministe, local, sans IA ni dépendance réseau à l'exécution. Aucun changement de score, de barème, de données historiques, de code applicatif ni de production à ce stade. Ne stocker aucune réponse personnelle. Aucun verdict négatif fondé sur la seule absence d'un terme dans un lexique. Pas de changement SQGE. Respecter les licences et la charte éditoriale. Préserver la correction numérique.

## Livraison
Dans echanges/sqce/SQCE-002-v0.2/ : README.md, SUIVI.md, corpus, observateur, tests, rapport comparatif et de non-régression, politique proposée et A-REPRENDRE.md pour Claude. Mettre à jour la PR brouillon de cette branche si elle existe, sinon ouvrir une PR vers main. Ne pas fusionner, ne pas activer. Contre-expertise indépendante par Claude et validation finale de Yannick requises avant toute intégration. Distinguer les travaux réalisés, testés, validés et publiés. Exécuter de façon autonome et complète.
