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
  const events=new Map(),envois=[];
  const stockage={getItem:k=>memoire.get(k)??null,setItem:(k,v)=>memoire.set(k,String(v)),removeItem:k=>memoire.delete(k)};
  const window={__UQ:config,addEventListener:(nom,fn)=>events.set(nom,fn)};
  const document={readyState:etat,title:'Quiz test'};
  const fetch=async (url,options)=>{
    envois.push(JSON.parse(options.body));
    const r=reponses.shift();
    if(r instanceof Error)throw r;
    if(!r)throw Error('Envoi inattendu');
    return {ok:r.status>=200&&r.status<300,status:r.status,json:async()=>r.body};
  };
  runInNewContext(src,{window,document,localStorage:stockage,location:{protocol:'https:',pathname:'/quiz-test.html'},navigator:{userAgent:'Test'},fetch,setTimeout:fn=>fn(),console});
  return {suivi:window.Suivi,events,envois,memoire};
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
