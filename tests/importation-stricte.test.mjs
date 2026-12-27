import test from 'node:test';
import {createHash, webcrypto} from 'node:crypto';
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

 // Publication principale : simulation du stockage durable (la ligne est visible même après une confirmation perdue).
function tentativeFictive() {
  const bases = {a:[], b:[]}, ecritures=[], copies=[], STOCKS_={};
  let profil='a', panne='', verrouille=false, compteur=0;
  const services = {
    interdit_:()=>false, construireQuiz_:t=>({html:t,titre:'Lecture',nb:5,jouables:5,illustrees:0,avert:[],sqlq:null}),
    installer_:()=>({dossier:{getId:()=>profil,createFile:(nom,html)=>{bases[profil].push(['legacy'+(++compteur),nom,'','',html]);}}}),
    empreinte_:t=>createHash('sha256').update(t).digest('hex'),
    nomLibre_:()=> 'quiz-'+(++compteur), MimeType:{HTML:'text/html'}, viderCatalogue_:()=>{},
    sqlqPourParent_:()=>null, compteTest_:()=>false, copierAussi_:(a)=>{copies.push(a);return ['Léo'];},
    LockService:{getScriptLock:()=>({waitLock:()=>{assert.equal(verrouille,false);verrouille=true;},releaseLock:()=>{verrouille=false;}})},
    tableurQuiz_:id=>id, STOCKS_, stock_:sid=>STOCKS_[sid]||(STOCKS_[sid]=bases[sid].map(x=>x.slice())),
    contenuLigne_:l=>l.slice(4).join(''),
    creerFichierVirtuel_:(sid,nom,html,id)=>{
      assert.equal(verrouille,true);if(panne==='avant'){panne='';throw Error('Panne avant écriture');}
      bases[sid].push([id,nom,'','',html]);ecritures.push(id);
      if(panne==='apres'){panne='';throw Error('Confirmation perdue');}
    }
  };
  const creation = new Function(...Object.keys(services),sourceCreation+'\nreturn apiAjouterQuiz;')(...Object.values(services));
  const publier=(id,texte='T|Lecture|Réponse suffisamment longue',dest=['parent-b'])=>creation(texte,dest,'','',20,id);
  return {publier,bases,ecritures,copies,panne:v=>panne=v,profil:v=>profil=v,estVerrouille:()=>verrouille};
}
const OPE1='a'.repeat(32), OPE2='b'.repeat(32);
test('une confirmation perdue après l’écriture principale ne produit pas de doublon',()=>{
  const s=tentativeFictive();s.panne('apres');assert.throws(()=>s.publier(OPE1));assert.equal(s.estVerrouille(),false);
  const r=s.publier(OPE1);assert.equal(r.ok,true);assert.equal(r.reutilise,true);assert.equal(s.bases.a.length,1);assert.equal(s.copies.length,0);
  assert.match(r.avertissements.join(' '),/aucun doublon/i);assert.match(r.avertissements.join(' '),/copies.*vérifier/i);
});
test('rejouer une confirmation réussie retourne le même nom et ne répète pas les copies',()=>{
  const s=tentativeFictive();const a=s.publier(OPE1),b=s.publier(OPE1);
  assert.equal(a.page,b.page);assert.equal(s.ecritures.length,1);assert.equal(s.copies.length,1);
});
test('panne avant écriture : la même opération peut être effectivement créée au réessai',()=>{
  const s=tentativeFictive();s.panne('avant');assert.throws(()=>s.publier(OPE1));assert.equal(s.bases.a.length,0);
  assert.equal(s.publier(OPE1).ok,true);assert.equal(s.bases.a.length,1);assert.equal(s.copies.length,1);
});
test('une opération ne peut pas être réutilisée avec un autre texte ou des destinations différentes',()=>{
  const s=tentativeFictive();s.publier(OPE1);assert.ok(s.publier(OPE1,'T|Autre|Réponse suffisamment longue').erreur);
  assert.ok(s.publier(OPE1,undefined,['parent-c']).erreur);assert.equal(s.bases.a.length,1);
});
test('même contenu volontairement republié avec un nouvel identifiant : deux quiz distincts',()=>{
  const s=tentativeFictive();const a=s.publier(OPE1),b=s.publier(OPE2);assert.notEqual(a.page,b.page);assert.equal(s.bases.a.length,2);
});
test('même identifiant dans deux profils : aucune fuite ou déduplication inter-profils',()=>{
  const s=tentativeFictive();s.publier(OPE1);s.profil('b');assert.equal(s.publier(OPE1).reutilise,false);
  assert.equal(s.bases.a.length,1);assert.equal(s.bases.b.length,1);
});
test('opérations invalides refusées ; les anciens appels sans identifiant restent compatibles',()=>{
  const s=tentativeFictive();for(const id of ['','x','A'.repeat(32),[OPE1]])assert.ok(s.publier(id).erreur);
  assert.equal(s.bases.a.length,0);assert.equal(s.publier(undefined).ok,true);assert.equal(s.bases.a.length,1);
});
test('un quiz modifié après la publication initiale n’est ni écrasé ni dupliqué',()=>{
  const s=tentativeFictive();s.publier(OPE1);s.bases.a[0][4]='quiz modifié';const r=s.publier(OPE1);
  assert.ok(r.erreur);assert.equal(s.bases.a.length,1);assert.equal(s.bases.a[0][4],'quiz modifié');
});
test('navigateur : tentative incertaine garde ses arguments et son identifiant ; nouvelle action en crée un autre',()=>{
  const page=readFileSync(new URL('../src/page-ajouter.html',import.meta.url),'utf8');
  const debut=page.indexOf('function preparerPublication('),fin=page.indexOf('async function creerDirect(',debut);
  assert.ok(debut>=0&&fin>debut);
  const preparer=new Function(page.slice(debut,fin)+'\nreturn preparerPublication;')();
  let tirages=0;const hasard={getRandomValues:a=>a.fill(++tirages)};
  const a=preparer(['quiz',['parent-b'],'','',20],null,hasard);
  assert.equal(a.args[5],'01'.repeat(16));assert.equal(preparer(['autre'],a,hasard),a);
  assert.equal(tirages,1);const b=preparer(['quiz',[],'','',20],null,hasard);assert.equal(b.args[5],'02'.repeat(16));
});

test('pont du navigateur : une panne HTTP peut suivre une écriture, seul le refus métier est définitif',()=>{
  const page=readFileSync(new URL('../src/page-ajouter.html',import.meta.url),'utf8');
  const debut=page.indexOf('function erreurPublicationDefinitive('),fin=page.indexOf('async function creerDirect(',debut);
  const fn=new Function(page.slice(debut,fin)+'\nreturn erreurPublicationDefinitive;')();
  assert.equal(fn({erreur:'Import invalide'}),true);
  for(const r of [null,{erreur:'timeout',__status:500},{erreur:'occupé',__status:503},{erreur:'connexion',__status:401},{ok:true}])assert.equal(fn(r),false);
});
test('stockage virtuel réel : identifiant attaché au contenu dans la même ligne, puis relu après perte de confirmation',()=>{
  const debut=src.indexOf('const STOCKS_ ='),fin=src.indexOf('const TABLEUR_QUIZ_',debut);
  const stockage=src.slice(debut,fin);
  const lignes=[['id','nom','créé','modifié','contenu']];
  const id='pub_'+OPE1+'_'+'f'.repeat(64);
  let perdre=true;
  const Sheets={Spreadsheets:{Values:{
    get:()=>({values:lignes.map(l=>l.slice())}),
    append:({values})=>{lignes.push(...values.map(l=>l.slice()));if(perdre){perdre=false;throw Error('Confirmation perdue');}}
  }}};
  const creer=()=>new Function('Sheets','Utilities','ONGLET_FICHIERS_','MORCEAU_',stockage+'\nreturn {creerFichierVirtuel_,stock_};')(Sheets,{getUuid:()=>{throw Error('identifiant aléatoire inattendu');}},'Fichiers',30);
  assert.throws(()=>creer().creerFichierVirtuel_('sid','quiz.html','contenu test',id));
  const l=creer().stock_('sid')[1];assert.equal(l[0],id);assert.equal(l[1],'quiz.html');assert.equal(l.slice(4).join(''),'contenu test');assert.equal(lignes.length,2);
});

test('journal de reprise : marqueurs datés seulement, isolation par profil et expiration',async()=>{
  const page=readFileSync(new URL('../src/page-ajouter.html',import.meta.url),'utf8');
  const debut=page.indexOf('async function ouvrirJournalPublication('),fin=page.indexOf('const journalPublication',debut);
  const ouvrir=new Function(page.slice(debut,fin)+'\nreturn ouvrirJournalPublication;')();
  const map=new Map(), memoire={get length(){return map.size;},key:i=>[...map.keys()][i],getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
  let maintenant=Date.UTC(2026,11,26);
  const a=await ouvrir('https://exemple.fr/famille|a',memoire,webcrypto,()=>maintenant);
  const b=await ouvrir('https://exemple.fr/famille|b',memoire,webcrypto,()=>maintenant);
  a.noter(OPE1); b.noter(OPE2); a.noter('texte interdit');
  assert.deepEqual(a.lister(),[OPE1]);assert.deepEqual(b.lister(),[OPE2]);assert.equal(map.size,2);
  for(const [k,v] of map){assert.match(k,/^sq\.pub\.v1\.[a-f0-9]{64}\.[a-f0-9]{32}$/);assert.equal(v,String(maintenant));}
  a.oublier(OPE2);assert.deepEqual(b.lister(),[OPE2]);
  maintenant+=7*86400000+1;assert.deepEqual(a.lister(),[]);assert.deepEqual(b.lister(),[]);assert.equal(map.size,0);
  for(let i=0;i<12;i++){maintenant++;a.noter(i.toString(16).padStart(32,'0'));}
  assert.equal(a.lister().length,10); assert.equal(a.lister()[0],'b'.padStart(32,'0'));
  a.oublier('b'.padStart(32,'0'));assert.equal(a.lister()[0],'a'.padStart(32,'0'));
});
test('état de publication : refus enfant, limites, lecture fraîche et isolation du profil',()=>{
  const debut=src.indexOf('function apiEtatPublications('),fin=src.indexOf('/* mode test',debut);
  const bases={a:[['pub_'+OPE1+'_'+'f'.repeat(64),'quiz.html'],['pub_'+OPE2+'_'+'f'.repeat(64),'autre.json']],b:[]};
  const STOCKS_={a:[]};let profil='a',interdit=false,dossier=true,lectures=0;
  const services={interdit_:()=>interdit,refusEnfant_:()=>({erreur:'Refus'}),props_:()=>({getProperty:()=>profil}),ouvrirDossier_:()=>dossier,
    tableurQuiz_:(id,creer)=>{assert.equal(creer,false);return id;},STOCKS_,stock_:id=>{lectures++;return STOCKS_[id]||(STOCKS_[id]=bases[id].slice());}};
  const etat=new Function(...Object.keys(services),src.slice(debut,fin)+'\nreturn apiEtatPublications;')(...Object.values(services));
  interdit=true;assert.ok(etat([OPE1]).erreur);interdit=false;
  for(const invalide of [null,[],['x'],Array(11).fill(OPE1),[{}]])assert.ok(etat(invalide).erreur);
  assert.equal(lectures,0);
  assert.deepEqual(etat([OPE1,OPE1,OPE2]),{ok:true,trouvees:[OPE1]});
  profil='b';assert.deepEqual(etat([OPE1]),{ok:true,trouvees:[]});
  profil='a';bases.a=[];assert.deepEqual(etat([OPE1]),{ok:true,trouvees:[]});
  dossier=false;assert.ok(etat([OPE1]).erreur);
});
