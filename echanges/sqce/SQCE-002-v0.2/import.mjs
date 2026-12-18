// SoccaQuiz (leian) — CC BY-NC 4.0
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

export const lire = chemin => readFileSync(new URL('../../../'+chemin,import.meta.url),'utf8');
const source = lire('build/Code.gs');
const brut = {}, trace = {};
vm.runInNewContext(source, brut);
// Point de mesure avant enrichissement, dans une deuxième VM exclusivement.
const marque = 'liste.slice().forEach(x => { const s = x.replace(';
assert.equal(source.split(marque).length,2);
vm.runInNewContext(source.replace(marque,'globalThis.initiale = liste.slice(); '+marque),trace);

export function importer(lignes) {
  function lireQuestion(ctx) {
    const d = ctx.lireFormatLignes_(lignes);
    assert.equal(d.questions.length,1);
    const item = ctx.normaliserQuestion_(d.questions[0],0,[],d);
    assert.equal(item.type,'input');
    return structuredClone(item);
  }
  const item = lireQuestion(brut);
  trace.initiale = null;
  assert.deepEqual(lireQuestion(trace),item);
  const explicites = [...new Set(trace.initiale)];
  assert.ok(explicites.length);
  return {...item,explicites,deduites:item.ans.filter(a => !explicites.includes(a))};
}

export const lignes = (mat,q,att) => 'T|Essai||'+mat+'|🐱\n## Test\nS|'+q+'|'+att+'|';

export function cycle() {
  const maison = att => importer(lignes('francais','Recopie le groupe nominal.',att));
  const a = maison('la maison'), b = maison('la maison;maison');
  assert.deepEqual(a.deduites,['maison']);
  assert.deepEqual(b.deduites,[]);
  assert.deepEqual(a.ans,b.ans);
  assert.deepEqual(maison('l’école;le chat;des rues;une île').deduites,['école','chat','rues','île']);
  assert.deepEqual(maison('a cat').deduites,[]);
  const json = {type:'input',q:a.q,ans:['le lac'],a:'une rive',reponse:'la mer',alt:['la mer','lac']};
  const normaliser = ctx => structuredClone(ctx.normaliserQuestion_(json,0,[],{}));
  const combinee = normaliser(brut);
  assert.deepEqual(normaliser(trace),combinee);
  assert.deepEqual([...trace.initiale],['le lac','une rive','la mer','la mer','lac']);
  assert.deepEqual(combinee.ans,['le lac','une rive','la mer','lac','rive','mer']);
  const cfg = {titre:'Test',matiere:'francais',questions:[{type:a.type,q:a.q,ans:a.ans,cat:a.cat}]};
  const edition = brut.questionEditable_(cfg.questions[0],0);
  assert.deepEqual([...edition.reponses],a.ans);
  const retour = importer(brut.lignesDeQuiz_(cfg));
  assert.deepEqual(retour.explicites,b.explicites);
  // Seules la garde d'accès, la lecture, l'empreinte et la persistance sont simulées.
  Object.assign(brut,{interdit_:()=>false,quizModifiable_:()=>({cfg}),
    empreinteQuestions_:()=>'test',remplacerQuiz_:(_f,_c,texte)=>({texte})});
  const modif = brut.apiModifierQuestions('Test',{u:'test',champs:{0:{reponses:['la maison']}}});
  assert.equal(modif.modifiees,1);
  assert.deepEqual([...cfg.questions[0].ans],['la maison']);
  assert.deepEqual(importer(modif.texte).ans,a.ans);
  return {a,b};
}
