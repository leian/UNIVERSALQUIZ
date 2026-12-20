// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
// Lecture et modération, appelées derrière l'authentification du Worker admin.
const TYPES=['proposition','erreur','aide','stat','illus'];
export async function lister(db,u) {
  const type=u.searchParams.get('type');
  if(!TYPES.includes(type))return {erreur:'Type de réception inconnu.'};
  const date=u.searchParams.get('avant'), id=u.searchParams.get('id');
  if((date===null)!==(id===null)||date!==null&&(!/^\d{1,15}$/.test(date)||!/^[a-zA-Z0-9-]{1,80}$/.test(id)))return {erreur:'Pagination invalide.'};
  const q='SELECT id,type,date,statut,donnees,correction,message,maj FROM reception WHERE type=?'+(date===null?'':' AND (date<? OR (date=? AND id<?))')+' ORDER BY date DESC,id DESC LIMIT 26';
  const p=db.prepare(q), r=await (date===null?p.bind(type):p.bind(type,+date,+date,id)).all();
  const lignes=r.results.slice(0,25).map(x=>({...x,donnees:JSON.parse(x.donnees)}));
  const dernier=lignes.at(-1);
  const bilan=type==='stat'&&date===null?await db.prepare(`SELECT json_extract(e.value,'$.e') AS evenement,
    COALESCE(SUM(COALESCE(json_extract(e.value,'$.n'),1)),0) AS n
    FROM reception r, json_each(r.donnees,'$.evts') e
    WHERE r.type='stat' AND COALESCE(json_extract(r.donnees,'$.archive'),'')=''
    AND json_extract(e.value,'$.e') IN ('installation','suppression') GROUP BY evenement`).all():null;
  return {lignes,suite:r.results.length>25?{avant:dernier.date,id:dernier.id}:null,...(bilan?{bilan:bilan.results}:{})};
}

import {filtreLignes_} from './dist/commun.mjs';
import {envoyerTest,mailConfigure} from './mail.mjs';
const texte=(v,max)=>typeof v==='string'&&v.length<=max?v.replace(/\r/g,'').trim():null;
export async function moderer(db,d,env,now=Date.now,envoyer=envoyerTest) {
  if(!d||! /^[a-zA-Z0-9-]{1,80}$/.test(d.id||'')||!Number.isSafeInteger(d.attendu))return {erreur:'Demande invalide.'};
  const r=await db.prepare('SELECT * FROM reception WHERE id=?').bind(d.id).first();
  if(!r||Number(r.maj??r.date)!==d.attendu)return {erreur:'La demande a changé. Actualisez la page.'};
  if(!['proposition','erreur','aide'].includes(r.type))return {erreur:'Cette donnée ne peut pas être modérée.'};
  let statut=d.action, correction=r.correction,message=r.message, donnees=JSON.parse(r.donnees), t=Math.max(now(),d.attendu+1);
  if(statut==='supprimer'){
    const x=await db.prepare("DELETE FROM reception WHERE id=? AND coalesce(maj,date)=? AND NOT EXISTS (SELECT 1 FROM reception_mails WHERE reception_id=? AND statut!='envoye') AND NOT EXISTS (SELECT 1 FROM mails_v2 WHERE reception_id=? AND statut!='envoye')").bind(r.id,d.attendu,r.id,r.id).run();
    return x.meta.changes===1?{ok:true}:{erreur:'Suppression refusée : demande modifiée ou envoi incertain.'};
  }
  if(r.type==='proposition'&&!['nouveau','refuse'].includes(statut))return {erreur:'Action non autorisée.'};
  if(r.type==='proposition'&&r.statut==='publie')return {erreur:'Retirez d’abord le quiz de la bibliothèque via une PR dédiée.'};
  if(r.type==='erreur'){
    if(!['nouveau','corrige','sans-erreur'].includes(statut))return {erreur:'Action non autorisée.'};
    message=texte(d.message??'',400);
    if(message===null)return {erreur:'Message trop long.'};
    if(statut==='corrige'){
      correction=texte(d.texte,30000);
      if(!correction||!/^T\|/m.test(correction)||correction.split('\n').filter(l=>/^[QVSGOACXNPK]\|/.test(l.trim())).length<3)return {erreur:'Le quiz doit contenir un titre et au moins trois questions.'};
      if(filtreLignes_(correction).bloquants.length)return {erreur:'Le filtre parental refuse cette correction.'};
      correction+='\n';
    }else correction='';
  }
  if(r.type==='aide'){
    if(statut==='repondre-test'){
      const reponse=texte(d.texte,5000);
      if(!reponse||reponse.length<2||d.confirmer!==true||!mailConfigure(env)||r.statut==='repondu')return {erreur:'Réponse, confirmation et configuration de recette requises.'};
      const id=crypto.randomUUID();
      const lock=await db.prepare("INSERT OR IGNORE INTO reception_mails(id,reception_id,date,statut) SELECT ?,id,?,'en_cours' FROM reception WHERE id=? AND coalesce(maj,date)=?").bind(id,t,r.id,d.attendu).run();
      if(lock.meta.changes!==1)return {erreur:'Un envoi a déjà été tenté. Vérifiez Gmail sans renvoyer.'};
      try{
        // Ne pas citer la demande ni son adresse dans le mail de test.
        await envoyer(env,'SoccaQuiz — essai de réponse',reponse);
        await db.prepare("UPDATE reception_mails SET statut='envoye' WHERE id=?").bind(id).run();
        return {ok:true,essai:true,message:'Essai envoyé au compte SoccaQuiz uniquement. Aucune réponse familiale envoyée.'};
      }catch{
        await db.prepare("UPDATE reception_mails SET statut='incertain' WHERE id=?").bind(id).run();
        return {erreur:'Envoi non confirmé. Vérifiez Gmail avant toute nouvelle tentative.'};
      }
    }
    if(!['nouveau','classe'].includes(statut))return {erreur:'Action non autorisée.'};
  }
  const x=await db.prepare('UPDATE reception SET statut=?, correction=?, message=?, maj=? WHERE id=? AND coalesce(maj,date)=? AND NOT EXISTS (SELECT 1 FROM mails_v2 WHERE reception_id=? AND statut!=?)').bind(statut,correction,message,t,r.id,d.attendu,r.id,'envoye').run();
  return x.meta.changes===1?{ok:true}:{erreur:'La demande a changé. Actualisez la page.'};
}
