import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../moteur/commun/suivi.js',import.meta.url),'utf8');
const bloc=src.split('/*T06-DEBUT*/')[1]?.split('/*T06-FIN*/')[0];assert.ok(bloc);
const fn=new Function(bloc+'\nreturn statutEnvoi_;')();
const cas=[[200,{"ok":true},"confirme"],[201,{"ok":true,"deja":true},"confirme"],[201,{"ok":true,"essai":true},"attente"],[200,{"ok":true,"essai":true,"ignore":"aperçu"},"attente"],[200,{"ok":true,"ignore":"remise à zéro"},"ignore"],[200,{"supprime":true},"refuse"],[200,{"erreur":"incident"},"attente"],[200,{"ok":true,"erreur":"incident"},"attente"],[200,null,"attente"],[200,"invalid","attente"],[400,{},"refuse"],[413,{},"refuse"],[422,{},"refuse"],[401,{},"attente"],[429,{},"attente"],[500,{},"attente"],[503,{},"attente"],[404,{},"attente"]];
for(const [i,[status,d,expected]] of cas.entries())test('T06 réponse '+(i+1),async()=>assert.equal(await fn({status,ok:status>=200&&status<300,json:async()=>{if(d==='invalid')throw Error('JSON');return d}}),expected));


// Exécuter le module entier, avec une file persistée identique dans l'aperçu et le vrai quiz.
const partie={_id:'partie-test-20261226',quiz:'quiz-test',score:1,total:1,questions:[]};
function environnement(config,reponses,memoire=new Map(),etat='loading') {
  const events=new Map(),envois=[],timers=new Map();
  let temps=0,numero=0;
  const stockage={getItem:k=>memoire.get(k)??null,setItem:(k,v)=>memoire.set(k,String(v)),removeItem:k=>memoire.delete(k)};
  const window={__UQ:config,addEventListener:(nom,fn)=>events.set(nom,fn)};
  const document={readyState:etat,title:'Quiz test',visibilityState:'visible',addEventListener:(nom,fn)=>events.set(nom,fn)};
  const navigator={userAgent:'Test',onLine:true};
  const math=Object.create(Math); math.random=()=>0.5;
  const fetch=async (url,options)=>{
    envois.push(JSON.parse(options.body));
    let r=reponses.shift();
    if(typeof r==='function')r=await r(options);
    if(r instanceof Error)throw r;
    if(!r)throw Error('Envoi inattendu');
    return {ok:r.status>=200&&r.status<300,status:r.status,json:async()=>r.body};
  };
  const setTimeout=(fn,duree=0)=>{const id=++numero;timers.set(id,{fn,a:temps+Number(duree)});return id;};
  const clearTimeout=id=>timers.delete(id);
  const contexte={window,document,localStorage:stockage,location:{protocol:'https:',pathname:'/quiz-test.html'},navigator,fetch,setTimeout,clearTimeout,Math:math,AbortController,console};
  runInNewContext(src,contexte);
  contexte.Suivi=window.Suivi;
  const stabiliser=()=>new Promise(ok=>setImmediate(ok));
  async function avancer(ms){
    const cible=temps+ms;
    await stabiliser();
    while(true){
      const prochain=[...timers].filter(([,t])=>t.a<=cible).sort((a,b)=>a[1].a-b[1].a)[0];
      if(!prochain)break;
      const [id,t]=prochain;timers.delete(id);temps=t.a;t.fn();await stabiliser();
    }
    temps=cible;await stabiliser();
  }
  return {suivi:window.Suivi,events,envois,memoire,avancer,stabiliser,navigator,document,timers,delais:()=>[...timers.values()].map(t=>t.a-temps).sort((a,b)=>a-b)};
}
const fileDe=()=>new Map([['uqSuivi.file',JSON.stringify([partie])],['uqSuivi.local',JSON.stringify([{_id:partie._id,score:1}])]]);
test('aperçu parent : chargement, retour réseau et envoi manuel ne consomment jamais la file enfant',async()=>{
  for(const config of [{apercu:true,espace:'enfant',direct:true},{espace:'parent',direct:true}]){
    for(const etat of ['loading','complete']){
      const memoire=fileDe(),avant=[...memoire];
      const e=environnement(config,[],memoire,etat);
      await e.events.get('load')?.(); await e.events.get('online')?.();
      await e.suivi.envoyerFile();
      e.suivi.debut(); await e.suivi.enregistrer({score:1,total:1});
      assert.equal(e.envois.length,0); assert.deepEqual([...memoire],avant);
      assert.equal(e.suivi.enAttente(),1);
    }
  }
});
test('confirmation essai reçue malgré tout : même partie conservée puis confirmée par le vrai serveur',async()=>{
  const memoire=fileDe();
  const e=environnement({espace:'enfant',direct:true},[{status:201,body:{ok:true,essai:true}},{status:201,body:{ok:true,deja:true}}],memoire);
  await e.suivi.envoyerFile();
  assert.equal(e.suivi.enAttente(),1);assert.equal(e.suivi.refuses(),0);
  assert.deepEqual(JSON.parse(memoire.get('uqSuivi.file')),[partie]);
  await e.suivi.envoyerFile();assert.equal(e.suivi.enAttente(),0);
  assert.deepEqual(e.envois,[partie,partie]);
  assert.equal(JSON.parse(memoire.get('uqSuivi.local')).length,1);
});
test('panne réseau : la file traverse un aperçu puis un rechargement du vrai quiz, sans nouveau numéro de partie',async()=>{
  const memoire=fileDe();
  const e=environnement({espace:'enfant',direct:true},[Error('Coupure réseau')],memoire);
  await e.suivi.envoyerFile();assert.equal(e.suivi.enAttente(),1);
  const a=environnement({apercu:true,espace:'enfant',direct:true},[],memoire,'complete');
  await a.suivi.envoyerFile();assert.equal(a.envois.length,0);
  const retour=environnement({espace:'enfant',direct:true},[{status:201,body:{ok:true,deja:true}}],memoire);
  await retour.suivi.envoyerFile();
  assert.deepEqual(retour.envois,[partie]);assert.equal(retour.suivi.enAttente(),0);
});
test('profil adulte apprenant : les résultats utilisent bien la voie normale',async()=>{
  const e=environnement({espace:'enfant',classe:'adulte',direct:true},[{status:201,body:{ok:true}}],fileDe());
  await e.suivi.envoyerFile();assert.deepEqual(e.envois,[partie]);assert.equal(e.suivi.enAttente(),0);
});


const enfant={espace:'enfant',direct:true};
const echec={status:503,body:{erreur:'Relais indisponible'}};
const succes={status:201,body:{ok:true,deja:true}};
test('reprise automatique : retour du serveur sans événement online, même identifiant et aucun appel ensuite',async()=>{
  const e=environnement(enfant,[echec,succes],fileDe());
  await e.suivi.envoyerFile();
  assert.equal(e.suivi.enAttente(),1);assert.deepEqual(e.delais(),[33000]);
  await e.avancer(32999);assert.equal(e.envois.length,1);
  await e.avancer(1);assert.deepEqual(e.envois,[partie,partie]);
  assert.equal(e.suivi.enAttente(),0);assert.deepEqual(e.delais(),[]);
  await e.avancer(600000);assert.equal(e.envois.length,2);
});
test('panne persistante : quatre réessais progressifs maximum, résultat inchangé',async()=>{
  const e=environnement(enfant,Array(5).fill(echec),fileDe());
  await e.suivi.envoyerFile();
  for(const [i,d] of [33000,66000,132000,330000].entries()){
    assert.deepEqual(e.delais(),[d]);
    await e.avancer(d);assert.equal(e.envois.length,i+2);
  }
  assert.equal(e.suivi.enAttente(),1);assert.deepEqual(e.delais(),[]);
  await e.avancer(3600000);assert.equal(e.envois.length,5);
  assert.deepEqual(JSON.parse(e.memoire.get('uqSuivi.file')),[partie]);
});
test('hors ligne : pas de sollicitation ; le retour de la connexion relance une seule fois',async()=>{
  const e=environnement(enfant,[echec,succes],fileDe());
  await e.suivi.envoyerFile();e.navigator.onLine=false;e.events.get('offline')();
  assert.deepEqual(e.delais(),[]);await e.suivi.envoyerFile();await e.avancer(600000);
  assert.equal(e.envois.length,1);assert.equal(e.suivi.enAttente(),1);
  e.navigator.onLine=true;e.events.get('online')();await e.stabiliser();
  assert.deepEqual(e.envois,[partie,partie]);assert.equal(e.suivi.enAttente(),0);
});
test('onglet masqué : suspension, puis reprise temporisée quand redevient visible',async()=>{
  const e=environnement(enfant,[echec,succes],fileDe());
  await e.suivi.envoyerFile();e.document.visibilityState='hidden';e.events.get('visibilitychange')();
  await e.avancer(600000);assert.equal(e.envois.length,1);
  e.document.visibilityState='visible';e.events.get('visibilitychange')();assert.deepEqual(e.delais(),[33000]);
  await e.avancer(33000);assert.equal(e.suivi.enAttente(),0);assert.equal(e.envois.length,2);
});
test('confirmation bloquée : délai maximal, aucun effacement, reprise avec le même numéro',async()=>{
  let confirmer,signal;
  const e=environnement(enfant,[options=>{signal=options.signal;return new Promise(ok=>confirmer=ok);},succes],fileDe());
  const premier=e.suivi.envoyerFile();await e.stabiliser();
  assert.equal(e.envois.length,1);assert.deepEqual(e.delais(),[20000]);
  await e.avancer(19999);assert.equal(signal.aborted,false);
  await e.avancer(1);await premier;assert.equal(signal.aborted,true);
  assert.equal(e.suivi.enAttente(),1);assert.deepEqual(e.delais(),[33000]);
  await e.avancer(33000);assert.equal(e.suivi.enAttente(),0);assert.deepEqual(e.envois,[partie,partie]);
  confirmer(succes);await e.stabiliser();assert.equal(e.envois.length,2);assert.deepEqual(e.delais(),[]);
});
test('429 : le reste de la file attend la reprise, au lieu de multiplier les appels',async()=>{
  const memoire=fileDe(),partie2={...partie,_id:'partie-suivante'};
  memoire.set('uqSuivi.file',JSON.stringify([partie,partie2]));
  const e=environnement(enfant,[{status:429,body:{}},succes,succes],memoire);
  await e.suivi.envoyerFile();assert.deepEqual(e.envois,[partie]);assert.equal(e.suivi.enAttente(),2);
  await e.avancer(33000);assert.deepEqual(e.envois,[partie,partie,partie2]);assert.equal(e.suivi.enAttente(),0);
});
test('appels simultanés : un seul envoi en cours et pas de réessai immédiat supplémentaire',async()=>{
  let confirmer;
  const e=environnement(enfant,[()=>new Promise(ok=>confirmer=ok),succes],fileDe());
  const premier=e.suivi.envoyerFile(),second=e.suivi.envoyerFile();
  assert.equal(premier,second);await e.stabiliser();assert.equal(e.envois.length,1);
  confirmer(echec);await premier;assert.equal(e.envois.length,1);assert.deepEqual(e.delais(),[33000]);
  await e.avancer(33000);assert.equal(e.envois.length,2);assert.equal(e.suivi.enAttente(),0);
});
test('nouvelle partie pendant un envoi : elle est ensuite envoyée sans attendre une reconnexion',async()=>{
  let confirmer;
  const e=environnement(enfant,[()=>new Promise(ok=>confirmer=ok),succes],fileDe());
  const premier=e.suivi.envoyerFile();await e.stabiliser();
  e.suivi.debut();const second=e.suivi.enregistrer({titre:'Deuxième',score:1,total:1,questions:[]});
  assert.equal(e.suivi.enAttente(),2);
  confirmer(succes);await Promise.all([premier,second]);
  assert.equal(e.envois.length,2);assert.equal(e.envois[0]._id,partie._id);
  assert.notEqual(e.envois[1]._id,partie._id);assert.equal(e.suivi.enAttente(),0);assert.deepEqual(e.delais(),[]);
});
test('aperçu parent : aucune minuterie ni reprise au retour réseau',async()=>{
  const e=environnement({apercu:true,espace:'enfant',direct:true},[],fileDe(),'complete');
  await e.suivi.envoyerFile();await e.avancer(3600000);
  assert.equal(e.envois.length,0);assert.equal(e.suivi.enAttente(),1);assert.deepEqual(e.delais(),[]);
});
test('refus définitif : résultat gardé à part, aucun réessai automatique',async()=>{
  const e=environnement(enfant,[{status:400,body:{erreur:'Invalide'}}],fileDe());
  await e.suivi.envoyerFile();assert.equal(e.suivi.enAttente(),0);assert.equal(e.suivi.refuses(),1);assert.deepEqual(e.delais(),[]);
  await e.avancer(600000);assert.equal(e.envois.length,1);
});


// La confirmation doit concerner la partie affichée, pas simplement la file locale entière.
const nouvellePartie=()=>({titre:'Quiz de test',score:1,total:1,questions:[]});
test('indicateur : envoi, attente, réessai, confirmation ; désabonnement effectif',async()=>{
  const e=environnement(enfant,[echec,succes],new Map());
  const etats=[];
  const arreter=e.suivi.observerSynchronisation(x=>etats.push(x.etat));
  const premier=e.suivi.enregistrer(nouvellePartie());
  assert.equal(e.suivi.etatSynchronisation().etat,'envoi');
  await premier;
  assert.equal(e.suivi.etatSynchronisation().etat,'attente');
  await e.avancer(33000);
  assert.equal(e.suivi.etatSynchronisation().etat,'confirme');
  assert.deepEqual([...new Set(etats)],['attente','envoi','confirme']);
  assert.ok(etats.lastIndexOf('envoi')>etats.indexOf('attente'));
  const n=etats.length;arreter();e.events.get('storage')();assert.equal(etats.length,n);
});
test('indicateur : un refus définitif et une remise à zéro ne sont pas un succès',async()=>{
  for(const [response,attendu] of [[{status:400,body:{erreur:'refus'}},'refuse'],[{status:200,body:{ok:true,ignore:'remise à zéro'}},'ignore']]){
    const e=environnement(enfant,[response],new Map());
    await e.suivi.enregistrer(nouvellePartie());
    assert.equal(e.suivi.enAttente(),0);
    assert.equal(e.suivi.etatSynchronisation().etat,attendu);
  }
});
test('indicateur : aperçu et enregistrement désactivé ne revendiquent aucune confirmation',async()=>{
  const a=environnement({apercu:true,espace:'enfant',direct:true},[],new Map());
  await a.suivi.enregistrer(nouvellePartie()); assert.equal(a.suivi.etatSynchronisation(),null);
  const e=environnement(enfant,[],new Map([['uqSuivi.off','1']]));
  await e.suivi.enregistrer(nouvellePartie());assert.equal(e.envois.length,0);
  assert.equal(e.suivi.etatSynchronisation().etat,'desactive');
});
test('indicateur : réponse essai et disparition externe de la file restent non confirmées',async()=>{
  const e=environnement(enfant,[{status:201,body:{ok:true,essai:true}}],new Map());
  await e.suivi.enregistrer(nouvellePartie());assert.equal(e.suivi.etatSynchronisation().etat,'attente');
  e.memoire.set('uqSuivi.file','[]');
  e.events.get('storage')();assert.equal(e.suivi.etatSynchronisation().etat,'incertain');
});
test('indicateur : une ancienne partie confirmée ne valide pas la nouvelle en attente',async()=>{
  let confirmer;
  const e=environnement(enfant,[succes,()=>new Promise(ok=>confirmer=ok)],fileDe());
  const p=e.suivi.enregistrer(nouvellePartie());await e.stabiliser();
  assert.equal(e.envois.length,2);
  assert.equal(e.suivi.etatSynchronisation().etat,'envoi');
  confirmer(echec);await p;
  assert.equal(e.suivi.etatSynchronisation().etat,'attente');
  assert.equal(e.suivi.etatSynchronisation().autresAttente,0);
});
test('indicateur : les messages enfant/adulte sont distincts et les états non confirmés ne disent pas succès',()=>{
  const moteur=readFileSync(new URL('../moteur/commun/moteur-quiz.js',import.meta.url),'utf8');
  const debut=moteur.indexOf('function messageSynchronisation('),fin=moteur.indexOf('function noteEnvoi(',debut);
  assert.ok(debut>=0&&fin>debut);
  const message=new Function(moteur.slice(debut,fin)+'\nreturn messageSynchronisation;')();
  const enfant=(a,b)=>a, adulte=(a,b)=>b;
  const e={etat:'attente',durable:false,autresAttente:0,autresRefus:0};
  assert.match(message(e,enfant),/Réessaie .+ne ferme pas/);
  assert.match(message(e,adulte),/Réessayez .+ne fermez pas/);
  assert.equal(message({...e,etat:'confirme',durable:true},enfant),'Résultat enregistré.');
  for(const etat of ['envoi','attente','refuse','ignore','incertain','impossible','desactive']){
    assert.ok(message({...e,etat,durable:true},adulte));
    assert.doesNotMatch(message({...e,etat,durable:true},adulte),/^Résultat enregistré\./);
  }
  assert.equal(message(null,enfant),'');
});

test('indicateur : le même élément accessible est mis à jour puis désabonné en quittant le résultat',()=>{
  const moteur=readFileSync(new URL('../moteur/commun/moteur-quiz.js',import.meta.url),'utf8');
  const debut=moteur.indexOf('let arreterNoteEnvoi = null;'),fin=moteur.indexOf('function refaireErreurs()',debut);
  const elements=[],observateurs=new Set();
  const bouton={isConnected:true,before:n=>{n.isConnected=true;elements.push(n);}};
  const document={createElement:()=>({dataset:{},attrs:{},textContent:'',isConnected:false,
    setAttribute(k,v){this.attrs[k]=v;},remove(){this.isConnected=false;}})};
  const snapshot={etat:'attente',durable:true,autresAttente:0,autresRefus:0};
  const Suivi={enAttente:()=>1,etatSynchronisation:()=>snapshot,observerSynchronisation:fn=>{observateurs.add(fn);return ()=>observateurs.delete(fn);}};
  const window={__UQ:{espace:'enfant'},Suivi};
  const api=new Function('window','Suivi','document','appli','registreQuiz',
    "let state='result';\n"+moteur.slice(debut,fin)+"\nreturn {noteEnvoi,nettoyerNoteEnvoi,quitter:()=>{state='q';nettoyerNoteEnvoi();}};")
    (window,Suivi,document,()=>({querySelector:()=>bouton}),(a,b)=>a);
  api.noteEnvoi(Promise.resolve());assert.equal(elements.length,1);assert.equal(observateurs.size,1);
  assert.equal(elements[0].attrs.role,'status');assert.equal(elements[0].dataset.etat,'attente');
  for(const fn of observateurs)fn({...snapshot,etat:'envoi'});
  assert.equal(elements[0].dataset.etat,'envoi');
  for(const fn of observateurs)fn({...snapshot,etat:'confirme'});
  assert.equal(elements[0].textContent,'Résultat enregistré.');assert.equal(elements.length,1);
  api.quitter();assert.equal(observateurs.size,0);
  window.__UQ.apercu=true;api.noteEnvoi(Promise.resolve());assert.equal(observateurs.size,0);
});
