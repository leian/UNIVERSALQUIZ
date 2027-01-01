// Associe chaque ligne détectée au passage de la transcription qui lui ressemble le plus.
import { readFileSync, writeFileSync } from 'node:fs'; import { normaliser } from '../../evaluation/mesures.mjs';
const TR=process.env.TRAVAIL.replace(/\/$/,'')+'/';
const V=Object.fromEntries(JSON.parse(readFileSync(process.env.CORPUS+'/verite.json')).map(v=>[v.id,v.lignes])), D=JSON.parse(readFileSync(TR+'reel/reel.json'));
// meilleur passage de b (dans une seule ligne vraie) avec son début
function pass(a,b){let p=Array.from({length:b.length+1},(_,j)=>[0,j]);for(let i=1;i<=a.length;i++){const c=[[i,0]];for(let j=1;j<=b.length;j++){const x=[p[j-1][0]+(a[i-1]===b[j-1]?0:1),p[j-1][1]],y=[p[j][0]+1,p[j][1]],z=[c[j-1][0]+1,c[j-1][1]];c[j]=x[0]<=y[0]&&x[0]<=z[0]?x:y[0]<=z[0]?y:z}p=c}let k=0;for(let j=1;j<=b.length;j++)if(p[j][0]<p[k][0])k=j;return{d:p[k][0],a:p[k][1],b:k}}
let n=0,t=0;for(const l of D){let best=null;for(const v of V[l.page]){const b=v.normalize('NFC').replace(/\s+/g,' ').trim(),B=b.toLowerCase();for(const h of l.deux){const a=normaliser(h.texte).toLowerCase();if(!a.length)continue;const r=pass(a,B),q=r.d/a.length;if(!best||q<best.q)best={q,b,...r,la:a.length}}}
 l.q=best?best.q:1;l.t=null;if(best&&(best.q<.34&&best.la>=4||best.q<=.5&&best.la>=14||best.q===0&&best.la>=2)){let{a,b}=best,s=best.b===undefined?'':0;const T=V[l.page].map(v=>v.normalize('NFC').replace(/\s+/g,' ').trim());
  let z=best.bt??null;l.t=null;l._=[a,best]}t++}
// second passage propre : texte de la ligne, élargi aux mots entiers
for(const l of D){if(!l._)continue;const[,m]=l._;delete l._;let ligne=null,q=9,r0;for(const v of V[l.page]){const b=v.normalize('NFC').replace(/\s+/g,' ').trim();for(const h of l.deux){const a=normaliser(h.texte).toLowerCase();if(!a.length)continue;const r=pass(a,b.toLowerCase());if(r.d/a.length<q){q=r.d/a.length;ligne=b;r0=r}}}
 let{a,b}=r0;while(a>0&&ligne[a-1]!==' '&&a>r0.a-4)a--;while(b<ligne.length&&ligne[b]!==' '&&b<r0.b+4)b++;l.t=ligne.slice(a,b).trim();n++}
writeFileSync(TR+'reel/etiq.json',JSON.stringify(D));const P={};for(const l of D){const p=P[l.page]??={type:l.type,l:0,e:0,c:0,vrai:V[l.page].join('').length};p.l++;if(l.t){p.e++;p.c+=l.t.length}}console.table(P);
