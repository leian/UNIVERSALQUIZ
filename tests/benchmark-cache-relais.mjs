// Benchmark synthétique, sans accès réseau, ni données familiales.
// Exécution : node --expose-gc tests/benchmark-cache-relais.mjs
import {performance} from 'node:perf_hooks';
const quantile=(a,q)=>a.slice().sort((x,y)=>x-y)[Math.ceil(a.length*q)-1];
function fixture(n,profils){
  const tableurs={},dossiers={};
  for(let p=0;p<profils;p++){
    const id='d'+p; dossiers[id]={id,name:'Profil '+p,parents:['root']};
    const lignes=[['id','date','joueur','quiz','titre','matiere','score','total','duree','dateLocale','appareil','cats','questions','mode']];
    for(let i=p;i<n;i+=profils){
      const questions=Array.from({length:10},(_,k)=>({q:'Question '+k,cat:'Notion '+(k%3),ok:k!==8,k:'q'+k,donne:k!==8?'Réponse correcte':'Erreur',attendu:'Réponse correcte',...(k===8?{o:JSON.stringify({type:'qcm',q:'Question '+k,opts:['A','B','C'],a:'A',exp:'Explication pédagogique'})}:{})}));
      lignes.push(['r'+i,'2026-01-01T10:00:00Z','profil'+p,'quiz'+(i%25),'Exercice de révision','maths','9','10','60','2026-01-01T10:00:00Z','mobile','{}',JSON.stringify(questions),'normal']);
    }
    tableurs['t'+p]={id:'t'+p,name:'Résultats',parents:[id],feuilles:[{sheetId:0,title:'Parties',index:0,lignes}]};
    tableurs['q'+p]={id:'q'+p,name:'Quiz',parents:[id],feuilles:[{sheetId:0,title:'Fichiers',index:0,lignes:Array.from({length:25},(_,i)=>['quiz'+i,'Exercice '+i,'2026-01-01','2026-01-01','x'.repeat(4096)])}]};
  }
  return {dossiers,tableurs,permissions:{}};
}
for(const n of [100,1000,10000])for(const profils of [1,3,6]){
  const magasin=fixture(n,profils), cache={}, mesures=[];
  const octets=Buffer.byteLength(JSON.stringify(magasin));
  for(let i=0;i<5;i++){structuredClone(magasin);structuredClone(cache);}
  if(global.gc)global.gc();
  for(let i=0;i<30;i++){const debut=performance.now();const copie=structuredClone(magasin);structuredClone(cache);mesures.push(performance.now()-debut);if(Object.keys(copie.tableurs).length!==2*profils)throw Error('copie incomplète');}
  console.log(JSON.stringify({parties:n,profils,octets,p50_ms:+quantile(mesures,.5).toFixed(3),p95_ms:+quantile(mesures,.95).toFixed(3),iterations:mesures.length}));
}
