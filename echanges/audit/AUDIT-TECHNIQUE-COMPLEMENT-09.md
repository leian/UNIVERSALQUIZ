# Complément 09 — performances et ressources

Revue statique du 8 décembre 2026 : relais/coque-fin.js (3aaa14e398dd3c0cb826c6b334d1d60547d20e89), site/index.html (892793dff3068195775f0da0c060691e391fc035), site/sw.js (bf7e8e894ce3a1d1c03181bd3cda12e733dd781b), src/Code.gs (7ec7315024ef617bf683a08783e2ed067f7d76c6). Aucun benchmark navigateur, aucune mesure réelle de latence ou d'images.

| ID | Priorité | Preuve / action |
|---|---|---|
| AUD-074 | Haute | relais/coque-fin.js 176–193 : défaut de cache charge index et tous tableurs référencés via Promise.all ; mesurer croissance et parallélisme borné, envisager lecture sélective. |
| AUD-075 | Moyenne | relais/coque-fin.js 222–235 : structuredClone du magasin complet même pour lecture ; mesurer CPU/mémoire, préserver isolation et atomicité. |
| AUD-076 | Haute | relais/coque-fin.js 209–213 : réécriture JSON des feuilles complètes du tableur modifié ; risque de croissance latence et dépassement du bail 15s (lié AUD-004). Mesurer avant changement de stockage. |
| AUD-077 | Moyenne | Code.gs 942–947,982,1016,2336–2344 : invalidation puis recalcul intégral des statistiques avec deux parcours/tri des historiques ; mesurer coût par taille, comparer calcul incrémental avec oracle intégral. |
| AUD-078 | Moyenne | Code.gs 2351–2363 : cache ignoré si JSON dépasse 600000 caractères ; effet de seuil et recalcul récurrent possible. Tester tailles limites et taux de hits. |
| AUD-079 | Moyenne | site/index.html 243–247 : Promise.all de toutes les bibliothèques communes au démarrage ; un échec suffit à rejeter l'ensemble, même si bibliothèque inutilisée pour page. Mesurer chemin critique et dépendances avant découpage. |
| AUD-080 | Moyenne | site/sw.js 13–17 : revalidation réseau après hit cache sans waitUntil explicite ; durée de vie de l'opération et écritures cache à tester. Revalidation à chaque requête éligible. Lié lot caches. |
| AUD-081 | Moyenne | site/index.html 303–318 : quiz en mémoire sans plafond explicite ; stockage plein déclenche purge de toutes clés sq-quiz: y compris autres profils. Tester LRU par profil et mode hors ligne. |

Recette proposée : familles fictives, 100/1000/10000 parties, 1/3/6 profils, cache chaud/froid, p50/p95, CPU, taille JSON, appels Drive, concurrence, réseau lent et stockage plein. Aucune valeur mesurée à ce stade. AUD-023 mémoire relais sans plafond déjà recensé, ne pas dupliquer. Poids réel des illustrations et budget réseau à mesurer séparément. Pas de modification de production ni fusion. Objectifs de latence et éventuel changement de stockage à valider par Yan.
