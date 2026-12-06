# SQLQ-004 — révision 1.1 (contrat v1 inchangé)
Remplace entièrement le lot 004 anticipé v1.0, ne pas cumuler les deux. 8 règles antérieures conservées, 8 nouvelles. Observation seule, review/none, CC BY-NC 4.0 attribution SoccaQuiz (leian). Aucun réseau, aucun appel IA, aucun eval. Ne pas publier.

## Intégration et réserves
Le retour Claude 003 rapporte 56 règles, 76/76 tests, 30/30 alertes, zéro faux positif et 4 ms/100 questions. Intégrer statiquement les prédicats dans SQLQ_STRUCT_, les exclusions dans SQLQ_EXCEPTIONS_, sur la question originale. Mutualiser l'analyse par objet éphémère. Réutiliser la liste officielle des matières. Pas de modification des règles précédentes ; distinguer les alertes 001–003. Exclure les V/F de français, langues, citations, supports et D/R. Les huit règles anticipées restent complémentaires. La nouvelle exclusion V/F français est un changement d'intégration par rapport au lot anticipé ; les huit règles anticipées portent donc la version 2 ; remplacer les fichiers sans double enregistrement.

- neg-004 : double négation fermée ; ne pas doubler neg-003 ou lang-004.
- neg-005 : négation et exception explicite, revue de portée seulement, jamais une preuve de contradiction.
- neg-006 : jugement vrai/faux enchâssé, complexité pédagogique, pas erreur logique.
- neg-007 : second ni sans complément en fin de phrase ; abstention sur les coordinations complexes.
- amb-007 : référence initiale avec verbes fermés, pas de jugement sur les impersonnels ou références complexes. Vérifier les antécédents explicites tardifs et supports.
- amb-008 : demande explicite de plusieurs choix corrects dans un QCM simple ; ne pas signaler « cite une des… ».
- amb-009 : uniquement propositions A/B non définies, disjonction abstraite sans convention ; pas de détection générale du ou (souvent légitime). La référence absente est le risque principal.
- agr-009 : lexique fermé de 20 noms, pluriels réguliers et animaux ; aucune inférence à partir du genre de la réponse. La réponse n’est jamais consultée. Dédupliquer à l’affichage avec agr-008 lorsque les deux constats couvrent le même accord ; conserver les recettes des deux règles. Vérifier chevauchements avec agr-001/002/008.
- Cas « laquelle n’est pas… » + plusieurs mauvaises réponses réellement correctes : abstention, même avec « aucune/tous » on ne peut pas prouver la vérité des autres choix sans contexte. Ne pas simuler une compréhension factuelle.
- Les exemples synthétiques peuvent comporter des distracteurs génériques pour isoler les règles. Tester en plus des distracteurs naturels, des citations, des ne explétifs et restrictifs, des titres non signalés, des négations ordinaires, des références avec antécédent, des réponses inconnues. Les objets refusés par le parseur ne comptent pas comme succès. Rejouer D/R effectivement générés, lots 001–003, bibliothèque, SQKE, temps <50 ms/100 questions. Aucun résultat de recette officielle revendiqué.

## Référence statique
```javascript
function analyse004(p){
 const norm=s=>String(s??'').normalize('NFC').toLowerCase().replace(/[’‘ʼ]/g,"'").replace(/\s+/g,' ').trim();
 const q=norm(p.question), a=norm(p.answer), out=[];
 const add=(id,b)=>{if(b)out.push(id)};
 if(!['Q','S','N','V'].includes(p.type)||p.genere||p.support||p.contexte==='inconnu'||!p.matiere||!['maths','francais','sciences','histoire','geographie','musique','culture-territoriale','sst','autre'].includes(norm(p.matiere))||/[«»“”"`\[\]*]/u.test(q)||/\b(?:phrase|formulation|expression|mot|négation|grammatical|grammaticale|orthographe|traduction|titre)\b/u.test(q))return out;
 const closed=/^(?:oui|non|vrai|faux)[.!]?$/u.test(a);
 // No changes to protected math; recognize only explicit lexical constructions.
 // Negative confirmation question with an unqualified polar answer (French yes/no ambiguity).
 add('neg-002',['Q','S'].includes(p.type)&&closed&&/^(?:n'est-ce pas que\b|(?:ne|n')\s*(?:est|sont|a|ont|peut|doit|faut|va|fait|existe|[a-zéèêàç]+)-t-(?:il|elle)\s+pas\b|(?:ne|n')\s*(?:est|sont|a|ont|peut|doit|faut|va|fait|existe|[a-zéèêàç]+)-(?:il|elle|ils|elles|on)\s+pas\b)/u.test(q)&&q.endsWith('?'));
 add('neg-003',p.type!=='V'&&/\b(?:n'est|ne sont)\s+pas\s+(?:non\s+(?:nul|nulle|nuls|nulles|vide|vides|positif|positive|positifs|positives|négatif|négative|négatifs|négatives)|sans\s+[^?.!]{1,60})\s*\?/u.test(q));
 // Explicit conflicting answer instructions, not ordinary negative questions.
 add('amb-001',['Q','S','N'].includes(p.type)&&/\b(?:réponds|répondez)\s+(?:uniquement|seulement)\s+par\s+(?:oui ou non|vrai ou faux)\s*[.!;:]\s*(?:justifie|justifiez|explique|expliquez|développe|développez)\b/u.test(q));
 const countConflict=/(?:^|\s)(?:donne|donnez|écris|écrivez|indique|indiquez)\s+(?:exactement|uniquement)\s+(?:un seul|une seule)\s+(nombre|mot|réponse|exemple)\s*[.!;:]\s*(?:donne|donnez|écris|écrivez|indique|indiquez)\s+(?:exactement|obligatoirement)\s+(?:deux|trois|quatre)\s+(nombres|mots|réponses|exemples)\b/u.exec(q);
 add('amb-002',['Q','S','N'].includes(p.type)&&!!countConflict&&countConflict[1]+'s'===countConflict[2]);
 add('amb-003',['Q','S','N'].includes(p.type)&&/\b(?:sans arrondir|sans aucun arrondi)\s*[.!;:]\s*(?:arrondis|arrondissez)\s+(?:le résultat|la réponse|à)(?=\s|$)/u.test(q));
 add('amb-004',['Q','S','N'].includes(p.type)&&/\b(?:sans unité|sans aucune unité)\s*[.!;:]\s*(?:indique|indiquez|écris|écrivez|ajoute|ajoutez)\s+(?:obligatoirement\s+)?(?:l'unité|une unité)(?=[\s.!?;:]|$)/u.test(q));
 add('amb-005',['Q','S','N'].includes(p.type)&&/\b(?:réponds|répondez)\s+(?:uniquement|seulement)\s+(?:en chiffres|avec des chiffres)\s*[.!;:]\s*(?:écris|écrivez|donne|donnez)\s+(?:la réponse|le résultat|ce nombre)\s+(?:uniquement|seulement)\s+en lettres\b/u.test(q));
 // Impossible to interpret a relative time without date of reference; narrowly scoped.
 add('amb-006',['Q','S','N'].includes(p.type)&&/^(?:quel jour (?:de la semaine )?serons-nous|quelle sera la date)\s+(?:demain|après-demain)\s*\?$/u.test(q));
 return out;
}

function analyse004bis(p){
 const norm=s=>String(s??'').normalize('NFC').toLowerCase().replace(/[’‘ʼ]/g,"'").replace(/\s+/g,' ').trim();
 const q=norm(p.question), out=[];
 const add=(id,b)=>{if(b)out.push(id)};
 if(!['Q','S','N','V'].includes(p.type)||p.genere||p.support||p.contexte==='inconnu'||!['maths','francais','sciences','histoire','geographie','musique','culture-territoriale','sst','autre'].includes(norm(p.matiere))||/[«»“”"`\[\]*]/u.test(q)||/\b(?:phrase|formulation|expression|mot|négation|grammatical|grammaticale|orthographe|traduction|titre|roman|film|citation|faute|accord|corrige|logique)\b/u.test(q)||(p.type==='V'&&norm(p.matiere)==='francais'))return out;
 out.push(...analyse004(p));
 const qv=['Q','V'].includes(p.type);
 add('neg-004',qv&&/\b(?:n'est pas faux que|n'est pas fausse|n'est pas non (?:nul|nulle|vide|positif|positive|négatif|négative))\b/u.test(q)&&!out.includes('neg-003'));
 add('neg-005',p.type==='Q'&&/^(?:quel|quelle|lequel|laquelle|quels|quelles)\b[^?.!]{0,80}\b(?:n'est pas|ne sont pas)\b[^?.!]{0,80}\b(?:sauf|exceptée?)(?=\s|[?.!]|$)/u.test(q));
 add('neg-006',p.type==='V'&&/^il est (?:faux|vrai) de dire que\b[^.!?]{1,100}\b(?:ne |n')[^.!?]{1,40}\bpas\b/u.test(q));
 add('neg-007',qv&&/\bni\s+[\p{L} ]{1,40}\s+ni\s*[.!?]$/u.test(q));
 add('amb-007',/^(?:il|elle|ils|elles|ce dernier|cette dernière)\s+(?:mesure|mesurent|habite|habitent|possède|possèdent|contient|contiennent|représente|représentent|est né|est née|sont nés|sont nées)\b/u.test(q)&&! /\b(?:si|lorsque|quand|dans ce cas|car|parce que)\b/u.test(q));
 add('amb-008',p.type==='Q'&&/^(?:deux|trois) (?:réponses|propositions) sont (?:correctes|exactes|vraies)\s*[.!:]\s*(?:choisis|sélectionne|coche) (?:les deux|les trois|toutes les réponses correctes)\b/u.test(q));
 add('amb-009',p.type==='V'&&/^(?:la proposition|l'affirmation) [ab] ou (?:la proposition|l'affirmation) [ab] est (?:vraie|fausse)\s*[.!?]?$/u.test(q)&&/\ba\b/u.test(q)&&/\bb\b/u.test(q));
 const m=/^(quel|quelle|quels|quelles)\s+([\p{L}]+)(?=\s|[?!.,:]|$)/u.exec(q);
 const masc=['animal','triangle','cube','sommet','angle','fleuve','segment','verbe','organe','rectangle'], fem=['planète','cellule','figure','arête','fraction','capitale','phrase','réponse','racine','étoile'];
 if(m&&['Q','S'].includes(p.type)){
 const n=m[2]; const exp=masc.includes(n)?'quel':fem.includes(n)?'quelle':masc.some(x=>(x==='animal'?'animaux':x+'s')===n)?'quels':fem.some(x=>x+'s'===n)?'quelles':null;
 // Independent of the response; deduplicate displayed findings with agr-008 at integration.
 add('agr-009',!!exp&&m[1]!==exp);
 }
 return [...new Set(out)];
}

```

## Résultats locaux et livraison
148/148 tests structurés sur analyse004bis sous Node.js ; 128 lignes de corpus (52 avec alerte attendue, 76 sans). 16 règles, au moins 3 positifs et 3 négatifs par règle, dont une exclusion langue. tests-004.json vide volontairement. Les tests de corpus annotés ne sont pas exécutés avec le vrai parseur ici. Retour attendu : RETOUR-CLAUDE-SQLQ-004.md et DEMANDE-SQLQ-005.md.
