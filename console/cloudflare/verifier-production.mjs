// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
// Après un déploiement : la console renvoie vers Access sans session, et la réception est ouverte ou fermée comme demandé.
// Lecture seule : la correction demandée porte un code qui n'existe pas.
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {ORIGINES,PHASES} from './config-production.mjs';
export async function verifier(phase,fetcher=fetch,attendre=5000){
  if(!Object.hasOwn(PHASES,phase||''))throw Error('Phase de production inconnue.');
  const opts=()=>({redirect:'manual',signal:AbortSignal.timeout(15000)});
  let raison='';
  // Une nouvelle version peut mettre quelques secondes à être servie partout.
  for(let essai=0;essai<6;essai++){
    if(essai)await new Promise(r=>setTimeout(r,attendre));
    try{
      const c=await fetcher('https://soccaquiz-console.soccaquiz.workers.dev/',opts()), lieu=c.headers.get('location');
      if(c.status<300||c.status>399||!lieu||!new URL(lieu).hostname.endsWith('.cloudflareaccess.com')){raison='Redirection Access non confirmée : bloquer la console.';continue;}
      const r=await fetcher('https://soccaquiz-reception.soccaquiz.workers.dev/?correction='+'0'.repeat(32),{...opts(),headers:{Origin:ORIGINES[0]}});
      const attendu=PHASES[phase].reception?200:503;
      if(r.status!==attendu){raison='Réception : HTTP '+r.status+' au lieu de '+attendu+'.';continue;}
      return 'Access confirmé ; réception '+(attendu===200?'ouverte':'fermée')+'.';
    }catch{raison='Réseau indisponible.';}
  }
  throw Error(raison);
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(await verifier(process.env.PHASE_PRODUCTION));
