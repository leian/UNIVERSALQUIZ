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

## Lien de retour « SQ1 »
`https://…/#sq1~mot-mot-mot-mot-000~T|titre|matière~Q|…~V|…~FIN|nombre`, espaces écrits `_`. Types : Q, V, S, O, A. Après `#`, le navigateur n'envoie rien au serveur ; la page efface l'adresse dès la lecture.

Le quiz n'est créé que si : code connu sur cet appareil, moins de 24 heures, jamais servi, élément FIN présent (réponse entière), questions bien formées ≥ nombre demandé. Si l'IA a mal recopié le code, le parent doit confirmer. Deux questions de réserve sont demandées. Le profil de l'enfant reste sur l'appareil, lié au code ; il n'est ni dans la demande, ni dans le lien.

**Provisoire** : les sources de la V50 n'étaient pas accessibles. Son protocole doit remplacer celui-ci dans `protocole.mjs`, sans toucher au reste.
