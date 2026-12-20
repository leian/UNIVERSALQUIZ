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
writeFileSync(join(ici, 'dist/commun.mjs'), '\nexport const RECEPTION_CLIENT = ' + JSON.stringify(readFileSync(join(ici,'reception-client.js'),'utf8')) + ';\n', {flag:'a'});
console.log('Blocs de pilotage partagés générés.');

const invitation = readFileSync(join(ici,'../../docs/invitation.html'),'utf8');
const debutMail=invitation.indexOf('<!--MAIL-->'), finMail=invitation.indexOf('<!--/MAIL-->');
if(debutMail<0||finMail<=debutMail)throw Error('Modèle d’invitation absent.');
writeFileSync(join(ici,'dist/commun.mjs'), '\nexport const INVITATION = '+JSON.stringify(invitation.slice(debutMail+11,finMail))+';\n',{flag:'a'});
