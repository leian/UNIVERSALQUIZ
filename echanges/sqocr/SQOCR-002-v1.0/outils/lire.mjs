// Découpe chaque page en lignes, avec le moteur du prototype exécuté nativement. usage : lire.mjs pages.json dossierImages sortie part/total
import ortN from 'onnxruntime-node'; import jpeg from 'jpeg-js'; import { readFileSync as R, writeFileSync as W, existsSync as X } from 'node:fs';
import { creerMoteur } from '../../SQOCR-001-v1.0/prototype/moteur/moteur.mjs'; // onnxruntime-node et jpeg-js à installer
const C=new URL('../../SQOCR-001-v1.0/prototype/composants/',import.meta.url).pathname,[,,liste,img,O,p]=process.argv,[a,b]=p.split('/').map(Number);
const ort={Tensor:ortN.Tensor,InferenceSession:{create:(x,o)=>ortN.InferenceSession.create(x,{graphOptimizationLevel:'all',intraOpNumThreads:1,interOpNumThreads:1})}};
const m=await creerMoteur(ort,{det:R(C+'det.onnx'),rec:R(C+'rec-fr.onnx'),alphabet:JSON.parse(R(C+'alphabet-fr.json')),nom:'x'}); let n=0,t0=Date.now();
const L=JSON.parse(R(liste)); for(let i=a;i<L.length;i+=b){const v=L[i]; if(X(`${O}/j/${v.id}.json`))continue;
 try{const g=jpeg.decode(R(`${img}/${v.fichier}`),{useTArray:true,maxMemoryUsageInMB:2048}); const r=await m.lirePage({w:g.width,h:g.height,d:new Uint8ClampedArray(g.data.buffer,g.data.byteOffset,g.data.length)},{diagnostic:true,confianceMin:0});
 const S=r.diagnostic.map((l,k)=>{const f=`${v.id}_${String(k).padStart(3,'0')}.jpg`; W(`${O}/l/${f}`,jpeg.encode({width:l.crop.w,height:l.crop.h,data:l.crop.d},93).data); return{f,quad:l.quad,t:r.page.lignes.find(z=>z.quad===l.quad)?.texte}}); W(`${O}/j/${v.id}.json`,JSON.stringify(S))}catch(e){console.log('ERREUR',v.id,String(e).slice(0,200))}
 if(++n%10===0)console.log(a,n,Math.round((Date.now()-t0)/1000),'s')} console.log('FIN',a)
