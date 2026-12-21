// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
// Hors Worker, sans réseau : recharge un ou deux exports D1 privés en SQLite et compare leur contenu.
// N'affiche que des nombres de lignes et des empreintes, jamais une donnée.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
export const TABLES=['reception','reception_limites','reception_fenetres','reception_mails','mails_v2','bibliotheque_actions','stats_cycle','stats_affectation','stats_semaine'];
export function controler(sql){
  const db=new DatabaseSync(':memory:');
  try{
    db.exec(sql);
    if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||db.prepare('PRAGMA foreign_key_check').all().length)throw Error('Base restaurée incohérente.');
    const presentes=new Set(db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(t=>t.name));
    const manquantes=TABLES.filter(t=>!presentes.has(t));
    if(manquantes.length)throw Error('Tables absentes : '+manquantes.join(', '));
    const tables={};
    for(const t of TABLES){
      // Ordre et colonnes fixés : l'empreinte ne dépend pas de l'ordre d'export.
      const cols=db.prepare('PRAGMA table_info('+t+')').all().map(c=>c.name).sort();
      const lignes=db.prepare('SELECT '+cols.map(c=>'"'+c+'"').join(',')+' FROM '+t).all().map(l=>JSON.stringify(cols.map(c=>l[c]))).sort();
      tables[t]={lignes:lignes.length,empreinte:createHash('sha256').update(JSON.stringify([cols,lignes])).digest('hex').slice(0,16)};
    }
    const objets=db.prepare("SELECT type||':'||name AS n FROM sqlite_master WHERE type IN ('index','trigger') AND sql IS NOT NULL ORDER BY 1").all().map(o=>o.n);
    return {tables,objets};
  }finally{db.close();}
}
export function ecarts(a,b){
  return [...TABLES.filter(t=>a.tables[t].empreinte!==b.tables[t].empreinte).map(t=>t+' : '+a.tables[t].lignes+' / '+b.tables[t].lignes+' lignes'),
    ...a.objets.filter(o=>!b.objets.includes(o)).map(o=>'absent du second : '+o),...b.objets.filter(o=>!a.objets.includes(o)).map(o=>'absent du premier : '+o)];
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const fichiers=process.argv.slice(2),racine=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
  let etape='Usage : node verifier-sauvegarde.mjs /prive/export.sql [ /prive/restauration.sql ]';
  try{
    if(fichiers.length<1||fichiers.length>2)throw 0;
    etape='Les exports doivent rester hors dépôt.';
    if(fichiers.some(f=>resolve(f).startsWith(racine+'/')))throw 0;
    etape='Export illisible ou incomplet. Ne pas s’en servir comme sauvegarde.';
    const r=fichiers.map(f=>controler(readFileSync(f,'utf8')));
    console.log(JSON.stringify(r[0],null,1));
    if(r[1]){const e=ecarts(r[0],r[1]);console.log(e.length?'ÉCARTS\n'+e.join('\n'):'Contenu identique.');if(e.length)process.exitCode=1;}
  }catch{console.error(etape);process.exitCode=1;}
}
