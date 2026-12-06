# SQLQ-008 v1.0 — Réponses écrites S/N
Licence CC BY-NC 4.0, attribution SoccaQuiz (leian). Observation uniquement. Aucune modification du quiz, aucun réseau, aucun appel IA. Lot candidat, pas intégré.

## Sources et interface
Lecture de main : echanges/README.md, connaissances/sqlq/CONTRAT-SQLQ-v1.md, DEMANDE-SQLQ-008.md (également fichier fourni par Yan), RETOUR-CLAUDE-SQLQ-007.md, src/sqlq.js et Code.gs, tests-structures-007.json, corpus-007.json. Claude rapporte 116 règles, 115/115 tests lot 007, 120 cas, 19,4 ms/100 questions. Les champs proposés `variants` et `tolerance` ne sont pas encore présents dans l'adaptateur lu. Les ajouter à l'intégration : toutes les variantes réellement acceptées après normalisation, première égale à answer ; si liste tronquée à 20, s'abstenir sur la totalité (ne pas transmettre de liste partielle comme complète). Pour N, transmettre la tolérance effective (q.tol), chaîne exacte ou paire BigInt [numérateur,dénominateur positif], sans sérialiser BigInt dans la sortie. Si valeur non représentable, champ absent. Les comparaisons exactes utilisent les fonctions existantes, aucun eval.

## Intégration
10 nouveaux ids, plus exp-010 version 2 : remplacer l'entrée v1 dans le chargement des règles, ne pas ajouter un doublon. Total attendu 126 règles. Conserver exp-001 et exp-008 v1 pour leurs cas Q et N historiques ; exp-011 et exp-012 ajoutent les contrôles S/N nouveaux, sans changer les résultats des anciennes recettes lorsqu'il manque les nouveaux champs. Pour exp-010, garder la branche maths inchangée, y compris les exclusions 007 ; extension sciences/physique-chimie et matière déclarée seulement si reconnue et normalisée en autre. Éviter de recalculer la branche sciences : résultat lu une fois par prédicat. Dans les matières scientifiques, les questions complexes, les chiffres explicites dans la consigne (prudence), les indices de conversion, les unités composées, la masse molaire, la pesanteur, les liquides et la coexistence de masse et volume entraînent une abstention. Choix inconnus ou compatibles : abstention. Une conversion masse/volume n'est jamais validée automatiquement. Les dimensions réutilisent SQLQ_U6_, casse conservée.

## Points de vigilance et recouvrements
- La demande cite Paris;Lyon comme catégories différentes : les deux sont des villes. Ne pas juger la vérité factuelle ; aucune alerte sur ce seul motif. Paris;France est un mélange de catégories, sur une capitale explicitement demandée. Le moteur s'abstient sur les termes inconnus et synonymes. Une question à plusieurs réponses valides ne doit pas être jugée sur la seule différence numérique ; les patrons exacts sont fermés, sans généralisation à toutes les questions « combien ».
- `normaliserQuestion_` retire les variantes vides et applique Math.abs(nt.v) à la tolérance N. Les trois positifs num-001 et le cas de variante vide sont donc structurés seulement. Ne pas modifier le parseur ni conserver un historique brut pour les rendre visibles. num-001 à marquer deja normaliserQuestion_ ; num-002 deja suspects (tolérance >= valeur ; valeur absolue, tolérance nulle exclue), vérifier le seuil exact du contrôle existant. var-004 peut chevaucher rep-003 si la première variante est la sentinelle ; dédupliquer au cas par cas, sans masquer les autres variantes. var-003 vérifier suspects() et ne dédupliquer que le même constat. nat/coh/sem jugent la première réponse, var-002 juge le mélange, dédupliquer si la même anomalie est déjà relevée. Les exp-011/012 traitent les valeurs nouvelles S/N, exp-008 N historique ne teste que la dimension ; ne pas compter deux fois une anomalie identique. Pour exp-010 v2 sciences, si une autre règle exp est émise sur le même défaut, dédupliquer seulement la même anomalie. dis-018 concerne des équivalences : défaut distinct.
- exp-011 et exp-012 ne comparent que des conclusions explicites et fermées. Tous les termes doivent être classables, toutes les variantes sont comparées, le seuil est inclusif. Pour N avec unité, convertir exactement la valeur ET la tolérance dans la même unité de base. Si les dimensions ne correspondent pas à la grandeur demandée, ne pas inférer une contradiction de valeur. Les autres unités, nombres groupés et composés restent hors périmètre. Vérifier la marge flottante effectivement utilisée dans la correction du site ; si elle accepte davantage que la tolérance exacte, ne jamais signaler une valeur acceptée (adapter le garde et ajouter tests). L'ancien exp-008 N interdimensionnel reste inchangé. Une future extension S interdimensionnelle nécessiterait de trancher les conversions dépendant du contexte.
- Les variantes S sont normalisées par le site (articles retirés, limites de longueur, déduplication) : les corpus doivent vérifier la question effectivement conservée. Le corpus contient un N avec unité dans la valeur (ex. `4 L`), accepté selon nombreStrict_ ; confirmer le format effectif au vrai parseur. Les explications pq des mauvais choix sont hors p.explanation. Ne rien modifier dans l'application côté ChatGPT.
- Rejouer les 12 cas exp-010 du lot 007 à l'identique, dont le support, ainsi que l'ensemble des anciennes recettes. Les ids historiques de ces cas sont repris à l'identique dans le lot 008 : ne pas les cumuler deux fois dans les métriques. Les 12+ sondes sciences incluent 6 positifs et les pièges des conversions, unités, négations, grandeurs composées, inconnu, mélange compatible. Les anciens corpus sont évalués par lot ; une nouvelle alerte justifiée (par exemple N 8, tolérance 0, explication 8,01 du lot 007) n'est pas une régression du lot 007 mais doit être documentée séparément.

## Recette locale
113/113 tests structurés exécutés sous Node.js avec le code de référence 007 et des fixtures locales reproduisant les interfaces du moteur actuel, pas le moteur complet ni le vrai parseur. 108 lignes annotées ; 105 cas non générés à rejouer dans le vrai parseur (3 D/R hors simulation). Une simulation locale des lignes a réussi 105/105 avant le dernier renforcement conservateur des gardes (aucun cas structuré modifié par ce renforcement). Claude doit mesurer la recette officielle, les faux positifs, les omissions et la durée <50 ms/100 questions, tester les objets D/R réellement produits, bibliothèque et SQKE. Aucune publication, aucune validation utilisateur présumée.

## Implémentation de référence statique à placer après SQLQ-007
Le code utilise les fonctions existantes du moteur, pas de dépendance. Pour S/N, conserver le périmètre des anciens prédicats et ne pas changer les formats historiques. Enregistrer SQLQ_DEJA_ pour num-001 et num-002 suivant la vérification ci-dessus. Ne pas exécuter de code depuis les JSON.

```javascript
/* SQLQ-008, CC BY-NC 4.0, SoccaQuiz (leian). Observation uniquement. */
var SQLQ_IDS8_ = ['var-001','var-002','var-003','var-004','num-001','num-002','num-003','num-004','exp-011','exp-012'];
function sqlqHors008_(p) { return sqlqHors007_(p) || ['S','N'].indexOf(p.type)<0; }
function sqlqTol8_(p) { if(p.tolerance == null) return null; var t=p.tolerance; if(Array.isArray(t)) return t.length===2 && typeof t[0]==='bigint' && typeof t[1]==='bigint' && t[1]>BigInt(0)?t:null; return sqlqRationnel_(t); }
function sqlqDiff8_(a,b) { return [a[0]*b[1]-b[0]*a[1],a[1]*b[1]]; }
function sqlqAbs8_(a){return [a[0]<BigInt(0)?-a[0]:a[0],a[1]];}
function sqlqLe8_(a,b){return a[0]*b[1]<=b[0]*a[1];}
var SQLQ_COMPOSE8_=/\b(?:volumique|surfacique|densite|concentration|debit|vitesse|composee?|derivee?|par unite|par litre|par metre|par seconde|par heure|par kilogramme|molaire|puissance|energie|poids|pesanteur|quantite de matiere)\b/;
var SQLQ_CONVERT8_=/\b(?:convert\w*|conversion|equival\w*|liquide|eau|huile|temperature|environ|masse molaire)\b/;
var SQLQ_DIM8_=/^(?:quelle (?:est la |est l')?(longueur|masse|duree|contenance|aire|distance|surface|hauteur)|quel (?:est le )?volume)\b/;
function sqlqDimQuestion8_(q){var d=q.match(SQLQ_DIM8_);return d?sqlqDim6_(['distance','hauteur'].indexOf(d[1])>=0?'longueur':d[1]==='surface'?'aire':d[1]||'volume'):null;}
function sqlqScience8_(p){return ['sciences','physique-chimie','physique chimie'].indexOf(sqlqN5_(p.matiere))>=0 || (p.matiere==='autre' && ['physique-chimie','physique chimie'].indexOf(sqlqN5_(p.declaree))>=0);}
function sqlqNeg8_(q){return /\b(?:ne|pas|ni|non|sauf|excepte|contraire)\b|\bn'/.test(q);}
function sqlqDimSafe8_(q){return !sqlqNeg8_(q)&&!SQLQ_COMPOSE8_.test(q)&&!SQLQ_CONVERT8_.test(q)&&!/[\/]/.test(q)&&! /\b(?:puis|ensuite|justifie|explique)\b/.test(q);}
function sqlqExp010v2_(p){
 if(sqlqHors007_(p)||p.type!=='Q') return false;
 if(p.matiere==='maths') return !!sqlqExp_(p)['exp-010'];
 if(!sqlqScience8_(p))return false;
 var q=sqlqN5_(p.question), dim=sqlqDimQuestion8_(q), c=p.choices;
 if(!dim||!sqlqDimSafe8_(q)|| /\b(?:masse.*volume|volume.*masse|masse.*contenance|contenance.*masse)\b/.test(q)|| /\d/.test(q)||!Array.isArray(c)||c.length<2||c.length>20||c.indexOf(p.answer)<0)return false;
 return c.every(function(x){var v=sqlqMesure6_(x);return v&&v.dim!==dim;});
}
function sqlqEcrit8_(p){
 if(p._ecrit8)return p._ecrit8;
 var o=p._ecrit8=Object.create(null);if(sqlqHors008_(p))return o;
 var q=sqlqN5_(p.question), m=p.matiere, e=sqlqFin7_(p.explanation), lab=e.match(SQLQ_LABEL7_), target=lab?lab[1].trim():null;
 var exact=/^(?:calcule|combien (?:vaut|font|fait|de (?:cotes|sommets|aretes|pattes|roues|angles))|que vaut|quel nombre vaut|quelle valeur vaut)\b/.test(q), form=p.form==='imposee'||SQLQ_FORME6_.test(q), approx=/\b(?:environ|approximati\w*|approchee?|arrondi|estime|estimation|precision|tolerance)\b/.test(q);
 var safe=!sqlqNeg8_(q)&&!form&&!approx&&!/\b(?:puis|ensuite|justifie|explique)\b/.test(q)&&(q.match(/\?/g)||[]).length<=1;
 var dim=sqlqDimQuestion8_(q), re=target?sqlqRationnel_(target):null, me=target?sqlqMesure6_(target):null;
 if(p.type==='S'){
  var v=p.variants;if(!Array.isArray(v)||v.length<1||v.length>20||v[0]!==p.answer||v.some(function(x){return typeof x!=='string'||x.length>200;}))return o;
  var r=v.map(sqlqRationnel_), c=v.map(sqlqClasse5_), mes=v.map(sqlqMesure6_);
  if(m==='maths'&&safe&&exact&&v.length>1&&r.every(Boolean)&&r.some(function(x){return !sqlqEgal6_(r[0],x);}))o['var-001']=true;
  // même catégorie (Paris/Lyon) n'est PAS une contradiction déduite du lexique.
  var spec=SQLQ_LEXASS7_.filter(function(t){return m===t[0]&&t[1].test(q);});
  if(m==='geographie'&&/^quelle est la capitale\b/.test(q))spec=[['geographie',null,null,'ville']];
  if(safe&&v.length>1&&spec.length===1&&c.every(Boolean)&&c.indexOf(spec[0][3])>=0&&c.some(function(x){return x!==spec[0][3]&&['ville','pays','animal','vegetal','organe','organite'].indexOf(x)>=0;}))o['var-002']=true;
  var qq=sqlqN5_(sqlqFin7_(p.question));
  if(qq.length>=20&&!/\b(?:recopie|repete|reproduis|transcris)\b/.test(q)&&v.some(function(x){return sqlqN5_(x).indexOf(qq)>=0;}))o['var-003']=true;
  if(v.some(function(x){return !x.trim()||/^(?:a completer|reponse a inventer|je ne sais pas)$/.test(sqlqN5_(sqlqFin7_(x)));}))o['var-004']=true;
  if(m==='maths'&&safe&&exact&&re&&r.every(Boolean)&&!r.some(function(x){return sqlqEgal6_(x,re);}))o['exp-011']=true;
  if(m==='maths'&&safe&&dim&&sqlqDimSafe8_(q)&&me&&mes.every(Boolean)&&mes.every(function(x){return x.dim===me.dim&&x.dim===dim;})&&!mes.some(function(x){return sqlqEgal6_(x.r,me.r);}))o['exp-012']=true;
 }else{
  var a=sqlqRationnel_(p.answer), t=sqlqTol8_(p), zero=BigInt(0);if(!a)return o;
  if(t&&t[0]<zero)o['num-001']=true;
  if(t&&t[0]>zero&&sqlqLe8_(sqlqAbs8_(a),t))o['num-002']=true;
  if(t&&t[0]>zero&&safe&&a[0]%a[1]===zero&&a[0]>=zero&&/^combien de (?:cotes|sommets|aretes|pattes|roues|angles)\b/.test(q))o['num-003']=true;
  var unit=p.unit&&Object.prototype.hasOwnProperty.call(SQLQ_U6_,p.unit)?SQLQ_U6_[p.unit]:null;
  if((m==='maths'||sqlqScience8_(p))&&dim&&unit&&sqlqDimSafe8_(q)&&unit[0]!==dim)o['num-004']=true;
  if(m==='maths'&&safe&&t&&t[0]>=zero){
   if(exact&&!p.unit&&re&&!sqlqLe8_(sqlqAbs8_(sqlqDiff8_(a,re)),t))o['exp-011']=true;
   if(dim&&sqlqDimSafe8_(q)&&unit&&me&&unit[0]===me.dim&&unit[0]===dim){var f=BigInt(unit[1]), ar=[a[0]*f,a[1]], tr=[t[0]*f,t[1]];if(!sqlqLe8_(sqlqAbs8_(sqlqDiff8_(ar,me.r)),tr))o['exp-012']=true;}
  }
 }
 return o;
}
SQLQ_IDS8_.forEach(function(id){SQLQ_STRUCT_[id]=function(p){return !!sqlqEcrit8_(p)[id];};SQLQ_EXCEPTIONS_[id]=sqlqHors008_;});
SQLQ_STRUCT_['exp-010']=sqlqExp010v2_;
// Préserver exp-001/008 Q. Pour N/S, le lot 008 traite les variantes et la tolérance ;
// l'ancien exp-008 N interdimensionnel reste inchangé pour la non-régression 007.

```
