# Prompt — illustrations, lot 017 : français, contes et récits (en 3 phases, sans t'interrompre)

Tu travailles pour SoccaQuiz, un site de quiz de révision pour enfants. En français, les quiz n'ont encore **aucune image** : un quiz sur le conte merveilleux a 0 question illustrée. Il te faut deux sortes d'images, de la maternelle à la 3e :

1. **Des illustrations sans zones** (`type: "illustration"`) : un personnage, un lieu ou un objet typique des contes et des récits étudiés en classe. Le site pose tout seul l'image au-dessus d'une question qui **nomme** ce personnage ou ce lieu (par exemple « Que veut manger l'ogre ? »). Il lit pour cela les **mots déclencheurs** (`mots`) de l'entrée.
2. **Quelques schémas avec zones** pour le français : l'enfant touche une pastille pour répondre (étapes d'un récit, personnages d'un schéma actantiel, temps sur une ligne du temps…).

Le travail se fait en **3 phases**. Yan valide entre chaque phase. À l'intérieur d'une phase, tu ne demandes **jamais** de confirmation.

## Règle anti-interruption (la plus importante)
1. Tu tiens un fichier d'état `echanges/schemas/017/SUIVI.md` : phase en cours, liste des images avec leur statut (`à faire` / `fait` / `raté` / `retiré`) et la prochaine à traiter.
2. Chaque réponse traite **un paquet de 4 images au plus**. Elle se termine **toujours** par le bloc `SUIVI.md` complet et à jour, puis par la ligne exacte : `▶ Suite : écris « continue »`.
3. Quand Yan écrit « continue », ou si tu es coupé, tu repars du `SUIVI.md`, sans rien redemander ni refaire ce qui est `fait`.
4. Pas de questions pendant une phase : un doute va dans la colonne « Réserves » du suivi, et tu avances.
5. Si tu ne peux pas écrire sur Git, livre à chaque paquet un zip `lot017-paquet-NN.zip` (images + JSON du paquet + `SUIVI.md`) : Yan le déposera.

## À lire d'abord
- Le catalogue actuel : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/docs/illustrations/index.json (aucune entrée en `francais` pour l'instant : vérifie quand même chaque idée).
- Le format d'une entrée (schéma avec zones) : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/outils/visuels/lot016.json
- Les règles de dépôt : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/echanges/README.md (section « Schémas illustrés »)

## Phase 1 — Le tableau (puis tu t'arrêtes pour la validation de Yan)
Dresse un tableau de **40 à 50 images nouvelles** :
- **30 à 40 illustrations sans zones** : personnages et lieux des contes traditionnels et des récits du programme (maternelle, cycle 2, cycle 3, 6e « Le monstre, aux limites de l'humain », 5e « Héros, héroïnes et héroïsmes », récits d'aventure, Antiquité étudiée en 6e). Pistes : l'ogre, la sorcière, la fée, le loup, le dragon, le géant, la Bête, Barbe-Bleue, le Petit Poucet (petit garçon et ses bottes de sept lieues), le prince, la princesse, le roi, la reine, le chevalier, le lutin, la marâtre, le château, la forêt sombre, la chaumière, la tour, la grotte, le palais, la clé ensanglantée, la baguette magique, le miroir magique, la citrouille-carrosse, la pantoufle de verre, le haricot géant, la lampe merveilleuse, le cyclope, le Minotaure et son labyrinthe, Ulysse sur son navire, le cheval de Troie, la Méduse, le héros de roman d'aventure (pirate, île au trésor)…
- **8 à 12 schémas avec zones**, qui se montrent **sans aucun texte** : étapes du schéma narratif dans un conte dessiné (situation initiale, élément perturbateur, péripéties, élément de résolution, situation finale), schéma actantiel en images (héros, objet de la quête, opposant, adjuvant), ligne du temps passé / présent / futur, groupes de la phrase représentés par des formes, carte d'un voyage de héros, plan d'un château de conte…

Colonnes : `n°` · `id` (minuscules et tirets) · `titre` (le nom du personnage ou du lieu, avec article : « L'ogre ») · `type` (`illustration` ou `schéma`) · `classes` (`["PS","MS","GS","CP","CE1","CE2","CM1","CM2","6e","5e"]` selon l'âge) · `mots` · `zones` (schémas seulement, 3 à 6 identifiants) · `pourquoi c'est utile en image`.

**Les mots déclencheurs (`mots`) d'une illustration** — c'est ce qui fait marcher la pose automatique :
- au moins **2** mots ou expressions de 4 lettres ou plus, en minuscules, tels qu'ils apparaissent dans une question : le nom et ses formes courantes (`"ogre"`, `"ogres"`, `"ogresse"`), les surnoms (`"barbe-bleue"`, `"barbe bleue"`) ;
- jamais un mot trop général qui apparaîtrait dans des questions sans rapport (pas `"conte"`, `"histoire"`, `"personnage"`, `"magique"` seul) ;
- jamais un mot qui est souvent **la réponse** (le site écarte l'image quand le mot est dans la réponse, mais un bon déclencheur est un mot de la question).

Écarte ce qui ne se montre pas sans texte ou ce qui imiterait un film, un dessin animé ou un album connu : dis-le dans une ligne « écartés ». Ajoute le tableau à `SUIVI.md` (statut `à faire`), puis arrête-toi et écris : `Phase 1 terminée : valide, retire ou modifie des lignes, puis écris « phase 2 ».`

## Style
- Illustration de livre de contes pour enfants, réaliste et chaleureuse : volumes, ombres douces, couleurs franches. Un ogre ou une sorcière peut impressionner un peu, jamais faire vraiment peur ni montrer de sang (la clé de Barbe-Bleue : une petite tache sombre suffit).
- **Une seule figure centrale**, entière, sur un fond blanc ou très clair et uni. Lisible en petit : sur téléphone, l'image fait au plus 220 px de haut pour une illustration, 360 px pour un schéma.
- **AUCUN TEXTE** : ni lettre, ni chiffre, ni légende, ni bulle, ni logo.
- **Jamais un personnage d'une œuvre protégée** (film, dessin animé, album récent, jeu vidéo) ni son allure reconnaissable : pas de robe bleue et jaune de princesse de dessin animé, pas d'ogre vert, pas de chat du film *Flow*. Les personnages des contes traditionnels (Perrault, Grimm, Andersen, *Les Mille et Une Nuits*, mythologie) sont libres : dessine ta propre version.
- Aucune personne réelle identifiable, aucune marque.

## Zones (schémas seulement)
- Format : `[id, nom, définition, x %, y %, r %]`. x et y donnent le centre, en % de la largeur et de la hauteur. r est un rayon en % de la **largeur**, entre 3,1 et 9.
- Chaque cercle tombe au centre de l'élément nommé, sans déborder sur un autre. Les cercles ne se chevauchent pas et ne sortent pas de l'image.
- Définition : 140 caractères au plus, sans le nom de l'élément.

## Image
1000 px de large, entre 500 et 800 px de haut, en WebP de 150 Ko au plus.

## Phase 2 — Les images (sans t'interrompre)
Pour chaque ligne validée, dans l'ordre du tableau, par paquets de 4 :
- une image qui suit les sections Style, Zones et Image ;
- une entrée JSON :
  - illustration : `id, titre, matiere: "francais", classes, mots, type: "illustration", source: "<id>.webp", rotation: 0, largeur: 1000, credit: {licence: "CC BY-NC 4.0", auteur: "SoccaQuiz (leian)", fichier: ""}, zones: []` ;
  - schéma : les mêmes champs sans `type`, avec ses `zones` (format de `lot016.json`) ;
- la vérification, image par image, avant de passer à la suivante : aucun texte, une seule figure bien centrée, rien qui rappelle une œuvre protégée, zones sur le bon élément, lisible réduite à 220 px (illustration) ou 360 px (schéma). Une image ratée est marquée `raté` dans le suivi, avec la raison, et tu continues.

À la fin du dernier paquet, écris : `Phase 2 terminée : valide les images, puis écris « phase 3 ».`

## Phase 3 — Le bilan et les reprises
Écris `BILAN.md` : un tableau `id · statut · défaut constaté · correction prévue`, avec les images `raté` et celles que Yan a refusées. Reprends ensuite ces images avec la même règle des paquets de 4 et du `SUIVI.md`. Ce qui reste impossible passe en `retiré` dans `A-REPRENDRE.md`, avec la raison.

## Livraison
Branche `lot/schemas-017`, dossier `echanges/schemas/017/` : `lot017.json` (toutes les entrées réussies), `images/<id>.webp`, `SUIVI.md`, `BILAN.md`, `A-REPRENDRE.md`. Ne touche ni à `docs/` ni à `main`. Claude intègre, vérifie les images et les mots déclencheurs sur de vrais quiz, ouvre une PR, et Yan valide.

**Commence maintenant par la phase 1.**
