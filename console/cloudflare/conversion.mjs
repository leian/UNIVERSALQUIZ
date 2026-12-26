// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
// Règles de conversion des feuilles historiques, sans dépendance : partagées par migration.mjs (Node) et la page de contrôle (navigateur).
import {semaineParis} from './calendrier.mjs';
// Refus dont le message ne contient aucune donnée : lui seul peut être affiché.
export const refus=m=>Object.assign(Error(m),{sur:true});
export const titreArchive='Statistiques (archive du ';
export const defs={
  Propositions:['id','date','statut','titre','classe','matiere','nb','texte','version','publie'],
  Erreurs:['id','date','statut','code','titre','classe','biblio','question','attendu','motif','remarque','texte','version','correction','message','maj'],
  Aide:['id','date','statut','email','origine','prenom','classe','version','message','reponse','maj'],
  Statistiques:['date','evenement','version','n'],
  Illustrations:['date','titre','classe','matiere','notions','part','cible','version']
};
const nonCellule=v=>String(v??'').replace(/^'(?=[=+\-@])/,'');
const date=v=>{if(typeof v!=='string'||!/^\d{4}-\d\d-\d\dT/.test(v)||!Number.isFinite(Date.parse(v)))throw refus('Date ISO requise.');return Date.parse(v);};
const idVal=v=>{if(!/^[a-zA-Z0-9-]{1,80}$/.test(v))throw refus('Identifiant historique invalide.');return v;};
const entier=v=>{const n=Number(v);if(!Number.isSafeInteger(n)||n<0)throw refus('Compteur invalide.');return n;};
// Relève tous les problèmes (feuille, ligne, raison) sans jamais citer une valeur.
export function analyser(exportPrive,hash){
  if(exportPrive?.version!==1||!Array.isArray(exportPrive.feuilles))throw refus('Export version 1 requis.');
  const lignes=[],compte={},noms=new Set(),problemes=[],vus=new Map();
  for(const f of exportPrive.feuilles){
    const nom=f.nom, base=nom?.startsWith(titreArchive)?'Statistiques':nom;
    if(!Object.hasOwn(defs,base)||noms.has(nom)||!Array.isArray(f.lignes))throw refus('Feuille inconnue ou en double.');
    if(JSON.stringify(f.lignes[0])!==JSON.stringify(defs[base]))throw refus('En-tête incompatible : '+base+'.');
    noms.add(nom);compte[nom]=0;
    for(const [i,row] of f.lignes.slice(1).entries()){
      if(Array.isArray(row)&&row.every(v=>v===''||v===null))continue;
      try{
        if(!Array.isArray(row)||row.length!==defs[base].length)throw refus('Colonnes incompatibles.');
        const r=Object.fromEntries(defs[base].map((k,j)=>[k,base==='Propositions'?String(row[j]??''):nonCellule(row[j])]));
        let id,type,statut,empreinte=null,donnees,correction='',message='',maj=null;
        if(base==='Propositions'){
          type='proposition';id=idVal(r.id);statut=r.statut;empreinte=hash(type,r.texte);
          donnees={titre:r.titre,classe:r.classe,matiere:r.matiere,nb:entier(r.nb),texte:r.texte,version:r.version,publie:r.publie};
        }else if(base==='Erreurs'){
          type='erreur';id=idVal(r.id);statut=r.statut;
          if(!/^[a-z0-9]{20,40}$/.test(r.code))throw refus('Code invalide.');
          empreinte=hash(type,r.code);correction=r.correction;message=r.message;maj=r.maj?date(r.maj):null;
          donnees=Object.fromEntries(['titre','classe','biblio','question','attendu','motif','remarque','texte','version'].map(k=>[k,r[k]]));
        }else if(base==='Aide'){
          type='aide';id=idVal(r.id);statut=r.statut;empreinte=hash(type,r.email,r.message);maj=r.maj?date(r.maj):null;
          donnees=Object.fromEntries(['email','origine','prenom','classe','version','message','reponse'].map(k=>[k,r[k]]));
        }else if(base==='Statistiques'){
          type='stat';statut='recu';id='import-'+hash(nom,i).slice(0,40);
          donnees={evts:[{e:r.evenement,v:r.version,n:entier(r.n||1)}],archive:nom===base?'':nom,semaine:semaineParis(date(r.date))};
        }else{
          type='illus';statut='recu';id='import-'+hash(nom,i).slice(0,40);
          donnees={titre:r.titre,classe:r.classe,matiere:r.matiere,notions:r.notions,part:entier(r.part),cible:entier(r.cible),version:r.version};
          empreinte=hash(type,r.titre,r.classe,r.matiere,r.notions);
        }
        const permis={proposition:['nouveau','refuse','publie'],erreur:['nouveau','corrige','sans-erreur'],aide:['nouveau','classe','repondu'],stat:['recu'],illus:['recu']};
        if(!permis[type].includes(statut))throw refus('Statut incompatible.');
        const cles=['id '+id,...(empreinte&&['proposition','erreur','aide'].includes(type)?[type+' '+empreinte]:[])];
        for(const k of cles)if(vus.has(k))throw refus((k.startsWith('id ')?'Identifiant déjà présent : ':'Même contenu que : ')+vus.get(k)+'.');
        for(const k of cles)vus.set(k,base+' / '+(i+2));
        lignes.push([id,type,date(r.date),statut,empreinte,JSON.stringify(donnees),correction,message,maj]);compte[nom]++;
      }catch(e){problemes.push({feuille:base,ligne:i+2,raison:e?.sur?e.message:'Valeur incompatible.'});}
    }
  }
  if(!noms.has('Propositions'))throw refus('Feuille Propositions absente.');
  return {lignes,compte,problemes};
}
const sql=v=>v===null?'NULL':typeof v==='number'?String(v):"CAST(X'"+[...new TextEncoder().encode(v)].map(o=>o.toString(16).padStart(2,'0')).join('')+"' AS TEXT)";
// D1 refuse une instruction de plus de 100 000 octets : un long quiz corrigé est écrit en plusieurs morceaux.
export const MAX_SQL=90000;
const morceaux=v=>{const c=[...v],r=[];for(let i=0;i<c.length;i+=8000)r.push(c.slice(i,i+8000).join(''));return r;};
const inserer=r=>'INSERT INTO reception(id,type,date,statut,empreinte,donnees,correction,message,maj) VALUES('+r.map(sql).join(',')+');';
export function produireSQL(lignes){
  return lignes.flatMap(r=>{
    const simple=inserer(r);if(simple.length<=MAX_SQL)return [simple];
    const d=JSON.parse(r[5]),texte=d.texte||'',court=[...r],ou=' WHERE id='+sql(r[0])+';';
    court[5]=JSON.stringify({...d,texte:''});court[6]='';
    const suite=[inserer(court),
      ...morceaux(texte).map(m=>"UPDATE reception SET donnees=json_set(donnees,'$.texte',json_extract(donnees,'$.texte')||"+sql(m)+')'+ou),
      ...morceaux(r[6]).map(m=>'UPDATE reception SET correction=correction||'+sql(m)+ou)];
    if(suite.some(x=>x.length>MAX_SQL))throw refus('Ligne trop longue pour D1.');
    return suite;
  }).join('\n')+'\n';
}
