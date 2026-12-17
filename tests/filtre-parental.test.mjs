import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/Code.gs',import.meta.url),'utf8');
const a=src.indexOf('/*FILTRE-DEBUT*/'),b=src.indexOf('/*FILTRE-FIN*/');
assert.ok(a>=0&&b>a);
const {filtreParental_,filtreRefus_}=new Function(src.slice(a,b)+'\nreturn {filtreParental_,filtreRefus_};')();
const q=(texte,extra={})=>({type:'qcm',q:texte,opts:['a','b'],a:0,exp:'',...extra});
const cats=(r,k)=>r[k].map(c=>c.categorie);

test('bloque insultes, mots crus et injures, même déguisés',()=>{
  for(const t of ['Qui est un connard ?','Espèce de s4l0pe','Fils de pute','What the fuck is that?','Sale arabe !','Une partouze','Quel enculé','Il est puuuute'])
    assert.equal(filtreParental_([q(t)],'Quiz',[]).bloquants.length,1,t);
});
test('cherche aussi dans les choix, l’explication, le titre et « À retenir »',()=>{
  assert.equal(filtreParental_([q('Capitale ?',{opts:['Paris','connasse']})],'Quiz',[]).bloquants[0].n,1);
  assert.equal(filtreParental_([q('Capitale ?',{exp:'merde alors'})],'Quiz',[]).avertissements[0].categorie,'gros mot');
  assert.equal(filtreParental_([q('Capitale ?')],'Quiz de salope',[]).bloquants[0].n,0);
  assert.equal(filtreParental_([q('Capitale ?')],'Quiz',['Le cannabis est dangereux']).avertissements[0].n,0);
});
test('avertit sur les sujets sensibles légitimes',()=>{
  const r=filtreParental_([q('Le cannabis est une drogue ?'),q('Le suicide de Cléopâtre'),q('Le viol est un crime'),q('Voir https://exemple.com'),q('Le Code noir et les « nègres »')],'Quiz',[]);
  assert.deepEqual(r.bloquants,[]);
  assert.deepEqual(cats(r,'avertissements'),['drogue','violence','sexualité','adresse web','propos haineux']);
  assert.match(filtreRefus_([{n:2,categorie:'insulte',mot:'connard'}]),/question 2/);
});
test('aucun faux positif sur des leçons ordinaires',()=>{
  const textes=['Le pénis et le vagin sont des organes reproducteurs','La violette est une fleur','Le violon a quatre cordes','La violence est punie','Un cul-de-sac',
    'Le con de Spanish : café con leche','I like pros and cons','The dog will bite','Le chat et la chatte','L’héroïne du roman','Le sexe de la fleur','Le joint de la porte',
    'Une putréfaction','Computer','Assassinat d’Henri IV','La tortue','Les décapotables','Pédestre','Le CO2 et H2O','La 4e et le 1er','La FDP allemande',
    'Éducation sexuelle : puberté, règles, contraception','Le crack boursier de 1929','Photo shoot','Le bâton','Disputer','Concombre','Sucette',
    'Le baiser de Rodin','Analyse ce texte de Rabelais'];
  const r=filtreParental_(textes.map(t=>q(t)),'Révisions',[]);
  assert.deepEqual(r.bloquants,[]);
  assert.deepEqual(r.avertissements.map(c=>c.mot),['fdp']);
});
test('ignore les dessins et les adresses de SoccaQuiz',()=>{
  const r=filtreParental_([q('Légende',{svg:'<image href="https://leian.github.io/UNIVERSALQUIZ/illustrations/a.webp"/> connard',fig:'A(1,1)'}),q('Voir soccaquiz.fr/aide.html')],'Quiz',[]);
  assert.deepEqual(r,{bloquants:[],avertissements:[]});
});

test('console : même bloc que le site, propositions en lignes',()=>{
  const con=readFileSync(new URL('../console/Code.gs',import.meta.url),'utf8');
  const c=con.slice(con.indexOf('/*FILTRE-DEBUT*/'),con.indexOf('/*FILTRE-FIN*/'));
  assert.ok(c.length>100);
  assert.equal(c,src.slice(a,b));
  const {filtreLignes_,filtreResume_}=new Function(c+'\nreturn {filtreLignes_,filtreResume_};')();
  const r=filtreLignes_('T|Quiz du cannabis|x|sciences\n## Notions|🧪\nQ|Capitale ?|Paris|Lyon|exp=x\nQ|Qui est un connard ?|a|b\nF|coeur|bibli:coeur\nM|À retenir');
  assert.deepEqual(r.bloquants.map(x=>x.n),[2]);
  assert.deepEqual(r.avertissements.map(x=>[x.n,x.categorie]),[[0,'drogue']]);
  assert.deepEqual(filtreResume_(r).map(x=>[x.n,x.b]),[[2,1],[0,0]]);
  assert.equal(filtreResume_({bloquants:[],avertissements:[]}),null);
  assert.deepEqual(filtreLignes_('Q|Schéma|svg=<svg xmlns="http://www.w3.org/2000/svg"></svg>|b').avertissements,[]);
});
