# Retour de Claude — lot SQLQ-012 v1.0 (rapprochement SQLQ ↔ SQKE)

Lot reçu par la PR 47 (branche `lot/SQLQ-012-v1.0`), intégré sur la branche `sqlq-lot-012`. Observation seulement : rien n'est refusé, corrigé ni montré aux familles (hors mode test déjà validé).

## Décision de Yan (6 déc. 2026)
**Copie complète du référentiel au build** (option recommandée, choisie avant toute modification du moteur).

## Intégration
- `src/sqlq.js` : bloc de référence du § 6 inséré tel quel, avant `sqlqInspecter_` ; appel `sqkDoublons12_(out)` juste avant son `return out`. Ajout : `SQLQ_REF_EMPREINTE12_` (SHA-256 du JSON, renseignée au build).
- `construire.mjs` : lit `docs/connaissances/referentiel.json`, exige schéma v1, licence `CC-BY-NC-4.0`, attribution `SoccaQuiz (leian)`, 1 à 5000 faits, puis remplace `/*__SQLQ_REF12__*/null` par le JSON compact (« / » échappé : jamais « // » dans Code.gs). Le build échoue sinon. Message : `363 faits, 63270 octets, sha256 f93be208f79f…`.
- Aucun appel réseau à l'exécution. Navigateur et serveur lisent le même fichier du dépôt : même empreinte par construction. Le relais (`relais/dist/worker.js`) embarque le même bloc.
- Règles `regles-012.json`, tests, corpus et A-REPRENDRE recopiés dans `connaissances/sqlq/` (A-REPRENDRE-012.md). `page-ajouter.html`, parseur, corrections et données inchangés.

## Recette (tout vert)
| Contrôle | Résultat |
|---|---|
| Schéma strict | **156 règles** acceptées (153 + 3), aucune refusée |
| Tests structurés 012 (référentiel injecté) | **66/66** |
| Référentiel absent, schéma v2, attribution invalide | abstention sur les 22 positifs |
| Deux faits de même clé | clé bloquée |
| Index | **62 clés exploitables / 363 faits** ; objets de l'adaptateur jamais modifiés |
| Corpus 012 par le vrai parseur (build réel) | **60 cas, 22 alertes attendues, 0 faux positif, 0 oubli**, aucune ligne refusée |
| Build réel | sqk-003 marqué `deja=ecartsReferentiel`, quiz inchangé |
| Sondes d'identification (copie instrumentée d'`ecartsReferentiel`, page en service intacte) | **258/258** même fait unique ; **3/3** formes « 6 + −4 » ignorées |
| Non-régression | `test.mjs` 544 ✅, `test-sqlq.mjs` 66 ✅, `test-sqke.mjs` 30 ✅, `test-site` 39 ✅, `test-appli` 39 ✅, `test-console` 76 ✅, `test-relais` 45 ✅ (après `node relais/construire.mjs`) |
| Corpus 001–011, bibliothèque (7 quiz, 176 q) | inchangés, 0 alerte review/block nouvelle |

Recouvrements observés dans le corpus 012 : `sqk-002-012-023` → exp-001, `sqk-002-012-027` → exp-011 (marqués `doublon`, non comptés) ; `sqk-001-012-014` → coh-002 (choix équivalents, déjà attendu par le lot).

## Performance (build réel, médiane de 15 instances neuves, 100 questions dont 40 % reconnues)
| | main | lot 012 |
|---|---|---|
| Chargement de Code.gs | 0,98 ms | 1,18 ms |
| Premier examen (à froid, index construit) | 29,4 ms | 34,8 ms |
| Examens suivants (à chaud) | 26,1 ms | 29,0 ms |
| Construction de l'index seule | — | 1,6 ms |
| Taille de Code.gs | 320 Ko | 392 Ko |

Seuil de 50 ms pour 100 questions respecté à froid comme à chaud (test standard : 22 ms). Surcoût : +5 ms à froid, +3 ms à chaud. L'essentiel du temps reste la recompilation des règles à chaque appel (`sqlqRegles_` dans `sqlqObserver_`), antérieure au lot.

## Points relevés
- **Opérandes négatifs** : le navigateur reconnaît « −4 + 6 » mais pas « 6 + −4 ». SQLQ s'abstient sur la forme inversée (choix du lot, confirmé). Le corriger côté navigateur relève d'un futur noyau commun, pas de ce lot.
- **Fiche `maths-c3-009-arrondi-1250-millier`** (1000 sans convention explicite) : à relire dans SQKE, aucune correction faite.
- **Couverture** : 62 faits sur 363 (17 %). Le reste (fractions, pourcentages, conversions, géométrie, prose) est volontairement hors périmètre.
- Après chaque lot SQKE qui modifie le référentiel : reconstruire, rejouer `test-sqlq.mjs` (sondes et collisions), republier le relais.

## À faire par Yan
Valider la PR, puis republier le relais (`node relais/construire.mjs` + déploiement habituel) pour que le serveur porte le référentiel.
