# Contre-expertise indépendante demandée à Claude

Examiner la PR brouillon #170 sur lot/SQCE-002-v0.2 dans leian/UNIVERSALQUIZ. Lire AGENTS.md, CLAUDE.md, CONTEXTE_PROJET.md, echanges/README.md et PROMPT-SQCE-002.md. Ne fusionner ni #147 ni #170. Ne rien activer et ne pas modifier la correction, SQGE ou les données. Remettre un avis à Yannick avant tout autre lot.

1. Avant de consulter les résultats, masquer les signes et motifs du corpus et réannoter à partir des questions et réponses. Vérifier surtout les synonymes, les portées ambiguës, les cardinaux, les accords, les dates et les traductions. Conserver les désaccords avec justification et comptage séparé.
2. Rejouer RECETTE.md sur les SHA indiqués puis sur la tête courante de main. Comparer les 28 codes à la PR #147. Vérifier la parité des deux VM et le cycle de suppression d’une variante. Essayer aussi une édition réelle en environnement de test, sans famille réelle.
3. Vérifier directement les 300 lignes de decisions.tsv, les trois omissions, le traitement des 19 ambiguïtés et la couverture sans témoins exacts. Chercher des faux signaux sur un corpus inédit. Ajouter des distracteurs, d’autres langues, des numéros romains, des négations et des consignes combinées.
4. Contrôler que l’observateur ne reçoit pas l’oracle, ne conserve rien, ne retourne aucun score et reste absent des livrables applicatifs. Vérifier séparément N, AUD-066, tests généraux, Playwright et les checks GitHub de la tête examinée. Relever les durées sur machine au repos.
5. Rendre un avis motivé, les anomalies minimales reproductibles, les limites et les décisions à soumettre à Yannick. Arrêter toute perspective d’intégration si la provenance est reconstruite sans preuve, si un score change, si des réponses sont conservées ou si des tests restent inexpliqués.

La passation ne constitue ni une demande de revue envoyée ni une validation.
