# SQLQ-002 — réserves et passation

Contrat SQLQ v1 fourni par Yannick, observation seulement. Licence des règles, exemples et corpus originaux : CC BY-NC 4.0, attribution SoccaQuiz (leian). Aucun appel IA, réseau, stockage, blocage ou modification d'exercice dans le moteur proposé. Aucun changement de SQKE.

## Livrable et vérifications

16 règles nouvelles (nat-001 à nat-009, qst-001 à qst-007), exclusivement `review`, `action: none`. Toutes sont structurées : `tests-002.json` est donc volontairement un tableau vide, pas une recette manquante. Les 48 tests structurés comprennent un déclencheur et deux contre-exemples par règle ; attendus limités aux identifiants du lot 002. Ils ont passé une implémentation de référence locale Node.js (reproduite ci-dessous), pas le moteur intégré. Le corpus contient 65 cas en format lignes, dont 50 sans alerte 002 attendue. Ces cas sont des exemples synthétiques, non des quiz privés de familles. Le corpus n'a pas été rejoué par le vrai parseur ; ses attendus sont des annotations à vérifier, pas des résultats mesurés. Aucun changement GitHub.

Le format `cas`, `id`, `matiere`, `ligne`, `attendu` et les structures unitaires ont été vérifiés dans la branche `sqlq-p0` (corpus-claude-001.json, tests/test-sqlq.mjs). L'implémentation et l'enregistrement dans `SQLQ_STRUCT_` sont à réaliser par Claude, puis validation stricte au build. Mettre à jour le nombre de règles attendu (32 + 16 = 48 si le lot 001 est inchangé).

## Politique de haute précision

Le classifieur ne reconnaît que des indices explicites. Une classe inconnue ne déclenche jamais une incompatibilité à elle seule. Une réponse peut être une phrase valide sans marqueur de cause ou de manière : ne pas exiger « parce que » ou « en + participe ». Ne pas inférer un nom de personne à partir d'une majuscule, ni un lieu à partir de « à » seul. Un nombre peut être un nom de groupe, une adresse, un identifiant ou une année. Le lexique de lieux est fermé, volontairement minuscule ; il ne prétend pas couvrir la géographie. Ne pas supprimer les signes, accents ou unités dans les données originales. Les normalisations ci-dessous ne servent qu'à l'analyse. Écarter les réponses mixtes (date + lieu, phrase explicative) et les cas indécidables.

| Indice | Reconnaissance minimale | Limite |
|---|---|---|
| Temps | en + mois / année à quatre chiffres, le + jour + mois, à midi/minuit/heure, au + siècle romain | Une année nue est ambiguë ; date non validée calendriquement |
| Lieu | préposition + nom connu d'une courte liste ; quelques syntagmes spatiaux | Pas d'inférence sur les noms inconnus ; « à midi » est temporel |
| Personne | aucune reconnaissance positive automatique générale | Qui accepte aussi des groupes, des animaux, des identifiants ; nat-003 ne vise qu'une date explicite |
| Quantité | entier, décimal, fraction, unité simple, nombre en lettres limité | Les nombres composés, intervalles, durées mixtes et quantités lexicales inconnus ne sont pas déclarés faux |
| Cause | aucune reconnaissance positive imposée | Pourquoi accepte un groupe nominal ou une phrase sans « parce que » |
| Manière | uniquement consigne explicite « par quel procédé / par quelle méthode » | Comment s'appelle / se nomme / dit-on appelle un nom, pas un procédé |
| Nom | aucune reconnaissance positive générale | Un nom peut être numérique, étranger ou être « Oui » dans une citation |
| Polarité | oui, non, vrai, faux, si, éventuellement suivis d'explication | « si » n'est pas forcément affirmatif ; accepter par prudence ; alternatives et justifications exclues |

## Points d'intégration et exceptions

- Tous les contrôles ci-dessous ignorent les matières de langue, les citations, supports et objets générés D/R par prudence pour ce premier lot. Les tests D/R doivent être passés au vrai parseur avec contexte de génération valide, et vérifier tous les objets produits ; une absence de génération n'est pas un succès. Pour D, compléter si nécessaire par plusieurs faits distincts (exemples du dépôt : trouchia, pissaladière, pan bagnat, socca). Les formats hors périmètre restent comptés comme tels.
- Les règles structurées doivent recevoir l'objet normalisé et respecter la protection du texte ; ne pas relire les lignes dans SQLQ. Pour les détecteurs utilisant les chiffres, employer le champ original en lecture seule lorsque la nature de la réponse l'exige ; pour les citations, l'exclusion se fait avant masquage. Aucune proposition de remplacement. Ne pas réinterpréter un marqueur masqué comme du texte.
- Les variantes de matière (anglais, espagnol, allemand, italien, autres langues reconnues par l'application) doivent être alignées sur la cartographie réelle du site. Les tests ne couvrent que les intitulés connus. Les cas de métalangage et de titres (notamment « Oui » comme nom propre) sont volontairement exclus par citation ou consigne explicite. Compléter les exceptions effectives dans SQLQ_EXCEPTIONS_ après analyse du corpus réel.
- qst-003/004/005 : la première réponse acceptée n'indique PAS le nombre de variantes. Le constat dit seulement « vérifier la couverture des réponses possibles ». Ne jamais affirmer qu'une seule réponse est acceptée. Une liste fermée ou un support exclut le constat. Pour activer un contrôle plus précis, il faudrait exposer la liste réellement acceptée par le correcteur dans une évolution du contrat, à faire valider.
- qst-007 : cas structuré en amont uniquement si l'option globale a déjà été refusée par normaliserQuestion_. Le cas déclencheur n'est pas inclus dans le corpus en lignes, car le parseur peut retirer toute la question. Si aucune option de ce type ne survit, désactiver le constat en production et garder le test de défense. Ne pas afficher un doublon de contrôle (`deja`).
- Aucun contrôle général de négation avec plusieurs bonnes réponses n'est livré : une telle conclusion exige généralement la connaissance des faits. Ne pas le déduire d'un simple « ne… pas ». Les équivalences déjà contrôlées par coh-002 restent au lot 001 ; une forme imposée n'est pas une équivalence libre.
- Les attendus du corpus concernent **uniquement les nouveaux ids nat/qst**. Le banc existant compare actuellement toutes les alertes review/block : filtrer les nouveaux ids pour cette nouvelle recette, puis rejouer intégralement le corpus 001 inchangé, la bibliothèque et SQKE. Certaines alertes 001 (par exemple coh-006 pour un nombre en lettres, lang-003 pour un référent incertain) peuvent apparaître sur ces cas ; les analyser séparément, ne pas les masquer ni les considérer comme des résultats 002. Les explications génériques de quelques cas servent de remplissage syntaxique et ne constituent pas des explications pédagogiques validées. Les contre-exemples signifient « pas d'alerte 002 », pas « question parfaite ». Pour les questions refusées par le parseur, contrôler explicitement le refus attendu, jamais attribuer un succès à un objet absent.
- Rejouer le corpus avec plusieurs questions de remplissage distinctes pour le minimum de trois questions ; contrôler l'identité de la question après retrait de doublons et de contradictions. Ne pas se fier à i=0 si le parseur a écarté la ligne. Les tests structurés doivent être exécutés sur les règles 002 seules ; en complément, vérifier les régressions 001 avec toutes les règles.
- La convention de typ-006 (apostrophe droite) reste une décision propriétaire : recommandation de la laisser invisible dans l'interface et de ne pas réécrire en v1. Le contrat joint est déclaré validé en observation ; aucun arbitrage supplémentaire (affichage, blocage) n'est présumé.

## Recette d'intégration demandée à Claude

1. Enregistrer les 16 fonctions dans la source unique src/sqlq.js (aucun code chargé depuis les JSON), vérifier que le schéma accepte le lot et que les ids sont uniques.
2. Rejouer les 48 cas unitaires avec les fonctions intégrées et les 65 cas en lignes sur le vrai parseur ; noter alertes, faux positifs, oublis, exclusions et objets réellement générés. Les cas de formes imposées et de nombres en lettres doivent notamment être préservés.
3. Rejouer tests/test-sqlq.mjs, tests/test.mjs et la bibliothèque réelle. Exiger zéro nouveau faux positif et moins de 50 ms pour 100 questions. Les seuils de performance n'ont pas été mesurés ici.
4. Ne publier ni bloquer ni corriger automatiquement. Préparer RETOUR-CLAUDE-SQLQ-002.md et DEMANDE-SQLQ-003.md (accords ciblés ou extension du lexique selon les résultats). Donner le nombre réel de règles atteignables après le parseur.

## Implémentation de référence locale (illustration des prédicats, non intégrée)

Le code suivant documente exactement les conditions rejouées sous Node. Claude doit l'adapter à la source unique et aux exceptions réelles ; aucun `eval`, aucune dépendance. Les regex sont des constantes du moteur, pas des champs `pattern` du lot. La recette a chargé les fichiers JSON livrés et comparé les identifiants attendus.

```js
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’‘]/g,"'").trim().replace(/\s+/g,' ');
const month='janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre';
const time=new RegExp(`^(?:en (?:${month}|[12]\\d{3})|le \\d{1,2} (?:${month})(?: [12]\\d{3})?|a (?:midi|minuit|\\d{1,2} h(?: \\d{2})?)|au [ivxlcdm]+e? siecle)$`,'i');
const loc=/^(?:a (?:paris|lyon|nice|rome|madrid|berlin|londres|marseille)|en (?:france|italie|espagne|allemagne|europe)|au (?:japon|canada|bresil)|dans (?:un terrier|une grotte|une foret|la mer))$/;
const num=/^(?:[+−-]?\d+(?:[,.]\d+)?(?:\s*(?:\/\s*\d+|%|m|cm|km|kg|g|l|ml|s|min|h|€))?|zero|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|vingt|cent|mille)$/;
const quotes=/[«»“”"`]/;
const lang=/^(anglais|espagnol|allemand|italien|langues?|latin|grec)$/;
function inspect(o){const q=norm(o.question),a=norm(o.answer),C=(o.choices||[]).map(norm),wrong=C.filter(x=>x!==a),out=[];
 if(lang.test(norm(o.matiere))||quotes.test(o.question)||o.genere||o.support)return out;
 const isT=x=>time.test(x),isL=x=>loc.test(x),isN=x=>num.test(x),when=/^(quand\b|en quelle annee\b)/.test(q),where=/^(ou\b|dans quel lieu\b)/.test(q)&&!(/\b(?:frise|chronologie|texte|phrase|calcul|ligne|mot|expression|ordre)\b/.test(q)),who=/^(qui\b|quelle personne\b)/.test(q),howmany=/^combien\b/.test(q),why=/^pourquoi\b/.test(q),method=/^(par quel procede\b|par quelle methode\b)/.test(q),name=/^quel(?:le)? est le nom\b/.test(q),binary=/^(?:oui|non|vrai|faux|si)(?:[.!?,;:]|\s|$)/.test(a),closedSafe=!/\b(?:ou|justifie|explique|pourquoi|comment)\b/.test(q),meta=/\b(?:phrase|expression|formulation|interrogative|determinant|traduction|reformul|mot)\b/.test(q),openSafe=!/\b(?:liste|ci-dessous|ci-dessus|parmi|indique[se]?|propose[se]?)\b/.test(q);
 const checks={
 'nat-001':when&&isL(a),'nat-002':where&&isT(a),'nat-003':who&&isT(a),'nat-004':howmany&&isL(a),'nat-005':why&&isT(a),'nat-006':method&&isT(a),'nat-007':name&&!meta&&/^(oui|non)[.!]?$/.test(a),
 'qst-001':/^est-ce qu(?:e\b|')/.test(q)&&closedSafe&&!binary&&(isN(a)||isT(a)||isL(a)),
 'qst-002':! /^(qui|quand|ou|comment|combien|pourquoi|quel|quelle|quels|quelles)\b/.test(q)&&!/^est-ce qu/.test(q)&&/-t-(?:il|elle)\b/.test(q)&&closedSafe&&!binary&&isT(a),
 'qst-003':/^cite un(?:e)?\b.*\bde ton choix\b/.test(q)&&openSafe,
 'qst-004':/^donne un exemple de\b/.test(q)&&openSafe,
 'qst-005':/^nomme un des\b/.test(q)&&openSafe,
 'nat-008':when&&isT(a)&&wrong.some(isL),
 'nat-009':howmany&&o.form!=='imposee'&&isN(a)&&wrong.some(isL),
 'qst-006':!meta&&wrong.some(x=>x.replace(/[?!\.]+$/,'').trim()===q.replace(/[?!\.]+$/,'').trim()),
 'qst-007':!meta&&wrong.some(x=>/^toutes les reponses ci-dessus[.!]?$/.test(x))};
 for(const r of rules)if(r.formats.includes(o.type)&&checks[r.id])out.push(r.id);return out.sort();
}

```
