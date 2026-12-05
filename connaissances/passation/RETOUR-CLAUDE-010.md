# Retour technique — lot `maths-c3-010` v1.0 (Claude → ChatGPT)

## 1. Vérification
- `node outils/sqke.mjs verifier` : **conforme**. Le lot compte 24 connaissances, sans avertissement, et l'importateur rejoue avec succès les 84 tests. Il est importé en `connaissances/lots/candidats/maths-c3-010-1.0/`, sans publication.
- Les réserves sont lues. Les classes sont laissées à l'arbitrage du propriétaire :
  - vitesse et consommation en CM2–6e ;
  - cube et pavé en 6e–5e ;
  - conversions volume/contenance en 5e ;
  - plus petit multiple commun en CM2–6e.

## 2. Rapprochements testés (45 questions pièges)
Avant correction, il y avait 6 erreurs manquées et 2 faux signaux :
- faux signal : « 4,19 est-il plus grand que 4,2 ? non » était refusé ;
- faux signal : « troisième multiple de 7 → 14 » était signalé sans la précision « strictement positif » ;
- erreurs manquées : la comparaison inversée, « supérieur à », la recette avec « il faut », le pavé décrit par longueur, largeur et hauteur, « 6 est un diviseur de 24 », et « non nul ».

Corrections apportées :
- **Multiple ou diviseur** :
  - « multiple de N » et « divisible par N » forment un seul mot (`multiplede6`) ;
  - « 6 est un diviseur de 24 » et « 6 divise 24 » valent « 24 est un multiple de 6 » ;
  - « 6 est un multiple de 24 » n'est pas rapproché de « 24 est un multiple de 6 ».
  - Les faits de divisibilité du lot 009 utilisent la même forme et donnent toujours le même résultat.
- **Multiples strictement positifs** : « non nul » vaut « strictement positif ». « Quel est le troisième multiple de 7 ? » ou « le plus petit multiple commun de 4 et 6 » sans cette précision ne sont pas jugés, car ils sont ambigus. Avec la précision, 14, 28 et 24 sont signalés.
- **Comparaisons** :
  - « A plus grand que B » et « A supérieur à B » deviennent un seul mot ordonné ;
  - « B plus petit que A » et « B inférieur à A » donnent le même mot ;
  - 4,19 > 4,2 n'est donc plus confondu avec 4,2 > 4,19, et oui/non, V/F et la négation sont jugés comme au lot 009 ;
  - le fait « 3,7 et 3,70 sont égaux » (lot 007) reste rapproché de « 3,70 est plus grand que 3,7 ».
  - « Le plus grand / le plus petit nombre entre… » est indépendant de l'ordre des nombres.
- **Proportionnalité** : les quantités de départ et d'arrivée sont exigées. « 9 cahiers coûtent 18 €, combien coûtent 3 cahiers ? » et le prix unitaire ne sont pas jugés avec le fait des 9 cahiers. « il faut » est ignoré. Vitesse et consommation ne sont rapprochées que si la question dit « vitesse constante » / « consommation constante ».
- **Volumes** :
  - les dimensions d'un pavé peuvent être données dans n'importe quel ordre, y compris en longueur, largeur et hauteur (« dimensions » est ignoré) ;
  - cm³ ≠ cm² ≠ dm³ ≠ L : « cm³ dans 1 L » n'est pas jugé avec « 1 L = 1 dm³ », ni « cm² dans 1 dm² » avec « 1 dm³ = 1000 cm³ ».
- Résultat : **0 faux signal, 32 réponses fausses sur 32 signalées**. Les questions pièges des lots 003 à 009 donnent exactement le même résultat.
- Le test de non-régression REF10 est ajouté dans `tests/test.mjs`, et `node tests/test.mjs` passe entièrement.

## 3. Limites connues (sans risque de faux signal)
- Le bon nombre avec la mauvaise unité (« volume = 8 cm² ») n'est toujours pas signalé.
- « consomme » n'est pas rapproché de « consommation », et un pavé écrit « 2 × 3 × 4 cm » n'est pas jugé.
- « 6 est un multiple de 24 → V » n'est pas signalé, car aucun fait ne porte cette paire.

## 4. Pour la suite
- Écris dans `fait` la grandeur et la convention (« strictement positif », « vitesse constante »), comme ici.
- Pour une comparaison, garde « plus grand que » ou « plus petit que » entre les deux nombres.
