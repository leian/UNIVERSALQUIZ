// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
// Fabrique la page de contrôle de l'import : un seul fichier, à ouvrir sur le poste du propriétaire.
// Sa politique de sécurité interdit tout envoi réseau ; elle n'affiche que des nombres et des numéros de ligne.
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const lire=f=>readFileSync(new URL(f,import.meta.url),'utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'');
export function pageControle(){
  const script=`(()=>{'use strict';
${lire('./calendrier.mjs')}${lire('./conversion.mjs')}${lire('./classeur.mjs')}
// Empreinte rapide, propre à ce contrôle : elle sert seulement à repérer les doublons (crypto.subtle est asynchrone).
const empreinteLocale=(...x)=>{const s=JSON.stringify(x);return [1,2,3,4,5].map(g=>{let a=0xdeadbeef^g,b=0x41c6ce57^g;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}
  a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);return (a>>>0).toString(16).padStart(8,'0');}).join('');};
const $=id=>document.getElementById(id), ligne=(t,c)=>{const p=document.createElement('p');p.textContent=t;if(c)p.className=c;$('resultat').append(p);};
$('fichier').addEventListener('change',async()=>{
  const f=$('fichier').files[0];if(!f)return;$('resultat').replaceChildren();
  try{
    const {exportPrive,ignorees,tronquees}=await lireClasseur(new Uint8Array(await f.arrayBuffer()));
    const {lignes,compte,problemes}=analyser(exportPrive,empreinteLocale);
    const ok=!problemes.length&&!tronquees;
    ligne(ok?'✅ Toutes les lignes peuvent être importées.':'⚠️ '+(problemes.length+tronquees)+' point(s) à traiter avant l’import.',ok?'ok':'ko');
    for(const [nom,n] of Object.entries(compte))ligne(nom+' : '+n+' ligne(s) prête(s)');
    ligne('Total : '+lignes.length);
    if(tronquees)ligne(tronquees+' texte(s) peut-être coupé(s) par le format .xlsx');
    for(const p of problemes.slice(0,50))ligne(p.feuille+', ligne '+p.ligne+' : '+p.raison);
    if(problemes.length>50)ligne('… et '+(problemes.length-50)+' autre(s)');
    if(ignorees.length)ligne('Onglets ignorés : '+ignorees.length);
  }catch(e){ligne('❌ '+(e&&e.sur?e.message:'Fichier illisible.'),'ko');}
});
})();`;
  if(/<\/script/i.test(script))throw Error('Script de page invalide.');
  const empreinte=createHash('sha256').update(script).digest('base64');
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${empreinte}'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<title>SoccaQuiz — Contrôle de l’import</title><style>body{font:17px/1.5 system-ui,sans-serif;max-width:680px;margin:40px auto;padding:0 20px;color:#33272a;background:#fff8ee}h1{font-size:24px}input{font:inherit;display:block;margin:20px 0}#resultat p{margin:6px 0}.ok{color:#17683a;font-weight:700}.ko{color:#a3122a;font-weight:700}</style></head>
<body><h1>Contrôle de l’import, sans envoi</h1><p>Choisissez le classeur « SoccaQuiz – Propositions » téléchargé au format .xlsx. Il est lu dans cette page seulement : rien n’est envoyé ni enregistré.</p>
<label for="fichier">Classeur .xlsx</label><input type="file" id="fichier" accept=".xlsx"><div id="resultat" role="status" aria-live="polite"></div><script>${script}</script></body></html>`;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const sortie=resolve(process.argv[2]||fileURLToPath(new URL('./dist/controle-import.html',import.meta.url)));
  mkdirSync(dirname(sortie),{recursive:true});writeFileSync(sortie,pageControle());console.log('Page de contrôle : '+sortie);
}
