# SQLQ-013 v1.0 — rapprochement avec SQKE

SoccaQuiz (leian), CC BY-NC 4.0. Base 260bac9. Observation seule, calcul local déterministe. Aucun changement de quiz, de correction, de référentiel ou de page parent.

## Bloc de remplacement du lot 013

Dans `src/sqlq.js`, remplacer les deux fonctions commençant à `function sqkFactCle12_` et s’arrêtant juste avant `function sqkIndex12_`. Ce bloc reprend intégralement `patrons-013.js`. Ne l’appliquer qu’une fois. La PR #134 le contient déjà.

```js
// SQLQ-013 — SoccaQuiz (leian), CC BY-NC 4.0.
// Unités sensibles à la casse. Ne pas rabattre « Mg » sur « mg ».
function sqkConversion13_(n, a, b) {
  var u = SQLQ_U6_[a], v = SQLQ_U6_[b];
  if (!Array.isArray(u) || !Array.isArray(v) || u[0] !== v[0] || a === b ||
      !sqlqRationnel_(n)) return null;
  return 'conv:' + n + ':' + a + '>' + b;
}
function sqkPart13_(t, n) {
  // Conserver la graphie : 1/2, 2/4 et 50 % ont des confusions distinctes.
  return sqlqRationnel_(t) && sqlqRationnel_(n) ? 'part:' + t + ':' + n : null;
}
function sqkPuissance13_(s) {
  var m = s.match(/^(\d+)([²³])$/);
  if (m) return 'puiss:' + m[1] + ':' + (m[2] === '²' ? 2 : 3);
  m = s.match(/^le (carre|cube) de (\d+)$/);
  return m ? 'puiss:' + m[2] + ':' + (m[1] === 'carre' ? 2 : 3) : null;
}
function sqkFait13_(texte) {
  var m = texte.trim().replace(/\s+/g,' ').match(/^(\d+(?:\/\d+)?) (\S+) correspond à (\d+(?:,\d+)?) (\S+)\.$/);
  if (m) {
    var cle = sqkConversion13_(m[1],m[2],m[4]);
    return cle ? {k:cle,u:m[4],r:m[3]} : null;
  }
  var s = sqkTexte12_(texte);
  m = s.match(/^(\d+(?:\/\d+| %)) de (\d+) vaut (\d+)\.$/);
  if (m) {
    var part = sqkPart13_(m[1],m[2]);
    return part ? {k:part,u:'',r:m[3]} : null;
  }
  m = s.match(/^(\d+[²³]|le (?:carre|cube) de \d+) (?:=|est) ([\d ]+)\.$/);
  return m ? {k:sqkPuissance13_(m[1]),u:'',r:m[2]} : null;
}
function sqkQuestion13_(texte) {
  var q = texte.trim().replace(/\s+/g,' ').replace(/[.?!]$/,'').trim();
  var m = q.match(/^[Cc]onvertis (\d+(?:\/\d+)?) (\S+) en (\S+)$/);
  if (m) return sqkConversion13_(m[1],m[2],m[3]);
  m = q.match(/^(?:[Cc]ombien de (\S+) dans|[Àà] combien de (\S+) correspond) (\d+(?:\/\d+)?) (\S+)$/);
  if (m) return sqkConversion13_(m[3],m[4],m[1] || m[2]);
  m = sqkTexte12_(q).match(/^quel est (le (?:carre|cube) de \d+)$/);
  if (m) return sqkPuissance13_(m[1]);
  m = sqkTexte12_(q).match(/^(?:que vaut|calcule|combien font) (.+)$/);
  if (!m) return null;
  var p = m[1].match(/^(\d+(?:\/\d+| %)) de (\d+)$/);
  return p ? sqkPart13_(p[1],p[2]) : sqkPuissance13_(m[1]);
}
function sqkFactCle12_(f){
  if(!f||f.matiere!=='maths'||typeof f.fait!=='string'||f.fait.length>200)return null;
  var s=sqkTexte12_(f.fait), m=s.match(/^(.+?)\s*=\s*(.+)\.$/), k;
  if(m&&(k=sqkExpr12_(m[1].trim())))return {k:k,u:'',r:m[2]};
  m=s.match(SQLQ_DB_RE12_);
  if(m){k=sqkRKey12_(sqkVal12_(m[2],''));if(k)return {k:(m[1]==='le double'?'double:':'moitie:')+k,u:'',r:m[3]};}
  m=s.match(/^un (angle plein|demi-tour) mesure (\d+)°\.$/);
  if(m)return {k:'angle:'+m[1],u:'°',r:m[2]};
  return sqkFait13_(f.fait);
}
function sqkQuestionCle12_(q){
  if(typeof q!=='string'||q.length>200)return null;
  var s=sqkTexte12_(q).replace(/[.!?]$/,'').trim(),m,k;
  m=s.match(/^(?:combien font|que vaut|calcule) (.+)$/);
  if(m&&(k=sqkExpr12_(m[1])))return k;
  m=s.match(SQLQ_DBQ_RE12_);
  if(m){k=sqkRKey12_(sqkVal12_(m[2],''));if(k)return (m[1]==='quel est le double'?'double:':'moitie:')+k;}
  m=s.match(/^combien de degres mesure un (angle plein|demi-tour)$/);
  return m?'angle:'+m[1]:sqkQuestion13_(q);
}
```

## Résultat

Sur 363 faits, 62 clés conservées et 42 nouvelles, soit 104 faits exploitables (28,7 %). Les trois règles sqk-001, sqk-002 et sqk-003 passent en version 2. Le total reste de 156 règles. Leurs niveaux de gravité et les formats Q, S et N ne changent pas.

| Famille | Ajout | Exemple de clé |
|---|---:|---|
| Conversions simples | 25 | conv:1:m>cm |
| Fractions d’un nombre | 3 | part:1/4:100 |
| Pourcentages | 9 | part:25 %:80 |
| Carrés | 3 | puiss:7:2 |
| Cubes | 2 | puiss:2:3 |

Les symboles d’unité gardent leur casse. Les deux unités doivent appartenir à la même dimension du registre SQLQ_U6_. Une conversion inverse doit avoir son propre fait. On lit la fraction avec sqlqRationnel_ et on garde sa forme écrite dans la clé pour préserver les confusions propres à chaque écriture. Les puissances positives entières utilisent ², ³ ou les mots carré et cube. Le contrôle historique de la moitié reste en place.

Chaque nouvelle clé est testée avec un second fait concurrent puis avec une exception. Les 84 essais bloquent la clé. Les données réelles ne présentent aucune collision nouvelle.

## Limites et sondes

Les 146 formulations positives identifient le même fait unique dans les deux moteurs. Sur 126 contre-exemples, 7 inversions identifient un autre fait concordant et 119 cas conduisent à une abstention du serveur. Parmi ces 119 cas, le navigateur conserve un candidat dans 12 questions ajoutant une longueur en cm à une fraction ou à un pourcentage. SQLQ ignore ces formulations pour ne pas étendre un fait sans unité. Aucune divergence de cible n’est admise pour une décision positive. Les listes et résultats individuels figurent dans sondes-013.json. La copie instrumentée observe la sélection des candidats, sans présumer de l’affichage d’une alerte.

Les 259 exclusions sont énumérées par identifiant dans audit-013.json, avec une catégorie indicative par priorité de motif. Exceptions 34, arrondis 5, autres correspondances 32, géométrie 57, numération et divisibilité 24, données et probabilités 6, autres expressions 38, autres formulations 63. Les arrondis, les V/F, les calculs à plusieurs opérateurs et la prose ouverte restent hors extension.

## Reproduction et intégration

Depuis la racine du dépôt, avec Node 22 ou supérieur, exécuter les commandes suivantes sur la base de départ.

~~~
node construire.mjs
node tests/test-sqlq.mjs
node echanges/sqlq/SQLQ-013-v1.0/recette-013.mjs
~~~

La recette applique en mémoire le bloc fourni à Code.gs, sélectionne les versions les plus récentes et compare les deux fichiers de mesure aux résultats recalculés. Elle rejoue 66 cas structurés du lot 012, les 52 nouveaux cas et 52 lignes de corpus avec le parseur réel. L’option --actualiser réécrit les deux fichiers de mesure pour une révision manuelle.

Pour intégrer, remplacer dans src/sqlq.js le bloc commençant par function sqkFactCle12_ et finissant juste avant function sqkIndex12_ par le contenu intégral de patrons-013.js. Garder sqkIndex12_ et ses protections. Copier les quatre fichiers JSON de règles, tests et corpus dans connaissances/sqlq/. Dans tests/test-sqlq.mjs, adapter les assertions de doublons aux trois v2, distinguer les 62 anciennes clés des 42 nouvelles et limiter les sondes historiques aux anciennes clés. Ajouter les contrôles du lot 013 sur le moteur intégré, sans appliquer deux fois le bloc. Ne pas modifier page-ajouter.html.
