# Prompt — schémas, lot 009 : reprise des 10 illustrations refusées

Tu reprends les **10 illustrations** que ta consolidation « SoccaQuiz-illustrations-validees » a laissées dans `A-REPRENDRE.md`. Les 51 autres sont intégrées : catalogue **v17**, PR #109 fusionnée le 12 déc. 2026. Dans le catalogue, ces 10 schémas sont encore dans leur ancienne version plate.

## À lire d'abord
- Le catalogue actuel (zones, classes et notions à garder) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/docs/illustrations/index.json
- Le format attendu, celui de ta consolidation intégrée telle quelle : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/outils/visuels/lot-reprise-illustrations.json
- Les règles de dépôt : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/echanges/README.md (section « Schémas illustrés »)

## Les 10 schémas et ce qu'il faut corriger
| id | Identifiants de zones (à garder) | Défaut à corriger |
|---|---|---|
| `eclairage-public-composants` | armoire, cable, massif, mat, luminaire | Câble bien visible dans son fourreau jusqu'au massif (coupe technique nette), armoire sans inscriptions. |
| `epci-fiscalite-propre-formes` | cc, ca, cu, metropole | Les 4 statuts doivent se distinguer sans texte (taille de population croissante, nombre de communes, pictos de compétences…). Si c'est impossible, dis-le : le schéma sera retiré au profit d'un exercice textuel. |
| `eau-changements-etat` | fusion, solidification, vaporisation, liquefaction | La vapeur d'eau est invisible : ne pas la dessiner comme un brouillard de gouttelettes. Montrer de l'eau qui bout avec des bulles, de l'espace « vide » au-dessus, puis une condensation sur une paroi froide. |
| `erp-cheminement-acces` | cheminement, rampe, main-courante, palier, porte | Palier de repos horizontal bien visible et main courante continue des deux côtés, prolongée en haut et en bas. |
| `loi-etapes-ordinaires` | initiative, parlement, promulgation, publication | Promulgation = le Président de la République qui signe le décret de promulgation (pas une enveloppe scellée). Publication = le Journal officiel, sans texte lisible. |
| `mitose-quatre-temps` | prophase, metaphase, anaphase, telophase | Télophase : un seul centre de zone sans ambiguïté (pas de coordonnées alternatives), sur la cellule qui se divise en deux. |
| `rue-profil-usages` | trottoir, piste, chausse, plantation | Trottoir : un centre principal clair. Une alternative est permise s'il y a deux trottoirs, dans le 7ᵉ champ. Circulation à droite, conventions françaises. |
| `bruit-travail-source-protection` | source-bruit, collective, exposition, individuelle | Un agent au travail qui **porte** son casque antibruit, plutôt qu'une oreille isolée. Protection collective (capotage, écran) visible entre la source et l'agent. |
| `etat-territorial-et-collectivites` | etat, prefet, collectivite, competences | Distinguer la déconcentration (État → préfet, lien hiérarchique) et la libre administration (collectivité élue, lien de contrôle de légalité en pointillés, pas de hiérarchie). |
| `reseau-unitaire-deversoir-principe` | amont, seuil, station, derivation | Hydraulique cohérente : niveau amont qui monte au-dessus du seuil par temps de pluie, surverse vers le milieu naturel (dérivation), débit de temps sec vers la station. |

## Règles
- Garder **id, titre, matière, classes, notions (`mots`) et identifiants de zones** du catalogue. Ne changent que l'image, les coordonnées et, si besoin, les définitions (140 caractères au plus, sans la réponse).
- Images en WebP 1000 × 650 px, 150 Ko au plus chacune, **sans texte lisible**, sans cercles dessinés, dessin original (CC0, auteur « SoccaQuiz », `credit.fichier` = `""`).
- Zones : `[id, nom, définition, x %, y %, r %]`, avec un 7ᵉ champ facultatif `[[x, y, r], …]` pour les autres points de la même zone. Aucun chevauchement, aucun débordement, rayon ≥ 3 %.
- Un schéma que tu ne peux pas réussir proprement : ne le livre pas, explique pourquoi dans `A-REPRENDRE.md`.

## Livraison
Branche `lot/schemas-009`, dossier `echanges/schemas/009/` :
- `lot009.json` : tableau au format de `lot-reprise-illustrations.json` (`source`, `rotation: 0`, `largeur: 1000`) ;
- `images/<id>.webp` ;
- `A-REPRENDRE.md` : ce qui reste, et tes réserves (scientifiques, réglementaires).

Ne touche ni à `docs/` ni à `main`. Claude intègre, vérifie l'aperçu, ouvre une PR, et Yan valide.
