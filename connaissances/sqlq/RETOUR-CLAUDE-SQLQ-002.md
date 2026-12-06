# Retour de Claude — lot SQLQ-002 (mots interrogatifs ↔ nature des réponses)

5 déc. 2026 · branche `sqlq-lot-002` · observation seulement, rien d'affiché, rien de refusé ni réécrit.

## Intégration
- `src/sqlq.js` reste la source unique (recopiée dans `Code.gs` par `construire.mjs`). Les 16 règles (`regles-002.json`, inchangé) sont des fonctions de `SQLQ_STRUCT_` qui lisent un analyseur commun `sqlqNature_(p)` (calculé une fois par question, lexiques fermés de A-REPRENDRE : mois, lieux, quantités). Aucun `eval`, aucune donnée exécutée.
- Exclusions effectives dans `SQLQ_EXCEPTIONS_` pour les 16 ids (`sqlqHors002_`) : matière de langue, guillemets ou accent grave dans la question **d'origine** (avant masquage), question fabriquée par le site (`genere` : lignes D et R), support (image, figure, son, notes, texte). Les exceptions s'appliquent désormais aussi aux règles structurées (elles ne valaient que pour les regex).
- Validation au build : 48 règles acceptées par le schéma strict (32 + 16) ; une règle refusée bloque toujours la construction.

## Recette
| Contrôle | Résultat |
|---|---|
| 48 cas structurés (`tests-structures-002.json`), règles 002 seules | 48/48 |
| 65 cas du corpus 002 par le vrai parseur (`lireFormatLignes_` → `normaliserQuestion_` → adaptateur), 3 questions de bourrage distinctes | 15/15 alertes attendues, 0 faux positif, 0 oubli |
| Questions refusées à la création dans ce corpus | aucune (vérifié : chaque cas produit au moins une question) |
| Lignes D et R : objets réellement fabriqués | D → 1 question, R → 5 questions ; 0 alerte 002 sur tous ces objets (exclusion `genere`) ; un cas sans fabrication serait compté comme échec |
| Alertes 001 sur le corpus 002 (analysées à part) | 1 : `qst-004-02` → `lang-002` (review), indépendante du lot 002 |
| Corpus 001 (40 cas), recettes 001 (73 regex + 18 structurés) | inchangés, tous conformes |
| Bibliothèque (7 quiz, 176 questions) | 0 alerte review/block nouvelle, 0 alerte 002 |
| Sondes SQKE (q3–q15, 461 questions après création) | 0 alerte 002 |
| Suite complète `node tests/test.mjs` (SQKE compris) | tout est vert |
| Durée SQLQ (001 + 002) | 100 questions : 2,5 ms (avant : 1,8 ms) |

## Points examinés
- **Réponse inconnue ≠ réponse fausse** : chaque règle exige que la réponse tombe dans un lexique fermé d'une autre nature (lieu, moment, quantité, oui/non). Une réponse hors lexique ne déclenche jamais rien : précision privilégiée, rappel volontairement faible (« Quand ? » → « à Bordeaux » n'est pas vu : Bordeaux n'est pas dans la liste).
- **qst-003/004/005 (saisie libre S)** : l'adaptateur v1 ne transmet que la première réponse acceptée. Ces règles ne lisent que la question ; leur constat dit seulement qu'une consigne ouverte risque de refuser une bonne réponse non prévue, jamais qu'une seule réponse est acceptée.
- **Recouvrement avec `normaliserQuestion_`** : aucun. qst-007 (« Toutes les réponses ci-dessus ») survit au contrôle existant, qui n'écarte que « les deux » / « aucune » ; qst-006 (mauvais choix identique à la question) n'a pas d'équivalent. Aucun `deja` ajouté.
- **Lexique de lieux** : 8 villes, 5 pays/régions « en », 3 « au », 4 milieux. Il manque des formes très fréquentes en classe (« au bord de… », « sous terre », « dans l'eau »). À étendre seulement avec des cas annotés.

## À trancher par Yan
Rien de bloquant. Toujours en attente depuis le lot 001 : affichage des constats au parent, sort de typ-006 (bruyant).
