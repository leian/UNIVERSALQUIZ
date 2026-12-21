// Lecture agrégée du compte Cloudflare, exclusivement en recette.
// Aucun identifiant, secret, message fournisseur ou donnée famille dans la réponse.
const URL_API='https://api.cloudflare.com/client/v4/graphql';
const QUERY=`query SoccaQuizQuotas($accountTag: string!, $start: Time!, $end: Time!, $day: Date!) {
  viewer { accounts(filter: {accountTag: $accountTag}) {
    workersInvocationsAdaptive(limit: 1, filter: {datetime_geq: $start, datetime_leq: $end}) {
      sum { requests }
    }
    d1AnalyticsAdaptiveGroups(limit: 1, filter: {date_geq: $day, date_leq: $day}) {
      sum { rowsRead rowsWritten }
    }
  } }
}`;
const nombre=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER?n:null;
const total=(rows,key)=>Array.isArray(rows)&&rows.length===1?nombre(rows[0]?.sum?.[key]):null;
export async function lireAnalytics(env,fetcher=fetch,now=Date.now,delai=6000){
  const date=new Date(now()).toISOString(),jour=date.slice(0,10);
  const base={jourUTC:jour,luA:date,mesures:{workers:null,d1Lectures:null,d1Ecritures:null}};
  if(env.RECEPTION_ADMIN_ACTIVE!=='recette'||typeof env.CLOUDFLARE_ANALYTICS_TOKEN!=='string'||!env.CLOUDFLARE_ANALYTICS_TOKEN.trim()||!/^[a-f0-9]{32}$/i.test(env.CLOUDFLARE_ANALYTICS_ACCOUNT_ID||''))return {...base,etat:'non_configure'};
  const controle=new AbortController(),timer=setTimeout(()=>controle.abort(),delai);
  try{
    const r=await fetcher(URL_API,{method:'POST',redirect:'error',signal:controle.signal,
      headers:{Accept:'application/json','Content-Type':'application/json',Authorization:'Bearer '+env.CLOUDFLARE_ANALYTICS_TOKEN},
      body:JSON.stringify({query:QUERY,variables:{accountTag:env.CLOUDFLARE_ANALYTICS_ACCOUNT_ID,start:jour+'T00:00:00.000Z',end:date,day:jour}})});
    if(!r.ok)return {...base,etat:r.status===401||r.status===403?'refuse':r.status===429?'limite':'indisponible'};
    // Réponse bornée pendant la lecture, délai appliqué également au corps.
    const reader=r.body?.getReader();if(!reader)return {...base,etat:'indisponible'};
    let taille=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;taille+=value.length;if(taille>65536){await reader.cancel();return {...base,etat:'indisponible'};}chunks.push(value);}
    const bytes=new Uint8Array(taille);let i=0;for(const c of chunks){bytes.set(c,i);i+=c.length;}
    const j=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    // Même si le serveur renvoie des données partielles, ne pas sous-estimer un total en présence d'erreurs GraphQL.
    if(j.errors!=null&&(!Array.isArray(j.errors)||j.errors.length))return {...base,etat:'indisponible'};
    const comptes=j.data?.viewer?.accounts;if(!Array.isArray(comptes)||comptes.length!==1)return {...base,etat:'indisponible'};
    const a=comptes[0],mesures={workers:total(a?.workersInvocationsAdaptive,'requests'),d1Lectures:total(a?.d1AnalyticsAdaptiveGroups,'rowsRead'),d1Ecritures:total(a?.d1AnalyticsAdaptiveGroups,'rowsWritten')};
    const n=Object.values(mesures).filter(v=>v!==null).length;
    return {...base,mesures,etat:n===3?'ok':n?'partiel':'sans_donnees'};
  }catch{return {...base,etat:'indisponible'};}finally{clearTimeout(timer);}
}
