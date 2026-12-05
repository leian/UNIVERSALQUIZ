#!/usr/bin/env node
/* SQKE — importateur strict des lots de connaissances (contrat v1.0, connaissances/README.md).
   node outils/sqke.mjs verifier <dossier du lot>   contrôle seul (rien n'est écrit) ; code 1 si le lot est refusé
   node outils/sqke.mjs importer <dossier du lot>   contrôle, puis copie dans connaissances/lots/candidats/<id>-<version>/
   node outils/sqke.mjs index                       contrôle les lots validés (règles de publication) et écrit connaissances/index.json
   Aucun lot n'est jamais publié par cet outil : passer de candidats/ à valides/ est un geste du propriétaire (git mv + statut).
   Aucune dépendance : le sous-ensemble de JSON Schema utilisé par nos schémas est vérifié ici. */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync, copyFileSync, lstatSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const CX = join(RACINE, 'connaissances');
const SCHEMA_MAJEUR = 1;
const FICHIERS = ['connaissances.json', 'sources.json', 'tests.json', 'A-REPRENDRE.md'];
const MAX_OCTETS = 2 * 1024 * 1024, MAX_FAITS = 200;
const LIC_REDISTRIB = ['CC0-1.0', 'PDM', 'LO-2.0', 'CC-BY-4.0', 'original'];
const LIC_ATTRIBUTION = ['LO-2.0', 'CC-BY-4.0'];
const RISQUE = ['culture-territoriale', 'sst'];
const LICENCE_PUBLICATION = 'CC-BY-NC-4.0';   // connaissances publiées (décision du propriétaire, 5 déc. 2026)

const lireJson = f => JSON.parse(readFileSync(f, 'utf8'));
const SCH_C = lireJson(join(CX, 'schema', 'connaissance.v1.schema.json'));
const SCH_L = lireJson(join(CX, 'schema', 'lot.v1.schema.json'));

// une seule grammaire des nombres : celle du serveur (src/Code.gs, nombreStrict_), lue telle quelle
export const nombreStrict = (() => {
  const code = readFileSync(join(RACINE, 'src', 'Code.gs'), 'utf8');
  const m = code.match(/const UNITES_N_ = [\s\S]*?\nfunction nombreStrict_\(v\) \{[\s\S]*?\n\}/);
  if (!m) throw new Error('nombreStrict_ introuvable dans src/Code.gs');
  return new Function(m[0] + '\nreturn nombreStrict_;')();
})();

/* ---------- sous-ensemble de JSON Schema (draft 2020-12) ---------- */
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const dateOk = s => { const m = DATE.exec(s); if (!m) return false; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3]; };
const typeDe = v => v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v;
export function valider(v, s, chemin, err) {
  if (s.type) { const t = [].concat(s.type), tv = typeDe(v); if (!t.includes(tv) && !(tv === 'integer' && t.includes('number'))) { err.push(chemin + ' : type ' + tv + ' au lieu de ' + t.join('|')); return; } }
  if (s.enum && !s.enum.some(e => e === v)) err.push(chemin + ' : valeur « ' + v + ' » hors liste (' + s.enum.join(', ') + ')');
  if (s.const !== undefined && v !== s.const) err.push(chemin + ' : doit valoir ' + s.const);
  if (typeof v === 'string') {
    if (s.minLength != null && [...v].length < s.minLength) err.push(chemin + ' : vide ou trop court');
    if (s.maxLength != null && [...v].length > s.maxLength) err.push(chemin + ' : plus de ' + s.maxLength + ' caractères');
    if (s.pattern && !new RegExp(s.pattern, 'u').test(v)) err.push(chemin + ' : format invalide');
    if (s.format === 'date' && !dateOk(v)) err.push(chemin + ' : date invalide (AAAA-MM-JJ)');
  }
  if (typeof v === 'number') { if (s.minimum != null && v < s.minimum) err.push(chemin + ' : < ' + s.minimum); if (s.maximum != null && v > s.maximum) err.push(chemin + ' : > ' + s.maximum); }
  if (Array.isArray(v)) {
    if (s.minItems != null && v.length < s.minItems) err.push(chemin + ' : au moins ' + s.minItems + ' élément(s)');
    if (s.maxItems != null && v.length > s.maxItems) err.push(chemin + ' : au plus ' + s.maxItems + ' éléments');
    if (s.uniqueItems && new Set(v.map(x => JSON.stringify(x))).size !== v.length) err.push(chemin + ' : éléments en double');
    if (s.items) v.forEach((x, i) => valider(x, s.items, chemin + '[' + i + ']', err));
  }
  if (typeDe(v) === 'object') {
    (s.required || []).forEach(k => { if (!(k in v)) err.push(chemin + ' : champ obligatoire « ' + k + ' » absent'); });
    if (s.additionalProperties === false) Object.keys(v).forEach(k => { if (!(s.properties || {})[k]) err.push(chemin + ' : champ inconnu « ' + k + ' »'); });
    Object.keys(s.properties || {}).forEach(k => { if (k in v) valider(v[k], s.properties[k], chemin + '.' + k, err); });
  }
  (s.allOf || []).forEach(sub => {
    if (sub.if) { const e = []; valider(v, sub.if, chemin, e); if (!e.length && sub.then) valider(v, sub.then, chemin, err); }
    else valider(v, sub, chemin, err);
  });
}

/* ---------- politique de correction (tests « reponse ») ---------- */
const apos = s => String(s).replace(/[’‘ʼ]/g, "'").replace(/\s+/g, ' ').trim();
const souple = s => apos(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae');
export function corriger(f, entree) {
  const bonnes = [f.reponse].concat(f.variantes || []);
  switch (f.correction) {
    case 'stricte': return apos(entree) === apos(f.reponse);
    case 'variantes-explicites': return bonnes.some(b => apos(b) === apos(entree));
    case 'souple': return bonnes.some(b => souple(b) === souple(entree));
    case 'numerique': {
      const e = nombreStrict(entree); if (!e) return false;
      const att = n => n.u ? n.c : f.unite ? (nombreStrict('1 ' + f.unite) || { c: f.unite }).c : '';   // unités canoniques : 60 minutes = 60 min
      return bonnes.some(b => { const n = nombreStrict(b); return n && Math.abs(n.v - e.v) < 1e-9 && (!e.u || e.c === att(n)); });
    }
  }
  return null;
}

/* ---------- règles de publication (lots validés seulement) ---------- */
export function publiable(f, sources, aujourdhui) {
  const pb = [];
  if (f.status !== 'published' && f.status !== 'reviewed') pb.push('statut ' + f.status);
  if (!f.source_ids.length) pb.push('aucune source');
  f.source_ids.forEach(id => { if (!sources[id]) pb.push('source ' + id + ' inconnue'); });
  if (RISQUE.includes(f.matiere)) {
    ['jurisdiction', 'effective_from', 'review_due'].forEach(k => { if (!f[k]) pb.push(k + ' absent'); });
    if (f.review_due && f.review_due < aujourdhui) pb.push('revue échue le ' + f.review_due);
  }
  return pb;
}

const HTML = /<\s*\/?\s*[a-z!?]/i, CTRL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
function textes(o, chemin, err) {      // tout texte est une donnée : pas de balise, pas de caractère de contrôle
  if (typeof o === 'string') { if (HTML.test(o)) err.push(chemin + ' : balise HTML interdite'); if (CTRL.test(o)) err.push(chemin + ' : caractère de contrôle'); }
  else if (o && typeof o === 'object') Object.keys(o).forEach(k => textes(o[k], chemin + (Array.isArray(o) ? '[' + k + ']' : '.' + k), err));
}

function lireLot(dossier, err) {
  const r = {};
  if (!existsSync(dossier) || !statSync(dossier).isDirectory()) { err.push('dossier introuvable : ' + dossier); return null; }
  const presents = readdirSync(dossier);
  presents.forEach(n => {
    const p = join(dossier, n), st = lstatSync(p);
    if (st.isSymbolicLink()) err.push(n + ' : lien interdit');
    else if (st.isDirectory()) err.push(n + '/ : dossier non pris en charge en v1 (images : contrat v1.1)');
    else if (n !== 'manifest.json' && !FICHIERS.includes(n)) err.push(n + ' : fichier non prévu par le contrat');
    else if (st.size > MAX_OCTETS) err.push(n + ' : plus de 2 Mo');
  });
  if (err.length) return null;
  for (const n of ['manifest.json'].concat(FICHIERS)) {
    if (!presents.includes(n)) { err.push(n + ' : absent'); continue; }
    const buf = readFileSync(join(dossier, n));
    if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) { err.push(n + ' : BOM UTF-8 interdit'); continue; }
    const txt = new TextDecoder('utf-8', { fatal: true });
    let s; try { s = txt.decode(buf); } catch (e) { err.push(n + ' : pas en UTF-8'); continue; }
    if (n.endsWith('.json')) { try { r[n] = JSON.parse(s); } catch (e) { err.push(n + ' : JSON invalide (' + e.message + ')'); } }
    else r[n] = s;
  }
  return err.length ? null : r;
}

/* contrôle complet d'un lot. mode 'candidat' (import) ou 'valide' (index). → { erreurs, avertissements, lot } */
export function verifierLot(dossier, { mode = 'candidat', existants = new Set(), aujourdhui = new Date().toISOString().slice(0, 10) } = {}) {
  const err = [], av = [];
  const l = lireLot(dossier, err);
  if (!l) return { erreurs: err, avertissements: av };
  const m = l['manifest.json'];
  valider(m, SCH_L.$defs.manifest, 'manifest', err);
  if (typeof m.schema_version === 'string' && parseInt(m.schema_version, 10) !== SCHEMA_MAJEUR) err.push('manifest.schema_version ' + m.schema_version + ' incompatible (attendu ' + SCHEMA_MAJEUR + '.x)');
  if (m.status !== (mode === 'valide' ? 'validated' : 'candidate')) err.push('manifest.status doit valoir « ' + (mode === 'valide' ? 'validated' : 'candidate') + ' » ' + (mode === 'valide' ? 'dans valides/' : 'à l\'import'));
  if (Array.isArray(m.fichiers) && FICHIERS.some(n => !m.fichiers.includes(n))) err.push('manifest.fichiers doit lister exactement : ' + FICHIERS.join(', '));
  const faits = l['connaissances.json'], srcs = l['sources.json'], tests = l['tests.json'];
  if (!Array.isArray(faits)) err.push('connaissances.json : un tableau est attendu');
  if (!Array.isArray(srcs)) err.push('sources.json : un tableau est attendu');
  if (!Array.isArray(tests)) err.push('tests.json : un tableau est attendu');
  if (err.length) return { erreurs: err, avertissements: av };
  if (faits.length > MAX_FAITS) err.push('connaissances.json : plus de ' + MAX_FAITS + ' connaissances');
  ['manifest.json', 'connaissances.json', 'sources.json', 'tests.json'].forEach(n => textes(l[n], n, err));

  const sources = Object.create(null);
  srcs.forEach((s, i) => {
    const c = 'sources[' + i + ']'; valider(s, SCH_L.$defs.source, c, err);
    if (!s || typeof s !== 'object') return;
    if (sources[s.id]) err.push(c + ' : id « ' + s.id + ' » en double'); else sources[s.id] = s;
    if (/(^|[-_/ .])(nc|nd|sa)([-_/ .]|$)/i.test(String(s.licence) + ' ' + String(s.licence_url || ''))) err.push(c + ' : licence NC, ND ou SA refusée');
    if (s.usage === 'redistributed') {
      if (!LIC_REDISTRIB.includes(s.licence)) err.push(c + ' : ressource redistribuée sans licence compatible');
      if (LIC_ATTRIBUTION.includes(s.licence) && (!s.licence_url || !s.attribution)) err.push(c + ' : ' + s.licence + ' exige licence_url et attribution');
    }
    if (typeof s.consulte_le === 'string' && s.consulte_le > aujourdhui) err.push(c + ' : date de consultation dans le futur');
  });

  const ids = Object.create(null);
  faits.forEach((f, i) => {
    const c = 'connaissances[' + i + ']'; valider(f, SCH_C, c, err);
    if (!f || typeof f !== 'object') return;
    if (ids[f.id]) err.push(c + ' : id « ' + f.id + ' » en double'); else ids[f.id] = f;
    if (existants.has(f.id + '@' + f.version)) err.push(c + ' : « ' + f.id + ' » version ' + f.version + ' existe déjà dans le dépôt');
    if (mode === 'candidat' && f.status && !['candidate', 'rejected'].includes(f.status)) err.push(c + ' : statut « ' + f.status + ' » refusé à l\'import (relu et publié sont décidés dans le dépôt)');
    (f.source_ids || []).forEach(s => { if (!sources[s]) err.push(c + ' : source « ' + s + ' » absente de sources.json'); });
    const conf = (f.confusions || []).map(x => souple(x && x.texte));
    [f.reponse].concat(f.variantes || []).forEach(b => { if (conf.includes(souple(b))) err.push(c + ' : « ' + b + ' » est à la fois bonne réponse et confusion'); });
    if (f.correction === 'numerique') [f.reponse].concat(f.variantes || []).forEach(b => { if (!nombreStrict(b)) err.push(c + ' : « ' + b + ' » n\'est pas un nombre lisible (correction numérique)'); });
    if (f.correction === 'stricte' && (f.variantes || []).length) av.push(c + ' : variantes ignorées en correction stricte (utiliser variantes-explicites)');
    if (f.review_due && f.review_due < aujourdhui) (mode === 'valide' ? err : av).push(c + ' : revue échue le ' + f.review_due);
    if (mode === 'valide') { const pb = publiable(f, sources, aujourdhui); if (pb.length) err.push(c + ' : non publiable (' + pb.join(', ') + ')'); }
  });
  const utilisees = new Set(faits.flatMap(f => (f && f.source_ids) || []));
  Object.keys(sources).forEach(s => { if (!utilisees.has(s)) av.push('source « ' + s + ' » jamais citée'); });

  const tids = new Set(), couverts = new Set();
  tests.forEach((t, i) => {
    const c = 'tests[' + i + ']'; valider(t, SCH_L.$defs.test, c, err);
    if (!t || typeof t !== 'object') return;
    if (tids.has(t.id)) err.push(c + ' : id « ' + t.id + ' » en double'); tids.add(t.id);
    const f = ids[t.connaissance_id];
    if (!f) { err.push(c + ' : connaissance « ' + t.connaissance_id + ' » inexistante'); return; }
    couverts.add(f.id);
    let obtenu;
    if (t.type === 'reponse') { const r = corriger(f, t.entree); if (r === null) { av.push(c + ' : correction « ' + f.correction + ' » non vérifiable'); return; } obtenu = r ? 'accepter' : 'refuser'; }
    else if (t.type === 'publication') obtenu = publiable(f, sources, aujourdhui).length ? 'refuser' : 'accepter';
    else return;
    if (obtenu !== t.attendu) err.push(c + ' (' + t.id + ') : attendu ' + t.attendu + ', obtenu ' + obtenu);
  });
  faits.forEach(f => { if (f && f.status !== 'rejected' && !couverts.has(f.id)) av.push('« ' + f.id + ' » sans test'); });
  faits.forEach(f => { if (f && f.status !== 'rejected' && f.id && !tests.some(t => t.connaissance_id === f.id && t.type === 'reponse' && t.attendu === 'refuser')) av.push('« ' + f.id + ' » sans test négatif'); });
  return { erreurs: err, avertissements: av, lot: { manifest: m, faits, sources, tests } };
}

function lotsDe(sous) {
  const d = join(CX, 'lots', sous);
  return existsSync(d) ? readdirSync(d).filter(n => statSync(join(d, n)).isDirectory()).sort().map(n => join(d, n)) : [];
}
function existants(sauf) {
  const s = new Set();
  ['candidats', 'valides'].forEach(k => lotsDe(k).forEach(d => { if (d === sauf) return; try { lireJson(join(d, 'connaissances.json')).forEach(f => s.add(f.id + '@' + f.version)); } catch (e) {} }));
  return s;
}

/* index des lots validés : par matière et notion, par classe, registre des sources (ordre stable, sans date) */
export function construireIndex() {
  const idx = { v: 1, schema_version: SCHEMA_MAJEUR + '.0', licence: LICENCE_PUBLICATION, lots: [], notions: {}, classes: {}, sources: {} };
  const erreurs = [], ref = { v: 1, licence: LICENCE_PUBLICATION, attribution: 'SoccaQuiz (leian)', faits: [] };
  lotsDe('valides').forEach(d => {
    const r = verifierLot(d, { mode: 'valide' });
    if (r.erreurs.length) { erreurs.push(basename(d) + ' : ' + r.erreurs.join(' ; ')); return; }
    const { manifest, faits, sources } = r.lot;
    idx.lots.push({ id: manifest.id, version: manifest.version, dossier: basename(d), faits: faits.length });
    faits.filter(f => f.status === 'published').forEach(f => {
      const n = ((idx.notions[f.matiere] = idx.notions[f.matiere] || {})[f.notion_id] = idx.notions[f.matiere][f.notion_id] || { notion: f.notion, ids: [] });
      n.ids.push(f.id);
      const r = { id: f.id, version: f.version, matiere: f.matiere, fait: f.fait, reponse: f.reponse, variantes: f.variantes, confusions: f.confusions.map(c => c.texte) };
      if (f.unite) r.unite = f.unite;
      if (f.exceptions && f.exceptions.length) r.exceptions = f.exceptions;   // convention (arrondi à mi-distance) lue par ecartsReferentiel()
      ref.faits.push(r);
      f.classes.forEach(c => (idx.classes[c] = idx.classes[c] || []).push(f.id));
    });
    Object.values(sources).forEach(s => { idx.sources[s.id] = { titre: s.titre, auteur: s.auteur, url: s.url, usage: s.usage, licence: s.licence, lot: manifest.id }; });
  });
  // même id dans plusieurs lots validés : la version la plus haute remplace les autres (correction d'un fait)
  const garde = {}; ref.faits.forEach(f => { garde[f.id] = Math.max(garde[f.id] || 0, f.version); });
  const pris = new Set(); ref.faits = ref.faits.filter(f => f.version === garde[f.id] && !pris.has(f.id) && pris.add(f.id));
  Object.values(idx.notions).forEach(m => Object.values(m).forEach(n => { n.ids = Array.from(new Set(n.ids)); }));
  Object.keys(idx.classes).forEach(c => { idx.classes[c] = Array.from(new Set(idx.classes[c])); });
  ref.faits.forEach(f => { delete f.version; });
  const trie = o => Object.keys(o).sort().reduce((a, k) => (a[k] = o[k], a), {});
  idx.notions = trie(idx.notions); Object.keys(idx.notions).forEach(m => { idx.notions[m] = trie(idx.notions[m]); });
  idx.classes = trie(idx.classes); idx.sources = trie(idx.sources);
  ref.faits.sort((a, b) => a.id < b.id ? -1 : 1);
  return { idx, erreurs, ref };
}

function rapport(r) {
  r.erreurs.forEach(e => console.log('❌ ' + e));
  r.avertissements.forEach(a => console.log('⚠️  ' + a));
  console.log(r.erreurs.length ? 'Lot refusé (' + r.erreurs.length + ' erreur(s)).' : 'Lot conforme au contrat v1 (' + r.lot.faits.length + ' connaissance(s), ' + r.avertissements.length + ' avertissement(s)). Rien n\'est publié.');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [cmd, arg] = process.argv.slice(2);
  if (cmd === 'verifier' && arg) { const r = verifierLot(arg, { existants: existants() }); rapport(r); process.exit(r.erreurs.length ? 1 : 0); }
  else if (cmd === 'importer' && arg) {
    const r = verifierLot(arg, { existants: existants() }); rapport(r);
    if (r.erreurs.length) process.exit(1);
    const dest = join(CX, 'lots', 'candidats', r.lot.manifest.id + '-' + r.lot.manifest.version);
    if (existsSync(dest)) { console.log('❌ ' + dest + ' existe déjà : changer la version du lot.'); process.exit(1); }
    mkdirSync(dest, { recursive: true });
    ['manifest.json'].concat(FICHIERS).forEach(n => copyFileSync(join(arg, n), join(dest, n)));
    console.log('Importé en zone candidate : ' + dest);
  } else if (cmd === 'index') {
    const { idx, erreurs, ref } = construireIndex();
    erreurs.forEach(e => console.log('❌ ' + e));
    writeFileSync(join(CX, 'index.json'), JSON.stringify(idx, null, 1) + '\n');
    // référentiel compact servi par GitHub Pages (lu par la page Ajouter pour signaler une réponse contraire)
    mkdirSync(join(RACINE, 'docs', 'connaissances'), { recursive: true });
    writeFileSync(join(RACINE, 'docs', 'connaissances', 'referentiel.json'), JSON.stringify(ref) + '\n');
    console.log('index.json : ' + idx.lots.length + ' lot(s) validé(s)' + (erreurs.length ? ', ' + erreurs.length + ' refusé(s)' : ''));
    process.exit(erreurs.length ? 1 : 0);
  } else { console.log('Usage : node outils/sqke.mjs verifier|importer <dossier> | index'); process.exit(2); }
}
