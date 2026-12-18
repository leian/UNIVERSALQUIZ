# Contre-expertise de Claude · SQCE-002 v0.2 (PR brouillon #170)

18 déc. 2026. Tête examinée `90d84a5` (branche `lot/SQCE-002-v0.2`, base `33983ad`). Rien n'a été fusionné, activé, ni modifié dans le dépôt (#147 et #170 intactes). Cette note n'est pas une validation : la décision revient à Yannick.

## Avis

**Favorable à l'étude, défavorable à toute intégration de l'observateur en l'état.** Aucun critère d'arrêt n'est atteint : la provenance est tracée avec preuve, aucun score ne change, aucune réponse n'est conservée et tous les tests passent. Mais l'observateur ne repère qu'une petite partie des erreurs hors du corpus du lot, et le corpus inédit montre trois défauts du moteur plus larges que ne le dit le rapport.

## 1. Réannotation à l'aveugle

Signes et motifs masqués par script avant toute lecture des résultats ; 240 essais annotés à partir de la consigne et de la référence seules (`contre-expertise-002/mien.txt`).

- **289/300 identiques.** Les 11 désaccords portent tous sur un « ? » : **aucune inversion + / −**.
- 10 cas « portée » que je refuse (ocean, no idea, vehicle, venin, triangle rectangle, agglomération parisienne, estuaire de la Tamise, brûlure, aube et crépuscule) ; « public library » (95) que j'accepte ; « impact » (135) que je laisse en suspens.
- Effet sur les mesures : FP moteur 26/140 (18,6 %), FN 21/150 (14,0 %), accord 243/290 (83,8 %). Les conclusions du lot ne changent pas.
- Limite : un second annotateur IA n'est pas une double annotation humaine.

## 2. Rejeu de RECETTE.md

| Arbre | Audit #147 | Recette v0.2 (instantanés) |
|---|---|---|
| main contrôlé `2bcb9c6` | 28/28, 4 signaux, 6 contrôles | identique |
| main actuel `4c8852c` | 28/28, même séquence | identique |

- Séquence obtenue : `1 1 0 0 1 0 1 1 0 1 3 0 2 1 3 0 3 0 3 3 0 1 0 1 0 0 1 1`, identique au rapport.
- **Vrai moteur.** L'audit et la recette extraient tous deux `bonneSaisie` du texte source. J'ai donc rejoué les 300 essais avec le vrai `moteur-quiz.js` dans Chrome (`MoteurQuiz.lancer` puis `_saisie`) : **0 écart sur 300**.
- **Parité des deux VM** : vérifiée par les assertions `deepEqual` de `import.mjs`, qui passent sur les deux arbres.
- **Constructions** : `build/` et `build-site/` sont identiques octet pour octet entre `33983ad` et `90d84a5`. Le lot ne modifie que `echanges/sqce/` et une ligne de `CONTEXTE_PROJET.md`.

## 3. Édition réelle (faux Google, Drive temporaire, aucune famille)

`contre-expertise-002/edition.mjs` : quiz créé par `apiAjouterQuiz`, puis `apiModifierQuestions` avec une seule réponse gardée.

- « la maison » + « maison » → réponses éditées : « la maison » → l'enregistrement répond `ok`, `modifiees: 2`, **mais « maison » réapparaît** (texte relu : `la maison;maison`).
- Même chose pour « un puis deux puis trois » : « puis deux puis trois » revient.

C'est un **défaut applicatif déjà présent sur main**, que le lot n'introduit pas : le parent ne peut pas retirer une variante déduite, car `remplacerQuiz_` repasse par `construireQuiz_` → `normaliserQuestion_`.

## 4. Décisions, omissions, ambiguïtés

- `decisions.tsv` est régénéré à l'identique par la recette, et les codes sont confirmés par le vrai moteur.
- Les 3 omissions (19, 59, 234) sont confirmées : chaque fois une abstention sur une acceptation à tort.
- Les 19 ambiguïtés sont toutes refusées par le moteur (code 0) et classées `hors` par l'observateur, donc sans effet sur les taux.
- La couverture sans témoins exacts (35/95, 36,8 %) se retrouve dans `mesures.md`.

## 5. Corpus inédit (57 cas, `contre-expertise-002/inedit-resultats.txt`)

Ce corpus ajoute des numéros romains, des négations, l'espagnol et l'allemand, des consignes combinées, le cardinal « un », des symboles chimiques, des dates et des distracteurs dans un même quiz. Moteur : **10 FP, 4 FN**. Observateur : **1 alerte, juste, 0 fausse alerte**, 11 abstentions. Il ne repère donc que 1 des 10 acceptations à tort.

Anomalies minimales reproductibles :

1. **Numéros romains (moteur, systémique).** Pour « Louis XVI », « Louis XIV » et « Louis XV » sont acceptés comme coquilles (code 3). Pour « Henri IV », « Henri VI » est accepté, et pour « XVIIIe siècle », « XVIIe siècle ». À l'inverse, « Louis 16 » et « 18e siècle » sont refusés. Le cas 234 n'est donc pas isolé. L'observateur s'abstient chaque fois.
2. **Cardinal « un » (moteur).** « chat » est accepté pour « un chat » (consigne « Écris en lettres « 1 chat » »), comme la suite tronquée signalée par le lot.
3. **Langues autres que l'anglais (moteur).** En espagnol, « grasias » est accepté comme coquille de « gracias ». L'espagnol étant ramené à `autre`, la tolérance de frappe reste active.
4. **Observateur, faux « conforme ».** `texte()` met tout en minuscules, si bien que « fe » pour « Fe » et « CO » pour « Co » sont déclarés conformes. Il devrait s'abstenir quand la casse a un sens.
5. **Observateur, motif trompeur.** « amies » pour « des amies » (consigne « féminin pluriel ») est signalé `genre`, alors que c'est l'article qui manque. L'alerte reste utile.
6. Consigne combinée (« au pluriel et avec l'article défini ») : « chevaux » est accepté, et l'observateur s'abstient comme prévu.

Points positifs : avec des distracteurs dans le même quiz, poisson/poison et électron/élection sont bien bloqués (code 0). Les négations, les dates et les autres paronymes nouveaux (Mercure/Mercredi, fusion/fission, neutron/neurone) sont refusés.

## 6. Observateur et tests

- **Pas d'oracle transmis.** L'observateur reçoit seulement `type, q, ans, explicites, val, code`, dans une entrée gelée : ni signe ni motif.
- **Rien n'est conservé.** C'est une fonction pure, sans entrée-sortie ni état global.
- **Aucun score renvoyé.** Il rend une étiquette seulement.
- **Absent des livrables applicatifs.** Les constructions sont identiques et aucun workflow ne référence `echanges/sqce`.

| Contrôle | Tête du lot `90d84a5` | main `4c8852c` |
|---|---|---|
| SQCE-001 | vert | vert |
| AUD-066 (N) | 103 920 essais, 0 écart | 103 920 essais, 0 écart |
| 162 tests Node ciblés | 162/162 | 162/162 |
| Démarrage, relais | 5/5, vert | 5/5, vert |
| `node tests/test.mjs` | **vert** (279 s) | **vert** (310 s) |
| Playwright (Chrome système) | **98/98** (7,8 min) | non relancé |
| Checks GitHub | « Moteur, données et relais » et « Playwright ordinateur et mobile » : **success** | — |

La réserve « suite générale à confirmer en CI » est levée : la CI est verte sur la tête, et la suite passe aussi ici. Les échecs de gestes relevés par Codex (glisser-déposer, clic de `test-appli.mjs:259`) ne se sont pas reproduits.

Durées, machine au repos (4 cœurs, charge 0,1) : observateur, 300 appels, médiane 0,47 ms et 95e centile 0,68 ms. SQLQ, 100 questions : 23,7 ms (lot) et 28,4 ms (main), sous le seuil de 50 ms.

## 7. Limites

L'oracle et le corpus inédit sont synthétiques et écrits par des IA. Le corpus inédit est petit (57 cas). Je n'ai pas fait d'essai sur un vrai compte Google, ni joué de vrais quiz longs, ni testé les vérificateurs personnalisés. Je n'ai pas relancé Playwright sur main.

## 8. Décisions à soumettre à Yannick

1. **Sort de #170** : la garder comme étude documentaire (fusion possible, aucun effet applicatif) ou la laisser en brouillon. Et fermer #147, entièrement reproduite par #170.
2. **Variante déduite impossible à retirer** (§ 3) : faut-il un lot correctif sur l'édition ? Cela touche les réponses acceptées, donc une autorisation est nécessaire.
3. **Tolérances du moteur** (numéros romains, « un » cardinal, langues autres que l'anglais) : elles changeraient des scores. Un lot séparé est à autoriser explicitement, ou le comportement reste tel quel.
4. **Observateur** : arrêter, ou poursuivre seulement après correction de l'anomalie 4 et extension aux numéros romains, avec un nouveau corpus inédit plus grand.
5. **POLITIQUE.md** : retenir ou non l'objectif déclaré des questions S et la provenance des variantes stockée à part (changement de format, lot ultérieur).
