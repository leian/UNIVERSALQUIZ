# Complément 06 — importation et création des exercices

Revue statique du 8 décembre 2026 : src/Code.gs, blob 7ec7315024ef617bf683a08783e2ed067f7d76c6, lignes 1653–1920 et 2106–2222. Reproductions isolées JavaScript des expressions V/F, JSON et trous, sans navigateur. Pas de modification de production.

| ID | Priorité | Preuve / action |
|---|---|---|
| AUD-046 | Haute | apiAjouterQuiz 1801–1817 : HTML historique enregistré tel quel, sans construireQuiz_ ni SQLQ. Examiner le modèle de confiance, isolation des scripts et compatibilité historique ; aucun exploit démontré. |
| AUD-047 | Haute | construireQuiz_ 1858–1868 : clé de doublon omet svg, zone, legendes, groupes, phrase, tol et unités ; utilise q.a || ... (false et zéro perdus). Tester deux zones du même schéma, supports distincts, réponses numériques et catégories. |
| AUD-048 | Haute | lireFormatLignes_ branche V : /^v/i et /^f/i transforment des mots quelconques (voiture, fleur) en booléens ; reproduit isolément. Utiliser liste explicite de valeurs autorisées. |
| AUD-049 | Haute | construireQuiz_ 1850 : remplacement global /,\s*([}\]])/g avant JSON.parse, y compris dans les chaînes ; exemple JSON valide avec q='Liste, }' devient 'Liste}'. Reproduit isolément. Parser strict d'abord, réparation syntaxique consciente des chaînes si nécessaire. |
| AUD-050 | Haute | normaliserQuestion_ branche nombre : unité explicite prioritaire sur na.u et nt.u ignorée ; risque de contradiction. Tester réponse 12 cm avec unité mm, tolérance 1 m pour réponse en cm ; définir politique sans conversion implicite. |
| AUD-051 | Moyenne | branche trous : regex compte [ ; ] comme un trou alors que le moteur extrait zéro variante non vide. Reproduction isolée. Refuser alternatives vides, tester crochets et variantes. |
| AUD-052 | Moyenne | normaliserQuestion_ : limites silencieuses sur items, paires, groupes, notes et légendes ; certaines suppressions peuvent modifier la vérité attendue. Avertir précisément et refuser si la complétude est indispensable. |
| AUD-053 | Moyenne | lireFormatLignes_ 2110–2114 : dernier bloc reconnu seul ; quiz réparti en plusieurs blocs peut être incomplet. Détecter les blocs multiples et demander confirmation ou avertir. |
| AUD-054 | Moyenne | branche Q : heuristique dernier champ comme explication, notamment reste.length>=4 ; peut perdre un distracteur ou intégrer une explication comme choix. Tester format documenté, champs explicites et rétrocompatibilité. |
| AUD-055 | Moyenne | branche cliquer : transformation automatique en ordre ou trous par heuristique ; tester consignes où tous les mots sont effectivement corrects, et où trouver n'implique pas écrire. |
| AUD-056 | Moyenne | construireQuiz_ impose 3 questions normalisées mais calcule jouables seulement après ; plusieurs questions du même groupe peuvent donner moins de 3 jouables. Tester et définir seuil avec Yan. |

Tests proposés : fixtures minimales par format, fidélité des textes, doublons avec schémas distincts, unités contradictoires, trous vides, plusieurs blocs, avertissements de troncature, compatibilité HTML historique. SQLQ demeure observation seule ; SQKE ne doit pas rejeter un terme inconnu. Vérifier la résolution des références bibli: dans le build avant de conclure à un défaut. Pas de recette complète ni accès aux données familles. Les seuils de publication et règles de réparation sont des propositions à valider.
