# SQLQ-010 v1.0 — schémas Z et E, phrases à dire P

CC BY-NC 4.0, attribution **SoccaQuiz (leian)**. Candidat pour Claude. Observation uniquement, déterministe, sans IA ni dépendance réseau. Les constats portent sur la cohérence interne, sans modifier la correction ni juger la vérité d’une réponse.

## Intégration proposée, après accord de Yan

- Reprendre le bloc de référence dans `src/sqlq.js` près du lot 009. Dans l’adaptateur, laisser `contexte: 'inconnu'` et transmettre des champs facultatifs complets ou absents. Seules les règles 010 examinent Z, E et P. Les compter dans `partielles` comme le lot 009, en les laissant dans `horsPerimetre`.
- **E** : copier les paires de `q.legendes` après normalisation (2 à 8, chaque chaîne ≤ 200 caractères). **Z** : copier l’identifiant `q.zone` et les identifiants reconnus par `svgPropre_(q.svg)`. Si l’un des champs est absent, si la cible n’est pas présente ou si le SVG contient plus de 20 zones, n’en transmettre aucun.
- **P** : copier `q.phrase` (≤ 200 caractères) et la langue effective normalisée quand elle est disponible. La valeur `*` signifie réponse libre. Pour les lignes de corpus à langue explicite, `dire=` est fourni avec `langue=` : dans le code examiné, la langue portée par la question est copiée par le normaliseur dans cette branche. Les champs existants restent utilisables par les règles déjà intégrées.
- Calculer les règles candidates pour Z, E et P dans la branche partielle, via leur liste d’identifiants explicite, sans élargir le groupe des règles 009.

## Choix de précision

- E : identifiants techniques limités aux formes numériques explicites. Une étiquette citée dans le patron « Place “X” sur le X » est un signal uniquement si elle appartient aux étiquettes. Le mélange organe/organite reste informatif, en sciences et pour des consignes génériques, seulement si le lexique fermé du lot 005 reconnaît toutes les étiquettes.
- Z : consignes génériques fermées et alternative à deux éléments reconnue seulement lorsque les deux noms correspondent exactement aux identifiants normalisés du SVG. Les alias et termes inconnus entraînent l’abstention.
- P : mismatch limité à quatre signatures lexicales complètes par langue. La langue effective fr/en explicite l’emporte sur la matière. Les phrases inconnues, citations et commandes de traduction sont écartées. Seuil de **30 mots**, en mode information uniquement et pour une consigne de répétition en bloc, afin de laisser une marge aux phrases ordinaires. Ce seuil est une proposition éditoriale ; tester sa pertinence sur les exercices existants.
- Recouvrements : `ora-003` porte `deja=normaliserQuestion_` et ses deux positifs sont uniquement structurés, car la phrase vide est refusée avant SQLQ. Pour E, les doublons d’identifiants de zone sont supprimés sans constat par le normaliseur, tandis que `leg-001` compare des étiquettes entre **zones distinctes**. Les zones invalides sont filtrées en amont et ne sont pas un nouveau contrôle 010. Faire confirmer par Claude les éventuels recouvrements supplémentaires dans `suspects()`.

## Recette du candidat

59 tests structurés passent avec le validateur et l’inspecteur du dépôt. 57 cas du corpus ont été rejoués avec le lecteur de lignes et le normaliseur du dépôt, puis avec la projection de test des nouveaux champs. Pour Z/E, les références `bibli:` ont été substituées dans la recette locale par un SVG minimal reprenant les identifiants du catalogue actif. Cela vérifie la syntaxe des questions et le filtrage des zones, mais l’intégration de bout en bout avec le résolveur demeure à faire. Les deux positifs `ora-003` restent hors corpus. Lancer ensuite le build, les recettes historiques, la bibliothèque et la mesure de durée sur l’adaptateur intégré.

## Bloc de référence

```js
/* SQLQ-010 — SoccaQuiz (leian), CC BY-NC 4.0. Référence des règles candidates. */
var SQLQ_IDS10_=['leg-001','leg-002','leg-003','leg-004','zon-001','zon-002','ora-001','ora-002','ora-003'];
function sqlqJetons10_(s) {
  return sqlqN5_(s).match(/[\p{L}\p{N}]+/gu)||[];
}
function sqlqChaine10_(s){return typeof s==='string'&&s.length<=200;}
function sqlqPret10_(p) {
  if(!p||p.genere)return false;
  if(p.type==='E')return Array.isArray(p.legendes)&&p.legendes.length>=2&&p.legendes.length<=8&&
    p.legendes.every(function(a){return Array.isArray(a)&&a.length===2&&a.every(function(x){return sqlqChaine10_(x)&&x.trim();});});
  if(p.type==='Z')return sqlqChaine10_(p.zone)&&!!p.zone&&sqlqList9_(p.zonesSchema)&&
    p.zonesSchema.length>=2&&p.zonesSchema.indexOf(p.zone)>=0;
  return p.type==='P'&&sqlqChaine10_(p.phrase)&&p.phrase.trim()!=='*'&&(p.langue==null||sqlqChaine10_(p.langue));
}
function sqlqInter10_(p){
  var o=Object.create(null);if(!sqlqPret10_(p))return o;
  var q=String(p.question||''), n=sqlqN5_(q), cite=/[«»“”"\x60]/;
  if(p.type==='E'){
    var labels=p.legendes.map(function(a){return a[1];}), keys=labels.map(function(s){return sqlqN5_(s.normalize('NFC'));});
    // Une répétition d'id est déjà filtrée par normaliserQuestion_. Comparer les étiquettes entre zones distinctes.
    var ids=new Set(p.legendes.map(function(a){return a[0];}));
    if(ids.size!==labels.length)return o;
    if(new Set(keys).size<labels.length)o['leg-001']=true;
    if(!sqlqLangue_(p)&&labels.some(function(s){return /^(?:z\d{1,3}|zone[- ]\d{1,3})$/i.test(s.trim());}))o['leg-002']=true;
    // Citation volontairement admise uniquement dans ce patron de révélation explicite.
    var m=n.match(/^place (?:«\s*([^»]+?)\s*»|"([^"]+)") sur (?:le |la |les |l')([^.!?]+)[.!?]?$/);
    if(!sqlqLangue_(p)&&m&&sqlqN5_(m[1]||m[2])===sqlqN5_(m[3])&&keys.indexOf(sqlqN5_(m[3]))>=0)o['leg-003']=true;
    if(p.matiere==='sciences'&&!cite.test(q)&&!/\b(?:compare|distingue|organes et organites|a plusieurs echelles)\b/.test(n)&&
       /^(?:legende (?:le schema|la cellule)|place les etiquettes)[.!?]?$/.test(n)&&!labels.some(function(s){return cite.test(s);})&&keys.every(Boolean)){
      var cats=labels.map(sqlqClasse5_);
      if(cats.every(function(c){return c==='organe'||c==='organite';})&&new Set(cats).size===2)o['leg-004']=true;
    }
  }else if(p.type==='Z'){
    if(sqlqLangue_(p)||cite.test(q))return o;
    if(/^(?:touche|clique sur|montre|selectionne) (?:la bonne zone|la zone correcte|la zone demandee)[.!?]?$/.test(n))o['zon-001']=true;
    var m2=n.match(/^(?:touche|clique sur|montre|selectionne) (?:le |la |les |l')(.+) ou (?:le |la |les |l')([^.!?]+)[.!?]?$/);
    if(m2&&m2[1]!==m2[2]){
      var z=p.zonesSchema.map(function(s){return sqlqN5_(s).replace(/-/g,' ');});
      if(z.indexOf(m2[1])>=0&&z.indexOf(m2[2])>=0)o['zon-002']=true;
    }
  }else{
    var phrase=p.phrase.trim();
    if(!phrase&&/^(?:ecoute|repete apres avoir ecoute)\b/.test(n)&&!p.support)o['ora-003']=true;
    if(!phrase||cite.test(phrase)||cite.test(q))return o;
    if(/^(?:repete|redis) (?:la phrase|ce que tu entends)(?: a voix haute)?[.!?]?$/.test(n)&&sqlqJetons10_(phrase).length>=30)o['ora-002']=true;
    // Signatures de phrases entières, sans déduction sur les noms, emprunts ou code-switching.
    var x=sqlqN5_(phrase).replace(/[.!?]+$/,'');
    var knownFr=/^(?:bonjour comment vas-tu|je vais tres bien merci|je voudrais un verre d'eau|ou se trouve la gare)$/;
    var knownEn=/^(?:good morning how are you|i am very well thank you|i would like a glass of water|where is the train station)$/;
    var target=/^(?:anglais|francais)$/.test(p.matiere)?(p.matiere==='anglais'?'en':'fr'):'';
    if(p.langue){
      if(!/^(?:fr|en)(?:-[a-z]{2})?$/i.test(p.langue))return o;
      target=p.langue.slice(0,2).toLowerCase();
    }
    if(!/\b(?:traduis|traduction|bilingue)\b/.test(n)&&((target==='en'&&knownFr.test(x))||(target==='fr'&&knownEn.test(x))))o['ora-001']=true;
  }
  return o;
}
SQLQ_IDS10_.forEach(function(id){
  SQLQ_STRUCT_[id]=function(p){return !!sqlqInter10_(p)[id];};
  SQLQ_EXCEPTIONS_[id]=function(p){return !sqlqPret10_(p);};
});
SQLQ_DEJA_['ora-003']='normaliserQuestion_';
```
