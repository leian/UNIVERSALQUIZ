// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
import {ADMIN,emailValide,mailConfigure,envoyerGmail,envoyerTest,detailEchec} from './mail.mjs';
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
export function limite(env){const v=String(env.MAIL_PLAFOND_24H??'');const n=Number(v);return /^\d{1,3}$/.test(v)&&Number.isSafeInteger(n)&&n>=1&&n<=100?n:0;}
async function reserver(db,id,usage,t,env,demande=null,attendu=null){
  const extra=demande===null?'':' AND EXISTS (SELECT 1 FROM reception WHERE id=? AND type=\'aide\' AND statut!=\'repondu\' AND coalesce(maj,date)=?)';
  const ancien=usage==='essai'&&demande!==null?' AND NOT EXISTS (SELECT 1 FROM reception_mails WHERE reception_id=?)':'';
  const params=[id,t,demande,usage,t-DAY,t-DAY,limite(env),...(demande===null?[]:[demande,attendu]),...(ancien?[demande]:[])];
  const r=await db.prepare("INSERT OR IGNORE INTO mails_v2(id,date,reception_id,usage,statut) SELECT ?,?,?,?,'en_cours' WHERE ((SELECT count(*) FROM mails_v2 WHERE date>=?)+(SELECT count(*) FROM reception_mails WHERE date>=?))<?"+extra+ancien).bind(...params).run();
  return r.meta.changes===1;
}
const refus=()=>({erreur:'Envoi non réservé : doublon, plafond atteint ou demande modifiée.'});
// Tous les essais utilisent désormais le même journal durable et le même plafond.
export async function repondreEssai(db,env,r,d,now=Date.now,envoyer=envoyerTest){
  const reponse=court(d?.texte,5000);
  if(!reponse||reponse.length<2||d.confirmer!==true||!mailConfigure(env)||!limite(env)||r.statut==='repondu')return {erreur:'Réponse, confirmation et configuration de recette requises.'};
  const id=await hash('essai-aide:'+r.id),t=now();
  if(!await reserver(db,id,'essai',t,env,r.id,d.attendu))return refus();
  try{
    // Ni adresse ni message de la demande ne sont repris automatiquement.
    const envoi=await envoyer(env,'SoccaQuiz — essai de réponse',reponse);
    const x=await db.prepare("UPDATE mails_v2 SET statut='envoye' WHERE id=? AND statut='en_cours'").bind(id).run();
    if(x.meta.changes!==1)return {erreur:'Mail envoyé mais journal à vérifier. Ne renvoyez pas.'};
    return {ok:true,essai:true,gmailId:envoi?.id??null,message:'Essai envoyé au compte SoccaQuiz uniquement. Aucune réponse familiale envoyée.'};
  }catch(e){
    await db.prepare("UPDATE mails_v2 SET statut='incertain' WHERE id=? AND statut='en_cours'").bind(id).run();
    return {erreur:'Envoi non confirmé'+detailEchec(e)+'. Vérifiez Gmail sans renvoyer.'};
  }
}
// Lecture administrative uniquement : ni destinataire, ni texte, ni identifiant de demande.
export async function journalMails(db,env,now=Date.now){
  const t=now();
  const total=await db.prepare("SELECT ((SELECT count(*) FROM mails_v2 WHERE date>=?)+(SELECT count(*) FROM reception_mails WHERE date>=?)) AS n").bind(t-DAY,t-DAY).first();
  const rows=await db.prepare("SELECT date,usage,statut FROM (SELECT * FROM (SELECT date,usage,statut FROM mails_v2 ORDER BY date DESC LIMIT 25) UNION ALL SELECT * FROM (SELECT date,'essai historique' AS usage,statut FROM reception_mails ORDER BY date DESC LIMIT 25)) ORDER BY date DESC LIMIT 25").all();
  return {plafond:limite(env)||null,tentatives24h:Number(total.n),lignes:rows.results.map(({date,usage,statut})=>({date,usage,statut}))};
}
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
      db.prepare("UPDATE mails_v2 SET statut='envoye' WHERE id=? AND statut='en_cours'").bind(id)
    ]);
    if(result[0].meta.changes!==1||result[1].meta.changes!==1)return {erreur:'Mail envoyé mais état à rapprocher manuellement. Ne renvoyez pas.'};
    return {ok:true};
  }catch(e){
    await db.prepare("UPDATE mails_v2 SET statut='incertain' WHERE id=? AND statut='en_cours'").bind(id).run();
    return {erreur:'Envoi non confirmé'+detailEchec(e)+'. Vérifiez Gmail sans renvoyer.'};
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
    const envoi=await envoyer(env,to,m.subject,m.body,fetch,m.html);
    const x=await db.prepare("UPDATE mails_v2 SET statut='envoye' WHERE id=? AND statut='en_cours'").bind(id).run();
    if(x.meta.changes!==1)return {erreur:'Mail envoyé mais journal à vérifier. Ne renvoyez pas.'};
    return {ok:true,essai,gmailId:envoi?.id??null};
  }catch(e){
    await db.prepare("UPDATE mails_v2 SET statut='incertain' WHERE id=? AND statut='en_cours'").bind(id).run();
    return {erreur:'Envoi non confirmé'+detailEchec(e)+'. Vérifiez Gmail sans renvoyer.'};
  }
}
