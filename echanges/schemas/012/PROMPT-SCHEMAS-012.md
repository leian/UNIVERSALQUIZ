# Prompt — schémas, lot 012 : programme de 4e (en 3 phases, sans t'interrompre)

Tu travailles pour SoccaQuiz, un site de quiz de révision pour enfants. Il te faut des **schémas illustrés de 4e** en physique-chimie, SVT, maths, histoire et géographie. Chaque schéma porte des pastilles (zones) que l'enfant touche pour répondre.

Le travail se fait en **3 phases**. Yan valide entre chaque phase. À l'intérieur d'une phase, tu ne demandes **jamais** de confirmation.

## Règle anti-interruption (la plus importante)
1. Tu tiens un fichier d'état `echanges/schemas/012/SUIVI.md` : phase en cours, liste des schémas avec leur statut (`à faire` / `fait` / `raté` / `retiré`) et le prochain à traiter.
2. Chaque réponse traite **un paquet de 4 schémas au plus**. Elle se termine **toujours** par le bloc `SUIVI.md` complet et à jour, puis par la ligne exacte : `▶ Suite : écris « continue »`.
3. Quand Yan écrit « continue », ou si tu es coupé, tu repars du `SUIVI.md`, sans rien redemander ni refaire ce qui est `fait`.
4. Pas de questions pendant une phase : un doute va dans la colonne « Réserves » du suivi, et tu avances.
5. Si tu ne peux pas écrire sur Git, livre à chaque paquet un zip `lot012-paquet-NN.zip` (images + JSON du paquet + `SUIVI.md`) : Yan le déposera.

## À lire d'abord
- Le catalogue actuel (v19, 194 schémas) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/docs/illustrations/index.json
- Le format attendu : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/outils/visuels/lot-reprise-illustrations.json
- Les règles de dépôt : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/echanges/README.md (section « Schémas illustrés »)

**Déjà au catalogue pour la 4e, à ne pas refaire** (même sujet sous un autre nom compris) : volcan, coeur-et-circulation, oeil, oreille, reflexion-miroir-plan, triangle-rect-angle, circuit-pile-resistance, dorsale-oceanique-divergence, translation-vecteurs, microscope-optique-elements. Ne refais pas non plus les schémas de 6e (lot 010) et de 5e (lot 011), déjà dans le catalogue : vérifie chaque idée dans `index.json`.

## Phase 1 — Le tableau (puis tu t'arrêtes pour la validation de Yan)
Dresse un tableau large, **40 à 60 schémas nouveaux**, couvrant le programme officiel de 4e (cycle 4) :
- physique-chimie : atomes et molécules (modèles), transformations chimiques (réactifs, produits, combustions), masse volumique, lois de l'électricité (tension, intensité, mesures au multimètre, circuits), lumière (vitesse, couleurs, lentilles simples), son (fréquence, propagation, audition), mouvements et vitesses ;
- SVT : reproduction sexuée chez l'humain (appareils reproducteurs, puberté, fécondation), système nerveux (réflexe, cerveau, neurones), digestion et microbiote, géologie interne (séismes, plaques, volcanisme), génétique d'introduction (cellule, chromosomes), écosystèmes et activités humaines ;
- technologie : objets et systèmes (chaîne d'énergie et d'information, capteurs, actionneurs, transmission de mouvement) quand ils se montrent sans texte ;
- maths : puissances représentées, théorème de Pythagore (triangle rectangle, carrés sur les côtés), translation, triangles semblables, cosinus d'un angle, proportionnalité et graphiques, calcul littéral par les aires, pyramides et cônes, sections de solides, statistiques et probabilités ;
- histoire : le XVIIIe siècle (Lumières, expansions, traite atlantique, économie de plantation), la Révolution française et l'Empire, le XIXe siècle (révolution industrielle, usine, chemin de fer, urbanisation, conquêtes coloniales), la société française au XIXe siècle (République, école, droit de vote) ;
- géographie : l'urbanisation du monde (métropoles, mégapoles, villes de pays pauvres et riches), les mobilités humaines transnationales, les espaces transformés par la mondialisation (ports, mers et océans, flux de marchandises, réseaux).

Colonnes : `n°` · `id` (minuscules et tirets) · `titre` · `matiere` (sciences, maths, histoire, geographie) · `classes` (`["4e"]`, avec `"5e"` ou `"3e"` si c'est utile) · `mots` (3 à 5 notions du programme) · `zones` (3 à 6 identifiants : ce que l'enfant touche) · `pourquoi c'est utile en image`.
Écarte ce qui ne se montre pas sans texte : dis-le dans une ligne « écartés ». Ajoute le tableau à `SUIVI.md` (statut `à faire`), puis arrête-toi et écris : `Phase 1 terminée : valide, retire ou modifie des lignes, puis écris « phase 2 ».`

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

## Phase 2 — Les images (sans t'interrompre)
Pour chaque ligne validée, dans l'ordre du tableau, par paquets de 4 :
- une image qui suit les sections Style, Zones et Image ci-dessus ;
- une entrée JSON au format de `lot-reprise-illustrations.json` : `id, titre, matiere, classes, mots, source: "<id>.webp", rotation: 0, largeur: 1000, credit: {licence: "CC0", auteur: "SoccaQuiz", fichier: ""}, zones` ;
- la vérification « Avant de déposer », image par image, avant de passer à la suivante. Une image ratée est marquée `raté` dans le suivi, avec la raison, et tu continues.

À la fin du dernier paquet, écris : `Phase 2 terminée : valide les images, puis écris « phase 3 ».`

## Phase 3 — Le bilan et les reprises
Écris `BILAN.md` : un tableau `id · statut · défaut constaté · correction prévue`, avec les images `raté` et celles que Yan a refusées. Reprends ensuite ces images avec la même règle des paquets de 4 et du `SUIVI.md`. Ce qui reste impossible passe en `retiré` dans `A-REPRENDRE.md`, avec la raison.

## Livraison
Branche `lot/schemas-012`, dossier `echanges/schemas/012/` : `lot012.json` (toutes les entrées réussies), `images/<id>.webp`, `SUIVI.md`, `BILAN.md`, `A-REPRENDRE.md`. Ne touche ni à `docs/` ni à `main`. Claude intègre, vérifie l'aperçu des zones, ouvre une PR, et Yan valide.

**Commence maintenant par la phase 1.**
