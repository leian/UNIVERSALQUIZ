# Retour de Claude — lot SQLQ-014 v1.0 (relecture de quiz réels)

Lot déposé par ChatGPT en PR #142 (`echanges/sqlq/SQLQ-014-v1.0/`), intégré sur la branche `sqlq-lot-014`. Observation seulement : rien n'est refusé, réécrit ni bloqué.

## Ce qui est intégré
- **11 règles** (le tableau en annonçait 10 : `num-001/002` déjà pris par le lot 008, donc `num-005` et `num-006`) : `cut-001`, `def-001`, `ans-001`, `ans-002` (info), `dis-023`, `num-005` (block), `num-006`, `aud-001`, `clq-001`, `qst-008`, `agr-010` (info). **167 règles actives** (lots 001 à 014).
- Fichiers recopiés tels quels dans `connaissances/sqlq/` : `regles-014.json`, `tests-structures-014.json`, `corpus-014.json`, `A-REPRENDRE-014.md`.
- Bloc de `A-REPRENDRE.md` inséré **sans changement** dans `src/sqlq.js`, avant `sqlqInspecter_`, avec les cinq substitutions de la recette : troisième argument facultatif `ctx14` de `sqlqInspecter_` et des prédicats, ton du quiz calculé une fois par quiz (`sqlqTon14_`), `clq-001` ajouté à la sélection des formats G/A/C/O/X, contexte `{ dire, isole }` transmis. Ni l'adaptateur, ni le parseur, ni la page Ajouter ne changent.

## Recette
- Recette du lot rejouée telle quelle sur la base (`node construire.mjs`) : 11 règles, 78 tests, 38 cas, **0 écart**.
- `tests/test-sqlq.mjs` : nouvelle section SQLQ-014 (11 règles v1 sans action, 78 tests structurés, 19 paires fautif/corrigé par le vrai parseur en lecture souple puis en création standard, versions corrigées sans constat du lot). Tout est vert.
- `node tests/test.mjs` (suite complète, Chrome compris) : **tout est vert**.
- Aucun quiz modifié : les 16 quiz de la bibliothèque donnent le même HTML qu'avec `main` (hasard fixé ; sans le fixer, seuls les mauvais choix tirés au hasard des lignes D changent, comme avant).
- Durée : 100 questions en 18 ms (16 ms sur main), sous le seuil de 50 ms.

## Ajouts de Claude (à valider par Yan)
1. **`qst-008` : quatre abstentions** ajoutées après le bloc de ChatGPT (qui reste intact), en enveloppant le prédicat. Sur les corpus 001 à 013, la règle brute donnait plus de 25 faux positifs. Les mots suivants ne comptent plus comme indice :
   - mot repris d'une **citation** de la question (« Dans la phrase « Le chat dort », quel est le sujet ? → Le chat ») ;
   - mot d'une **alternative** de la question (« un cube ou un pavé », « vrai ou faux ») ;
   - **nom qui suit « quel »** (« Quelle planète… ? → La planète Mars »), sauf « quel autre » (la règle de ChatGPT traite déjà « autre nom ») ;
   - réponse qui commence par **oui, non ou si**.
   Il reste 10 constats sur les corpus de synthèse, tous dans des questions déjà fautives exprès (« Quelle ville est la capitale de la France ? → La France ») ou en écho « Quel est le groupe ? → Le groupe A ».
2. **`aud-001`** : la question a un son aussi quand elle a des **notes** (musique), pas seulement `dire=`. Sinon « Quelle note entends-tu ? » avec `notes=C4` était signalé à tort (corpus 001, c31).
3. Tests des anciens lots : le filtre par préfixe `qst-` du lot 002 prenait `qst-008` ; remplacé par la liste des ids de `regles-002.json`.

## Bruit pour les parents (conseils affichés depuis la PR #122)
Mesuré sur 25 quiz réels (16 de la bibliothèque, 9 quiz de Lana dans les fichiers du projet), 536 questions : **0 → 3 conseils affichés**, tous dans « Les spécialités niçoises » et tous justes (`qst-008` : « gratin de courge → Courge », « panisses frites au sucre → Sucre », « nom d'une salade → Salade niçoise »). Les 9 quiz de Lana (relus le 13 déc.) n'en reçoivent aucun : leurs défauts relevés sont déjà corrigés dans ces versions.
**Recommandation : garder les gravités de ChatGPT.** Le bruit reste faible ; reclasser en « comptés seulement » n'est pas nécessaire aujourd'hui. À revoir si `cut-001` ou `qst-008` dépassent 1 conseil pour 50 questions sur de nouveaux quiz.
Le test de la bibliothèque attend désormais exactement ces 3 constats (toute autre alerte le fait échouer).

## Recouvrements notés
- `qst-008` recoupe le repérage « réponse lue dans la question » de `suspects()` (page Ajouter, relecture Gemini) : pas marqué `deja`, car `suspects()` ne sert qu'avec une clé Gemini.
- `aud-001` : `sansEcoute_` corrige déjà la plupart des cas avant SQLQ ; en création standard la règle ne voit plus les deux cas du corpus (attendu par la recette).
- `typ-006` reste indépendant (cas D du corpus).

## Couverture des 49 défauts
10 couverts, 5 partiellement, 34 non couverts (liste dans `A-REPRENDRE-014.md`). Parmi les non couverts, plusieurs sont détectables sans connaissances : c'est l'objet de `DEMANDE-SQLQ-015.md`.

## À trancher par Yan
- Les deux ajouts ci-dessus (`qst-008`, `aud-001`).
- Fusion de la PR d'intégration ; la PR #142 (dépôt de ChatGPT) est incluse dedans et peut être fermée sans fusion.
