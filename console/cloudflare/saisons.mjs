// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
import {github,fichier} from './bibliotheque.mjs';
const DOS='docs/themes/accessoires-saison/', REG=DOS+'reglages.json', SRC='src/Code.gs';
const SAISONS=['','aucune','noel','hiver','paques','printemps','ete','rentree','halloween','automne'];
const CLE=/^(?:petits|lecteurs|explorateurs|college|lycee-gothique|parent)-[fm]\/(?:accueil|bravo|encouragement|reflexion)$/;
const ID=/^[a-z-]{2,30}$/, SHA=/^[a-f0-9]{40}$/;
const FORCE=/const SAISON_EDITEUR_ = '([a-z]*)';/;
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const position=p=>Array.isArray(p)&&p.length===4&&p.every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<2000);
function validerReg(reg){
  if(!reg||typeof reg!=='object'||Array.isArray(reg)||Object.keys(reg).length>48)throw Error('Réglages invalides.');
  for(const [k,v] of Object.entries(reg)){if(!CLE.test(k)||!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).length>80)throw Error('Placement invalide.');
    for(const [a,p] of Object.entries(v))if(!ID.test(a)||!position(p))throw Error('Accessoire invalide.');
  }return reg;
}
export function appliquerPlaces(reg,lot,ids){
  const r=JSON.parse(JSON.stringify(validerReg(reg)));
  if(!lot||typeof lot!=='object'||Array.isArray(lot)||!Object.keys(lot).length||Object.keys(lot).length>48)throw Error('Lot invalide.');
  for(const [k,v] of Object.entries(lot)){
    if(!CLE.test(k))throw Error('Mascotte inconnue.');
    if(v===null){delete r[k];continue;}
    validerReg({[k]:v});
    if(Object.keys(v).some(a=>!ids.includes(a)))throw Error('Accessoire hors catalogue.');
    r[k]=Object.fromEntries(Object.entries(v).map(([a,p])=>[a,p.map(Math.round)]));
  }return validerReg(r);
}
export function modifierForce(source,saison){
  if(!SAISONS.includes(saison)||typeof source!=='string'||(source.match(new RegExp(FORCE.source,'g'))||[]).length!==1)throw Error('Saison ou source invalide.');
  return source.replace(FORCE,"const SAISON_EDITEUR_ = '"+saison+"';");
}
export async function lireSaisons(env,fetcher=fetch){
  const base=(await github(env,'/git/ref/heads/main',null,fetcher))?.object?.sha;
  if(!SHA.test(base||''))throw Error('Tête invalide.');
  const lire=p=>fichier(env,p,base,fetcher);
  const [cat,au,re,src,listing]=await Promise.all([lire(DOS+'catalogue.json'),lire(DOS+'auto.json'),lire(REG),lire(SRC),github(env,'/contents/'+DOS.slice(0,-1)+'?ref='+base,null,fetcher)]);
  const catalogue=JSON.parse(cat),auto=validerReg(JSON.parse(au)),reglages=validerReg(JSON.parse(re));
  if(!Array.isArray(catalogue.accessoires)||catalogue.accessoires.length>80||catalogue.accessoires.some(a=>!ID.test(a?.id)||typeof a.nom!=='string'||a.nom.length>150||!SAISONS.includes(a.saison)))throw Error('Catalogue invalide.');
  const forcee=src.match(FORCE)?.[1];if(!SAISONS.includes(forcee))throw Error('Saison inconnue.');
  return {base,catalogue,auto,reglages,forcee,src,dispo:Array.isArray(listing)?listing.filter(x=>x.type==='file'&&/^[a-z-]{2,30}\.png$/.test(x.name)).map(x=>x.name.slice(0,-4)):[],jeton:env.SAISONS_ACTIVE==='pr'&&!!env.GITHUB_SAISONS_PR};
}
export async function saisons(db,env,d,fetcher=fetch,now=Date.now){
  const a=await lireSaisons(env,fetcher);if(d?.base!==a.base||d.confirmer!==true)return {erreur:'Aperçu périmé ou confirmation absente.'};
  let path,content,result;
  if(d.action==='forcer'){
    path=SRC;content=modifierForce(a.src,d.forcee);result={forcee:d.forcee};
  }else if(d.action==='places'){
    path=REG;const reg=appliquerPlaces(a.reglages,d.lot,a.catalogue.accessoires.map(x=>x.id));content=JSON.stringify(reg,null,2)+'\n';result={reglages:reg};
  }else return {erreur:'Action inconnue.'};
  if(!a.jeton)return {...result,local:true,plan:{path,base:a.base,...(d.action==='places'?{content}:{forcee:d.forcee})}};
  const empreinte=await hash(JSON.stringify([a.base,path,content])),branche='console/saisons-'+empreinte.slice(0,32);
  const lock=await db.prepare("INSERT OR IGNORE INTO bibliotheque_actions(id,date,statut) VALUES(?,?,'en_cours')").bind(empreinte,now()).run();
  if(lock.meta.changes!==1)return {erreur:'Action déjà tentée : vérifiez GitHub, sans relancer.',branche};
  const e={...env,GITHUB_BIBLIO_PR:env.GITHUB_SAISONS_PR};
  try{
    const c=await github(e,'/git/commits/'+a.base,null,fetcher,true);if(!SHA.test(c?.tree?.sha||''))throw Error();
    const tr=await github(e,'/git/trees',{base_tree:c.tree.sha,tree:[{path,mode:'100644',type:'blob',content}]},fetcher,true);if(!SHA.test(tr.sha||''))throw Error();
    const co=await github(e,'/git/commits',{message:'Console : réglages des saisons',tree:tr.sha,parents:[a.base]},fetcher,true);if(!SHA.test(co.sha||''))throw Error();
    await github(e,'/git/refs',{ref:'refs/heads/'+branche,sha:co.sha},fetcher,true);
    const pr=await github(e,'/pulls',{title:'Console : réglages des saisons',head:branche,base:'main',draft:true,body:'Préparation depuis la console. Vérifier les aperçus et les tests avant validation de Yan.'},fetcher,true);
    if(!Number.isSafeInteger(pr.number)||pr.number<1)throw Error();
    await db.prepare("UPDATE bibliotheque_actions SET statut='pr',pr=? WHERE id=?").bind(pr.number,empreinte).run();
    return {...result,pr:pr.number};
  }catch{await db.prepare("UPDATE bibliotheque_actions SET statut='incertain' WHERE id=?").bind(empreinte).run();return {erreur:'PR non confirmée. Vérifiez GitHub sans relancer.',branche};}
}
