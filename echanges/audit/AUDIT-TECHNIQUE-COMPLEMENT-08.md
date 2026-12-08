# Complément 08 — SQGE, SQLQ et SQKE

Revue statique du 8 décembre 2026. Sources main : src/sqge.js (0c930ec1f7d2d018aa81a63f90f5e4f5a8a4553b), src/sqlq.js (f61479f76e83f14fcf2bcdf15bc82c22289631ca), construire.mjs (76a31db88eb3e2e32213dc3a34d71c3cbac1666c), src/page-ajouter.html, src/Code.gs, modèles 007 et référentiel (a1c24bcb7e652c9dcaf76c7f05f16bb9f84a909f). Comptage JSON effectué : 363 faits, 363 identifiants distincts, tous maths ; 10 modèles SQGE v0.7. Pas de build ni recette complète exécutés. SQGE intégré inactif selon sources et build ; SQLQ-012 embarque SQKE localement, observation seule. Le lot 008 reste distinct de l'audit.

| ID | Priorité | Preuve / action |
|---|---|---|
| AUD-066 | Haute | SQGE produit N avec unités pour aire/périmètre (sqge.js 221–223), mais moteur client parseFloat ignore unité (AUD-038/039). Critère de non-activation jusqu'à recette de bout en bout ; pas une faille indépendante. |
| AUD-067 | Moyenne | sqgeGenerer_ 155–158 : classe sélectionne bornes par défaut, mais min/max explicites contrôlés seulement par limites globales. Vérifier si contrat autorise dérogation classe, documenter ou refuser explicitement. |
| AUD-068 | Moyenne | construire.mjs 83–94 : empreinte SQLQ de JSON.stringify(ref12), SQGE des octets bruts ; deux empreintes du même référentiel peuvent différer sans changement sémantique. Documenter algorithmes et tester traçabilité, pas un défaut cryptographique. |
| AUD-069 | Moyenne | construire.mjs 79–82 vérifie enveloppe référentiel, pas schéma complet de chaque fait dans ce bloc ; sqkIndex12_ filtre individuellement. Vérifier autres contrôles CI et exiger rapport sur faits invalides, clés ambiguës, collisions et couverture. |
| AUD-070 | Moyenne | src/page-ajouter.html ecartsReferentiel net : normalisation numérique peut ignorer unité (12 cm et 12 kg deviennent 12). SQLQ-012 est plus restrictif ; divergence possible, tester les alertes et non la vérité des réponses. |
| AUD-071 | Moyenne | sqlqObserver_ fin : compte tous les constats mais retourne seulement 200, sqlqPourTest_ 50 ; aucune indication explicite de troncature dans ces objets. Ajouter total et indicateur, sans transformer observation en blocage. |
| AUD-072 | Basse | sqlqObserver_ utilise Date.now pour ms ; observations déterministes mais objet entier non garanti identique. Exclure métrique de l'oracle sémantique, documenter. |
| AUD-073 | Moyenne | sqkFactCle12_ couvre sous-ensemble de formes (opérations, double/moitié, angles ciblés) et sqkIndex12_ neutralise clés ambiguës ; comportement prudent voulu. Mesurer faits indexés, ignorés, ambiguës et raisons ; ne pas assimiler 363 faits à 363 faits couverts par SQLQ. |

Tests proposés : génération répétée à graine fixe, non-activation et appels de production, unités N de bout en bout, bornes par classe, empreintes, mutation de référentiel et métriques de couverture, troncature SQLQ, correspondance inconnue jamais jugée fausse. Le lot SQGE-008 demande déjà des mesures par classe : éviter le doublon. Aucune activation, aucun changement de règles, aucune fusion. Les priorités et politiques proposées restent à valider par Yan.
