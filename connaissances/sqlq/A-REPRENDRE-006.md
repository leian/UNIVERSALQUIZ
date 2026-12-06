# SQLQ-006 v1.1 — Qualité des distracteurs

**Remplace intégralement SQLQ-006 v1.0, non à cumuler.** Contrat SQLQ v1 inchangé ; observation uniquement. Licence CC BY-NC 4.0, attribution SoccaQuiz (leian). Aucun appel IA, réseau, stockage, blocage ou réécriture. Les règles évaluent la qualité des choix, pas la vérité de la réponse désignée comme correcte.

## Bilan et référence

Demande : DEMANDE-SQLQ-006.md, retours 004 et 005 reçus. Source technique inspectée en lecture seule : branche `sqlq-lot-005`, `src/sqlq.js` (sqlqNature_, sqlqClasse5_, sqlqHors005_, sqlqInspecter_, sqlqRegles_, sqlqRationnel_, SQLQ_DEJA_, SQLQ_FORME_, SQLQ_LEX3_, SQLQ_LEX5_). Claude rapporte 84 règles intégrées, 108/108 tests 005, 36/36 alertes, zéro faux positif et 10,4 ms/100 questions. Ces chiffres sont rapportés par Claude, pas réexécutés ici. 004 v1.1 est validé PR #24 selon le retour 005 ; statut de publication du 005 non vérifié.

Livraison : 22 règles structurées Q, toutes `review/none`, 171 tests structurés (72 cas repris et 99 nouveaux), 155 lignes annotées (73 avec constats 006 attendus, 82 sans). Chaque id a au moins 6 tests ciblés. Les huit règles du lot anticipé gardent leurs ids avec version 2 ; 14 nouvelles règles version 1. `tests-006.json` est vide car aucune règle regex déclarative. Tous les 171 tests ont été exécutés sous Node.js avec les prédicats statiques de référence ci-dessous ; comparaison de la liste complète des ids attendus. Les 150 lignes Q ont aussi été contrôlées avec un adaptateur local simplifié (150/150 conformes aux annotations). Les 5 autres lignes V/S/N/D/R sont des cas d'abstention et restent à vérifier par le vrai parseur, notamment la génération effective D/R. Aucun test du build officiel ni de la bibliothèque en environnement réel n'a été exécuté ici. Les tests de corpus sont synthétiques et non une estimation de précision sur les familles.

## Couverture et recouvrements

| ID | Rôle | Recouvrement / action d'intégration |
|---|---|---|
| dis-001 à 004 | Ville/pays et animal/végétal | Utiliser sqlqClasse5_ et lexique 005, bonne réponse uniquement comme ancrage ; sem juge la bonne réponse, dis le distracteur. |
| dis-005 | Unités de dimensions incompatibles | Volume et contenance compatibles ; comparer la classe attendue et les mauvais choix connus. |
| dis-006 | Équivalence avec bonne réponse, QCM mixte | Réutiliser sqlqRationnel_ ; seulement numeric=false, sinon coh-002. |
| dis-007/008 | Marqueurs de solution / choix provisoire | Contrôler si le parseur les conserve. Pas de jugement factuel. |
| dis-009/010 | Quantité face à une catégorie non quantitative ; unité face à ville/pays | Réutiliser les lexiques de sqlqNature_ et de sqlqClasse5_. Ne pas doubler nat-009 pour les lieux prépositionnels dans « Combien ». |
| dis-011 | Choix vide | `deja: normaliserQuestion_` ; généralement retiré avant SQLQ. Cas structurés seulement si impossible à conserver dans le vrai parseur. |
| dis-012 | Mauvais choix « Je ne sais pas » | Ne jamais signaler une bonne traduction ou la bonne réponse ; possibilité volontaire de renoncement : review seulement. |
| dis-013 | Seule la bonne réponse reprend un mot significatif de la question | `deja: suspects` ; subset prudent du contrôle existant, mots communs minuscules, pas de noms propres ni de citation. |
| dis-014 | Seul le choix correct respecte un/une | Complétion explicite de fin de phrase « … un/une … » (ellipse), sciences/géographie ; noms nus au singulier et genres certains. |
| dis-015 | Seule la bonne réponse comporte l'unité demandée | Unité explicite dans la consigne ; tous les autres choix sont nombres sans unité. |
| dis-016 | Bonne réponse au moins 20 caractères et >1,8 × distracteur le plus long | `deja: suspects` et recouvrement coh-007 ; conserver la règle pour recette, exclure de l'affichage et du comptage unique si coh-007 présent. Pas de double constat avec marqueur dis-007. |
| dis-017 | Bonne réponse seule en capitales | Deux mots ou plus, longueur minimale, autres choix en minuscules ; pas d'acronymes ni symboles. |
| dis-018 | Deux mesures équivalentes | Comparaison rationnelle exacte avec dimensions et facteurs entiers. Forme imposée/consigne de conversion exclues. Une paire de mauvais choix égaux est redondante, pas deux bonnes réponses. |
| dis-019 | Deux choix synonymes | Lexique fermé limité au sang, mêmes nombre et sens : hématie/globule rouge, leucocyte/globule blanc, thrombocyte/plaquette sanguine. Pas de synonymie générale. |
| dis-020 | Deux mauvais choix numériques équivalents, QCM mixte | Ne pas signaler avec dis-006 ou coh-002. |
| dis-021/022 | Organe humain/organite | Reprendre ancrages explicites sem-005/006, comparer les seuls mauvais choix. |

Le parseur retire les doublons textuels, « les deux » / « aucune » et les choix invalides : ne pas ajouter de contrôle concurrent ni modifier normaliserQuestion_. Les tests sur « Les deux », « Aucune » et choix vides sont des sondes unitaires ; ils ne sont pas inclus comme positifs dans le corpus du vrai parseur. `deja` est un champ de constat, **pas** un champ de règle JSON. Il est affecté par SQLQ_DEJA_ (à compléter pour dis-011, 013, 016). Si deux ids se recouvrent, conserver les tests de chaque id mais ne compter/afficher qu'un défaut par cause, comme agr-008/009. Ne pas dégrader les attentes historiques.

## Limites et décisions prudentes

- Lexique 005 inchangé : l'ajout de Tokyo envisagé dans le lot anticipé est retiré ; le cas positif correspondant est remplacé par Lisbonne. Inconnus et polysèmes (Luxembourg, etc.) non classés. L'analyse nat-002 est déjà spécialisée ; sqlqNature_ renvoie des constats, pas une taxonomie. Mutualiser ses lexiques SQLQ_QTE_, SQLQ_LIEU_, SQLQ_TEMPS_, normalisation, pas de prétention à classer un mot inconnu. Les motifs locaux de date et quantité sont des sous-ensembles prudents ; en production vérifier leurs divergences avant réemploi. Ne pas abaisser la casse des symboles avant le contrôle d'unité : T ≠ t, G ≠ g, CM ≠ cm ; L/l et mL/ml sont admis. Utiliser table explicite et bornes, BigInt sans flottants. Facteurs vers mm, mg, s, cm² et cm³. Pas d'unités composées, de température, de notation scientifique, de valeurs approchées, de chiffres groupés (1 000 m), ni de variantes non listées comme m^2. Pas de déduction de synonymie à partir de la proximité orthographique. Nombres en lettres reconnus seulement par lexique fermé pour la catégorie, pas pour l'équivalence. Le contrôle 018 est borné aux formulations de mesure listées, pas tous les QCM.
- Forme imposée : `p.form` doit être `value`, sinon pas d'équivalence. Ajouter les demandes explicites d'unité (« en cm » etc.) et conserver le comportement antérieur de SQLQ_FORME_. Ne pas convertir silencieusement une réponse d'élève. Les facteurs d'unité sont exacts pour la table fournie. Exemple 1 kg = 1000 g, 1 m² = 10000 cm², 1 L = 1 dm³. Deux unités de même dimension ne sont pas nécessairement des valeurs égales. 
- V/F : abstention volontaire. Pas de choix distincts à comparer ; juger une affirmation hors connaissance factuelle serait risqué. Les règles ne s'appliquent ni aux formats S/N, ni aux D/R générés ni aux supports, langues (matière déclarée incluse), citations ou métalangage. Le moteur actuel doit utiliser sqlqLangue_ et les exclusions de 005 pour ces domaines. Ne pas élargir les exclusions des lots antérieurs. Lire la question originale, pas le texte masqué.
- Les règles de style 013/014/015/016/017 peuvent signaler une question délibérément facile. Un constat est un risque d'indice, jamais la preuve d'une erreur. Le lexique de genre complémentaire est fermé, pour noms nus seulement ; privilégier SQLQ_LEX3_ si la forme est connue et garder la mini-extension listée, sans inférer le genre à partir d'une terminaison. Les accords avec article élidé, pluriels, adjectifs, noms épicènes et coordinations sont hors périmètre. Les capitales de noms propres peuvent être légitimes ; relecture humaine.
- `dis-007` repère les marqueurs sur toute proposition, y compris le choix correct, uniquement comme indice éditorial, pas comme jugement de justesse. `dis-013/014/015/016/017` utilisent le choix correct comme ancre pour détecter les indices ; ne pas changer sa valeur ni la déclarer vraie. Une question possédant plusieurs options de nature correcte peut encore être factuellement ambiguë ; la catégorie seule ne suffit pas à le déterminer. Quelques cas synthétiques de corpus mettent en évidence cette limite (unités compatibles). Pas de taux de fiabilité extrapolé.
- Corpus : attendus exclusivement dis-*. Les constats nat/sem/coh/lang/agr antérieurs sont analysés séparément. Chaque ligne doit passer dans un quiz distinct avec trois questions de bourrage différentes qui ne masquent aucun cas. Vérifier qu'au moins une question cible survit ; un refus inattendu n'est jamais un succès. Cas support img : vérifier support réel. D/R : confirmer la génération de chaque objet puis l'abstention. Certaines lignes ont des choix factuellement discutables : elles servent à tester les indices, pas à publier des exercices.

## Mission pour Claude

1. Intégrer le seul lot v1.1 en remplacement du lot anticipé ; vérifier 106 règles cumulées si les 84 précédentes sont présentes. Source unique src/sqlq.js, aucune copie concurrente.
2. Mutualiser les fonctions du moteur 002/003/005 et du comparateur rationnel ; les fonctions ci-dessous constituent une référence autonome. Utiliser les exclusions déjà intégrées (matière déclarée incluse), garder les cas de précision et les bornes. Compiler les motifs au chargement ; calculer le résultat une fois par objet éphémère. Ne pas exécuter de code provenant des JSON. Enregistrer chaque id statiquement dans SQLQ_STRUCT_ et ses exceptions dans SQLQ_EXCEPTIONS_. Voir snippet après la référence.
3. Ajouter les recouvrements à SQLQ_DEJA_ ; éviter les doubles comptages (coh-007, suspects, normaliserQuestion_, nat-009) sans rendre les recettes impossibles. Un constat `deja` ne signifie pas validation automatique. Maintenir les choix de l'utilisateur et le mode observation.
4. Rejouer 171 tests structurés puis 155 lignes avec le vrai parseur ; rejouer corpus 001–005, bibliothèque, SQKE et suite complète. Vérifier cas de choix vides/refusés et métadonnées, D/R réellement générés, unités sensibles à la casse. Mesurer la durée pour 100 questions (objectif <50 ms). Ne pas afficher, bloquer, corriger ou publier sans décision de Yan.
5. Retour demandé : RETOUR-CLAUDE-SQLQ-006.md, DEMANDE-SQLQ-007.md (cohérence des explications). Les décisions d'affichage et typ-006 restent à arbitrer.

## Implémentation de référence statique — code réellement testé

```js
const LEX6 = {"ville": ["paris", "lyon", "nice", "rome", "madrid", "berlin", "lisbonne", "bruxelles", "marseille", "toulouse"], "pays": ["france", "italie", "espagne", "allemagne", "portugal", "belgique", "japon", "canada", "bresil", "maroc"], "animal": ["dauphin", "elephant", "girafe", "kangourou", "crocodile", "manchot", "hippopotame", "rhinoceros", "chimpanze", "ornithorynque"], "vegetal": ["chene", "hetre", "sapin", "bouleau", "tournesol", "coquelicot", "fougere", "pissenlit", "ble", "mais"], "organe": ["coeur", "foie", "rein", "poumon", "estomac", "intestin", "cerveau", "pancreas", "rate", "vesicule biliaire"], "organite": ["mitochondrie", "chloroplaste", "ribosome", "appareil de golgi", "reticulum endoplasmique"], "longueur": ["metre", "centimetre", "millimetre", "kilometre", "decimetre", "m", "cm", "mm", "km", "dm"], "masse": ["gramme", "kilogramme", "milligramme", "tonne", "g", "kg", "mg", "t"], "duree": ["seconde", "minute", "heure", "jour", "semaine", "s", "min", "h"], "contenance": ["litre", "centilitre", "millilitre", "decilitre", "l", "cl", "ml", "dl"], "aire": ["metre carre", "centimetre carre", "kilometre carre", "m²", "cm²", "km²", "ha", "hectare"], "volume": ["metre cube", "centimetre cube", "decimetre cube", "m³", "cm³", "dm³"], "solide": ["cube", "pave droit", "sphere", "cylindre", "cone", "pyramide"], "figure": ["triangle", "rectangle", "carre", "losange", "pentagone", "hexagone", "octogone", "parallelogramme"]};
function norm6(s){return String(s??'').trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/œ/g,'oe').replace(/[’‘]/g,"'").replace(/\s+/g,' ');}
const idx6=new Map(); for(const [cat,terms] of Object.entries(LEX6)) for(const term of terms){const k=norm6(term);if(!idx6.has(k))idx6.set(k,new Set());idx6.get(k).add(cat);}
function cat6(s){const raw=String(s??'').trim();if(/^[A-Za-z]+[²³]?$/.test(raw)&&/[A-Z]/.test(raw)&&raw.length<=3&&!/^(?:L|mL|cL|dL)$/.test(raw))return null;const k=norm6(raw).replace(/^(?:le |la |les |un |une |des |l')/,'');const c=idx6.get(k);return c&&c.size===1?[...c][0]:null;}
function hors6(p){const q=String(p.question??'');return p.type!=='Q'||p.support||p.genere||p.contexte==='inconnu'||!p.matiere||/^(?:anglais|espagnol|allemand|italien|portugais|latin|grec|chinois|arabe|japonais|russe|langues?|fle|english|lv[12])$/i.test(p.declaree||'')||/^(?:anglais|espagnol|allemand|italien|portugais|latin|grec|chinois|arabe|japonais|russe|langues?|fle|english|lv[12])$/i.test(p.matiere)||/[«»“”"`\[\]*]/.test(q)||/\b(?:citation|citee?|surnom|metaphore|traduction|titre|roman|film|mot|expression|signifie|designe|code|symbole|homonyme|sauf|excepte|contraire|ou|ne|pas|ni|volumique|surfacique|composee?|derivee?)\b/.test(norm6(q));}
function rat6(s){s=String(s??'').trim().replace(/−/g,'-');let m=s.match(/^([+-]?\d{1,18})\s*\/\s*(\d{1,18})$/);if(m)return BigInt(m[2])===0n?null:[BigInt(m[1]),BigInt(m[2])];m=s.match(/^([+-]?)(\d{1,18})(?:[.,](\d{1,12}))?\s*(%)?$/);if(!m)return null;return [BigInt((m[1]==='-'?'-':'')+m[2]+(m[3]||'')),10n**BigInt((m[3]||'').length)*(m[4]?100n:1n)];}

const U6={m:['longueur',1000],cm:['longueur',10],mm:['longueur',1],dm:['longueur',100],km:['longueur',1000000],kg:['masse',1000000],g:['masse',1000],mg:['masse',1],t:['masse',1000000000],s:['duree',1],min:['duree',60],h:['duree',3600],L:['volume',1000],l:['volume',1000],mL:['volume',1],ml:['volume',1],cL:['volume',10],cl:['volume',10],dL:['volume',100],dl:['volume',100],'cm³':['volume',1],'dm³':['volume',1000],'m³':['volume',1000000],'cm²':['aire',1],'dm²':['aire',100],'m²':['aire',10000],'km²':['aire',10000000000],ha:['aire',100000000]};
const dim6=x=>['contenance','volume'].includes(x)?'volume':x;
const unit6=s=>{const m=String(s).trim().match(/^([+−-]?\d{1,18}(?:[.,]\d{1,12})?)\s*([A-Za-z]+[²³]?)$/u);if(!m||!Object.prototype.hasOwnProperty.call(U6,m[2]))return null;const r=rat6(m[1]),u=U6[m[2]];return {r:[r[0]*BigInt(u[1]),r[1]],dim:u[0],symbol:m[2]};};
const equal6=(a,b)=>a&&b&&a[0]*b[1]===b[0]*a[1];
const qte6=/^(?:[+−-]?\d+(?:[,.]\d+)?(?:\s*(?:\/\s*\d+|%|m|cm|km|kg|g|l|ml|s|min|h|€))?|zero|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|vingt|cent|mille)$/;
const lieu6=/^(?:a (?:paris|lyon|nice|rome|madrid|berlin|londres|marseille)|en (?:france|italie|espagne|allemagne|europe)|au (?:japon|canada|bresil)|dans (?:un terrier|une grotte|une foret|la mer))$/;
const temps6=/^(?:en (?:janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre|[12]\d{3})|a (?:midi|minuit|\d{1,2} h))$/;
const genre6={triangle:'m',cube:'m',rectangle:'m',cylindre:'m',cone:'m',organe:'m',foie:'m',rein:'m',poumon:'m',cerveau:'m',coeur:'m',animal:'m',mammifere:'m',oiseau:'m',poisson:'m',insecte:'m',plante:'f',cellule:'f',racine:'f',feuille:'f',fleur:'f',sphere:'f',pyramide:'f',figure:'f',etoile:'f',planete:'f',mitochondrie:'f',bacterie:'f',graine:'f',fraction:'f'};
const SYN6=[['hematie','globule rouge'],['hematies','globules rouges'],['leucocyte','globule blanc'],['leucocytes','globules blancs'],['thrombocyte','plaquette sanguine']];
// Correct spelling only; no fuzzy synonym matching.
const alias6=s=>norm6(s).replace(/^(?:le |la |les |un |une |des |l')/,'');
const stop6=new Set('quelle quelles quels lequel laquelle lesquels lesquelles combien comment pourquoi dans parmi mesure mesurer nombre reponse correcte affirmation suivant suivante suivants suivantes trouve donne indique permet contient possede exemple choix resultat valeur represente utilise utilisee utiliser calcule calcul'.split(' '));
function tokens6(s){return new Set(String(s).split(/[^\p{L}]+/u).filter(w=>w===w.toLowerCase()).map(norm6).filter(w=>w.length>=5&&!stop6.has(w)));}
function inspect6(p){
 if(hors6(p)||!Array.isArray(p.choices)||p.choices.length<2||p.choices.length>20||!p.choices.includes(p.answer)||p.choices.some(x=>typeof x!=='string'||x.length>2000))return [];
 const q=norm6(p.question),a=cat6(p.answer),d=p.choices.filter(x=>x!==p.answer),cats=d.map(cat6),out=[];
 const tests=[['dis-001','geographie',/^(?:quelle ville|quel est le nom de la ville)\b/,'ville','pays'],['dis-002','geographie',/^(?:quel pays|quel est le nom du pays)\b/,'pays','ville'],['dis-003','sciences',/^quel animal\b/,'animal','vegetal'],['dis-004','sciences',/^(?:quel vegetal|quelle plante|quel arbre)\b/,'vegetal','animal']];
 for(const [id,mat,re,ok,bad] of tests)if(p.matiere===mat&&re.test(q)&&a===ok&&cats.includes(bad))out.push(id);
 const u=q.match(/^quelle unite (?:de |d'|pour mesurer (?:une |un ))(longueur|masse|duree|contenance|aire|volume)\b/),units=['longueur','masse','duree','contenance','aire','volume'];
 if(p.matiere==='maths'&&u&&units.includes(a)&&dim6(a)===dim6(u[1])&&cats.some(c=>units.includes(c)&&dim6(c)!==dim6(a)))out.push('dis-005');
 const value=p.form==='value'&&!/\b(?:irreductible|decimal[e]?|fraction|ecriture|arrondi|pourcentage|exacte?|puissance|notation|chiffres|lettres|forme)\b/.test(q);
 const quant=/^(?:combien (?:vaut|font|fait)|quel nombre|quelle valeur)\b/.test(q);
 const exactQ=/^(?:combien (?:vaut|font|fait)|quel nombre)\b/.test(q);
 const vals=p.choices.map(rat6),measure=p.choices.map(unit6),r=rat6(p.answer);
 if(p.matiere==='maths'&&value&&p.numeric===false&&exactQ&&r&&d.some(x=>!rat6(x))&&d.some(x=>equal6(r,rat6(x))))out.push('dis-006');
 if(p.choices.some(x=>/^(?:réponse correcte|bonne réponse)\s*:/iu.test(x)||/\s[([](?:bonne réponse|réponse correcte)[)\]]$/iu.test(x)))out.push('dis-007');
 if(d.some(x=>/^(?:distracteur\s+[1-9]\d?|option à compléter|mauvaise réponse à inventer)$/iu.test(x.trim())))out.push('dis-008');
 // Closed lexical categories only; nat-009 already handles explicit spatial phrases under Combien.
 if(p.matiere==='maths'&&quant&&(r||(/^[a-zéèûî]+$/i.test(p.answer.trim())&&qte6.test(norm6(p.answer)))||unit6(p.answer))&&(cats.some(c=>['ville','pays','animal','vegetal','organe','organite'].includes(c))||(/^quel nombre\b/.test(q)&&d.some(x=>lieu6.test(norm6(x))||temps6.test(norm6(x))))))out.push('dis-009');
 // A known unit as answer and an explicitly known city/country as distractor.
 if(p.matiere==='maths'&&u&&units.includes(a)&&dim6(a)===dim6(u[1])&&cats.some(c=>['ville','pays'].includes(c)))out.push('dis-010');
 // Blank and placeholder outside language exercises; parser may already refuse a blank.
 if(d.some(x=>!x.trim()))out.push('dis-011');
 if(d.some(x=>/^je ne sais pas[.!]?$/i.test(x.trim())))out.push('dis-012');
 // Single overlapping content token: existing suspects heuristic (deja). Restrict to non-maths prose.
 if(['sciences','geographie','histoire'].includes(p.matiere)&&!/[()]/.test(p.question)&&d.length>=2){const k=tokens6(p.question),over=x=>[...tokens6(x)].some(w=>k.has(w));if(over(p.answer)&&d.every(x=>!over(x)))out.push('dis-013');}
 // Only an explicit completion ending in un/une + ellipsis; all nouns must be known, bare, singular.
 const art=q.match(/^(?:complete|complete la phrase)\s*:.*\b(un|une)\s*(?:…|\.{3})\s*[.?]?$/u);
 if(art&&['sciences','geographie'].includes(p.matiere)&&d.length>=2){const g=x=>genre6[norm6(x)];if(g(p.answer)===(art[1]==='un'?'m':'f')&&d.every(x=>g(x)===(art[1]==='un'?'f':'m')))out.push('dis-014');}
 // Unit is requested explicitly; every distractor is a bare number and the keyed answer is measured.
 if(p.matiere==='maths'&&/\b(?:indique l'unite|avec son unite|avec l'unite)\b/.test(q)&&unit6(p.answer)&&d.length>=2&&d.every(x=>rat6(x)))out.push('dis-015');
 // Length criterion mirrors existing threshold exactly; marked deja, not a new independent warning.
 if(!out.includes('dis-007')&&d.length>=1&&p.answer.length>=20&&p.answer.length>1.8*Math.max(...d.map(x=>x.length)))out.push('dis-016');
 // Entire choice in capitals vs other ordinary lowercase phrases. No acronyms/units or names.
 if(['sciences','geographie','histoire'].includes(p.matiere)&&/^[\p{Lu} ]+$/u.test(p.answer)&&p.answer.trim().split(/\s+/).length>=2&&p.answer.replace(/\s/g,'').length>=8&&d.length>=2&&d.every(x=>/^[\p{Ll} ]+$/u.test(x)&&x.trim().split(/\s+/).length>=2))out.push('dis-017');
 // Unit conversion equality: physical dimensions and exact rational factors; form restrictions honored.
 if(p.matiere==='maths'&&value&&/^(?:quelle (?:est la |est le |est l')?(?:longueur|masse|duree|contenance|aire|volume|distance)|quel volume|combien (?:mesure|pese))\b/.test(q)&&!/\b(?:en (?:mm|cm|dm|m|km|g|kg|mg|t|s|min|h|l|ml|cl|dl|metres?|centimetres?|kilogrammes?|litres?|secondes?|minutes?|heures?)|convertis)\b/i.test(q)){for(let i=0;i<measure.length;i++)for(let j=i+1;j<measure.length;j++){let x=measure[i],y=measure[j];if(x&&y&&x.dim===y.dim&&x.symbol!==y.symbol&&equal6(x.r,y.r)&&!out.includes('dis-018'))out.push('dis-018');}}
 // Synonyms confined to biology questions about blood cells. Both correct and wrong pairs may be redundant.
 if(p.matiere==='sciences'&&/\b(?:sang|sanguin[e]?|cellule sanguine)\b/.test(q)){const k=p.choices.map(alias6);if(SYN6.some(pair=>pair.every(x=>k.includes(x))))out.push('dis-019');}
 // Equivalent distractors only, without re-reporting a pair involving the keyed answer or coh-002.
 if(p.matiere==='maths'&&value&&exactQ&&p.numeric===false&&r&&!out.includes('dis-006')){const ds=d.map(rat6);if(ds.some(x=>!x)){for(let i=0;i<ds.length;i++)for(let j=i+1;j<ds.length;j++)if(equal6(ds[i],ds[j])&&!equal6(r,ds[i])&&!out.includes('dis-020'))out.push('dis-020');}}
 if(p.matiere==='sciences'&&/^quel organe (?:du corps humain|humain)\b/.test(q)&&a==='organe'&&cats.includes('organite'))out.push('dis-021');
 if(p.matiere==='sciences'&&/^quel organite\b/.test(q)&&a==='organite'&&cats.includes('organe'))out.push('dis-022');
 return out.sort();
}
```

### Enregistrement cible dans le moteur (adaptation à réaliser, non exécutée ici)

```js
// Appeler les fonctions mutualisées de src/sqlq.js, pas deux moteurs.
function sqlqDistracteurs_(p) {
  if (p._dis) return p._dis;
  var result = Object.create(null);
  inspect6(p).forEach(function (id) { result[id] = true; });
  p._dis = result;
  return result;
}
var SQLQ_IDS6_ = Array.from({length: 22}, function (_, i) {
  return 'dis-' + String(i + 1).padStart(3, '0');
});
SQLQ_IDS6_.forEach(function (id) {
  SQLQ_STRUCT_[id] = function (p) { return !!sqlqDistracteurs_(p)[id]; };
  SQLQ_EXCEPTIONS_[id] = function (p) { return sqlqHors005_(p) || hors6(p); };
});
SQLQ_DEJA_['dis-011'] = 'normaliserQuestion_';
SQLQ_DEJA_['dis-013'] = 'suspects';
SQLQ_DEJA_['dis-016'] = 'suspects';
```

### Reproduction des tests locaux

Extraire le premier bloc JS dans un fichier de travail temporaire (hors lot), puis ajouter ce harnais. Exécuter avec Node.js depuis le dossier contenant tests-structures-006.json. Le fichier temporaire n'est pas à intégrer au lot.

```js
const fs = require('node:fs');
const cases = JSON.parse(fs.readFileSync('tests-structures-006.json','utf8'));
let failures = 0;
for (const t of cases) {
  const actual = inspect6(t.question).sort();
  if (JSON.stringify(actual) !== JSON.stringify(t.expected.slice().sort())) {
    console.error(t.id, actual, t.expected); failures++;
  }
}
console.log(`${cases.length-failures}/${cases.length}`);
process.exitCode = failures ? 1 : 0;
```
