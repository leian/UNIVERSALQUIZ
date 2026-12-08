# Complément 11 — code mort, doublons et dette technique

Revue statique du 8 décembre 2026 : construire.mjs (76a31db88eb3e2e32213dc3a34d71c3cbac1666c), src/Code.gs (7ec7315024ef617bf683a08783e2ed067f7d76c6), moteur/commun/moteur-quiz.js (3de49b2e95fcbe7d0587eaf23b5019486dc06d1f), src/page-ajouter.html (190bde782c5b9e3cf9b8c5d62fa5ffb61c4e22bf), site/index.html, relais/construire.mjs. Aucun build ni analyse exhaustive des références dynamiques.

| ID | Priorité | Preuve / action |
|---|---|---|
| AUD-091 | Moyenne | Code.gs lireFormatLignes_ branche O et moteur-quiz.js 2233 : heuristique d'explication finale appliquée deux fois ; une liste valide peut être raccourcie à deux étapes successives. Mutualiser ou marquer normalisation effectuée, tester idempotence. |
| AUD-092 | Moyenne | Code.gs normaliserQuestion_ X et moteur-quiz.js 2231 : transformation X vers O à deux niveaux ; risque de divergence, maintenir compatibilité des anciens quiz avec tests de parité. |
| AUD-093 | Moyenne | Code.gs nombreStrict_ et moteur-quiz.js nombre/branche N : grammaires numériques distinctes ; recoupe AUD-038/050/066. Extraire contrat partagé et fixtures avant refactorisation. |
| AUD-094 | Moyenne | apiAjouterQuiz limite 900000 caractères (1805) contre apiRemplacerQuiz 300000 (1184) ; quiz importable potentiellement non remplaçable avec texte équivalent. Tester limites et justifier différence. |
| AUD-095 | Moyenne | apiRemplacerQuiz 1193–1197 appelle construireQuiz_ mais ne renvoie ni sqlq ni sqlqTest, contrairement à apiAjouterQuiz ; divergence de visibilité des observations, vérifier UI correction. |
| AUD-096 | Moyenne | page-ajouter.html 320–350 : résolution bibli: côté client et filtrage silencieux des Z/E invalides avant serveur ; confirmer parcours alternatifs et produire bilan explicite. Complète lot importation. |
| AUD-097 | Basse | construire.mjs 22–26, 40–42 : réécriture textuelle de location.pathname et extraction de blocs par regex ; dépendance aux conventions de source. Contrôles de motifs déjà présents ; tester cardinalité et parité des artefacts générés. |
| AUD-098 | Basse | Interfaces globales de tests __illustrations, __referentiel, MoteurQuiz._saisie etc. présentes en code livré ; ne pas assimiler à une faille ni supprimer sans inventaire des usages, isoler si bénéfice démontré. |

Conserver migrations Universal Quiz, anciens JSON/HTML (sécuriser), anciens thèmes, anciennes consignes et application de secours tant que usages non mesurés. Pas de code mort formellement démontré. Les fichiers générés ne sont pas des doublons à supprimer : build réutilise notamment bloc R comme source unique. Tests proposés : idempotence, parité client/serveur, création/remplacement, résolution bibliothèque hors ligne, build reproductible, inventaire références statiques et dynamiques. Aucun changement de production ni fusion. Priorités de refactorisation à valider par Yan.
