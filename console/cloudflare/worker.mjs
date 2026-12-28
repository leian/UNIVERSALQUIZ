import {mailConfigure,diagnosticGmail} from './mail.mjs';
import {lireAnalytics} from './analytics.mjs';
import {lireSaisons,saisons} from './saisons.mjs';
import {statistiques,archiver,bilanRelais} from './statistiques.mjs';
import {bibliotheque,lireBibliotheque,reconcilier,transportGithub} from './bibliotheque.mjs';
import {repondreFamille,envoyerInvitation,journalMails,limite} from './envois.mjs';
// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
import { lister, moderer } from './admin-reception.mjs';
import { pilotageManifeste_, pilotagePr_, CSS_, CLIENT, RECEPTION_CLIENT, HISTORIQUE_CLIENT } from './dist/commun.mjs';
const API = 'https://api.github.com/repos/leian/UNIVERSALQUIZ';
const MAX_GITHUB = 40; // marge pour D1 et Access sur le forfait gratuit
const FRAIS = 900_000, SECOURS = 21_600_000, PAUSE = 60_000, BAIL = 180_000;
const ADMIN = 'soccaquiz@gmail.com';
const HEADERS = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https://leian.github.io; font-src https://leian.github.io; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'", 'X-Frame-Options': 'DENY' };
const rep = (body, status = 200, type = 'application/json; charset=utf-8') => new Response(type.startsWith('application/json') ? JSON.stringify(body) : body, {status, headers: {...HEADERS, 'Content-Type': type}});
export async function autorise(ctx, env) {
  // ctx.access est fourni par Cloudflare, jamais par un en-tête client.
  if (!env.ACCESS_AUD || !ctx?.access || ctx.access.aud !== env.ACCESS_AUD) return false;
  try { return (await ctx.access.getIdentity())?.email?.toLowerCase() === ADMIN; } catch { return false; }
}
// Diagnostic borné, sans corps, sans secret ni en-tête arbitraire dans la réponse.
export async function diagnosticGithub(env, fetcher=fetch) {
  const headers={'Accept':'application/vnd.github+json','User-Agent':'SoccaQuiz-console','X-GitHub-Api-Version':'2022-11-28'};
  if(env.GITHUB_LECTURE)headers.Authorization='Bearer '+env.GITHUB_LECTURE;
  const tests=[];
  for(const [nom,chemin,valider] of [
    ['Manifeste','/contents/pilotage/chantiers.json?ref=main',f=>{
      if(f?.encoding!=='base64'||typeof f.content!=='string'||f.content.length>150000)throw Error();
      pilotageManifeste_(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(f.content.replace(/\s/g,'')),c=>c.charCodeAt(0))));
    }],
    ['Référence main','/git/ref/heads/main',f=>{if(!/^[a-f0-9]{40}$/.test(f?.object?.sha||''))throw Error();}],
    ['Pull requests','/pulls?state=open&per_page=1',f=>{if(!Array.isArray(f))throw Error();}]
  ]){
    const d={nom,http:null,etat:'réseau ou délai',limite:null,restant:null,reinitialisation:null,attente:null};
    tests.push(d);
    try{
      await transportGithub(API+chemin,{method:'GET',headers},6000,fetcher,async (r,signal)=>{
      d.http=r.status;
      const nombre=k=>{const v=r.headers.get(k);return v!==null&&/^\d{1,12}$/.test(v)?Number(v):null;};
      d.limite=nombre('x-ratelimit-limit');d.restant=nombre('x-ratelimit-remaining');d.reinitialisation=nombre('x-ratelimit-reset');d.attente=nombre('retry-after');
      if(!r.ok){
        d.etat=r.status===429||r.status===403&&(d.restant===0||d.attente!==null)?'quota ou limitation':r.status===401?'authentification refusée':r.status===403?'accès refusé':r.status===404?'ressource introuvable':r.status>=500?'service indisponible':r.status>=300&&r.status<400?'redirection refusée':'réponse inattendue';
        return; // aucune répétition ni appels supplémentaires après un refus
      }
      try{const t=await r.text();if(t.length>200000)throw Error();valider(JSON.parse(t));d.etat='OK';}catch{d.etat=signal.aborted?'délai dépassé':'contenu invalide';}
      });
      if(d.etat!=='OK'||d.restant===0)break;
    }catch(e){
      const categories=['préparation du délai indisponible','délai dépassé','résolution DNS','connexion TLS','connexion réseau','requête refusée par le runtime','erreur de transport'];
      d.etat=categories.includes(e?.message)?e.message:'erreur de transport';
      // Comparaison indépendante UNIQUEMENT après échec de transport dès le premier appel.
      // Aucun Authorization vers ce domaine, aucun contournement de refus HTTP.
      if(tests.length===1&&d.http===null){
        const brut={nom:'Manifeste public brut',http:null,etat:'erreur de transport',limite:null,restant:null,reinitialisation:null,attente:null};
        tests.push(brut);
        try{
          await transportGithub('https://raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/pilotage/chantiers.json',{method:'GET',headers:{'Accept':'text/plain','User-Agent':'SoccaQuiz-console'}},6000,fetcher,async (r,signal)=>{
            brut.http=r.status;
            if(!r.ok){brut.etat='HTTP non réussi';return;}
            try{const t=await r.text();if(t.length>150000)throw Error();pilotageManifeste_(t);brut.etat='OK';}catch{brut.etat=signal.aborted?'délai dépassé':'contenu invalide';}
          });
        }catch(e){if(categories.includes(e?.message))brut.etat=e.message;}
      }
      break;
    }
  }
  return {mode:env.GITHUB_LECTURE?'authentifié':'public',tests};
}
export async function collecter(env, fetcher = fetch, now = Date.now) {
  let appels = 0;
  async function get(chemin) {
    if (++appels > MAX_GITHUB) return null;
    try {
      const headers = { 'Accept': 'application/vnd.github+json', 'User-Agent': 'SoccaQuiz-console', 'X-GitHub-Api-Version': '2022-11-28' };
      if (env.GITHUB_LECTURE) headers.Authorization = 'Bearer ' + env.GITHUB_LECTURE;
      return await transportGithub(API+chemin,{method:'GET',headers},3500,fetcher,async r=>r.ok?await r.json():null);
    } catch { return null; }
  }
  const f = await get('/contents/pilotage/chantiers.json?ref=main');
  if (!f || f.encoding !== 'base64' || typeof f.content !== 'string' || f.content.length > 150000) throw new Error('Manifeste indisponible.');
  const m = pilotageManifeste_(new TextDecoder('utf-8', {fatal:true}).decode(Uint8Array.from(atob(f.content.replace(/\s/g,'')), c=>c.charCodeAt(0))));
  const liste = await get('/pulls?state=open&per_page=50');
  if (!Array.isArray(liste)) throw new Error('PR indisponibles.');
  const ouvertes = new Map(), suivies = new Map();
  for (const p of liste.slice(0, 50)) {
    if (p && Number.isSafeInteger(p.number) && p.number > 0 && p.state === 'open') {
      const pr = pilotagePr_(p,p.number); if (pr) ouvertes.set(p.number,pr);
    }
  }
  // D'abord toutes les PR suivies, ensuite les CI. Budget fixe, aucune boucle de retry.
  for (const c of m.chantiers) {
    if (!c.pr || suivies.has(c.pr)) continue;
    const p = ouvertes.get(c.pr) || pilotagePr_(await get('/pulls/' + c.pr),c.pr);
    suivies.set(c.pr,p || {numero:c.pr,etat:'inconnue',ci:{etat:'non_verifiee'}});
  }
  for (const p of suivies.values()) {
    if (!['ouverte','brouillon'].includes(p.etat)) continue;
    const r = await get('/actions/runs?event=pull_request&head_sha=' + p.sha + '&per_page=20');
    if (!Array.isArray(r?.workflow_runs)) continue;
    const run = r.workflow_runs.filter(x=>x && x.head_sha===p.sha && x.event==='pull_request' && typeof x.path==='string' && /^\.github\/workflows\/recette\.yml(?:@.*)?$/.test(x.path) && Number.isSafeInteger(x.id) && x.id>0 && Array.isArray(x.pull_requests) && x.pull_requests.some(a=>a.number===p.numero)).sort((a,b)=>b.id-a.id)[0];
    p.ci = run ? {id:run.id,etat:run.status==='completed' ? ({success:'reussie',failure:'echec',cancelled:'annulee',timed_out:'echec',action_required:'action_requise',skipped:'ignoree',neutral:'ignoree'}[run.conclusion] || 'non_verifiee') : (['queued','in_progress','requested','waiting','pending'].includes(run.status)?'en_cours':'non_verifiee')} : {etat:'absente'};
  }
  const prs = [...suivies.values()], autres = [...ouvertes.values()].filter(p=>!suivies.has(p.numero));
  return {date:now(),revue:m.revue,chantiers:m.chantiers,moteurs:m.moteurs,prs,autres:autres.slice(0,15),autresTotal:autres.length,listeLimitee:liste.length>=50,partiel:prs.some(p=>p.etat==='inconnue'||(['ouverte','brouillon'].includes(p.etat)&&p.ci.etat==='non_verifiee'))};
}
// Ligne D1 dédiée : bail atomique inter-instances, aucune donnée famille.
export async function pilotage(db, force, collect, now=Date.now) {
  const t = now();
  const lire = () => db.prepare('SELECT contenu, tentative, bail FROM pilotage_cache WHERE id=1').first();
  const ancien = (row, message) => {
    try {const d=JSON.parse(row?.contenu); if (Number.isFinite(d.date) && t-d.date<=SECOURS) return {...d,ancien:true,message};} catch {}
    return {erreur:message};
  };
  const row=await lire();
  if (!row) throw new Error('Cache non initialisé.');
  let d; try {d=JSON.parse(row.contenu);} catch {}
  if (!force && Number.isFinite(d?.date) && t-d.date<FRAIS) return d;
  const lease=crypto.randomUUID();
  const lock=await db.prepare('UPDATE pilotage_cache SET tentative=?, bail=?, proprietaire=? WHERE id=1 AND tentative<=? AND bail<=?').bind(t,t+BAIL,lease,t-PAUSE,t).run();
  if (lock.meta.changes!==1) return ancien(await lire(),'Actualisation récente ou en cours.');
  try {
    const resultat=await collect();
    await db.prepare('UPDATE pilotage_cache SET contenu=?, bail=0, proprietaire=NULL WHERE id=1 AND proprietaire=?').bind(JSON.stringify(resultat),lease).run();
    return resultat;
  } catch {
    await db.prepare('UPDATE pilotage_cache SET bail=0, proprietaire=NULL WHERE id=1 AND proprietaire=?').bind(lease).run();
    return ancien(row,'GitHub ou le manifeste est indisponible. Réessayez plus tard.');
  }
}
const POLICES = [['Fredoka',500],['Fredoka',600],['Fredoka',700],['Nunito',400],['Nunito',700]].map(([f,g])=>`@font-face{font-family:'${f}';font-weight:${g};font-display:swap;src:url(https://leian.github.io/UNIVERSALQUIZ/polices/${f.toLowerCase()}-latin-${g}-normal.woff2) format('woff2')}`).join('\n');
const CSS_LISTES = `
#reception .carte{padding:8px 12px;margin:6px 0}#reception .carte p{margin:4px 0}#reception .carte p:empty{display:none}
#reception .carte .meta{margin:0}#reception .carte details summary{margin:2px 0;font-size:.88rem}
#reception .carte pre{margin:4px 0;font-size:.82rem;line-height:1.35;white-space:pre-wrap;overflow-wrap:anywhere;max-height:320px;overflow:auto}
#reception .carte .btn,.lot .btn{min-height:34px;padding:3px 11px;font-size:.86rem}
.ligne{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px}.ligne .corps{flex:1 1 200px;min-width:0;overflow-wrap:anywhere}
.ligne input[type=checkbox],.lot input[type=checkbox]{width:18px;height:18px;margin:0;flex:none;accent-color:var(--rouge)}
.lot{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:6px 0}.lot label{display:inline-flex;align-items:center;gap:8px;margin:0;font-size:.9rem}
.lot input:not([type]){width:auto;flex:1 1 200px;padding:4px 10px}
#reception-nav{display:block;overflow:visible;padding-top:4px}
.themes,.rang{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}.rang[hidden]{display:none}.themes{gap:6px;padding:4px 0}
.theme{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;border:2px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);padding:6px 14px;font:600 .95rem Fredoka,system-ui,sans-serif;cursor:pointer}
.theme.on{background:var(--rouge);border-color:var(--rouge);color:#fff}.theme:focus-visible{outline:3px solid var(--dore);outline-offset:-3px}
@media (max-width:600px){.themes{gap:4px;flex-wrap:wrap}.theme{padding:6px 7px;font-size:.8rem}.theme .ic{display:none}}
.architecture-vue{min-width:0;overflow-wrap:anywhere}.architecture-section{border-left:4px solid var(--rouge)}.architecture-section.recette{border-left-color:#137b65}.architecture-section.admin{border-left-color:#4364a5}.architecture-section.commun{border-left-color:#a66a13}
.architecture-flux{display:flex;align-items:stretch;gap:22px;list-style:none;padding:0;margin:12px 0}.architecture-noeud{position:relative;flex:1;min-width:0;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}.architecture-noeud:not(:last-child)::after{content:'→';position:absolute;left:100%;width:22px;top:50%;transform:translateY(-50%);text-align:center;color:var(--soft);font-size:1.15rem}.architecture-noeud p{margin:4px 0 0;font-size:.92rem}.architecture-liens{display:flex;flex-wrap:wrap;gap:6px 20px;list-style:none;padding:0}.architecture-comptes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:10px}.architecture-comptes>div{border:1px solid var(--line);border-radius:10px;padding:10px}.architecture-comptes dt{font-weight:700}.architecture-comptes dd{margin:4px 0 0}
@media(max-width:800px){.architecture-flux{flex-direction:column}.architecture-noeud:not(:last-child)::after{content:'↓';top:100%;left:0;width:100%;height:22px;transform:none}}
.box>details>summary{font:600 1.05rem Fredoka,system-ui,sans-serif}`;
const HTML = '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>SoccaQuiz — Console de recette</title><link rel="stylesheet" href="/console.css"><script defer src="/console.js"></script><script defer src="/historique.js"></script><script defer src="/reception.js"></script></head><body><header class="tete"><img src="https://leian.github.io/UNIVERSALQUIZ/icone-96.png" width="40" height="40" alt=""><span class="marque">Socca<em>Quiz</em></span><span class="badge">Recette — Pilotage</span><a class="btn" href="/cdn-cgi/access/logout">Se déconnecter</a></header><nav class="onglets" id="reception-nav" aria-label="Console"></nav><main id="contenu"><p>Chargement…</p></main><main id="reception" hidden></main><main id="historique" hidden></main></body></html>';
export const pageConsole = env => env.CONSOLE_ENVIRONNEMENT!=='production' ? HTML :
  HTML.replace('Console de recette','Console').replace('Recette — Pilotage','Production');
export default { async fetch(req,env,ctx) {
  if (!(await autorise(ctx,env))) return rep({erreur:'Accès réservé à l’administration de SoccaQuiz.'},403);
  const u=new URL(req.url);
  const actif=env.RECEPTION_DB&&(env.RECEPTION_ADMIN_ACTIVE==='recette'||env.RECEPTION_ADMIN_ACTIVE==='production'&&env.ADMIN_ROLLOUT==='autorise');
  if(req.method==='POST'&&['/api/reception','/api/bibliotheque','/api/invitation','/api/statistiques','/api/saisons','/api/diagnostic-gmail'].includes(u.pathname)){
    if(!actif)return rep({erreur:'Réception non reliée à la console.'},503);
    if(req.headers.get('Origin')!==u.origin||req.headers.get('Content-Type')!=='application/json')return rep({erreur:'Origine ou format refusé.'},403);
    try {
      const reader=req.body.getReader(), chunks=[]; let taille=0;
      while(true){const {done,value}=await reader.read();if(done)break;taille+=value.length;if(taille>131072){await reader.cancel();return rep({erreur:'Requête trop longue.'},413);}chunks.push(value);}
      const b=new Uint8Array(taille);let i=0;for(const c of chunks){b.set(c,i);i+=c.length;}
      const body=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));
      const d=u.pathname==='/api/diagnostic-gmail'?await diagnosticGmail(env):u.pathname==='/api/saisons'?await saisons(env.RECEPTION_DB,env,body):u.pathname==='/api/statistiques'?await archiver(env.RECEPTION_DB,body):u.pathname==='/api/bibliotheque'?(body?.action==='reconcilier'?await reconcilier(env.RECEPTION_DB,env,body):await bibliotheque(env.RECEPTION_DB,env,body)):
        u.pathname==='/api/invitation'?await envoyerInvitation(env.RECEPTION_DB,env,body):
        body?.action==='repondre'?await repondreFamille(env.RECEPTION_DB,env,body):await moderer(env.RECEPTION_DB,body,env);
      return rep(d,d.erreur?400:200);
    }catch{return rep({erreur:'Action non confirmée. Actualisez la page.'},503);}
  }
  if(req.method!=='GET')return rep({erreur:'Méthode non autorisée.'},405);
  if (u.pathname==='/') return rep(pageConsole(env),200,'text/html; charset=utf-8');
  if (u.pathname==='/console.css') return rep(POLICES + CSS_ + CSS_LISTES + '\n@media (max-width:600px){.tete{flex-wrap:wrap}.tete .btn{min-width:0;max-width:100%}}\n.quota-verdict{display:flex;flex-wrap:wrap;gap:4px 16px;align-items:center;background:var(--card);border:2px solid var(--line);border-radius:14px;padding:12px 16px;margin:12px 0}.quota-verdict b{font-size:1.2rem}.quota-verdict span{flex:1 1 220px}.quota-grille{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:10px;margin:12px 0}#reception .quota-grille .carte{background:var(--card);margin:0;padding:12px 16px}.quota-grille h3{margin:0 0 4px}.quota-grille h3 small{font-weight:400;color:var(--soft)}.quota-part b{font-size:1.35rem}#reception.quota-vue{min-width:0;overflow-wrap:anywhere}#reception.quota-vue .box,#reception.quota-vue .carte{min-width:0;max-width:100%}#reception.quota-vue input,#reception.quota-vue select,#reception.quota-vue progress{min-width:0;width:100%;max-width:100%;font:inherit}#reception.quota-vue table.stats{table-layout:fixed;width:100%}#reception.quota-vue table.stats td,#reception.quota-vue table.stats th{overflow-wrap:anywhere}#reception.quota-vue #quota-projections table.stats{table-layout:auto}#reception.quota-vue #quota-projections :is(td,th){overflow-wrap:normal;padding-left:4px;padding-right:4px}',200,'text/css; charset=utf-8');
  if(u.pathname==='/historique.js')return rep(HISTORIQUE_CLIENT,200,'text/javascript; charset=utf-8');
  if (u.pathname==='/reception.js') return rep(RECEPTION_CLIENT,200,'text/javascript; charset=utf-8');
  if (u.pathname==='/console.js') return rep(CLIENT,200,'text/javascript; charset=utf-8');
  if(u.pathname==='/api/saisons'){
    try{const d=await lireSaisons(env);delete d.src;return rep(d);}catch{return rep({erreur:'Saisons indisponibles.'},503);}
  }
  if(u.pathname==='/api/statistiques'){
    if(!actif)return rep({erreur:'Réception non reliée à la console.'},503);
    const apres=u.searchParams.get('archiveApres')||''; if(apres.length>200)return rep({erreur:'Archive invalide.'},400);
    try{return rep(await statistiques(env.RECEPTION_DB,Date.now,apres));}catch{return rep({erreur:'Statistiques indisponibles.'},503);}
  }
  if(u.pathname==='/api/quotas-cloudflare')return rep(await lireAnalytics(env));
  if(u.pathname==='/api/bilan-relais'){
    try{return rep(await bilanRelais(env));}catch{return rep({erreur:'Bilan du relais indisponible.'},503);}
  }
  if(u.pathname==='/api/diagnostic-github'){
    if(env.RECEPTION_ADMIN_ACTIVE!=='recette')return rep({erreur:'Page introuvable.'},404);
    return rep(await diagnosticGithub(env));
  }
  if(u.pathname==='/api/journal-mails'){
    if(!actif)return rep({erreur:'Réception non reliée à la console.'},503);
    try{return rep(await journalMails(env.RECEPTION_DB,env));}catch{return rep({erreur:'Journal mail indisponible.'},503);}
  }
  if(u.pathname==='/api/reglages'){
    return rep({access:true,reception:!!actif,mode:env.RECEPTION_ADMIN_ACTIVE==='production'&&env.ADMIN_ROLLOUT==='autorise'?'production':env.RECEPTION_ADMIN_ACTIVE==='recette'?'recette':'inactif',githubLecture:!!env.GITHUB_LECTURE,bibliotheque:env.BIBLIO_ACTIVE==='pr'&&!!env.GITHUB_BIBLIO_PR,mail:limite(env)&&mailConfigure(env)?'essai':limite(env)&&mailConfigure(env,true)?'production':'inactif',gmailConfigure:!!(env.GMAIL_CLIENT_ID&&env.GMAIL_CLIENT_SECRET&&env.GMAIL_REFRESH_TOKEN),mailPlafond:limite(env)||null,bilanRelais:!!env.RELAIS_BILAN_TOKEN,mesuresCloudflare:!!env.CLOUDFLARE_ANALYTICS_TOKEN,saisons:env.SAISONS_ACTIVE==='pr'&&!!env.GITHUB_SAISONS_PR});
  }
  if(u.pathname==='/api/bibliotheque'){
    if(!actif)return rep({erreur:'Bibliothèque non reliée à la console.'},503);
    try{return rep(await lireBibliotheque(env,u));}catch{return rep({erreur:'Bibliothèque indisponible.'},503);}
  }
  if (u.pathname==='/api/reception') {
    if (!actif) return rep({erreur:'Réception non reliée à la console.'},503);
    try {const d=await lister(env.RECEPTION_DB,u); return rep({...d,mailReel:env.RECEPTION_ADMIN_ACTIVE==='production'&&env.ADMIN_ROLLOUT==='autorise'&&env.MAIL_ACTIVE==='production'},d.erreur?400:200);}
    catch {return rep({erreur:'Réception indisponible.'},503);}
  }
  if (u.pathname==='/api/pilotage') {
    try {const d=await pilotage(env.CONSOLE_DB,u.searchParams.get('actualiser')==='1',()=>collecter(env)); return rep(d,d.erreur?503:200);}
    catch {return rep({erreur:'Pilotage indisponible.'},503);}
  }
  return rep({erreur:'Page introuvable.'},404);
}};
