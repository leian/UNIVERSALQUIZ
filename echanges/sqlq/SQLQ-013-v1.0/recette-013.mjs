// SoccaQuiz (leian), CC BY-NC 4.0. Aucun fichier de production modifié.
import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const ref=json('../../../docs/connaissances/referentiel.json');
const code=read('../../../build/Code.gs');
const start=code.indexOf('function sqkFactCle12_'), end=code.indexOf('function sqkIndex12_');
assert(start>0 && end>start);
const load=src=>{const c=vm.createContext({console});vm.runInContext(src,c);return c};
const old=load(code), c=load(code.slice(0,start)+read('patrons-013.js')+code.slice(end));
const keys=x=>Object.keys(x).filter(k=>x[k]);
const before=old.sqkRef12_(), idx=c.sqkRef12_();
for(const k of keys(before))assert.equal(idx[k]?.id,before[k].id);
const added=keys(idx).filter(k=>!before[k]);
console.log(keys(before).length,keys(idx).length,added.length);
const rules=json('regles-013.json');
c.SQLQ_REGLES_=c.sqlqDernieres_([...c.SQLQ_REGLES_,...rules]);
const checked=c.sqlqRegles_(c.SQLQ_REGLES_,c.SQLQ_STRUCT_);
assert.equal(checked.erreurs.length,0);
const own=checked.regles.filter(r=>r.id.startsWith('sqk-'));
assert.equal(own.length,3);
assert.equal(checked.regles.length,156);
assert.equal(added.length,42);
const html=read('../../../src/page-ajouter.html');
let src=html.slice(html.indexOf('function ecartsReferentiel(quiz, ref) {'));
src=src.slice(0,src.indexOf('\n  }\n')+4);
const anchor='      cand.filter(c => c.manque === mini && c.lus === maxi).forEach(({ x }) => {';
assert(src.includes(anchor));
const nav=new Function(src.replace(anchor,'      ecartsReferentiel.vus.push(cand.filter(c => c.manque === mini && c.lus === maxi).map(c => c.x.f.id));\n'+anchor)+'\nreturn ecartsReferentiel;')();
const probes=[],audit=[],excluded={};
function probe(f,q,positive) {
  nav.vus=[];
  nav('T|x|x|maths|x|x\nS|'+q+'|'+f.confusions[0]+'|x',ref);
  const navigateur=nav.vus[0]||[], serveur=idx[c.sqkQuestionCle12_(q)]?.id||null;
  probes.push({id:f.id,q,positive,serveur,navigateur});
  if(positive || serveur) {
    if(positive) assert.equal(serveur,f.id,q);
    else assert.notEqual(serveur,f.id,q);
    assert.deepEqual(navigateur,[serveur],q);
  }
}
for(const f of ref.faits) {
  const k=c.sqkFactCle12_(f)?.k;
  if(!k || idx[k]?.id!==f.id) {
    const groupe=f.exceptions?.length?'Exceptions':k?'Clé bloquée ou données incompatibles':
      /arrondi/i.test(f.fait)?'Arrondis':/correspond|équivaut/.test(f.fait)?'Autres correspondances':
      /aire|volume|angle|périmètre|droite|triangle|cercle/i.test(f.fait)?'Géométrie':
      /probabilité|fréquence|moyenne|médiane|effectif/.test(f.fait)?'Données et probabilités':
      /fraction|décimal|chiffre|multiple|divis/i.test(f.fait)?'Numération et divisibilité':
      /[=×÷+−]/.test(f.fait)?'Autres expressions':'Autres formulations';
    (excluded[groupe]??=[]).push(f.id);
    continue;
  }
  if(!added.includes(k))continue;
  audit.push([k,f.id]);
  assert.equal(c.sqkIndex12_({...ref,faits:[f,{...f,id:'collision'}]})[k],null);
  assert.equal(c.sqkIndex12_({...ref,faits:[{...f,exceptions:['restriction']}]})[k],null);
  const [type,a,b]=k.split(':');
  let oui,non;
  if(type==='conv'){
    const [u,v]=b.split('>');
    oui=['Convertis '+a+' '+u+' en '+v+'.','Combien de '+v+' dans '+a+' '+u+' ?', 'À combien de '+v+' correspond '+a+' '+u+' ?'];
    non=['Convertis '+a+' '+v+' en '+u+'.','Convertis '+a+' '+u+' en '+(v==='kg'?'s':'kg')+'.','Ne convertis pas '+a+' '+u+' en '+v+'.'];
  }else{
    const expr=type==='part'?[a+' de '+b]:[a+(b==='2'?'²':'³'),'le '+(b==='2'?'carré':'cube')+' de '+a];
    oui=expr.flatMap(e=>['Calcule '+e+'.','Que vaut '+e+' ?','Combien font '+e+' ?']);
    if(type==='puiss')oui.push('Quel est '+expr[1]+' ?');
    non=['Ne calcule pas '+expr[0]+'.','Calcule '+expr[0]+' cm.','Calcule '+expr[0]+' + 1.'];
  }
  for(const q of oui)probe(f,q,true);
  for(const q of non)probe(f,q,false);
}
const positives=probes.filter(x=>x.positive), neg=probes.filter(x=>!x.positive);
const bilan={avant:keys(before).length,apres:keys(idx).length,positives:positives.length,contre:neg.length,
autreFaitConcordant:neg.filter(x=>x.serveur).length,abstentionsAvecCandidatNavigateur:neg.filter(x=>!x.serveur&&x.navigateur.length).length};
console.log(bilan);
const output=(name,val)=>{
  const txt=JSON.stringify(val,null,2)+'\n';
  if(process.argv.includes('--actualiser'))writeFileSync(new URL(name,import.meta.url),txt);
  else assert.equal(read(name),txt,name);
};
output('audit-013.json',{bilan,cles:audit,exclus:excluded});
output('sondes-013.json',probes);
const inspect=p=>Array.from(c.sqlqInspecter_(p,own),x=>x.id).sort();
for(const path of ['tests-structures-013.json','../../../connaissances/sqlq/tests-structures-012.json']){
  const tests=json(path), trace=JSON.stringify(tests);
  for(const t of tests)assert.deepEqual(inspect(t.question),t.expected.slice().sort(),t.id);
  assert.equal(JSON.stringify(tests),trace);
  console.log(path,tests.length);
}
const corpus=json('corpus-013.json').cas;
for(const t of corpus){
  const q=c.construireQuiz_(['T|Essai|x|maths|🧪|🔬',t.ligne,'V|Paris est en France.|V|x','V|La Lune est une planète.|F|x','Q|Combien de côtés a un carré ?|4|3|5|exp=x'].join('\n'));
  assert.equal(q.nb,4,t.id+' '+JSON.stringify(q.avert));
  assert(q.sqlq&&!q.sqlq.erreur);
  const hits=Array.from(q.sqlq.constats).filter(x=>x.i===0&&x.id.startsWith('sqk-')).map(x=>x.id).sort();
  assert.deepEqual(hits,t.attendu.slice().sort(),t.id+' '+t.ligne);
}
console.log('Corpus',corpus.length);
