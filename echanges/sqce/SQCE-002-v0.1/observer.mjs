// CC BY-NC 4.0 — SoccaQuiz (leian)
// Étude hors notation. Ne renvoie jamais de décision de score.
const normaliser=s=>String(s??'').toLowerCase().replace(/’/g,"'").trim().replace(/\s+/g,' ').replace(/[.!?]+$/,'');
const nu=s=>s.replace(/^(?:(?:les?|la|une?|des|du|de la|the|an|a) |(?:de )?l')/,'');
const cle=s=>nu(s).normalize('NFD').replace(/\p{M}/gu,'');
const paires=[['poisson','poison'],['electron','election']];
export function observer({attendus,val,q,code}){
  if (![1,3].includes(code) || !Array.isArray(attendus)) return null;
  const refs=attendus.map(normaliser), v=normaliser(val);
  if (!v || refs.includes(v)) return null;
  if (code===3 && !refs.some(a=>cle(a)===cle(v)) &&
      paires.some(pair=>pair.includes(cle(v)) && refs.some(a=>pair.includes(cle(a)))))
    return 'mot-distinct';
  if (/^(?:complète avec le bon article|recopie le groupe nominal)\b/i.test(normaliser(q)) &&
      refs.some(a=>nu(a) && nu(a)===nu(v))) return 'article-cible';
  return null;
}
