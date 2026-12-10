# T10 — Cache, performances et fonctionnement hors connexion

10 décembre 2026. PR [#86](https://github.com/leian/UNIVERSALQUIZ/pull/86), ouverte, non fusionnée, tête testée `5e7339e75e109663d9c0fc47e21926a121b1d59e`. Base T09 `9291e750bd510d61c3275fbdbdb2b1c687d7b66b`.

## Recette
- Première exécution 48595703462 : Playwright réussi, recette générale un échec (test obsolète du manifeste de fragments).
- Correctif 5e7339e : conserve le contrôle de restitution et de fragment manquant avec les nouvelles clés.
- [Deuxième exécution 48597203347](https://github.com/leian/UNIVERSALQUIZ/actions/runs/48597203347) : deux jobs réussis, moteur/données/relais et 74/74 Playwright. 85 tests ciblés T10 intégrés à la recette. PR fusionnable sans conflit au moment du contrôle.

## Périmètre
| Sous-chantier | Traitement |
|---|---|
| T10.1 | Isolation du nettoyage des caches par application |
| T10.2 | LRU relais 8 familles, 5 min, budget estimé 24 Mio ; lectures Drive limitées à 4 par chargement |
| T10.3 | Préparation commune de l'historique, parité avec T09 |
| T10.4 | Fragments isolés par publication, génération, compaction réversible des résumés |
| T10.5 | Chargement des dépendances nécessaires, déduplication et navigation obsolète ignorée |
| T10.6 | waitUntil et conservation du cache valide |
| T10.7 | LRU mémoire et stockage local limité par profil, révisions et défi non conservés |
| T10.8 | CI intégrale réussie ; revue finale et validation Yan avant fusion |

## Mesures et réserves
Benchmarks synthétiques : 10 000 parties, 232 vers 195 ms en calcul conjoint isolé ; décodages divisés par deux ; 2 470 891 vers 487 016 caractères JSON pour les résumés synthétiques. Six fichiers nécessaires à l'accueil au lieu de dix, sans mesure du trafic total (préchargement SW inchangé).
Le budget relais est une estimation, pas une limite de tas. Le clone complet du magasin est conservé pour l'atomicité. Limite de 600 000 caractères maintenue ; dépassement = absence de cache, sans troncature. Pas de mesure de production, de concurrence réelle Cloudflare ou de cache chaud. Les seuils de stockage navigateur restent provisoires ; révisions et défi nécessitent le réseau. Cohérence entre versions du moteur et transitions hors ligne sur appareils physiques non démontrées. Relecture finale à poursuivre, notamment invalidation de génération et cohérence de version des assets. Ne pas clôturer exhaustivement AUD-003,023,074,075,077–081. Aucune fusion automatique ni déploiement.
