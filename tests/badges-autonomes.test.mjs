import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/Code.gs',import.meta.url),'utf8');
const badges=readFileSync(new URL('../moteur/commun/badges.js',import.meta.url),'utf8');
function extraire(s,n,fin){const a=s.indexOf('function '+n+'('),b=s.indexOf(fin,a);assert.ok(a>=0&&b>a);return s.slice(a,b);}
const serveur=new Function(extraire(src,'autonomeResume_','\nfunction listeResumee_')+'\nreturn autonomeResume_;')();
const client=new Function(extraire(badges,'partieAutonome','\n  function noter(')+'\nreturn partieAutonome;')();
for(const [nom,score,total,questions,attendu] of [["parfait autonome",3,3,[{"ok":true},{"ok":true,"i":0},{"ok":true}],true],["indice",3,3,[{"ok":true},{"ok":true,"i":1},{"ok":true}],false],["erreur",2,3,[{"ok":true},{"ok":true},{"ok":false}],false],["détails manquants",3,3,[],false],["détails incomplets",3,3,[{"ok":true}],false],["partie vide",0,0,[],false],["score incohérent",4,3,[{"ok":true},{"ok":true},{"ok":true}],false],["réponse non booléenne",1,1,[{"ok":1}],false],["détail nul",1,1,[null],false],["total fractionnaire",1.5,1.5,[{"ok":true}],false]]) test(nom,()=>{assert.equal(serveur({score,total,questions:JSON.stringify(questions)}),attendu);assert.equal(client(score,total,questions),attendu);});
test('JSON historique invalide',()=>assert.equal(serveur({score:1,total:1,questions:'!'}),false));
