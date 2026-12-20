// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
// Lecture uniquement, appelée derrière l'authentification du Worker admin.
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
  return {lignes,suite:r.results.length>25?{avant:dernier.date,id:dernier.id}:null};
}
