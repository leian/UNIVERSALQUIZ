// SoccaQuiz (leian) — CC BY-NC 4.0. Aucun accès au moteur ou aux réponses historiques.
const texte = s => s.normalize('NFC').trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g,' ');
const cle = s => s.normalize('NFD').replace(/\p{M}/gu,'');
const nu = s => s.replace(/^(?:(?:les?|la|une?|des|du|the|an|a) |l')/, '');
const paires = [
  ['poisson','poison'], ['electron','election'], ['collision','collusion'],
  ['irrigation','irritation'], ['proton','photon'], ['mer','mere']
];
const articles = /^(?:complète avec le bon article|recopie le groupe nominal)|\bavec le bon article\b/u;
const orthographe = /^(?:recopie sans faute|(?:quelle est |donne )l'orthographe)/u;
const genre = /^(?:écris|mets|donne) au (?:féminin|masculin)\b/u;
const nombre = /^(?:écris|mets|donne) au (?:pluriel|singulier)\b/u;
const valide = s => typeof s === 'string' && !!s.trim();

// explicites provient de la source initiale. En son absence, ans peut être enrichi.
export function observer({q, ans, explicites, val, code, type} = {}) {
  if (type !== 'input' || ![0,1,2,3].includes(code) || !valide(q) || !valide(val) ||
      !Array.isArray(ans) || !ans.length || !ans.every(valide)) return 'abstention';
  if (code === 0 || code === 2) return 'hors';
  if (!Array.isArray(explicites) || !explicites.length ||
      !explicites.every(a => valide(a) && ans.includes(a))) return 'abstention';
  const refs = explicites.map(texte), v = texte(val), consigne = texte(q);
  if (refs.includes(v)) return 'conforme';
  if (refs.length !== 1 || /facultatif|également admis|au choix|sans tenir compte/.test(consigne))
    return 'abstention';
  const a = refs[0], x = nu(a), y = nu(v);
  if (!x || !y || !/^[\p{L} '-]+$/u.test(x+y)) return 'abstention';
  const indices = [articles, genre, nombre, orthographe].map(r => r.test(consigne));
  if (indices.filter(Boolean).length > 1) return 'abstention';
  if (indices[0] && x === y) return 'article';
  if (indices[1] && (x === y || x === y+'e' || y === x+'e')) return 'genre';
  if (indices[2] && (x === y+'s' || y === x+'s' || x === y+'x' || y === x+'x'))
    return 'nombre';
  if (indices[3] && (cle(a) === cle(v) || code === 3)) return 'orthographe';
  if (code === 3 && cle(x) !== cle(y) &&
      paires.some(p => p.includes(cle(x)) && p.includes(cle(y)))) return 'lexique';
  return 'abstention';
}
