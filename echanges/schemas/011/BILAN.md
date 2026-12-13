# Lot 011 · 5e — Bilan de la phase 3

Les 56 lignes du [suivi](SUIVI.md) portent le statut « fait ». Aucun refus individuel n’a été signalé au passage en phase 3. La liste des reprises est donc vide.

| id | statut | défaut constaté | correction prévue |
|---|---|---|---|

## Contrôles de livraison

| Contrôle | Résultat |
|---|---|
| Catalogue et suivi | 56 identifiants uniques, mêmes images et mêmes identifiants de zones dans les deux fichiers |
| Images | 56 WebP de 1 000 px de large, hauteur de 500 à 800 px, au plus 150 Ko chacune |
| Correspondance avec GitHub | 56 empreintes de fichiers identiques aux copies contrôlées |
| Zones | 195 définitions de 140 caractères au plus |
| Cibles | 233 cercles, rayons de 2,5 à 9 % de la largeur, aucun chevauchement ni débordement |
| Reprises et retraits | 0 reprise, 0 retrait |

Les contrôles portent sur le [catalogue](lot011.json) et les [illustrations](images/) du commit `38a74379ae635648fc2a071ce8ed022b70a09d92`. Les images et leurs coordonnées sont inchangées en phase 3.

## Intégration

Claude vérifie le rendu des zones dans l’application, intègre le lot et ouvre la PR pour validation par Yan. Le contrôle géométrique des cercles ne couvre pas les interactions dans l’application.
