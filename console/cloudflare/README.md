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
