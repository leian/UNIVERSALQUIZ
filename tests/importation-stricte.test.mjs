import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/Code.gs',import.meta.url),'utf8');
const a=src.indexOf('const UNITES_N_'),b=src.indexOf('/*T07-FIN*/');
assert.ok(a>=0&&b>a);
const fn=new Function(src.slice(a,b)+'\nreturn {jsonQuizSouple_,vraiFauxImport_,cleDoublonImport_,trousValidesImport_,uniteNombreImport_,nombreStrict_};')();
const evalCase=(f,c)=>{let [type,args]=c;switch(type){case"json":return f.jsonQuizSouple_(...args);case"vf":return f.vraiFauxImport_(...args);case"trous":return f.trousValidesImport_(...args);case"unit":return f.uniteNombreImport_(f.nombreStrict_(args[0]),f.nombreStrict_(args[1]),args[2]);case"diff":return f.cleDoublonImport_(args[0])!==f.cleDoublonImport_(args[1]);}};
const cas=[["json",["{\"x\":\"Liste, }\",\"y\":[1,2,],}"],{"x":"Liste, }","y":[1,2]}],["json",["{\"x\":\"a, ]\",\"y\":\"a\\\"b, }\",}"],{"x":"a, ]","y":"a\"b, }"}],["json",["{\"x\":\"\\\\\",\"y\":1,}"],{"x":"\\","y":1}],["vf",["V"],true],["vf",["vrai"],true],["vf",["TRUE"],true],["vf",["oui"],true],["vf",[true],true],["vf",["F"],false],["vf",["faux"],false],["vf",["FALSE"],false],["vf",["non"],false],["vf",[false],false],["vf",["voiture"],null],["vf",["fleur"],null],["vf",["vraiment"],null],["vf",["faux amis"],null],["vf",[""],null],["vf",[1],null],["vf",[null],null],["trous",["[mot]"],true],["trous",["[mot; variante]"],true],["trous",["[; mot]"],true],["trous",["[a] [b]"],true],["trous",["[ ; ]"],false],["trous",["[]"],false],["trous",["sans trou"],false],["trous",["[a[b]"],false],["trous",["[a][b][c][d][e][f][g]"],false],["unit",["12 cm","0","cm"],{"unit":"cm","tol":0}],["unit",["12 cm","1 cm",""],{"unit":"cm","tol":1}],["unit",["12 cm","1 mm",""],null],["unit",["12 cm","0","mm"],null],["unit",["12","0","kg"],{"unit":"kg","tol":0}],["unit",["12","-1",""],null],["unit",["12","1 cm",""],null],["unit",["12 jours","0","j"],{"unit":"j","tol":0}],["unit",["12","0","inconnue"],null],["diff",[{"type":"x","q":"Q","svg":"A"},{"type":"x","q":"Q","svg":"B"}],true],["diff",[{"type":"x","q":"Q","zone":"A"},{"type":"x","q":"Q","zone":"B"}],true],["diff",[{"type":"x","q":"Q","legendes":"A"},{"type":"x","q":"Q","legendes":"B"}],true],["diff",[{"type":"x","q":"Q","groupes":"A"},{"type":"x","q":"Q","groupes":"B"}],true],["diff",[{"type":"x","q":"Q","phrase":"A"},{"type":"x","q":"Q","phrase":"B"}],true],["diff",[{"type":"x","q":"Q","unit":"A"},{"type":"x","q":"Q","unit":"B"}],true],["diff",[{"type":"x","q":"Q","tol":"A"},{"type":"x","q":"Q","tol":"B"}],true],["diff",[{"type":"x","q":"Q","opts":"A"},{"type":"x","q":"Q","opts":"B"}],true],["diff",[{"type":"x","q":"Q","langue":"A"},{"type":"x","q":"Q","langue":"B"}],true],["diff",[{"type":"x","q":"Q","fig":"A"},{"type":"x","q":"Q","fig":"B"}],true],["diff",[{"type":"x","q":"Q","a":false},{"type":"x","q":"Q","a":0}],true],["diff",[{"type":"vf","q":"Q","a":false},{"type":"vf","q":"Q","a":false}],false]];
for(const [i,c] of cas.entries())test('T07 '+(i+1)+' '+c[0],()=>assert.deepEqual(evalCase(fn,c),c[2]));

// Publication multi-profils : une copie secondaire non confirmée ne doit pas masquer le succès principal.
const sourceCreation = src.slice(src.indexOf('function apiAjouterQuiz('), src.indexOf('/* mode test (Yan, 6 déc. 2026)'));
const sourceCopies = src.slice(src.indexOf('function copierAussi_('), src.indexOf('/* partager un quiz déjà créé'));
function publicationFictive({selection=[], panneFamille=false, panneAvant=[], panneApres=[], interdit=false, importInvalide=false}={}) {
  const fichiers = [], invalidations = [], consultations = [], logs = [], avert = ['Avertissement pédagogique initial.'];
  let profil = 'a';
  const famille = [{id:'a', parent:'parent-a', prenom:'Ana', ici:true},
    {id:'b', parent:'parent-b', prenom:'Léo'}, {id:'c', parent:'parent-c', prenom:'Mia'}];
  const services = {
    interdit_:()=>interdit, refusEnfant_:()=>({erreur:'Réservé au parent'}),
    construireQuiz_:()=>importInvalide?{erreur:'Import invalide'}:{html:'quiz compilé',titre:'Lecture', nb:5,jouables:5,illustrees:0,avert,sqlq:null},
    installer_:()=>({dossier:{createFile:(nom,html)=>{if(panneAvant.includes(profil))throw Error('Panne privée');fichiers.push([profil,nom,html]);if(panneApres.includes(profil))throw Error('Confirmation perdue');}}}),
    nomLibre_:()=> 'quiz-lecture', MimeType:{HTML:'text/html'},
    viderCatalogue_:()=>invalidations.push(profil), sqlqPourParent_:()=>null, compteTest_:()=>false,
    familleListe_:()=>{consultations.push(profil);if(panneFamille)throw Error('Panne privée');return famille;},
    pourEnfant_:(id,fn)=>{const avant=profil;profil=id;try{return fn();}finally{profil=avant;}},
    console:{error:e=>logs.push(String(e)),warn:e=>logs.push(String(e))}
  };
  const creation = new Function(...Object.keys(services),sourceCreation+sourceCopies+'\nreturn apiAjouterQuiz;')(...Object.values(services));
  return {executer:()=>creation('T|Lecture|Réponse suffisamment longue',selection),fichiers,invalidations,consultations,logs, avert, profil:()=>profil};
}
test('publication sans copie : aucune lecture de famille, avertissement pédagogique conservé',()=>{
  const s=publicationFictive();const r=s.executer();assert.equal(r.ok,true);assert.equal(r.page,'quiz-lecture');
  assert.deepEqual(r.aussi,[]);assert.deepEqual(r.avertissements,s.avert);assert.deepEqual(s.consultations,[]);assert.deepEqual(s.fichiers.map(f=>f[0]),['a']);
});
test('publication multi-profils : les copies confirmées sont distinctes et les caches invalidés',()=>{
  const s=publicationFictive({selection:['parent-b','parent-c','parent-b']});const r=s.executer();assert.equal(r.ok,true);
  assert.deepEqual(r.aussi,['Léo','Mia']);assert.deepEqual(s.fichiers.map(f=>f[0]),['a','b','c']);assert.deepEqual(s.invalidations,['a','b','c']);assert.equal(s.profil(),'a');
  assert.deepEqual(r.avertissements,s.avert);
});
test('panne avant copie : succès principal et autre destinataire conservés, erreur signalée sans détail privé',()=>{
  const s=publicationFictive({selection:['parent-b','parent-c'],panneAvant:['b']});const r=s.executer();assert.equal(r.ok,true);
  assert.deepEqual(r.aussi,['Mia']);assert.deepEqual(s.fichiers.map(f=>f[0]),['a','c']);assert.equal(s.profil(),'a');
  assert.ok(r.avertissements.some(m=>/copie non confirmée.*Léo/i.test(m)));assert.ok(r.avertissements.includes(s.avert[0]));assert.ok(!JSON.stringify(r).includes('Panne privée'));
});
test('panne après écriture secondaire : ne pas annoncer un échec certain ni relancer la copie',()=>{
  const s=publicationFictive({selection:['parent-b'],panneApres:['b']});const r=s.executer();assert.equal(r.ok,true);assert.deepEqual(r.aussi,[]);
  assert.deepEqual(s.fichiers.map(f=>f[0]),['a','b']);assert.deepEqual(s.invalidations,['a','b']);assert.ok(r.avertissements.some(m=>/copie non confirmée.*Léo/i.test(m)&&/vérifiez/i.test(m)));
});
test('famille indisponible après publication : réponse principale positive, copies non confirmées',()=>{
  const s=publicationFictive({selection:['parent-b'],panneFamille:true});const r=s.executer();assert.equal(r.ok,true);assert.equal(r.page,'quiz-lecture');
  assert.deepEqual(r.aussi,[]);assert.deepEqual(s.fichiers.map(f=>f[0]),['a']);assert.ok(r.avertissements.some(m=>/copies.*non confirmées/i.test(m)));
});
test('profil absent, révoqué ou courant : aucun chemin reçu ne doit être communiqué ni copié',()=>{
  const s=publicationFictive({selection:['parent-inconnu-secret','parent-a','parent-c']});const r=s.executer();assert.equal(r.ok,true);
  assert.deepEqual(r.aussi,['Mia']);assert.deepEqual(s.fichiers.map(f=>f[0]),['a','c']);assert.ok(r.avertissements.some(m=>/profil.*indisponible/i.test(m)));assert.ok(!JSON.stringify(r).includes('parent-inconnu-secret'));
});
test('écriture principale échouée : aucune copie secondaire ni faux succès',()=>{
  const s=publicationFictive({selection:['parent-b'],panneAvant:['a']});assert.throws(s.executer);assert.deepEqual(s.fichiers,[]);assert.deepEqual(s.consultations,[]);
});
test('refus enfant et import invalide : aucune écriture ni copie',()=>{
  for(const params of [{interdit:true},{importInvalide:true}]){const s=publicationFictive({...params,selection:['parent-b']});const r=s.executer();assert.ok(r.erreur);assert.deepEqual(s.fichiers,[]);assert.deepEqual(s.consultations,[]);}
});
