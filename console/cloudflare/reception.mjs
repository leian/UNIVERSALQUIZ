// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
// Worker séparé du Worker administrateur. Désactivé sans configuration explicite.
import {semaineParis} from './calendrier.mjs';
const LIMITE_CORPS=128*1024, DIX=600_000, SIX=21_600_000;
const CLASSES=['PS','MS','GS','CP','CE1','CE2','CM1','CM2','6e','5e','4e','3e','2de','1re','Tle','adulte'];
const EMAIL=/^[^\s@<>"',;:()\[\]\\]{1,64}@[a-z0-9.-]{1,190}\.[a-z]{2,24}$/i;
const CODE=/^[a-z0-9]{20,40}$/;
const court=(v,n)=>String(v??'').replace(/[\r\n\t]+/g,' ').trim().slice(0,n);
const classe=v=>CLASSES.includes(String(v??''))?String(v):'';
const version=v=>/^v?[\w.\-]{1,15}$/.test(String(v??''))?String(v):'';
const quiz=v=>String(v??'').replace(/\r/g,'').trim();
const questions=t=>t.split('\n').filter(l=>/^[QVSGOACXNPK]\|/.test(l.trim())).length;
const hash=async(...v)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(v)))),b=>b.toString(16).padStart(2,'0')).join('');
const erreur=message=>({erreur:message});
// Ligne normalisée : seuls les champs explicitement prévus sont stockés.
export async function normaliser(d) {
  if (!d || typeof d!=='object' || Array.isArray(d)) return erreur('Requête inconnue.');
  const type=d.type, ligne={type,statut:'nouveau',empreinte:null,mail:null,donnees:null};
  if (type==='proposition') {
    const texte=quiz(d.texte), t=texte.split('\n').find(l=>/^T\|/.test(l.trim())), nb=questions(texte);
    if(texte.length<40||texte.length>30000) return erreur('Quiz vide ou trop long.');
    if(!t||nb<3) return erreur('Ce texte ne ressemble pas à un quiz SoccaQuiz.');
    const champs=t.trim().split('|');
    ligne.donnees={titre:court(d.titre||champs[1],100),classe:classe(d.classe),matiere:court(champs[3],20).toLowerCase(),nb,texte,version:court(d.version,12),publie:''};
    ligne.empreinte=await hash(type,texte);
  } else if(type==='erreur') {
    const code=String(d.code??''), texte=quiz(d.texte);
    if(!CODE.test(code)) return erreur('Code invalide.');
    if(texte.length<40||texte.length>30000||!/^T\|/m.test(texte)) return erreur('Quiz vide ou trop long.');
    ligne.donnees={titre:court(d.titre,100),classe:classe(d.classe),biblio:/^[a-z0-9-]{1,80}$/.test(String(d.biblio||''))?String(d.biblio):'',question:court(d.question,400),attendu:court(d.attendu,300),motif:['reponse','question','rappel','autre'].includes(d.motif)?d.motif:'autre',remarque:court(d.remarque,300),texte,version:court(d.version,12)};
    // Le code est un jeton de lecture : ne jamais le conserver en clair.
    ligne.empreinte=await hash(type,code);
  } else if(type==='aide') {
    if(d.piege) return {ok:true};
    const email=String(d.email??'').trim().toLowerCase(), message=quiz(d.message);
    if(email.length>254||!EMAIL.test(email)) return erreur('Adresse mail invalide.');
    if(message.length<10) return erreur('Message trop court : décrivez ce qui se passe.');
    if(message.length>3000) return erreur('Message trop long (3 000 caractères au plus).');
    ligne.donnees={email,origine:['parent','installateur','aide'].includes(d.origine)?d.origine:'aide',prenom:court(d.prenom,40),classe:classe(d.classe),version:court(d.version,12),message,reponse:''};
    ligne.empreinte=await hash(type,email,message); ligne.mail=await hash('limite-aide',email);
  } else if(type==='stat') {
    const evts=(Array.isArray(d.evts)?d.evts:[]).slice(0,3).filter(x=>x&&['installation','suppression'].includes(x.e)).map(x=>({e:x.e,v:version(x.v)}));
    if(!evts.length) return erreur('Compteur inconnu.');
    ligne.statut='recu'; ligne.donnees={evts};
  } else if(type==='illus') {
    const c=(v,n)=>String(v??'').replace(/[\r\n|]+/g,' ').trim().slice(0,n);
    const notions=(Array.isArray(d.notions)?d.notions:[]).slice(0,15).map(x=>c(x,60)).filter(x=>x.length>=3);
    if(!notions.length) return erreur('Journal vide.');
    const nombre=v=>Math.max(0,Math.min(100,Math.round(Number(v)||0)));
    const titre=c(d.titre,80), classeIllus=c(d.classe,20), matiere=c(d.matiere,40);
    ligne.statut='recu'; ligne.donnees={titre,classe:classeIllus,matiere,notions: notions.join(' ; '),part:nombre(d.part),cible:nombre(d.cible),version:version(d.version)};
    ligne.empreinte=await hash(type,titre,classeIllus,matiere,notions.join(' ; '));
  } else return erreur('Requête inconnue.');
  return ligne;
}
// Décision et écriture dans une seule transaction D1 batch. La condition d'insertion
// est calculée côté SQL, pas depuis un compteur en mémoire ou une lecture préalable.
// Le profil charge est réservé à la recette synthétique, jamais activé par défaut.
export function plafonds(profil='standard'){
  if(profil==='standard')return {envois:20,stats:300,illus:300};
  if(profil==='charge-50000')return {envois:200,stats:6000,illus:6000};
  throw Error('Profil de réception inconnu.');
}
const DECISION=`SELECT CASE
 WHEN ?1 IS NOT NULL AND EXISTS (SELECT 1 FROM reception WHERE type=?2 AND empreinte=?1 AND (?2!='illus' OR date>?3)) THEN 'doublon'
 WHEN COALESCE((SELECT n FROM reception_fenetres WHERE groupe=?4 AND debut=?5),0)>=?6 THEN 'quota'
 WHEN ?7 IS NOT NULL AND (SELECT count(*) FROM reception_limites WHERE mail_hash=?7 AND date>?3)>=5 THEN 'mail'
 WHEN ?2 IN ('proposition','erreur','aide') AND (SELECT count(*) FROM reception WHERE type=?2 AND statut='nouveau')>=300 THEN 'plein'
 ELSE 'ok' END AS decision`;
export async function recevoir(db,d,now=Date.now,profil='standard') {
  const l=await normaliser(d); if(l.erreur||l.ok) return l;
  const t=now(), groupe=l.type==='stat'?'stats':l.type==='illus'?'illus':'envois', max=plafonds(profil)[groupe];
  if(l.type==='stat')l.donnees.semaine=semaineParis(t);
  const id=crypto.randomUUID(), args=[l.empreinte,l.type,t-SIX,groupe,Math.floor(t/DIX)*DIX,max,l.mail];
  const resultats=await db.batch([
    db.prepare(DECISION).bind(...args),
    db.prepare(`INSERT INTO reception(id,type,date,statut,empreinte,donnees) SELECT ?8,?2,?9,?10,?1,?11 WHERE (${DECISION})='ok'`).bind(...args,id,t,l.statut,JSON.stringify(l.donnees)),
    db.prepare('INSERT INTO reception_limites(id,groupe,date,mail_hash) SELECT id,?,date,? FROM reception WHERE id=?').bind(groupe,l.mail,id),
    db.prepare('DELETE FROM reception_limites WHERE id IN (SELECT id FROM reception_limites WHERE date<=? ORDER BY date LIMIT 1000)').bind(t-SIX),
    db.prepare('SELECT EXISTS(SELECT 1 FROM reception WHERE id=?) AS recu, EXISTS(SELECT 1 FROM reception_limites WHERE id=?) AS limite').bind(id,id)
  ]);
  const decision=resultats[0]?.results?.[0]?.decision;
  if(decision==='doublon') return l.type==='illus'?{ok:true,doublon:true}:{ok:true,deja:true};
  if(decision==='quota') return erreur('Trop d’envois en ce moment. Réessayez plus tard.');
  if(decision==='mail') return erreur('Vous avez déjà envoyé plusieurs demandes : SoccaQuiz vous répond dès que possible.');
  if(decision==='plein') return erreur('Trop de demandes en attente. Réessayez plus tard.');
  // D1 peut inclure les effets des triggers dans meta.changes : vérifier les deux lignes, dans le même batch.
  const preuve=resultats[4]?.results?.[0];
  if(decision!=='ok'||preuve?.recu!==1||preuve?.limite!==1) throw Error('Écriture non confirmée.');
  return l.type==='proposition'?{ok:true,id}:{ok:true};
}
export async function correction(db,code) {
  if(!CODE.test(code)) return {statut:'inconnu'};
  const r=await db.prepare("SELECT statut,correction,message FROM reception WHERE type='erreur' AND empreinte=?").bind(await hash('erreur',code)).first();
  if(!r) return {statut:'inconnu'};
  if(r.statut==='corrige') return {statut:'corrige',texte:r.correction,message:r.message};
  if(r.statut==='sans-erreur') return {statut:'sans-erreur',message:r.message};
  return {statut:'attente'};
}
async function lireCorps(req) {
  if(Number(req.headers.get('Content-Length'))>LIMITE_CORPS) return null;
  if(!req.body) return null;
  const r=req.body.getReader(), chunks=[]; let taille=0;
  try {while(true){const {done,value}=await r.read(); if(done)break; taille+=value.byteLength; if(taille>LIMITE_CORPS){await r.cancel();return null;} chunks.push(value);}}
  finally {r.releaseLock();}
  const b=new Uint8Array(taille); let pos=0; for(const c of chunks){b.set(c,pos);pos+=c.byteLength;}
  try{return JSON.parse(new TextDecoder('utf-8',{fatal:true,ignoreBOM:false}).decode(b));}catch{return null;}
}
export async function purgerLimites(db,now=Date.now){
  const r=await db.prepare('DELETE FROM reception_limites WHERE id IN (SELECT id FROM reception_limites WHERE date<=? ORDER BY date LIMIT 1000)').bind(now()-SIX).run();
  return Number(r.meta.changes);
}
// Deux verrous distincts pour la production ; chaque mode a sa propre liste d'origines.
export function modeReception(env){
  if(env.RECEPTION_ACTIVE==='recette'&&!env.RECEPTION_ROLLOUT)return 'recette';
  if(env.RECEPTION_ACTIVE==='production'&&env.RECEPTION_ROLLOUT==='autorise')return 'production';
  return '';
}
export default {async scheduled(_event,env){
  if(modeReception(env)&&env.RECEPTION_DB)await purgerLimites(env.RECEPTION_DB);
},async fetch(req,env){
  const origin=req.headers.get('Origin'), mode=modeReception(env), autorise=((mode==='production'?env.ORIGINES_PRODUCTION:env.ORIGINES_RECETTE)||'').split(',').map(s=>s.trim()).filter(s=>/^https:\/\/[a-z0-9.-]+$/.test(s));
  const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Vary':'Origin'};
  if(origin&&autorise.includes(origin))headers['Access-Control-Allow-Origin']=origin;
  const rep=(o,status=200)=>new Response(JSON.stringify(o),{status,headers});
  if(!mode||!env.RECEPTION_DB) return rep(erreur('Réception indisponible.'),503);
  // CORS n'authentifie personne. Les clients serveur sans Origin utilisent les mêmes garde-fous.
  if(origin&&!autorise.includes(origin))return rep(erreur('Origine non autorisée.'),403);
  const u=new URL(req.url); if(u.pathname!=='/')return rep(erreur('Page introuvable.'),404);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600'}});
  try {
    if(req.method==='GET'&&u.searchParams.has('correction'))return rep(await correction(env.RECEPTION_DB,u.searchParams.get('correction')));
    if(req.method==='GET')return rep(erreur('Cette adresse reçoit les propositions SoccaQuiz.'));
    if(req.method!=='POST')return rep(erreur('Méthode non autorisée.'),405);
    if(!/^(?:text\/plain|application\/json)(?:\s*;|$)/i.test(req.headers.get('Content-Type')||''))return rep(erreur('Format non accepté.'),415);
    return rep(await recevoir(env.RECEPTION_DB,await lireCorps(req),Date.now,env.RECEPTION_PROFIL||'standard'));
  }catch{return rep(erreur('Réception indisponible. Réessayez plus tard.'),503);}
}};
