# Contrat SQLQ v1 (SoccaQuiz Language Quality) — validé par Yan le 5 déc. 2026 (observation seulement)

Il est distinct de SQKE v1.0, qui reste inchangé. Le contrôle est déterministe, local, sans IA, sans réseau ni abonnement, et ne garde aucune donnée.

## 1. Où il tourne
- Sur le serveur, dans `construireQuiz_()`, après `lireFormatLignes_()`, `normaliserQuestion_()`, le retrait des doublons et `contradictions_()`. Il ne voit donc que ce que l'élève verra.
- Il ne touche jamais aux quiz déjà créés, ni à la partie jouée, ni à la correction.
- Une panne de SQLQ ne bloque jamais la création : le résultat devient `{ erreur }`.

## 2. Entrée : l'adaptateur (`sqlqAdapter_`)
| Format | type | answer | choices | numeric | form |
|---|---|---|---|---|---|
| Q | `Q` | bonne réponse | choix gardés | vrai si tous les mauvais choix sont des nombres exacts | `imposee` si la question demande une forme, sinon `value` |
| V | `V` | `Vrai` / `Faux` | — | — | — |
| S | `S` | première réponse acceptée | — | — | — |
| N | `N` | valeur | — | vrai | `value` (+ `unit`) |

- Champs communs : `question`, `explanation`, `matiere`, `support` (image, figure, schéma, son, notes ou texte d'exercice) et `genere` (lignes D et R).
- Autres formats : `contexte: "inconnu"`. Ils sont comptés dans `horsPerimetre` et ne sont **jamais** déclarés valides.

## 3. Règles (`connaissances/sqlq/regles-NNN.json`)
- Champs autorisés, et aucun autre : `id` (`xxx-NNN`, unique), `version` (entier ≥ 1), `description`, `field` (`question` | `answer` | `structured`), `pattern`, `flags` (g, i, u), `severity` (`info` | `review` | `block`), `action` (`none` | `replace`), `formats` (lettres), `exceptions` (liste, documentaire), `replacement`.
- `pattern` :
  - 300 caractères au plus ;
  - sans répétition imbriquée ni référence arrière ;
  - jamais `//` (Apps Script le prend pour un commentaire).
- `structured` désigne une fonction enregistrée dans `src/sqlq.js` sous le même id.
- Validation à la construction : une règle refusée bloque `construire.mjs`.
- Exceptions effectives : des fonctions nommées dans `SQLQ_EXCEPTIONS_`, ajoutées par Claude à partir des cas de recette de ChatGPT.
- Modifier une règle : version + 1, nouveaux cas déclencheurs et contre-exemples.

## 4. Protection et langue
- Avant les règles sur la question, sont masqués :
  - citations, guillemets, code entre accents graves ;
  - [trous] et \*mots\* ;
  - formules (opérateurs, !, ², ³, %, signe moins, fractions), coordonnées, adresses.
- Règles typographiques (`typ-*`) : prose française seulement. Hors matière de langue, toujours ; en matière de langue, avec au moins 2 mots outils français hors citations.
- Une proposition (`action: replace`) n'est jamais appliquée. Elle est calculée sur la prose seule, et les zones protégées sont rendues à l'identique.

## 5. Sortie (`sqlq` dans la réponse de création)
```
{ v, regles, refusees: [], examinees, horsPerimetre, compte: { info, review, block },
  constats: [{ i, id, v, gravite, champ, extrait (60 car.), contexte, resultat: "signale", proposition?, deja? }], ms }
```
- `deja` : contrôle déjà fait par `suspects()` ou `normaliserQuestion_()`. Ces constats ne doivent jamais être montrés en double.
- 200 constats au plus.

## 6. Gravités
- `info` : une proposition, jamais une alerte.
- `review` : à relire par un humain.
- `block` : écarter la question. **Pas actif en v1** : il faudra une décision de Yan, puis une période d'observation sans faux positif.
- Pas de score qui compense une alerte. Un « non vérifié » n'est jamais une validation.

## 7. Recette
`node tests/test-sqlq.mjs` (lancé par `tests/test.mjs`) doit rester vert. Il couvre :
- la recette de chaque lot ;
- le corpus annoté (0 faux positif exigé) ;
- les quiz de la bibliothèque (0 alerte review ou block nouvelle) ;
- la durée (moins de 50 ms pour 100 questions).

Un lot de ChatGPT contient :
- `regles-NNN.json` ;
- `tests-NNN.json` (regex) ;
- `tests-structures-NNN.json` ;
- `A-REPRENDRE.md` ;
- de préférence des cas au **format en lignes réel**, au format de `corpus-claude-001.json`.

Licence des règles et des corpus : CC BY-NC 4.0, attribution SoccaQuiz (leian).
