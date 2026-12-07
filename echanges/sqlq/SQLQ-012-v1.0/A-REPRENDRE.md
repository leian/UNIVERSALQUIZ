# SQLQ-012 v1.0 — rapprochement SQLQ ↔ SQKE, étude et candidat

**Licence : CC BY-NC 4.0 — attribution SoccaQuiz (leian).** Dépôt d'échange uniquement. Observation seule, sans IA, réseau, stockage, correction ni modification automatique ; aucun terme inconnu n'est déclaré faux.

Base vérifiée : `main` au commit `4f05cb10aab1ba6fcad65e03cbb99b09e79e6878`. SQLQ 153 règles (001–011). Référentiel SQKE : `docs/connaissances/referentiel.json`, schéma v1, 363 faits de maths, blob Git `a1c24bcb7e652c9dcaf76c7f05f16bb9f84a909f`. Sources lues : contrat SQLQ v1, demande 012, retour 011, echanges/README.md, SQLQ-FONCTIONS-COMMUNES.md, src/sqlq.js, src/page-ajouter.html, src/Code.gs, construire.mjs, tests/test-sqlq.mjs et src/consignes.txt. Ne pas modifier le moteur en service avant accord de Yan.

## 1. Inventaire des recouvrements (code réel)

| Contrôle existant | Fonction réelle | Rapport avec SQKE / proposition |
|---|---|---|
| ecartsReferentiel (page Ajouter) | Q/S/N : réponse choisie ou première réponse S égale à une confusion connue, sauf bonne variante, unité/convention pertinente ; V : polarité oui/non ou affirmation/négation d'une valeur connue ; rapprochement lexical avec meilleur(s) candidat(s). | sqk-003 est un sous-ensemble S/N : **deja=ecartsReferentiel**. Ne pas déduire qu'un avertissement navigateur a réellement été affiché (appel, version ou texte brut différents). Ne pas répliquer le contrôle Q/V au lot 012. |
| dis-001 à 005, 009 à 010, 021 à 022 ; sem-001 à 012 | Catégories ou dimensions explicitement incompatibles ; lexiques fermés. | Complémentaire : sqk-001 apprécie l'usage des confusions précises d'un fait, pas la nature grammaticale ou dimensionnelle. |
| coh-002 ; dis-006, 018, 020 | Équivalences rationnelles / mesures parmi les choix ; choix identiques ou synonymes. | Pas un doublon de SQKE ; sqk-001 s'abstient si des choix numériques sont équivalents, pour ne pas ajouter un conseil à un problème plus fondamental. |
| dis-007, 008, 011 à 017, 019 | Indices éditoriaux, choix provisoires, longueur, indices linguistiques, synonymes connus ; certains deja=suspects. | Aucun doublon avec une confusion documentaire. |
| exp-001, 003, 008 | Contradiction interne entre réponse Q et résultat explicite / autre choix / mesure. | sqk-002 ajoute la preuve d'une confusion documentée et des patrons « On obtient X », « Résultat : X ». Quand une ancienne règle a effectivement signalé le même résultat, marquer **doublon** vers celle-ci (interne SQLQ), sans compter deux alertes. |
| exp-011, 012 | S : contradiction avec toutes les variantes ; N : hors tolérance avec marge du site ; unité et dimension. | Recouvrement conditionnel avec sqk-002 ; même marquage doublon, réutilisation de la marge N. |
| exp-002, 004 à 007, 009, 010 | Lexique de catégorie, polarité V, répétition, explication creuse, hors-sujet, dimensions de mesures. | Complémentaires ; pas de nouvelle règle V, pas de test sémantique ouvert. |
| var-001 à 004 ; num-001 à 004 | Variantes incompatibles, sentinelles, tolérance négative/excessive/dénombrement, unité incohérente. | Complémentaires. sqk-003 s'abstient si la bonne valeur reste acceptée par la tolérance N ou une variante S ; pas d'alerte sur une valeur inconnue. |
| suspects / normaliserQuestion_ / contradictions_ | Contrôles de structure et cohérence interne du quiz. | Garder les marqueurs deja existants ; ne jamais changer les décisions du parseur. |

Le navigateur lit les lignes brutes, filtre certaines métadonnées et travaille sur la première variante S ; il ne tient pas compte de la tolérance N dans ecartsReferentiel. Le serveur lit l'objet normalisé après retrait des doublons et contradictions ; variants et tolerance sont disponibles. Le navigateur peut examiner plusieurs candidats ex aequo ; SQLQ-012 exige une clé unique, y compris si deux fiches donnent la même réponse. Le navigateur filtre par matière déclarée si disponible ; SQLQ-012 exige maths normalisée et aucune matière de langue déclarée.

Le champ contractuel deja désigne un contrôle externe, non un doublon entre deux règles SQLQ. Pour les recouvrements internes utiliser doublon comme dans agr-008/009 et dis-016/coh-007. Si une ancienne règle n'est pas émise, sqk-002 reste autonome. Aucun changement de restitution : rien de nouveau n'est montré aux familles.

## 2. Normalisation : état et divergences

| Sujet | SQLQ (src/sqlq.js) | SQKE (src/page-ajouter.html), parseur (src/Code.gs) | Proposition de noyau commun (à étudier, non codé ici) |
|---|---|---|---|
| Casse, accents, espaces | sqlqN5_ : minuscules, NFD sans diacritiques, œ→oe, apostrophes ’/‘/ʼ→', trim, espaces fusionnés | sans() : minuscules, NFD sans diacritiques, œ→oe, traitements spécialisés avant/après ; net() supprime aussi des signes/espaces | Une normalisation Unicode NFC en base ; vue française de recherche séparée (accents tolérés), jamais pour les symboles d'unité ni les langues qui exigent les accents. |
| Élisions / articles | sqlqN5_ conserve l', d', n' ; sqlqAlias6_ enlève certains articles initiaux pour des lexiques fermés | sans() enlève s'/t'/m'/j'/c' devant une lettre ; toks() découpe l'/d' via STOP ; net() retire article initial | Tokenisation des élisions par langue, préserver n'/ne/pas et les signes ; pas de suppression universelle d'articles. |
| Pluriels / mots vides | Pas de lemmatisation générale dans sqlqN5_, lexiques explicites | toks() retire s/x terminal pour mot alphabétique de plus de 3 lettres ; STOP étendu ; ex. cosinus→cosinu, sinus→sinu ; prix→pri | Lexiques versionnés par matière/langue, pluriels explicitement sûrs, mots vides séparés des contrastes/hypothèses. Ne jamais effacer les mots porteurs de sens. |
| Nombres exacts | sqlqRationnel_ : BigInt, décimal virgule/point, fraction a/b, %, signe ±, bornes 18 chiffres/12 décimales, longueur 40, dénominateur non nul. Refuse 1 000 et .5. | sans() normalise milliers, signes, virgule et encode fractions ; net() passe par Number et arrondit à 9 décimales ; % traité selon contexte ; poly() utilise flottants. nombreStrict_ accepte .5, espaces de milliers et certains tirets, mais pas de fraction pour N. | Analyseur rationnel exact borné, politiques explicites selon format (N réel du jeu, Q valeurs, S variantes), aucun arrondi implicite. Ne pas assimiler 1/3 et 0,333333333. |
| Milliers | Normalisation des blancs mais pas de suppression dans sqlqRationnel_ | sans() et nombreStrict_ ôtent certains espaces devant 3 chiffres (dont U+00A0/U+202F) | Valider le groupement entier complet avant de retirer les séparateurs ; refuser 12 34, 1 23 456, mélange incohérent ; préserver la virgule décimale. |
| Unités et casse | SQLQ_U6_ : dimensions et facteurs entiers, symboles sensibles à la casse ; m, cm, mm, L/l, mL/ml, cm²/cm³, ha, durée ; pas °, €, %, km/h, m/s ; sqlqMesure6_ traite des décimaux avec symboles fermés. | sans() lexicalise les unités et lie nombre+unité ; UNITE et ru/nus/ub filtrent le rapprochement ; net() peut réduire « 10 cm » à 10. **UNITE_CANON_ se trouve dans src/Code.gs, pas dans ecartsReferentiel** : jour→j, heure→h, an/année→ans, etc. nombreStrict_ normalise notamment exposants et casse, accepte €, %, °, km/h, m/s. | Registre unique versionné : symbole original, alias autorisés, dimension, facteur rationnel, politique de casse, unité demandée vs unité de réponse. Comparer dimension ET valeur, jamais supprimer l'unité avant de l'avoir vérifiée. Aucune conversion implicite pour le lot 012. |
| Opérateurs / fractions / expressions | sqlqRationnel_ lit les valeurs, pas les calculs ; SQLQ_FORME_ protège la forme imposée | sans() encode opérations, puissances, fractions, coordonnées, polynômes ; net() / poly() traite des équivalences ; ordre préservé selon opérateur | Grammaire d'expression distincte, pas de normalisation textuelle qui change l'ordre, les signes ou la structure. Fraction en tant qu'opérande ≠ deux nombres isolés. |
| Négation / contrastes / hypothèses | Gardes dédiées dans plusieurs lots, pas de matcher de fait | CONTRASTES (aire/volume, sinus/cosinus, image/antécédent…), HYPOTHESES (équilibré, parallèle, hasard), NEG ; sans() réécrit parfois trop largement, ex. « non nul »→« strictement positif ». | Conserver les contraintes comme données versionnées ; ne pas assimiler non nul à positif en général. Négation et formes à exception doivent entraîner l'abstention en cas de doute. |

Plan conseillé : isoler le matcher navigateur dans moteur/commun/referentiel.js avec ses tests SQKE existants ; définir une petite couche commune pure (normalisation Unicode, tokenisation avec marqueurs, rationnels, unités) ; ports serveur et navigateur depuis une seule source par le build, conserver la correction actuelle inchangée ; comparer sorties sur les anciens corpus et sondes avant activation. Puis étendre par domaines. **Le présent lot ne code pas ce noyau**, n'introduit pas de lemmatisation ni de recherche floue, et ne modifie pas sans()/net()/toks()/UNITE_CANON_.

## 3. Règles candidates et périmètre volontairement fermé

| Règle | Formats | Gravité | Déclenchement |
|---|---|---|---|
| sqk-001 | Q | info | Bonne réponse connue et au moins 2 distracteurs numériques distincts, tous comparables ; aucune confusion documentée reprise. C'est uniquement une suggestion de conception, pas une obligation ni une appréciation de la vérité des distracteurs. |
| sqk-002 | Q/S/N | review | Bonne valeur du fait, explication entière « On obtient… », « Résultat : … », « Le résultat est… », « La (bonne) réponse est… » ou « La réponse correcte est… », égale à une confusion connue, non acceptée par le jeu. |
| sqk-003 | S/N | review | Valeur enregistrée égale à une confusion connue, distincte des bonnes valeurs. S : variantes complètes toutes égales à cette valeur. N : bonne valeur hors tolérance et marge du jeu. deja=ecartsReferentiel. |

Le matcher de référence constitue un **sous-ensemble strict**, non un port approximatif de ecartsReferentiel : il construit des clés à partir des formulations fermées des faits du référentiel. Un seul opérateur binaire ×, ÷, +, −, double/moitié d'un nombre explicite, angle plein/demi-tour en degrés. Nombres décimaux exacts et groupements de milliers valides. On permute + et × seulement quand les deux opérandes sont positifs ou nuls ; sinon l'ordre écrit est imposé. Les mots propres au fait et toutes les valeurs utiles sont imposés par la grammaire entière ; aucune place pour une négation, une autre hypothèse, un autre contraste, une question à deux cibles, une autre unité, une forme imposée ou un support. Les faits avec exceptions sont écartés (même documentaires), les confusions équivalentes aux bonnes valeurs neutralisées, les clés multiples bloquées. Matière maths obligatoire ; langue, support, D/R, contexte inconnu et format différent : abstention.

Pour la première version : pas de fractions ni de pourcentages dans les réponses candidates, pas de calcul multi-opérateurs, pas de polynôme, pas de conversions d'unités, pas de vrai/faux, pas de matching de prose ouverte. L'unité ° est la seule unité de résultat autorisée, uniquement si la consigne entière la demande ; un symbole présent dans la réponse doit être cohérent. On ne juge jamais une unité inconnue ni une valeur inconnue. Le code se limite à lire le référentiel et les objets de l'adaptateur, sans écrire dessus. Il réutilise sqlqRationnel_, sqlqEgal6_, sqlqTol8_, sqlqDiff8_, sqlqAbs8_, sqlqLe8_, sqlqMarge8_, sqlqN5_ et sqlqLangue_.

Résultat de l'index sur le snapshot : **62 clés exploitables sur 363 faits**, 0 clés bloquées par contrôle/collision. Audit réalisé sur 258 formulations canoniques (y compris les opérandes commutatifs non négatifs inversés) avec le vrai matcher navigateur instrumenté uniquement pour la recette : même fait unique retenu pour chacune. Pour tout ajout SQKE, répéter cet audit sur les clés candidates ; si un nouveau fait ou un nouveau contraste crée une ambiguïté, désactiver la clé plutôt que choisir arbitrairement un fait. Condition de build proposée : ne pas injecter de snapshot dont cet audit n'est pas validé ; sans référence auditée le marqueur reste null.

**Divergence révélée par la première recette** : le navigateur retrouve `−4 + 6` mais pas `6 + −4`. La première série (261 sondes) présentait trois divergences (trois consignes inversées). La version livrée s'abstient sur ces trois formes. Trois contrôles positifs sur l'ordre d'origine et trois contre-exemples sur l'ordre inversé ont été ajoutés aux corpus. Ce choix n'invalide pas la commutativité mathématique, il évite une discordance de reconnaissance. Les formulations arbitraires hors grammaire restent non vérifiées.

Point de vigilance indépendant du lot : la fiche maths-c3-009-arrondi-1250-millier indique 1000, sans convention explicite dans ses exceptions, alors que d'autres fiches d'arrondi imposent le multiple supérieur à mi-distance. À relire dans SQKE, **aucune correction proposée ni réalisée dans ce lot**. Tous les arrondis sont hors périmètre 012.

## 4. Préalable d'architecture — accord de Yan requis

Actuellement le navigateur charge le référentiel, et le serveur ne le possède pas. Proposition minimale : dans construire.mjs, lire en local docs/connaissances/referentiel.json, valider son schéma v1, licence et attribution, minifier par JSON.stringify, puis remplacer le marqueur `/*__SQLQ_REF12__*/null` par ce JSON lors de la construction de Code.gs, comme `/*__SQLQ_REGLES__*/[]`. Ne pas appeler UrlFetchApp, fetch, Drive ou un service tiers. Le marqueur est null par défaut : abstention intégrale tant qu'il n'a pas été renseigné et validé par Yan.

- Taille du JSON compact mesurée : **63138 octets UTF-8** (≈ 61.7 Kio) pour 363 faits ; surcoût hors code d'index. Le fichier source lu fait 63139 octets. Pas de base64 nécessaire.
- v=1 désigne le schéma, pas la révision des faits. Conserver v, licence, attribution, nombre de faits, SHA-256 du JSON canonique au build (ou identifiant de blob Git en provenance), et journaliser uniquement dans les tests/build, jamais de données de quiz. Le blob audité est indiqué en tête. Exiger une empreinte identique navigateur/serveur dans la recette de publication ; si versions divergentes ne pas supposer que deja implique affichage.
- Chaque lot SQKE validé qui modifie le référentiel déclenche une reconstruction locale, validation et tests SQLQ-012 (dont ambiguïtés et régressions) avant la publication du relais/serveur. Pas de mise à jour autonome à l'exécution ; la mise à jour suit le mécanisme de version du site. La v1 est inchangée.
- Index construit une fois par instance, uniquement à partir de la référence figée, jamais de cache de données utilisateur ; coût O(F) à froid, recherche directe O(1) en moyenne pour une clé, au plus 20 choix/variantes. Mesurer à froid et à chaud avec le véritable build, seuil SQLQ total < 50 ms pour 100 questions. Ne pas annoncer ce seuil réussi avant la recette Claude.
- Si l'embarquement complet est trop coûteux, envisager une projection compilée des seuls faits admissibles, avec empreinte du référentiel complet et des contrôles de collision. Ne pas maintenir deux listes de faits manuellement.

Intégration après accord : enregistrer les 3 règles dans le dossier connaissances/sqlq ; insérer le bloc ci-dessous dans src/sqlq.js, et appeler `sqkDoublons12_(out);` dans sqlqInspecter_, juste avant son return out (après les doublons existants). Aucune extension d'adaptateur requise : Q/S/N sont déjà examinés dans contexte connu ; ne pas ajouter sqk-* aux groupes partiels des lots 009–011. Les règles restent inertes sans référence ; pas de modification de src/page-ajouter.html, du parseur, des corrections ni des données existantes par ce lot candidat. Déduplication interne seulement lorsqu'une ancienne règle a réellement émis le même constat. Garder deja=ecartsReferentiel comme indication de recouvrement fonctionnel, non comme preuve qu'une session navigateur a affiché le message.

## 5. Recette du candidat

- Validation stricte avec les fonctions actuelles sqlqRegles_ et sqlqDernieres_ : **156 règles**, aucune refusée (153 + 3).
- **66/66 tests structurés**, 22 positifs et 44 abstentions. Répartition : sqk-001 21, sqk-002 21, sqk-003 24. Attendus limités aux règles 012, y compris info.
- **60/60 cas de corpus** rejoués dans le vrai lireFormatLignes_, normaliserQuestion_, sqlqAdapter_ et sqlqInspecter_ du commit indiqué, avec le bloc candidat et le snapshot injectés uniquement en mémoire. 22 constats attendus, 0 faux positif, 0 oubli, 0 ligne refusée. Les 6 cas structurés seuls testent des états non représentables ou modifiés par le parseur (support, génération, langue déclarée contradictoire, tolérance absente/négative).
- **13/13 contrôles d'intégration isolés** : référence absente, version inconnue, attribution invalide, collision de faits (y compris exception), exception documentaire, variantes incohérentes, confusion égale à bonne valeur, absence de mutation de l'adaptateur par les seules nouvelles règles, marqueur deja et doublons internes Q/N, abstention sur les trois formes avec opérandes négatifs inversés.
- **258/258 sondes d'identification** sur le matcher navigateur réel : clé SQLQ et fait SQKE unique concordants.
- **8/8** constats sqk-003 du corpus également repérés par ecartsReferentiel dans la même recette sur lignes brutes ; recouvrement documenté, pas une garantie pour d'autres versions/sessions.
- Recouvrements dynamiques observés : sqk-002-012-023: sqk-002 → exp-001 ; sqk-002-012-027: sqk-002 → exp-011.
- Les sources brutes et les fonctions de production ont été exécutées dans un environnement JS isolé, sans réseau pendant les tests. Le fichier build/Code.gs n'est pas suivi dans main (404), donc **le build réel, les anciens corpus complets, la bibliothèque, le test global et la performance complète restent à faire par Claude**. Ne pas présenter ces tests comme une recette de publication.

Rejouer les tests structurés avec le référentiel injecté, les cas négatifs avec snapshot absent et snapshot à deux faits de même clé ; pour chaque version SQKE contrôler l'unicité sur les patrons canoniques. Pour reproduire les sondes d'identification, instrumenter seulement une copie de ecartsReferentiel : juste avant `cand.filter(c => c.manque === mini && c.lus === maxi).forEach(({ x }) => {`, collecter les ids des mêmes meilleurs candidats. Pour chaque fait indexé, générer ses consignes autorisées d'après sqkFactCle12_ / sqkQuestionCle12_ ; interroger le matcher avec une ligne S et la première confusion, et exiger exactement un id, celui du fait attendu. Générer aussi les permutations de +/× non négatifs, puis les contre-exemples. Ne rien modifier dans la version navigateur en service.
Rejouer le corpus avec le vrai construireQuiz_ et les lignes de bourrage historiques ; comparer uniquement les ids sqk-* et relever les autres constats. Vérifier `tests/test.mjs`, `tests/test-sqlq.mjs`, les corpus 001–011, la bibliothèque, les sondes SQKE, la durée. Vérifier que les observations n'altèrent ni quiz ni correction. Ne pas activer sans Yan.

## 6. Bloc de référence

```js
/* SQLQ-012 — SoccaQuiz (leian), CC BY-NC 4.0. Candidat, observation seule.
   Le marqueur reste null tant que Yan n'a pas validé la copie locale du référentiel au build. */
var SQLQ_REF12_ = /*__SQLQ_REF12__*/null;
var SQLQ_REF_SOURCE12_ = null, SQLQ_REF_INDEX12_ = null;
var SQLQ_IDS12_ = ['sqk-001','sqk-002','sqk-003'];
var SQLQ_DEC12_ = '[+-]?(?:\\d{1,18}|\\d{1,3}(?: \\d{3}){1,5})(?:[.,]\\d{1,12})?';
var SQLQ_DEC_RE12_ = new RegExp('^'+SQLQ_DEC12_+'$');
var SQLQ_OP_RE12_ = new RegExp('^('+SQLQ_DEC12_+')\\s*([×÷+\\-])\\s*('+SQLQ_DEC12_+')$');
var SQLQ_DB_RE12_ = new RegExp('^(le double|la moitie) de ('+SQLQ_DEC12_+') est (.+)\\.$');
var SQLQ_DBQ_RE12_ = new RegExp('^(quel est le double|quelle est la moitie) de ('+SQLQ_DEC12_+')$');
function sqkTexte12_(s){return sqlqN5_(s).replace(/−/g,'-');}
function sqkVal12_(s,u){
  if(typeof s!=='string'||s.length>80)return null;
  s=s.trim().replace(/−/g,'-').replace(/[\u00a0\u202f]/g,' ');
  if(u==='°')s=s.replace(/\s*°$/,'').trim();
  if(!SQLQ_DEC_RE12_.test(s))return null;
  return sqlqRationnel_(s.replace(/ /g,''));
}
function sqkRKey12_(r){
  if(!r)return null;
  var a=r[0]<BigInt(0)?-r[0]:r[0], b=r[1],t;
  while(b){t=a%b;a=b;b=t;}
  return String(r[0]/a)+'/'+String(r[1]/a);
}
function sqkExpr12_(s){
  var m=s.match(SQLQ_OP_RE12_);
  if(!m)return null;
  var a=sqkVal12_(m[1],''),b=sqkVal12_(m[3],'');
  if(!a||!b||(m[2]==='÷'&&b[0]===BigInt(0)))return null;
  var k=[sqkRKey12_(a),sqkRKey12_(b)];
  /* Ne pas permuter les opérandes négatifs : le matcher SQKE actuel ne les reconnaît pas
     systématiquement sous la forme inversée, malgré la commutativité mathématique. */
  if((m[2]==='+'||m[2]==='×')&&a[0]>=BigInt(0)&&b[0]>=BigInt(0))k.sort();
  return 'op:'+m[2]+':'+k.join(':');
}
function sqkFactCle12_(f){
  if(!f||f.matiere!=='maths'||typeof f.fait!=='string'||f.fait.length>200)return null;
  var s=sqkTexte12_(f.fait), m=s.match(/^(.+?)\s*=\s*(.+)\.$/), k;
  if(m&&(k=sqkExpr12_(m[1].trim())))return {k:k,u:'',r:m[2]};
  m=s.match(SQLQ_DB_RE12_);
  if(m){k=sqkRKey12_(sqkVal12_(m[2],''));if(k)return {k:(m[1]==='le double'?'double:':'moitie:')+k,u:'',r:m[3]};}
  m=s.match(/^un (angle plein|demi-tour) mesure (\d+)°\.$/);
  if(m)return {k:'angle:'+m[1],u:'°',r:m[2]};
  return null;
}
function sqkQuestionCle12_(q){
  if(typeof q!=='string'||q.length>200)return null;
  var s=sqkTexte12_(q).replace(/[.!?]$/,'').trim(),m,k;
  m=s.match(/^(?:combien font|que vaut|calcule) (.+)$/);
  if(m&&(k=sqkExpr12_(m[1])))return k;
  m=s.match(SQLQ_DBQ_RE12_);
  if(m){k=sqkRKey12_(sqkVal12_(m[2],''));if(k)return (m[1]==='quel est le double'?'double:':'moitie:')+k;}
  m=s.match(/^combien de degres mesure un (angle plein|demi-tour)$/);
  return m?'angle:'+m[1]:null;
}
function sqkIndex12_(ref){
  var idx=Object.create(null);
  if(!ref||ref.v!==1||ref.licence!=='CC-BY-NC-4.0'||ref.attribution!=='SoccaQuiz (leian)'||
      !Array.isArray(ref.faits)||ref.faits.length>5000)return idx;
  ref.faits.forEach(function(f){
    var c=sqkFactCle12_(f);if(!c)return;
    /* Deux faits, même clé : bloquer, même si l'un est incomplet ou assorti d'exceptions. */
    if(Object.prototype.hasOwnProperty.call(idx,c.k)){idx[c.k]=null;return;}
    idx[c.k]=null;
    if(typeof f.id!=='string'||!f.id||((f.unite||'')!==c.u)||
       (f.exceptions!=null&&(!Array.isArray(f.exceptions)||f.exceptions.length))||
       !Array.isArray(f.variantes)||f.variantes.length>20||
       !Array.isArray(f.confusions)||!f.confusions.length||f.confusions.length>20)return;
    var a=sqkVal12_(f.reponse,c.u),r=sqkVal12_(c.r,c.u);
    if(!a||!r||!sqlqEgal6_(a,r))return;
    var bons=[a].concat(f.variantes.map(function(v){return sqkVal12_(v,c.u);}));
    var faux=f.confusions.map(function(v){return sqkVal12_(v,c.u);});
    if(!bons.every(function(v){return v&&sqlqEgal6_(a,v);})||!faux.every(Boolean))return;
    faux=faux.filter(function(v){return !bons.some(function(b){return sqlqEgal6_(b,v);});});
    if(!faux.length)return;
    idx[c.k]={id:f.id,u:c.u,bons:bons,faux:faux};
  });
  return idx;
}
function sqkRef12_(){
  if(SQLQ_REF_INDEX12_===null||SQLQ_REF_SOURCE12_!==SQLQ_REF12_){
    SQLQ_REF_SOURCE12_=SQLQ_REF12_;SQLQ_REF_INDEX12_=sqkIndex12_(SQLQ_REF12_);
  }
  return SQLQ_REF_INDEX12_;
}
function sqkPret12_(p){
  return !!(p&&['Q','S','N'].indexOf(p.type)>=0&&p.matiere==='maths'&&!sqlqLangue_(p)&&
    p.contexte==='connu'&&p.support===false&&p.genere===false&&p.form!=='imposee'&&
    typeof p.question==='string'&&p.question.length<=200);
}
function sqkDans12_(a,l){return !!(a&&l.some(function(b){return sqlqEgal6_(a,b);}));}
function sqkInter12_(p){
  var o=Object.create(null);if(!sqkPret12_(p))return o;
  var k=sqkQuestionCle12_(p.question),f=k&&sqkRef12_()[k];
  if(!f||(p.unit!=null&&p.unit!==''&&(p.type!=='N'||p.unit!==f.u)))return o;
  var a=sqkVal12_(p.answer,f.u);if(!a)return o;
  var good=sqkDans12_(a,f.bons),bad=sqkDans12_(a,f.faux),vals,t=null;
  if(p.type==='S'){
    if(!Array.isArray(p.variants)||!p.variants.length||p.variants.length>20||p.variants[0]!==p.answer)return o;
    vals=p.variants.map(function(x){return sqkVal12_(x,f.u);});
    if(!vals.every(function(v){return v&&sqlqEgal6_(a,v);}))return o;
  }else if(p.type==='N'){
    t=sqlqTol8_(p);if(!t||t[0]<BigInt(0))return o;
    if(bad&&f.bons.some(function(v){return sqlqLe8_(sqlqAbs8_(sqlqDiff8_(v,a)),sqlqMarge8_(t));}))bad=false;
  }else{
    if(!Array.isArray(p.choices)||p.choices.length<2||p.choices.length>20||p.choices.indexOf(p.answer)<0)return o;
    vals=p.choices.map(function(x){return sqkVal12_(x,f.u);});
    if(good&&p.choices.length>=3&&vals.every(Boolean)&&new Set(vals.map(sqkRKey12_)).size===vals.length&&
       !vals.some(function(v){return sqkDans12_(v,f.faux);}))o['sqk-001']=true;
  }
  if(good&&typeof p.explanation==='string'&&p.explanation.length<=200){
    /* Affirmation finale entière, aucune extraction dans un calcul, exemple, citation ou phrase négative. */
    var e=sqkTexte12_(p.explanation).replace(/[.!?]$/,'').trim();
    var m=e.match(/^(?:on obtient |resultat\s*:\s*|le resultat est |la reponse est |la bonne reponse est |la reponse correcte est )(.+)$/);
    var v=m&&sqkVal12_(m[1],f.u);
    if(sqkDans12_(v,f.faux)&&(!t||!sqlqLe8_(sqlqAbs8_(sqlqDiff8_(v,a)),sqlqMarge8_(t))))o['sqk-002']=true;
  }
  if((p.type==='S'||p.type==='N')&&bad&&!good)o['sqk-003']=true;
  return o;
}
SQLQ_IDS12_.forEach(function(id){
  SQLQ_STRUCT_[id]=function(p){return !!sqkInter12_(p)[id];};
  SQLQ_EXCEPTIONS_[id]=function(p){return !sqkPret12_(p);};
});
/* Recouvrement fonctionnel avec le contrôle navigateur, pas une preuve d'affichage dans une session donnée. */
SQLQ_DEJA_['sqk-003']='ecartsReferentiel';
function sqkDoublons12_(constats){
  var c=constats.find(function(x){return x.id==='sqk-002';});
  if(!c)return;
  var ids=['exp-003','exp-001','exp-008','exp-011','exp-012'];
  var d=ids.find(function(id){return constats.some(function(x){return x.id===id;});});
  if(d)c.doublon=d;
}
```

Fin du lot SQLQ-012. Toute extension hors des patrons de faits actuels devra être justifiée par des positifs et des pièges indépendants.
