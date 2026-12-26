// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
const JOUR=86400000;
export async function statistiques(db,now=Date.now,archiveApres=""){
  const cycle=await db.prepare('SELECT id,ouvert FROM stats_cycle WHERE ferme IS NULL').first();
  if(!cycle)throw Error('Cycle absent.');
  const q=await db.prepare('SELECT coalesce(sum(installation),0) installation,coalesce(sum(suppression),0) suppression,min(debut) debut FROM stats_semaine WHERE cycle=?').bind(cycle.id).first();
  const sem=await db.prepare('SELECT semaine,installation,suppression FROM stats_semaine WHERE cycle=? ORDER BY semaine DESC LIMIT 12').bind(cycle.id).all();
  const archives=await db.prepare('SELECT c.id,c.ouvert,c.ferme,coalesce(sum(s.installation),0) installation,coalesce(sum(s.suppression),0) suppression FROM stats_cycle c LEFT JOIN stats_semaine s ON s.cycle=c.id WHERE c.ferme IS NOT NULL GROUP BY c.id ORDER BY c.id DESC LIMIT 25').all();
  // Les feuilles Apps Script archivées ne sont jamais affectées au cycle actif.
  const historiques=await db.prepare(`SELECT json_extract(r.donnees,'$.archive') nom,
    SUM(CASE WHEN json_extract(e.value,'$.e')='installation' THEN COALESCE(json_extract(e.value,'$.n'),1) ELSE 0 END) installation,
    SUM(CASE WHEN json_extract(e.value,'$.e')='suppression' THEN COALESCE(json_extract(e.value,'$.n'),1) ELSE 0 END) suppression
    FROM reception r,json_each(r.donnees,'$.evts') e
    WHERE r.type='stat' AND json_extract(r.donnees,'$.archive')>?
    GROUP BY nom ORDER BY nom LIMIT 26`).bind(archiveApres).all();
  const archivesImportees=historiques.results.slice(0,25), archiveSuite=historiques.results.length>25?archivesImportees.at(-1).nom:null;
  // Fenêtre et volume bornés ; un dépassement est explicite et ne signifie pas un total exhaustif.
  const ill=await db.prepare("SELECT donnees FROM reception WHERE type='illus' AND date>=? ORDER BY date DESC,id DESC LIMIT 5001").bind(now()-90*JOUR).all();
  const partiel=ill.results.length>5000,rows=ill.results.slice(0,5000),notions=new Map();let somme=0;
  for(const a of rows){const d=JSON.parse(a.donnees);somme+=Number(d.part)||0;
    for(const n of String(d.notions??'').split(' ; ')){const notion=n.trim(),k=notion.toLowerCase();if(!k)continue;
      let e=notions.get(k);if(!e)notions.set(k,e={notion,n:0,classes:new Set(),matieres:new Set()});e.n++;if(d.classe)e.classes.add(d.classe);if(d.matiere)e.matieres.add(d.matiere);
    }
  }
  return {cycle:cycle.id,totaux:{installation:q.installation,suppression:q.suppression},debut:q.debut,semaines:sem.results,archives:archives.results,archivesImportees,archiveSuite,
    illus:{envois:rows.length,partiel,partMoyenne:rows.length?Math.round(somme/rows.length):0,notions:[...notions.values()].sort((a,b)=>b.n-a.n||a.notion.localeCompare(b.notion,'fr')).slice(0,60).map(e=>({...e,classes:[...e.classes].slice(0,6),matieres:[...e.matieres].slice(0,4)}))}};
}
export async function archiver(db,d,now=Date.now){
  if(d?.confirmer!==true||!Number.isSafeInteger(d.cycle)||d.cycle<1)return {erreur:'Confirmez le cycle affiché.'};
  const t=now();
  const r=await db.batch([
    db.prepare('UPDATE stats_cycle SET ferme=? WHERE id=? AND ferme IS NULL AND EXISTS (SELECT 1 FROM stats_semaine WHERE cycle=?)').bind(t,d.cycle,d.cycle),
    db.prepare('INSERT INTO stats_cycle(id,ouvert) SELECT id+1,? FROM stats_cycle WHERE id=? AND ferme=? AND NOT EXISTS (SELECT 1 FROM stats_cycle WHERE ferme IS NULL)').bind(t,d.cycle,t)
  ]);
  if(r[0].meta.changes!==1||r[1].meta.changes!==1)return {erreur:'Cycle vide ou déjà modifié. Actualisez.'};
  return {ok:true,archive:d.cycle};
}
const compte=n=>Number.isSafeInteger(n)&&n>=0?n:0;
// Lecture uniquement du bilan du relais existant. Ne pas modifier le Worker ni son secret.
export async function bilanRelais(env,fetcher=fetch){
  if(!env.RELAIS_BILAN_TOKEN)return {sansJeton:true};
  const r=await fetcher('https://soccaquiz-relais.soccaquiz.workers.dev/bilan',{headers:{Authorization:'Bearer '+env.RELAIS_BILAN_TOKEN},redirect:'manual',signal:AbortSignal.timeout(6000)});
  if(!r.ok)throw Error('Relais indisponible.');
  const raw=await r.text();if(raw.length>100000)throw Error('Bilan trop grand.');
  const x=JSON.parse(raw);if(!x.ok)throw Error('Bilan indisponible.');
  const jours=(Array.isArray(x.drive?.jours)?x.drive.jours:[]).slice(0,30).filter(j=>/^\d{4}-\d{2}-\d{2}$/.test(j?.jour)).map(j=>({jour:j.jour,appels:compte(j.appels),refus:compte(j.refus),erreurs:compte(j.erreurs)}));
  const total30=jours.reduce((a,j)=>a+j.appels,0);
  return {familles:compte(x.familles),enfants:compte(x.enfants),actives7:compte(x.actives7),actives30:compte(x.actives30),
    parFamille:['1','2','3','4+'].map(k=>({k,n:compte(x.parFamille?.[k])})),
    semaines:(Array.isArray(x.semaines)?x.semaines:[]).slice(0,12).filter(j=>/^\d{4}-\d{2}-\d{2}$/.test(j?.semaine)).map(j=>({semaine:j.semaine,n:compte(j.n)})),
    drive:{jours,total30,moyenne:jours.length?Math.round(total30/jours.length):0,maxJour:Math.max(0,...jours.map(j=>j.appels)),quota30:jours.reduce((a,j)=>a+j.refus,0),erreurs30:jours.reduce((a,j)=>a+j.erreurs,0),pointeMinute:compte(x.drive?.pointeMinute)}};
}
