# T10.3 — Benchmark des statistiques pédagogiques

10 décembre 2026. Exécution isolée JavaScript des sections réelles de Code.gs avant (T09, 9291e75) et après mutualisation (7b8406c). Services simulés, cache de résultat désactivé, dates fixes, dix réponses par partie, deux échauffements puis cinq mesures par variante, alternance de l'ordre. Horloge Date.now (résolution milliseconde).

| Parties | Avant (ms, triées) | Après (ms, triées) | p50 avant | p50 après |
|---:|---|---|---:|---:|
| 100 | 2,2,2,3,4 | 2,2,2,3,4 | 2 | 2 |
| 1000 | 22,24,25,28,34 | 18,22,26,27,27 | 25 | 26 |
| 10000 | 219,225,232,233,254 | 191,193,195,197,198 | 232 | 195 |

Gain médian observé sur 10000 parties : 15,9 %. Pas de gain démontré sur les petits historiques. Décodages divisés par deux pour le calcul conjoint. Neuf tests de parité réussis. Reproduction : node tests/benchmark-historique-pedagogique.mjs. Les résultats Node pourront différer de l'environnement isolé de cette mesure. Aucun benchmark de cache chaud, réseau, production ou consommation mémoire. Les services de validation des questions ratées et de date Paris sont simulés. Pas de modification des règles pédagogiques.
