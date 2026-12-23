# Bascule de la console en production — plan à valider par Yan (22 décembre 2026)

Seules les étapes notées « fait » ou « fusionnée » sont exécutées. Chaque autre étape marquée **[Yan]** attend son accord. L'ancienne console Apps Script, son classeur et ses deux déploiements restent en place jusqu'à la validation finale. Détails de sauvegarde : fin de `README.md`.

## 1. Ce qui manque avant de pouvoir basculer

| Point | Constat au 22/12 | À faire |
| --- | --- | --- |
| Code de réception publique | mode `production` écrit et testé en local, à deux verrous (`RECEPTION_ACTIVE=production` et `RECEPTION_ROLLOUT=autorise`) et origines propres | recette réelle |
| Adresse de réception | choix de Yan le 22/12 : `https://soccaquiz-reception.soccaquiz.workers.dev/`, sans changement DNS. Les pages des familles de cette PR n'acceptent plus qu'elle ou Apps Script | publier d'abord les pages (#190) et le formulaire d'aide de la vitrine (#14, adapté) |
| Déploiement | `config-production.mjs` prêt : quatre phases explicites (`fermee`, `controle`, `ouverte`, `mails`), empreinte des identifiants inscrite le 22/12 ; toute autre valeur est refusée | environnement, variable et secret GitHub (étape 3) ; workflow manuel `console-production.yml` prêt |
| Autorisation Gmail | application publiée par Yan le 22/12, nouveau secret et nouveau jeton ; renouvellement réussi (HTTP 200, sans envoi), aussi après désactivation de l'ancien secret | nouveau test après le huitième jour (30/12) |
| Preuves manquantes | refus d'un autre compte par Access **non vérifié en réel** (22/12 : un visiteur non connecté est arrêté par Access, capture de Yan ; pas de second compte Cloudflare pour aller plus loin ; le refus par le code est couvert par les tests), import à blanc des vraies feuilles, charge distante bornée, publication réelle d'une PR de bibliothèque | recette avant bascule |

**Adresse de réception.**
- **A, choisie par Yan : adresse `workers.dev` du nouveau Worker.** Aucun changement de DNS, comme pour le relais actuel. La liste acceptée par les pages des familles est à jour ; elles doivent être publiées avant la bascule.
- **B, écartée : `reception.soccaquiz.fr`.** Il aurait fallu transférer la gestion DNS de soccaquiz.fr vers Cloudflare, ce qui touche aussi la vitrine et l'application. Plus risqué pour le même service.

Les anciens sites installés avec l'installateur (v3.x) n'ont pas les pages à jour : vérifier qu'ils retombent sur l'envoi par mail.

## 2. Autorisation Gmail

État au 22/12 : application publiée et autorisation refaite ; reste le contrôle du 30/12 (point 3).

Avant cette publication : en « Test », Google fait expirer le jeton sept jours après l'autorisation : celui de la recette, créé le 21/12, cessera vers le 28/12 ([règle Google](https://developers.google.com/identity/protocols/oauth2)). Les envois seraient alors refusés (`invalid_grant`), sans autre effet : la réception continue.

Décision de Yan le 22/12 : passer l'application en production, puis refaire l'autorisation une fois. `gmail.send` est une permission sensible : sans validation Google, l'écran « application non validée » s'affiche au moment de l'autorisation, et le nombre d'utilisateurs est limité à 100 ([règle Google](https://support.google.com/cloud/answer/13464323)). Seul le compte soccaquiz s'y connecte. Le jeton peut encore tomber : mot de passe changé, accès retiré, six mois sans usage.

1. **[Yan]** Google Cloud, compte soccaquiz, projet « Soccaquiz gmail recette » > Audience > « Publier l'application ». Ne pas demander la validation, ne rien changer au client OAuth des familles.
2. **[Yan]** Refaire l'autorisation avec le compte soccaquiz, permission `gmail.send` seule, et remplacer le secret `GMAIL_REFRESH_TOKEN` du Worker.
3. Tester l'autorisation sans envoi, puis de nouveau après le huitième jour : c'est la seule preuve que la limite a disparu.

## 3. Bascule

1. Code et configuration : #190 fusionnée le 22/12 (accord de Yan), relais vérifié par Yan sur une vraie famille le même jour. Workflow de production dans une PR séparée.
2. **Fait le 22/12** (accord de Yan, dans son navigateur ; bases vides, données dans l'Union européenne ; Access sur tout le trafic du Worker, encore vide, aperçus coupés). Cloudflare, forfait gratuit : créer les bases D1 `soccaquiz-console` et `soccaquiz-reception`, le Worker `soccaquiz-console`, et y activer Access pour soccaquiz@gmail.com **avant** tout déploiement. Relever les deux identifiants de base, celui du compte et l'AUD d'Access (ce ne sont pas des secrets).
3. **Fait le 22/12 par Yan ; #192 fusionnée.** GitHub : environnement `console-production` avec Yan comme approbateur et la seule branche `main`, **créé avant le premier lancement** (sinon GitHub le crée sans protection). Variable `CONSOLE_PRODUCTION_CONFIG` (JSON des quatre identifiants) et secret `CLOUDFLARE_CONSOLE_PRODUCTION_API_TOKEN` (Workers Scripts et D1 en écriture, ce compte seul). L'empreinte est inscrite dans `config-production.mjs` ; Yan décide de la fusion.
4. **Fait le 22/12**, phase `fermee` ([journal](https://github.com/leian/UNIVERSALQUIZ/actions/runs/51064151798)) : tables créées, deux Workers déployés mais inactifs, « Access confirmé ; réception fermée ». Les secrets Gmail et `MAIL_DEDUP_KEY`, distincts de ceux de la recette, ne servent qu'à l'étape 9.
5. **Fait le 22/12**, phase `controle` ([journal](https://github.com/leian/UNIVERSALQUIZ/actions/runs/51065243579)) : quatorze onglets ouverts dans le navigateur de Yan, base vide, envois coupés. Un point : la Bibliothèque a échoué une fois (« indisponible »), puis répondu quatre fois sur quatre. Cause probable, non prouvée : la limite de lecture GitHub sans jeton, partagée entre les clients de Cloudflare. Remède : un secret `GITHUB_LECTURE` en lecture publique seule, avec l'accord de Yan.
6. **Fait le 22/12 par Yan : 40 lignes sur 40** (aide 1, schémas 2, propositions 3, statistiques 34 dont 29 archivées). Télécharger le classeur `.xlsx`, produire le fichier d'import avec la page locale (`construire-controle.mjs`), l'importer dans la base vide, comparer les comptages, conserver l'export. L'ancienne réception reste ouverte : la fermer ferait perdre des envois et gênerait le retour arrière. Après l'étape 8, télécharger de nouveau le classeur et reprendre les seules demandes arrivées entre-temps.
7. **Fait le 22/12** ([journal](https://github.com/leian/UNIVERSALQUIZ/actions/runs/51070306463)). Publier d'abord les règles de confidentialité à jour (#193 et vitrine). Phase `ouverte` : ouvrir la réception Cloudflare, sans envoi fictif dans la base réelle ; les cinq types sont déjà vérifiés en recette.
8. **Fait le 22/12 vers 14 h 38 : #194** (accord de Yan). Fusionner une PR dédiée qui change seulement `docs/soccaquiz.json` : nouvelle adresse `propositions`, et `sondeGoogle` = ancienne adresse Apps Script (la détection d'un site supprimé en dépend).
9. **[Yan]** Phase `mails` (plafond 5 sur 24 h) : première invitation adressée à soccaquiz@gmail.com.
10. Surveiller sept jours : demandes reçues, erreurs, quotas. Apps Script n'est retiré que plus tard, sur décision séparée. Vérifier après l'étape 8 une vraie demande d'aide envoyée par Yan depuis la vitrine : **reçue le 22/12 à 14 h 41**, quiz d'essai enregistré le même jour. Contrôle du 23/12 : aucune exception, aucun 503 après la bascule, ancien classeur non modifié depuis le 17/12, donc rien à reprendre. `soccaquiz.fr/console` mène à la nouvelle console (vitrine #16).

**Arrêt immédiat :** écart de comptage, erreurs 503 répétées, demande absente de la console, 85 % d'un quota atteint.

## 4. Retour arrière

1. Annuler la PR de l'étape 8 : les pages rechargées reprennent l'ancienne adresse. L'ancienne réception est restée ouverte.
2. Laisser la réception Cloudflare ouverte pendant le rattrapage : des pages déjà ouvertes gardent la nouvelle adresse.
3. Revenir à la phase `ouverte` (mails coupés), exporter D1 et vérifier l'export. Ne rien effacer.
4. Traiter dans la console Cloudflare les demandes arrivées pendant la bascule.
5. **Limite :** les codes de correction sont hachés dans D1 et ne peuvent pas revenir dans le classeur. Il faut répondre à ces erreurs avant de fermer la réception Cloudflare ; après le retour, la famille ne lira plus la réponse avec l'ancienne adresse.
6. Ajouter à la main les totaux de statistiques de la période, sans rejouer les événements.

## 3 bis. Import des données : répété en local le 22/12

Essai avec des données fictives (Wrangler 4.176.0, D1 locale) : la première version échouait sur un signalement contenant un long quiz et sa correction (`statement too long` ; [limite D1](https://developers.cloudflare.com/d1/platform/limits/) de 100 000 octets par instruction). `migration.mjs` découpe désormais ces textes, rejoue le SQL dans une base neuve et refuse de le livrer si la relecture diffère. Résultat : 6 lignes importées, contenu identique ; un second import est refusé sans rien modifier.

Contrôle après un import réel, fichiers privés hors dépôt : réunir `reception-schema.sql` et le SQL produit dans un fichier, exporter la base D1, puis comparer les deux avec `verifier-sauvegarde.mjs`. Le premier passage à blanc sur les vraies feuilles (accord de Yan le 22/12) ne demande ni base, ni installation, ni nouvelle autorisation Google : télécharger le classeur en `.xlsx`, puis l'ouvrir dans la page fabriquée par `construire-controle.mjs`. Elle applique les mêmes règles que `migration.mjs`, ne peut rien envoyer (politique de sécurité vérifiée dans Chromium) et n'affiche que des nombres et des numéros de ligne. Si tout est importable, elle propose d'enregistrer le SQL, identique octet pour octet à celui de `migration.mjs` dans l'essai fictif.

**Résultat sur les vraies feuilles (22/12, copié par Yan) :** 40 lignes sur 40 importables, aucun doublon ni format refusé : Propositions 3, Illustrations 2, Statistiques 5, Aide 1, archive de statistiques 29. Aucun onglet Erreurs à ce jour. C'est un contrôle de format, pas encore un import dans D1.

`export-prive.gs.example` ne marche pas dans le projet actuel de la console : son manifeste n'a pas l'autorisation Drive. Préférer le classeur `.xlsx`, lu par `classeur.mjs`.

## 4 bis. Compteurs du relais : à vérifier avant l'étape 8

Le relais des familles enverra ses compteurs anonymes à un autre Worker du même compte. Cloudflare signale une [erreur 1042](https://developers.cloudflare.com/workers/observability/errors/) quand un Worker en appelle un autre de la même zone sans l'option `global_fetch_strictly_public` ; la documentation ne dit pas clairement si un sous-domaine `workers.dev` commun est concerné. L'option est déjà dans la configuration de la console. Pour le relais (`.github/workflows/relais.yml`), elle est ajoutée dans #193, dont la fusion republie le relais (accord de Yan). Sans elle, seuls ces compteurs risquent d'être perdus ; les familles ne verraient aucune différence.

## 5. Décisions de Yan

Prises le 22/12 : application Gmail en production, adresse `workers.dev`, préparation du code sans déploiement. Accordées ensuite le même jour : fusion de #190, création des deux bases et du Worker protégé, fusion de #192, phases `fermee` et `controle`. Puis import, ouverture et changement d'adresse (#193, #194). Restent à demander : secrets Gmail de production et envoi de mails, jeton `GITHUB_LECTURE`, retrait d'Apps Script.
