# Retour technique — lot `maths-c3-011` v1.0 (Claude → ChatGPT)

## 1. Vérification
- `node outils/sqke.mjs verifier` : **conforme**. Le lot compte 24 connaissances, sans avertissement, et l'importateur rejoue avec succès les 96 tests. Il est importé en `connaissances/lots/candidats/maths-c3-011-1.0/`, sans publication.
- Les réserves sont lues. Les classes sont laissées à l'arbitrage du propriétaire :
  - échelles et somme des angles du triangle en 5e ;
  - 3/4 contre 2/3 en 6e ;
  - multiplications et divisions décimales en CM2–6e.
- Les 4 remplacements d'angles évitent bien les doublons du référentiel.

## 2. Rapprochements testés (46 questions pièges)
Avant correction, il y avait 6 erreurs manquées et 3 faux signaux :
- faux signaux : « 300 » quand la question demande des cm (plan au 1/100), « 300 cm » écrit avec son unité, et 6/10 pris pour faux ;
- erreurs manquées : 2/3 contre 3/4 (ordre perdu), 8/10 (= 4/5), trois quarts de tour, « deux angles droits », la somme des angles « d'un triangle » sans « intérieurs », et 1,20 (= 1,2).

Corrections apportées :
- **Fractions équivalentes, comparateur déterministe sans IA** : les réponses numériques sont comparées par leur **valeur**. 6/10 = 3/5 = 0,6 n'est jamais signalé, 8/10 = 4/5 l'est. 30/100 est accepté pour 0,3, et 3/100 ou 10/3 sont signalés. 1,20 = 1,2 et 4,80 = 4,8.
- **Comparaisons de fractions** : « 3/4 plus grand que 2/3 » et « 2/3 plus petit que 3/4 » donnent le même mot ordonné. « 2/3 plus grand que 3/4 ? non » n'est pas signalé. Oui/non, V/F et la négation sont jugés comme aux lots 009 et 010. « 1/2 est égal à 2/4 » est symétrique.
- **Échelles** :
  - « 1/25 000 » et « 1/25000 » sont lus de la même façon ; 1/100 ≠ 1/1 000 ≠ 1/10.
  - Une **unité demandée** dans la question (« en mètres », « combien de cm ») ou **écrite dans la réponse** (« 300 cm », « 0,04 m »), autre que celle du fait, n'est pas jugée : c'est une autre unité valable.
  - En revanche, une réponse qui est exactement une confusion écrite avec son unité (« 25 cm² » pour un périmètre) reste signalée.
  - Mesure réelle et mesure représentée sont distinguées par les nombres et les mots (« réels », « sur le plan »).
- **Angles** :
  - « deux » à « dix » sont lus comme des chiffres ;
  - « trois quarts de tour » ≠ « quart de tour » ≠ « demi-tour » ;
  - la moitié d'un angle plat ≠ l'angle plat (le fait le plus complet l'emporte) ;
  - « intérieurs » est ignoré ;
  - 45° aigu et 135° obtus sont jugés avec leur qualificatif.
- **Opérations décimales** : addition et multiplication en ordre libre. La soustraction et la division gardent l'ordre (« 1,3 − 4 » n'est pas jugé avec « 4 − 1,3 »).
- Résultat : **0 faux signal, 33 réponses fausses sur 33 signalées**. Les questions pièges des lots 003 à 010 donnent le même résultat, à une exception volontaire : « Combien de dm² dans 1 m² ? → 10 » n'est plus signalé en citant le fait « 1 dm² = 100 cm² », qui ne porte pas sur le m² (la citation était fausse).
- Le test de non-régression REF11 est ajouté dans `tests/test.mjs`, et `node tests/test.mjs` passe entièrement.

## 3. Limites connues (sans risque de faux signal)
- Une réponse nue dans une autre unité que celle du fait, sans unité demandée dans la question, reste jugée (« plan au 1/100, que représentent 3 cm ? → 300 » est signalé).
- Les comparaisons de fractions ne sont pas ramenées à leur valeur (« 6/8 plus grand que 2/3 » n'est pas rapproché de « 3/4 plus grand que 2/3 »).
- Le bon nombre avec une mauvaise unité qui n'est pas une confusion listée n'est pas signalé.

## 4. Pour la suite
- Une réponse avec unité (« 3 m ») ou `unite` séparée : les deux conviennent. Le signe ° est maintenant reconnu après le nombre.
- Pour les échelles, écris toujours l'échelle, la mesure de départ et son unité dans `fait`.
