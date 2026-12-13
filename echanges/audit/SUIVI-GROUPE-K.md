# Suivi du groupe K — SQGE, SQLQ et SQKE

10 décembre 2026. Vérifications sur le moteur construit à partir de la branche AUD-071.

| Constat | Vérification | Suite |
|---|---|---|
| AUD-067 | Le contrat SQGE donne la priorité aux paramètres explicites. La classe fournit des valeurs indicatives lorsque les paramètres manquent. Le domaine global et la présence de la classe dans le modèle restent contrôlés. La suite intégrée SQGE a réussi. | Comportement conforme au contrat. |
| AUD-068 | SQGE calcule SHA-256 sur les octets du fichier. SQLQ-012 calcule SHA-256 sur le JSON relu et sérialisé par JSON.stringify, avant échappement pour Apps Script. Les deux valeurs embarquées ont été comparées à des recalculs indépendants. | Comparer chaque empreinte à sa représentation respective. |
| AUD-071 | La PR [#90](https://github.com/leian/UNIVERSALQUIZ/pull/90) expose le total et la troncature aux plafonds de 200 et 50. La suite SQLQ locale a réussi. | Validation de la PR. |
| AUD-072 | Deux exécutions identiques sur le moteur construit donnent le même résultat après exclusion de ms. Ce champ mesure le temps écoulé et peut varier. | Exclure ms des comparaisons sémantiques. |

## Référentiel et couverture

- **AUD-069** : les 15 lots validés ont été recontrôlés sans erreur par `construireIndex()`. Les 363 faits reconstruits sont identiques au JSON publié. La suite SQKE réussit et couvre les refus de faits invalides lors de l'import. La compilation de l'application contrôle l'enveloppe du fichier publié, mais ne reconstruit pas les lots pendant le build.
- **AUD-073** : sur 363 faits, 62 (17,1 %) produisent une clé SQLQ-012 exploitable. Les 301 autres ont une forme hors du sous-ensemble reconnu. Parmi les 62 faits reconnus, aucune collision et aucun rejet individuel. Cette mesure porte sur l'index SQLQ-012, dont les règles vérifient ensuite séparément le format et le contexte de la question.
- **AUD-070** : sept cas vérifiés directement dans `ecartsReferentiel` avec le référentiel publié. Pour « Combien de cm dans 1 m ? », 10 et 10 cm déclenchent l'alerte attendue. 10 kg, 10 m, 100 cm et 1 000 mm ne la déclenchent pas. Pour une conversion d'aire demandée en cm², 10 cm ne déclenche pas d'alerte de valeur. L'hypothèse auditée n'est pas reproduite sur ces cas. La couverture des autres formats et unités reste distincte.

## Unités des réponses N (13 décembre 2026)

- **AUD-066** : recette de bout en bout `tests/sqge/recette-aud066.mjs` (vraie chaîne : `sqgeGenerer_` de `build/Code.gs` → `construireQuiz_` → `bonneNombreN` du moteur, bloc NOMBRE-STRICT extrait tel quel). 10 modèles × 40 graines × 20 réponses N = 8 000 questions, 103 920 saisies : unité gardée par le parseur sur 100 % des lignes (cm, cm², mm, m) ; nombre seul, bonne unité, espace des milliers, virgule acceptés ; mauvaise unité, autre grandeur (cm pour cm²), « 12abc », « 12/5 », « 12+3 », « 1 12 », valeur voisine refusés. **0 écart** : le préfixe numérique d'AUD-038 n'existe plus pour les réponses N. Critère levé pour l'activation, qui reste une décision de Yan.

SQGE reste intégré sans activation.

