// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
// Hors Worker : lire un export JSON privé et produire un SQL privé, sans réseau.
import {analyser,refus} from './conversion.mjs';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
const hash=(...x)=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
export function convertir(exportPrive){
  const {lignes,compte,problemes}=analyser(exportPrive,hash);
  if(problemes.length)throw refus('Ligne incompatible : '+problemes.slice(0,20).map(p=>p.feuille+' / '+p.ligne+' ('+p.raison+')').join(' ; ')+(problemes.length>20?' ; … '+problemes.length+' au total':'')+' Aucun export produit.');
  // Validation réelle SQLite ; collision de clé ou de doublon = échec, jamais écrasement.
  const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('./reception-schema.sql',import.meta.url),'utf8'));
  const st=db.prepare('INSERT INTO reception(id,type,date,statut,empreinte,donnees,correction,message,maj) VALUES(?,?,?,?,?,?,?,?,?)');
  try{for(const r of lignes)st.run(...r);}catch{throw refus('Conflit de données historiques : rapprocher les doublons en privé.');}finally{db.close();}
  return {lignes,compte};
}
const sql=v=>v===null?'NULL':typeof v==='number'?String(v):"CAST(X'"+Buffer.from(v).toString('hex')+"' AS TEXT)";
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
// Rejoue le SQL dans une base neuve et compare chaque ligne : rien n'est livré sans relecture identique.
export function relire(contenu,lignes){
  const db=new DatabaseSync(':memory:');
  try{
    db.exec(readFileSync(new URL('./reception-schema.sql',import.meta.url),'utf8'));db.exec(contenu);
    const lues=new Map(db.prepare('SELECT * FROM reception').all().map(r=>[r.id,r]));
    return lues.size===lignes.length&&lignes.every(([id,type,date,statut,empreinte,donnees,correction,message,maj])=>{
      const r=lues.get(id);
      return !!r&&r.type===type&&r.date===date&&r.statut===statut&&r.empreinte===empreinte&&r.correction===correction&&r.message===message&&r.maj===maj&&
        JSON.stringify(JSON.parse(r.donnees))===donnees;
    });
  }finally{db.close();}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const [entree,sortie]=process.argv.slice(2);
    if(!entree)throw refus('Usage : node migration.mjs /chemin/prive/export.json [ /chemin/prive/import.sql ]');
    const racine=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
    if([entree,sortie].filter(Boolean).some(p=>resolve(p)===racine||resolve(p).startsWith(racine+'/')))throw refus('Les données doivent rester hors dépôt.');
    const {lignes,compte}=convertir(JSON.parse(readFileSync(entree,'utf8')));
    const contenu=produireSQL(lignes);
    if(!relire(contenu,lignes))throw refus('Relecture différente de l’export. Aucun SQL produit.');
    if(sortie)writeFileSync(sortie,contenu,{mode:0o600,flag:'wx'});
    console.log(JSON.stringify({lignes:lignes.length,compte,empreinte:hash(contenu),sqlProduit:!!sortie}));
  }catch(e){console.error(e?.sur?'Migration refusée : '+e.message:'Migration refusée. Vérifiez le format et les chemins privés.');process.exitCode=1;}
}
