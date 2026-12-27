// Construction dédiée : ne modifie que les sorties de build, jamais les sources ni main.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { copierRessources, redirigerRessources } from './ressources.mjs';
const SITE = 'https://soccaquiz-recette.pages.dev';
const RELAIS = 'https://soccaquiz-relais-recette.soccaquiz.workers.dev';
const PROD_CLIENT = '807028385743-iaqmp4ns39q250ceh6nrqfjjlukmvt02.apps.googleusercontent.com';
const CLIENT = process.env.RECETTE_GOOGLE_CLIENT || '';
const EMAIL = (process.env.RECETTE_GOOGLE_EMAIL || '').trim().toLowerCase();
const ID = process.env.RECETTE_D1_ID || '';
if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(CLIENT) || CLIENT === PROD_CLIENT)
  throw new Error('Client Google de recette distinct obligatoire');
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(EMAIL)) throw new Error('Compte de test explicitement autorisé obligatoire');
if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(ID)) throw new Error('ID D1 de recette obligatoire');
function remplacer(s, avant, apres) {
  if (!s.includes(avant)) throw new Error('Ancre de recette introuvable : ' + avant);
  return s.replace(avant, apres);
}
function rediriger(s) {
  return redirigerRessources(s).replaceAll('soccaquiz-relais.soccaquiz.workers.dev', 'soccaquiz-relais-recette.soccaquiz.workers.dev')
    .replaceAll('app.soccaquiz.fr', 'soccaquiz-recette.pages.dev')
    .replaceAll('essai.soccaquiz.pages.dev', 'soccaquiz-recette.pages.dev')
    .replaceAll(PROD_CLIENT, CLIENT);
}
function parcourir(d) {
  for (const e of readdirSync(d, {withFileTypes:true})) {
    const p = join(d, e.name);
    if (e.isDirectory()) parcourir(p);
    else if (/\.(html|js|json|webmanifest)$/.test(e.name)) writeFileSync(p, rediriger(readFileSync(p,'utf8')));
  }
}
parcourir('build-site');
writeFileSync('build-site/recette-config.json', '{}\n');
const ressources = copierRessources();
const headers = 'build-site/_headers';
writeFileSync(headers, readFileSync(headers,'utf8') + '\n/ressources/*\n  Cache-Control: no-cache\n/recette-config.json\n  Cache-Control: no-store\n');
console.log('Ressources de recette : '+ressources.fichiers+' fichiers, '+ressources.octets+' octets.');
for (const p of ['build-site/index.html','build-site/parent/index.html','build-site/connexion/index.html']) {
  let s = readFileSync(p,'utf8');
  if (!s.includes('soccaquiz-relais-recette.soccaquiz.workers.dev')) throw new Error('Relais de recette absent : ' + p);
  s = s.replace(/<body(?:\s[^>]*)?>/i, m => m + '<div style="background:#fff1cf;color:#7a3800;text-align:center;padding:6px;font:700 13px system-ui">SOCCAQUIZ — RECETTE · données de test uniquement</div>');
  writeFileSync(p,s);
}
let sw = readFileSync('build-site/sw.js','utf8');
const empreinte = createHash('sha256').update(CLIENT + EMAIL + sw + ressources.empreinte).digest('hex').slice(0,12);
sw = sw.replace(/const CACHE = 'soccaquiz-[^']+';/, "const CACHE = 'soccaquiz-recette-"+empreinte+"';");
writeFileSync('build-site/sw.js',sw);
const p = 'relais/dist/worker.js';
let w = rediriger(readFileSync(p,'utf8'));
w = remplacer(w, "const ORIGINES_ = ['"+SITE+"', '"+SITE+"'];", "const ORIGINES_ = ['"+SITE+"'];");
w = remplacer(w, "    try { return await traiter_(req, env); }", "    if (new URL(req.url).origin !== '"+RELAIS+"' || env.RECETTE_ACTIVE !== 'oui' || !env.GOOGLE_CLIENT_SECRET || !env.CLE_CHIFFREMENT) return new Response('Recette non configurée', {status:503});\n    try { return await traiter_(req, env); }");
w = remplacer(w, "if (!email) throw new Error('Adresse du compte Google introuvable.');", "if (!email) throw new Error('Adresse du compte Google introuvable.');\n  if (email !== "+JSON.stringify(EMAIL)+") { const e = new Error('Compte Google non autorisé pour la recette.'); e.statut = 403; throw e; }");
w = remplacer(w, "const emailH = hacher_('soccaquiz|' + email);", "const emailH = hacher_('soccaquiz-recette|' + email);");
w = remplacer(w, "creerFichier_(j.access_token, 'SoccaQuiz', null, null, MIME_D_)", "creerFichier_(j.access_token, 'SoccaQuiz - Recette', null, null, MIME_D_)");
w = remplacer(w, "nomDossier: 'SoccaQuiz', classe, classeAnnee", "nomDossier: 'SoccaQuiz - Recette', classe, classeAnnee");
w = remplacer(w, "return json({ ok: true });", "return json({ ok: true, recette: true });");
const debutStats = w.lastIndexOf('async function compterRelais_(e) {');
if (debutStats < 0) throw new Error('Compteurs de production introuvables');
w = w.slice(0,debutStats) + 'async function compterRelais_(e) {}\n';
if (w.includes('soccaquiz-relais.soccaquiz.workers.dev') || w.includes(PROD_CLIENT) || w.includes('leian.github.io/UNIVERSALQUIZ/')) throw new Error('Référence de production résiduelle');
writeFileSync(p,w);
writeFileSync('recette/wrangler.json', JSON.stringify({
  name:'soccaquiz-relais-recette', main:'../relais/dist/worker.js', compatibility_date:'2026-11-01',
  workers_dev:true, keep_vars:true, vars:{GOOGLE_CLIENT_ID:CLIENT,RECETTE_ACTIVE:'oui'},
  d1_databases:[{binding:'DB',database_name:'soccaquiz-relais-recette',database_id:ID}]
},null,2)+'\n');
console.log('Artefacts de recette séparés : '+SITE+' / '+RELAIS);
