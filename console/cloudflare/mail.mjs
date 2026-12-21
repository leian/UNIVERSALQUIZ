// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
export const ADMIN='soccaquiz@gmail.com';
const b64=s=>btoa(Array.from(new TextEncoder().encode(s),b=>String.fromCharCode(b)).join(''));
export const emailValide=s=>typeof s==='string'&&s.length<=254&&/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z]{2,24}$/i.test(s);
const titre=s=>'=?UTF-8?B?'+b64(s)+'?=';
export function messageBrut(to,subject,body,html=null) {
  if(!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z]{2,24}$/i.test(to)||to.length>254||/[\r\n]/.test(subject))throw Error('Adresse ou sujet invalide.');
  const partie=(mime,contenu)=>['Content-Type: '+mime+'; charset=UTF-8','Content-Transfer-Encoding: base64','',(b64(contenu).match(/.{1,76}/g)||[]).join('\r\n')];
  const lignes=['From: SoccaQuiz <'+ADMIN+'>','To: '+to,'Subject: '+titre(subject),'MIME-Version: 1.0'];
  if(html!==null){const b='sq-'+crypto.randomUUID();lignes.push('Content-Type: multipart/alternative; boundary="'+b+'"','','--'+b,...partie('text/plain',body),'--'+b,...partie('text/html',html),'--'+b+'--');}
  else lignes.push(...partie('text/plain',body));
  return b64(lignes.join('\r\n')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
export function mailConfigure(env,prod=false){
  return !!(env.GMAIL_CLIENT_ID&&env.GMAIL_CLIENT_SECRET&&env.GMAIL_REFRESH_TOKEN)&&(prod
    ?env.MAIL_ACTIVE==='production'&&env.RECEPTION_ADMIN_ACTIVE==='production'&&env.ADMIN_ROLLOUT==='autorise'
    :env.MAIL_ACTIVE==='recette'&&env.RECEPTION_ADMIN_ACTIVE==='recette'&&!env.ADMIN_ROLLOUT);
}
// Le jeton reste interne. Seules des catégories fermées sortent du diagnostic.
async function obtenirJeton(env,fetcher){
  let controle,timer,http=null;
  try{controle=new AbortController();timer=setTimeout(()=>controle.abort(),8000);}
  catch{return {etat:'echec',cause:'preparation_delai',http:null};}
  try{
    const token=await fetcher('https://oauth2.googleapis.com/token',{method:'POST',redirect:'manual',signal:controle.signal,headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:env.GMAIL_CLIENT_ID,client_secret:env.GMAIL_CLIENT_SECRET,refresh_token:env.GMAIL_REFRESH_TOKEN,grant_type:'refresh_token'})});
    http=token.status;
    const echec=cause=>({etat:'echec',cause,http});
    if(http>=300&&http<400)return echec('redirection');
    if(http===429)return echec('quota');
    if(http>=500)return echec('service');
    let data;
    try{
      const reader=token.body.getReader(), chunks=[];let taille=0;
      while(true){const {done,value}=await reader.read();if(done)break;taille+=value.length;if(taille>16384){void reader.cancel().catch(()=>{});return echec('reponse_invalide');}chunks.push(value);}
      const b=new Uint8Array(taille);let i=0;for(const c of chunks){b.set(c,i);i+=c.length;}
      data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));
    }catch{return echec(controle.signal.aborted?'delai':token.ok?'reponse_invalide':'http');}
    if(!token.ok){
      const codes=['invalid_grant','invalid_client','unauthorized_client','invalid_scope','invalid_request','unsupported_grant_type'];
      return echec(codes.includes(data?.error)?data.error:'http');
    }
    if(typeof data?.access_token!=='string'||!data.access_token)return echec('reponse_invalide');
    return {etat:'ok',cause:'aucune',http,access_token:data.access_token};
  }catch(e){return {etat:'echec',cause:controle.signal.aborted||e?.name==='AbortError'||e?.name==='TimeoutError'?'delai':'reseau',http};}
  finally{clearTimeout(timer);}
}
export async function diagnosticGmail(env,fetcher=fetch){
  if(env.RECEPTION_ADMIN_ACTIVE!=='recette'||env.ADMIN_ROLLOUT||env.MAIL_ACTIVE)return {etat:'desactive',cause:'mode',http:null};
  if(!(env.GMAIL_CLIENT_ID&&env.GMAIL_CLIENT_SECRET&&env.GMAIL_REFRESH_TOKEN))return {etat:'non_configure',cause:'configuration',http:null};
  const {etat,cause,http}=await obtenirJeton(env,fetcher);
  return {etat,cause,http};
}
export async function envoyerTest(env,subject,body,fetcher=fetch){
  if(!mailConfigure(env))throw Error('Service mail non configuré.');
  return envoyerGmail(env,ADMIN,subject,body,fetcher);
}
// L'envoi réel est soumis à trois verrous explicites. Le service envois.mjs
// réserve le quota et l'identifiant avant chaque appel, puis consigne le résultat.
export async function envoyerGmail(env,to,subject,body,fetcher=fetch,html=null){
  if(!(to===ADMIN&&mailConfigure(env))&&!mailConfigure(env,true))throw Error('Envoi non autorisé.');
  const raw=messageBrut(to,subject,body,html);
  const {access_token}=await obtenirJeton(env,fetcher);
  if(!access_token)throw Error('Autorisation Gmail indisponible.');
  const controle=new AbortController(),timer=setTimeout(()=>controle.abort(),10000);
  try{
    const r=await fetcher('https://gmail.googleapis.com/gmail/v1/users/'+encodeURIComponent(ADMIN)+'/messages/send',{method:'POST',redirect:'error',signal:controle.signal,headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},body:JSON.stringify({raw})});
    if(!r.ok||typeof (await r.json()).id!=='string')throw Error('Envoi non confirmé.');
  }finally{clearTimeout(timer);}
}
