// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
import {ADMIN,emailValide,mailConfigure,envoyerGmail} from './mail.mjs';
import {INVITATION} from './dist/commun.mjs';
const DAY=86400000;
const encoder=new TextEncoder();
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const keyed=async (s,key)=>{const k=await crypto.subtle.importKey('raw',encoder.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',k,encoder.encode(s))),b=>b.toString(16).padStart(2,'0')).join('');};
const court=(v,n)=>typeof v==='string'&&v.length<=n?v.replace(/\r/g,'').trim():null;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const sujet="SoccaQuiz : des quiz de révision à partir d'une photo de leçon";
export function invitation(prenom,signature){
  const p=court(prenom??'',40),s=court(signature??'',80);
  if(p===null||s===null)throw Error('Prénom ou signature trop longs.');
  const html=INVITATION.replace(/<span id="bonjour">[^<]*<\/span>/,p?'Bonjour '+esc(p)+',':'Bonjour,').replace(/<span id="signature">[^<]*<\/span>/,esc(s));
  const body=(p?'Bonjour '+p+',':'Bonjour,')+'\n\nDécouvrez SoccaQuiz : des quiz de révision à partir d’une photo de leçon.\nhttps://soccaquiz.fr/\n\nBonnes révisions !\n'+s;
  return {subject:sujet,html,body};
}
function limite(env){const n=Number(env.MAIL_PLAFOND_24H);return Number.isSafeInteger(n)&&n>=1&&n<=100?n:0;}
async function reserver(db,id,usage,t,env,demande=null,attendu=null){
  const extra=demande===null?'':' AND EXISTS (SELECT 1 FROM reception WHERE id=? AND type=\'aide\' AND statut!=\'repondu\' AND coalesce(maj,date)=?)';
  const params=[id,t,demande,usage,t-DAY,limite(env),...(demande===null?[]:[demande,attendu])];
  const r=await db.prepare("INSERT OR IGNORE INTO mails_v2(id,date,reception_id,usage,statut) SELECT ?,?,?,?,'en_cours' WHERE (SELECT count(*) FROM mails_v2 WHERE date>=?)<?"+extra).bind(...params).run();
  return r.meta.changes===1;
}
const refus=()=>({erreur:'Envoi non réservé : doublon, plafond atteint ou demande modifiée.'});
export async function repondreFamille(db,env,d,now=Date.now,envoyer=envoyerGmail){
  if(!mailConfigure(env,true)||!limite(env)||d?.confirmer!==true)return {erreur:'Envoi aux familles désactivé.'};
  if(!/^[a-zA-Z0-9-]{1,80}$/.test(d.id||'')||!Number.isSafeInteger(d.attendu))return {erreur:'Demande invalide.'};
  const texte=court(d.texte,5000);if(!texte||texte.length<2)return {erreur:'Réponse trop courte ou trop longue.'};
  const r=await db.prepare("SELECT * FROM reception WHERE id=? AND type='aide'").bind(d.id).first();
  if(!r||Number(r.maj??r.date)!==d.attendu||r.statut==='repondu')return refus();
  const data=JSON.parse(r.donnees);
  if(!emailValide(data.email))return {erreur:'Adresse invalide.'};
  const id=await hash('aide:'+r.id),t=now();
  if(!await reserver(db,id,'aide',t,env,r.id,d.attendu))return refus();
  try{
    const cite=String(data.message??'').split('\n').map(l=>'> '+l).join('\n');
    await envoyer(env,data.email,'SoccaQuiz : réponse à votre demande d’aide',texte+'\n\n—\nVotre demande :\n'+cite+'\n\nhttps://soccaquiz.fr/aide.html');
    const result=await db.batch([
      db.prepare("UPDATE reception SET statut='repondu',donnees=?,maj=? WHERE id=? AND coalesce(maj,date)=?").bind(JSON.stringify({...data,reponse:texte}),Math.max(t,d.attendu+1),r.id,d.attendu),
      db.prepare("UPDATE mails_v2 SET statut='envoye' WHERE id=?").bind(id)
    ]);
    if(result[0].meta.changes!==1)return {erreur:'Mail envoyé mais état à rapprocher manuellement. Ne renvoyez pas.'};
    return {ok:true};
  }catch{
    await db.prepare("UPDATE mails_v2 SET statut='incertain' WHERE id=? AND statut='en_cours'").bind(id).run();
    return {erreur:'Envoi non confirmé. Vérifiez Gmail sans renvoyer.'};
  }
}
export async function envoyerInvitation(db,env,d,now=Date.now,envoyer=envoyerGmail){
  const essai=d?.essai===true;
  if(!d||d.confirmer!==true||!limite(env)||!(essai?mailConfigure(env):mailConfigure(env,true)))return {erreur:'Envoi désactivé ou confirmation absente.'};
  const to=essai?ADMIN:String(d.email??'').trim().toLowerCase();
  if(!emailValide(to)||(!essai&&(d.consentement!==true||typeof env.MAIL_DEDUP_KEY!=='string'||env.MAIL_DEDUP_KEY.length<32)))return {erreur:'Adresse, consentement ou configuration manquant.'};
  const m=invitation(d.prenom,d.signature),t=now();
  const id=essai?await hash('essai-invitation:'+Math.floor(t/DAY)):await keyed('invitation:'+to,env.MAIL_DEDUP_KEY);
  if(!await reserver(db,id,essai?'essai':'invitation',t,env))return refus();
  try{
    await envoyer(env,to,m.subject,m.body,fetch,m.html);
    await db.prepare("UPDATE mails_v2 SET statut='envoye' WHERE id=?").bind(id).run();
    return {ok:true,essai};
  }catch{
    await db.prepare("UPDATE mails_v2 SET statut='incertain' WHERE id=?").bind(id).run();
    return {erreur:'Envoi non confirmé. Vérifiez Gmail sans renvoyer.'};
  }
}
