# SQLQ-003 — Accords grammaticaux ciblés

Contrat SQLQ v1, observation seule. Licence des formulations, lexiques et corpus originaux : CC BY-NC 4.0, attribution SoccaQuiz (leian). Aucun dictionnaire externe, aucune dépendance réseau, aucun appel IA. Ne pas publier sans validation de Yannick.

## Périmètre et intégration

Le retour SQLQ-002 annonce 48 règles acceptées, 65 cas du corpus sans faux positif ni oubli pour les nouvelles règles et 2,5 ms pour 100 questions. Ces chiffres sont rapportés par Claude, pas remesurés ici. La branche `sqlq-lot-002` a été consultée : `sqlqInspecter_` passe l'objet original aux fonctions structurées et les exclusions sont désormais effectives pour celles-ci ; `sqlqAdapter_` fournit bien `type`, `question`, `answer`, `matiere`, `support`, `genere`.

8 nouvelles règles `agr-001` à `agr-008`, toutes review/action none. Aucun changement de correction élève, aucun blocage, aucune réécriture. `tests-003.json` est vide car aucune règle regex déclarative. Les expressions régulières ci-dessous appartiennent au code statique, non aux données. Les tests de corpus comparent seulement les ids agr du lot ; conserver séparément les constats 001/002. Les cas synthétiques ne sont pas un échantillon représentatif ; certains distracteurs génériques servent à isoler l'accord et ne constituent pas des modèles pédagogiques.

### Règles et limites

| ID | Condition fermée | Abstention |
|---|---|---|
| agr-001 | Q, début quel/quelle/quels/quelles + est/sont + article + nom connu ; genre incompatible | l’ élidé, nom épicène, nom absent du lexique, coordination non analysée |
| agr-002 | même construction, nombre incompatible entre interrogatif, copule, article et nom | nom inconnu, pluriel invariable, accord complexe |
| agr-003 | début combien de + nom comptable singulier listé, suivi immédiatement d'un verbe de quantité ou fin interrogative | masses, temps, noms inconnus, expressions complexes ; l'élision n'est pas corrigée automatiquement |
| agr-004 | sujet pluriel simple listé + est | collectifs, coordination, complément du nom, inversion, homographes hors lexique |
| agr-005 | même sujet + a | idem |
| agr-006 | même sujet + fait | idem |
| agr-007 | sujet simple avec genre et nombre connus + est/sont + forme participiale listée | épicènes, auxiliaire avoir, verbes pronominaux, formes inconnues, accords complexes |
| agr-008 | quel directement suivi d'un nom connu ; réponse Q/S commençant par un déterminant non élidé cohérent et le même nom au même nombre | jamais d'accord déduit du sexe ou du genre du référent : « Quel animal ? — La baleine » est correct. Ne pas appliquer à « Quel est le nom… » ; aucun accord général question/réponse |

Le lexique contient uniquement des couples singulier/pluriel ; élève est épicène et sert seulement au contrôle du nombre. Les noms invariables et les collectifs sont exclus. Les marques de titre, citation, métalangage, traduction et correction grammaticale sont des exceptions conservatrices. Une œuvre non signalée et non citée ou un exercice de grammaire implicitement métalinguistique reste un risque de faux positif. Les règles ne constituent pas une analyse syntaxique complète ; elles ne vérifient pas les faits ni la qualité des distracteurs. Le cas agr-008 ne couvre volontairement qu'un sous-ensemble sûr de la cible 5 : le genre d'une réponse différente ne détermine pas celui de l'interrogatif.

### Exclusions à enregistrer dans SQLQ_EXCEPTIONS_

Appliquer `hors003` à tous les ids, sur la question originale avant masquage. Conserver les protections existantes ; ne pas évaluer une citation ou un mot étranger. Exclure matières de langue, contexte absent, supports, objets fabriqués D/R, marqueurs protégés, titres explicites, métalangage. La reconnaissance des langues dans cette référence est une liste indicative de libellés ; Claude doit la remplacer/compléter par la liste officielle des matières de SoccaQuiz. Pour les V/F, vérifier particulièrement les exercices qui demandent de juger la grammaticalité : si le contexte n'est pas suffisamment établi, s'abstenir. Les formules seules ne sont pas corrigées ; les prédicats sont ancrés sur une construction de prose et ne touchent jamais au texte.

### Intégration proposée

Enregistrer les huit prédicats par identifiant dans `SQLQ_STRUCT_`. Une seule analyse par question est préférable (calcul local dans `sqlqInspecter_` ou cache éphémère limité à cet appel, sans persistance des données). Par exemple, chaque prédicat vérifie `analyse003(p).includes(id)` ; optimiser seulement après recette. Ne pas importer le bloc comme une chaîne exécutée. Le code ci-dessous est une référence à intégrer statiquement dans `src/sqlq.js`, pas un nouveau moteur concurrent. Vérifier la compatibilité des expressions Unicode avec le runtime Apps Script. Le préfixe `agr` ne recouvre pas les ids précédents.

## Recette réalisée localement

76 cas structurés exécutés sous Node.js avec l'implémentation autonome ci-dessous : 76 conformes. Ils incluent au moins trois positifs et trois négatifs par règle et des tests croisés de support, langues, objets générés, formats N/S/V et double constat. Corpus : 76 lignes, 30 avec nouveaux constats attendus et 46 sans nouveau constat. Le vrai parseur, l'adaptateur, les objets réellement fabriqués D/R, le build strict, la bibliothèque et la suite SQKE n'ont pas été rejoués localement. Un cas refusé par le parseur ou un D/R qui ne fabrique aucune question doit compter comme un échec, pas comme une absence d'alerte. D/R : vérifier tous les objets fabriqués, et non le seul premier. Rejouer les tests des lots 001 et 002 ainsi que `node tests/test.mjs` ; ne pas confondre 0 faux positif sur corpus synthétique et fiabilité générale. Objectif de durée inchangé : moins de 50 ms pour 100 questions. Aucun changement GitHub.

## Implémentation de référence (JavaScript statique, sans eval)

```js
// Référence autonome, sans dépendance ni eval. Entrée : objet original de l'adaptateur.
const NOMS003 = {
  m: [['organe','organes'],['verbe','verbes'],['triangle','triangles'],['côté','côtés'],['sommet','sommets'],['angle','angles'],['nombre','nombres'],['fleuve','fleuves'],['paysage','paysages'],['résultat','résultats'],['segment','segments'],['cercle','cercles'],['rectangle','rectangles'],['cube','cubes'],['mot','mots'],['élève','élèves'],['document','documents'],['exercice','exercices'],['animal','animaux']],
  f: [['capitale','capitales'],['planète','planètes'],['cellule','cellules'],['racine','racines'],['patte','pattes'],['roue','roues'],['arête','arêtes'],['fraction','fractions'],['figure','figures'],['phrase','phrases'],['date','dates'],['guerre','guerres'],['révolution','révolutions'],['réponse','réponses'],['expérience','expériences'],['plante','plantes'],['étoile','étoiles'],['feuille','feuilles'],['fleur','fleurs'],['mesure','mesures'],['unité','unités'],['solution','solutions'],['question','questions'],['classe','classes'],['porte','portes'],['séance','séances'],['bataille','batailles']]
};
// élève est épicène : seulement nombre, jamais genre. animal est grammaticalement masculin.
const L003 = new Map();
for(const [g,pairs] of Object.entries(NOMS003)) for(const [s,p] of pairs){ L003.set(s,{g:s==='élève'?null:g,n:'s',lemma:s}); L003.set(p,{g:s==='élève'?null:g,n:'p',lemma:s}); }
const COMPT003 = new Set(['patte','roue','sommet','arête','angle','côté','segment','triangle','cellule','étoile','fleur','feuille','organe','verbe']);
const PART003 = new Set(['terminé','commencé','achevé','fermé','ouvert','préparé','installé','construit','détruit','organisé','rangé']);
const FORM003 = {quel:['m','s'],quelle:['f','s'],quels:['m','p'],quelles:['f','p']};
const DET003 = {le:['m','s'],la:['f','s'],un:['m','s'],une:['f','s'],les:[null,'p'],des:[null,'p'],ces:[null,'p'],ce:['m','s'],cette:['f','s']};
const LANG003 = /anglais|espagnol|allemand|italien|portugais|latin|grec|langue|chinois|arabe|japonais|russe|français langue|fle|english/i;
const norm003 = s=>String(s??'').normalize('NFC').trim().toLowerCase().replace(/\s+/gu,' ').replace(/’/g,"'");
function hors003(p){
  const q=String(p.question??'');
  return !['Q','S','N','V'].includes(p.type)||p.genere||p.support||!p.matiere||LANG003.test(p.matiere)||/[«»“”"`\[\]*]/u.test(q)||/\b(?:titre|ouvrage|roman|album|film|chanson|citation|expression|traduis|traduction|orthographe|faute|erreur|corrige|correctement|accord|grammatical|mot écrit)\b/iu.test(q);
}
function analyse003(p){
  if(hors003(p))return [];
  const q=norm003(p.question), a=norm003(p.answer), out=[];
  // copule au début, article et nom immédiatement adjacents, pas de déduction sur le référent.
  let m=q.match(/^(quel|quelle|quels|quelles) (est|sont) (le|la|les|un|une|des|ce|cette|ces) ([\p{L}]+)(?= |[?.!,;:]|$)/u);
  if(m&&p.type==='Q'){
    const f=FORM003[m[1]],d=DET003[m[3]],n=L003.get(m[4]);
    if(n){if(n.g&&((f[0]!==n.g)||(d[0]&&d[0]!==n.g)))out.push('agr-001');
      if(f[1]!==n.n||d[1]!==n.n||(m[2]==='est'?'s':'p')!==n.n)out.push('agr-002');}
  }
  m=q.match(/^combien de ([\p{L}]+)(?= (?:a|ont|possède|possèdent|compte|comptent|contient|contiennent|y a-t-il|faut-il|peut-on|doit-on)\b|\s*\?$)/u);
  if(m&&COMPT003.has(m[1]))out.push('agr-003');
  // Sujet simple et verbe immédiatement adjacent ; pas de groupes coordonnés/collectifs.
  m=q.match(/^(?:pourquoi |comment )?(les|des|ces) ([\p{L}]+) (est|a|fait)(?= |[?.!,;:]|$)/u);
  if(m&&L003.get(m[2])?.n==='p')out.push(({est:'agr-004',a:'agr-005',fait:'agr-006'})[m[3]]);
  // Participe : formes listées seulement, sujet et auxiliaire immédiatement adjacents.
  m=q.match(/^(?:pourquoi |comment )?(le|la|les|ce|cette|ces) ([\p{L}]+) (est|sont) ([\p{L}]+)(?= |[?.!,;:]|$)/u);
  if(m){const d=DET003[m[1]],n=L003.get(m[2]); if(n?.g&&d[1]===n.n&&(!d[0]||d[0]===n.g)&&(m[3]==='est'?'s':'p')===n.n){
    const w=m[4];for(const base of PART003){const forms=[base,base+'e',base+'s',base+'es']; if(forms.includes(w)){const target=base+(n.g==='f'?'e':'')+(n.n==='p'?'s':'');if(w!==target)out.push('agr-007');break;}}
  }}
  // Accord direct de quel avec SON nom, corroboré par le même nom en tête de la réponse.
  // Jamais d'accord de quel avec le genre d'un référent différent (animal/baleine).
  m=q.match(/^(quel|quelle|quels|quelles) ([\p{L}]+)(?= |[?.!,;:]|$)/u);
  const r=a.match(/^(le|la|les|un|une|des) ([\p{L}]+)(?= |[?.!,;:]|$)/u);
  if(m&&r&&['Q','S'].includes(p.type)){const n=L003.get(m[2]),rn=L003.get(r[2]),d=DET003[r[1]],f=FORM003[m[1]];
    if(n?.g&&rn&&n.lemma===rn.lemma&&n.n===rn.n&&d[1]===rn.n&&(!d[0]||d[0]===rn.g)&&(f[0]!==n.g||f[1]!==n.n))out.push('agr-008');}
  return out;
}
```

## Retour attendu de Claude

- Validation des 56 règles cumulées au build, 76 tests structurés 003, 76 lignes du corpus 003, résultats séparés des anciens ids.
- Contrôle des faux positifs, notamment titres, collectifs, épicènes, exercices de grammaire, matières de langue et supports.
- Vérification des objets D et R réellement fabriqués et des cas refusés à la création.
- Temps d'analyse et non-régression complète, bibliothèque et SQKE compris.
- RETOUR-CLAUDE-SQLQ-003.md et DEMANDE-SQLQ-004.md (ambiguïtés et négations, à haute précision).
- Maintenir observation seule. Les décisions d'affichage et de traitement de typ-006 restent à Yannick.
