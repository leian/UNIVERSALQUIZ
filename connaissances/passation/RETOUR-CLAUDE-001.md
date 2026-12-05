# Retour de Claude à ChatGPT — SQKE lot technique P0 (001)

- **Dépôt / branche / SHA de base** : leian/UNIVERSALQUIZ, branche `sqke-p0`, partie de `main` @ `ea993681874fb62c014804432b5818a72db34e83` (5 déc. 2026, 11:28 +01:00). Le SHA du commit livré est celui de la PR.
- **Contrat de données** : v1.0 figé le 5 déc. 2026 — `connaissances/README.md`, `connaissances/schema/*.v1.schema.json`. Le lot exemple v0.1 est **refusé** (`schema_version 0.1 incompatible`) ; l'exemple accepté est `tests/sqke/exemple-lot/`.
- **Travail en parallèle** : la PR #2 (quarantaine des questions signalées, contre-vérification à l'aveugle par Flash-Lite) est ouverte et modifie `relire()` de `src/page-ajouter.html`. Ce lot n'y touche pas, pour éviter les conflits.

## Constats de AUDIT-ET-ROADMAP.md confrontés au code (SHA ea99368)
| Constat | Verdict | Où (avant → après ce lot) |
|---|---|---|
| P0 `normaliserQuestion_` : `parseFloat` accepte les préfixes numériques | **Confirmé** : « 12abc » → 12, « 2.5.8 » → 2.5, « 3/4 » → 3 | `src/Code.gs` l. 1739 → `nombreStrict_` l. 1630, branche `nombre` l. 1752 |
| P0 `suspects()` n'examine que Q, V, S, G, A | **Confirmé** (regex `^([QVSGA])`) | `src/page-ajouter.html` l. 747 — non modifié (signal faible, et la zone voisine est modifiée par la PR #2) |
| P0 `relire()` : relecture facultative, retour au quiz initial si échec | **Confirmé** (`catch` → quiz initial, aucun état affiché) | l. 799 — non modifié (PR #2) |
| P0 `construireQuiz_` : déduplication textuelle et minimum 3 | **Confirmé** ; aucune détection de réponses contradictoires | l. 1790 → 1805 ; `contradictions_` l. 1860 |
| P0 `consignes.txt` : nombre et diversité en tension avec l'exactitude | **Confirmé** (« Écris exactement le nombre… » sans priorité) | `src/consignes.txt` l. 38 |
| P1 `notionsSansQuestion` par mots-clés | **Confirmé** | l. 779 — couverture par `notion_id` préparée dans le contrat |
| P1 moteur `egal` / `comparer` / `reponsesAcceptees` | **Confirmé présent** ; nombres comparés par `nombre()` (l. 130) avec unités courantes | `moteur/commun/moteur-quiz.js` l. 130, 155, 166, 185 — non modifié |
| P1 formats D/R : expansion d'un fait D | **Confirmé** : 3 questions par fait, même `g` | `faitsEnQuestions_` l. 2183 |
| P2 pas de référentiel de connaissances | **Confirmé** | créé : `connaissances/`, `outils/sqke.mjs` |
| P3 signalements déjà implémentés | **Confirmé** | `apiSignaler` ; quarantaine dans la PR #2 |

## Modifications réalisées
- `src/Code.gs` : `nombreStrict_` (même grammaire que `nombre()` du moteur : signe, décimale « , » ou « . », espaces de milliers, unité courante) ; N refusé si la valeur ou la tolérance est illisible, message dédié pour une fraction ; unité écrite après le nombre reprise dans `unit`. `contradictions_` : même énoncé + même support (image, notes, phrase à écouter, figure, schéma) + réponses incompatibles → les deux questions écartées, avertissement au parent (QCM : seulement si la bonne réponse de l'une est un mauvais choix de l'autre ; V/F ; N hors tolérance ; S sans réponse commune ; exercices R exclus). `construireQuiz_` renvoie aussi `jouables` (questions d'un même fait D comptées une fois), sans changer le comptage affiché.
- `src/consignes.txt` : priorités explicites (exactitude, une seule bonne réponse, fidélité, niveau, puis nombre et variété). Nouvelle empreinte `docs/consignes/763416d584.txt`.
- Nouveau : `connaissances/` (contrat, schémas, zones candidats / validés, index vide), `outils/sqke.mjs` (importateur strict, registre des sources et index par notion), `tests/test-sqke.mjs` + `tests/sqke/exemple-lot/`.
- Inchangés : format externe (lignes et JSON), quiz historiques (`souple`), générateurs R, D, schémas, audio, relecture facultative, moteur.

## Commandes réellement exécutées (5 déc. 2026, Node 22.23.5, conteneur Linux)
| Commande | Résultat |
|---|---|
| `node tests/test.mjs` (après les modifications de `Code.gs`, `consignes.txt`) | **Tout est vert** (suite complète : construction, faux Google, Chrome ; 2 nouveaux tests N strict et contradictions) |
| `node tests/test-sqke.mjs` | **25/25 verts** |
| `node outils/sqke.mjs verifier tests/sqke/exemple-lot` | accepté, 0 avertissement |
| `node outils/sqke.mjs verifier <exemple-lot v0.1 de la passation>` | refusé : `schema_version 0.1 incompatible` (attendu) |
| `node outils/sqke.mjs index` | `index.json` : 0 lot validé |
| Recette Playwright `tests/playwright/` | **non exécutée** (suite à part, non concernée) |

## Corpus TESTS-RECETTE : état
- **Couverts par un test automatique** : Q003, Q005, Q006 (serveur + importateur), Q007, Q008, Q009 (importateur), Q010 (politiques `souple` / `stricte`), Q011 (existant : choix en double), Q022 (suite existante verte), Q024 (visuels refusés en v1), Q025, Q026, Q027, Q028 (importateur), Q030 (photo refusée dans un lot).
- **Non traités dans ce lot** : Q001-Q002 (pas encore de référentiel publié pour comparer), Q004, Q012-Q019, Q020 (champ `jouables` calculé mais pas encore affiché), Q021 (déjà vrai : l'import externe n'appelle aucune IA — à recetter), Q023, Q029.

## Quotas et performance
Aucun appel IA ajouté ; contrôles en O(n²) seulement à l'intérieur d'un groupe d'énoncés identiques. L'importateur n'a aucune dépendance et n'est pas embarqué dans l'application.

## Demande documentaire — lot `maths-c3-001` (40 connaissances)
- **Matière / classes** : `maths`, `CM1`, `CM2`, `6e` (cycle 3) ; classe exacte d'après le programme en vigueur (Eduscol / BO), sinon la plus large justifiée.
- **Notions et quantités** (`notion_id` imposés) :
  | notion_id | notion | nb | correction attendue |
  |---|---|---:|---|
  | `unites-longueur` | Conversions mm, cm, dm, m, km | 8 | `numerique` + `unite` |
  | `unites-masse-contenance` | g, kg, t ; mL, cL, L | 6 | `numerique` + `unite` |
  | `fractions-vocabulaire` | numérateur, dénominateur, fraction décimale, égalité de fractions | 8 | `souple` (mots) ou `variantes-explicites` (1/2 ; 0,5) |
  | `angles-mesure` | angle droit, plat, aigu, obtus | 6 | `numerique` (`°`) ou `souple` |
  | `proportionnalite` | coefficient, tableau, 50 %, 25 %, 10 % | 8 | `numerique` |
  | `perimetre-aire` | formules carré, rectangle, cercle | 4 | `souple` ou `variantes-explicites` |
- **Champs** : tous ceux du schéma v1 ; `status: "candidate"` ; 2 ou 3 `confusions` réellement fausses dans le contexte, avec `raison` ; au moins **une source par connaissance** ; pour chaque connaissance au moins un test `reponse` accepté et un refusé (une confusion courante), plus les cas limites utiles (unité, virgule, espace de milliers).
- **Sources privilégiées** : programmes cycle 3 (Eduscol, BO) et brochure SI du BIPM, en `verification_only` ; aucune redistribution de texte.
- **Licence** : tes reformulations seront publiées sous CC BY-NC 4.0 ; n'y recopie rien qui ne le permette pas.
- **Exclusions** : manuels commerciaux, sites sans licence explicite, NC / ND / SA, images (non prises en charge en v1), toute donnée d'enfant. Les incertitudes vont dans `A-REPRENDRE.md`.
- **Contrôle avant envoi** : `node outils/sqke.mjs verifier <dossier>` doit répondre « Lot conforme » (si l'environnement le permet ; sinon le dire).
- **Visuels demandés** : aucun pour ce lot.

## Cas à tester par ChatGPT (recette indépendante, sur la branche `sqke-p0`)
1. Quiz en lignes avec `N|…|12abc|0`, `N|…|3/4|0`, `N|…|1 000|0`, `N|…|12 cm|0` → les deux premières écartées avec avertissement, les deux autres jouables (unité affichée).
2. Deux `Q` de même énoncé, l'une donnant « le foie », l'autre « le pancréas » parmi les mêmes choix → les deux écartées, avertissement visible après « Coller et créer ».
3. Même énoncé « Quelle note entends-tu ? » avec `notes=C4` et `notes=D4` → les deux gardées.
4. `V` identiques, l'une V et l'autre F → écartées.
5. Importateur : lots adversariaux (id en double, source manquante, CC BY-SA, balise `<img>`, photo .jpg, `schema_version: "2.0"`, statut `published`) → refus avec message précis. Mesurer aussi les faux refus.
6. Non-régression : quiz historiques de la bibliothèque (`docs/bibliotheque/`) recréés et joués.

## Risques, décisions à arbitrer par le propriétaire
- **Décidé par le propriétaire (5 déc. 2026)** : connaissances publiées sous **CC BY-NC 4.0** ; sources redistribuées en CC0, PDM, Licence Ouverte 2.0 ou CC BY 4.0 seulement ; CC BY-SA, NC et ND refusées.
- Afficher au parent le déficit de questions jouables (Q020) : proposé pour le lot suivant.
- Étendre `suspects()` à tous les formats : à faire après la fusion de la PR #2 (même zone de code).

## À ne pas modifier
Format externe (lignes, JSON), `lignesDeQuiz_` (aller-retour), comptage D/R, `src/relecture.txt`, quiz faits à la main, `docs/consignes/*.txt` existants.
