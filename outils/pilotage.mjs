#!/usr/bin/env node
// Outil local, sans réseau : même validateur que la console, pas d'écriture GitHub.
import { readFileSync, writeFileSync, renameSync, unlinkSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FICHIER = join(RACINE, 'pilotage', 'chantiers.json');
const SOURCE = join(RACINE, 'console', 'Code.gs');

export const empreinte = texte => createHash('sha256').update(texte, 'utf8').digest('hex');
export function verifier(texte) {
  const contexte = vm.createContext({});
  vm.runInContext(readFileSync(SOURCE, 'utf8'), contexte, { timeout: 1000 });
  return contexte.pilotageManifeste_(texte);
}
export function appliquer(texte, id, attendu, date, patch) {
  if (empreinte(texte) !== attendu) throw new Error('Empreinte périmée : relire le manifeste.');
  verifier(texte);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date) throw new Error('Date de revue invalide.');
  if (!patch || Array.isArray(patch) || typeof patch !== 'object' || !Object.keys(patch).length) throw new Error('Modifications manquantes.');
  const permis = new Set(['priorite','etat','responsable','dependances','validation','action','pr','reference','moteur','missions']);
  for (const k of Object.keys(patch)) if (!permis.has(k)) throw new Error('Champ non modifiable : ' + k);
  const m = JSON.parse(texte), x = m.chantiers.find(c => c.id === id);
  if (!x) throw new Error('Identifiant de chantier inconnu.');
  if (patch.etat === 'valide' && x.etat !== 'valide') throw new Error('Validation réservée à Yan : consigner explicitement la preuve dans une PR, pas via cet outil.');
  for (const [k,v] of Object.entries(patch)) {
    if (v === null && ['pr','reference','moteur','missions'].includes(k)) delete x[k];
    else x[k] = v;
  }
  m.revue = date;
  const nouveau = JSON.stringify(m, null, 2) + '\n';
  verifier(nouveau);
  return nouveau;
}
function verifierReferences(texte) {
  const m = verifier(texte);
  for (const c of [...m.chantiers, ...m.moteurs]) if (c.reference && !existsSync(join(RACINE,c.reference))) throw new Error('Référence absente : ' + c.reference);
  const skill = 'skills/soccaquiz-pilotage/SKILL.md';
  if (!readFileSync(join(RACINE,'.agents',skill)).equals(readFileSync(join(RACINE,'.claude',skill)))) throw new Error('Miroir Claude divergent.');
  return m;
}
function cli(args) {
  const texte = readFileSync(FICHIER,'utf8');
  if (args[0] === 'empreinte' && args.length === 1) return console.log(empreinte(texte));
  if (args[0] === 'verifier' && args.length === 1) {
    const m = verifierReferences(texte);
    return console.log(m.chantiers.length + ' chantiers, ' + m.moteurs.length + ' moteurs, ' + m.chantiers.reduce((n,c)=>n+(c.missions||[]).length,0) + ' missions ; miroir et références conformes.');
  }
  if (args[0] !== 'maj' || args.length !== 5) throw new Error('Usage : node outils/pilotage.mjs verifier | empreinte | maj ID SHA256 AAAA-MM-JJ JSON');
  const nouveau = appliquer(texte,args[1],args[2],args[3],JSON.parse(args[4]));
  verifierReferences(nouveau);
  if (readFileSync(FICHIER,'utf8') !== texte) throw new Error('Manifeste modifié entre-temps.');
  if (nouveau === texte) return console.log('Aucun changement.');
  const tmp = FICHIER + '.tmp-' + process.pid;
  writeFileSync(tmp,nouveau,{flag:'wx'});
  try { renameSync(tmp,FICHIER); } finally { if (existsSync(tmp)) unlinkSync(tmp); }
  console.log('Chantier ' + args[1] + ' actualisé localement ; relire le diff, tester et soumettre la PR.');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { cli(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
