# SQLQ-007 v1.0 — Cohérence des explications pédagogiques

**Licence : CC BY-NC 4.0 — attribution SoccaQuiz (leian).** Règles et corpus originaux. Contrat SQLQ v1 inchangé. Observation seulement, aucune correction, suppression, publication, dépendance réseau, IA ou donnée conservée. Le code ci-dessous est une référence statique à intégrer par Claude, pas une modification du moteur en production.

## Références lues avant ce lot
- https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/echanges/README.md
- https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/CONTRAT-SQLQ-v1.md
- https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/DEMANDE-SQLQ-007.md
- https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/connaissances/sqlq/RETOUR-CLAUDE-SQLQ-006.md
- https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/src/sqlq.js

Le retour 006 confirme 106 règles cumulées, 171/171 tests du lot, 74/74 alertes attendues du corpus, 0 faux positif et 0 oubli sur ses données testées, 16,9 ms/100 questions. Le lot 007 porte le total proposé à 116 règles (non intégré à ce stade).

## Règles et frontières

| ID | Gravité | Déclencheur | Abstention principale |
|---|---|---|---|
| exp-001 | review | Q de calcul exact, assertion finale fermée, rationnels inégaux | formes imposées, approximations, N (tolérance absente), S (variantes absentes), nombres en lettres inconnus |
| exp-002 | review | question de catégorie connue, autre élément connu de même catégorie explicitement annoncé par un patron fermé | lexique inconnu, pluriel, assertions portant sur une autre chose, négations, citations |
| exp-003 | review | « La bonne réponse est… » / « La réponse correcte est… » désigne un mauvais choix identifiable, connu et non équivalent | choix inconnus, synonymes, équivalences numériques, forme imposée, réponse libre |
| exp-004 | review | V/F dont l'explication complète indique explicitement la polarité inverse | français métalinguistique, phrase rapportée, négation ou justification plus complexe |
| exp-005 | review | répétition textuelle de l'énoncé entier, minimum 15 caractères après retrait de ponctuation finale | réponse identique à explication (coh-008), question très courte |
| exp-006 | review | explication entière dans le lexique fermé de formules creuses | ajout d'une justification, explication vide ou sentinelle x |
| exp-007 | info | approbation générique très courte, lexique fermé (p. ex. « Bien sûr. ») | pas de seuil de longueur universel ; « 4 + 3 = 7 » est informatif |
| exp-008 | review | assertion de résultat mesuré dont la dimension diffère (Q/N), ou valeur physique exacte différente (Q) | mesure inconnue, unité inconnue, approximation, tolérance N, conversion égale |
| exp-009 | info | question d'anatomie/cellule et assertion isolée de capitale géographique connue, sans mot plein commun | absence de mots communs seule insuffisante ; hors de ce patron, abstention |
| exp-010 | review | question de grandeur explicite : toutes les propositions Q sont des mesures connues de dimension incompatible | une proposition compatible ou non classée, grandeur composée, négation |

Le lot vise les contradictions internes, jamais la vérité scientifique de la réponse officielle. Le seuil de 15 caractères n'est utilisé que pour la répétition de question (exp-005). Une explication courte peut suffire ; exp-007 est un conseil non bloquant sur une liste fermée de confirmations vides (pas un détecteur général de phrases trop courtes). `exp-009` est volontairement étroit : la proximité lexicale ne suffit pas à prouver le hors-sujet. Aucun seuil arbitraire de similarité ne transforme une inconnue en erreur.

## Intégration proposée
- `src/sqlq.js` reste la source unique. Les dix prédicats sont enregistrés dans `SQLQ_STRUCT_`; toutes les exceptions dans `SQLQ_EXCEPTIONS_`. Calcul `sqlqExp_` une fois sur l'objet éphémère, sans conservation. Aucun code exécuté depuis JSON.
- Réutiliser `sqlqN5_`, `sqlqClasse5_`, `sqlqRationnel_`, `sqlqMesure6_`, `sqlqDim6_`, `sqlqEgal6_`, `sqlqAlias6_`, `SQLQ_SYN6_`, `SQLQ_FORME6_`, `sqlqLangue_` du moteur lu. `sqlqMesure6_` exploite `SQLQ_U6_` : facteurs exacts, casse respectée, pas de chiffres groupés, unités composées inconnues. `1 L` et `1 dm³` égaux, ne pas signaler une conversion mathématiquement correcte même si la conversion n'est pas détaillée. Comparaison exacte par produits croisés BigInt. Aucun nombre approché interprété comme exact.
- Pour les exp-001/002/003/008, une assertion de résultat doit être l'explication entière, pas un fragment d'une réfutation. Ne pas chercher simplement un mauvais choix dans le texte. Les labels sont « La (bonne) réponse est », « La réponse correcte est », « Le résultat est/vaut », « La valeur est/vaut ». La présence de termes inconnus ou d'une condition dans la cible mène à l'abstention via les analyseurs fermés. `exp-003` prime sur exp-001/002/008 lorsqu'il décrit la même contradiction. `exp-010` prime sur exp-003/001/002/008. Les autres alertes restent indépendantes.
- `pq` : ne jamais examiner `q.pq`, ni concaténer les chaînes `faux~pourquoi` dans `p.explanation`. Les deux cas `pq-*` vérifient que le vrai parseur sépare les réfutations de l'explication générale. `D/R` : exclusion via `genere`, vérifier la génération effective avant le contrôle (pas une réussite si rien n'est créé).
- `coh-008` : déjà présent, explication = réponse. Le code s'abstient sur ce cas pour exp-005/006/007; pas de nouveau constat redondant, ni de faux `deja: normaliserQuestion_`. Pour tout chevauchement réellement observé, conserver coh-008 et marquer le nouveau constat doublon/deja suivant les conventions existantes ; ne pas compter deux fois. Les règles `dis-018` et `exp-010` peuvent toutes deux se déclencher : l'une signale l'équivalence de propositions, l'autre la dimension de la question, donc deux défauts distincts. Aucune modification du lot 006.
- Pour l'extrait des constats exp-001 à 009, préférer `p.explanation` (60 caractères) plutôt que `p.question` quand le champ structuré le permet ; exp-010 conserve la question. Ne pas ajouter de champ non contractuel au JSON des règles.
- `tests-007.json` est vide volontairement, toutes les règles sont structurées. `tests-structures-007.json` : les attendus portent sur les seuls ids exp-* et incluent les propositions info. `corpus-007.json` : attendu = review/block du lot 007 uniquement, conforme au contrat ; les infos exp-007 et exp-009 sont vérifiées dans les tests structurés. Contrôler les anciennes alertes séparément. Comme dans les précédents lots, chaque ligne du corpus est testée dans un quiz indépendant avec des questions de bourrage distinctes. Ne jamais agréger les 120 lignes en un quiz avec une seule matière.

## Recette locale exécutée
- 115/115 tests structurés dans Node.js avec le code de référence ci-dessous et un fixture des fonctions existantes (interfaces et tables lues sur main, reproduites localement).
- 116/116 lignes Q/V/S/N du corpus conformes avec un adaptateur local simplifié, y compris les deux lignes `pq`. Les 4 lignes D/R ne sont pas simulées. Ce n'est pas la recette avec `lireFormatLignes_` / `normaliserQuestion_` ni le build officiel.
- Corpus : 120 lignes, 33 avec alerte review attendue, 87 sans alerte review attendue (certaines peuvent avoir une proposition info). 10 règles, chacune possède au moins 3 positifs et 3 négatifs. Aucun doublon d'identifiant avec les lots locaux précédents.
- Claude : exécuter le vrai build, tests structurés, corpus 007, corpus 001–006, bibliothèque, sondes SQKE, D/R effectivement générés, `node tests/test.mjs`, budget 50 ms/100 questions. Mesurer les faux positifs et erreurs manquées, ne pas modifier la correction des élèves ni les exercices. Préparer RETOUR-CLAUDE-SQLQ-007.md et DEMANDE-SQLQ-008.md.

| Règle | Tests | Déclencheurs | Contre-exemples |
|---|---:|---:|---:|
| exp-001 | 12 | 3 | 9 |
| exp-002 | 11 | 4 | 7 |
| exp-003 | 11 | 4 | 7 |
| exp-004 | 12 | 4 | 8 |
| exp-005 | 10 | 4 | 6 |
| exp-006 | 12 | 5 | 7 |
| exp-007 | 10 | 4 | 6 |
| exp-008 | 15 | 5 | 10 |
| exp-009 | 10 | 4 | 6 |
| exp-010 | 12 | 5 | 7 |

## Réserves à arbitrer
1. La première réponse S n'est pas nécessairement la seule réponse acceptable ; aucune contradiction S n'est jugée par valeur ou catégorie. N : dimension incompatible seulement, aucune contradiction de valeur tant que la tolérance n'est pas exposée. Ne pas changer le contrat pour cette seule livraison.
2. Lexiques limités, pas de paraphrase, de synonymie générale, de recherche d'implication, d'analyse des unités composées, de calcul symbolique ou de validation des explications longues. L'absence d'alerte n'est pas une validation. Les chiffres groupés restent inconnus. La négation est une exclusion prudente des comparaisons de réponses, pas une faute. Le français V/F peut être un exercice volontaire sur un énoncé erroné, donc exclu.
3. Les explications facultatives vides et la sentinelle `x` des recettes historiques ne sont pas signalées. Les véritables quiz peuvent justifier un futur contrôle explicite du manque d'explication après décision de Yan. Les formules creuses sont des constats de qualité, pas de vérité.
4. Question sans mots communs : ne pas généraliser exp-009. Tester les explications par pronoms, reformulations, domaines interdisciplinaires. La présence d'un autre lieu dans une explication peut être légitime si le texte le réfute ou le compare.
5. L'écriture sur GitHub n'a pas été possible : création de la branche bloquée par le contrôle de sécurité du connecteur. Archive de secours à déposer par Yan, sans PR créée. Aucun autre dossier du dépôt n'a été modifié.

## Implémentation de référence (JavaScript statique)

```js
/* SQLQ-007 — référence statique. Dépend uniquement des fonctions du moteur main.
   Licence CC BY-NC 4.0, SoccaQuiz (leian). Observation seulement. */
var SQLQ_IDS7_ = ['exp-001','exp-002','exp-003','exp-004','exp-005','exp-006','exp-007','exp-008','exp-009','exp-010'];
function sqlqHors007_(p) {
  var q = String(p.question || ''), e = String(p.explanation || '');
  return ['Q','V','S','N'].indexOf(p.type) < 0 || !p.matiere || p.genere || p.support || p.contexte === 'inconnu' || sqlqLangue_(p) ||
    (p.type === 'V' && p.matiere === 'francais') || q.length > 2000 || e.length > 2000 ||
    /[«»“”"`\[\]*]/.test(q + e) || /\b(?:citation|titre|roman|film|traduction|traduis|orthographe|homonyme|faute|grammatical|corrige|mot ecrit)\b/.test(sqlqN5_(q));
}
function sqlqPhrase7_(s) { return String(s == null ? '' : s).normalize('NFC').trim().replace(/[’‘ʼ]/g,"'").replace(/\s+/g,' '); }
function sqlqFin7_(s) { return sqlqPhrase7_(s).replace(/[.!?]$/, '').trim(); }
// Aucune approximation, aucune égalité de mots inconnus déduite par similarité.
var SQLQ_LABEL7_ = /^(?:la bonne réponse|la réponse correcte|la réponse|le résultat|la valeur)\s+(?:est|vaut)\s+(.+)$/iu;
var SQLQ_LEXASS7_ = [
 ['geographie', /^quelle (?:est la capitale|ville est la capitale)\b/, /^(?:la capitale|la ville) est (.+)$/i, 'ville'],
 ['geographie', /^quel pays\b/, /^le pays est (.+)$/i, 'pays'],
 ['sciences', /^quel animal\b/, /^l'animal est (.+)$/i, 'animal'],
 ['sciences', /^(?:quel vegetal|quelle plante|quel arbre)\b/, /^(?:le végétal|la plante|l'arbre) est (.+)$/iu, 'vegetal'],
 ['sciences', /^quel organe (?:du corps humain|humain)\b/, /^l'organe est (.+)$/i, 'organe'],
 ['sciences', /^quel organite\b/, /^l'organite est (.+)$/i, 'organite']
];
var SQLQ_CREUX7_ = /^(?:voir (?:la lecon|le cours|le corrig[eé])|verifie les propositions|relis la question|bonne reponse|reponse correcte|c'est comme ca|a completer|explication a venir)$/;
var SQLQ_BREF7_ = /^(?:bien sur|tout a fait|effectivement|exactement|c'est exact|c'est correct|c'est juste|c'est evident)$/;
// Diagnostic de décalage lexical, non preuve de hors-sujet. Seuls domaines manifestement distincts et patrons fermés.
var SQLQ_STOP7_ = new Set('quelle quel quelles quels comment pourquoi combien est sont dans pour avec cette celui celle quel les des une ainsi alors car donc parce comme reponse correcte resultat valeur mesure question explique permet contient possede'.split(' '));
function sqlqMots7_(s) { return sqlqN5_(s).split(/[^\p{L}]+/u).filter(function(w){return w.length >= 4 && !SQLQ_STOP7_.has(w);}); }
function sqlqExp_(p) {
 if (p._exp7) return p._exp7;
 var o = p._exp7 = Object.create(null);
 if (sqlqHors007_(p)) return o;
 var q = sqlqN5_(p.question), a = sqlqFin7_(p.answer), e = sqlqFin7_(p.explanation), en = sqlqN5_(e), m = p.matiere;
 if (!a || a.length > 2000) return o;
 var choices = p.type === 'Q' && Array.isArray(p.choices) && p.choices.length >= 2 && p.choices.length <= 20 && p.choices.indexOf(p.answer) >= 0 ? p.choices : [];
 var neg = /\b(?:sauf|except[eé]|contraire|pas|ni|ne|non)\b/.test(q) || /\bn'/.test(q);
 var multi = (q.match(/\?/g)||[]).length > 1 || /\b(?:puis|ensuite|justifie|explique)\b/.test(q);
 var approximation = /\b(?:environ|approximati(?:f|ve|on)|approchee?|arrondi|estime|estimation|precision|tolerance)\b/.test(q);
 var form = p.form === 'imposee' || SQLQ_FORME6_.test(q) || /\b(?:en (?:mm|cm|dm|m|km|g|kg|mg|t|s|min|h|l|ml|cl|dl|metres?|centimetres?|kilogrammes?|litres?|secondes?|minutes?|heures?)|convertis)\b/.test(q);
 var rawA = p.type === 'N' && p.unit ? String(p.answer).trim() + ' ' + String(p.unit).trim() : a;
 var ma = sqlqMesure6_(rawA), ra = sqlqRationnel_(a), cl = sqlqClasse5_(a);
 // N : la tolérance n'est pas exposée par l'adaptateur v1 ; aucune contradiction de valeur N.
 // Le repère de dimension ne se fonde que sur des unités effectivement présentes dans tous les choix Q.
 var d = q.match(/^(?:quelle (?:est la |est l')?(longueur|masse|duree|contenance|aire|distance)|(?:quel (?:est le )?volume))\b/);
 if (m === 'maths' && choices.length && d && !neg && !/\b(?:volumique|surfacique|composee?|derivee?|par unite|par litre|par metre|par seconde)\b/.test(q)) {
   var dim = d[1] === 'distance' ? 'longueur' : sqlqDim6_(d[1] || 'volume');
   var measures = choices.map(sqlqMesure6_);
   if (measures.every(function(x){return x && x.dim !== dim;})) o['exp-010'] = true;
 }
 if (!e || e === 'x') return o; // explication facultative / sentinelle des recettes historiques
 // Répétition exacte de la consigne, hors répétition de la réponse déjà traitée par coh-008.
 var sameAnswer = sqlqN5_(a) === en;
 if (!sameAnswer && sqlqN5_(sqlqFin7_(p.question)) === en && e.length >= 15) o['exp-005'] = true;
 if (!sameAnswer && SQLQ_CREUX7_.test(en)) o['exp-006'] = true;
 if (!sameAnswer && SQLQ_BREF7_.test(en)) o['exp-007'] = true;
 if (p.type === 'V') {
   if (/^(?:c'est |cela est |cette affirmation est |l'affirmation est )(?:vrai|vraie|faux|fausse)$/.test(en)) {
     var polarity = /(?:vrai|vraie)$/.test(en);
     if ((sqlqN5_(a) === 'vrai' && !polarity) || (sqlqN5_(a) === 'faux' && polarity)) o['exp-004'] = true;
   }
   return o;
 }
 if (neg || multi) return o; // ne pas interpréter une question négative, restrictive ou à exception
 var lab = e.match(SQLQ_LABEL7_), target = lab ? lab[1].trim() : null;
 var named = /^(?:la bonne reponse|la reponse correcte)\s+(?:est|vaut)\s+/.test(en);
 // Cas Q : désignation explicite d'un autre choix textuellement présent, pas une décision de vérité.
 // Ne pas confondre deux formulations équivalentes ; les égalités sont laissées à coh/dis.
 if (named && choices.length && target && !form && !approximation && !o['exp-010']) {
   var t = sqlqN5_(target), knownChoice = choices.some(function(x){return x !== p.answer && sqlqN5_(sqlqFin7_(x)) === t;});
   var tc = sqlqClasse5_(target), tm = sqlqMesure6_(target), tr = sqlqRationnel_(target);
   var eqSyn = m === 'sciences' && /\b(?:sang|sanguine?|cellule sanguine)\b/.test(q) && SQLQ_SYN6_.some(function(pr){return pr.indexOf(sqlqAlias6_(a)) >= 0 && pr.indexOf(sqlqAlias6_(target)) >= 0;});
   // Uniquement des valeurs exactes distinctes de même nature ou des termes connus distincts de même catégorie.
   // Les expressions algébriques et termes inconnus peuvent être synonymes : abstention.
   if (knownChoice && t !== sqlqN5_(a) && !eqSyn && ((ra && tr && !p.unit && !sqlqEgal6_(ra,tr)) ||
     (ma && tm && ma.dim === tm.dim && !sqlqEgal6_(ma.r,tm.r)) || (cl && tc === cl && ['ville','pays','animal','vegetal','organe','organite'].indexOf(cl) >= 0))) o['exp-003'] = true;
 }
 // S : l'adaptateur ne donne que la première variante ; ne pas juger les contradictions S.
 if (!o['exp-003'] && !o['exp-010'] && target && m === 'maths') {
   var re = sqlqRationnel_(target), me = sqlqMesure6_(target);
   if (p.type === 'Q' && !form && !approximation && /^(?:calcule|combien|que vaut|quel nombre|quelle valeur)\b/.test(q) && ra && re && !ma && !p.unit && !sqlqEgal6_(ra,re)) o['exp-001'] = true;
   if (ma && me && ['Q','N'].indexOf(p.type) >= 0 && ma.dim !== me.dim) o['exp-008'] = true;
   if (p.type === 'Q' && ma && me && !approximation && ma.dim === me.dim && !sqlqEgal6_(ma.r,me.r)) o['exp-008'] = true;
 }
 if (p.type === 'Q' && !o['exp-003'] && !form && !o['exp-010']) {
   SQLQ_LEXASS7_.forEach(function(t){
     if (m !== t[0] || !t[1].test(q) || cl !== t[3]) return;
     var match = e.match(t[2]), v = target || (match && match[1]);
     if (v && sqlqClasse5_(v) === cl && sqlqAlias6_(v) !== sqlqAlias6_(a)) o['exp-002'] = true;
   });
 }
 // Aucune alerte générique « pas de mots communs ». Un indice de hors-sujet info uniquement,
 // avec deux lexiques manifestement disjoints et une assertion explicite d'un autre domaine.
 if (p.type === 'Q' && m === 'sciences' && /^quel (?:organe (?:du corps humain|humain)|organite)\b/.test(q) && ['organe','organite'].indexOf(cl) >= 0 &&
   /^la capitale (?:de |du |des |d').+ est .+$/.test(en) && e.length >= 25) {
   var capital = en.match(/ est (.+)$/), common = new Set(sqlqMots7_(p.question + ' ' + a));
   if (capital && sqlqClasse5_(capital[1]) === 'ville' && sqlqMots7_(e).length >= 3 && !sqlqMots7_(e).some(function(w){return common.has(w);})) o['exp-009'] = true;
 }
 return o;
}
SQLQ_IDS7_.forEach(function(id){
 SQLQ_STRUCT_[id] = function(p){return !!sqlqExp_(p)[id];};
 SQLQ_EXCEPTIONS_[id] = sqlqHors007_;
});
```
