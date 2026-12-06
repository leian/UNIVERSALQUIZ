# Guide de test : schémas, légendes et contrôles (6 déc. 2026)

Pour Yan, sur téléphone, sans rien installer. Durée : 15 à 20 minutes. On teste ce qui a changé ces deux derniers jours :

- les **schémas illustrés** : catalogue v16, 94 schémas, dont les **8 nouveaux** du lot 8 (PR #36) et l'**oreille** et le **squelette** remplacés (PR #43) ;
- les exercices **Z** (toucher la bonne partie d'un schéma) et **E** (placer des étiquettes) ;
- les **contrôles de langue SQLQ** (153 règles depuis le lot 011), qui observent sans jamais rien bloquer ni réécrire, et leur **mode test** (encadré visible avec le compte test seulement).

Les 3 quiz ci-dessous sont prêts à coller : pas besoin d'IA ni de photo, et ils couvrent les 10 schémas à essayer en priorité. Ils ont été vérifiés sur le vrai code : aucun exercice retiré, 9, 8 et 8 questions.

## 1. Créer les quiz de test (une fois par quiz)

1. Sur ce téléphone, ouvre ce guide et **copie** le bloc du quiz 1 (appui long sur le texte, « Tout sélectionner », « Copier »).
2. Ouvre l'**espace parent du compte test** (icône SoccaQuiz « parent » de l'écran d'accueil, ou app.soccaquiz.fr/parent), choisis l'enfant de test, puis touche **« Créer un quiz »**.
3. Descends jusqu'à l'étape 3 et touche **« 📥 Coller et créer le quiz »**.
   Si le téléphone refuse de lire le presse-papiers : ouvre **« Ça ne marche pas ? »**, colle dans le cadre (appui long, « Coller »), puis touche **« Créer le quiz »**.
4. Attends le bouton doré **« ▶ Jouer au quiz »**, et touche-le.
5. Recommence avec les quiz 2 et 3.

Pas besoin de cocher « Quiz plus illustré » : cette case ne sert qu'à demander des schémas à l'IA. Ici, ils sont déjà écrits dans le texte.

### Quiz 1 : oreille et squelette (les 2 schémas remplacés)

```
T|Test schémas : oreille et squelette|Les 2 schémas remplacés|sciences|👂|🦴
## Oreille|👂
F|oreille|bibli:oreille
Z|Touche le tympan.|tympan|Le tympan est la fine membrane au fond du conduit auditif.|sch=oreille
Z|Touche la cochlée.|cochlee|La cochlée, en forme d’escargot, transforme les vibrations en message nerveux.|sch=oreille
E|Place les étiquettes sur l’oreille.|pavillon=Pavillon|conduit-auditif=Conduit auditif|osselets=Osselets|cochlee=Cochlée|Le son passe du pavillon au conduit, au tympan, aux osselets puis à la cochlée.|sch=oreille
Q|Quel organe de l’oreille capte les sons en premier ?|Le pavillon|La cochlée|Les osselets|Le pavillon est la partie visible de l’oreille.
Q|Où se trouve le tympan ?|En 1950|En 1900|En 2000|Question volontairement mal posée, pour tester les contrôles.
## Squelette|🦴
F|squelette|bibli:squelette
Z|Touche le fémur.|femur|Le fémur est l’os de la cuisse, le plus long du corps.|sch=squelette
Z|Touche la cage thoracique.|cage-thoracique|La cage thoracique protège le cœur et les poumons.|sch=squelette
E|Place les étiquettes sur le squelette.|crane=Crâne|colonne-vertebrale=Colonne vertébrale|humerus=Humérus|femur=Fémur|Le crâne protège le cerveau, la colonne soutient le corps.|sch=squelette
V|Le crâne protège le cerveau.|V|Le crâne est une boîte osseuse autour du cerveau.
```

### Quiz 2 : quarts, diagramme, diffraction, miroir (4 nouveaux)

```
T|Test schémas : maths et physique|4 nouveaux schémas|sciences|📐|🔦
## Quarts|🍕
F|quarts|bibli:fraction-surface-quarts
Z|Touche la surface coloriée aux trois quarts.|trois-quarts|Trois parts sur quatre sont coloriées.|sch=quarts
E|Place les étiquettes sur les surfaces.|un-quart=1/4|deux-quarts=2/4|quatre-quarts=4/4|Le dénominateur 4 indique 4 parts égales.|sch=quarts
## Diagramme|📊
F|barres|bibli:diagramme-barres-effectifs
Z|Touche la barre la plus haute.|plus-grand|La barre la plus haute a le plus grand effectif.|sch=barres
E|Place les étiquettes sur le diagramme.|categories=Catégories|effectifs=Effectifs|plus-petit=Plus petit effectif|L’axe vertical donne les effectifs.|sch=barres
## Lumière|🔦
F|diffraction|bibli:diffraction-laser-fente
Z|Touche la fente.|fente|La lumière du laser passe par une fente très fine.|sch=diffraction
E|Place les étiquettes sur l’expérience.|faisceau=Faisceau|ecran=Écran|tache=Tache centrale|La tache centrale est plus large que les autres.|sch=diffraction
F|miroir|bibli:reflexion-miroir-plan
Z|Touche la normale.|normale|La normale est perpendiculaire au miroir.|sch=miroir
E|Place les étiquettes sur la réflexion.|incident=Rayon incident|reflechi=Rayon réfléchi|miroir=Miroir|L’angle de réflexion est égal à l’angle d’incidence.|sch=miroir
```

### Quiz 3 : bassin, compost, DUERP, état civil (4 nouveaux, adultes)

```
T|Test schémas : collectivités|4 nouveaux schémas adultes|autre|🏛️|📋
## Eau|💧
F|bassin|bibli:bassin-pluvial-retention
Z|Touche l’organe de régulation.|regulation|Il limite le débit rendu au réseau.|sch=bassin
E|Place les étiquettes sur le bassin.|arrivee=Arrivée des eaux|stockage=Volume de rétention|surverse=Surverse|La surverse évacue le trop-plein.|sch=bassin
## Déchets|♻️
F|compost|bibli:compostage-matiere-organique
Z|Touche le compost mûr.|compost|Le compost mûr est le produit final.|sch=compost
E|Place les étiquettes sur le compostage.|apports=Apports|melange=Mélange|decomposition=Décomposition|Les micro-organismes décomposent la matière.|sch=compost
## Prévention|🦺
F|duerp|bibli:duerp-evaluer-risques
Z|Touche l’évaluation des risques.|evaluation|On estime la gravité et la fréquence.|sch=duerp
E|Place les étiquettes sur la démarche.|unite=Unité de travail|reperage=Repérage|prevention=Prévention|Le DUERP aboutit à des actions de prévention.|sch=duerp
## État civil|📜
F|naissance|bibli:etat-civil-acte-naissance
Z|Touche l’officier de l’état civil.|officier|Il rédige l’acte de naissance.|sch=naissance
E|Place les étiquettes sur l’acte de naissance.|declarant=Déclarant|acte=Acte de naissance|delivrance=Délivrance|L’acte est ensuite délivré en copie ou en extrait.|sch=naissance
```

## 2. Quoi vérifier en jouant

Pour chaque schéma :

- **L'image s'affiche en entier**, nette, sans être coupée, sans texte qui déborde, et assez grande sur l'écran du téléphone.
- **Oreille et squelette** : les pastilles sont **vides** (plus aucun numéro), et chaque trait mène au bon organe.
- **Z (toucher)** : toucher la bonne zone donne « juste », toucher à côté donne « faux ». Essaie aussi de toucher juste au bord de la pastille : la zone doit rester facile à atteindre avec le doigt.
- **E (étiquettes)** : chaque étiquette se pose sur sa pastille, peut être reprise, et la correction montre les bonnes places.
- **Niveaux** : rejoue un quiz en 🌱 Facile (légendes « photo flash », puis 2 étiquettes) et en 🌳 Costaud (le schéma se cache).
- **Les termes et les conventions** sont justes : sens des rayons du miroir, quarts bien partagés, étapes dans le bon ordre.
- Sur l'écran de fin, rien d'anormal dans les explications.

## 3. Les contrôles de langue (SQLQ)

Le quiz 1 contient une question **volontairement mal posée** : « Où se trouve le tympan ? », avec des dates pour réponses. Le contrôle doit la repérer (règle nat-002 : « où » attend un lieu, pas une date). Les quiz 2 et 3 ne doivent produire aucun constat.

**Les familles ne voient jamais ces constats** : les contrôles ne font qu'observer. Pour les voir, il faut faire le test avec le **compte test** (soccaquiz.test@gmail.com) :

- Une fois la PR 46 (mode test) fusionnée, sous le message « Le quiz est prêt », un encadré **« 🧪 Mode test : contrôles de langue »** liste les constats : numéro de la question, règle, gravité (🔴 bloquant, 🟠 à revoir, 🔵 info) et énoncé.
- Quiz 1 : **1 constat** attendu, 🟠 nat-002 sur « Où se trouve le tympan ? ». Quiz 2 et 3 : « Aucun constat ».
- Vérifie aussi que la création n'est **ni bloquée ni modifiée** : le quiz 1 garde ses 9 questions, la question fautive comprise.
- Avec un autre compte, l'encadré ne doit **pas** apparaître : c'est voulu.

## 4. Signaler une anomalie

Pour chaque problème, envoie dans le fil du projet :

1. une **capture d'écran** ;
2. le **quiz** (1, 2 ou 3) et le **schéma** concerné ;
3. **ce que tu as fait** (zone touchée, étiquette posée, niveau) et ce que tu attendais ;
4. le **téléphone et le navigateur** (par ex. Pixel 7, Chrome).

Pour une erreur dans une question pendant le jeu, le bouton **« Signaler une erreur »** marche aussi : elle arrive dans ton espace parent, onglet Résultats.

## 5. Après le test

Espace parent, onglet **Quiz** : touche **« Supprimer »** sur les 3 quiz de test, pour qu'ils ne restent pas sur le site de l'enfant.
