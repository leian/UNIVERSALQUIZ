# Suivi du groupe K — SQGE, SQLQ et SQKE

10 décembre 2026. Vérifications sur le moteur construit à partir de la branche AUD-071.

| Constat | Vérification | Suite |
|---|---|---|
| AUD-067 | Le contrat SQGE donne la priorité aux paramètres explicites. La classe fournit des valeurs indicatives lorsque les paramètres manquent. Le domaine global et la présence de la classe dans le modèle restent contrôlés. La suite intégrée SQGE a réussi. | Comportement conforme au contrat. |
| AUD-068 | SQGE calcule SHA-256 sur les octets du fichier. SQLQ-012 calcule SHA-256 sur le JSON relu et sérialisé par JSON.stringify, avant échappement pour Apps Script. Les deux valeurs embarquées ont été comparées à des recalculs indépendants. | Comparer chaque empreinte à sa représentation respective. |
| AUD-071 | La PR [#90](https://github.com/leian/UNIVERSALQUIZ/pull/90) expose le total et la troncature aux plafonds de 200 et 50. La suite SQLQ locale a réussi. | Validation de la PR. |
| AUD-072 | Deux exécutions identiques sur le moteur construit donnent le même résultat après exclusion de ms. Ce champ mesure le temps écoulé et peut varier. | Exclure ms des comparaisons sémantiques. |

AUD-069, AUD-070 et AUD-073 restent ouverts. Le code de contrôle des unités du navigateur comporte déjà un filtre et une exception pour les confusions explicites. Une recette ciblée doit distinguer une erreur d'unité connue d'une quantité exprimée dans une autre unité. SQGE reste intégré sans activation.
