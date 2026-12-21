// SoccaQuiz (leian) — CC BY-NC 4.0. Aucun accès au moteur ou aux réponses historiques.
const texte = s => s.normalize('NFC').trim().replace(/’/g, "'").replace(/\s+/g,' ');
const cle = s => s.normalize('NFD').replace(/\p{M}/gu,'');
const nu = s => s.replace(/^(?:(?:les?|la|une?|des|du|the|an|a) |l')/, '');
const paires = [
  ['poisson','poison'], ['electron','election'], ['collision','collusion'],
  ['irrigation','irritation'], ['proton','photon'], ['mer','mere']
];
const articles = /^recopie le groupe nominal\b|\bavec (?:le bon article|l'article)\b/u;
const orthographe = /^(?:recopie sans faute|(?:quelle est |donne )l'orthographe)/u;
const genre = /^(?:écris|mets|donne) au (?:féminin|masculin)\b/u;
const nombre = /^(?:écris|mets|donne) au (?:pluriel|singulier)\b/u;
const valide = s => typeof s === 'string' && !!s.trim();

// Numération classique de 1 à 3999, suffixe ordinal séparé du rang.
function rangs(s) {
  return s.split(' ').flatMap(m => {
    if (m === 'Le' || m === 'Ce') return [];
    const n = m.replace(/(?:er|re|e|ème|ᵉ|ᵉʳ)$/, '');
    return n && /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(n)
      ? [n] : [];
  });
}
// Le symbole doit être la réponse demandée, même pour un nom bref comme « or ».
function casseEvaluee(q,ref) {
  const cible = /^(?:quel(?:le)? (?:est )?(?:(?:le |l'))?|(?:donne|écris|indique|trouve|note|recopie) (?:le |l'|un |une ))(symbole|sigle|unité)(?!\p{L})/u.exec(q);
  if (!cible || /en toutes lettres|en lettres|en entier/.test(q)) return false;
  if (cible[1] === 'sigle') return /^[A-Z]{1,3}$/.test(ref);
  if (/symbole chimique/.test(q)) return /^[A-Z][a-z]{0,2}$/.test(ref);
  return /^[a-zA-ZµμΩ]{1,3}$/.test(ref) ||
    /^(?:°[CF]|[kcm]?m[²³]|km\/h|m\/s²?|[kMGT]?Wh)$/.test(ref);
}
const langue = /\ben (?:espagnol|allemand|italien|portugais|latin|néerlandais|anglais|russe|arabe|japonais|chinois)\b/;

// explicites provient de la source initiale. En son absence, ans peut être enrichi.
export function observer({q, ans, explicites, val, code, type} = {}) {
  if (type !== 'input' || ![0,1,2,3,4].includes(code) || !valide(q) || !valide(val) ||
      !Array.isArray(ans) || !ans.length || !ans.every(valide)) return 'abstention';
  if (code === 0 || code === 2) return 'hors';
  if (!Array.isArray(explicites) || !explicites.length ||
      !explicites.every(a => valide(a) && ans.includes(a))) return 'abstention';
  const refs = explicites.map(texte), saisie = texte(val), consigne = texte(q).toLowerCase();
  if (refs.includes(saisie)) return 'conforme';
  if (refs.length !== 1 || /facultati|également admis|au choix|sans tenir compte|indifférente|casse libre|majuscule non exigée|peu importe la casse|article optionnel/.test(consigne))
    return 'abstention';
  const ref = refs[0], a = ref.toLowerCase(), v = saisie.toLowerCase();
  if (a === v) return casseEvaluee(consigne,ref) ? 'casse' : 'abstention';
  if (code === 4 || cle(a) === cle(v)) return 'abstention';
  const r = rangs(ref), t = rangs(saisie);
  if (r.length === 1 && t.length === 1 && r[0] !== t[0] &&
      (r[0].length > 1 || t[0].length > 1 || /(?<!\p{L})\b(?:roi|siècle|romain|pape)\b(?!\p{L})/u.test(consigne)))
    return 'romain';
  if (code === 3 && langue.test(consigne)) return 'langue';
  const x = nu(a), y = nu(v);
  if (/^une? /.test(a) && x === v && /en lettres|ordre (?:dé)?croissant|cardinal/.test(consigne))
    return 'troncature';
  // Perte d'un mot exigé littéralement ou d'un élément de négation.
  if (a.split(' ').some((mot,i,mots) => {
    const requis = consigne.includes('avec le mot « '+mot+' »') ||
      (/négation|forme négative/.test(consigne) && ['ne','pas','jamais','plus'].includes(mot));
    return requis && mots.toSpliced(i,1).join(' ') === v;
  }))
    return 'troncature';
  if (!x || !y || !/^[\p{L} '-]+$/u.test(x+y)) return 'abstention';
  const indices = [articles, genre, nombre, orthographe].map(r => r.test(consigne));
  if (x !== a && x === y && indices[0]) return 'article';
  if (indices.filter(Boolean).length > 1) return 'abstention';
  if (indices[1] && (x === y+'e' || y === x+'e')) return 'genre';
  if (indices[2] && (x === y+'s' || y === x+'s' || x === y+'x' || y === x+'x'))
    return 'nombre';
  if (indices[3] && code === 3) return 'orthographe';
  if (code === 3 && cle(x) !== cle(y) &&
      paires.some(p => p.includes(cle(x)) && p.includes(cle(y)))) return 'lexique';
  return 'abstention';
}
