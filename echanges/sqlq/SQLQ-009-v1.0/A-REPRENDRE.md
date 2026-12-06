# SQLQ-009 v1.0 — formats interactifs G A C O X
Licence CC BY-NC 4.0, attribution SoccaQuiz (leian). Observation seulement.
Sources lues : echanges/README.md, CONTRAT-SQLQ-v1.md, DEMANDE-SQLQ-009.md, RETOUR-CLAUDE-SQLQ-008.md, src/sqlq.js, src/Code.gs (main). 126 règles contrôlées avant ce lot. 16 nouvelles, total cible 142.
## Interface proposée, soumise à Yan
Conserver contexte inconnu pour les anciennes règles. Pour les nouvelles seules, après normalisation et déduplication, exposer des champs facultatifs : G trous={texte:q.texte,reponses:captures des crochets dans l'ordre}, A paires=q.paires, C categories=q.groupes ({nom,items}), O ordre=q.items, X mots={texte:q.texte,cibles:captures des étoiles dans l'ordre}. Aucun champ partiel : 20 éléments maximum, 200 caractères chacun, texte G/X 600 caractères maximum (limite actuelle), C maximum 20 items au total. Le support doit représenter uniquement un support externe au contenu intrinsèque G/X (ne pas compter q.texte lui-même comme support pour ces deux formats). Ne pas modifier le champ support pour les autres formats. Garder les anciennes règles hors périmètre : dans sqlqObserver_, pour contexte inconnu, sélectionner exclusivement les règles SQLQ_IDS9_ adaptées au type, appeler inspecteur pour elles seulement si le champ dédié est complet ; sinon horsPerimetre. Ne pas changer contexte pour faire passer les anciennes règles. Comptabiliser séparément l'examen partiel si nécessaire, sans déclarer valide un format inconnu. Ne pas appeler les anciennes règles dans les tests des formats nouveaux. Aucun changement de quiz, ni persistance. Ne pas intégrer sans approbation de Yan pour l'adaptateur.
## Recette
98 tests structurés vérifiés avec le code exact du moteur main récupéré par connecteur et l'implémentation ci-dessous dans un moteur JavaScript V8 (pas Node ni le vrai parseur). Schéma strict validé. 85 lignes annotées à rejouer au vrai parseur avec bourrage distinct ; vérifier que la question cible survit et le type effectif. G|consigne|texte|x, A|consigne|gauche=droite|…, C|consigne|catégorie: a;b|…, O|consigne|élément|…, X|consigne|texte|x. Ne pas ajouter x à A/C/O (serait un item). D/R vérifier les objets réellement fabriqués ; exclusion genere. X entièrement étoilé devient O si 2 à 8 groupes ; X sans étoile est rejeté, un mot étoilé avec « complète » devient G ; les positifs clic-001/002/003 sont donc uniquement structurés. C vide est supprimé par le normaliseur (positifs tri-002 uniquement structurés). Les cibles X sont dérivées du texte, une cible absente est structurellement impossible dans le vrai adaptateur actuel. Ne pas modifier le normaliseur pour rendre ces tests positifs. Les doublons A/O peuvent être pédagogiquement voulus (ex. mots répétés en phrase) : marquer deja suspects, examiner la pertinence des alertes, ne jamais bloquer. Les règles trou-002/003, pair-004, tri-003, clic-002 sont info uniquement. Les infos ne sont pas des alertes. Pas de classification taxonomique inventée : truite/mammifère n'est pas couverte par lexique 005 ; catégories fermées, aucune affirmation factuelle. Le seul voisinage en/à n'est pas suffisant (en France, à midi, en hiver) : trou-004 exige en l'année + lieu connu. Ordre : exact rationnel, égalité autorisée, unités composées inconnues, pas d'évaluation. Les règles de doublons et de sélection sont signalements de structure, pas preuves d'erreur. Tester les langues déclarées, citations, supports, limites, ancien corpus et bibliothèque SQKE ; mesurer <50 ms/100 questions. Vérifier la syntaxe des lignes et l'absence de faux positifs avec le vrai moteur ; aucun test de production effectué ici. Les tests de corpus attendent les ids du lot 009 seulement.
## Code statique de référence
```javascript

var SQLQ_IDS9_=['trou-001','trou-002','trou-003','trou-004','pair-001','pair-002','pair-003','pair-004','tri-001','tri-002','tri-003','ord-001','ord-002','clic-001','clic-002','clic-003'];
function sqlqHors009_(p){return !p||!p.matiere||sqlqLangue_(p)||p.genere||p.support||/[«»“”"\x60]/.test(String(p.question||''))||/\b(?:citation|titre|traduction|traduis|recopie|orthographe)\b/.test(sqlqN5_(p.question));}
function sqlqN9_(x){return String(x).normalize('NFC').toLowerCase().trim().replace(/[’ʼ]/g,"'").replace(/\s+/g,' ');}
function sqlqList9_(a){return Array.isArray(a)&&a.length<=20&&a.every(function(x){return typeof x==='string'&&x.length<=200;});}
function sqlqTokens9_(s){return sqlqN9_(s).match(/[\p{L}\p{N}]+/gu)||[];}
function sqlqContains9_(s,t){var a=sqlqTokens9_(s),b=sqlqTokens9_(t);return b.length>0&&a.some(function(x,i){return b.every(function(y,j){return a[i+j]===y;});});}
function sqlqDup9_(a){var n=a.map(sqlqN9_);return new Set(n).size<n.length;}
var SQLQ_CAT9_={villes:'ville',capitales:'ville',pays:'pays',animaux:'animal',vegetaux:'vegetal',plantes:'vegetal',organes:'organe',organites:'organite',solides:'solide','figures planes':'figure'};
function sqlqInter9_(p){
 if(p._inter9)return p._inter9;var o=p._inter9=Object.create(null);if(sqlqHors009_(p))return o;
 var q=sqlqN5_(p.question),m=p.matiere,simple=!/\b(?:sauf|excepte|contraire|ne|pas|ni|puis|ensuite)\b|\bn'/.test(q);
 if(p.type==='G'){
  var g=p.trous;if(!g||typeof g.texte!=='string'||g.texte.length>600||!sqlqList9_(g.reponses)||!g.reponses.length||/[«»“”"\x60]/.test(g.texte))return o;
  var matches=Array.from(g.texte.matchAll(/\[([^\[\]]+)\]/g));if(matches.length!==g.reponses.length||matches.some(function(x,i){return x[1]!==g.reponses[i];}))return o;
  var visible=g.texte.replace(/\[[^\[\]]+\]/g,' '),r=g.reponses;
  if(m!=='francais'&&simple&&r.some(function(x){return sqlqTokens9_(x).join('').length>=5&&sqlqContains9_(visible,x);}))o['trou-001']=true;
  if(m!=='francais'&&simple&&g.texte.length<=150&&r.some(function(x,i){return sqlqTokens9_(x).join('').length>=5&&r.slice(0,i).some(function(y){return sqlqN9_(x)===sqlqN9_(y);});}))o['trou-002']=true;
  if(['maths','sciences','geographie','histoire'].indexOf(m)>=0&&simple&&/^complete\b/.test(q)&&!/\b(?:article|conjonction|preposition|liaison|mot outil|connecteur)\b/.test(q)&&r.some(function(x){return /^(?:le|la|les|de|du|des|et|ou|un|une)$/.test(sqlqN9_(x));}))o['trou-003']=true;
  if(m==='histoire'&&simple&&matches.some(function(x){var before=sqlqN5_(g.texte.slice(0,x.index));return /\ben (?:l'annee|annee)$/.test(before)&&['ville','pays'].indexOf(sqlqClasse5_(x[1]))>=0;}))o['trou-004']=true;
 }else if(p.type==='A'){
  var a=p.paires;if(!Array.isArray(a)||a.length<2||a.length>20||!a.every(function(x){return sqlqList9_(x)&&x.length===2&&x.every(function(y){return !!y.trim();});}))return o;
  var l=a.map(function(x){return x[0];}),r2=a.map(function(x){return x[1];});
  if(sqlqDup9_(l))o['pair-001']=true;if(sqlqDup9_(r2))o['pair-002']=true;
  if(m==='geographie'&&simple&&/^associe chaque pays a sa capitale[.!?]?$/.test(q)&&a.every(function(x){return sqlqClasse5_(x[0])==='pays'&&['ville','pays'].indexOf(sqlqClasse5_(x[1]))>=0;})&&r2.some(function(x){return sqlqClasse5_(x)==='pays';}))o['pair-003']=true;
  if(m!=='francais'&&simple&&/^associe chaque (?:pays a sa capitale|animal a sa description|organe a sa fonction)[.!?]?$/.test(q)&&a.some(function(x){return sqlqTokens9_(x[1]).join('').length>=5&&sqlqContains9_(x[0],x[1]);}))o['pair-004']=true;
 }else if(p.type==='C'){
  var c=p.categories;if(!Array.isArray(c)||c.length<2||c.length>20||!c.every(function(x){return x&&typeof x.nom==='string'&&x.nom.length<=200&&sqlqList9_(x.items);})||c.reduce(function(n,x){return n+x.items.length;},0)>20)return o;
  if(c.some(function(x){return !x.items.length;}))o['tri-002']=true;
  if(c.some(function(x){return x.items.length===1;}))o['tri-003']=true;
  if(['sciences','maths','geographie'].indexOf(m)>=0&&simple&&/^classe\b/.test(q)){
   var cats=c.map(function(x){var k=sqlqN5_(x.nom);return Object.prototype.hasOwnProperty.call(SQLQ_CAT9_,k)?SQLQ_CAT9_[k]:null;});
   // Only mutually exclusive category families from the closed dictionary.
   var families=[['ville','pays'],['animal','vegetal'],['organe','organite'],['solide','figure']];
   if(cats.length===2&&families.some(function(f){return f.every(function(k){return cats.indexOf(k)>=0;});})&&c.some(function(x,i){return x.items.some(function(y){var cl=sqlqClasse5_(y);return cl&&cl!==cats[i]&&cats.indexOf(cl)>=0;});}))o['tri-001']=true;
  }
 }else if(p.type==='O'){
  var a2=p.ordre;if(!sqlqList9_(a2)||a2.length<2)return o;
  if(sqlqDup9_(a2))o['ord-001']=true;
  if(m==='maths'&&simple&&!/\b(?:absolue|module|distance|chiffre|lettre|arrondi)\b/.test(q)){
   var up=/\b(?:du plus petit au plus grand|ordre croissant)\b/.test(q),down=/\b(?:du plus grand au plus petit|ordre decroissant)\b/.test(q),v=a2.map(sqlqRationnel_);
   if(up!==down&&v.every(Boolean)&&v.some(function(x,i){if(!i)return false;var prev=v[i-1],d=prev[0]*x[1]-x[0]*prev[1];return up?d>BigInt(0):d<BigInt(0);}))o['ord-002']=true;
  }
 }else if(p.type==='X'){
  var w=p.mots;if(!w||typeof w.texte!=='string'||w.texte.length>600||!sqlqList9_(w.cibles)||/[«»“”"\x60]/.test(w.texte))return o;
  var t=w.texte.match(/\*[^*]+\*|[^\s*]+/g)||[],marked=t.filter(function(x){return /^\*[^*]+\*$/.test(x);}).map(function(x){return x.slice(1,-1);});
  if(!w.cibles.length)o['clic-001']=true;
  if(t.length>=2&&marked.length===t.length)o['clic-002']=true;
  if(w.cibles.some(function(x){return !sqlqContains9_(w.texte.replace(/\*/g,''),x);}))o['clic-003']=true;
 }
 return o;
}
SQLQ_IDS9_.forEach(function(id){SQLQ_STRUCT_[id]=function(p){return !!sqlqInter9_(p)[id];};SQLQ_EXCEPTIONS_[id]=sqlqHors009_;});
['pair-001','pair-002','ord-001','clic-001','clic-002'].forEach(function(id){SQLQ_DEJA_[id]='suspects';});
SQLQ_DEJA_['tri-002']='normaliserQuestion_';

```
