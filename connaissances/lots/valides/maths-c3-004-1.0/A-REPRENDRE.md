# Réserves et recette — maths-c3-004 v1.0

Date : 5 décembre 2026. Lot candidat, non publié. Formulations et distracteurs originaux destinés à CC BY-NC 4.0, attribution SoccaQuiz (leian). Les deux annexes officielles sont utilisées exclusivement pour vérifier les connaissances et leur niveau, sans redistribution de texte. Aucune image.

## Niveaux scolaires

- Tables : CE1 à 6e. Le programme du CE1 couvre les facteurs de 0 à 10, avec consolidation au CE2 puis au cycle 3. Les six produits sont calculés indépendamment.
- Quarts et demi-heures, 1 h 30 min et 2 h : CE1 à 6e. Le BO cycle 2, pages PDF 28–29, confirme les fractions d'heure et les calculs de durées ; l'écriture fractionnaire de la durée est à accompagner d'une formulation orale en CE1. Les deux conversions composées sont des applications, pas des faits à mémoriser explicitement énumérés par le BO.
- 1 j = 1 440 min : CM1 à 6e, application de 24 × 60, et non automatisme explicitement énuméré pour chaque classe. CE2 éventuellement envisageable après arbitrage ; non attribué ici. Jour conventionnel de 24 h, pas intervalle civil traversant un changement d'heure.
- Pavé droit et pyramide à base carrée : CE2 à 6e. CE1 travaille déjà le vocabulaire des solides mais n'est pas retenu pour les dénombrements sans support. Le BO CE2 (page PDF 35) demande de décrire les solides et dénombrer leurs éléments ; les six nombres précis découlent de leur géométrie. Pour CE2, privilégier la manipulation ou un dessin, non fourni dans le contrat v1.
- Triangle équilatéral et isocèle : CM1 à 6e. Le BO cycle 3 (pages PDF 20–23) prévoit les définitions et propriétés des figures. Isocèle : au moins deux côtés égaux ; le nombre 3 n'est pas un distracteur, car un triangle équilatéral est aussi isocèle. Le contexte demande le minimum. Ne pas transformer ce fait en question portant sur un nombre exact sans préciser le minimum.
- Triangle rectangle, rectangle et carré : CE1 à 6e (BO cycle 2, page PDF 34). Losange : CE2 à 6e (page PDF 36). Les propriétés sont des connaissances mathématiques, les nombres sont déduits des définitions. Les classements en 6e incluent les acquis consolidés, pas uniquement les introductions de notions.

## Compatibilité du référentiel et limites de rapprochement à tester

Les faits sont courts ; les fractions d'heure sont écrites sous la forme demandée (1/4 h, 1/2 h, 3/4 h). Le résultat 1440 est écrit sans espace dans `fait` pour être retiré exactement par le rapprochement ; les tests acceptent aussi 1 440 min. Les unités sont toutes `min`, compatibles avec les versions ancienne et nouvelle. Aucun test de synonymes d'unités non vérifié n'est présenté comme réussi.

Risques à confirmer sur la PR #7 : distinction de 1/4 h et 3/4 h, des durées 1 h et 1 h 30 min ; distinction triangle rectangle / rectangle et pyramide à base carrée / carré ; traitement des questions inversées ou contenant plusieurs faits ; maintien de la notion de minimum pour le triangle isocèle. Le moteur lexical ne doit pas interpréter une confusion numérique hors du contexte correspondant. Exemple : « Combien d'angles droits possède un triangle rectangle ? » (1) ne doit pas être signalé au titre du rectangle. Une question « combien de côtés égaux au maximum » pour un triangle isocèle appelle 3, non 2.

## Recette indépendante effectuée

Lecture via le connecteur GitHub du README, de Code.gs, de sqke.mjs et de page-ajouter.html sur main. Le contenu accessible correspond encore à une version antérieure aux changements annoncés dans RETOUR-CLAUDE-003.md : référentiel de 51 faits, ancienne normalisation des opérateurs et des unités. SHA non établi, manifest.reference_sha = null. Impossible de confirmer la fusion de la PR #7 sur ce snapshot.

Exécution réelle de la fonction ecartsReferentiel extraite du code accessible, avec le JSON de référence de 51 faits, hors interface :

| Cas | Attendu demandé | Obtenu (51 faits) |
|---|---|---|
| 7 × 8, réponse 56 | Aucun signal | Aucun signal |
| 6 × 7, réponse 48 | Signal | Aucun signal |
| Minutes dans une heure, réponse 100 | Signal | Aucun signal |
| Centièmes dans 1 dixième, réponse 10 | Aucun signal | Aucun signal |

Bilan : 2 erreurs non signalées sur 2, 0 faux signal sur les deux réponses correctes. Ce résultat concerne le référentiel antérieur, qui ne contient pas encore le lot 003 ; il ne démontre pas une régression de la PR #7. Rejouer les quatre cas après publication du lot 003 et sur le code fusionné. Aucune manipulation réelle de la page Créer un quiz ni exécution Playwright.

## Contrôles de livraison

24 connaissances, quatre groupes de six ; 48 confusions expliquées ; 85 tests de réponse exécutés avec une reproduction locale de la correction numérique sur les symboles utilisés, tous réussis. Vérification des identifiants par comparaison avec les archives livrées 001–003 : aucune collision. Le clonage Git local échoue (DNS github.com) : l'importateur officiel n'a pas été exécuté. Exécuter `node outils/sqke.mjs verifier maths-c3-004-1.0` avant import. Vérifier également l'absence de collision avec les éventuels autres lots du dépôt. La revue humaine et la publication restent du ressort du propriétaire.
