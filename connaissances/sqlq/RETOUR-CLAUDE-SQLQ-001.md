# Retour de Claude — SQLQ P0 (lot de règles SQLQ-001)

## Résultat
- `node recette.mjs` du paquet : **73 tests regex + 18 structurés : OK** (prototype tel que livré).
- Intégré sur la branche `sqlq-p0`, **en observation seulement** :
  - aucune question n'est refusée ni réécrite, et la correction des élèves ne change pas ;
  - rien n'est publié ;
  - aucun appel IA, aucune dépendance réseau, rien n'est enregistré.
- Toutes les recettes passent :
  - les 91 cas du lot ;
  - les 40 questions du corpus annoté (tous formats) : 17/17 alertes attendues trouvées, 0 faux positif, 0 oubli ;
  - `node tests/test.mjs` : tout est vert, SQKE compris.

## Fichiers
| Fichier | Rôle |
|---|---|
| `src/sqlq.js` | moteur, source unique, recopié dans `build/Code.gs` par `construire.mjs` |
| `connaissances/sqlq/regles-001.json` | règles de ChatGPT, inchangées |
| `connaissances/sqlq/tests-001.json`, `tests-structures-001.json` | recette du lot, inchangée |
| `connaissances/sqlq/corpus-claude-001.json` | 40 questions annotées par Claude, en format en lignes réel |
| `tests/test-sqlq.mjs` | recette complète, lancée par `tests/test.mjs` |
| `construire.mjs` | valide les règles au moment de la construction (une règle refusée bloque le build) |
| `src/Code.gs` | `construireQuiz_()` appelle `sqlqObserver_()` et renvoie `sqlq` ; aussi `apiAjouterQuiz` (rien n'est affiché) |

## Audit de l'existant (point 3)
| Fonction | Où | Ce qu'elle fait | Lien avec SQLQ |
|---|---|---|---|
| `lireFormatLignes_()` | serveur | lignes `Q|…` → objets | SQLQ ne relit jamais les lignes |
| `normaliserQuestion_()` | serveur | **refuse** : bonne réponse absente des choix, choix en double, moins de 2 choix, « les deux / aucune », V/F illisible, N non numérique, son absent ; **retire** un indice qui contient la réponse | garantit déjà coh-001, coh-003, coh-004 et typ-007 (champs rognés) ; ces règles ne se déclenchent donc jamais après lui |
| `construireQuiz_()` | serveur | doublons, `contradictions_()`, au moins 3 questions | point d'entrée de SQLQ, après tout cela |
| `suspects()` | navigateur, page Ajouter | lignes douteuses avant envoi : réponse lue dans la question ou le titre, « d'après le document », « Il existe… », réponse 1,8 fois plus longue, mêmes éléments (O, C, A, X, N, D), même réponse que la question précédente | lang-001 et coh-007 font doublon : leurs constats portent `deja: "suspects"`, pour ne jamais les afficher deux fois |
| `ecartsReferentiel()` | navigateur | justesse mathématique (SQKE) | aucun recouvrement : SQLQ ne juge pas la justesse |

## Cartographie des formats (point 5)
| Format | Type normalisé | Ce qui est examiné en v1 | Spécificités |
|---|---|---|---|
| Q | `qcm` | question, réponse, choix, explication | `pq` (pourquoi d'un mauvais choix) non examiné |
| V | `vf` | question, réponse Vrai/Faux | — |
| S | `input` | question, première réponse acceptée | variantes sans article ajoutées par le serveur |
| N | `nombre` | question, valeur, unité | tolérance non examinée |
| G | `trous` | hors périmètre | réponses entre [crochets] dans le texte |
| O | `ordre` | hors périmètre | — |
| A | `paires` | hors périmètre | — |
| C | `classer` | hors périmètre | — |
| X | `cliquer` | hors périmètre | *mots* ; un seul mot avec « écris » devient G, tous étoilés deviennent O |
| Z, E | `zone`, `legende` | hors périmètre | schéma de la bibliothèque |
| P | `parler` | hors périmètre | phrase étrangère |
| L, K | `placer`, `clavier` | hors périmètre | notes de musique |
| D | Q + V + A | examiné sous ces formes (`genere: true`) | fabriqué par le site |
| R | Q, S ou N | examiné (`genere: true`) | refait à chaque partie |

Les supports qui sont vraiment accessibles à l'élève sont l'image, la figure, le schéma, la phrase à écouter, les notes et le texte de l'exercice. La photo de la leçon n'est jamais visible par l'élève : elle compte comme `support: false`. Après le parseur, le support est toujours connu ; il n'y a pas de cas « inconnu ».

## Adaptations faites (sans changer le lot)
1. **Protection (point 9).** Citations (« », “ ”, " "), code, [trous], \*mots\*, formules (5!, 3², −3, 1/2, 2 + 3 × 4), coordonnées A(2 ; −3) et adresses sont masqués avant toute règle sur la question, puis rendus à l'identique. Les propositions ne touchent jamais une zone protégée.
2. **Langues.** La typographie française ne s'applique qu'à de la prose française : toujours hors des matières de langue ; en langue, seulement avec au moins 2 mots outils français hors citations.
3. **Exception rep-003** : « Je ne sais pas » est la bonne traduction de « I don't know » (faux positif du corpus, c19). La règle ne s'applique donc pas en matière de langue ni quand la question contient une citation.
4. **typ-009** : le masquage du code par accents graves cachait le marqueur Markdown ```. Corrigé, et les deux cas du lot passent.
5. **QCM** :
   - `numeric = true` quand tous les mauvais choix sont des nombres exacts ;
   - `form = imposée` quand la question demande une forme (irréductible, décimal, fraction, écriture, arrondi, pourcentage, valeur exacte, puissance…), et dans ce cas coh-002 ne juge pas : 1/2 et 2/4 pour « fraction irréductible » ne sont pas deux bonnes réponses.
6. **Schéma strict** :
   - champ, id, version, gravité, action, formats et description sont vérifiés ;
   - l'expression régulière est limitée à 300 caractères ; les options g, i, u seulement ; les répétitions imbriquées et les références arrière sont refusées ;
   - une règle structurée doit être une fonction enregistrée dans le moteur ;
   - chaque champ examiné est tronqué à 2 000 caractères, les valeurs exactes à 18 chiffres ;
   - aucun `eval`.

## Mesures
- **Durée** (après le parseur) : 20 questions = 0,4 ms, 50 = 0,9 ms, 100 = 1,8 ms, sur le serveur simulé (Node).
- **Bibliothèque réelle** : 7 quiz, 176 questions. 0 alerte review ou block, 36 propositions info.
- **Questions de maths des recettes SQKE** : 637 questions. 0 alerte review ou block. 84 propositions info, toutes typ-006, plus 1 coh-007 déjà signalée par `suspects()`.
- **Bruit** : **typ-006 (apostrophe droite) se déclenche sur environ 13 % des questions.** Proposition : ne plus la signaler du tout, et en faire plus tard une correction silencieuse dans l'affichage, à décider.
- **Pas testé** : navigateur (SQLQ ne tourne que sur le serveur), vrais quiz de familles (aucun dans le dépôt), formats hors périmètre.

## Décision sur le contrat
Le contrat est assez stable pour une **v1 en observation**. Je propose `CONTRAT-SQLQ-v1.md`. Changements par rapport à la v0.1 :
- l'entrée est l'objet normalisé, avec un adaptateur défini par format ;
- les exceptions sont des fonctions nommées dans le moteur, jamais du code venu des données ;
- `deja` est ajouté dans la sortie ;
- « info » devient une proposition, pas une alerte.

## À décider par Yan
1. Valider le contrat v1 et l'intégration en observation (PR).
2. Comment observer : aujourd'hui, le résultat `sqlq` revient à la page Ajouter sans être affiché. Choix possibles : l'afficher dans « questions à vérifier » (review et block seulement), ou le garder invisible encore un lot.
3. typ-006 : la retirer des signalements ?
