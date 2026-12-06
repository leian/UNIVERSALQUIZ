# Retour de Claude : schémas du lot 02 reconstruit (6 déc. 2026)

Contrôle des 5 dessins reconstruits par ChatGPT (`SoccaQuiz-lot-02-reconstruit.zip` : 5 SVG, 5 JSON, `README.md`, `sources.md`), comparés aux versions en service. Branche `schemas/lot-02-reconstruit`, rien n'est fusionné sans l'accord de Yan.

## 1. Catalogue actuel (`main`)

- `docs/illustrations/index.json` : **v 15, 94 entrées**, aucun identifiant en double.
- Les 5 identifiants existent déjà : `coeur-et-circulation`, `oeil`, `oreille`, `squelette`, `dent` (SVG de 300 × 200, 5 pastilles de rayon 18, `id` sur la pastille, sans texte).

## 2. Recherche des fichiers originaux

- Les 5 SVG en service sont **les originaux** : ajoutés par le commit `14e89e77` du 2 déc. 2026 (« 10 schémas de sciences »), jamais modifiés depuis.
- Mêmes fichiers, octet pour octet, sur `main`, `schemas/candidats-lots-01-03-a-07`, `schemas/candidats-lot-08` et `schemas-lot-08`. Aucun dossier `echanges/schemas/002/` sur aucune branche.
- Attention au nom : dans le dépôt, « lot 2 » désigne `outils/visuels/lot2.json` (17 visuels lycée et FPT du 5 déc.), sans lien avec ces 5 dessins de sciences.
- Rien n'était donc perdu. Le ZIP propose **d'autres dessins**, pas une restauration.

## 3. Comparaison

| Schéma | Version actuelle | Version reconstruite | Décision |
| --- | --- | --- | --- |
| coeur-et-circulation | Juste (sens des flèches, sang rouge et bleu). Poumons, cœur et silhouette humaine faciles à reconnaître. Pastilles à côté des organes. | Double circulation juste (cœur droit en bleu à gauche de l'image), mais les pastilles 1, 2 et 3 sont **posées sur** les poumons, le cœur et les organes et en cachent la moitié. Les « organes » sont une forme en amande qu'on ne reconnaît pas. | **1. Conserver l'actuelle** |
| oeil | Simplifié mais juste : rétine contre la paroi interne, iris devant le cristallin. | Plus détaillé (sclérotique, choroïde), mais **erreur anatomique** : la rétine (trait rouge) est dessinée entre la sclérotique et la choroïde, à l'extérieur. Elle doit être la couche la plus interne. | **1. Conserver l'actuelle** (voir demande 1 à ChatGPT) |
| oreille | Osselets en zigzag flottant au-dessus du conduit, sans caisse du tympan. Le trait des osselets s'arrête 6 unités au-dessus du zigzag. Trompe d'Eustache isolée. | Anatomie plus juste : caisse du tympan qui contient la chaîne des osselets, trompe reliée à la caisse, cochlée, canaux semi-circulaires, nerf. Chaque trait arrive sur sa structure. | **3. Corriger puis adopter** |
| squelette | **Ambiguïté** : le trait de la cage thoracique traverse l'humérus en (180, 83), à 3 unités du bout du trait de l'humérus. On ne sait pas laquelle des deux pastilles vise les côtes. Mains et pieds en simples traits. | Côtes, clavicules, sternum, vertèbres, coudes, genoux, mains et pieds. Chaque trait arrive sur une structure sans ambiguïté. Deux traits passent sur un avant-bras ou un bras, sans approcher une autre cible. | **3. Corriger puis adopter** |
| dent | Juste et nette : émail, dentine, pulpe et canaux, gencive, racines dans l'os. | Juste aussi (pulpe prolongée dans les deux racines, vaisseaux), mais rien de plus pour l'élève. Racines presque soudées. | **1. Conserver l'actuelle** |

Critères communs aux 5 dessins reconstruits :
- **Numéros 1 à 5 écrits dans les pastilles** (`<text>`). Aucun des 94 schémas du catalogue n'a de texte. Ces numéros gênent le légendage : les étiquettes du moteur sont numérotées dans un ordre tiré au hasard, et la pastille posée par le moteur cache le numéro. En plus, les numéros sont fixes d'un quiz à l'autre (1 = cornée…). Ils ne donnent pas la réponse, mais ils ne servent à rien et peuvent tromper. **Retirés** des deux dessins retenus.
- Les JSON reconstruits **raccourcissent les définitions** et retirent des mots-clés (`double circulation`, `vaisseaux sanguins`, `vertèbres`). Les entrées du catalogue sont **gardées telles quelles** : seuls les SVG changent.
- Les classes sont identiques. Il n'y a ni dépendance externe, ni adresse, ni script.

## 4. Corrections techniques effectuées

Sur `oreille.svg` et `squelette.svg` (outil `/tmp/scripts/corriger.py`, hors dépôt) :
- `<g id="…"><circle/><text>N</text></g>` remplacé par `<circle id="…" r="18" fill="#fffaf0" stroke="#465b55" stroke-width="2"/>`, comme le reste du catalogue.
- Traits de rappel à la couleur et à l'épaisseur du catalogue (`#465b55`, 2).
- Dessin, positions et identifiants inchangés.
- `index.json` : `v` 15 → 16 (deux dessins changés). Le nombre d'entrées, les zones, les définitions et les mots ne changent pas.

Compatibilité : un quiz déjà créé garde le SVG recopié à sa création, donc il ne change pas. Les nouveaux quiz prennent le nouveau dessin. Les identifiants sont inchangés, donc les lignes Z et E existantes restent valables.

## 5. Contrôles indépendants (annonces de ChatGPT vérifiées)

| Contrôle | Résultat |
| --- | --- |
| XML valide (10 SVG) | OK |
| Tailles annoncées (2809, 2321, 2234, 2719, 6787 caractères) | Exactes |
| « 5 zones de diamètre 36, IDs concordants » | Exact pour les 5 |
| Balises et attributs admis par `svgPropre_` et `svgSur` | OK. Le `<text>` est admis, mais aucun autre schéma n'en a. |
| Taille sous la limite de `svgPropre_` (12 000) | OK (squelette retenu : 6 514) |
| Pastilles dans le cadre, sans chevauchement (écart minimal entre bords) | Oreille 39 unités, squelette 21 unités (contre 27 et 15 pour les versions actuelles) |
| Dépendance externe | Aucune |
| Licence | Voir § 9 |

## 6. Tests Playwright (exécutés le 6 déc. 2026)

Nouveau scénario `Schéma <id> : 5 zones, voisines, hors zone, légendes complète et partielle` dans `tests/playwright/recette.spec.cjs`, une fois par schéma, sur **ordinateur (1280 × 720) et Pixel 7 tactile (412 × 839)**. Le quiz est créé par la vraie page Ajouter (`bibli:<id>`, contrôle serveur compris) avec 3 Z, 1 E complet et 1 E partiel, puis joué en entier sur le site de l'enfant.

Ce qui est vérifié à chaque question :
- schéma affiché, aucun `<text>` avant la réponse ;
- chaque zone active est bien l'élément touché en son centre (`elementFromPoint`, rien par-dessus) et mesure au moins 24 px (WCAG 2.2, 2.5.8).

Puis, selon la question :
- Z mauvaise réponse : toucher la zone la plus proche de la bonne, qui passe en rouge, la bonne en vert, correction affichée ;
- Z bonne réponse : vert, aucune zone rouge, correction affichée ;
- Z hors zone : toucher le point du schéma le plus loin de toutes les pastilles ne répond rien. On redimensionne ensuite en 360 × 740, 820 × 1180 et 1366 × 768 (schéma jamais plus large que l'écran, cibles libres et assez grandes), puis on donne la bonne réponse ;
- E complet : les 5 étiquettes posées une à une (toucher sur mobile), 5 pastilles vertes, correction affichée ;
- E partiel : les 3 autres zones sont neutres et un toucher dessus ne pose rien ; deux étiquettes inversées donnent 2 pastilles rouges et la correction ;
- score final 3/5 ; aucune erreur JavaScript (`pageerror`, console).

| Schéma | Ordinateur | Mobile | Plus petite cible (Pixel 7 / 360 px / ordinateur) |
| --- | --- | --- | --- |
| coeur-et-circulation | réussi | réussi | 41 / 34 / 60 px |
| oeil | réussi | réussi | 41 / 34 / 60 px |
| oreille (corrigé) | réussi | réussi | 41 / 34 / 60 px |
| squelette (corrigé) | réussi | réussi | 41 / 34 / 60 px |
| dent | réussi | réussi | 41 / 34 / 60 px |

**10 sur 10 réussis, 25 zones sur 25 posées et validées sur les deux appareils.** Les anciennes versions de l'oreille et du squelette passent aussi le scénario (4 sur 4) : leur défaut est visuel (traits), il ne gêne pas le toucher.

Non-régression :
- `node tests/test.mjs` : **tout est vert** (construction, faux Google, jeu dans Chrome, synchronisation de `schemas.txt`).
- Suite Playwright complète : **72 réussis, 2 échoués**. Les 2 échecs sont le même scénario « Bibliothèque locale » (ordinateur et mobile) : le titre « Les spécialités niçoises » est introuvable. Le scénario **échoue aussi sur `main` sans mes modifications** (vérifié), il n'a donc pas de lien avec ce lot. Le scénario existant « Schéma de la bibliothèque » (cellule animale) passe.

Non testé : vrai téléphone (seulement l'émulation Pixel 7), iPhone et Safari.

## 7. Anomalies restantes

- À 360 px de large, les cibles mesurent 34 px. C'est au-dessus du minimum de 24 px, mais sous les 44 px conseillés. C'est le cas de **tous** les dessins du catalogue (rayon 18 dans un cadre de 300), pas seulement de ce lot.
- Les 13 dessins SVG de sciences du 2 déc. n'ont pas de ligne dans `docs/illustrations/credits.html` (fichier fabriqué par `integrer-visuel.py`, qui ne connaît que les visuels-images). C'est sans conséquence juridique pour des dessins originaux, mais la traçabilité est incomplète.
- Scénario Playwright « Bibliothèque locale » en échec sur `main` (voir § 6).

## 8. Fichiers modifiés (branche `schemas/lot-02-reconstruit`)

- `docs/illustrations/oreille.svg`, `docs/illustrations/squelette.svg` (versions reconstruites corrigées)
- `docs/illustrations/index.json` (`v` 16 seulement)
- `tests/playwright/recette.spec.cjs` (scénario des 5 schémas)
- `connaissances/RETOUR-CLAUDE-SCHEMAS-LOT-02.md` (ce rapport), `CONTEXTE_PROJET.md`

Planche comparative (actuel, reconstruit, proposé) : `schemas-lot-02/comparaison-lot-02.png` dans les fichiers du projet.

PR : https://github.com/leian/UNIVERSALQUIZ/pull/43 (validée par Yan le 6 déc. 2026).

## 9. Licence

ChatGPT propose CC0 1.0 pour ses dessins et déclare n'avoir reproduit aucun visuel externe (sources consultées pour la vérification scientifique seulement : OpenStax, CC BY 4.0). Les dessins sont faits de formes géométriques simples et ne ressemblent à aucune planche connue. Rien n'indique un décalque, sans que ce soit prouvable. **CC0 est cohérent** avec les 69 « dessins originaux SoccaQuiz (CC0) » du catalogue. **Validé par Yan le 6 déc. 2026.**

## 10. Demandes à transmettre à ChatGPT

1. **Œil (facultatif)** : si une version plus détaillée est souhaitée, redessiner avec la rétine comme couche **la plus interne** (sclérotique dehors, choroïde, puis rétine contre l'humeur vitrée). Ne mettre aucun texte dans les pastilles.
2. **Règle pour tous les lots** : pastilles vides, sans numéro ni lettre (`<circle id="…">` seul, pas de `<g>` ni de `<text>`). Une pastille ne se pose jamais sur la structure qu'elle désigne : elle se place à côté, avec un trait de rappel qui finit **sur** la structure et ne croise pas le trait d'une autre pastille près de son extrémité.
3. Garder, dans les JSON, les définitions et mots-clés du catalogue quand l'identifiant existe déjà (pas de version raccourcie).
4. Le lot 2 est clos. Prochain envoi : lot 9, selon `echanges/README.md`.

## 11. Bilan chiffré

| | Nombre |
| --- | --- |
| Schémas examinés | 5 |
| Versions actuelles conservées | 3 (coeur-et-circulation, oeil, dent) |
| Remplacés tels quels | 0 |
| Remplacés après correction | 2 (oreille, squelette) |
| Versions reconstruites rejetées | 3 (coeur-et-circulation, oeil, dent) |
| Nouvelle version demandée à ChatGPT | 0 obligatoire (1 facultative : oeil) |
| Zones interactives validées par Playwright | 25 / 25, sur ordinateur et sur mobile |
| Entrées du catalogue | 94 (inchangé), v 16 |
