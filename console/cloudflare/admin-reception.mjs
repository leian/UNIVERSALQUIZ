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
  const bilan=type==='stat'&&date===null?await db.prepare(`SELECT 'installation' AS evenement, coalesce(sum(installation),0) AS n FROM stats_semaine WHERE cycle=(SELECT id FROM stats_cycle WHERE ferme IS NULL)
    UNION ALL SELECT 'suppression',coalesce(sum(suppression),0) FROM stats_semaine WHERE cycle=(SELECT id FROM stats_cycle WHERE ferme IS NULL)`).all():null;
  return {lignes,suite:r.results.length>25?{avant:dernier.date,id:dernier.id}:null,...(bilan?{bilan:bilan.results}:{})};
}

import {filtreLignes_} from './dist/commun.mjs';
import {envoyerTest} from './mail.mjs';
import {repondreEssai} from './envois.mjs';
const texte=(v,max)=>typeof v==='string'&&v.length<=max?v.replace(/\r/g,'').trim():null;
// Un envoi de mail non abouti bloque la suppression : il faut d'abord le vérifier.
const effacer=(db,id,attendu,type)=>db.prepare("DELETE FROM reception WHERE id=? AND type=? AND coalesce(maj,date)=? AND NOT EXISTS (SELECT 1 FROM reception_mails WHERE reception_id=? AND statut!='envoye') AND NOT EXISTS (SELECT 1 FROM mails_v2 WHERE reception_id=? AND statut!='envoye')").bind(id,type,attendu,id,id);
const LOT_MAX=25; // une page de la console ; une requête D1 par ligne
async function supprimerLot(db,lignes){
  if(!Array.isArray(lignes)||!lignes.length||lignes.length>LOT_MAX||new Set(lignes.map(l=>l?.id)).size!==lignes.length||
    lignes.some(l=>! /^[a-zA-Z0-9-]{1,80}$/.test(l?.id||'')||!Number.isSafeInteger(l.attendu)))return {erreur:'Sélection invalide.'};
  const r=await db.batch(lignes.map(l=>effacer(db,l.id,l.attendu,'proposition')));
  const n=r.filter(x=>x.meta.changes===1).length;
  return {ok:true,n,refus:lignes.length-n};
}
export async function moderer(db,d,env,now=Date.now,envoyer=envoyerTest) {
  if(d?.action==='supprimer-lot')return supprimerLot(db,d.lignes);
  if(!d||! /^[a-zA-Z0-9-]{1,80}$/.test(d.id||'')||!Number.isSafeInteger(d.attendu))return {erreur:'Demande invalide.'};
  const r=await db.prepare('SELECT * FROM reception WHERE id=?').bind(d.id).first();
  if(!r||Number(r.maj??r.date)!==d.attendu)return {erreur:'La demande a changé. Actualisez la page.'};
  if(!['proposition','erreur','aide'].includes(r.type))return {erreur:'Cette donnée ne peut pas être modérée.'};
  let statut=d.action, correction=r.correction,message=r.message, donnees=JSON.parse(r.donnees), t=Math.max(now(),d.attendu+1);
  if(statut==='supprimer'){
    const x=await effacer(db,r.id,d.attendu,r.type).run();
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
    if(statut==='repondre-test')return repondreEssai(db,env,r,d,now,envoyer);
    if(!['nouveau','classe'].includes(statut))return {erreur:'Action non autorisée.'};
  }
  const x=await db.prepare('UPDATE reception SET statut=?, correction=?, message=?, maj=? WHERE id=? AND coalesce(maj,date)=? AND NOT EXISTS (SELECT 1 FROM mails_v2 WHERE reception_id=? AND statut!=?)').bind(statut,correction,message,t,r.id,d.attendu,r.id,'envoye').run();
  return x.meta.changes===1?{ok:true}:{erreur:'La demande a changé. Actualisez la page.'};
}
