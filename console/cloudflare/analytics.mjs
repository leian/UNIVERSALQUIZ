// Lecture agrégée du compte Cloudflare (recette, ou production autorisée).
// Aucun identifiant, secret, message fournisseur ou donnée famille dans la réponse.
const URL_API='https://api.cloudflare.com/client/v4/graphql';
// Deux jeux indépendants : un échec GraphQL D1 ne masque pas un relevé Workers valide.
const WORKERS_QUERY=`query SoccaQuizWorkers($accountTag: string!, $start: Time!, $end: Time!) {
  viewer { accounts(filter: {accountTag: $accountTag}) {
    workersInvocationsAdaptive(limit: 1, filter: {datetime_geq: $start, datetime_leq: $end}) {
      sum { requests }
    }
  } }
}`;
const D1_QUERY=`query SoccaQuizD1($accountTag: string!, $day: Date!) {
  viewer { accounts(filter: {accountTag: $accountTag}) {
    d1AnalyticsAdaptiveGroups(limit: 1, filter: {date_geq: $day, date_leq: $day}) {
      sum { rowsRead rowsWritten }
    }
  } }
}`;
const nombre=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER?n:null;
const total=(rows,key)=>Array.isArray(rows)&&rows.length===1?nombre(rows[0]?.sum?.[key]):null;
// Catégories fermées, jamais le contenu (messages, chemins, extensions ou autres champs fournisseur).
function causeGraphql(errors){
  if(!Array.isArray(errors)||!errors.length)return 'graphql';
  const messages=errors.map(e=>typeof e?.message==='string'?e.message.slice(0,512):'');
  if(messages.some(m=>/does not have access to the path|not authorized|unauthorized|permission denied|access denied/i.test(m)))return 'graphql_acces';
  if(messages.some(m=>/cannot query field|unknown argument|unknown type|unknown field|validation failed|invalid value/i.test(m)))return 'graphql_schema';
  if(messages.some(m=>/rate limit|too many requests/i.test(m)))return 'graphql_limite';
  return 'graphql';
}
async function lireJeu(env,fetcher,signal,query,variables,extraire){
  let http=null;
  const echec=(cause,etat='indisponible')=>({diagnostic:{etat,cause,http},mesures:{}});
  try{
    const r=await fetcher(URL_API,{method:'POST',redirect:'manual',signal,
      headers:{Accept:'application/json','Content-Type':'application/json',Authorization:'Bearer '+env.CLOUDFLARE_ANALYTICS_TOKEN},
      body:JSON.stringify({query,variables})});
    http=Number.isInteger(r.status)&&r.status>=100&&r.status<=599?r.status:null;
    if(http!==null&&http>=300&&http<400)return echec('redirection');
    if(!r.ok)return echec('http',http===401||http===403?'refuse':http===429?'limite':'indisponible');
    const reader=r.body?.getReader();if(!reader)return echec('reponse');
    // Plafond indépendant 64 Kio par jeu; délai commun aux deux lectures.
    let taille=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;taille+=value.length;if(taille>65536){void reader.cancel().catch(()=>{});return echec('taille');}chunks.push(value);}
    const bytes=new Uint8Array(taille);let i=0;for(const c of chunks){bytes.set(c,i);i+=c.length;}
    let j;try{j=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{return echec('reponse');}
    if(!j||typeof j!=='object')return echec('reponse');
    if(j.errors!=null&&(!Array.isArray(j.errors)||j.errors.length)){
      const cause=causeGraphql(j.errors);
      return echec(cause,cause==='graphql_acces'?'refuse':cause==='graphql_limite'?'limite':'indisponible');
    }
    const comptes=j.data?.viewer?.accounts;if(!Array.isArray(comptes)||comptes.length!==1)return echec('compte');
    const mesures=extraire(comptes[0]),n=Object.values(mesures).filter(v=>v!==null).length;
    return {mesures,diagnostic:{etat:n===Object.keys(mesures).length?'ok':n?'partiel':'sans_donnees',cause:n===Object.keys(mesures).length?'aucune':'donnees',http}};
  }catch{return echec(signal.aborted?'delai':'reseau');}
}
export async function lireAnalytics(env,fetcher=fetch,now=Date.now,delai=6000){
  const date=new Date(now()).toISOString(),jour=date.slice(0,10);
  const base={jourUTC:jour,luA:date,mesures:{workers:null,d1Lectures:null,d1Ecritures:null}};
  const actif=env.RECEPTION_ADMIN_ACTIVE==='recette'||env.RECEPTION_ADMIN_ACTIVE==='production'&&env.ADMIN_ROLLOUT==='autorise';
  if(!actif||typeof env.CLOUDFLARE_ANALYTICS_TOKEN!=='string'||!env.CLOUDFLARE_ANALYTICS_TOKEN.trim()||!/^[a-f0-9]{32}$/i.test(env.CLOUDFLARE_ANALYTICS_ACCOUNT_ID||''))return {...base,etat:'non_configure'};
  const controle=new AbortController(),timer=setTimeout(()=>controle.abort(),delai),accountTag=env.CLOUDFLARE_ANALYTICS_ACCOUNT_ID;
  try{
    const [w,d]=await Promise.all([
      lireJeu(env,fetcher,controle.signal,WORKERS_QUERY,{accountTag,start:jour+'T00:00:00.000Z',end:date},a=>({workers:total(a?.workersInvocationsAdaptive,'requests')})),
      lireJeu(env,fetcher,controle.signal,D1_QUERY,{accountTag,day:jour},a=>({d1Lectures:total(a?.d1AnalyticsAdaptiveGroups,'rowsRead'),d1Ecritures:total(a?.d1AnalyticsAdaptiveGroups,'rowsWritten')}))
    ]);
    const mesures={...base.mesures,...w.mesures,...d.mesures},n=Object.values(mesures).filter(v=>v!==null).length;
    const etats=[w.diagnostic.etat,d.diagnostic.etat];
    const etat=n===3?'ok':n?'partiel':etats.every(e=>e==='sans_donnees')?'sans_donnees':etats.every(e=>e==='refuse')?'refuse':etats.every(e=>e==='limite')?'limite':'indisponible';
    return {...base,mesures,etat,diagnostics:{workers:w.diagnostic,d1:d.diagnostic}};
  }finally{clearTimeout(timer);}
}
