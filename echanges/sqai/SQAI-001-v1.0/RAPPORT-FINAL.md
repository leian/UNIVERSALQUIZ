# SQAI-001 : rapport (1er janvier 2027)

## Réponse courte
Le parcours « texte → lien prérempli → lien de retour » se généralise : **quatorze méthodes par lien et deux par copier-coller** sont prêtes dans le site de test, et SQAI-Router choisit entre elles. **Duck.ai et Lumo ont réussi en vrai sur Android** : 13 quiz reçus sur 13, sans copier-coller, une seule question jugée fausse sur les 11 quiz notés. Duck.ai avait déjà réussi avant (essais de Yannick sur Android avec le prototype ChatGPT : 20 questions sur 20 en V41, V42 et V44). Lumo est validé comme secours : 7 quiz sur 7. Perplexity, Grok, ChatGPT et « Duck.ai, envoi direct » ont réussi une fois chacun : ils servent de relais (voir « Chaîne de secours »). Les autres restent à essayer.

## Niveau de preuve
| Mention | Sens |
|---|---|
| Réel | essai de Yannick avec le vrai service |
| Code | lu dans le code public de l'éditeur, pas essayé |
| Tiers | essais publiés par d'autres, pas refaits |
| Simulé | fausse IA ou modèle local sur ordinateur |

Claude n'a interrogé aucun service d'IA : ces sites sont bloqués depuis l'environnement de Claude, et plusieurs interdisent l'usage automatisé ([Duck.ai](https://duckduckgo.com/duckai/privacy-terms), [OpenAI](https://openai.com/policies/eu-terms-of-use/)).

## 1. IA sans compte
| IA | Lien prérempli | Départ de la demande | Clics après la leçon, attendus | Point faible | Preuve |
|---|---|---|---|---|---|
| **Duck.ai** | `duckduckgo.com/?ia=chat&bang=1&q=` (adresse de la V59) | par le parent | 3 | réservé aux adultes, quota quotidien non publié | Réel |
| **Lumo** | `lumo.proton.me/guest#q=` ([code Proton](https://github.com/ProtonMail/WebClients/blob/main/applications/lumo/src/app/hooks/useQueryParam.ts)) | automatique | 4 (mesurés) | avertissement avant le lien de retour, quota non publié | Réel (7 essais) |
| **Perplexity** | `perplexity.ai/search?q=` | automatique | 2 (mesurés 3) | [connexion demandée sur iPhone](https://dev.to/davidgomezdev/how-to-open-chatgpt-claude-gemini-perplexity-and-mistral-with-a-prompt-from-a-link-tested-5db), [18 ans](https://www.perplexity.ai/hub/legal/terms-of-service) | Tiers |
| ChatGPT | `chatgpt.com/?q=` | automatique sans compte, par le parent avec compte | 3 à 4 | [avertissement sur les liens non vérifiés](https://openai.com/index/ai-agent-link-safety) | Tiers |
| Ask Brave | `search.brave.com/ask?q=` ([code Brave](https://github.com/brave/brave-core)) | automatique | 4 | lien de retour non cliquable, bloc à copier | Réel (échec du lien) |
| **Grok** | `grok.com/?q=` | automatique | 2 (mesurés 3) | accès sans compte à confirmer | Réel (1 essai) |
| Z.ai | `chat.z.ai/?q=` | par le parent | 3 | service chinois, très long | Réel (retour de Yannick) |
| Qwen | `chat.qwen.ai/?text=` | par le parent | 4 | service chinois, très lent, [année de naissance demandée](https://toolfolio.com/articles/is-qwen-chat-free-daily-limits-guest-access-new-paid-plans-and-best-free-alternatives) | Réel (retour de Yannick) |
| Mode IA de Google | `google.com/search?udm=50&q=` | après un avertissement | 5 | bloc à copier | Réel (échec du lien) |
| Euria | [sans compte](https://news.infomaniak.com/en/euria-sovereign-ai-assistant/), demande à coller | par le parent | 5 | aucun lien prérempli | Tiers |
| Brave Leo | navigateur Brave seulement, demande à coller | par le parent | 6 | page interne qu'un site ne peut pas ouvrir | Code |
| Gemini | [sans compte](https://nottrackai.com/learn/which-ai-chats-work-without-an-account), demande à coller | par le parent | 6 | deux copier-coller | Tiers |

### Chaîne de secours
Demande de Yannick : beaucoup de solutions, pour passer les quotas et les pannes. Si une IA est indisponible, SoccaQuiz garde la leçon et propose la suivante ; le parent clique lui-même, rien n'est renvoyé en silence.
Ordre fixé par Yannick le 1er janvier 2027 (`ordre` dans `registre.json`) :
1. Grok, 2. Duck.ai (envoi direct, puis avec validation), 3. ChatGPT, 4. Lumo, 5. Perplexity en réponse à copier (reculée après deux échecs du lien, à essayer), 6. Z.ai, 7. Qwen, puis copier-coller vers l'IA de son choix.

Lumo et Duck.ai sont validés par au moins 5 essais ; les autres ont réussi une seule fois. Z.ai et Qwen sont très lents. Choisir une autre IA ne vaut que pour un quiz : le suivant repart de Grok. Les IA jamais réussies restent visibles sur le site de test seulement.

« Duck.ai » et « Duck.ai, envoi direct » partagent le même quota : si Duck.ai est indisponible, les deux sont sautées. Les services chinois sont nommés comme tels et classés après les autres à égalité.

Avantage propre à Lumo : la leçon est placée après `#`. Le navigateur ne l'envoie donc pas au serveur avec l'adresse. Avec `?q=`, elle peut figurer dans les journaux du service et dans l'historique du navigateur.

## 2. Applications avec compte
| IA | Solution | Android | iPhone / iPad | Ordinateur |
|---|---|---|---|---|
| ChatGPT | lien | ouvre l'appli, demande préremplie (Tiers) | pareil (Tiers) | site (Tiers) |
| Claude | lien `claude.ai/new?q=` | préremplie ; perdue si non connecté (Tiers) | préremplie (Tiers) | préremplie (Tiers) |
| Le Chat | lien | envoi automatique (Tiers) | demande non affichée si non connecté (Tiers) | envoi automatique (Tiers) |
| HuggingChat | lien `?q=` | compte obligatoire (Code) | non testé | non testé |
| Gemini | pas de lien ; demande à coller ou partage des photos | non testé avec nos consignes | non testé | copier-coller |

**Photos directement dans l'appli (stratégie B).** Elle évite l'OCR, mais coûte plus de gestes : feuille de partage, choix de l'appli, envoi, retour. Essai réel de Yannick (28 nov. 2026, Android) : ChatGPT garde photos et texte ; Claude, Grok et Le Chat ne gardent que les photos, donc il faut coller les consignes. **À réserver aux leçons que l'OCR lit mal.**

**Texte vers l'appli installée** (demande de Yannick : que cela marche avec l'appli ou le compte du parent). Le bouton « Envoyer à mon appli IA » ouvre le menu Partager du téléphone avec la demande complète ; le parent choisit son appli. C'est la voie prévue pour Copilot et Gemini, qui ignorent les liens préremplis. La demande est aussi copiée, au cas où l'appli ne la reprend pas. Essai réel de Yannick : la demande arrive dans Copilot, sans lien de retour. Essais de ChatGPT le 2 janvier 2027 sur Copilot Web (compte professionnel, leçons fictives) : si le lien est décrit en mots au lieu d'être montré en exemple, Copilot rend un vrai lien cliquable, et 5 puis 20 questions reviennent en un clic, sans copier-coller. Sur l'Android de Yannick, le même jour (rapporté par ChatGPT) : la demande arrive dans l'appli, le parent l'envoie, puis un clic crée le quiz. Nombre de questions et qualité non relevés. La même formulation est étendue à « Envoyer à mon appli IA » et à Perplexity sans appli, à essayer. Secours : bloc à copier avec lien court. Les autres applis restent à essayer.

**Site web plutôt que l'appli.** Case « Ouvrir le site web de l'IA, pas son appli » : SoccaQuiz passe par une page relais, car Android n'ouvre en principe une appli que juste après un clic. À vérifier sur un vrai téléphone. Solution sûre : désactiver l'ouverture des liens dans les réglages Android de l'appli.

**Retour sans collage.** Quand l'IA ne donne pas de lien, le parent touche « Copier » dans l'IA puis revient : SoccaQuiz lit la réponse copiée et crée le quiz. Chrome demande l'autorisation une fois, au premier « Coller la réponse ». Lecture sur l'appareil, pendant une attente seulement, et tout texte sans le bon code est ignoré. Simulé ; Safari exige un geste à chaque fois. Un site ne peut ni choisir l'appli à la place du parent dans le menu Partager, ni lire la réponse à l'intérieur d'une autre appli.

**Retour vers SoccaQuiz.**
- Lien de retour : toutes plateformes, à condition que la demande soit partie du même navigateur.
- Partager la réponse vers SoccaQuiz installé : Android seulement, [pas sur iPhone](https://caniuse.com/mdn-manifests_webapp_share_target). Simulé avec succès.
- iPhone, icône d'écran d'accueil : elle a sa propre mémoire. Le lien s'ouvre ailleurs, sans la demande. Le site propose alors « Copier le quiz », à coller dans l'icône. **Sur iPhone, le parcours sans copier-coller suppose donc de rester dans Safari.** À confirmer sur un vrai appareil.

**Envoi sans validation** (souhait de Yannick). Observé avec Lumo, Ask Brave, Perplexity et Duck.ai. Annoncé par des tiers pour Le Chat. Pour Duck.ai, le paramètre `prompt=1` existe dans le [code de son application](https://github.com/duckduckgo/Android/blob/develop/duckchat/duckchat-impl/src/main/java/com/duckduckgo/duckchat/impl/RealDuckChat.kt), mais il n'est pas documenté pour les autres sites : méthode séparée « Duck.ai, envoi direct », réussie au premier essai de Yannick. ChatGPT avec compte et Claude gardent la validation du parent. Le clic dans SoccaQuiz, qui nomme le destinataire, reste toujours obligatoire.

## 3. Écartées
- **Copilot par lien** : écarté après essai réel de Yannick (1er janvier 2027, Android). Compte et appli exigés, et la demande préremplie ne lui est pas transmise. Remplacé par l'envoi depuis le menu Partager, à essayer.
- **Gemini par lien** : [aucun paramètre](https://wpformation.com/boutons-ia-wordpress/) ; proposé avec une demande à coller.
- **DeepSeek, Meta AI** : [compte obligatoire](https://nottrackai.com/learn/which-ai-chats-work-without-an-account).
- **Kimi** : écarté par Yannick le 1er janvier 2027.
- **ChatPDF** : fichier à déposer à la main.

## 4. Essais faits
| Essai | Résultat |
|---|---|
| Duck.ai, réel, Android et Chrome, 6 leçons (Yannick, 1er janv.) | 6 quiz reçus sur 6 : 3 créés seuls (Sciences, Français, Anglais), 3 après confirmation |
| Ask Brave, réel, Android, 1 essai | demande envoyée sans validation, quiz dans un bloc à copier, lien de retour non cliquable : copier-coller nécessaire |
| ChatGPT, réel, Android, 2 essais | appli ouverte sur le compte de Yannick, demande préremplie ; lien de retour cliquable depuis que sa forme a été simplifiée |
| Duck.ai, envoi direct, réel, Android, 1 essai | demande partie sans validation, réussi |
| Perplexity, réel, Android, 1 essai | demande partie sans validation, réussi sans compte ; ensuite, sans l'appli installée, lien de retour non fonctionnel deux fois, même simplifié |
| Grok, réel, Android, 1 essai | demande partie sans validation, 20 questions sur 20, aucune jugée fausse |
| Mode IA de Google, réel, Android, 1 essai | avertissement à valider, lien de retour non cliquable, quiz invisible ; depuis, la demande réclame un bloc à copier (non essayé) |
| Lumo, réel, mêmes conditions, 7 essais sur 6 leçons | 7 quiz sur 7 créés seuls, 20 questions sur 20, aucune jugée fausse, environ 1 minute, 4 clics |
| Règles du routeur et du lien | 27 tests sur 27 |
| Parcours dans Chrome, fausses IA (téléphone, ordinateur, panne, réponse coupée, mauvaise fenêtre, partage Android, photo) | 20 tests sur 20, simulés |
| Import par le vrai code de SoccaQuiz | vrai retour de Duck.ai (votre essai V44) : 20 questions sur 20 jouables |
| Site publié : photo fabriquée lue sur l'appareil, rien d'envoyé | réussi |
| Deux petits modèles ouverts sur ordinateur, 11 réponses, ancien format abandonné | 8 importables, 4 avec un lien cliquable, 2 avec le bon code |

**Ce que montrent ces 11 réponses** (gpt-oss-20b et Ministral 3 8B, compressés ; fichiers dans `evaluation/sq1-abandonne/`) :
- Ces modèles ne sont pas ceux de Duck.ai ou de Lumo. Le résultat ne prédit donc pas leur réussite.
- Ils recopient mal le code de contrôle. SoccaQuiz demande alors au parent de confirmer, sans rien créer tout seul.
- Les 3 réponses illisibles sont refusées. Les 8 autres donnent au moins 5 questions que le moteur sait jouer.
- « Jouable » ne veut pas dire « juste » : j'y ai vu de mauvaises réponses marquées bonnes et des questions qui donnent la réponse. La relecture et les contrôles SQGE / SQKE restent nécessaires.
- La lecture du lien a été assouplie après ces essais (titre, code ou compte oubliés). Les 8 réponses importables sont donc comptées avec des règles ajustées sur elles. Il n'y a pas eu plusieurs essais par leçon et par demande.

### Les 3 confirmations de Duck.ai
- **Maths** : 19 questions correctes, 2 écartées.
- **Histoire** : 20 questions, mais le code de contrôle ne correspondait pas. 1 question jugée fausse.
- **Manuscrit abîmé** : 9 questions sur 20, pour une leçon courte et mal lue.

Corrigé ensuite : 2 questions de réserve demandées, et une petite faute dans le code est acceptée (même nombre, au moins 3 mots sur 4). La cause exacte n'était pas enregistrée ; elle l'est maintenant dans les résultats copiés. Six des sept essais Lumo ont utilisé les 2 questions de réserve : toutes sont arrivées. Duck.ai n'a pas encore été réessayé avec ces corrections. La comparaison des deux IA n'est donc pas faite à conditions égales.

### Reprise de la V59
La demande et le lien de retour provisoires sont remplacés par ceux de la V59, pour toutes les IA. Un seul essai avec gpt-oss-20b (Sciences, 10 questions demandées) : lien cliquable, code exact, structure correcte, mais 8 questions et au moins 2 mauvaises réponses. Le parent doit donc confirmer puis relire.

Deux défauts de la V59 corrigés ici, à reporter dans le prototype ChatGPT :
- **Additions** : l'espace s'écrit `+`, donc « 3 + 4 » revient sous la forme « 3 4 ». La demande impose maintenant « 3 plus 4 ».
- **Téléphones masqués** : une suite « 0 1 2 3 4 5 6 7 8 9 » dans une leçon était prise pour un numéro et effacée.

**Non testé :** iPhone, iPad et ordinateurs réels, Euria, Gemini, Le Chat, Claude et HuggingChat, les quotas épuisés, la qualité des illustrations (absentes de ce prototype).

## 5. Coût de Cloud Vision
[1 000 pages gratuites par mois, puis 1,50 $ les 1 000](https://cloud.google.com/vision/pricing). Hypothèse : 4 quiz par mois et par utilisateur actif, 1,5 page par quiz.

| Inscrits | Actifs | Pages par mois | Coût mensuel |
|---|---|---|---|
| 10 000 | 10 % | 6 000 | 7,50 $ |
| 10 000 | 30 % | 18 000 | 25,50 $ |
| 10 000 | 100 % | 60 000 | 88,50 $ |
| 50 000 | 10 % | 30 000 | 43,50 $ |
| 50 000 | 30 % | 90 000 | 133,50 $ |
| 50 000 | 100 % | 300 000 | 448,50 $ |

Avec 20 $, on lit environ 14 300 pages par mois. **Cloud Vision ne peut donc pas être la voie principale pour 50 000 inscrits.**

**Plafond réel.** Les [plafonds de dépense de Google](https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps) ne couvrent pas Cloud Vision, et ses [quotas](https://docs.cloud.google.com/vision/quotas) se règlent par minute, pas par mois. Il faut :
1. garder la clé sur un serveur de SoccaQuiz, jamais dans la page ;
2. compter les pages avant chaque appel et refuser au-delà de 450 par jour et 13 000 par mois ;
3. abaisser le quota par minute, et prévoir la [coupure automatique de la facturation](https://docs.cloud.google.com/billing/docs/how-to/disable-billing-with-notifications) comme second filet.

Les restrictions de la clé actuelle et les coûts facturés n'ont pas pu être vérifiés : ils sont visibles seulement dans le compte Google soccaquiz.

**Alternative à 0 € :** la lecture locale SQOCR (PR #220), utilisée par le site de test. Imprimé net : 1,1 % de caractères faux. Manuscrit : environ 6 %, mais 27 % des mots touchés. Elle prend 16 à 20 s par page sur l'Android de Yannick. Comparaison avec Cloud Vision sur les mêmes pages : non faite.

## 6. Classement provisoire
| Appareil | 1 | 2 | 3 |
|---|---|---|---|
| Android | Grok (1 essai) | Duck.ai (validé) | ChatGPT, puis Lumo (validé) |
| iPhone, iPad dans Safari | Grok (à valider) | Duck.ai (à valider) | Lumo (à valider) |
| iPhone, icône d'écran d'accueil | Grok avec un copier-coller | – | – |
| Ordinateur | Grok (à valider) | Duck.ai (à valider) | ChatGPT (à valider) |

## 7. Parcours recommandé
1. Photo, lecture sur l'appareil, relecture rapide par le parent.
2. Un seul bouton : « Créer le quiz avec Grok », avec le nom du destinataire.
3. En cas d'échec, la leçon reste là et SoccaQuiz propose l'IA suivante. Le parent clique lui-même.
4. Retour par le lien, création automatique seulement si tout est vérifié.

## 8. Intégration progressive
1. **Maintenant :** essais de Yannick ([RECETTE-YAN.md](RECETTE-YAN.md)), protocole de la V59 déjà repris.
2. **Recette SoccaQuiz :** illustrations et SQGE déjà présents dans SoccaQuiz, matière choisie par le parent, bouton Duck.ai dans « Ajouter un quiz » derrière un réglage de test, import par `apiAjouterQuiz` sans le modifier.
3. **Deuxième IA :** activée quand elle atteint 5 essais, 80 % de réussite et 90 % de questions justes.
4. **Familles :** après accord de Yannick, avec l'aide et la politique de confidentialité mises à jour.
