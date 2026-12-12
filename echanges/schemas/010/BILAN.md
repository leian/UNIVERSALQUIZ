# Lot 010 — Bilan de phase 3

Contrôle du 12 décembre 2026 sur la branche `lot/schemas-010`, lot au commit `dfaf019e5978da9d9fcf28e94b64da1eb25a0aec`. Aucun refus individuel communiqué. Aucune reprise en attente.

| id | statut | défaut constaté | correction prévue |
|---|---|---|---|
| — | Aucun échec ou refus signalé | Aucun défaut bloquant relevé | Aucune |

## Contrôles effectués

- 44 illustrations distinctes, dont 16 en sciences, 12 en mathématiques, 9 en histoire et 7 en géographie. Aucun identifiant commun avec le catalogue v17 de main.
- Les empreintes Git des 44 WebP déposés correspondent aux fichiers décodés et contrôlés. Largeur de 1 000 px, hauteur de 500 à 800 px et taille maximale de 150 000 octets respectées.
- 151 zones, 254 cercles en comptant les emplacements supplémentaires. Rayons de 2,5 à 9 % de la largeur. Aucun débordement ni chevauchement. Définitions de 140 caractères au plus.
- Aperçus à 360 px de hauteur vérifiés pendant la phase 2. Les points particuliers et les sources du planisphère figurent dans [SUIVI.md](SUIVI.md).

## Recette à l’intégration

Claude vérifie le rendu dans SoccaQuiz et ouvre la PR pour validation par Yan. Les tests de clic dans l’application restent à effectuer.

- Utiliser [lot010.json](lot010.json) avec [images/](images/) comme répertoire des sources.
- Vérifier le septième champ des zones, par exemple les deux bas-côtés du schéma 37 et les six positions de chaque bille du 06.
- Pour le 18, préciser les bornes zéro et un. Pour le 23, la croix et l’escalier donnent tous deux un cube. En réponse unique, demander quel assemblage échoue.
- Pour le 44, les cercles localisent trois foyers. Leur taille ne représente pas les populations.
