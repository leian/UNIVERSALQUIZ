// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
import {filtreLignes_} from './dist/commun.mjs';
const ROOT='https://api.github.com/repos/leian/UNIVERSALQUIZ';
const INDEX='docs/bibliotheque/index.json';
const ID=/^[a-z0-9-]{3,80}$/, SHA=/^[a-f0-9]{40}$/;
const CLASSES='PS MS GS CP CE1 CE2 CM1 CM2 6e 5e 4e 3e 2de 1re Tle adulte'.split(' ');
const MATIERES='francais maths sciences anglais histoire geographie musique autre'.split(' ');
const court=(v,n)=>typeof v==='string'&&v.length<=n?v.trim():null;
const secret=(s)=>/[\w.+-]+@[\w.-]+\.[a-z]{2,}|https?:\/\/script\.google\.com\/|(?:gh[pousr]_|github_pat_)[a-zA-Z0-9_]+/i.test(s);
const jour=t=>{const p=Object.fromEntries(new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(t)).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;};
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const LOT_MAX=50;
// Retrait ou oubli de plusieurs quiz : mêmes contrôles que pour un seul, un seul fichier modifié.
function construireLot(index,d,now){
  const ids=d.ids;
  if(!['retirer','oublier'].includes(d.action)||!ids.length||ids.length>LOT_MAX||new Set(ids).size!==ids.length)throw Error('Sélection invalide.');
  let plan;
  for(const id of ids){plan=construireChangement(index,{action:d.action,id,raison:d.raison},now);index=JSON.parse(plan.fichiers[0].content);}
  return {...plan,id:ids.length>1?ids.length+' quiz':ids[0],entree:null};
}
export function construireChangement(index,d,now=Date.now){
  if(Array.isArray(d?.ids))return construireLot(index,d,now);
  if(!index||index.version!==1||!Array.isArray(index.quiz)||!Array.isArray(index.retires??[])||index.quiz.length>2000||(index.retires??[]).length>200)throw Error('Catalogue invalide.');
  const i=JSON.parse(JSON.stringify(index));i.retires??=[];
  if(!d||!ID.test(d.id||''))throw Error('Identifiant invalide.');
  const id=d.id,k=i.quiz.findIndex(q=>q.id===id),r=i.retires.find(x=>x.id===id),action=d.action;
  let texte=null;
  if(action==='publier'){
    if(k>=0&&d.remplacer!==true)throw Error('Confirmez le remplacement.');
    const titre=court(d.titre,100),description=court(d.description??'',200),icone=court(d.icone??'',16);
    texte=court(d.texte,30000);
    if(!titre||description===null||icone===null||!texte||!/^T\|/m.test(texte))throw Error('Titre ou texte invalide.');
    texte=texte.replace(/\r/g,'')+'\n';
    const nb=texte.split('\n').filter(l=>/^[QVSGOACXNPK]\|/.test(l.trim())).length;
    if(nb<3||filtreLignes_(texte).bloquants.length)throw Error('Quiz refusé : format ou filtre parental.');
    if(secret(texte+' '+titre+' '+description+' '+icone))throw Error('Retirez les données privées ou identifiants avant publication.');
    if(!Array.isArray(d.classes)||!d.classes.length||d.classes.some(c=>!CLASSES.includes(c))||!MATIERES.includes(d.matiere))throw Error('Classe ou matière invalide.');
    const entree={id,titre,matiere:d.matiere,classes:[...new Set(d.classes)],nb,ajoute:jour(now())};
    if(icone)entree.icone=icone;if(description)entree.description=description;
    const precedent=k>=0?i.quiz[k]:r?.entree;
    if(precedent)entree.v=(Number(precedent.v)||1)+1;
    if(k>=0)i.quiz[k]=entree;else i.quiz.unshift(entree);
    i.retires=i.retires.filter(x=>x.id!==id);
  }else if(action==='retirer'){
    const raison=court(d.raison??'',200);
    if(k<0||raison===null||secret(raison))throw Error('Retrait invalide.');
    if(i.retires.length>=200&&!r)throw Error('Archive pleine : traiter les anciens retraits avant cet ajout.');
    const entree=i.quiz.splice(k,1)[0];i.retires=i.retires.filter(x=>x.id!==id).concat({id,titre:entree.titre,date:jour(now()),raison:raison.replace(/[<>]/g,''),entree});
  }else if(action==='reintegrer'){
    if(k>=0||!r?.entree||r.entree.id!==id)throw Error('Réintégration indisponible.');
    i.quiz.unshift(r.entree);i.retires=i.retires.filter(x=>x.id!==id);
  }else if(action==='oublier'){
    if(!r||k>=0)throw Error('Retrait introuvable.');
    i.retires=i.retires.filter(x=>x.id!==id);
  }else throw Error('Action inconnue.');
  const fichiers=[{path:INDEX,mode:'100644',type:'blob',content:JSON.stringify(i,null,2)+'\n'}];
  if(texte!==null)fichiers.push({path:'docs/bibliotheque/'+id+'.txt',mode:'100644',type:'blob',content:texte});
  return {action,id,fichiers,entree:i.quiz.find(q=>q.id===id)||null};
}
// Transport partagé : délai explicite sur la lecture complète, aucune redirection suivie.
export async function transportGithub(url,options,delai,fetcher,traiter){
  let controle,timer;
  try{
    controle=new AbortController();
    timer=setTimeout(()=>controle.abort(),delai);
  }catch{throw Error('préparation du délai indisponible');}
  try{
    let r;
    try{r=await fetcher(url,{...options,redirect:'manual',signal:controle.signal});}
    catch(e){
      if(controle.signal.aborted||e?.name==='AbortError'||e?.name==='TimeoutError')throw Error('délai dépassé');
      // Catégories fermées, jamais le message brut (qui peut contenir des données sensibles).
      const m=String(e?.message||'').toLowerCase();
      if(/\bdns\b|enotfound|eai_again|resolve host/.test(m))throw Error('résolution DNS');
      if(/\btls\b|certificate|\bssl\b/.test(m))throw Error('connexion TLS');
      if(/network|fetch failed|connection|socket/.test(m))throw Error('connexion réseau');
      throw Error(e?.name==='TypeError'?'requête refusée par le runtime':'erreur de transport');
    }
    return await traiter(r,controle.signal);
  }finally{clearTimeout(timer);}
}
export async function github(env,path,body,fetcher,write=false,methode=body?'POST':'GET'){
  // Lecture authentifiée si possible : pas de quota partagé ni de réponse publique gardée en cache après une suppression.
  const token=write?env.GITHUB_BIBLIO_PR:env.GITHUB_LECTURE||env.GITHUB_BIBLIO_PR;
  const headers={'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'SoccaQuiz-console'};
  if(token)headers.Authorization='Bearer '+token;
  if(body)headers['Content-Type']='application/json';
  return transportGithub(ROOT+path,{method:methode,headers,body:body?JSON.stringify(body):undefined},6000,fetcher,async r=>{
    if(!r.ok)throw Error('GitHub indisponible ou action refusée.');
    const text=await r.text();if(text.length>2_000_000)throw Error('Réponse GitHub trop grande.');
    return JSON.parse(text);
  });
}
export async function fichier(env,path,base,fetcher){
  const f=await github(env,'/contents/'+path+'?ref='+base,null,fetcher);
  if(f.encoding!=='base64'||typeof f.content!=='string')throw Error('Fichier indisponible.');
  return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(f.content.replace(/\s/g,'')),c=>c.charCodeAt(0)));
}
const ecriture=env=>env.BIBLIO_ACTIVE==='pr'&&!!env.GITHUB_BIBLIO_PR;
// Accord de Yan du 23/12/2026 : retirer et oublier s'appliquent sans PR. Publier et réintégrer passent toujours par une PR.
const directe=(env,action)=>ecriture(env)&&env.BIBLIO_SUPPRESSION==='directe'&&['retirer','oublier'].includes(action);
async function catalogue(env,fetcher){
  const ref=await github(env,'/git/ref/heads/main',null,fetcher);const base=ref?.object?.sha;
  if(!SHA.test(base||''))throw Error('Référence GitHub invalide.');
  const index=JSON.parse(await fichier(env,INDEX,base,fetcher));
  if(!Array.isArray(index.quiz)||!Array.isArray(index.retires??[])||index.quiz.length>2000||(index.retires??[]).length>200)throw Error('Catalogue invalide.');
  return {base,index};
}
export async function lireBibliotheque(env,u,fetcher=fetch){
  const {base,index}=await catalogue(env,fetcher);
  const id=u.searchParams.get('id');if(id!==null){if(!ID.test(id)||![...index.quiz,...(index.retires??[])].some(x=>x.id===id))throw Error('Quiz inconnu.');return {base,texte:await fichier(env,'docs/bibliotheque/'+id+'.txt',base,fetcher)};}
  return {base,quiz:index.quiz,retires:index.retires??[],publicationActive:ecriture(env),suppressionDirecte:directe(env,'retirer')};
}
export async function bibliotheque(db,env,d,fetcher=fetch,now=Date.now){
  const {base,index}=await catalogue(env,fetcher);
  const plan=construireChangement(index,d,now);
  if(d.action==='reintegrer')await fichier(env,'docs/bibliotheque/'+d.id+'.txt',base,fetcher);
  let lien=null;
  if(d.proposition!==undefined){
    if(d.action!=='publier'||! /^[a-zA-Z0-9-]{1,80}$/.test(d.proposition)||!Number.isSafeInteger(d.attendu))return {erreur:'Proposition invalide.'};
    const r=await db.prepare("SELECT date,maj,statut FROM reception WHERE id=? AND type='proposition'").bind(d.proposition).first();
    if(!r||Number(r.maj??r.date)!==d.attendu||r.statut==='publie')return {erreur:'Proposition modifiée ou déjà publiée.'};
    lien={proposition:d.proposition,attendu:d.attendu,quiz:d.id,texte_hash:await hash(plan.fichiers[1].content),entree_hash:await hash(JSON.stringify(plan.entree))};
  }
  const empreinte=await hash(JSON.stringify([base,plan.fichiers]));
  if(d.envoyer!==true)return {base,empreinte,action:plan.action,id:plan.id,entree:plan.entree,fichiers:plan.fichiers.map(f=>f.path)};
  if(!ecriture(env)||d.confirmer!==true||d.sansDonnees!==true||d.empreinte!==empreinte||d.base!==base)return {erreur:'Publication non autorisée ou aperçu périmé. Préparez un nouvel aperçu.'};
  const branche='console/biblio-'+empreinte.slice(0,32);
  const lock=await db.prepare("INSERT OR IGNORE INTO bibliotheque_actions(id,date,statut) VALUES(?,?,'en_cours')").bind(empreinte,now()).run();
  if(lock.meta.changes!==1)return {erreur:'Opération déjà tentée. Vérifiez la branche et les PR sans relancer.',branche};
  try{
    const c=await github(env,'/git/commits/'+base,null,fetcher,true);
    if(!SHA.test(c?.tree?.sha||''))throw Error('Arbre invalide.');
    const tree=await github(env,'/git/trees',{base_tree:c.tree.sha,tree:plan.fichiers},fetcher,true);
    if(!SHA.test(tree.sha||''))throw Error('Arbre invalide.');
    const commit=await github(env,'/git/commits',{message:'Bibliothèque : '+plan.action+' '+plan.id,tree:tree.sha,parents:[base]},fetcher,true);
    if(!SHA.test(commit.sha||''))throw Error('Commit invalide.');
    if(directe(env,d.action)){
      // Avance rapide seulement : GitHub refuse si main a changé depuis l'aperçu.
      const ref=await github(env,'/git/refs/heads/main',{sha:commit.sha,force:false},fetcher,true,'PATCH');
      if(ref?.object?.sha!==commit.sha)throw Error('Suppression non confirmée.');
      await db.prepare("UPDATE bibliotheque_actions SET statut='pr' WHERE id=?").bind(empreinte).run(); // terminé, sans numéro de PR
      return {ok:true,directe:true};
    }
    await github(env,'/git/refs',{ref:'refs/heads/'+branche,sha:commit.sha},fetcher,true);
    const pr=await github(env,'/pulls',{title:'Bibliothèque : '+plan.action+' '+plan.id,head:branche,base:'main',draft:true,body:'Préparation depuis la console SoccaQuiz. Relire le contenu et les tests avant toute fusion ; aucune publication automatique.'},fetcher,true);
    if(!Number.isSafeInteger(pr.number)||pr.number<1)throw Error('PR non confirmée.');
    const maj=db.prepare("UPDATE bibliotheque_actions SET statut='pr',pr=? WHERE id=?").bind(pr.number,empreinte);
    if(lien)await db.batch([maj,db.prepare('INSERT INTO bibliotheque_propositions(proposition,action_id,attendu,quiz,texte_hash,entree_hash) VALUES(?,?,?,?,?,?)').bind(lien.proposition,empreinte,lien.attendu,lien.quiz,lien.texte_hash,lien.entree_hash)]);
    else await maj.run();
    return {ok:true,pr:pr.number,branche};
  }catch{
    await db.prepare("UPDATE bibliotheque_actions SET statut='incertain' WHERE id=?").bind(empreinte).run();
    return {erreur:directe(env,d.action)?'Suppression non confirmée. Rechargez la bibliothèque avant de recommencer.':'Création non confirmée. Vérifiez GitHub, sans relancer.',branche};
  }
}

export async function reconcilier(db,env,d,fetcher=fetch,now=Date.now){
  if(!d||! /^[a-zA-Z0-9-]{1,80}$/.test(d.proposition||'')||!Number.isSafeInteger(d.attendu)||d.confirmer!==true)return {erreur:'Proposition invalide.'};
  const r=await db.prepare("SELECT * FROM reception WHERE id=? AND type='proposition'").bind(d.proposition).first();
  if(!r||Number(r.maj??r.date)!==d.attendu||r.statut==='publie')return {erreur:'Proposition modifiée ou déjà publiée.'};
  const l=await db.prepare("SELECT p.*,a.pr FROM bibliotheque_propositions p JOIN bibliotheque_actions a ON a.id=p.action_id WHERE p.proposition=? AND p.attendu=? AND a.statut='pr' ORDER BY a.date DESC LIMIT 1").bind(d.proposition,d.attendu).first();
  if(!l||!Number.isSafeInteger(l.pr)||!ID.test(l.quiz))return {erreur:'Aucune PR associée.'};
  const pr=await github(env,'/pulls/'+l.pr,null,fetcher);
  if(pr.merged!==true||pr.base?.ref!=='main'||pr.head?.ref!=='console/biblio-'+l.action_id.slice(0,32))return {erreur:'PR non fusionnée ou association invalide.'};
  const {base,index}=await catalogue(env,fetcher),entree=index.quiz.find(q=>q.id===l.quiz);
  if(!entree||await hash(JSON.stringify(entree))!==l.entree_hash||await hash(await fichier(env,'docs/bibliotheque/'+l.quiz+'.txt',base,fetcher))!==l.texte_hash)return {erreur:'Contenu main différent de la proposition relue. Rapprochement manuel requis.'};
  const data=JSON.parse(r.donnees);data.publie=l.quiz;
  const x=await db.prepare("UPDATE reception SET statut='publie',donnees=?,maj=? WHERE id=? AND type='proposition' AND coalesce(maj,date)=? AND statut!='publie'").bind(JSON.stringify(data),Math.max(now(),d.attendu+1),r.id,d.attendu).run();
  return x.meta.changes===1?{ok:true,pr:l.pr}:{erreur:'Proposition modifiée.'};
}
