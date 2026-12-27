# Étude de rotation versionnée de la clé des familles (non intégrée)

**Base** : main `86d571d` ; étude indépendante du lot de recette durable #214 et de la transition OAuth #215. Les fichiers de ce répertoire appartiennent exclusivement aux tests. Aucun appel réseau, CLI, export de données réelles, accès Cloudflare, modification de binding ou exécution en production.

## Objectif et contrat provisoire

Valider la faisabilité d'une restauration avec une future clé indépendante, sans écraser la clé historique ni imposer aux familles une réinscription. Cela ne constitue pas une sauvegarde de la clé existante.

- Format v1 réellement utilisé par le relais : Base64 (IV 12 octets + ciphertext AES-GCM et tag 128 bits). Les tests extraient le bloc de chiffrement de `relais/coque-fin.js` et le schéma historique de la table familles pour vérifier la compatibilité.
- Candidat v2 : `sq2:` suivi du même assemblage Base64, avec nouvelle clé AES-256-GCM et données authentifiées supplémentaires liant la valeur à la version, au champ et à l'identifiant de famille. IV de 96 bits issu d'un générateur cryptographique. Les champs sont email_c, jeton_c et props_c. Aucun chiffrement maison.
- Lecture des deux formats avec les clés distinctes. Une erreur d'authentification v2 ne provoque jamais de repli v1. Une valeur inconnue, vide ou corrompue est une anomalie : pas de remplacement arbitraire.
- Passage par lots de 1 à 100 familles au maximum, lecture par curseur, vérification de chaque aller-retour avant écriture. UPDATE atomique des trois champs avec CAS sur id, rev, verrou **et ciphertexts originaux**.
- Raison du CAS des ciphertexts : la reconnexion réelle peut modifier jeton_c sans augmenter rev. Comparer uniquement rev ne suffit donc pas. Le prototype teste ce cas, le verrou actif, le changement de révision et la suppression concurrente. Aucun effet sur maj (activité statistique) ni sur le verrou.
- Un conflit ou une anomalie n'est pas réécrit. Un nouveau tour à partir du début réexamine les conflits et les insertions concurrentes ; aucune boucle automatique non bornée. Le curseur contient un identifiant interne : ne jamais l'exposer ni le journaliser dans une mise en œuvre réelle.
- L'audit de récupération ne se contente pas de compter un préfixe : il authentifie tous les champs v2. Les données encore v1 sont comptées comme anciennes, avec leurs éventuels défauts syntaxiques détectés ; leur authenticité nécessite toujours l'ancienne clé. La récupération dans la copie n'est validée que lorsque tous les champs attendus sont authentifiés avec la nouvelle clé.

## Preuves locales du 27/12/2026

Commande : `node --test tests/securite/rotation-prototype.test.mjs`.

9 tests ciblés : format historique et Unicode/texte vide ; mauvaise clé, bloc altéré, substitution de famille/champ ; migration atomique et idempotence ; reconnexion concurrente sans changement de rev ; verrou/révision/suppression ; corruption et null ; ligne mixte corrompue ; lots bornés ; restauration de **500 familles fictives (1 500 champs)** dans une copie SQLite distincte avec la seule nouvelle clé fictive.

La clé fictive est copiée entre les instances du codec pour simuler un coffre de secours ; aucune opération de sauvegarde réelle de clé de production n'est effectuée. Le test vérifie les valeurs restaurées, les dates et révisions ainsi que l'absence du jeton fictif en clair dans le fichier de copie. Cela ne prouve pas la sûreté d'un outil de coffre, la restauration D1, la capacité à 50 000 actifs, la concurrence Cloudflare réelle ou la performance en production.

## Conditions pour une intégration ultérieure (lot distinct)

1. Contre-expertise indépendante de la cryptographie, du format, du modèle de menaces, des données personnalisées sauvegardées et du plan de restauration. Décision de Yan sur le coffre, le titulaire de secours et la vérification hors ligne. Une sauvegarde de la base doit être protégée dans son ensemble, puisqu'elle peut contenir des métadonnées identifiantes.
2. Préparer séparément la version Worker compatible en lecture des deux formats ; adapter **tous** les chemins de lecture/écriture au contexte famille/champ, y compris connexion, renouvellement Google, suppression, résultats et statistiques. Vérifier les caches de clés par version, en aucun cas une unique clé globale. Tester les anciens ciphertexts, les comptes de test et le fonctionnement avec la configuration précédente, sans activer d'écriture v2.
3. Générer la nouvelle clé via une procédure privée approuvée ; sauvegarde indépendante protégée et test de récupération avant installation. Un binding distinct, aucune exposition des deux clés dans la console, les logs, une route HTTP ou GitHub. Garder la clé historique intacte.
4. Activer les écritures v2 seulement après avoir prouvé que tous les Workers actifs savent lire v2 et écrire selon le nouveau contrat : pas de versions anciennes encore servies, pas de régression vers v1, contrôle du renouvellement Google et des écritures parallèles. Une fois la première écriture v2 faite, ne jamais revenir à une version ne sachant lire que v1.
5. Implémenter et tester l'adaptateur D1 réel (requêtes conditionnelles, verrous, pagination, quotas, reprises et contrôles après écriture), d'abord sur D1 isolée remplie de données fictives. Tester les jeux de sauvegarde/restauration dans le bon environnement ; vérifier les signets D1, la rétention et l'impact d'une restauration qui peut perdre les écritures plus récentes. Aucun déploiement, accès aux familles ou migration réelle dans ce lot.
6. Prévoir une activation sur accord de Yan, par petites tranches surveillées et réversibles avec un logiciel qui lit les deux formats. Faire un audit intégral indépendant avec la nouvelle clé et vérifier les sauvegardes nécessaires, les versions de secours et la rétention avant toute suppression de l'ancienne clé. En attendant, ne jamais la remplacer ni la retirer. La perte de l'ancienne clé avant migration complète peut rendre certaines données historiques irrécupérables.

Références : [Cloudflare D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/), [Cloudflare Workers secrets](https://developers.cloudflare.com/workers/configuration/secrets/), [Web Crypto AES-GCM](https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams).

**Décision à prendre** : validation du prototype et demande éventuelle d'un lot d'intégration, sans activation automatique.
