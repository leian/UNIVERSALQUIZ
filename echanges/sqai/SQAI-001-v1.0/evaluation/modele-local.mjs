// Essai du lien de retour avec un vrai modèle ouvert, sur cette machine. Ce n'est PAS un essai de Duck.ai, Lumo, etc.
// Usage : node evaluation/modele-local.mjs <modele.gguf> <nombre> <leçon,leçon> <sortie.json> [graine]   (NODE_LLAMA = dossier de node-llama-cpp)
import { readFileSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import { accepter, code, demande, lire } from '../prototype/sqai/protocole.mjs'; import { encoder } from '../prototype/sqai/routeur.mjs';
const { getLlama, LlamaChatSession, resolveChatWrapper } = await import(pathToFileURL(createRequire(process.env.NODE_LLAMA + '/').resolve('node-llama-cpp')).href);
const [fichier, nb, ids, sortie, graine = '1'] = process.argv.slice(2), nombre = +nb, lecons = JSON.parse(readFileSync(new URL('../prototype/sqai/lecons.json', import.meta.url))), R = [];
const llama = await getLlama({ gpu: false, build: 'never', logLevel: 'error' }), modele = await llama.loadModel({ modelPath: fichier });
for (const id of ids.split(',')) {
  const l = lecons.find(x => x.id === id), c = code(), texte = demande({ ...l, nombre, code: c, retour: 'https://soccaquiz-essai-ia.pages.dev/' }), ctx = await modele.createContext({ contextSize: 6144, threads: 4 }), s = new LlamaChatSession({ contextSequence: ctx.getSequence(), chatWrapper: resolveChatWrapper(modele) });
  const t = Date.now(), rep = await s.prompt(texte, { temperature: 0.6, seed: +graine, maxTokens: 4200, budgets: { thoughtTokens: 1000 }, onTextChunk: x => process.stderr.write(x) }), lu = lire(rep), a = accepter(lu, { code: c, nombre, creee: t }, Date.now());
  const lien = rep.match(/\[[^\]]+\]\(<?(https?:[^\s<>]*#retour\/b\/[^\s<>]*)>?\)/i); // un lien Markdown valide n'a aucun espace
  const e = { lecon: id, nombre, etat: a.etat, lienCliquable: !!lien, annonce: lu.annonce, valides: lu.lignes?.length, refusees: lu.refusees, longueurLien: lien?.[1].length, demande: texte.length, demandeEncodee: encoder(texte).length, secondes: Math.round((Date.now() - t) / 1000), reponse: rep };
  R.push(e); console.log(JSON.stringify({ ...e, reponse: undefined })); writeFileSync(sortie, JSON.stringify({ modele: fichier.split('/').pop(), graine: +graine, essais: R }, null, 1)); await ctx.dispose();
}
