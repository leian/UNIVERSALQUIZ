# Mise en production de la recette du 27 décembre 2026

**Livré le 27/12 avec l’accord de Yan** : #211 puis #212 (`37c9b0e`, run 214 et GitHub Pages verts, `/sante` correct). Avant fusion : profils et quiz pour les deux enfants, hors ligne, client OAuth « En production ». **Restent à faire : iPhone, PC (bouton « Écouter »), contrôle avec la famille réelle après livraison, surveillance 48 h.**

Repères de retour arrière (version d’avant #212) : `main` `dcf96b4`, Worker `37818b16-5d0a-47a6-9222-b8ad41edf5b8`, Pages `d4993c01`.

## 1. Constat : l'application est déjà sur Cloudflare
- `app.soccaquiz.fr` : Cloudflare Pages `soccaquiz`. Relais : Worker `soccaquiz-relais` + D1 `soccaquiz-relais` (`/sante` répond le 27/12). `Code.gs` tourne **dans** le Worker ; quiz et résultats restent dans le Drive de chaque famille.
- Console et réception : Cloudflare depuis le 22/12 (`console/cloudflare/BASCULE.md`). Apps Script : ancienne console conservée, anciens sites d'essai, `sondeGoogle`.
- La « migration » restante est donc la mise en production des PR #198, #207, #208, #209 et #191 testées en recette. Aucune donnée à transférer, aucune base à créer.
- Dernier déploiement du relais : run 212 (`ff5d3c0`, 22/12). Aucun commit ultérieur de `main` (`b2c4664`) ne touche ses chemins.

## 2. Résultats attestés (non rejoués)
Runs #323 et #324 verts sur `ce0f401` (moteur, Playwright ordinateur et mobile, déploiement). Recette manuelle de Yan sur Android, compte de test : connexion Google, profil « Test », quiz de 20 questions (imparfait) créé et publié, espace enfant, quiz terminé, résultats côté parent, écritures Quiz / Résultats / Famille dans Drive, partage du lien par Gmail. Envoi automatique d'e-mails depuis Cloudflare : non vérifié.

## 3. Isolation recette / production
Séparés (code de `recette/preparer.mjs`, construction reproduite en local avec des valeurs fictives) : Worker, D1, projet Pages, client OAuth, un seul compte Google autorisé, dossier Drive « SoccaQuiz - Recette », compteurs de production coupés, cache du service worker.

Partagés :
- **Illustrations, thèmes, polices** lus sur GitHub Pages de `main`. La recette a utilisé le catalogue v28, pas le v29 de #191 : **#191 n'a pas été éprouvée en recette réelle** (seulement par les tests).
- Compte Cloudflare : quotas gratuits communs ; la portée réelle du jeton `RECETTE_CF_TOKEN` n'est pas vérifiée.
- Liens d'aide et de confidentialité vers `soccaquiz.fr` : ne pas utiliser le formulaire d'aide pendant une recette (réception de production).

Non vérifiables depuis la session : protections des environnements GitHub, secrets, réglages Cloudflare et Google Cloud.

## 4. Sécurité, OAuth et données
| Point | Constat | Gravité |
| --- | --- | --- |
| `relais.yml` : création de `CLE_CHIFFREMENT` | Si `wrangler secret list` échoue, le `grep` ne trouve rien et une clé neuve **écrase** l'ancienne : toutes les familles deviennent illisibles. Corrigé par #211, en production. | Critique (latent) |
| Clé sans copie | Un secret Cloudflare ne se relit pas. | Élevée |
| `main` sans protection (API : « Branch not protected », aucun ruleset) | Un push direct déploie en production. | Élevée |
| `relais.yml` se déclenche aussi sur la branche `relais` | Un push sur cette branche ancienne déploie en production. | Moyenne |
| Déploiement sans approbation ni contrôle après coup ; `wrangler@4` non figé | | Moyenne |
| OAuth | Seule portée demandée : `drive.file` ; `state` vérifié au retour. Statut de publication du client `807028385743-…` à confirmer dans Google Cloud. | À confirmer |
| CORS | `localhost` accepté en production. | Faible |
| API Workspace | Vérifier avant avril 2027 que le projet du relais reste sous les limites Standard. | À planifier |

Compatibilité des données : `relais/` inchangé (pas de migration D1). #208 ajoute des identifiants `pub_…` dans le tableau des quiz ; l'ancien code les lit (`^v:([\w-]+):(\w+)$`). La file locale des résultats garde son format.

## 5. Vérifications complémentaires (seulement ce que les PR changent)
En recette, avant fusion :
1. Ajouter un second profil, passer de l'un à l'autre (#198), créer un quiz pour les deux (#208).
2. Terminer un quiz hors ligne, ouvrir l'aperçu parent, rétablir le réseau : un seul résultat, conservé (#209).
3. Sur le PC, bouton « Écouter » (#207).
4. Sur iPhone : connexion et bandeau « écran d'accueil » (#198).
5. Se reconnecter avec la famille de recette existante ; les quiz et résultats sont toujours là.
6. Tenter un compte Google non autorisé : refus attendu (déjà couvert avec un faux Google).

## 6. Procédure de mise en production (chaque étape sur accord de Yan)
1. **Fait (#211).** Fusionner d'abord le correctif de `relais.yml` (cette fusion republie la production actuelle). Vérifier la clé présente avant et après.
2. **Fait.** Créer une branche `release/2026-12` depuis `main` et y réunir #198, #207, #208, #209, #191. Essai à blanc du 27/12 : aucun conflit entre ces cinq PR (avec la documentation #210, un seul : la date `revue` de `pilotage/chantiers.json`, garder la plus récente) ; écart avec `recette/application` limité aux fichiers de recette, workflows et test associé. Revérifier les SHA : #198 `51c9072`, #207 `239b5b5`, #208 `466d401`, #209 `8d32305`, #191 `dfefde3`.
3. **Ouverte (#212).** Ouvrir la PR de livraison ; attendre la recette CI complète. **Une seule fusion = un seul déploiement.** Ne jamais fusionner `recette/application` (elle supprime les workflows de production).
4. Avant de fusionner : noter la version active du Worker, le déploiement Pages actif, le SHA de `main` et le signet D1 (`wrangler d1 time-travel info soccaquiz-relais`).
5. Fusionner à une heure creuse ; suivre « Publier le relais » jusqu'au vert.
6. Contrôler : `/sante` ; avec la famille réelle de Yan : reconnexion, anciens quiz et résultats présents, une partie jouée et son résultat ; console sans erreurs nouvelles. Surveiller 48 h.
7. Aide (`soccaquiz.fr`) : mettre à jour si un libellé visible change (règle existante).

## 7. Retour arrière
Déclencheurs : connexion impossible, quiz ou résultats absents, erreurs 5xx répétées.
1. Voie normale : annuler la PR de livraison (revert) sur `main` ; la chaîne teste et republie le Worker, l'appli et le catalogue GitHub Pages.
2. Urgence : `wrangler rollback` du Worker **et** retour au déploiement précédent dans Pages, puis faire le revert (sinon le prochain push redéploie la version fautive). Le catalogue d'illustrations ne revient que par le revert.
3. D1 : ne pas restaurer pour un défaut de code. Time Travel (7 jours en offre gratuite) seulement si la base est abîmée ; une restauration perd les écritures postérieures et ne touche pas aux Drive.
4. Ne jamais régénérer `CLE_CHIFFREMENT`, supprimer la D1 ou les anciens secrets.

## 8. Recette durable
Conserver les ressources Cloudflare, le client OAuth et l'environnement GitHub de recette. La branche actuelle est un instantané : à terme, porter `recette/` dans `main` avec un workflow séparé, limité aux branches `recette/*`, et faire lire à la recette ses propres illustrations. Lot distinct : voir [recette durable](../../recette/README.md), proposition à vérifier en PR avant activation. La branche historique reste intacte.

Après publication, #213 (main `86d571d`) a limité le déclenchement automatique du relais à main ; ancienne branche `relais` supprimée selon le compte rendu de Claude du 27/12. Les lancements manuels sont verrouillés dans la proposition de recette durable. Le contrôle utilisateur de production a été annoncé OK ; surveillance 48 h et essais iPhone/PC restent distincts.
