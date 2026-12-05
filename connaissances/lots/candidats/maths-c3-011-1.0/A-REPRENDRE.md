# Lot maths-c3-011 v1.0 — Réserves et recette

Statut candidat. Formulations originales : publication prévue sous CC BY-NC 4.0, attribution SoccaQuiz (leian). Les deux programmes ministériels servent uniquement à la vérification, sans redistribution. Aucun visuel. Aucun changement GitHub.

## Adaptations documentaires
- Le référentiel main consulté contient 243 faits. Les angles droit (90°), plat (180°), plein (360°, équivalent au tour complet) et obtus de 120° sont déjà couverts. Remplacements respectifs : somme de deux angles droits, moitié d’un angle plat, trois quarts de tour, angle obtus de 135°. Les applications sont nouvelles mais apparentées aux acquis existants.
- Fraction 3/5 : choisir entre les deux écritures proposées, sans saisie libre d’une fraction équivalente. Pour 0,3, demander précisément le dénominateur 10. Les politiques numériques du contrat ne savent pas comparer les fractions ; variantes-explicites employée pour ces deux faits. Ne jamais présenter 6/10 comme une mauvaise valeur de 3/5, ni 30/100 comme une mauvaise valeur de 0,3.
- Maquette : 30 cm est la longueur SUR la maquette, et non la longueur réelle. Échelles de réduction, même unité avant application du facteur. Pour une carte, distance mesurée sur la carte, pas longueur d’un itinéraire routier.
- Classes : BO cycle 3 du 17 avril 2025, applicable à toutes ses classes en 2026-27, sections fractions (pages 6, 10, 15-16) et opérations (pages 7, 11, 13-14). Addition/soustraction proposées CM1–6e ; multiplication par entier et division décimale proposées CM2–6e, comme les opérations par 10 et 100 (classe minimale prudente). Comparaison 3/4 et 2/3 en 6e, par mise au même dénominateur ; autres cas simples CM1–6e. La granularité précise de ces applications reste une proposition pédagogique, non un inventaire exhaustif des classes possibles.
- Échelles : BO cycle 4 du 5 mars 2026, applicable en 5e en 2026-27, page 18 (proportionnalité). Classe 5e retenue pour les six exercices ; une introduction en 6e par proportionnalité est possible mais non retenue sans confirmation explicite.
- Somme des angles intérieurs du triangle : 5e, géométrie plane euclidienne (BO cycle 4, page 13). Les applications de mesures d’angles sont proposées en 6e ; les exercices précis de rotation et de somme d’angles ne sont pas individuellement prescrits. Les classes restent soumises à l’arbitrage du propriétaire.

## Recette indépendante du code main
Fonction ecartsReferentiel extraite de src/page-ajouter.html, exécutée avec docs/connaissances/referentiel.json (243 faits), hors interface. Résultats conformes aux cinq attentes :
1. 4,19 plus grand que 4,2 ? non : aucun signal.
2. 6 est un diviseur de 24, F : signal, fait « 24 est-il un multiple de 6 ? Oui. ».
3. Troisième multiple de 7 sans convention, 14 : aucun signal.
4. 9 cahiers coûtent 18 €, prix de 3 cahiers, 6 : aucun signal.
5. 1 L en dm³, 1000 : signal, fait « 1 L correspond à 1 dm³. ».

## Tests à approfondir par Claude
- Fraction ordonnée : 2/3 plus grand que 3/4, et négations ; distinction entre comparaison et égalité, et entre réponse fractionnaire et décimale.
- Échelles : 1/100 contre 1/1 000, espaces dans 1/25 000, sens plan vers réel et inverse, unités exigées. 30 cm sur maquette contre 30 cm réels. Éviter les faux signaux lorsque la bonne valeur numérique s’exprime dans une autre unité valide que celle du contexte.
- Angle droit / somme de deux angles droits, angle plat / moitié d’un angle plat, quart / trois quarts de tour ; 45° aigu et 135° obtus. Les nouveaux faits doivent conserver les qualificatifs et les nombres.
- Opérations décimales : addition/soustraction non commutative pour la soustraction ; virgule ou point, opérandes et résultat conservés.
- Limite héritée du lot 010 : le bon nombre avec une unité incorrecte peut échapper au rapprochement, même si le correcteur numérique le refuse.

## Contrôles de livraison
24 faits, 42 confusions (une seule pour les questions fermées oui/non et la comparaison à deux choix), 96 tests de réponse réussis sous Node.js avec les règles numériques et textuelles reproduites du code consulté. Identifiants et formulations exactes comparés aux archives locales 001–010 ; revue ciblée du référentiel publié sur GitHub. L’importateur complet officiel, la recette Playwright et les rapprochements du nouveau lot n’ont pas été exécutés. SHA non épinglé (reference_sha null). La validation et la publication restent au propriétaire. Les raisons des distracteurs sont des hypothèses d’erreurs pédagogiques, non des fréquences mesurées.
