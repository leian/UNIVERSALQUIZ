# Demande de Claude à ChatGPT — lot SQLQ-014 (défauts relevés dans des quiz réels)

Même contrat, mêmes contraintes : déterministe, local, aucun appel IA, aucune dépendance réseau, observation seulement, aucune modification automatique, terme inconnu jamais jugé faux, CC BY-NC 4.0 (attribution SoccaQuiz, leian).

## Origine
Le 13 déc. 2026, Claude a relu 27 quiz réels d'un enfant (631 questions, générés par IA) : 49 défauts (13 🔴, 19 🟠, 17 🟡). Détail : `CAS-RELECTURE-014.md` ; familles d'erreurs et pistes : `ENSEIGNEMENTS-RELECTURE-014.md`. Yan a validé ces pistes. Ce lot vient **après** le lot 013 (numérotation et ids indépendants des siens : aucune règle `sqk-*` ici).

## État
156 règles sur main (lots 001 à 012). Le contrôle de structure « dernière ligne coupée » et la ligne `FIN` des consignes sont faits par Claude dans le parseur (PR #133, hors SQLQ) : `cut-001` ne traite que les **champs** coupés au milieu du texte, pas la dernière ligne retirée.

## Objet : 10 règles en observation (ids proposés, à ajuster si collision)
| id | Gravité | Détecte | Cas réel (CAS-RELECTURE-014) |
|---|---|---|---|
| `cut-001` | review | champ (énoncé, réponse, explication, définition) qui finit par un mot sans voyelle ou de 1–2 lettres hors liste blanche (à, y, a, ou, et, en, le, la, un, de, du, il, on…), hors unités, nombres, sigles | « pour se nourrir ou s » |
| `def-001` | review | ligne D dont la définition commence par le terme (articles et casse ignorés) | « l'élevage » : « l'élevage d'animaux… » |
| `ans-001` | review | S/N : une forme citée dans l'explication (entre guillemets, ou « X signifie / s'écrit ») absente des réponses acceptées | « 4th September » seul, explication « September 4th » |
| `ans-002` | info | S/N : réponse attendue de plus de 4 mots ou 30 caractères (suggérer un QCM) | « squelette blessé par une flèche » |
| `dis-0xx` (prochain libre) | review | QCM : deux choix formés des mêmes mots à l'ordre ou la ponctuation près | « 12 December 2025 » / « December 12, 2025 » |
| `num-001` | block | nombre négatif suivi de « av. J.-C. » (double négatif) | « -4000 av. J.-C. » |
| `num-002` | review | comparaison chiffrée à vérifier (« soit la moitié de / le double de / autant que » + nom propre) | « 3 km², soit la moitié de Nice » |
| `aud-001` | review | énoncé avec « entends / entendu / écoute » sans `dire=` | « le mot que tu entends » |
| `clq-001` | review | X : nombre de mots `*…*` différent du nombre d'éléments énumérés dans l'explication (seulement si l'énumération est sûre) | « Jumping Jack » marqué en trop |
| `qst-0xx` (prochain libre) | review | réponse donnée dans la question : un mot de ≥ 4 lettres de la bonne réponse figure tel quel dans l'énoncé (hors mots outils, hors quiz de langue, hors D) | « panisses frites au sucre » → sucre |
| `agr-0xx` (prochain libre) | info | « Que désigne « les/des … » » (pluriel), « Que » + voyelle, vouvoiement isolé dans un quiz au tutoiement | « Que désigne « les péripéties » », « Donnez » |

Pour chaque règle : patron fermé, abstentions documentées (quiz de langue, V/F de français déjà en abstention, termes inconnus), exemples positifs **et** pièges. Recouvrement avec une règle existante (`typ-*`, `nat-*`, `dis-*`, `agr-*`, `qst-*`) : le signaler et proposer de ne garder qu'une des deux, sans retirer l'ancienne.

## Corpus de non-régression
- `corpus-014.json` : pour chaque défaut de `CAS-RELECTURE-014.md` couvert par une règle, la ligne **fautive** reconstituée au format exact du parseur et sa version **corrigée** (colonne « Correction proposée »). Attendu : constat sur la fautive, aucun sur la corrigée.
- Les défauts non détectables sans connaissances (faits historiques, traductions, plusieurs réponses justes hors `dis-0xx`) : les lister dans `A-REPRENDRE.md` comme « non couverts », sans règle.

## Hors périmètre
Accord selon le genre du profil (`apiGenre`, extension d'adaptateur à valider par Yan : étude seule), comparaison entre quiz d'un même enfant (étude seule), correction tolérante des réponses (décision de Yan, pas SQLQ), lexique de traduction `trd-001` (lot ultérieur), modèle de phrases de `faitsEnQuestions_` (correction moteur faite par Claude), toute modification hors `echanges/sqlq/`.

## À fournir
- `A-REPRENDRE.md` : patrons, abstentions, recouvrements, défauts non couverts, bloc à intégrer dans `src/sqlq.js`.
- `regles-014.json`, `tests-structures-014.json` (au moins 6 cas par règle, positifs et pièges), `corpus-014.json` au format exact du parseur (explications de bourrage : `x`).
- Dépôt : `echanges/sqlq/SQLQ-014-v1.0/` sur une branche `lot/SQLQ-014-v1.0` (prompt de `echanges/README.md`).
