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

## Règles propres à cette reprise
- Garde **id, titre, matière, classes, notions (`mots`) et identifiants de zones** du catalogue. Ne changent que l'image, les coordonnées et, si besoin, les définitions. La hauteur de l'image reste celle de l'image actuelle.
- Crédit : `{licence: "CC0", auteur: "SoccaQuiz", fichier: ""}`.
- Un schéma que tu ne peux pas réussir proprement : ne le livre pas, et explique pourquoi dans `A-REPRENDRE.md`.
- Traite les 10 sans demander de confirmation, par paquets de 4 au plus. Termine chaque réponse par l'état (`fait` / `raté` pour chaque id), puis par `▶ Suite : écris « continue »`. Après « continue », reprends là où tu t'étais arrêté.

## Style (celui des 51 illustrations déjà validées)
- Dessin réaliste, comme une illustration de manuel scolaire ou d'encyclopédie : volumes, ombres douces, matières crédibles (métal, végétal, tissu, eau, peau…), proportions et couleurs justes.
- Lisible en petit : sur téléphone, l'image fait au plus 360 px de haut. Chaque élément interrogé se distingue nettement de ce qui l'entoure. Fond blanc ou très clair et uni, jamais chargé.
- **AUCUN TEXTE** : ni lettre, ni chiffre, ni légende, ni flèche numérotée, ni logo. Seule exception : les lettres des points de géométrie.
- Exactitude scientifique et technique, conventions françaises : circulation à droite, signalisation et équipements français, phases de la Lune vues depuis la France, programmes de l'Éducation nationale, droit français en vigueur.
- Aucune personne réelle identifiable, aucune marque, aucun personnage connu. Tu dessines toi-même, sans copier d'œuvre existante. Licence CC0.

## Zones
- Format : `[id, nom, définition, x %, y %, r %]`. x et y donnent le centre, en % de la largeur et de la hauteur. r est un rayon en % de la **largeur**, entre 2,5 et 9.
- Un 7ᵉ champ facultatif `[[x, y, r], …]` donne les autres endroits d'une même zone.
- Chaque cercle tombe au centre de l'élément nommé, sans déborder sur un autre. Les cercles ne se chevauchent pas et ne sortent pas de l'image.
- Définition : 140 caractères au plus, sans le nom de l'élément.

## Image
1000 px de large, entre 500 et 800 px de haut, en WebP de 150 Ko au plus.

## Avant de déposer
Vérifie chaque image une par une : aucun texte, chaque zone sur le bon élément, conventions françaises respectées, lisible une fois réduite à 360 px de haut.

## Livraison
Branche `lot/schemas-009`, dossier `echanges/schemas/009/` :
- `lot009.json` : tableau au format de `lot-reprise-illustrations.json` (`source`, `rotation: 0`, `largeur: 1000`) ;
- `images/<id>.webp` ;
- `A-REPRENDRE.md` : ce qui reste, et tes réserves (scientifiques, réglementaires).

Ne touche ni à `docs/` ni à `main`. Claude intègre, vérifie l'aperçu, ouvre une PR, et Yan valide.
