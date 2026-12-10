import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const moteur=readFileSync(new URL('../moteur/commun/moteur-quiz.js',import.meta.url),'utf8');
const animations=readFileSync(new URL('../moteur/commun/animations.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../moteur/commun/moteur-quiz.css',import.meta.url),'utf8');
const a=moteur.indexOf('  function activationSvg('), b=moteur.indexOf('\n  }',a)+4;
assert.ok(a>=0&&b>a);
const activer=new Function(moteur.slice(a,b)+'\nreturn activationSvg;')();
for(const key of ['Enter',' ']) test('SVG: '+JSON.stringify(key)+' active exactement une fois',()=>{
  let n=0,p=0,s=0;
  activer({key,preventDefault:()=>p++,stopPropagation:()=>s++},()=>n++);
  assert.deepEqual([n,p,s],[1,1,1]);
});
for(const e of [{key:'Tab'},{key:'Enter',repeat:true},{key:'Enter',defaultPrevented:true},{key:'Enter',isComposing:true},{key:'Enter',ctrlKey:true},{key:' ',altKey:true},{key:'Enter',shiftKey:true},{key:'Enter',metaKey:true}]) test('SVG ignore '+JSON.stringify(e),()=>{
  activer({...e,preventDefault:()=>assert.fail('preventDefault'),stopPropagation:()=>assert.fail('stopPropagation')},()=>assert.fail('activation'));
});
const debut=moteur.indexOf("  document.addEventListener('keydown', e => {",moteur.indexOf('touche Entrée (écouteur global)'));
const fin=moteur.indexOf('\n  });',debut)+6;
assert.ok(debut>=0&&fin>debut);
function entree(e,dialogue=false){
  let handler,n=0,p=0;
  const document={addEventListener:(type,f)=>{handler=f},querySelector:()=>dialogue?{}:null,getElementById:()=>null};
  new Function('document','C','state','debloquerVoix','startQuiz',moteur.slice(debut,fin))(document,{},'start',()=>{},()=>n++);
  handler({key:'Enter',preventDefault:()=>p++,...e});
  return [n,p];
}
test('Entrée normale démarre le quiz',()=>assert.deepEqual(entree({}),[1,1]));
test('Entrée ignore le dialogue ouvert',()=>assert.deepEqual(entree({},true),[0,0]));
for(const flag of ['repeat','defaultPrevented','isComposing','ctrlKey','altKey','metaKey','shiftKey']) test('Entrée ignore '+flag,()=>assert.deepEqual(entree({[flag]:true}),[0,0]));
test('Entrée laisse agir le contrôle focalisé',()=>assert.deepEqual(entree({target:{closest:()=>true}}),[0,0]));
const ac=animations.indexOf('  const calme ='), ae=animations.indexOf('\n',ac), vc=animations.indexOf('  function vibrer('), ve=animations.indexOf('\n',vc);
assert.ok(ac>=0&&ae>ac&&vc>=0&&ve>vc);
function vibration(reduit,disponible=true){
  const appels=[];
  const vibrer=new Function('matchMedia','navigator',animations.slice(ac,ae)+'\n'+animations.slice(vc,ve)+'\nreturn vibrer;')(()=>({matches:reduit}),disponible?{vibrate:m=>appels.push(m)}:{});
  vibrer([30,50,30]); return appels;
}
test('Vibration normale conservée',()=>assert.deepEqual(vibration(false),[[30,50,30]]));
test('Vibration supprimée en mode réduit',()=>assert.deepEqual(vibration(true),[]));
test('Absence API vibration tolérée',()=>assert.deepEqual(vibration(false,false),[]));
test('Pulsation micro coupée en mode réduit',()=>assert.match(css,/@media \(prefers-reduced-motion: reduce\) \{ \.ex-micro\.actif \{ animation: none !important; \} \}/));
