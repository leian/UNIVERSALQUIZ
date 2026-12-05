# Connaissances SQKE — contrat de données v1.0 (figé le 5 déc. 2026)

Référentiel de faits atomiques reformulés, destiné aux contrôles déterministes et aux générateurs. **Rien ici n'est lu par l'application** (ni `construire.mjs`, ni le relais, ni GitHub Pages) tant qu'une intégration n'est pas décidée. Aucune donnée candidate n'est publiée automatiquement.

```
connaissances/
  schema/connaissance.v1.schema.json   une connaissance
  schema/lot.v1.schema.json            manifeste, source, test ($defs)
  lots/candidats/<id>-<version>/       écrit par l'importateur, jamais publié
  lots/valides/<id>-<version>/         déplacé à la main par le propriétaire (git mv), statuts relus
  index.json                           produit par `node outils/sqke.mjs index` (lots validés seulement)
```

## Commandes
- `node outils/sqke.mjs verifier <dossier>` : contrôle seul, code 1 si refusé.
- `node outils/sqke.mjs importer <dossier>` : contrôle puis copie en zone candidate (refus si `<id>-<version>` existe).
- `node outils/sqke.mjs index` : recontrôle les lots validés avec les règles de publication, écrit `index.json` (ordre stable, sans date).
- Tests : `node tests/test-sqke.mjs` (lancé aussi par `node tests/test.mjs`). Exemple accepté : `tests/sqke/exemple-lot/`.

## Un lot = un dossier de 5 fichiers, rien d'autre
`manifest.json`, `connaissances.json`, `sources.json`, `tests.json`, `A-REPRENDRE.md`. UTF-8 sans BOM, 2 Mo par fichier, 200 connaissances au plus. Tout autre fichier, dossier ou lien est refusé (images : contrat v1.1, à venir).

- **manifest.json** : `id`, `version` (`"1.0"`, `"1.1"`…), `schema_version` (`"1.0"` ; une autre version majeure est refusée), `status` = `"candidate"` (passé à `"validated"` par le propriétaire dans `valides/`), `reference_sha` (SHA du dépôt lu, ou `null`), `date`, `auteurs`, `fichiers` (les 4 autres noms).
- **connaissances.json** : tableau conforme à `connaissance.v1.schema.json`. Champs inconnus refusés.
- **sources.json** : `id`, `titre`, `auteur`, `url` (https), `consulte_le`, `usage` (`verification_only` | `redistributed`), `licence` (`CC0-1.0`, `PDM`, `LO-2.0`, `CC-BY-4.0`, `original`, `non-applicable`), facultatifs `localisation`, `licence_url`, `attribution`, `modifications`, `notes`.
- **tests.json** : `id`, `connaissance_id`, `type` (`reponse` | `publication`), `entree`, `attendu` (`accepter` | `refuser`), `note` facultative. Les tests `reponse` sont joués avec la politique `correction` de la connaissance ; un test qui ne donne pas le résultat attendu fait refuser le lot.

## Changements par rapport à la proposition v0.1 (motivés)
| Changement | Raison |
|---|---|
| `notion_id` obligatoire (ASCII, stable) | L'index et la couverture se font par identifiant, pas par mots-clés (constat P1 `notionsSansQuestion`). `notion` reste le libellé. |
| `correction` réduit à `stricte`, `souple`, `numerique`, `variantes-explicites` | Ce sont les seules politiques que l'importateur sait rejouer. `unites`, `liste-ordonnee`, `liste-libre` reviendront avec leur correcteur et leurs tests. |
| `unite` facultatif (numérique) | Même grammaire que le serveur (`nombreStrict_` de `src/Code.gs`, lue telle quelle par l'importateur : une seule source). |
| `schema_id` et `zone` retirés | Les schémas et leurs zones vivent dans `docs/illustrations/index.json` ; le lien sera ajouté en v1.1 avec le contrôle de résolution. |
| Statut `candidate` ou `rejected` seulement à l'import | `reviewed` et `published` sont décidés dans le dépôt par le propriétaire, jamais déclarés par le producteur. |
| Tests : `type` = `reponse` ou `publication` | Le test ne redéclare pas la politique de correction : il ne peut pas la contredire. |
| `manifest.status` au lieu de `statut` | Même nom que dans les connaissances. |
| Tailles maximales sur les textes | Bornes identiques à celles des quiz (pas de leçon entière dans un fait). |
| `sources.licence` en liste fermée ; NC, ND, SA refusés | Politique DROITS-ET-RECHERCHE ; SA en attente d'une décision du propriétaire. |

## Ce que l'importateur refuse
Schéma non respecté ; id en double (lot ou dépôt, même version) ; source citée absente ; bonne réponse aussi listée en confusion ; réponse numérique illisible ; test faux ou orphelin ; balise HTML ou caractère de contrôle dans un texte (tout texte est une donnée) ; ressource redistribuée sans licence compatible ; CC BY / LO 2.0 sans `licence_url` ni `attribution` ; date de consultation future.
Avertissements (le lot passe) : source jamais citée, connaissance sans test ou sans test négatif, revue échue (en candidat), variantes ignorées en correction stricte.

## Licences (décision du propriétaire, 5 déc. 2026)
- **Connaissances publiées** (reformulations et créations originales du lot) : **CC BY-NC 4.0**, attribution « SoccaQuiz (leian) ». L'index l'indique (`licence`).
- **Sources redistribuées** : CC0, domaine public (PDM), Licence Ouverte 2.0 ou CC BY 4.0 seulement, attribution conservée dans `sources.json`. **CC BY-SA refusée** (son partage à l'identique imposerait sa licence aux connaissances), ainsi que NC et ND (conditions qu'on ne contrôle pas).
- Une source `verification_only` n'est pas redistribuée : aucune licence exigée, mais aucun texte recopié.

## Règles de publication (lots validés, `index`)
Statut `reviewed` ou `published`, au moins une source existante ; en `sst` et `culture-territoriale` : `jurisdiction`, `effective_from`, `review_due` obligatoires et revue non échue. L'index ne reprend que les connaissances `published`. Un lot valide au schéma n'est pas pour autant exact : la vérification documentaire et la revue du propriétaire restent nécessaires.
