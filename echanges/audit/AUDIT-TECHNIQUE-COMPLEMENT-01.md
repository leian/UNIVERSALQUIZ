# Complément 01 — caches et démarrage de recette

Relecture directe de main le 7 décembre 2026, sans exécution dynamique. Complète AUD-003, AUD-002 et AUD-008.

## AUD-003 : extension confirmée à appli/sw.js
- `site/sw.js:8` supprime tous les caches autres que `soccaquiz-__VERSION__`.
- `appli/sw.js:10` supprime tous les caches autres que `sq-app-v4`. Les caches sont partagés par origine, pas isolés par scope de service worker. Si plusieurs applications cohabitent sur une origine, leurs caches peuvent être supprimés mutuellement. Aucun incident réel démontré.
- `appli/sw.js:11` appelle clients.claim() hors de la promesse waitUntil : intégrer à la chaîne de nettoyage lors d'une future correction.
- `appli/sw.js:19` utilise caches.match global en secours, alors que le cache de l'enveloppe devrait être consulté seul. Vérifier les collisions de requêtes.
- Tests attendus : conserver un cache tiers et celui de l'autre famille ; effacer seulement les anciennes versions du préfixe propre ; vérifier hors ligne et activation. Ne modifier aucun service worker dans la PR d'audit.

## AUD-002 / AUD-008 : démarrage des simulateurs
Les trois scripts tests/test.mjs:34, tests/test-appli.mjs:34 et tests/test-site.mjs:24 attendent le premier événement stdout, sans vérifier un signal précis ni traiter la sortie anticipée. test-site.mjs:37 attend également listen sans gestion explicite de l'erreur. Tester un port occupé, un processus sortant sans stdout, un signal prématuré, et un démarrage normal. Vérifier si la PR 69 couvre ces cas avant de dupliquer le travail.

## Coordination
PR 68 audit, PR 69 CI, PR 70 concurrence/déduplication : ouvertes lors de la vérification. Pas de fusion. Clone local impossible (DNS github.com indisponible), lecture via connecteur seulement ; aucun test navigateur exécuté pour ce complément.
