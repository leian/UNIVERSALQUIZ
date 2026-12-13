# SQGE-009 v0.9 — Espaces des milliers dans les conversions

SoccaQuiz (leian), CC BY-NC 4.0. Base main 4eadecd. Livraison candidate limitée au dossier d’échange. La v0.7 est déjà appelée par la page Ajouter et l’entraînement facultatif sur cette base. Ce lot ne modifie aucun de ces parcours.

## Résultat de la comparaison

Sur les 2 333 lignes des 1 260 cas historiques régénérés, **353 lignes changent** (187 Q et 166 N, 286 lignes distinctes). Les 353 explications changent, dont 241 avec modification de la consigne et 112 avec modification de la seule explication. Sur les 641 conversions, 288 sont identiques. Les 1 692 lignes des neuf autres modèles restent identiques. Le comptage exclut les métadonnées de version et les nouveaux tests.

Le formateur local de la v0.7 a été déplacé dans sqgeMilliers_ pour être partagé par les vérifications de R et les conversions. Aucune duplication de calcul. Comparaison exacte des catalogues et schémas après substitution des seuls numéros de version. Les champs de réponse, les unités, les paramètres et les distracteurs sont identiques. L’oracle indépendant recompose les groupes par division entière et refuse les séparateurs erronés.

## Mesures et contrôles

- 1 270 cas sur 1 270 réussis. Les dix ajouts couvrent cinq départs en Q et N, classe 6e, dix exercices par série. Graines 1, 239, 452, 476 et 153 pour 1 600 mm, 104 m, 1 000 cm, 12 000 mm et 100 cm. L’oracle valide les 2 433 lignes et refuse dix pièges de format ou d’unité.
- Domaine complet contrôlé en Q et N, graines 0 à 479. Chaque format conserve 480 consignes distinctes, dont 336 avec un regroupement dans la question ou l’explication.
- Recette 008 rejouée sur 44 couples modèle/classe × 300 graines × 5 QCM. Sur 66 000 QCM, 2 808 lignes ne diffèrent que par la typographie. Aucun écart sur les 44 lignes de mesures et les 16 lignes par sens. Aucun seuil manqué. Maximum hors moitié 52,53 %. L’option A de la moitié est conservée.
- Échantillon 008 régénéré sur les 220 lignes. Le décompte vérifié est **8 lignes modifiées**, contre 13 annoncées dans le retour 008. Trois consignes et huit explications changent. La ligne avec 80 cm et le distracteur 8000 reste intacte. Aucune autre différence.
- Recette 007, sections 10 à 12, avec le vrai adaptateur ligneMaths de la page pour ajouter exp= aux QCM. Les 90 séries de dix donnent chacune dix questions jouables, aucun avertissement et aucun constat SQLQ. Aucun signalement SQKE sur les demandes candidates. Correction conforme sur 60 questions avec unité.
- Cas témoin N, graine 1. Le parseur conserve « Convertis 1 600 mm en cm. », la valeur 160, la tolérance 0 et l’unité cm. MoteurQuiz.comparer et bonneNombreN acceptent « 160 », « 160 cm », « 160cm » et refusent « 160 mm ».

## Reproduction pour Claude

Depuis la racine, lancer `node construire.mjs` sur la base v0.7. Exécuter le bloc ci-dessous avec `node --input-type=module`. Il vérifie les lignes historiques et les 66 000 sorties avant toute normalisation. La recette 008 peut ensuite mesurer ces mêmes données avec son lecteur d’origine, les espaces introduites dans les seules conversions étant retirées pour ce lecteur après contrôle. Pour la recette 007, employer le catalogue, le schéma, l’oracle et les tests 009, version 9. Utiliser les lignes brutes v0.9 pour le parseur, SQLQ, SQKE et la correction, avec le champ nommé exp= du parcours parent pour Q.

```js
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const dir='echanges/sqge/SQGE-009-v0.9/';
const lire=p=>fs.readFileSync(p,'utf8');
const {oracle}=await import('./'+dir+'oracle-009.mjs');
const base=vm.createContext({});
vm.runInContext(lire('build/Code.gs'),base);
const neuf=vm.createContext({exerciceR_:base.exerciceR_});
vm.runInContext(lire(dir+'sqge-009.js')
  .replace('/*__SQGE_CATALOGUE__*/null',()=>lire(dir+'modeles-009.json').trim())
  .replace('/*__SQGE_SCHEMA__*/null',()=>lire(dir+'schema-modeles-009.json').trim())
  .replace('/*__SQGE_REFERENTIEL__*/null',()=>JSON.stringify(base.SQGE_INSTANTANE_.referentiel)),neuf);
const fmt=new Intl.NumberFormat('en-US');
function verifier(d) {
  const avant=JSON.parse(JSON.stringify(base.sqgeGenerer_(d)));
  const apres=neuf.sqgeGenerer_({...d,version:d.version===7?9:d.version});
  avant.instantane.catalogue='0.9';
  let n=0;
  for(const e of avant.exercices){
    e.version=9;
    const f=e.ligne.split('|');
    if(f[1].startsWith('Convertis ')){
      for(const i of [1,f.length-1]) f[i]=f[i].replace(/\d{4,}/g,x=>fmt.format(+x).replaceAll(',',' '));
    }
    if(f.join('|')!==e.ligne)n++;
    e.ligne=f.join('|');
    assert(oracle(e.ligne));
  }
  assert.equal(JSON.stringify(apres),JSON.stringify(avant));
  return n;
}
let historiques=0,mesures=0;
for(const t of JSON.parse(lire('connaissances/sqge/tests-007.json')))
  if(t.demande)historiques+=verifier(t.demande);
for(const m of base.SQGE_CATALOGUE_.modeles)for(const {classe} of m.classes)
  for(let graine=0;graine<300;graine++)
    mesures+=verifier({modele:m.id,version:7,classe,graine,format:'Q',nombre:5});
assert.deepEqual([historiques,mesures],[353,2808]);
console.log({historiques,mesures});
```

Lors de l’intégration, conserver l’échappement des barres obliques du build et adapter les assertions de version et les empreintes des recettes. Les chiffres ci-dessus portent exclusivement sur la base indiquée. Ne pas modifier le bloc R.
