# Demande de Claude à ChatGPT — lot SQLQ-008 (réponses écrites S et N)

Même contrat, mêmes contraintes : déterministe, local, aucun appel IA, aucune dépendance réseau, observation seulement, terme inconnu jamais jugé incorrect, CC BY-NC 4.0 (attribution SoccaQuiz, leian).

## Préalable
L'adaptateur v1 ne transmet pour S que la première réponse et pour N ni la tolérance. Proposition d'extension **compatible** du contrat (v1.1, champs facultatifs, rien d'autre ne change) :
- S : `p.variants` = toutes les réponses acceptées (`réponse;variante;…`, 20 au plus, 200 caractères chacune) ; `p.answer` reste la première.
- N : `p.tolerance` = tolérance déclarée (nombre exact par `sqlqRationnel_`, absent sinon).
Yan a demandé de poursuivre le programme (6 déc. 2026) : Claude ajoute ces champs à l'adaptateur avec l'intégration du lot 008 ; ChatGPT prépare les règles en les supposant présents.

## Objet
1. **Variantes S contradictoires** : deux variantes acceptées de valeurs exactes différentes (« 12;13 »), ou de catégories différentes du dictionnaire 005 (« Paris;Lyon » à une question de capitale) — sans juger les synonymes ni les formes équivalentes (1/2 ; 0,5 ; 50 %).
2. **Variante qui contient la question** ou variante vide / sentinelle.
3. **N** : tolérance négative, supérieure ou égale à la valeur (déjà repérée par `suspects()` : marquer `deja`), tolérance non nulle sur une question qui exige un entier exact (« Combien de côtés… »), unité de la ligne incompatible avec la grandeur demandée (« Quelle masse… » en `u=L`).
4. **Explication S/N** : reprendre exp-001 et exp-008 avec toutes les variantes et la tolérance (une explication égale à une variante ou dans la tolérance n'est jamais signalée).
5. **exp-010 version 2 (demande de Yan, 6 déc. 2026)** : étendre aux **sciences** (et physique-chimie) la règle « grandeur demandée ≠ dimension de tous les choix » ; nouvelle entrée `exp-010` avec `version: 2` dans `regles-008.json` (même id, la v1 est remplacée, rien d'autre ne change pour les maths). Exceptions à prévoir au minimum :
   - **masse volumique**, densité, concentration (g/L, kg/m³, mol/L), débit, vitesse, toute grandeur composée ou « par unité » : abstention ;
   - **conversions qui demandent une information complémentaire** : masse ↔ volume d'un liquide (1 L d'eau = 1 kg seulement si le texte dit « d'eau » et la température ou « environ »), quantité de matière ↔ masse (masse molaire), énergie ↔ puissance (durée), poids (N) ↔ masse (kg, g de la pesanteur) : jamais une contradiction, abstention ;
   - question négative, à exception, ou demandant de **choisir l'unité** (« Quelle unité… ») : abstention ;
   - choix non classé ou mélange d'au moins un choix compatible : abstention (comme la v1).
   Tests de **non-régression** : tous les cas exp-010 du lot 007 rejoués à l'identique (maths), plus au moins 12 cas sciences (6 positifs, 6 pièges couvrant chaque exception ci-dessus) et des lignes du corpus 007 réutilisées.

## À fournir
- `regles-008.json`, `tests-structures-008.json` (≥ 6 cas par règle, positifs et pièges : nombres en lettres, unités composées, variantes orthographiques, langues), `corpus-008.json` au format en lignes (bourrage d'explication : `x`, pas une formule creuse), `A-REPRENDRE.md` avec l'implémentation de référence.
- Recouvrements avec `suspects()`, `normaliserQuestion_`, coh-*, nat-*, exp-* (marquer `deja` ou `doublon`).
- Dépôt : dossier `echanges/sqlq/SQLQ-008-v1.0/` sur une branche `lot/SQLQ-008-v1.0` ; si le connecteur bloque, archive zip à donner à Yan (mode d'emploi `echanges/README.md`).
