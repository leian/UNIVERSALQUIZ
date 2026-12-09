import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/Code.gs',import.meta.url),'utf8');
const a=src.indexOf('/*T07C-DEBUT*/'),b=src.indexOf('function lireFormatLignes_',a),e=src.indexOf('\n}',b)+2;
assert.ok(a>=0&&b>a&&e>b);
const debutB=src.indexOf('/*T07B-DEBUT*/'), finB=src.indexOf('/*T07B-FIN*/',debutB);
assert.ok(debutB>=0&&finB>debutB);
const code=src.slice(debutB,finB)+'\n'+src.slice(a,e);
const fn=new Function("const faitsEnQuestions_=()=>[], exercicesGeneres_=()=>[], vraiFauxImport_=v=>v==='V';\n"+code+"\nreturn lireFormatLignes_;")();
const check=(f,c)=>{let q=f(c[0]).questions[0];return Object.entries(c[1]).every(([k,v])=>JSON.stringify(q[k])===JSON.stringify(v))};
for(const [i,c] of [["Q|Choisis.|a|b|c|d|exp=Explication.",{"type":"qcm","opts":["a","b","c","d"],"exp":"Explication."}],["Q|Choisis.|a|b|c|d|exp=",{"type":"qcm","opts":["a","b","c","d"],"exp":""}],["Q|Choisis.|a|b|c~Erreur fréquente|exp=Bien.",{"type":"qcm","opts":["a","b","c"],"pq":{"c":"Erreur fréquente"},"exp":"Bien."}],["O|Range les étapes.|Début|Milieu|Puis vient la toute dernière étape.|exp=",{"type":"ordre","items":["Début","Milieu","Puis vient la toute dernière étape."],"exp":""}],["X|Touche tous les verbes.|*Cours* *saute*|exp=Deux verbes.",{"type":"cliquer","texte":"*Cours* *saute*","exp":"Deux verbes."}],["X|Écris le mot manquant.|Il est *parti*.|exp=Participe.",{"type":"cliquer","texte":"Il est *parti*.","exp":"Participe."}]].entries())test('T07c parser '+(i+1),()=>assert.ok(check(fn,c)));
const intention=new Function(code.slice(0,code.indexOf('function lireFormatLignes_'))+'\nreturn intentionOrdreImport_;')();
for(const [q,v] of [["Reconstitue la phrase.",true],["Remets les mots dans l’ordre.",true],["Range les mots.",true],["Touche tous les verbes.",false],["Sélectionne les mots.",false],["Trouve les adjectifs.",false],["Range du plus petit au plus grand.",false]])test('T07c intention '+q,()=>assert.equal(intention(q),v));

for(const ligne of ['Q|Choisis.|a|b|c|Explication.', 'O|Range.|a|b|Ceci est une longue explication finale.']) test('T07d refuse format implicite '+ligne[0],()=>{
  const d=fn('V|Test.|V|x\n'+ligne);
  assert.equal(d.questions.length,1);
  assert.match(d.avert.join(' '),/exp= obligatoire/);
});
const erreurX=new Function(code.slice(0,code.indexOf('function lireFormatLignes_'))+'\nreturn erreurCliquerImport_;')();
for(const [q,texte,ok] of [
  ['Touche les verbes.','Le chat *dort* et le chien *aboie*.',true],
  ['Touche les verbes.','*Cours* *saute*',false],
  ['Écris le mot manquant.','Il est *parti*.',false],
  ['Reconstitue la phrase.','Le chat *dort* et *mange*.',false],
  ['Touche les verbes.','Il *court*.',false],
  ['Touche les verbes.','Il *court* vite.',true]
]) test('T07d contrôle X '+q+' '+texte,()=>assert.equal(!erreurX(q,texte),ok));
