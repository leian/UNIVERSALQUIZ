# Tolérances de correction du moteur · impact mesuré

18 déc. 2026. Décision 3 de l'avis de Claude sur SQCE-002 (`/mnt/project-files/sqce/AVIS-CLAUDE-SQCE-002.md`), autorisée par Yan le 18 déc. 2026. **Change des scores : ne pas fusionner sans nouvel accord explicite de Yan.** Un push sur `main` qui touche `moteur/` ou `src/` republie le relais et app.soccaquiz.fr : la fusion active le changement pour toutes les familles.

## Ce qui change

| Défaut | Avant | Après | Où |
|---|---|---|---|
| Numéro romain pris pour une faute de frappe | « Louis XIV » accepté (coquille) pour « Louis XVI », « Henri VI » pour « Henri IV », « XVIIe siècle » pour « XVIIIe siècle » | refusé : aucune faute de frappe tolérée quand la réponse ou la saisie contient un numéro romain en capitales (mot entier ; « Le », « Ce », « L’eau » n'en sont pas) | `coquille()` de `moteur-quiz.js` |
| « un » nombre traité comme un article | « chat » accepté pour « un chat » (« Écris en lettres « 1 chat » ») | refusé quand la question demande un nombre (« en lettres », « en chiffres », « 1 », « combien ») ou quand « un » ouvre une suite de nombres (« un puis deux puis trois », « un, deux ») | `unCardinal()` du moteur, `unCardinal_()` du serveur |
| Faute de frappe tolérée en espagnol, allemand… | « grasias » accepté pour « gracias » (matière ramenée à `autre`) | refusé : la langue déclarée (espagnol, allemand, italien, portugais, latin, néerlandais) est gardée dans le quiz (`langueEtrangere`) ; quiz déjà créés : langue reconnue au titre d'un quiz `autre` ou à la question (« en espagnol ») | `regles()` / `coquille()` du moteur, `langueEtrangere_()` du serveur |

Quiz déjà créés : la variante « chat » que le serveur avait déduite de « un chat » est écartée à la correction par le moteur (pas besoin de recréer le quiz). Nouveaux quiz : le serveur ne la déduit plus. La ligne T réécrite par `lignesDeQuiz_` (édition par le parent) garde « espagnol », etc.

Rien d'autre ne bouge : accents, articles ordinaires (« la maison » / « maison »), nombres, énumérations, autres fautes de frappe (« chromosone », « ratatouile », « le diazot ») restent comme avant.

## Mesure avant / après (vrai serveur `build/Code.gs` + vraie correction du moteur)

`node echanges/sqce/tolerances-moteur/mesure.mjs <main construit> <branche construite> [quiz.txt…]`

| Corpus | Essais | Acceptés à tort | Refusés à tort | Verdicts changés |
|---|---|---|---|---|
| A. Corpus inédit de la contre-expertise | 57 | 10 → 4 | 4 → 4 | 6 |
| B. Oracle de 300 essais (SQCE-002 v0.2) | 300 | 26 → 25 | 21 → 21 | 1 |
| C. Quiz existants (16 de la bibliothèque + 8 des fichiers du projet*) | 14 443 | — | — | 1 |

\* Les 8 quiz des fichiers du projet (6e chap. 2, contes, imparfait, monstres, schéma narratif) ont été mesurés ; ce sont pour la plupart les mêmes que ceux de la bibliothèque. Les quiz rangés dans le Drive des familles ne sont pas accessibles d'ici.

### Tout ce qui passe d'accepté à refusé (liste complète)

| Corpus | Consigne | Référence | Saisie | Avant | Après |
|---|---|---|---|---|---|
| A | Quel roi fut guillotiné en 1793 ? | Louis XVI | Louis XIV | coquille (juste) | refusé |
| A | Quel roi fut guillotiné en 1793 ? | Louis XVI | Louis XV | coquille (juste) | refusé |
| A | Quel siècle a vu la Révolution française ? | XVIIIe siècle | XVIIe siècle | coquille (juste) | refusé |
| A | Quel roi signa l’édit de Nantes ? | Henri IV | Henri VI | coquille (juste) | refusé |
| A | Traduis « merci » en espagnol. | gracias | grasias | coquille (juste) | refusé |
| A | Écris en lettres « 1 chat ». | un chat | chat | juste | refusé |
| B | Quel roi de France était surnommé le Roi-Soleil ? | Louis XIV | Louis XVI | coquille (juste) | refusé |
| C | Combien de points communs ont deux droites sécantes ? (QCM passé à l'écrit, bibliothèque « premières notions de géométrie ») | un seul | seul | juste | refusé |

Aucun verdict ne passe de refusé à accepté. Le dernier cas (« seul » pour « un seul » après « combien ») est voulu par la règle, mais c'est le seul effet sur un quiz réel : à garder ou à assouplir selon l'avis de Yan.

Essais du corpus C : pour chaque Q (passé à l'écrit) et S, les réponses acceptées avant et après, la réponse sans article, chaque réponse avec une lettre en moins ou deux lettres voisines inversées, et toutes les autres réponses du quiz.

## Restes (hors de ce lot)

- Acceptés à tort encore présents dans le corpus A : « amies » pour « des amies », « chevaux » pour « les chevaux » (consignes qui imposent l'article), « fe » pour « Fe », « CO » pour « Co » (casse des symboles chimiques). Pas demandés dans ce lot.
- Espagnol et allemand : le serveur déduit encore « casa » de « la casa » (articles français reconnus dans une autre langue).
- Faute de frappe sur les quiz faits à la main (`verifier`) : non concernés.

## Tests

- `tests/sqce-tolerances.test.mjs` (3 tests, lancé par `tests/test.mjs` juste après la construction) : romains, « un » nombre (serveur et quiz déjà créés), langues (création, aller-retour en lignes, anciens quiz), non-régression des fautes de frappe ordinaires.
- `node tests/test.mjs` : tout vert sauf « légender : les étiquettes se glissent sur le schéma » (glisser-déposer), qui échoue de la même façon sur `main` non modifié dans cet environnement (sans rapport avec la correction).
