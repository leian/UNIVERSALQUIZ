// ÉTUDE LOCALE, NON INTÉGRÉE. Aucun accès réseau, secret d'environnement ou CLI.
// Le module utilise Node/SQLite et des clés injectées par le corpus fictif uniquement.
import { webcrypto } from 'node:crypto';
const { subtle } = webcrypto;
const encode = new TextEncoder();
const decode = new TextDecoder('utf-8', { fatal: true });
export const CHAMPS = Object.freeze(['email_c','jeton_c','props_c']);
export const PREFIXE = 'sq2:';
const tailleLot = n => Number.isSafeInteger(n) && n >= 1 && n <= 100;
const contexte = (id,champ) => {
  if(typeof id!=='string'||!id||!CHAMPS.includes(champ)) throw Error('Contexte cryptographique invalide.');
  return encode.encode(JSON.stringify(['SoccaQuiz',2,id,champ]));
};
function brutBase64(s) {
  if (typeof s !== 'string' || !s.length) throw Error('Chiffrement absent.');
  const b = Buffer.from(s,'base64');
  if (b.length < 28 || b.toString('base64') !== s) throw Error('Chiffrement invalide.');
  return b;
}
export function version(bloc) {
  if (typeof bloc !== 'string' || !bloc) throw Error('Chiffrement absent.');
  if (bloc.startsWith(PREFIXE)) { brutBase64(bloc.slice(PREFIXE.length)); return 2; }
  if (bloc.includes(':')) throw Error('Version de chiffrement inconnue.');
  brutBase64(bloc); return 1;
}
const valideCle = b => b instanceof Uint8Array && b.length===32;
export async function creerCodec({ancienne,nouvelle}={}) {
  if(!valideCle(nouvelle)||(ancienne!==undefined&&!valideCle(ancienne))) throw Error('Clé fictive invalide.');
  if(ancienne&&Buffer.from(ancienne).equals(Buffer.from(nouvelle))) throw Error('Les clés doivent être distinctes.');
  const importer = b => subtle.importKey('raw',b,'AES-GCM',false,['encrypt','decrypt']);
  const cle2 = await importer(nouvelle);
  const cle1 = ancienne ? await importer(ancienne) : undefined;
  async function lire(bloc,id,champ) {
    const aad = contexte(id,champ);
    const v = version(bloc);
    const cle = v===2 ? cle2 : cle1;
    if(!cle) throw Error('Ancienne clé nécessaire.');
    const b = brutBase64(v===2 ? bloc.slice(PREFIXE.length) : bloc);
    try {
      return decode.decode(await subtle.decrypt({
        name:'AES-GCM',iv:b.subarray(0,12),tagLength:128,
        ...(v===2 ? {additionalData:aad} : {})
      },cle,b.subarray(12)));
    } catch { throw Error('Authentification du chiffrement refusée.'); }
  }
  async function ecrire(texte,id,champ) {
    const aad = contexte(id,champ);
    if(typeof texte!=='string') throw Error('Texte invalide.');
    const iv = webcrypto.getRandomValues(new Uint8Array(12));
    const b = await subtle.encrypt({name:'AES-GCM',iv,tagLength:128,additionalData:aad},cle2,encode.encode(texte));
    return PREFIXE + Buffer.concat([iv,Buffer.from(b)]).toString('base64');
  }
  return Object.freeze({lire,ecrire});
}
function controleLot(db,apres,limite) {
  if(!db||typeof db.prepare!=='function'||typeof apres!=='string'||!tailleLot(limite)) throw Error('Lot local invalide.');
}
const COLS = 'id, rev, verrou, email_c, jeton_c, props_c';
const A_MIGRER = CHAMPS.map(c=>"COALESCE(substr("+c+",1,4),'') <> 'sq2:'").join(' OR ');

// Prototypage SQLite : lecture par curseur, cryptographie hors écriture, CAS atomique des trois colonnes.
// La reconnexion historique écrit jeton_c sans modifier rev : comparer aussi les trois ciphertexts.
// Ne pas toucher à maj (statistiques) ni au verrou, et ne jamais réessayer automatiquement une écriture en conflit.
export async function migrerLot(db,codec,{apres='',limite=50,maintenant=Date.now,avantEcriture=()=>{}}={}) {
  controleLot(db,apres,limite);
  const lignes=db.prepare('SELECT '+COLS+' FROM familles WHERE id > ? AND ('+A_MIGRER+') ORDER BY id LIMIT ?').all(apres,limite);
  const r={lus:lignes.length,migres:0,verrouilles:0,conflits:0,anomalies:0,suivant:lignes.at(-1)?.id??apres,termine:lignes.length<limite};
  const maj=db.prepare('UPDATE familles SET email_c=?, jeton_c=?, props_c=?, rev=rev+1 WHERE id=? AND rev=? AND verrou=? AND verrou<? AND email_c IS ? AND jeton_c IS ? AND props_c IS ?');
  for(const l of lignes) {
    if(l.verrou>=maintenant()) { r.verrouilles++; continue; }
    let suivants;
    try {
      suivants=[];
      for(const c of CHAMPS) {
        const original=await codec.lire(l[c],l.id,c);
        const cible=version(l[c])===2 ? l[c] : await codec.ecrire(original,l.id,c);
        if(await codec.lire(cible,l.id,c)!==original) throw Error('Aller-retour non conforme.');
        suivants.push(cible);
      }
    } catch { r.anomalies++; continue; } // aucune écriture partielle, aucun contenu dans le rapport
    await avantEcriture(l.id); // injection de course pour les tests uniquement
    const n=maj.run(...suivants,l.id,l.rev,l.verrou,maintenant(),...CHAMPS.map(c=>l[c])).changes;
    if(n===1) r.migres++;
    else if(n===0) r.conflits++;
    else throw Error('Cardinalité CAS inattendue.');
  }
  return r;
}

// Audit de récupération : même les lignes déjà préfixées doivent être authentifiées. Un préfixe seul n'est pas une preuve.
export async function auditerLot(db,codec,{apres='',limite=50}={}) {
  controleLot(db,apres,limite);
  const lignes=db.prepare('SELECT '+COLS+' FROM familles WHERE id > ? ORDER BY id LIMIT ?').all(apres,limite);
  const r={lus:lignes.length,restaurables:0,anciennes:0,anomalies:0,suivant:lignes.at(-1)?.id??apres,termine:lignes.length<limite};
  for(const l of lignes) {
    try {
      const versions=CHAMPS.map(c=>version(l[c])); // ne pas court-circuiter les champs invalides
      for(let i=0;i<CHAMPS.length;i++) if(versions[i]===2) await codec.lire(l[CHAMPS[i]],l.id,CHAMPS[i]);
      if(versions.includes(1)) r.anciennes++;
      else r.restaurables++;
    } catch { r.anomalies++; }
  }
  return r;
}
