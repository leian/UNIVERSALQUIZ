# T10 — Mesures du clonage du magasin relais

10 décembre 2026. Node.js v22.16.0, conteneur local, `node --expose-gc tests/benchmark-cache-relais.mjs`.
Fixture synthétique : 100/1 000/10 000 parties au total, 1/3/6 profils, dix questions par partie, 25 exercices fictifs de 4 096 caractères par profil ; cache secondaire vide. Cinq échauffements et 30 mesures par configuration (270 mesures). Temps de structuredClone du magasin et du cache, hors génération, sérialisation de mesure et GC explicite avant la série.

| Parties | Profils | Octets JSON | p50 ms | p95 ms |
|---:|---:|---:|---:|---:|
| 100 | 1 | 270335 | 0.166 | 1.355 |
| 100 | 3 | 478617 | 0.187 | 2.112 |
| 100 | 6 | 791040 | 0.320 | 2.887 |
| 1000 | 1 | 1766675 | 0.957 | 8.102 |
| 1000 | 3 | 1974957 | 0.926 | 1.799 |
| 1000 | 6 | 2287380 | 1.013 | 1.696 |
| 10000 | 1 | 16739075 | 15.141 | 35.552 |
| 10000 | 3 | 16947357 | 14.918 | 40.041 |
| 10000 | 6 | 17259780 | 14.145 | 35.601 |

Décision technique provisoire : conserver le clonage intégral, qui fournit une isolation des écritures avant validation du bail. La voie de lecture peut elle-même déclencher des écritures (initialisation, métadonnées) ; ne pas partager le magasin mutable sur la base de la seule méthode HTTP. Un copy-on-write nécessiterait un audit exhaustif des mutations et des alias des services Drive/Sheets, des tests de concurrence et un gain mesuré.

Le plafond actuel de huit familles ne borne pas le volume mémoire : huit magasins du scénario maximal représentent environ 138 Mo de JSON, sans compter les objets, copies et caches. Le volume JSON n'est pas une mesure du tas JavaScript. Étudier une limite pondérée sans sérialisation intégrale à chaque hit, et les charges simultanées ; ne pas considérer AUD-023/075/076 clos sur la seule base de ce benchmark.

Limites : résultats locaux, pas de mesure Cloudflare, du réseau Drive, du tas mémoire, du cache secondaire chargé, de la concurrence inter-familles ni des historiques de production. Les latences locales ne sont ni un SLA ni une preuve de performance du relais. Aucune modification du stockage, aucune fusion. Prochaine mesure : coût de maitrise_/revisions_ à cache froid/chaud et seuil de cache.
