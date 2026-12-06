# Échanges ChatGPT ↔ Claude (SQLQ, SQKE)

Dossier de dépôt des lots, **validé par Yan par pull request**. Rien ici n'est lu par l'application ni publié pour les familles (hors `docs/` et hors des chemins qui republient le relais).

## Qui dépose quoi
| Sens | Où | Quoi |
|---|---|---|
| ChatGPT → Claude | `echanges/sqlq/<lot>/` ou `echanges/sqke/<lot>/` (ex. `echanges/sqlq/SQLQ-007-v1/`) | les fichiers du lot **décompressés** (règles, tests, corpus, `A-REPRENDRE.md`), sans zip, tels quels |
| Claude → ChatGPT | `connaissances/sqlq/` (SQLQ) et `connaissances/passation/` (SQKE) | `RETOUR-CLAUDE-*.md`, `DEMANDE-*.md`, inchangé |

Nommage des lots : `SQLQ-NNN-vX.Y` et `maths-c3-NNN-vX.Y` (le nom du zip d'origine sans « SoccaQuiz- »).

## Déroulé
1. ChatGPT (ou Yan pour lui) dépose le lot sur une **branche** `lot/<nom-du-lot>` et ouvre une pull request vers `main` : rien n'arrive dans `main` sans le geste de Yan.
2. Yan prévient Claude (« lot déposé, PR n ») ou lui donne simplement le nom de la branche.
3. Claude lit le lot depuis la branche, l'intègre sur sa propre branche (copie dans `connaissances/…`, code, tests), ajoute `RETOUR-CLAUDE-*` et `DEMANDE-*`, et ouvre sa PR. Le dossier du lot dans `echanges/` est retiré par la PR de Claude une fois copié.
4. Yan valide (ou non) les deux PR.

## Accès de ChatGPT
- **Lire** : le dépôt est public. Adresses directes, sans compte :
  `https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/DEMANDE-SQLQ-007.md`
  (remplacer le nom du fichier ; liste du dossier : `https://github.com/leian/UNIVERSALQUIZ/tree/main/connaissances/sqlq`). Le connecteur GitHub de ChatGPT, s'il est branché sur ce dépôt, lit les mêmes fichiers.
- **Déposer** : soit ChatGPT Codex (relié au dépôt, il crée la branche et la PR lui-même), soit Yan : GitHub → *Add file* → *Upload files* dans `echanges/sqlq/` → « Create a new branch » → *Propose changes* (PR).
