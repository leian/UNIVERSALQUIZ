# Application de recette durable — proposition du 27 décembre 2026

Le projet Cloudflare de recette, ses données et son client OAuth restent ceux vérifiés lors du run #324 (branche historique `recette/application`, SHA `ce0f401`). Cette PR porte uniquement les scripts de recette depuis cet instantané sur une branche issue de main `86d571d` ; elle ne fusionne **pas** la branche historique et ne déclenche aucun déploiement.

## Ressources et garde-fous

- Pages : **soccaquiz-recette**, branche Pages **recette**, https://soccaquiz-recette.pages.dev.
- Worker **soccaquiz-relais-recette**, D1 **soccaquiz-relais-recette**, dossier Drive **SoccaQuiz - Recette**, compte Google de test seulement.
- Client OAuth distinct avec retour exact https://soccaquiz-recette.pages.dev/connexion/.
- Environnement GitHub **application-recette** : approbation manuelle et restriction existante à `recette/application`. Ne pas élargir cette règle sans accord de Yan.
- Variables existantes : RECETTE_GOOGLE_CLIENT, RECETTE_GOOGLE_EMAIL, RECETTE_D1_ID.
- Secrets existants : RECETTE_CF_TOKEN, RECETTE_CF_ACCOUNT, RECETTE_GOOGLE_SECRET. Ne jamais les afficher ni les recopier.
- La clé CLE_CHIFFREMENT est conservée sur le Worker ; un Worker existant sans clé bloque la publication. Aucune régénération en cas d'erreur ni suppression de ressources.
- Les workflows de production et historiques (y compris les lancements manuels) refusent toute branche autre que main. La console de recette garde son propre workflow.
- Aucun déploiement sur PR. Le workflow application de recette appelle les tests pré-fusion sans transmission de secrets puis exige l'approbation de l'environnement.
- Les ressources du commit testé (illustrations, crédits, thèmes, polices, bibliothèque, consignes, référentiel, page Parler) sont copiées sous /ressources/. Leur empreinte entre dans la version du cache. La configuration publique de production n'est pas copiée : recette-config.json est vide, les compteurs production restent désactivés.
- Les liens de documentation/aide peuvent encore ouvrir le site public ; ne pas envoyer de demande réelle depuis la recette. Quotas Cloudflare communs au compte. Le contrôle des permissions réelles du jeton et des règles d'environnement reste à faire.

## Activation (après validation de Yan, jamais automatiquement)

1. Vérifier les deux checks de la PR et la contre-expertise. Fusionner seulement sur accord de Yan ; les modifications des workflows relais peuvent déclencher une publication de production sur main, donc choisir une fenêtre appropriée après surveillance.
2. Archiver la tête historique de `recette/application` avant tout déplacement. Après accord spécifique, resynchroniser cette branche à partir du main qui contient la PR (ne jamais fusionner l'ancien instantané ni effacer les ressources). Vérifier que la restriction de l'environnement est toujours exacte.
3. Actions > **Application de recette (manuel)** > Run workflow > `recette/application`. Attendre les tests et approuver uniquement application-recette.
4. Contrôler /sante du Worker (ok et recette vrais), le bandeau recette, les ressources effectivement servies par Pages recette (dont catalogue et une illustration de #191), la synthèse vocale, le compte non autorisé, la création de quiz et les résultats persistants. Les connexions réelles iPhone/PC requièrent un essai séparé.
5. Pour chaque évolution suivante, resynchroniser la branche de recette sur main, puis ajouter seulement les commits candidats avant le dispatch manuel. Aucune fusion retour de cette branche dans main. Toute approbation et modification de configuration restent réservées à Yan.

## Tests

`node recette/verifier.mjs` construit depuis les vraies sources et utilise faux Google et fausse D1. `node --test recette/publier-relais.test.mjs recette/ressources.test.mjs recette/workflows.test.mjs` vérifie la conservation de la clé, la copie locale et les garde-fous. Les tests Node et Playwright existants sont conservés. Une CI verte ne constitue pas une recette réelle.

Retour arrière : ne jamais toucher au Worker/D1/secrets de production. Redéployer en recette l'ancien instantané archivé (après accord) ou revenir au dernier déploiement de la seule Pages/Worker recette. Ne pas restaurer D1 par défaut.
