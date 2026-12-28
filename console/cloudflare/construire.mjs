// Migration progressive : les blocs indépendants d'Apps Script restent la source unique.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const ici = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(ici, '../Code.gs'), 'utf8');
function bloc(debut, fin) {
  const a = source.indexOf(debut), b = source.indexOf(fin, a + debut.length);
  if (a < 0 || b < 0) throw new Error('Bloc console introuvable : ' + debut);
  return source.slice(a, b);
}
const serveur = bloc('const PILOTAGE_ETATS_', 'function pilotageCi_');
const filtre = bloc('/*FILTRE-DEBUT*/', '/*FILTRE-FIN*/');
const css = bloc('const CSS_ = `', '/* code de la page, envoyé');
const icones = bloc('  var ICONES =', '  var NOMS =');
const vue = bloc('  var PILOTAGE = null', '  /* ---------- Mascottes');
const client = `(() => {\n${icones}\nvar onglet = 'pilotage';\nfunction appel(fn, args, ok, ko) {\n  if (fn !== 'apiPilotage') return ko('Action indisponible.');\n  fetch('/api/pilotage' + (args[0] ? '?actualiser=1' : ''), {credentials:'same-origin',cache:'no-store',redirect:'error'})\n    .then(async r => { const d = await r.json(); if (!r.ok || d.erreur) throw new Error(d.erreur || 'Lecture indisponible.'); return d; })\n    .then(ok, () => ko('Lecture indisponible. Vérifiez votre connexion à la console.'));\n}\n${vue}\nvuePilotage($('contenu'));\n})();`;
mkdirSync(join(ici, 'dist'), { recursive: true });
writeFileSync(join(ici, 'dist/commun.mjs'), serveur + '\n' + filtre + '\nexport { filtreLignes_ };\nexport { pilotageManifeste_, pilotagePr_ };\n' + css + '\nexport { CSS_ };\nexport const CLIENT = ' + JSON.stringify(client) + ';\n');
const quotaModele = readFileSync(join(ici,'quota-model.mjs'),'utf8').replace(/^export /gm,'');
const architecture = JSON.parse(readFileSync(join(ici,'architecture.json'),'utf8'));
const receptionClient = 'const ARCHITECTURE = ' + JSON.stringify(architecture) + ';\n' + 'const ICONE = (() => {\n' + icones + '\nreturn I;\n})();\n' + 'const QUOTAS_MODELE = (() => {\n' + quotaModele + '\nreturn {QUOTAS_REFERENCE,QUOTAS_CLAIRS,DRIVE_UNITES_MAX,niveauQuota,projeterQuotas};\n})();\n' + readFileSync(join(ici,'reception-client.js'),'utf8');
writeFileSync(join(ici, 'dist/commun.mjs'), '\nexport const RECEPTION_CLIENT = ' + JSON.stringify(receptionClient) + ';\n', {flag:'a'});
console.log('Blocs de pilotage partagés générés.');

const invitation = readFileSync(join(ici,'../../docs/invitation.html'),'utf8');
const debutMail=invitation.indexOf('<!--MAIL-->'), finMail=invitation.indexOf('<!--/MAIL-->');
if(debutMail<0||finMail<=debutMail)throw Error('Modèle d’invitation absent.');
writeFileSync(join(ici,'dist/commun.mjs'), '\nexport const INVITATION = '+JSON.stringify(invitation.slice(debutMail+11,finMail))+';\n',{flag:'a'});

const vuesHistoriques = bloc('  /* ---------- Mascottes :', '  /* ---------- Statistiques :')
  .replace(/ onerror="[^"]*"/g,'')
  .replace(/commit et push/g,'commit sur une branche et PR à faire valider par Yan')
  .replace(/GitHub refait toutes les images du site tout seul, 2 à 3 minutes après chaque correction enregistrée ici ou chaque nouvelle mascotte de base\./g,'Les corrections sont préparées hors production ; les images ne sont recomposées qu’après validation de la PR.')
  .replace(/Enregistrement sur GitHub…/g,'Préparation du brouillon…')
  .replace(/✅ Enregistré : en ligne sur le site dans 2 à 3 minutes\./g,'Brouillon préparé, aucune publication.')
  .replace(/✅ Places copiées sur les 4 images[^;]*?minutes\./g,'Brouillon préparé pour les quatre poses, aucune publication.')
  .replace(/✅ Places reportées sur les [^;]*?clochent\./g,'Brouillon préparé, aucune publication.')
  .replace(/Mise en ligne 2 à 3 minutes après le choix\./g,'Modification préparée pour validation, sans mise en ligne.')
  .replace(/refaites par GitHub 2 à 3 minutes après un enregistrement : clique sur « Rafraîchir » pour les recharger/g,'mises à jour après validation et déploiement')
  .replace(/✅ Enregistré : les images du site seront refaites par GitHub d[^;]*?minutes\./g,'Brouillon préparé, aucune publication.');
const historique = `(() => {
${icones}
var MSG='<div id="message" class="message" hidden role="status"></div>';
let actif='', generation=0;
function erreur(m){const e=$('message');if(e){e.hidden=false;e.textContent=m;}}
function appel(fn,args,ok,ko=erreur){
 const g=generation,lecture=fn==='apiSaisonsDonnees';
 if(!lecture&&!['apiSaisonForcer','apiSaisonsEnregistrer'].includes(fn))return ko('Action indisponible.');
 let body;
 if(!lecture){
   if(!confirm('Préparer cette modification des saisons, sans la publier ?'))return ko('Action annulée.');
   body=fn==='apiSaisonForcer'?{action:'forcer',forcee:args[0]}:{action:'places',lot:typeof args[0]==='string'?{[args[0]]:args[1]}:args[0]};
   body.base=SA.d.base;body.confirmer=true;
 }
 fetch('/api/saisons',{cache:'no-store',redirect:'error',...(lecture?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})})
 .then(async r=>{const d=await r.json();if(!r.ok||d.erreur)throw Error(d.erreur||'Lecture indisponible.');return d;})
 .then(d=>{if(g!==generation)return;ok(d);if(!lecture){
   const c=$('historique');const zone=document.createElement('div');zone.className='box';
   const p=document.createElement('p');p.textContent=d.pr?'PR brouillon créée ; aucune mise en production.':'Plan local uniquement : copier pour préparer une PR manuelle.';zone.append(p);
   if(d.pr){const a=document.createElement('a');a.textContent='PR #'+d.pr;a.href='https://github.com/leian/UNIVERSALQUIZ/pull/'+d.pr;a.rel='noopener noreferrer';zone.append(a);}
   if(d.plan){const t=document.createElement('textarea');t.readOnly=true;t.rows=8;t.style.width='100%';t.value=JSON.stringify(d.plan,null,2);zone.append(t);}
   c.prepend(zone);
 }},e=>{if(g===generation)ko(e.message);});
}
${vuesHistoriques}
document.addEventListener('error',function(e){if(e.target instanceof HTMLImageElement&&$('historique')?.contains(e.target))e.target.style.visibility='hidden';},true);
window.SQHistorique={ouvrir(t){generation++;actif=t;SA.touche=null;const c=$('historique');c.replaceChildren();if(t==='mascottes')vueMascottes(c);if(t==='saisons'){SA.d=null;vueSaisons(c);}if(t==='recompenses')vueRecompenses(c);},fermer(){generation++;actif='';SA.touche=null;}};
})();`;
writeFileSync(join(ici,'dist/commun.mjs'), '\nexport const HISTORIQUE_CLIENT = '+JSON.stringify(historique)+';\n',{flag:'a'});
