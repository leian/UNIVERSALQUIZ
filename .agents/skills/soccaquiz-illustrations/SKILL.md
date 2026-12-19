---
name: soccaquiz-illustrations
description: Préparer les lots de schémas et illustrations pédagogiques SoccaQuiz, vérifier catalogue, provenance, licences, zones et intégration.
---
# Lots de visuels
Lire AGENTS.md et la section Schémas illustrés de echanges/README.md (format, licence et intégrateur faisant foi). Lire le cahier du lot et le catalogue actuel docs/illustrations/index.json ; éviter les doublons par id et thème.
1. Préparer le paquet avec le manifeste et les champs attendus (voir outils/visuels/lot7.json et les derniers lots applicables). Conserver le cadrage, le public, la précision scientifique et les accès par groupe scolaire. Les schémas interactifs et les illustrations sans zone ne sont pas interchangeables.
2. Produire des visuels originaux, contrôler visuellement chaque image et les zones/points d'intérêt à leur taille réelle et sur mobile. Tracer la provenance exacte dans SUIVI.md : une génération IA ne doit pas être décrite comme dessin manuel. Ne jamais modifier les crédits historiques ; appliquer ceux des nouveaux lots selon echanges/README.md. Pas d'import/décalque tiers sans accord.
3. Réutiliser outils/integrer-visuel.py et les contrôles tests/test-groupes-schemas.py, tests/test-lots-014-016.py s'ils couvrent le lot ; ne pas exécuter un import modifiant le catalogue sans rôle d'intégrateur et mandat. Pour les mascottes, voir outils/integrer-planches.py et la section correspondante de CLAUDE.md.
4. Déposer les sources, manifeste, SUIVI.md et A-REPRENDRE.md dans le dossier prescrit sur lot/schemas-NNN (sauf instruction spécifique) ; distinguer visuels produits, vérifiés, intégrés et publiés. PR et approbation par Yan avant fusion. Pas de push direct main même si un ancien exemple l'évoque.

Pour une mission suivie dans `pilotage/chantiers.json`, appliquer aussi `soccaquiz-pilotage` à la préparation et à la livraison, sans élargir le mandat ni déduire une validation métier de la CI.
