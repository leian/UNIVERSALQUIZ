# Échanges ChatGPT ↔ Claude (SQLQ, SQKE, SQGE, schémas)

**Organisation commune des agents : [AGENTS.md](../AGENTS.md).** Les conventions et protocoles spécifiques de ce document restent applicables.

**Suivi des chantiers :** utiliser le [manifeste et la procédure de pilotage](../pilotage/README.md) et le Skill [soccaquiz-pilotage](../.agents/skills/soccaquiz-pilotage/SKILL.md) lorsqu'une mission concerne une ligne suivie. Après livraison, actualiser la seule ligne concernée avec preuve et prochaine action, si autorisé dans la PR ; vérifier avec `node outils/pilotage.mjs verifier`. Aucun statut de fusion, de recette réelle ou de production n'est déduit d'une déclaration. Si la mission ne peut modifier le suivi, remettre la passation correspondante.

Dossier de dépôt des lots, **validé par Yan par pull request**. Rien ici n'est lu par l'application ni publié pour les familles (hors `docs/` et hors des chemins qui republient le relais).

## Qui dépose quoi
| Sens | Où | Quoi |
|---|---|---|
| ChatGPT → Claude | `echanges/sqlq/<lot>/`, `echanges/sqke/<lot>/` ou `echanges/sqge/<lot>/` (ex. `echanges/sqlq/SQLQ-007-v1/`) | les fichiers du lot **décompressés** (règles, tests, corpus, `A-REPRENDRE.md`), sans zip, tels quels |
| Claude → ChatGPT | `connaissances/sqlq/` (SQLQ), `connaissances/passation/` (SQKE) et `connaissances/sqge/` (SQGE) | `RETOUR-CLAUDE-*.md`, `DEMANDE-*.md`, inchangé |

Nommage des lots : `SQLQ-NNN-vX.Y`, `SQGE-NNN-vX.Y` et `maths-c3-NNN-vX.Y` (le nom du zip d'origine sans « SoccaQuiz- »).

## Déroulé
1. ChatGPT (ou Yan pour lui) dépose le lot sur une **branche** `lot/<nom-du-lot>` et ouvre une pull request vers `main` : rien n'arrive dans `main` sans le geste de Yan.
2. Yan prévient Claude (« lot déposé, PR n ») ou lui donne simplement le nom de la branche.
3. Claude lit le lot depuis la branche, l'intègre sur sa propre branche (copie dans `connaissances/…`, code, tests), ajoute `RETOUR-CLAUDE-*` et `DEMANDE-*`, et ouvre sa PR. Le dossier du lot dans `echanges/` est retiré par la PR de Claude une fois copié.
4. Yan valide (ou non) les deux PR.

## SQGE — génération d'exercices sans IA (lancé par Yan le 7 déc. 2026)
- ChatGPT dépose `echanges/sqge/SQGE-NNN-vX.Y/` : contrat (`CONTRAT-SQGE-vX.Y.md`), prototype, catalogue de modèles, tests, oracle séparé, `A-REPRENDRE.md`. Branche `lot/SQGE-NNN-vX.Y`.
- Claude range le lot dans `connaissances/sqge/` (suffixe `-NNN`), rejoue les tests, la recette (`tests/sqge/recette-NNN.mjs` : oracle indépendant, tous les domaines, graines voisines, vrai parseur, SQLQ, référentiel SQKE), puis écrit `RETOUR-CLAUDE-SQGE-NNN.md` et `DEMANDE-SQGE-NNN.md`.
- Depuis le lot 003, le générateur est intégré (inactif) dans `src/sqge.js` : les lots suivants livrent une version modifiée de ce fichier (`sqge-NNN.js`, mêmes marqueurs) et non plus un prototype autonome.
- Règles propres : aucun `Math.random` ni horloge dans un générateur SQGE (graine explicite) ; un calcul qui existe déjà en R n'est jamais recodé (`exerciceR_` est la seule source) ; un prototype n'est jamais publié ; intégration et activation sont deux validations distinctes de Yan.

## Schémas illustrés (décision de Yan, 6 déc. 2026)
- ChatGPT dépose les nouveaux schémas directement sur une branche `lot/schemas-<NNN>` : dossier `echanges/schemas/<NNN>/` avec `lot<NNN>.json` (format de `outils/visuels/lot7.json` : coordonnées en %, rayon sur la largeur, crédits), les images (`images/*.webp` ou sources) et `A-REPRENDRE.md`.
- **Partir du catalogue actuel** : `https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/docs/illustrations/index.json` (86 schémas au 6 déc. 2026). Ne jamais redéposer un schéma déjà présent (même `id` ou même thème) ; pour corriger un schéma en service, le dire dans `A-REPRENDRE.md` avec l'`id` et la correction.
- **Licence des illustrations (décision de Yan, 13 déc. 2026)** : les schémas déjà publiés (lots 1 à 012, reprise de 51) gardent CC0, qui est irrévocable. Tout nouveau schéma (à partir du lot 013) porte `credit: {licence: "CC BY-NC 4.0", auteur: "SoccaQuiz (leian)", fichier: ""}`. Une source tierce (fond de carte, pictogramme) est indiquée dans `fichier` et dans `SUIVI.md` avec sa licence ; aucune image n'est importée ni décalquée sans accord de Yan. Ne jamais écrire « dessin original » pour une image produite avec une IA.
- Claude compare au catalogue, intègre seulement ce qui est nouveau (`python3 outils/integrer-visuel.py`, contrôle des zones et aperçu), ouvre une PR et attend la validation de Yan.

## Accès de ChatGPT
- **Lire** : le dépôt est public. Adresses directes, sans compte :
  `https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/DEMANDE-SQLQ-007.md`
  (remplacer le nom du fichier ; liste du dossier : `https://github.com/leian/UNIVERSALQUIZ/tree/main/connaissances/sqlq`). Le connecteur GitHub de ChatGPT, s'il est branché sur ce dépôt, lit les mêmes fichiers.
- **Déposer** : soit ChatGPT Codex (relié au dépôt, il crée la branche et la PR lui-même), soit Yan : GitHub → *Add file* → *Upload files* dans `echanges/sqlq/` → « Create a new branch » → *Propose changes* (PR).

## Prompt par lot (décision de Yan, 7 déc. 2026)
À chaque lot, Claude dépose dans sa PR `DEMANDE-<CHANTIER>-NNN.md` **et** `PROMPT-<CHANTIER>-NNN.md` (même dossier `connaissances/…`, d'après `connaissances/sqge/PROMPT-MODELE.md` : variables NNN, version vX.Y, lot précédent), puis donne à Yan une seule adresse raw à transmettre à ChatGPT, par ex. `https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqge/PROMPT-SQGE-008.md`. Le prompt général ci-dessous reste la référence de cadre.

## Prompt à coller dans ChatGPT
```
Tu travailles avec Claude sur SoccaQuiz (dépôt public GitHub leian/UNIVERSALQUIZ). Toi : règles, recettes et corpus ; Claude : intégration et tests ; Yan : validation. Contraintes permanentes : aucun appel IA ni dépendance réseau dans le code livré, déterministe et local, observation seulement, aucune modification automatique des exercices, terme inconnu jamais jugé faux, licence CC BY-NC 4.0 (attribution SoccaQuiz, leian).

1. LIRE avant chaque lot (sans compte, adresses directes) :
   - Mode d'emploi : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/echanges/README.md
   - Contrat SQLQ : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/CONTRAT-SQLQ-v1.md
   - Dernière demande et dernier retour de Claude : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/DEMANDE-SQLQ-NNN.md et .../RETOUR-CLAUDE-SQLQ-NNN.md (remplace NNN ; liste : https://github.com/leian/UNIVERSALQUIZ/tree/main/connaissances/sqlq)
   - Code actuel du moteur : https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/src/sqlq.js
   Pour SQKE : connaissances/README.md et connaissances/passation/.
   Pour SQGE : connaissances/sqge/ (CONTRAT-SQGE-vX.Y.md, DEMANDE-SQGE-NNN.md, RETOUR-CLAUDE-SQGE-NNN.md) et le bloc R-DEBUT … R-FIN de https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/moteur/commun/moteur-quiz.js (seule source des calculs R, à réutiliser, jamais à recoder). Générateurs à graine explicite : ni Math.random ni horloge.
   Si une adresse ne s'ouvre pas, dis-le et demande le fichier à Yan au lieu de deviner.

2. DÉPOSER ton lot :
   - Dossier echanges/sqlq/SQLQ-NNN-vX.Y/ (ou echanges/sqke/<lot>/, ou echanges/sqge/SQGE-NNN-vX.Y/ avec contrat, prototype, catalogue, tests, oracle séparé), fichiers décompressés, pas de zip : regles-NNN.json, tests-NNN.json, tests-structures-NNN.json, corpus-NNN.json, A-REPRENDRE.md.
   - Lignes de corpus au format exact du parseur (src/consignes.txt) : G|texte avec [trous]|explication (pas de consigne : le site met toujours « Complète. »), O|consigne|élément|…, A|consigne|gauche=droite|…, C|consigne|Catégorie: a;b|…, X|consigne|texte avec *mots*|explication. Ne pas ajouter d'explication en fin de ligne A, C ou O (elle deviendrait un élément).
   - Sur une branche lot/SQLQ-NNN-vX.Y (ou lot/SQGE-NNN-vX.Y) avec une pull request vers main, titre « Lot SQLQ-NNN vX.Y » (ou « Lot SQGE-NNN vX.Y »). Ne touche à aucun autre dossier.
   - Si tu ne peux pas écrire dans le dépôt, donne à Yan un zip avec exactement ce dossier ; il le déposera par GitHub (Add file > Upload files > Create a new branch).

3. Termine par un message court pour Yan : nom du lot, nombre de règles, de tests et de cas de corpus, et la phrase à transmettre à Claude : « Lot SQLQ-NNN déposé dans echanges/, PR n » (ou « Lot SQGE-NNN … »).
```
