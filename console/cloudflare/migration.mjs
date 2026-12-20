// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
// Hors Worker : lire un export JSON privé et produire un SQL privé, sans réseau.
import {semaineParis} from './calendrier.mjs';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
const hash=(...x)=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const defs={
  Propositions:['id','date','statut','titre','classe','matiere','nb','texte','version','publie'],
  Erreurs:['id','date','statut','code','titre','classe','biblio','question','attendu','motif','remarque','texte','version','correction','message','maj'],
  Aide:['id','date','statut','email','origine','prenom','classe','version','message','reponse','maj'],
  Statistiques:['date','evenement','version','n'],
  Illustrations:['date','titre','classe','matiere','notions','part','cible','version']
};
const nonCellule=v=>String(v??'').replace(/^'(?=[=+\-@])/,'');
const date=v=>{if(typeof v!=='string'||!/^\d{4}-\d\d-\d\dT/.test(v)||!Number.isFinite(Date.parse(v)))throw Error('Date ISO requise.');return Date.parse(v);};
const idVal=v=>{if(!/^[a-zA-Z0-9-]{1,80}$/.test(v))throw Error('Identifiant historique invalide.');return v;};
const entier=v=>{const n=Number(v);if(!Number.isSafeInteger(n)||n<0)throw Error('Compteur invalide.');return n;};
export function convertir(exportPrive){
  if(exportPrive?.version!==1||!Array.isArray(exportPrive.feuilles))throw Error('Export version 1 requis.');
  const lignes=[],compte={},noms=new Set();
  for(const f of exportPrive.feuilles){
    const nom=f.nom, base=nom?.startsWith('Statistiques (archive du ')?'Statistiques':nom;
    if(!Object.hasOwn(defs,base)||noms.has(nom)||!Array.isArray(f.lignes)||JSON.stringify(f.lignes[0])!==JSON.stringify(defs[base]))throw Error('Feuille ou en-tête incompatible.');
    noms.add(nom);compte[nom]=0;
    for(const [i,row] of f.lignes.slice(1).entries()){
      if(!Array.isArray(row)||row.length!==defs[base].length)throw Error('Ligne incompatible.');
      if(row.every(v=>v===''||v===null))continue;
      try{
        const r=Object.fromEntries(defs[base].map((k,j)=>[k,base==='Propositions'?String(row[j]??''):nonCellule(row[j])]));
        let id,type,statut,empreinte=null,donnees,correction='',message='',maj=null;
        if(base==='Propositions'){
          type='proposition';id=idVal(r.id);statut=r.statut;empreinte=hash(type,r.texte);
          donnees={titre:r.titre,classe:r.classe,matiere:r.matiere,nb:entier(r.nb),texte:r.texte,version:r.version,publie:r.publie};
        }else if(base==='Erreurs'){
          type='erreur';id=idVal(r.id);statut=r.statut;
          if(!/^[a-z0-9]{20,40}$/.test(r.code))throw Error('Code invalide.');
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
        if(!permis[type].includes(statut))throw Error('Statut incompatible.');
        lignes.push([id,type,date(r.date),statut,empreinte,JSON.stringify(donnees),correction,message,maj]);compte[nom]++;
      }catch{throw Error('Ligne incompatible : '+base+' / '+(i+2)+'. Aucun export produit.');}
    }
  }
  if(!noms.has('Propositions'))throw Error('Feuille Propositions absente.');
  // Validation réelle SQLite ; collision de clé ou de doublon = échec, jamais écrasement.
  const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('./reception-schema.sql',import.meta.url),'utf8'));
  const st=db.prepare('INSERT INTO reception(id,type,date,statut,empreinte,donnees,correction,message,maj) VALUES(?,?,?,?,?,?,?,?,?)');
  try{for(const r of lignes)st.run(...r);}catch{throw Error('Conflit de données historiques : rapprocher les doublons en privé.');}finally{db.close();}
  return {lignes,compte};
}
const sql=v=>v===null?'NULL':typeof v==='number'?String(v):"CAST(X'"+Buffer.from(v).toString('hex')+"' AS TEXT)";
export function produireSQL(lignes){return lignes.map(r=>'INSERT INTO reception(id,type,date,statut,empreinte,donnees,correction,message,maj) VALUES('+r.map(sql).join(',')+');').join('\n')+'\n';}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const [entree,sortie]=process.argv.slice(2);
    if(!entree)throw Error('Usage : node migration.mjs /chemin/prive/export.json [ /chemin/prive/import.sql ]');
    const racine=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
    if([entree,sortie].filter(Boolean).some(p=>resolve(p)===racine||resolve(p).startsWith(racine+'/')))throw Error('Les données doivent rester hors dépôt.');
    const {lignes,compte}=convertir(JSON.parse(readFileSync(entree,'utf8')));
    const contenu=produireSQL(lignes);
    if(sortie)writeFileSync(sortie,contenu,{mode:0o600,flag:'wx'});
    console.log(JSON.stringify({lignes:lignes.length,compte,empreinte:hash(contenu),sqlProduit:!!sortie}));
  }catch(e){console.error('Migration refusée. Vérifiez le format, les chemins privés et les doublons.');process.exitCode=1;}
}
