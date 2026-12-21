# Pilotage de SoccaQuiz — PILOTAGE-001 à 004

Le manifeste `chantiers.json` est l'index opérationnel du projet, en complément des contrats et décisions de `CONTEXTE_PROJET.md`. Ne pas recopier des rapports, des corpus, des secrets, des données familles ni les états GitHub dans le manifeste : le dépôt est public et ces états sont lus par la console. Lien via `pr` (numéro), `reference` (chemin dans main).

## Maintenir le suivi
Actualiser uniquement les lignes concernées par une mission, dans sa PR quand c'est pertinent ; réviser `revue` (date ISO) et ne marquer `valide` qu'après la validation réellement requise. `livre` signifie livré mais à qualifier, `recette` que la recette reste à confirmer, `a_faire`, `suspendu` et `valide` ont leur sens habituel. Priorités P0 à P3 ; intitulé, responsable, dépendances, critère de validation et prochaine action sont obligatoires. Ne pas enregistrer un statut technique GitHub dans `etat`. Supprimer/archiver une ligne seulement après décision et conserver les preuves dans les PR et passations d'origine.

`dependances` commence, quand c'est utile, par la situation réelle : **Publié** (en ligne pour les familles), **Fusionné** (dans main, pas forcément visible), **Candidat non publié**, **Étude non activée** ou **Bloqué** (avec la cause). « Validé » ne s'écrit que sur décision explicite de Yan.

Le manifeste est borné à 25 chantiers, 24 PR distinctes et 24 000 caractères. Pour les lots ultérieurs, maintenir un périmètre actif plutôt que cumuler un historique. L'onglet repère également les PR ouvertes non associées (liste GitHub limitée à 50, affichage de 15). Il ne modifie rien sur GitHub. Plafond des PR porté de 12 à 24 sur décision de Yan (20/12/2026). Plusieurs chantiers peuvent pointer sur la même PR, comptée une seule fois. À 24 PR, un rafraîchissement effectue au plus 50 GET GitHub (manifeste + liste + jusqu’à 24 lectures individuelles + jusqu’à 24 contrôles CI), contre 26 si les 24 PR ouvertes sont déjà dans la liste. Cache 15 minutes et temporisation d’une minute inchangés. Le plafond de caractères et celui des chantiers restent inchangés.

**Ordre de mise en service :** fusionner et déployer d'abord le nouveau `console/Code.gs` dans les deux déploiements Apps Script, puis associer plus de 12 PR dans le manifeste main ; sinon l'ancienne console refuse ce manifeste. Le nouvel outil local accepte notamment la future association `pr: 186` à ARCHITECTURE-001 ; ne pas modifier la branche de ce lot avant coordination. Contrôler les durées, les quotas et le rafraîchissement avec le jeton existant, sans demander d'autorisation supplémentaire.

## Recette
`node tests/test-console.mjs` vérifie le manifeste, les contrôles d'accès, les états, la tête exacte de la recette CI, le cache, les pannes, la lecture seule et, si Chromium est disponible, les interactions desktop/mobile. La CI pré-fusion existante lance cette suite. Aucune permission supplémentaire n'est demandée ; tester le jeton de la console après déploiement. Si l'accès GitHub aux PR ou Actions n'est pas disponible, afficher les limites et ne pas étendre silencieusement les permissions.

Les tests du 19 décembre 2026 utilisent les simulateurs du dépôt avec les fixtures réelles récupérées depuis main. La recette complète (dépôt et navigateur) reste à vérifier dans GitHub Actions avant fusion. Pas de modification ou de déploiement des applications familles. Le manifeste ne remplace pas les validations de Yan.

## Vues moteurs et missions (003)
Le tableau conserve la version 1 : les champs optionnels `moteurs` (les cinq entrées, avec couverture et limites **déclarées**, datées par `revue`), `moteur` et `missions` des chantiers sont ignorés par l'ancienne console. La nouvelle console les affiche sans appels GitHub supplémentaires. La liste des chantiers associés est calculée par identifiant de moteur ; ne pas dupliquer leur état. Mettre à jour la couverture seulement d'après les contrats/données/rapports sur main ; distinguer intégré, en service, étude et candidat. Une couverture historique n'est pas une mesure de production.

Une mission référence un agent (ChatGPT, Codex, Claude), un mode (developpement, contre_expertise, recette, creation, documentation) et un état déclaré (a_confier, en_cours, livree, bloquee). À partir d'en_cours, une preuve textuelle est obligatoire (PR/SHA/rapport ou blocage réel). Aucun état n'est déduit d'un simple clic, d'une PR ou d'une CI. Ne jamais écrire un secret dans une preuve. Les prompts sont composés localement depuis la ligne et restent à transmettre par Yan : aucune IA n'est lancée automatiquement.

## Liaison Skills (004)
Le Skill `soccaquiz-pilotage` est disponible au niveau du dépôt dans `.agents/skills/` et `.claude/skills/`. Les autres Skills lisent déjà les instructions communes et le suivi : suivre la section ajoutée dans echanges/README.md. La PR #178 des quatre autres Skills est fusionnée. Le catalogue et `outils/synchroniser-skills.py` incluent désormais les cinq Skills ; chacun des quatre autres renvoie au Skill pilotage pour une mission suivie. Exécuter `python3 outils/synchroniser-skills.py` pour vérifier tous les miroirs, puis `node outils/pilotage.mjs verifier` pour le manifeste.

Exemples (depuis la racine, sur la branche de travail) :
```sh
node outils/pilotage.mjs empreinte
node outils/pilotage.mjs maj SQCE-003 <SHA256> 2026-12-19 '{"action":"Demander la contre-expertise du rapport"}'
node outils/pilotage.mjs verifier
```
Le SHA256 protège contre un manifeste périmé ; la commande modifie seulement la ligne désignée et la date de revue. Les références et le miroir doivent exister, les champs sont bornés et l'outil interdit de passer un chantier à valide (consigner la décision explicite de Yan dans la PR). Il n'écrit pas sur GitHub et ne modifie aucun moteur. Relire le diff et garder les seuils et preuves dans leurs rapports d'origine.
