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
export async function envoyerTest(env,subject,body,fetcher=fetch){
  if(!mailConfigure(env))throw Error('Service mail non configuré.');
  return envoyerGmail(env,ADMIN,subject,body,fetcher);
}
// L'envoi réel est soumis à trois verrous explicites. Le service envois.mjs
// réserve le quota et l'identifiant avant chaque appel, puis consigne le résultat.
export async function envoyerGmail(env,to,subject,body,fetcher=fetch,html=null){
  if(!(to===ADMIN&&mailConfigure(env))&&!mailConfigure(env,true))throw Error('Envoi non autorisé.');
  const raw=messageBrut(to,subject,body,html);
  const token=await fetcher('https://oauth2.googleapis.com/token',{method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),body:new URLSearchParams({client_id:env.GMAIL_CLIENT_ID,client_secret:env.GMAIL_CLIENT_SECRET,refresh_token:env.GMAIL_REFRESH_TOKEN,grant_type:'refresh_token'})});
  if(!token.ok)throw Error('Autorisation Gmail indisponible.');
  const {access_token}=await token.json();
  if(typeof access_token!=='string'||!access_token)throw Error('Autorisation Gmail indisponible.');
  const r=await fetcher('https://gmail.googleapis.com/gmail/v1/users/'+encodeURIComponent(ADMIN)+'/messages/send',{method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},body:JSON.stringify({raw})});
  if(!r.ok||typeof (await r.json()).id!=='string')throw Error('Envoi non confirmé.');
}
