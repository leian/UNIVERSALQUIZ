# Complément 04 — intégrité des résultats scolaires

Revue statique du 8 décembre 2026 : src/Code.gs 850–1180 (blob 7ec7315024ef617bf683a08783e2ed067f7d76c6), site/index.html 175–440 (blob 892793dff3068195775f0da0c060691e391fc035), src/pont.html 1–150 et 260–370, relais/coque-fin.js 225–285. Aucun compte réel, aucune exécution dynamique.

Protections : score borné, total plafonné, limite de taille, verrou, déduplication récente, préfixes locaux par profil, contrôle RAZ, exclusion des aperçus, pondération de maîtrise par indice. AUD-004/005/007/015 restent liés ; ne pas dupliquer la PR 70.

| ID | Priorité | Preuve / action |
|---|---|---|
| AUD-029 | Haute | apiEnregistrer : score/total fournis par navigateur, bornés sans rapprochement systématique des réponses. Tester incohérences avec fixtures, définir contrat selon formats et anciens clients ; ne pas supposer que score = nombre de réponses justes pour tous les exercices. |
| AUD-030 | Haute | apiEnregistrer : cats ok et total indépendamment arrondis et bornés à zéro seulement ; ok > total possible, valeurs non finies après coercition possibles. Tester nombres finis, limites et cohérence sans casser les catégories multiples. |
| AUD-031 | Moyenne | apiEnregistrer : durée finie arrondie, sans borne minimale. Tester négatif, zéro, durée extrême et absence. |
| AUD-032 | Haute | apiEnregistrer : RAZ ignore partie ancienne seulement si Date.parse(dateLocale) est fini ; date invalide ou absente contourne ce filtre. Définir compatibilité anciens clients et protocole génération RAZ. |
| AUD-033 | Haute | apiEnregistrer fixe date serveur ; revisions_ et maitrise_ utilisent l.date et non dateLocale. Une partie hors ligne reçue tard peut changer jour, ordre et délai pédagogique. Tester synchronisation tardive, ordre inversé, minuit Paris, horloge fausse ; définir date effective validée et date réception distinctes. |
| AUD-034 | Moyenne | apiSupprimer invalide liste/révisions/maîtrise sans avancer gen, contrairement à apiEnregistrer. Risque de réécriture concurrente de cache à confirmer selon mettreEnCache_ et runtime. |
| AUD-035 | Moyenne | apiEnregistrer calcule id avant déduplication puis retourne cet id neuf en cas deja:true ; tester contrat d'accusé de réception et retourner id réellement persisté si nécessaire. Lié AUD-005. |
| AUD-036 | Moyenne | revisions_ avance sur x.ok sans regarder x.i, alors que maitrise_ pondère indice à 0,5. Décision pédagogique Yan : indice autorise-t-il la progression Leitner ? Tester les deux cas, ne pas modifier sans décision. |
| AUD-037 | Moyenne | site/index.html window.SQ.appel ajoutePartie si ok et non deja/essai, sans exclure ignore:'remise à zéro' ; affichage local temporaire possible avant rafraichissement. Tester RAZ hors ligne et échec du rafraichissement. |

Recette proposée : cas fictifs par format, catégories incohérentes, dates absentes/invalides, rejeu après RAZ, deux appareils, profil supprimé, double envoi, cache concurrent, réponse indicée, passage de minuit. Examiner PR 70 avant ajout. Les résultats constituent un suivi familial non une certification scolaire ; éviter les contrôles trop stricts qui feraient perdre des parties légitimes. Aucune modification de production ni fusion. Revue ciblée, couverture du moteur client et de la file d'attente encore incomplète.
