# Recette application — isolée, ne jamais fusionner cette branche

Instantané de main b2c46645c4972252041d3c7cd3d6ab1341372534, avec les changements des PR ouvertes :
- #191 dfefde3ae32371b455da129b9a4986f334e6ff09
- #198 51c9072cc7ab87e69f8ae270c697dc9284663d96
- #207 239b5b57b92b4ecc459caf70ac62fd4c1e81a8eb
- #208 466d401f4c0b3de1d78097312c1f470ccdf8bc2b
- #209 8d32305b89931c3717d9f5ab8fdb8e846453881c

Fusion des fichiers de travail uniquement, aucune PR fusionnée sur main.
Sur cette branche, les workflows de production ont été retirés. Les tests normaux sont conservés.
Le déploiement est manuel et ne doit être lancé qu'après la configuration et l'approbation de Yannick.

## Ressources distinctes à préparer

- Cloudflare Pages : projet **soccaquiz-recette**, branche de production du projet de recette **recette**. URL prévue https://soccaquiz-recette.pages.dev/connexion/
- Cloudflare D1 : **soccaquiz-relais-recette**, vide, jamais une D1 de production.
- Worker : **soccaquiz-relais-recette**, aucun domaine de production.
- Google Cloud : client OAuth Web distinct de la production, avec URI exacte https://soccaquiz-recette.pages.dev/connexion/, accès Drive limité à drive.file et écran de consentement de test, compte Google de test autorisé uniquement.
- GitHub : environnement **application-recette** avec approbation manuelle et restriction à recette/application.
- Variables de cet environnement : RECETTE_GOOGLE_CLIENT, RECETTE_GOOGLE_EMAIL, RECETTE_D1_ID.
- Secrets de cet environnement : RECETTE_CF_TOKEN (jeton dédié permissions minimales possibles), RECETTE_CF_ACCOUNT, RECETTE_GOOGLE_SECRET.
- La clé `CLE_CHIFFREMENT` (32 octets aléatoires en base64) est générée automatiquement au premier déploiement du Worker de recette et enregistrée exclusivement comme secret Cloudflare. Elle n'est ni transmise à GitHub ni affichée. Les redéploiements la conservent. Un Worker existant sans clé ou une réponse API non vérifiable bloque le déploiement ; ne pas régénérer ni effacer ce Worker/D1 sans diagnostic. Si le premier déploiement est interrompu avant la création de la clé, examiner le Worker et la D1 de recette avant toute reprise manuelle.
- Ne jamais communiquer les secrets dans le chat ou les journaux.

## Recette
Actions > Recette SoccaQuiz > Run workflow > recette/application. Attendre les deux jobs de tests et approuver l'environnement de recette uniquement. Le script de préparation refuse le client OAuth de production, impose un compte autorisé et réécrit les URLs de sortie. Le Worker refuse tout autre compte avant création de données et désactive la remontée des compteurs production. Le dossier Drive est nommé SoccaQuiz - Recette. La santé du Worker doit répondre `{"ok":true,"recette":true}` avant publication Pages.

Après publication, vérifier le bandeau recette, la création et le partage d'un quiz, le parcours enfant, les résultats, la reprise après perte de réseau, le refus d'un compte non autorisé et vérifier dans Drive/D1 que seules les ressources test sont utilisées. Ne pas utiliser les comptes ou données réelles. En cas d'échec, arrêter la recette, ne pas déployer sur main.

## Contrôle documentaire de production

Le workflow de la console de production est conservé comme copie non exécutable `recette/fixtures/console-production.yml.txt` pour conserver les assertions du test `production.test.mjs`. Le test vérifie également qu'en recette seul `recette.yml` est actif. Aucun déploiement de production ne doit être réintroduit sur cette branche.
