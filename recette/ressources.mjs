// Copie locale des ressources publiques utilisées par l'application ; aucun accès réseau.
import { cpSync, lstatSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

export const SITE = 'https://soccaquiz-recette.pages.dev';
export const RESSOURCES = ['illustrations','themes','polices','bibliotheque','connaissances','consignes',
  'icone.png','icone-96.png','logo-soccaquiz.png','parler.html'];
export function redirigerRessources(texte) {
  return texte.replaceAll('leian.github.io/UNIVERSALQUIZ/soccaquiz.json', SITE.slice(8) + '/recette-config.json')
    .replaceAll('leian.github.io/UNIVERSALQUIZ/', SITE.slice(8) + '/ressources/')
    .replace(/(ORIGINE_PARLER = 'https:(?:\\*\/){2})leian\.github\.io(')/g, '$1soccaquiz-recette.pages.dev$2');
}

// L'empreinte porte sur les chemins et les octets, pas seulement la version du catalogue.
export function copierRessources(source = 'docs', sortie = 'build-site/ressources') {
  const hash = createHash('sha256');
  let fichiers = 0, octets = 0;
  function verifier(rel) {
    const p = join(source, rel), stat = lstatSync(p);
    if (stat.isDirectory()) {
      for (const nom of readdirSync(p).sort()) verifier(rel + '/' + nom);
    } else {
      if (!stat.isFile() || stat.isSymbolicLink()) throw Error('Ressource de recette non régulière : ' + rel);
      const b = readFileSync(p);
      if (b.length > 25 * 1024 * 1024) throw Error('Ressource trop volumineuse : ' + rel);
      hash.update(JSON.stringify([rel, b.length])).update('\0').update(b);
      fichiers++; octets += b.length;
    }
  }
  for (const nom of RESSOURCES) verifier(nom);
  if (fichiers > 19000) throw Error('Trop de fichiers pour la publication de recette');
  mkdirSync(sortie, {recursive:true});
  for (const nom of RESSOURCES) cpSync(join(source,nom), join(sortie,nom), {recursive:true,errorOnExist:true,force:false});
  return {empreinte:hash.digest('hex'), fichiers, octets};
}
