# SQLQ-011 v1.0 — approfondissement Z/E/P

CC BY-NC 4.0 — attribution SoccaQuiz (leian). Candidat pour Claude ; observation uniquement, local, déterministe, aucune modification ou correction automatique, aucune dépendance réseau, aucun appel IA. Un terme inconnu ne déclenche pas de jugement de vérité.

## Base et périmètre

Référence consultée : `main`, `src/sqlq.js`, `connaissances/sqlq/regles-010.json`, `tests-structures-010.json`, `corpus-010.json`, `A-REPRENDRE-010.md`. Le retour 010 consulté au tour précédent confirme 151 règles et l'adaptateur Z/E/P validé. Aucun changement de format d'adaptateur proposé. Deux nouvelles règles (zon-003 et leg-005) et une nouvelle version d'ora-001 ; total attendu 153 règles actives après dédoublonnage par version, sous réserve d'une base inchangée.

- ora-001 v2 conserve le comportement de la v1 via sqlqInter10_ et ajoute 34 signatures de phrases entières en FR/EN/DE/ES/IT. Les ajouts ne s'appliquent qu'à une consigne fermée de répétition ; la langue explicite prime. Une langue inconnue, une phrase mixte ou inconnue, une citation ou une consigne non reconnue entraîne l'abstention pour l'extension. Les signes espagnols initiaux et la ponctuation finale sont normalisés. Aucun classificateur probabiliste.
- zon-003 : sciences uniquement, consigne impérative fermée désignant une seule zone, identifiants normalisés distincts, cible nommée présente dans les zones, différente de la cible enregistrée. Il s'agit d'une incohérence potentielle avec les identifiants, pas d'une preuve anatomique. Ne pas généraliser aux alias ou aux identifiants arbitraires. Vérifier particulièrement les SVG personnalisés : si leurs identifiants ne sont pas sémantiques, restreindre le contrôle au catalogue via un contexte fiable, ou laisser la règle inactive.
- leg-005 : sciences uniquement, patron explicite Place « X » sur le Y, étiquette X unique, Y correspond exactement à l'identifiant d'une paire, destination enregistrée différente. Abstention si ambiguïté, destination inconnue, ou X=Y (risque de recouvrement avec leg-003). Même précaution sur les identifiants de SVG personnalisés. Ne déduit aucune vérité de l'image.
- Les conversions, fractions et contradictions factuelles générales sont reportées pour éviter le recouvrement avec les lots précédents et SQKE.

## Intégration proposée

1. Vérifier que la base n'a pas changé, comparer les 151 règles, notamment les recouvrements avec suspects().
2. Insérer le bloc de référence après le lot 010 dans src/sqlq.js, avant l'inspecteur. Ajouter les trois métadonnées au catalogue de règles selon la procédure existante ; garder ora-001 v1 dans l'historique mais sélectionner v2 avec sqlqDernieres_. Ne pas remplacer sqlqInter10_ : la v2 le réutilise.
3. Dans sqlqObserver_, élargir explicitement la sélection R10 aux IDs du lot 011, en conservant la sélection de formats Z/E/P et le compteur partielles. Ne pas exécuter les règles générales sur ces formats. Aucun nouveau champ d'adaptateur nécessaire pour le candidat ; si la restriction au catalogue impose un champ supplémentaire, obtenir l'accord de Yan avant activation.
4. Rejouer les tests des lots 001–010 et le lot 011 avec sqlqRegles_, sqlqInspecter_, le vrai parseur et le vrai adaptateur. Pour bibli: utiliser les SVG réels du dépôt selon la procédure 010 ; tester aussi la résolution de bout en bout sur la page Ajouter. Le corpus contient des lignes candidates non rejouées sur le parseur réel, notamment les langues DE/ES/IT ; vérifier la conservation du champ langue et ne pas modifier silencieusement les attendus.
5. Mesurer les faux positifs sur la bibliothèque, les cas adversariaux (identifiants arbitraires, consignes bilingues, citations, négations, zones proches), les anciens corpus et la durée sur 100 questions. Ne fusionner qu'après validation de Yan.

## Recette réalisée par ChatGPT

36/36 tests unitaires isolés du bloc de référence réussis sous Node 22, avec reproduction des helpers et de la branche ora-001 v1 consultés dans main ; 14 positifs et 22 abstentions pour les identifiants de ce lot. Ce n'est pas une recette du vrai build ni du vrai adaptateur. Le corpus de 36 lignes est généré à partir des cas structurés ; les attendus sont limités aux trois identifiants du lot, les autres constats éventuels doivent être analysés. tests-011.json vide, comme au lot 010. Aucune modification du dépôt.

## Bloc de référence

```js
/* SQLQ-011 — CC BY-NC 4.0, SoccaQuiz (leian). Observation uniquement. */
var SQLQ_IDS11_=['ora-001','zon-003','leg-005'];
var SQLQ_PHRASES11_={
 fr:['je ne comprends pas','je suis fatigue','il fait beau aujourd’hui','je voudrais acheter un billet','je vais a l’ecole','quel age as-tu','comment t’appelles-tu','j’ai besoin d’aide'],
 en:['what is your name','how old are you','i do not understand','i need some help','i would like to buy a ticket','it is sunny today','i am going to school','where do you live'],
 de:['wie heißt du','ich verstehe das nicht','ich brauche hilfe','ich gehe zur schule','wo wohnst du','wie alt bist du'],
 es:['como te llamas','no entiendo la pregunta','necesito ayuda','voy a la escuela','donde vives','cuantos anos tienes'],
 it:['come ti chiami','non capisco la domanda','ho bisogno di aiuto','vado a scuola','dove abiti','quanti anni hai']
};
function sqlqInter11_(p){
 var o=Object.create(null);if(!sqlqPret10_(p))return o;
 var q=String(p.question||''),n=sqlqN5_(q),cite=/[«»“”"`]/;
 if(p.type==='P'){
  if(sqlqInter10_(p)['ora-001'])o['ora-001']=true;
  if(cite.test(q)||cite.test(p.phrase)||!/^(?:repete|redis) la phrase(?: a voix haute)?[.!?]?$/.test(n))return o;
  var langs={francais:'fr',anglais:'en',allemand:'de',espagnol:'es',italien:'it'},target=langs[p.matiere]||'';
  if(p.langue){if(!/^(?:fr|en|de|es|it)(?:-[a-z]{2})?$/i.test(p.langue))return o;target=p.langue.slice(0,2).toLowerCase();}
  if(!target)return o;
  var x=sqlqN5_(p.phrase).replace(/^[¿¡]/,'').replace(/[.!?]+$/,'');
  var found=Object.keys(SQLQ_PHRASES11_).filter(function(k){return SQLQ_PHRASES11_[k].some(function(s){return sqlqN5_(s)===x;});});
  if(found.length===1&&found[0]!==target)o['ora-001']=true;
  return o;
 }
 if(sqlqLangue_(p)||p.matiere!=='sciences')return o;
 // Identifiants explicites uniquement ; aucune inférence à partir du dessin.
 var norm=function(s){return sqlqN5_(s).replace(/-/g,' ');};
 if(p.type==='Z'&&!cite.test(q)){
  var m=n.match(/^(?:touche|clique sur|montre|selectionne|designe) (?:le |la |les |l')([a-z]+(?: [a-z]+){0,3})[.!?]?$/);
  if(!m)return o;
  var ids=p.zonesSchema.map(norm), target=norm(p.zone);
  if(new Set(ids).size===ids.length&&ids.indexOf(m[1])>=0&&m[1]!==target)o['zon-003']=true;
 }
 if(p.type==='E'){
  var e=n.match(/^place (?:«\s*([^»]+?)\s*»|"([^"]+)") sur (?:le |la |les |l')([a-z]+(?: [a-z]+){0,3})[.!?]?$/);
  if(!e)return o;
  var label=sqlqN5_(e[1]||e[2]), dest=e[3];
  var keys=p.legendes.map(function(a){return norm(a[0]);});
  var matches=p.legendes.filter(function(a){return sqlqN5_(a[1])===label;});
  if(new Set(keys).size===keys.length&&keys.indexOf(dest)>=0&&matches.length===1&&norm(matches[0][0])!==dest&&label!==dest)o['leg-005']=true;
 }
 return o;
}
SQLQ_IDS11_.forEach(function(id){SQLQ_STRUCT_[id]=function(p){return !!sqlqInter11_(p)[id];};SQLQ_EXCEPTIONS_[id]=function(p){return !sqlqPret10_(p);};});

```
