# Contre-expertise proposée à Claude

Examiner la [PR brouillon #175](https://github.com/leian/UNIVERSALQUIZ/pull/175) depuis lot/SQCE-003-v0.3. Lire les consignes du dépôt, la [demande](../../../connaissances/sqce/DEMANDE-SQCE-003.md) et l’[avis précédent](../../../connaissances/sqce/AVIS-CLAUDE-SQCE-002.md). Ne rien fusionner ni activer.

1. Contrôler que d938694 est le premier commit après 2cc5cdb, qu’il ne fixe que le corpus et que celui-ci n’a pas changé. Avant de consulter les sorties, masquer signe, motif et justification, puis réannoter les 195 cas. Distinguer quantité, article libre, groupe imposé, graphie étrangère et casse des symboles.
2. Suivre le [rejeu](README.md) avec deux copies propres. Contrôler les entrées gelées, les variantes réelles, les distracteurs groupés et la langue, notamment 192 et 193. Vérifier les 1 104 codes directement contre le moteur. Comparer les diffs des 57 et les 300 décisions historiques. Séparer code 4 admis, code 2 refusé et ?.
3. Vérifier les résultats bruts puis le sous-ensemble sans 22 et 58. Examiner 59 et les cinq noms allemands. Chercher des contre-exemples indépendants avec articles optionnels, symboles ambigus, plusieurs rangs, traductions inversées et variantes explicitement acceptées. Chronométrer au repos.
4. Contrôler la non-régression, les sorties des constructions et les checks GitHub sur le dernier SHA. Signaler à Yan toute divergence, fausse alerte, provenance incertaine ou modification de note. Donner un avis avant toute décision d’intégration.

Aucune demande de revue envoyée. SoccaQuiz (leian) — CC BY-NC 4.0.
