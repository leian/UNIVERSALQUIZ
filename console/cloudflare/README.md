# CONSOLE-002 — remplacement direct d'Apps Script par Cloudflare

Décision Yan, 20/12/2026 : engager le remplacement, pas seulement une étude. **Objectif durable : 50 000 utilisateurs inscrits**, dimensionner aussi 50 000 actifs/jour et les pics simultanés mesurés. Pas de changement de production, de permissions ou de secrets sans accord. Base : main `f14e4c2b359f1b953840db4571e9ff62d96c4c10` ; PR #189 (pilotage) et #184 (accueil) ouvertes, ne pas les concurrencer.

## Lot initial livré — pilotage réservé à l'éditeur

Le Worker indépendant réutilise le validateur, les vues Chantiers/Moteurs/Missions IA, les styles et les prompts de `console/Code.gs` par extraction automatique à la construction. Le dépôt GitHub reste la source de vérité. Les seules actions sont des GET vers le dépôt fixé. L'ancien code reste intact. Aucun accès aux données familles, aucun envoi de mail, aucune édition GitHub, aucun secret exposé et aucun endpoint de réception publique dans ce premier lot.

Protection : Cloudflare Access sur le Worker dédié, contrôle côté Worker de `ctx.access.aud` et `getIdentity().email` (exactement le compte administrateur), refus si contexte absent. Ne jamais activer une route publique sans Access, ni un mode de contournement. Pas de Static Assets ni de Service Binding dans ce Worker, qui empêcheraient la propagation de `ctx.access`. Références officielles : https://developers.cloudflare.com/workers/configuration/cloudflare-access/ et https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/ .

Cache D1 propre à la console : résultat 15 min, actualisation forcée espacée d'une minute, bail atomique 180 s, secours daté limité à 6 h. Budget maximal 40 GET à GitHub par collecte (marge pour Access/D1) ; lorsque le plafond de 24 PR ne permet pas de vérifier toutes les CI, afficher explicitement « CI non vérifiée » et résultat partiel. GitHub public sans jeton possible pour essai ponctuel ; la recette doit confirmer les quotas et l'accès Actions. Un éventuel `GITHUB_LECTURE` est facultatif et strictement en lecture, à installer comme secret seulement après accord de Yan. Ne pas reprendre le jeton de publication ni le jeton Cloudflare de déploiement. Le cache est privé côté navigateur. Aucun appel IA.

### Vérifier (local, sans compte ni réseau)

Depuis la racine :

```sh
node console/cloudflare/construire.mjs
node --check console/cloudflare/worker.mjs
node --test console/cloudflare/worker.test.mjs
```

Tests Node 24 : Access absent/mauvais AUD/mauvais compte/en-tête forgé, routes protégées et lecture seule, validateur et CI, budget 24 PR/40 GET, cache/panne et bail concurrent. SQLite local, GitHub simulé. Six tests passés. La CI générale du dépôt et le navigateur Cloudflare réel ne sont pas attestés par ces tests. `wrangler.toml.example` ne contient ni identifiant de base ni AUD exploitable, désactive les URLs de preview/worker.dev ; ce n'est pas une configuration de production. Pas de workflow de publication ajouté.

### Mise en recette réelle (après contre-expertise et accord Yan)

Créer un Worker et une D1 dédiés à la recette (jamais le relais ou sa D1), appliquer `schema.sql` à cette base vide, configurer Access (Google ou autre méthode validée par Yan, politique autorisant uniquement le compte administrateur, sans bypass), reporter son AUD, lier la D1 de recette. Choisir un hostname de recette protégé, distinct de la preview de vitrine. Tester directement l'accès du compte autorisé, autres comptes, anonyme, session expirée, déconnexion, liens, trois vues, filtrage, prompts et rafraîchissement. Vérifier les accès directs aux routes et prévisualisations, la charge CPU, la limite de requêtes externes et GitHub, et le comportement si la politique Access est désactivée. Garder l'ancienne console accessible pendant cette recette. Ne pas apporter de changement au domaine principal.

## Périmètre complet — parité fonctionnelle obligatoire avant bascule

| Fonction actuelle | Cible Cloudflare | Validation avant transfert |
|---|---|---|
| Pilotage, PR et CI | Worker admin en lecture seule + cache D1 | Premier lot, recette réelle et parité des 3 vues |
| Propositions / Bibliothèque / retraits | D1 admin, validations de quiz existantes, client GitHub serveur restreint | État, doublons, limite en attente, édition, publication, retrait/réintégration ; écriture GitHub explicite et bornée, pas de fusion automatique |
| Erreurs et suivi de correction par code | D1 admin, endpoint public minimal | Conserver anciennes références et statuts ; lecture publique uniquement par code, anti-énumération, pas d'accès à la liste |
| Aide | D1 admin, mail transactionnel | Préserver messages et réponses, suppression, idempotence, échec visible et adresse d'expédition vérifiée |
| Statistiques et schémas manquants | D1 admin agrégé + bilan du relais existant | Conserver compteurs/archives, distinguer relais/console, pas de données de famille supplémentaires |
| Invitations | Service mail ; Gmail API `gmail.send` à étudier en priorité | Consentement distinct, compte d'envoi uniquement, plafond fournisseur, essai sur compte contrôlé, contrôle doublons |
| Mascottes / Récompenses / Saisons / Liens | Vue web et ressources GitHub existantes | Rejouer parcours et placement, préserver les crédits et tous les liens ; pas de nouveau déploiement applicatif implicite |
| Réglages | Variables/Secrets Cloudflare, options non sensibles en D1 | Jetons jamais renvoyés au navigateur, permissions séparées lecture/publication/relais ; rotation explicite, aucun secret en dépôt |

Le service mail nécessite un fournisseur externe : Cloudflare Worker ne remplace pas automatiquement MailApp. Vérifier l'API Gmail/OAuth, le quota, les coûts, l'expiration des autorisations, et demander une autorisation distincte à Yan avant toute création de secret ou permission. https://developers.google.com/workspace/gmail/api/auth/web-server

## Migration des flux et des données

1. Inventorier et tester tous les contrats des appels consommateurs (dont paramètres `correction`, cinq types POST `proposition`, `erreur`, `aide`, `stat`, `illus`, formats et erreurs). Identifier les URLs publiées dans le dépôt vitrine et les applications existantes. Ne pas modifier le relais familles ni son chiffrement, ni les scopes Drive des familles.
2. Séparer physiquement Worker admin protégé par Access et Worker public de réception (routes explicites, aucune API admin accessible, CORS contrôlé sans le considérer comme authentification). Base D1 dédiée avec séparation de droits par liaison/rôle, validation de taille/champs/statuts, index, dédoublonnage et limites atomiques globales, pas d'IP persistée, budget CPU et rétention. Conserver les protections parental et crédits. Laisser les flux publics désactivés tant que cette recette n'est pas réalisée.
3. Migrer les feuilles Propositions, Erreurs, Aide, Statistiques, Illustrations et archives : export privé du compte admin par Yan, sauvegarde hors dépôt, import à blanc en recette avec fixtures fictives puis export réel autorisé en environnement privé, correspondance d'identifiants (y compris codes de correction), comptages et empreintes de contrôle, absence de doublons et de perte ; conserver les dates et états. Les données réelles et exports ne vont jamais sur GitHub.
4. Parité des fonctions : tests Node et Playwright existants + tests des cinq contrats, concurrence, erreurs, limite, idempotence, XSS, authentification/CSRF, mails de test, reprise d'import, restauration ; vérifier la charte éditoriale. Contrôler politique de confidentialité et mentions avant diffusion. Pas de double envoi de mail ou double écriture GitHub.
5. Préparer l'arrêt court des écritures ou la stratégie de rattrapage idempotente et la bascule des consommateurs, puis contrôler les anciens clients (liens et codes déjà distribués). La console `soccaquiz.fr/console` reste l'entrée, le changement de cible se fera via PR distincte du dépôt vitrine après décision Yan. Plan de retour : rétablir les URLs précédentes et réconcilier les nouveaux événements, sans effacer les anciens déploiements ni le Drive avant validation de la reprise et de la rétention. Aucun arrêt Apps Script prématuré.

## Dimensionnement 50 000 et QUOTAS-001

Mesurer les requêtes par parcours réel, fréquence active (5 %, 20 %, 100 %), simultanéité, pics, octets, CPU, lignes D1 lues/écrites, refus Drive et Gmail. Enveloppe indicative 10 appels dynamiques/utilisateur actif/jour : 500 000/jour dans le scénario extrême, supérieur au quota Workers gratuit de 100 000/jour. Ne pas confondre trafic statique et Worker, ni inscrire 50 000 comme utilisation constatée. Simuler avec données synthétiques sans provoquer de charge sur Google ou la production. Cibles de test à fixer sur mesures réelles ; conserver le forfait gratuit tant que les volumes et marges le permettent. Prévoir alertes 60/80/90 % et blocage contrôlé/retour de service ; aucun achat ni changement de plan sans décision.

## Pilotage / passation

La PR #189 modifie déjà `pilotage/chantiers.json` ; ne pas écrire une seconde version concurrente. Après sa fusion ou coordination, ajouter CONSOLE-002 (P0, état `livre` uniquement pour ce premier lot, sinon chantier global `a_faire`, référence `console/cloudflare/README.md`, validation : parité complète, sécurité, migration et recette réelle, prochaine action : contre-expertise puis recette isolée) et QUOTAS-001 (P1, `a_faire`, capacité cible 50 000). L'outil actuel `maj` ne crée pas de nouveaux identifiants ; vérifier le manifeste complet avec `empreinte`/`verifier` après ajout coordonné. Aucun chantier déclaré valide.

## Deuxième incrément — réception D1 en recette

Livré sur la même branche : `reception.mjs`, `reception-schema.sql`, `admin-reception.mjs`, `reception.test.mjs`, `wrangler.reception.toml.example`. Worker public indépendant, **désactivé par défaut** : seul le mode explicite `RECEPTION_ACTIVE=recette` avec une base de recette dédiée permet de traiter des demandes. La lecture paginée (25 lignes) `GET /api/reception?type=...` est disponible uniquement dans le Worker admin après Access et activation distincte `RECEPTION_ADMIN_ACTIVE=recette` avec le binding `RECEPTION_DB`. Pas encore d'interface de modération, d'écriture admin ou de mails ; aucun changement des consommateurs ni du relais.

Les cinq types POST et les réponses `ok`, `id`, `deja`, `doublon`, `erreur` sont conservés ; `GET /?correction=0` renvoie `statut: inconnu`, et le vrai code permet seulement de lire le statut et la correction associée. Codes de correction hachés (SHA-256), jamais en clair en D1 ni dans l'API admin. Les champs sont sélectionnés explicitement, pas d'IP ni d'identifiant supplémentaire ; email et prénom seulement au titre de l'aide selon le contrat existant. Les textes sont stockés bruts en JSON, pas dans Sheets ; l'échappement HTML et la neutralisation des formules devront être vérifiés dans toute future vue ou export. Taille maximale de corps : 128 Kio, types `text/plain` et JSON. CORS limité aux origines de recette explicites ; aucun cookie de réception. Un POST serveur sans Origin reste possible, CORS ne constitue pas un contrôle d'identité.

Garde-fous : 20 envois acceptés/10 min communs (proposition, erreur, aide), 300/10 min séparément pour `stat` et `illus`, 300 demandes en attente par type, 5 aides distinctes/adresse/6 h, doublons illus sur six heures. Les opérations du `batch()` D1 forment une transaction : décision SQL, insertion conditionnelle, compteur durable distinct de la demande, purge bornée des limites expirées. Le doublon est testé avant le quota et ne consomme plus de quota (différence intentionnelle par rapport à certains flux Apps Script). L'aide est rédigée au vouvoiement. Les anciens messages d'erreur exacts sont harmonisés ; les champs JSON restent compatibles. Les compteurs anonymes `stat` n'ont pas d'identifiant d'événement : conserver la sémantique actuelle, ne pas annoncer une idempotence globale ; aucun double envoi durant la bascule. Les identifiants nouveaux sont des UUID entiers (au lieu de 8 caractères) ; valider avec tous les consommateurs, conserver les identifiants historiques à l'import.

Les empreintes d'adresse mail de limitation restent des données pseudonymisées : elles sont purgées au prochain appel après six heures ; prévoir une purge programmée en cas d'inactivité avant production. Les statistiques sont enregistrées par enveloppe de trois événements maximum avec date ; l'agrégation hebdomadaire/archives sera portée dans le lot admin. Les codes apparaissent encore dans la requête GET historique : ne pas activer les logs de requête ou captures de corps non expurgés, étudier une lecture POST dans une évolution séparée. Les limites applicatives ne protègent pas le quota Worker/D1 des rafales malveillantes : imposer une limitation à l'edge et vérifier CPU, temps de réponse et lecture D1 sur Cloudflare avant toute ouverture. Aucun nouveau privilège ni budget payé présumé. Les données de recette doivent rester fictives.

**Dépendances de bascule repérées sur main f14e4c2b :** `site/index.html:204`, `site/parent/index.html:121` (probe de disponibilité utilisé dans la détection de suppression : ne pas changer sa sémantique), `src/page-ajouter.html:1032` (journal illustré), `relais/coque-fin.js:533` (adresse statistiques) n'acceptent actuellement qu'une URL Apps Script. Il faudra inventorier les autres clients (proposition/erreur/aide, vitrine `leian/soccaquiz.fr` et `soccaquiz.json`) ; remplacer par une liste d'hôtes exacts validée, jamais une URL arbitraire, avec tests d'anciens clients. Aucun remplacement dans ces quatre fichiers dans ce lot. Les refus de l'ancienne URL et les erreurs réseau ne doivent pas faire croire qu'un site enfant a été supprimé.

Recette locale, Node 24, SQLite réel en mémoire et adaptateur D1 simulant les transactions, aucune requête réseau :

```sh
node console/cloudflare/construire.mjs
node --test console/cloudflare/worker.test.mjs console/cloudflare/reception.test.mjs
```

14/14 tests : 6 pilotage + 8 réception (cinq formats, bornes, doublons, limites partagées, suppression sans remise à zéro, 300 en attente, correction et probe, refus origines/routes, panne, accès admin et pagination). Les tests concurrentiels sont simulés sur un seul SQLite synchrone ; la validation D1 multi-instances réelle, la purge programmée, la parité des écrans, les tests de charge 50 000 utilisateurs et les intégrations clients restent ouverts. Référence transaction : https://developers.cloudflare.com/d1/worker-api/d1-database/#batch .
