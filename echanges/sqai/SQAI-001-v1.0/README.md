# SQAI-001 : création de quiz par plusieurs IA

Prototype isolé. Rien n'est branché dans SoccaQuiz, aucun moteur n'est modifié. Résultats et recommandation : [RAPPORT-FINAL.md](RAPPORT-FINAL.md). Essais à faire par Yannick : [RECETTE-YAN.md](RECETTE-YAN.md).

Site de test : https://soccaquiz-essai-multi-ia.pages.dev/ (branche `essai/sqai-prototype`, republié à chaque envoi, à supprimer après l'essai).

## Organisation
| Fichier | Rôle |
|---|---|
| `prototype/sqai/registre.json` | fournisseurs, méthodes, seuils et services écartés : **seul fichier à modifier** pour ajouter, retirer ou valider une IA |
| `prototype/sqai/routeur.mjs` | SQAI-Router : appareil, exclusions, classement, journal des échecs |
| `prototype/sqai/protocole.mjs` | demande envoyée, lecture du lien de retour, règles d'acceptation |
| `prototype/sqai/sessions.mjs` | demandes en cours, sur l'appareil, 24 heures, une seule utilisation |
| `prototype/app.mjs`, `sw.js` | page de test, partage Android |
| `tests/` | `node --test tests/*.test.mjs` après `node construire.mjs` à la racine (`PLAYWRIGHT`, `CHROME`) |
| `evaluation/` | essai du lien avec un modèle ouvert sur ordinateur |

La lecture des photos reprend SQOCR (PR #220), copiée à la publication, sans modification.

## SQAI-Router
Entrée : registre, contexte (appareil, leçon, comptes déclarés, préférence, journal, résultats de recette), heure. Sortie : méthode choisie, classement, méthodes écartées avec leur raison. Sans IA, sans réseau, même entrée = même sortie.

1. **Exclusions** : service indisponible (2 h), deux échecs en 24 h, conditions du service, compte non déclaré, partage impossible, texte absent ou non relu, budget, demande trop longue, méthode non validée, réussite sous 50 %, qualité sous 70 %.
2. **Ordre** : préférence du parent, dernière réussite, méthodes prouvées avant les autres, puis clics, réussite, copier-coller, qualité, confidentialité, rapidité, coût, pérennité.
3. **Validation** : une méthode « essai » n'est jamais recommandée aux familles. Cinq essais mesurés la font entrer dans le classement ou l'excluent.

Origine des informations : détectée (partage, appli installée), déduite (système, navigateur), déclarée (comptes). Une page web ne peut pas savoir si ChatGPT ou une autre appli est installée : [Chrome ne répond que pour les applis du même éditeur](https://developer.chrome.com/docs/capabilities/get-installed-related-apps).

## Lien de retour (protocole de la V59)
`https://…/#retour/b/T!Titre!mot-mot-mot-mot-000!20!Q!question!bonne!faux!faux!faux!explication!E!…!FIN`, espaces écrits `+`. C'est le format « safe » du prototype ChatGPT V59, éprouvé avec Duck.ai. Après `#`, le navigateur n'envoie rien au serveur ; la page efface l'adresse dès la lecture.

- **Création automatique** : code connu sur cet appareil, moins de 24 heures, jamais servi, nombre de questions demandé atteint (2 de réserve sont demandées). Une petite faute dans le code est admise : même nombre, au moins 3 mots sur 4.
- **Confirmation du parent** : réponse entière mais plus courte, ou code mal recopié.
- **Refus** : réponse coupée, deux quiz dans la même réponse, lien déjà servi ou trop ancien.

Écarts volontaires avec la V59 : nombre de questions et classe au choix, code fait de mots, matière choisie par le parent, une question abîmée n'annule plus tout le quiz, « plus » écrit en lettres dans les additions, masquage des téléphones plus précis. Les illustrations et SQGE de la V59 ne sont pas recopiés : SoccaQuiz a déjà les siens. Le code du zip n'a pas été exécuté.
