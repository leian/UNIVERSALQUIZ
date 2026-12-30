# Sécurisation des déploiements SoccaQuiz — proposition du 27/12/2026

Base d'étude : main `86d571d` (#213), mise en production #212, [plan de livraison et retour arrière](migration-production-2026-12.md). Le chantier de recette durable #214 traite déjà les gardes de branche des workflows : ne pas modifier ces fichiers en parallèle. Cette livraison propose une transition OAuth testable sans configuration, puis les étapes de durcissement à valider séparément. Aucun secret ni donnée réelle dans les tests.

## 1. Transition OAuth compatible (périmètre du code de cette PR)

Le relais accepte `GOOGLE_CLIENT_SECRET_SECURISE` en priorité s'il est configuré, sinon conserve l'ancien binding. Il refuse un nouveau binding vide et **ne réessaie jamais avec l'ancien en cas d'échec du nouveau**. L'échange OAuth ne propage plus le corps d'erreur Google ; une erreur de client est distinguée d'un jeton familial révoqué. Le client OAuth et les autorisations Drive ne changent pas.

Procédure à exécuter seulement avec l'accord de Yan, en recette d'abord :

1. Vérifier les types des bindings Worker : identifiant client public en variable, secrets sensibles en Secret. Ne jamais afficher leurs valeurs dans un rapport, terminal, PR ou chat. Vérifier dans Google Cloud les secrets actifs du client concerné, sans toucher à l'autre client.
2. Préparer un nouveau secret du **même client OAuth** via Google Cloud, si une place est disponible et sans désactiver le secret utilisé. Si les deux places sont occupées ou si l'identité du client est incertaine, arrêter : décision distincte requise.
3. Enregistrer le nouveau uniquement comme **Secret chiffré** dans le Worker dédié, nom `GOOGLE_CLIENT_SECRET_SECURISE`. Ne pas remplacer un binding existant par une variable en clair. Déployer la version compatible après CI, contre-expertise et accord.
4. Vérifier nouvelle connexion, reconnexion d'une famille existante, renouvellement réel du jeton après expiration du cache, lecture et écriture Drive, absence d'erreurs OAuth nouvelles. Le simple succès de /sante ou une session encore en cache ne suffit pas. En recette, conserver l'ancien binding tant que le garde de préparation de #214 l'exige.
5. Pour la production : ne pas agir avant la fenêtre validée par Yan ; consigner les versions du Worker/Pages et confirmer la présence de la clé de chiffrement. Après succès en recette, reprendre les étapes 1–4 pour le client de production sans modifier le client de recette.
6. Seulement après confirmation de l'absence d'usage ancien et une période d'observation : désactiver l'ancien secret dans Google, vérifier les connexions et le renouvellement ; attendre une nouvelle validation avant suppression définitive et retrait des anciens bindings/fallbacks. Ne pas révoquer les jetons familiaux en masse.

Retour arrière : avant désactivation de l'ancien secret, revenir à la version et à la configuration encore fonctionnelles du Worker (sans toucher à D1 ni à la clé). Si l'ancien est désactivé et nécessaire, ne le réactiver que sur accord et en cas d'incident, puis reprendre la migration. Après suppression définitive, le retour arrière doit utiliser le nouveau secret ; une ancienne version qui ne sait pas le lire n'est plus un secours suffisant. Les changements de configuration ont leur propre version Cloudflare.

Tests : `node --test tests/oauth-secret-transition.test.mjs`, puis l'intégration `node construire.mjs && node relais/construire.mjs && node tests/test-relais.mjs` (faux Google / D1) et CI générale. La recette réelle et la modification des bindings ne sont pas incluses dans cette PR.

## 2. Protection de main : deux phases, pas de blocage brutal

L'API GitHub indique une branche main non protégée et aucun ruleset au point de départ. Le contrôle administratif détaillé n'est pas accessible avec l'intégration utilisée pour l'étude.

| Écriture à préserver ou adapter | Source |
|---|---|
| Bibliothèque Cloudflare : publication en PR, retraits/oubli directs selon configuration | `console/cloudflare/bibliotheque.mjs`, configuration de production |
| Console historique Apps Script : bibliothèque, saisons et adresse de réception par Contents API | `console/Code.gs` |
| Génération des saisons : commit et push vers main, déclenchement explicite du relais et demande de build Pages | `.github/workflows/saisons.yml` |
| Déploiement du relais et de l'application | `.github/workflows/relais.yml`, `appli.yml` ; garde manuelle proposée dans #214 |

**Phase A :** préparer un ruleset ciblant exactement main, interdisant la suppression et les mises à jour non fast-forward. Garder les écritures fast-forward existantes et ne pas imposer encore de PR obligatoire. Faire valider les réglages par Yan avant activation ; tester les cas positifs/négatifs sur une branche de test équivalente, sans tentative destructive sur main. Ne pas ajouter de dérogation générale.

### Configuration de la phase A (27/12, préparée, non activée)

Dans GitHub : Settings → Rules → Rulesets → New branch ruleset. Nom proposé : `SOCCAQUIZ-main-socle`. Cible : uniquement `main` ; aucune exemption. Cocher uniquement **Restrict deletions** et **Block force pushes**. Ne pas sélectionner Restrict updates, Require a pull request before merging, Require status checks, Require signed commits ou Require linear history à ce stade. Ne pas étendre le périmètre à toutes les branches.

Équivalent REST (spécification uniquement, ne pas exécuter sans accord) :

```json
{
  "name": "SOCCAQUIZ-main-socle",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {"ref_name": {"include": ["refs/heads/main"], "exclude": []}},
  "rules": [{"type": "deletion"}, {"type": "non_fast_forward"}]
}
```

Contrôle documentaire : [API GitHub des rulesets](https://docs.github.com/en/rest/repos/rules). L'intégration de travail ne dispose pas de l'autorisation Administration nécessaire, ne pas créer de jeton supplémentaire pour ce seul geste.

Contrôle local non destructif sur un dépôt Git temporaire avec `receive.denyNonFastForwards=true` et `receive.denyDeletes=true` : mise à jour fast-forward acceptée, retour forcé refusé, suppression refusée, historique intact (4/4). Ce résultat illustre les propriétés Git ; il ne valide pas les permissions/automatisations GitHub. Tester, sur une branche de test dotée d'une règle équivalente, les opérations autorisées et refusées avant de tester les opérations normales sur main. Ne jamais provoquer une suppression ou réécriture sur main pour vérifier un garde-fou.

Après activation : vérifier par lecture le ruleset actif et sa cible, les dernières exécutions normales des workflows, conserver le retour arrière applicatif par revert (fast-forward). En cas de blocage réel, analyser la règle exacte avant toute décision de désactivation par Yan. La phase A ne garantit pas une revue avant tout déploiement.

**Phase B :** avant d'exiger une PR pour toute écriture, convertir ou retirer chaque auteur direct :
- faire produire au workflow saisons une branche candidate et une PR (pas de push direct main) ; tester les images générées et le redéploiement après fusion. Vérifier comment démarrer les checks lorsqu'une PR est créée avec le jeton Actions ; aucune clé personnelle ou GitHub App supplémentaire sans accord ;
- préserver la procédure de retrait urgent d'un contenu de bibliothèque. Ne pas bloquer cette fonction sans solution validée (par exemple PR prioritaire contrôlée, avec procédure exceptionnelle décidée par Yan) ;
- confirmer quels outils de l'ancienne console sont réellement utilisés, puis migrer ceux encore nécessaires. Ne pas couper l'ancienne console par défaut ;
- vérifier les automatisations GitHub Pages et les règles de publication des fichiers publics.

Une fois ces contrôles verts, proposer : PR obligatoire, checks requis correspondant aux deux jobs de CI visibles (*Moteur, données et relais*, *Playwright ordinateur et mobile* ; contrôler leurs noms exacts dans les checks GitHub), et fusion manuelle après validation de Yan. Ne pas exiger d'approbation d'un second compte inexistant. Aucune exception permanente pour un jeton large ; procédure d'urgence documentée, temporaire, tracée, et restauration des protections après incident.

## 3. Déploiements : future PR après #214

- Déplacer les identifiants de déploiement vers un environnement GitHub de production à approbation manuelle et restriction main, avec accès aux secrets seulement au job de publication après les tests. Préparer les permissions minimales réellement disponibles pour le jeton Cloudflare ; ne pas élargir les scopes sans accord.
- Avant déploiement : vérifier l'identité du Worker et de la D1 de production connue. Ne pas créer automatiquement une D1 si la base attendue est absente. Vérifier le **type** et la présence de la clé de chiffrement avant toute modification du Worker et après publication. Bloquer si l'API est indisponible ou retourne un résultat incomplet.
- Vérifier les types des secrets OAuth avant déploiement et après le retrait du binding ancien. Conserver les secrets facultatifs nécessaires ; ne pas supprimer un secret inconnu.
- Fixer la version de Wrangler après validation ; exécuter l'installation avant exposition du jeton et désactiver les métriques du CLI. Contrôler /sante et un test utilisateur séparé après publication. Le workflow de rollback doit suivre la même règle de validation, avec une procédure d'urgence documentée.
- Ne pas modifier le workflow de la PR #214 dans une seconde branche en parallèle. Confirmer l'absence de conflit et rejouer les tests sur la tête réelle avant d'activer les protections.

## 4. Clé de chiffrement des familles : chantier indépendant, priorité haute

La clé historique de production doit rester inchangée. Un backup D1 ou un rollback du code ne constitue pas une sauvegarde indépendante de cette clé. Ne pas tenter d'exposer ou d'exporter la valeur du binding par une route, les journaux, un script de diagnostic ou un retour d'API.

Étudier une rotation **versionnée et progressive** plutôt qu'un écrasement :
- nouvelle clé aléatoire générée dans un processus approuvé, stockée dans un coffre sécurisé avec une copie de secours indépendante et testée ; nouveau binding distinct, maintien de l'ancienne clé ;
- format de ciphertext explicite, lecture des anciens et nouveaux formats, écriture de la nouvelle version seulement après validation ; test de compatibilité et absence de fuite sous faux Google et D1 ;
- migration des colonnes chiffrées (`email_c`, `jeton_c`, `props_c`) par lots bornés, verrouillage/compare-and-swap compatible avec les écritures en ligne, reprise idempotente et comptage sans contenu ni identifiant familial. Vérifier un aller-retour de déchiffrement avant de valider chaque écriture ; pas d'export en clair ;
- sauvegarde et procédure de restauration testées sur des données fictives avec les clés de test. Consigner les limites de rétention D1 et Worker. Prévoir un retour arrière compatible avec les deux versions de chiffrement : ne pas revenir à un binaire incapable de lire la nouvelle version après les premières écritures ;
- validation du nombre d'enregistrements restant sous ancienne clé et de la capacité de restaurer les données avec la nouvelle avant tout retrait de l'ancienne. Aucun retrait en production sans décision spécifique.

Cette proposition ne crée, ne copie, ne renomme ni ne régénère une clé existante.

## 5. Ordre de validation

1. Stabilisation et surveillance de production (48 h) ; pas de fusion automatique.
2. CI et contre-expertise de cette PR, puis test réel de la transition OAuth sur le compte de recette.
3. Décision de Yan sur la fenêtre de production et le nouveau secret (rotation contrôlée).
4. Activation par Yan des protections non bloquantes, adaptation des écritures directes, puis checks et PR obligatoires.
5. Développement et recette de la rotation versionnée de la clé de chiffrement / restauration, dans une PR séparée.

## Références officielles (27/12/2026)

- [Google Cloud — gestion et rotation des secrets OAuth](https://support.google.com/cloud/answer/15549257).
- [Cloudflare — secrets Workers et types de bindings](https://developers.cloudflare.com/workers/configuration/secrets/).
- [Cloudflare — versions et déploiements](https://developers.cloudflare.com/workers/versions-and-deployments/).
- [GitHub — règles de rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets).
- [GitHub — déclenchement de workflows et GITHUB_TOKEN](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow).
