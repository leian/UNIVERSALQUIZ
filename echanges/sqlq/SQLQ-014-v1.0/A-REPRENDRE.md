# SQLQ-014 v1.0 — Relecture de quiz

CC BY-NC 4.0 — SoccaQuiz (leian). Base main 1a86c9e. Proposition locale, déterministe, en observation seule. Aucune action sur les quiz, aucun refus, aucune correction, aucun déploiement. Même block reste un constat. Un mot inconnu ne constitue jamais une erreur de fond.

Le tableau annonce dix règles et contient onze lignes. Les onze sont fournies. Le lot 008 occupe num-001 à 004, donc num-005 reprend la première demande numérique, num-006 la seconde. Prochains identifiants vérifiés pour les trois autres familles. Aucun remplacement de règle existante.

## Patrons et limites

Le JSON fixe les formats et gravités. Les contrôles portent sur Q/V/S/N connus, sauf clq sur X complet. L et K exclus. Les exercices générés sont ignorés sauf les projections directes de D pour cut et def. Les quiz de langues restent examinés pour les indices de structure, notamment dates, longueur, audio et listes. Les formulations françaises sont recherchées telles quelles. Aucune traduction déduite.

- cut-001 cherche en fin de champ une suite minuscule de une ou deux lettres ou sans voyelle, après un autre mot. Liste blanche dans le bloc, sigles en capitales, chiffres, unités usuelles, lettres de points et plafond de troncature exclus. Liste non exhaustive. Ne traite pas la ligne FIN.
- def-001 compare après retrait de l’article initial, casse et apostrophes normalisées, avec frontière de mot. D arrive après génération. On reconnaît le QCM direct ou le V/F vrai, jamais le V/F faux. Une définition absente de ces projections reste invisible. Un fait peut donner deux constats sur deux exercices distincts.
- ans-001 compare une citation courte isolée ou introduite par une formule de réponse, ou le sujet de signifie / s’écrit, à toutes les variantes S. Abstention si liste absente, négation repérée, citation narrative ou forme déjà dans la question. Pour N, décimaux simples sans unité et hors tolérance connue. Une citation peut rester un exemple, à relire.
- ans-002 conseille le QCM si toutes les formes connues dépassent quatre mots ou trente caractères. Seuil strict, mots séparés par des espaces.
- dis-023 compare les multiensembles de mots et chiffres, accents conservés, ponctuation ordinaire neutralisée. Exclut calculs, signes mathématiques, décimaux et nombres seuls. Un ordre différent peut changer le sens.
- num-005 cherche un entier précédé de moins puis av. J.-C. dans les champs ou choix. num-006 demande de vérifier une quantité suivie de la moitié de, le double de ou autant que et d’un nom à majuscule. Aucun calcul de surface ni vérification historique.
- aud-001 cherche les amorces d’écoute et mentions explicites du mot entendu. Le contexte de l’observateur distingue dire des autres supports. Sans ce contexte, abstention sur support. Le normaliseur existant sansEcoute_ traite déjà certains cas en amont.
- clq-001 compare la cardinalité des cibles à une liste complète terminée par et, éventuellement précédée d’un libellé fermé. Chaque entrée distincte doit être identifiable dans le texte, une expression entre étoiles compte pour une cible. Abstention si prose libre ou groupe non identifiable. Ne vérifie pas une substitution à nombre constant.
- qst-008 recherche un mot entier commun de quatre lettres au moins, casse ignorée, accents conservés. Exclut langues, traduction, copie, reformulation de nom, mots outils des lots 006 et 007 complétés, mots communs à un distracteur. Indice lexical seulement.
- agr-010 vise Que désigne suivi d’un pluriel cité, Que devant voyelle et un impératif de politesse isolé pour au moins deux autres consignes familières dans le même quiz. Aucun accord en V/F de français. Le ton est calculé hors citations et sans données du profil.

## Recouvrements

- Donner priorité à dis-013 si le mot commun distingue déjà la bonne réponse. qst-008 s’efface alors. var-003 compare une variante à la consigne entière, qst-006 un distracteur à la consigne. Si même extrait, privilégier la règle historique à l’affichage.
- dis-006 et dis-018 à 020 comparent des quantités, dis-023 des mots. nat-001 à 009 contrôlent la nature de la réponse, sans contrôler un signe chronologique. Les tolérances num-001 à 004 restent indépendantes.
- agr-001 à 009 visent d’autres constructions. typ-006 relève l’apostrophe droite du modèle généré « c'est » même après correction du fait 1. Conserver cette alerte indépendante. typ-008 ne vise que le caractère de remplacement. clic-001 à 003 examinent les cibles elles-mêmes et non la liste explicative. En cas de redondance audio, garder le traitement historique et éviter un deuxième message.
- Aucun changement des règles sqk, du parseur, des modèles, de l’adaptateur ou de la page Ajouter. Pour le genre du profil et les rapprochements interquiz, une étude séparée nécessiterait validation de Yan avant toute extension.

## Bilan des 49 lignes

Numérotation continue dans l’ordre des trois tableaux, une ligne compte une fois, même avec plusieurs questions. Les lignes sont reconstituées, les détails absents du relevé sont illustratifs. Les cas salade et courge complètent le cas sucre à partir de la bibliothèque. Les suffixes avant et apres désignent les deux versions. Le champ suite ajoute les consignes nécessaires au ton.

- 10 lignes couvertes sur le défaut décrit — 1 coupure et circularité, 2 comparaison à vérifier, 4 permutations de date, 5 variante affichée, 7 décompte, 12 double signe, 13 coupure, 27 réponses longues, 33 pluriel, 35 élision. Le signal 4 ne juge pas les autres formats de date.
- 5 partielles — 6 et 38 absence de son avant normalisation seulement, sans jugement de traduction ou de devinette. 26 longueur sans idiomaticité. 48 Donnez sans distinction Europe/France. 49 indices lexicaux illustrés, sans garantie sur les neuf questions, ni contrôle de l’absurdité de Q27 ou de la seconde réponse correcte de Q6.
- 34 non couvertes — 3 Gilgamesh, 8 paroi, 14 appareil végétatif, 15 photosynthèse, 17 acier, 18 évaporation, 19 dissolution, 20 parenté, 22 chronologie, 23 formation de seventeen, 29 foyers (connaissances). 9 dénouement, 46 Barbe-Bleue, 47 ziggourat (cohérence interquiz). 10 matériaux, 11 Asie mineure, 28 classement, 44 temps de finis (ambiguïtés). 21 matrice et fourchette, 24 formulations anglaises, 25 salutations, 30 population, 31 codage (variantes non attestées par une citation). 16 schéma absent et distracteur, 32 Cendrillon, 34 gentil homme, 36 stockage, 37 mesure, 39 langue et couleur, 40 explication vide, 41 chiffre, 42 High knees, 45 dragon (sens ou style). 43 genre du profil.

## Intégration proposée

Charger regles-014.json avec les autres lots. Insérer le bloc après les lots précédents, avant sqlqInspecter_. Les cinq substitutions exactes du rejeu ci-dessous montrent l’insertion, le troisième argument facultatif du prédicat et de l’inspecteur, le calcul du ton une fois par quiz, la sélection de clq-001 dans R9 et la transmission du contexte local. Ne pas modifier sqlqAdapter_. Ne pas ajouter de drapeau global mutable.

```js
var SQLQ_IDS14_ = ['cut-001','def-001','ans-001','ans-002','dis-023','num-005','num-006','aud-001','clq-001','qst-008','agr-010'];
function sqlqTon14_(questions) {
  var tu=0, vous=0;
  (questions||[]).forEach(function(q){
    if (!q || q.g || q.r || !/^[QVSN]$/.test(SQLQ_FORMATS_[q.type]) || /[«“"]/.test(q.q)) return;
    if (/^(?:donne|cite|choisis|trouve|indique|écris|calcule)\b|\b(?:tu|toi|ton|tes)\b/i.test(q.q)) tu++;
    if (/^(?:donnez|citez|choisissez|trouvez|indiquez|écrivez|calculez)\b|\bvous\b/i.test(q.q)) vous++;
  });
  return tu>=2 && vous===1;
}
function sqlqLot14_(id,p,ctx) {
  var q=String(p.question||'').trim(), a=String(p.answer||'').trim(), e=String(p.explanation||'').trim();
  var norm=function(s){return String(s).toLowerCase().replace(/’/g,"'").trim().replace(/\s+/g,' ');};
  var article=function(s){return norm(s).replace(/^(?:(?:les?|la|une?|des|du) |l')/,'');};
  if (!p.matiere || (p.contexte==='inconnu' && p.type!=='X')) return false;
  var fields=[q,a,e], d;
  if (p.genere) {
    if (id!=='def-001' && id!=='cut-001') return false;
    d=p.type==='Q' && q.match(/^Que (?:désigne|veut dire) « (.+) » \?$/);
    if (!d && p.type==='V' && a==='Vrai') {
      d=q.match(/^(.+?), c'est (.+)\.$/) || q.match(/^« (.+?) » (?:désigne : (.+)|veut dire « (.+) »)\.$/);
      if (d) a=d[2]||d[3];
    }
    if (!d) return false;
    fields=[a,e];
  }
  if (id==='def-001') {
    if (!d || !article(d[1])) return false;
    var term=article(d[1]), def=article(a);
    return def===term || (def.startsWith(term) && /^[\s,.:;!?]/.test(def.slice(term.length)));
  }
  if (id==='cut-001') return fields.some(function(s){
    var m=s.length<SQLQ_MAX_ && s.match(/^(?=.*\p{L}\s).*\s(\p{Ll}+)[.!?…]*$/u);
    if (!m) return false;
    var w=m[1];
    if (/^(?:ç|a|à|y|ou|où|et|en|le|la|un|de|du|il|on|au|eu|ai|as|es|tu|je|me|te|se|ne|ce|ça|vu|va|sa|ma|ta|si|ni|or|là|lui|lu|pu|dû|su|us|os|an|in|of|to|is|it|be|he|we|do|by|at|am|my|no|up|go|so|if|été|né|bu|ri|lié|mi|ré|fa|ut|ah|oh|eh|ci|she|hi|ok|ex|etc|cf|vs|dr|st|kg|mg|g|m|km|cm|mm|dm|l|ml|cl|dl|h|ms|hz|kmh|x|z|π|sos|dvd|svp|sms|jr|av|jc|[ivxlcdm]+)$/.test(w)) return false;
    if (/(?:\d|variable|lettre|point|durée|temps|secondes?)\s+\p{Ll}+[.!?]*$/iu.test(s)) return false;
    return w.length<=2 || !/[aeiouyàâäéèêëîïôöùûüÿœæ]/.test(w);
  });
  if (id==='ans-002') return [a].concat(p.variants||[]).every(function(s){
    return s.trim().length>30 || norm(s).split(' ').length>4;
  });
  if (id==='ans-001') {
    if (!a || (p.type==='S' && (!Array.isArray(p.variants) || !p.variants.length)) || /(?:erreur|évite|incorrect|confondre|faux|ne .*pas|au lieu|contraire)/i.test(e)) return false;
    var m=e.match(/^(?:(?:réponse(?: attendue)?|on (?:écrit|dit|accepte)|la date|la réponse est|on peut aussi écrire)\s*:?\s*)?[«“"]([^»”"]{1,80})[»”"](?:[.!]?|\s+(?:signifie|s['’]écrit)\s+.+)$/i)
      || e.match(/^([\p{L}\d'-]+(?: [\p{L}\d'-]+){0,3}) (?:signifie|s['’]écrit) .+$/iu);
    if (!m || /[?!,;:]/.test(m[1].replace(/(\d),(\d)/g,'$1$2')) || m[1].split(' ').length>6) return false;
    var v=norm(m[1]);
    if (p.type==='N') {
      if (!/^-?\d+(?:[.,]\d+)?$/.test(v) || !/^-?\d+(?:[.,]\d+)?$/.test(a) || p.unit || p.tolerance==null) return false;
      var n=function(s){return Number(String(s).replace(',','.'));};
      return Math.abs(n(v)-n(a))>Math.abs(n(p.tolerance))+1e-10;
    }
    return !p.variants.concat(a).some(function(s){return norm(s)===v;}) && !norm(q).includes(v);
  }
  if (id==='dis-023') {
    var seen=new Set();
    return Array.isArray(p.choices) && p.choices.some(function(s){
      if (/[^\p{L}\p{N}\s’'.,!?;:«»“-]/u.test(s) || /[+−=×÷%/]|[-.,:]\s*\d/.test(s.replace(/,\s+(?=\d)/g,' '))) return false;
      var words=norm(s).match(/[\p{L}\p{N}]+/gu);
      if (!words || !/\p{L}/u.test(s)) return false;
      var k=words.sort().join(' ');
      if (seen.has(k)) return true;
      seen.add(k); return false;
    });
  }
  if (id==='num-005') return fields.concat(p.choices||[]).some(function(s){
    return /(?:^|[\s(«:])[-−]\s*[1-9]\d{0,5}\s+av\.?\s*J\.?\s*[-‑]?\s*C\.?(?!\p{L})/iu.test(s);
  });
  if (id==='num-006') return fields.some(function(s){
    return /\d(?:[.,]\d+)?(?:\s*(?:km²?|m²?|cm|ha|kg|%|habitants?|fois))?\s*,?\s*(?:soit\s+)?(?:la moitié de|le double de|autant que)\s+\p{Lu}\p{Ll}+/u.test(s);
  });
  if (id==='aud-001') return !(ctx && ctx.dire!=null ? ctx.dire : p.support) &&
    /^(?:écoute|qu['’]entends|entends-tu)|\b(?:tu entends|entends-tu|mot entendu|son entendu|phrase entendue|que tu as entendu|entendu dans l['’]extrait)\b/i.test(q);
  if (id==='clq-001') {
    if (!p.mots || !Array.isArray(p.mots.cibles)) return false;
    var list=norm(e).replace(/^(?:au sol|réponses|les réponses sont|à toucher)\s*:\s*/,'').replace(/\.$/,'');
    if (!/^[\p{L} '-]+(?:, [\p{L} '-]+)* et [\p{L} '-]+$/u.test(list) || list.split(' et ').length!==2) return false;
    var items=list.split(/, | et /), pool=norm(p.mots.texte).match(/\*[^*]+\*|[^*\s,;]+/g)||[];
    pool=pool.map(function(s){return s.replace(/^\*|\*$/g,'');});
    return new Set(items).size===items.length && items.every(function(s){return pool.includes(s);}) && items.length!==p.mots.cibles.length;
  }
  if (id==='qst-008') {
    if (p.type==='Q' && sqlqDis_(p)['dis-013']) return false;
    if (sqlqLangue_(p) || /(?:traduis|traduire|recopie|répète|transcris|cite le mot|orthographe)/i.test(q)) return false;
    var words=norm(q).split(/[^\p{L}]+/u);
    return norm(a).split(/[^\p{L}]+/u).some(function(w){
      var k=sqlqN5_(w);
      return w.length>=4 && !SQLQ_STOP6_[k] && !SQLQ_STOP7_.has(k) &&
        !/^(?:elle|elles|celui|celle|point|droite|autre|entre|sans|sous|vers|chez|tout|tous|toute|toutes|plus|moins|aussi|dont|leur|leurs|nous|vous|elles|fait|faire|peut|doit|etre|avoir|avant|apres|toujours|deux|trois|quatre)$/.test(k) && words.includes(w) &&
        !(p.type==='Q' && (p.choices||[]).some(function(s){return s!==a && norm(s).split(/[^\p{L}]+/u).includes(w);})) &&
        !(norm(q).includes('autre nom') && norm(a).split(' ').length>1);
    });
  }
  if (id==='agr-010') return !(p.type==='V' && /fran[cç]ais/i.test(p.matiere+' '+(p.declaree||''))) &&
    (/^Que désigne [«“"]\s*(?:les|des) .+?[»”"]\s*\?$/i.test(q) ||
     /^Que [aeiouyàâéèêëîïôùûü]/i.test(q) ||
     (ctx && ctx.isole && /^(?:donnez|citez|choisissez|trouvez|indiquez|écrivez|calculez)\b/i.test(q)));
  return false;
}
SQLQ_IDS14_.forEach(function(id){
  SQLQ_STRUCT_[id]=function(p,deja,ctx){return sqlqLot14_(id,p,ctx);};
});
```

## Recette reproductible

Depuis la racine lancer node construire.mjs puis node tests/test-sqlq.mjs pour la base. Pour la proposition, depuis le dossier du lot, lancer la commande suivante avec Node 24. Le script charge le bloc en mémoire uniquement sur la base de départ.

    sed -n '/^```mjs$/,/^```$/p' A-REPRENDRE.md | sed '1d;$d' | node --input-type=module

78 tests structurés, 38 cas (19 paires), zéro écart. Le premier passage utilise les lignes du vrai parseur et la normalisation souple, puis le second la création standard. Les deux aud-001 disparaissent à la création standard, car les énoncés ont déjà été reformulés. Les 19 corrections ont zéro constat du lot. Sur le cas D uniquement, typ-006 est attendu séparément dans les deux versions. Le contrôle complémentaire des 16 quiz de bibliothèque affiche trois indices qst-008 sur les spécialités niçoises.

```mjs
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=f=>fs.readFileSync(f,'utf8');
const json=f=>JSON.parse(read(f+'-014.json'));
const block=read('A-REPRENDRE.md').split('```js\n')[1].split('\n```')[0];
let src=read('../../../build/Code.gs');
for(const [a,b] of [
 ['function sqlqInspecter_(p, regles)',block+'\nfunction sqlqInspecter_(p, regles, ctx14)'],
 ['SQLQ_STRUCT_[r.id](p, deja)','SQLQ_STRUCT_[r.id](p, deja, ctx14)'],
 ['var R9 = R.regles.filter','var isole14 = sqlqTon14_(questions);\n  var R9 = R.regles.filter'],
 ['return SQLQ_IDS9_.indexOf(r.id)','return r.id === "clq-001" || SQLQ_IDS9_.indexOf(r.id)'],
 ['sqlqInspecter_(p, R.regles).forEach','sqlqInspecter_(p, R.regles, {dire:!!q.dire,isole:isole14}).forEach']
]){assert.equal(src.split(a).length,2,a);src=src.replace(a,()=>b);}
const c=vm.createContext({});
vm.runInContext(src,c);
const r=json('regles'),ids=r.map(x=>x.id);
c.SQLQ_REGLES_=c.SQLQ_REGLES_.concat(r);
const all=c.sqlqRegles_(c.SQLQ_REGLES_,c.SQLQ_STRUCT_);
assert.equal(all.erreurs.length,0,JSON.stringify(all.erreurs));
const rules=all.regles.filter(x=>ids.includes(x.id));
let errors=0;
function check(id,v,w){
 if(/^(raw )?1-/.test(id))w=w.concat("typ-006");
 if(JSON.stringify([...new Set(v)].sort())!==JSON.stringify(w.slice().sort())){errors++;console.log(id,v,w);}
}
const tests=json('tests-structures'),cases=json('corpus').cas;
for(const t of tests)check(t.id,c.sqlqInspecter_(t.question,rules,t.ctx).map(x=>x.id),t.expected);
for(const t of cases){
 const lines=[t.ligne,...(t.suite||[]),'V|Paris est en France.|V|x','V|La Lune est une planète.|F|x','Q|Combien de côtés a un carré ?|4|3|5|exp=x'];
 const raw=c.lireFormatLignes_(['T|Essai|x|'+t.matiere+'|🧪|🔬',...lines,'FIN'].join("\n"));
 const result=c.sqlqObserver_(raw.questions.map((q,i)=>c.normaliserQuestion_(q,i,[],raw,true)),raw);
 const first=x=>t.ligne.startsWith("D|")?x.i>=lines.length-1:x.i===0;
 check("raw "+t.id,result.constats.filter(first).map(x=>x.id),t.attendu);
 const z=c.construireQuiz_(['T|Essai|x|'+t.matiere+'|🧪|🔬',...lines,'FIN'].join('\n'));
 assert.ok(z.nb>=lines.length && z.sqlq?.constats,t.id);
 const hits=z.sqlq.constats.filter(x=>t.ligne.startsWith('D|')?x.i>=lines.length-1:x.i===0).map(x=>x.id);
 check(t.id,hits,t.attendu.filter(id=>id!=="aud-001"));
}
console.log(r.length,tests.length,cases.length,errors);
assert.equal(errors,0);
const root='../../../docs/bibliotheque/';
for(const f of fs.readdirSync(root).filter(f=>f.endsWith('.txt'))){
 const z=c.construireQuiz_(read(root+f));
 for(const hit of z.sqlq.constats.filter(h=>ids.includes(h.id))) console.log(f,hit.id,hit.extrait,c.configQuiz_(z.html).questions[hit.i].a);
}
```
