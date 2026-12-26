// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
// Lit un classeur Google Sheets téléchargé en .xlsx, sans dépendance ni réseau (navigateur ou Node).
import {defs,refus,titreArchive} from './conversion.mjs';
const LIMITE_CELLULE=32767;
const DATES=new Set(['date','maj']);
async function archive(octets){
  const v=new DataView(octets.buffer,octets.byteOffset,octets.byteLength), d=new TextDecoder();
  let fin=octets.length-22;while(fin>=0&&v.getUint32(fin,true)!==0x06054b50)fin--;
  if(fin<0)throw refus('Ce fichier n’est pas un classeur .xlsx.');
  const entrees=new Map();let p=v.getUint32(fin+16,true);
  for(let k=v.getUint16(fin+10,true);k>0;k--){
    if(v.getUint32(p,true)!==0x02014b50)throw refus('Classeur illisible.');
    const n=v.getUint16(p+28,true);
    entrees.set(d.decode(octets.subarray(p+46,p+46+n)),{methode:v.getUint16(p+10,true),taille:v.getUint32(p+20,true),debut:v.getUint32(p+42,true)});
    p+=46+n+v.getUint16(p+30,true)+v.getUint16(p+32,true);
  }
  return async nom=>{
    const e=entrees.get(nom);if(!e)return null;
    const debut=e.debut+30+v.getUint16(e.debut+26,true)+v.getUint16(e.debut+28,true), brut=octets.subarray(debut,debut+e.taille);
    if(e.methode===0)return d.decode(brut);
    if(e.methode!==8)throw refus('Compression du classeur non prise en charge.');
    return d.decode(await new Response(new Blob([brut]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  };
}
const ENTITES={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"};
const texteXml=s=>s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi,(m,h,n,e)=>h?String.fromCodePoint(parseInt(h,16)):n?String.fromCodePoint(+n):ENTITES[e]??m)
  .replace(/_x([0-9A-F]{4})_/g,(m,h)=>String.fromCharCode(parseInt(h,16)));
const attribut=(s,n)=>{const m=new RegExp('(?:^|\\s)'+n+'="([^"]*)"').exec(s);return m?texteXml(m[1]):'';};
// Texte d'une chaîne, y compris découpée en segments de mise en forme ; les annotations phonétiques sont ignorées.
const chaine=s=>[...s.replace(/<rPh\b[\s\S]*?<\/rPh>/g,'').matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(m=>texteXml(m[1])).join('');
const colonne=r=>[...r.replace(/\d+$/,'')].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1;
const heureParis=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
function parisUTC(local){
  const decalage=t=>{const p=Object.fromEntries(heureParis.formatToParts(new Date(t)).map(x=>[x.type,+x.value]));return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-t;};
  const t=local-decalage(local);return local-decalage(t);
}
// Une date de tableur compte les jours depuis le 30/12/1899, à l'heure affichée (Paris).
export const dateTableur=n=>new Date(parisUTC(Math.round((n-25569)*86400)*1000)).toISOString();
export async function lireClasseur(octets){
  const lire=await archive(octets), classeur=await lire('xl/workbook.xml'), liens=await lire('xl/_rels/workbook.xml.rels');
  if(!classeur||!liens)throw refus('Ce fichier n’est pas un classeur .xlsx.');
  const cibles=new Map([...liens.matchAll(/<Relationship\s([^>]*)>/g)].map(m=>[attribut(m[1],'Id'),attribut(m[1],'Target')]));
  const partagees=[...(await lire('xl/sharedStrings.xml')||'').matchAll(/<si(?:\s[^>]*)?\/>|<si(?:\s[^>]*)?>([\s\S]*?)<\/si>/g)].map(m=>chaine(m[1]||''));
  const feuilles=[],ignorees=[];let tronquees=0;
  for(const [i,m] of [...classeur.matchAll(/<sheet\s([^>]*)>/g)].entries()){
    const nom=attribut(m[1],'name'), base=i===0?'Propositions':nom.startsWith(titreArchive)?'Statistiques':nom;
    if(!Object.hasOwn(defs,base)||(i>0&&base==='Propositions')){ignorees.push(nom);continue;}
    const cible=cibles.get(attribut(m[1],'r:id'))||'', xml=await lire(cible.startsWith('/')?cible.slice(1):'xl/'+cible);
    if(xml===null)throw refus('Feuille illisible : '+base+'.');
    const lignes=[],cols=defs[base];
    for(const l of xml.matchAll(/<row(\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/row>)/g)){
      const no=+attribut(l[1]||'','r')||lignes.length+1, valeurs=Array(cols.length).fill('');let c=-1;
      for(const x of (l[2]||'').matchAll(/<c(\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/c>)/g)){
        const ref=attribut(x[1]||'','r'), type=attribut(x[1]||'','t'), corps=x[2]||'';c=ref?colonne(ref):c+1;
        const v=/<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/.exec(corps)?.[1];
        let val=type==='inlineStr'?chaine(corps):v===undefined?'':type==='s'?partagees[+v]:type==='b'?v==='1':type==='str'||type==='e'||type==='d'?texteXml(v):Number(v);
        if(val===undefined||Number.isNaN(val))throw refus('Cellule illisible : '+base+' / '+no+'.');
        if(val==='')continue;
        if(typeof val==='string'&&val.length>=LIMITE_CELLULE)tronquees++;
        if(typeof val==='number'&&DATES.has(cols[c]))val=dateTableur(val);
        valeurs[c]=val;
      }
      lignes[no-1]=valeurs;
    }
    for(let k=0;k<lignes.length;k++)lignes[k]??=Array(cols.length).fill('');
    feuilles.push({nom:i===0?'Propositions':nom,lignes});
  }
  return {exportPrive:{version:1,feuilles},ignorees,tronquees};
}
