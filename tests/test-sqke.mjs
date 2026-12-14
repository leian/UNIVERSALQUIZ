// SQKE : importateur strict des lots de connaissances (outils/sqke.mjs, contrat connaissances/README.md). Sans navigateur.
import { mkdtempSync, cpSync, writeFileSync, readFileSync, mkdirSync, rmSync, symlinkSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { verifierLot, nombreStrict, corriger, construireIndex } from '../outils/sqke.mjs';

const ICI = dirname(fileURLToPath(import.meta.url)), EX = join(ICI, 'sqke', 'exemple-lot');
let echecs = 0;
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if (!c) echecs++; };
const tmp = mkdtempSync(join(tmpdir(), 'sqke-'));
let n = 0;
// copie de l'exemple, modifiée par f(lot) ; renvoie le résultat du contrôle
function essai(f, opts) {
  const d = join(tmp, 'lot' + (n++)); cpSync(EX, d, { recursive: true });
  const lire = x => JSON.parse(readFileSync(join(d, x), 'utf8')), ecrire = (x, v) => writeFileSync(join(d, x), typeof v === 'string' ? v : JSON.stringify(v, null, 1));
  const lot = { m: lire('manifest.json'), c: lire('connaissances.json'), s: lire('sources.json'), t: lire('tests.json'), d };
  if (f) f(lot);
  ecrire('manifest.json', lot.m); ecrire('connaissances.json', lot.c); ecrire('sources.json', lot.s); ecrire('tests.json', lot.t);
  return verifierLot(d, Object.assign({ aujourdhui: '2026-12-05' }, opts));
}
const a = r => r.erreurs.join(' | ');
const SRC = { id: 'eduscol-angles', titre: 'Programme', auteur: 'Ministère', url: 'https://eduscol.education.fr/x', consulte_le: '2026-12-01', usage: 'verification_only', licence: 'non-applicable' };

// exemple accepté
const base = essai();
ok(base.erreurs.length === 0 && base.lot.faits.length === 1, 'exemple v1 accepté (fixture technique) — ' + a(base));

// grammaire des nombres partagée avec le serveur (Q006)
ok(JSON.stringify(['12', '12abc', '2.5.8', '3/4', '1 000', '-3,5', '12 cm'].map(x => { const r = nombreStrict(x); return r && r.v; })) === '[12,null,null,null,1000,-3.5,12]',
  'nombres : même analyse stricte que src/Code.gs (12abc, 2.5.8, 3/4 refusés)');

// unités demandées par le lot maths-c3-001 (mL, cL, L, t, kg, °)
ok(['250 mL', '25 cL', '1,5 L', '2 t', '3 kg', '90°', '90 °'].every(x => nombreStrict(x)) && corriger({ correction: 'numerique', reponse: '250', variantes: [], unite: 'mL' }, '250 ml') && !corriger({ correction: 'numerique', reponse: '250', variantes: [], unite: 'mL' }, '250 cL'),
  'unités mL, cL, L, t, kg et ° lues ; unité différente de celle attendue refusée');
ok(corriger({ correction: 'numerique', reponse: '16', variantes: [], unite: 'cm2' }, '16 cm²') && corriger({ correction: 'numerique', reponse: '16', variantes: [], unite: 'cm²' }, '16 cm2') && !corriger({ correction: 'numerique', reponse: '16', variantes: [], unite: 'cm²' }, '16 cm'), 'unités d\'aire : cm² et cm2 équivalents, cm refusé');
ok(corriger({ correction: 'numerique', reponse: '60', variantes: [], unite: 'min' }, '60 minutes') && corriger({ correction: 'numerique', reponse: '100', variantes: [], unite: 'ans' }, '100 années') && corriger({ correction: 'numerique', reponse: '7', variantes: [], unite: 'j' }, '7 jours')
  && corriger({ correction: 'numerique', reponse: '12', variantes: [], unite: 'mois' }, '12 mois') && corriger({ correction: 'numerique', reponse: '12', variantes: [], unite: 'mois' }, '12') && !corriger({ correction: 'numerique', reponse: '60', variantes: [], unite: 'min' }, '60 s') && !corriger({ correction: 'numerique', reponse: '12', variantes: [], unite: 'mois' }, '12 ans'),
  'durées : unités en toutes lettres égales à leur symbole (60 minutes = 60 min, 7 jours = 7 j), mois accepté, autre unité refusée');
// politiques de correction (Q007-Q010)
const F = (correction, reponse, variantes = []) => ({ correction, reponse, variantes });
ok(corriger(F('numerique', '0,5'), '0.5') && !corriger(F('numerique', '0,5'), '1/2') && corriger(F('variantes-explicites', '0,5', ['1/2']), '1/2'),
  'correction : 1/2 refusé si la forme décimale est imposée, accepté seulement en variante explicite');
ok(!corriger(F('souple', 'mitose'), 'méiose') && !corriger(F('stricte', 'à'), 'a') && corriger(F('souple', 'pancréas'), 'pancreas') && !corriger(F('stricte', 'pancréas'), 'pancreas') && !corriger(F('numerique', '1789'), '1798'),
  'correction : mitose/méiose, a/à, 1789/1798 jamais tolérés ; accent toléré en souple, exigé en stricte');

// refus explicites
ok(/incompatible/.test(a(essai(l => { l.m.schema_version = '2.0'; }))), 'version de schéma incompatible refusée');
ok(/en double/.test(a(essai(l => { l.c.push(Object.assign({}, l.c[0])); }))) && /absente de sources/.test(a(essai(l => { l.c[0].source_ids = ['inconnue']; }))),
  'Q026 : id dupliqué et source inexistante refusés avec erreur précise');
ok(/statut « published » refusé/.test(a(essai(l => { l.c[0].status = 'published'; l.c[0].source_ids = ['eduscol-angles']; l.s.push(SRC); }))),
  'Q027 : un lot importé ne peut pas se déclarer publié');
ok(/balise HTML/.test(a(essai(l => { l.c[0].fait = 'Un angle <img src=x onerror=alert(1)> droit.'; }))), 'Q028 : balisage dans un texte refusé');
ok(/champ inconnu « prenom_eleve »/.test(a(essai(l => { l.c[0].prenom_eleve = 'X'; }))), 'champ non prévu refusé (aucune donnée en plus)');
const photo = essai(l => { writeFileSync(join(l.d, 'lecon.jpg'), 'x'); mkdirSync(join(l.d, 'images')); });
ok(/lecon\.jpg : fichier non prévu/.test(a(photo)) && /images\/ : dossier non pris en charge/.test(a(photo)), 'Q030 / Q024 : photo ou dossier d\'images refusés en v1');
// Sous Windows, une jonction de répertoire permet de tester le même rejet
// par lstat().isSymbolicLink() sans privilège de création de liens de fichiers.
const lien = essai(l => {
  if (process.platform === 'win32') symlinkSync(EX, join(l.d, 'lien'), 'junction');
  else symlinkSync('/etc/passwd', join(l.d, 'lien'));
});
ok(/lien interdit/.test(a(lien)), 'lien symbolique refusé');
ok(/licence NC, ND ou SA/.test(a(essai(l => { l.s.push(Object.assign({}, SRC, { usage: 'redistributed', licence: 'CC-BY-4.0', licence_url: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: 'x' })); l.c[0].source_ids = ['eduscol-angles']; }))),
  'licence SA refusée');
ok(/exige licence_url et attribution/.test(a(essai(l => { l.s.push(Object.assign({}, SRC, { usage: 'redistributed', licence: 'CC-BY-4.0' })); l.c[0].source_ids = ['eduscol-angles']; }))),
  'CC BY sans attribution refusée');
ok(/sans licence compatible/.test(a(essai(l => { l.s.push(Object.assign({}, SRC, { usage: 'redistributed' })); l.c[0].source_ids = ['eduscol-angles']; }))), 'ressource redistribuée sans licence refusée');
ok(/à la fois bonne réponse et confusion/.test(a(essai(l => { l.c[0].confusions.push({ texte: '90', raison: 'x' }); }))), 'bonne réponse aussi donnée comme confusion refusée');
ok(/pas un nombre lisible/.test(a(essai(l => { l.c[0].reponse = '90 degrés environ'; }))), 'réponse numérique illisible refusée');
ok(/attendu accepter, obtenu refuser/.test(a(essai(l => { l.t[2].attendu = 'accepter'; }))), 'test du lot qui échoue : lot refusé');
ok(/inexistante/.test(a(essai(l => { l.t[0].connaissance_id = 'autre'; }))), 'test pointant vers une connaissance inexistante refusé');
ok(/existe déjà/.test(a(essai(null, { existants: new Set(['maths-angle-droit-demo@1']) }))), 'même id et même version déjà dans le dépôt refusés');
const bom = essai(l => {}); writeFileSync(join(tmp, 'lot' + (n - 1), 'sources.json'), '﻿[]');
ok(/BOM/.test(a(verifierLot(join(tmp, 'lot' + (n - 1))))), 'BOM UTF-8 refusé');

// mode validé (index) : règles de publication (Q024, Q025)
const sst = l => { l.m.status = 'validated'; Object.assign(l.c[0], { matiere: 'sst', status: 'published', source_ids: ['eduscol-angles'] }); l.s.push(SRC); l.t.pop(); };
ok(/jurisdiction absent/.test(a(essai(sst, { mode: 'valide' }))), 'Q025 : connaissance SST publiée sans juridiction ni dates refusée');
ok(/revue échue/.test(a(essai(l => { sst(l); Object.assign(l.c[0], { jurisdiction: 'FR', effective_from: '2020-01-01', review_due: '2025-01-01' }); }, { mode: 'valide' }))), 'Q025 : référence à revoir (échue) mise de côté');
ok(essai(l => { sst(l); Object.assign(l.c[0], { jurisdiction: 'FR', effective_from: '2020-01-01', review_due: '2027-06-01' }); }, { mode: 'valide' }).erreurs.length === 0, 'connaissance complète et sourcée acceptée en mode validé');

ok(/manifest\.status doit valoir « validated »/.test(a(essai(null, { mode: 'valide' }))) && /manifest\.status doit valoir « candidate »/.test(a(essai(l => { l.m.status = 'validated'; }))), 'manifeste : « validated » seulement dans valides/, jamais à l\'import');
// index : lots validés recontrôlés, sortie stable ; l'outil n'écrit jamais dans valides/
const i1 = construireIndex(), i2 = construireIndex();
ok(JSON.stringify(i1) === JSON.stringify(i2) && i1.erreurs.length === 0, 'index déterministe, lots validés recontrôlés sans erreur (' + i1.idx.lots.length + ' lot validé)');
const idsPub = new Set(Object.values(i1.idx.notions).flatMap(m => Object.values(m).flatMap(n => n.ids)));
ok(i1.ref.faits.length === idsPub.size && new Set(i1.ref.faits.map(f => f.id)).size === idsPub.size && i1.ref.faits.every(f => f.reponse && !('version' in f)), 'référentiel publié : un fait par connaissance validée, version la plus haute seulement (' + idsPub.size + ' ids, ' + i1.ref.faits.length + ')');
const code = readFileSync(join(ICI, '..', 'outils', 'sqke.mjs'), 'utf8');
ok(!/'valides'[^\n]*(copyFileSync|writeFileSync|mkdirSync)/.test(code) && /lots', 'candidats', r\.lot/.test(code), 'import en zone candidate seulement, jamais de publication automatique');

rmSync(tmp, { recursive: true, force: true });
console.log(echecs ? echecs + ' échec(s) SQKE.' : 'SQKE : tout est vert.');
process.exit(echecs ? 1 : 0);
