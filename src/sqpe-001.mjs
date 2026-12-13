// SoccaQuiz (leian), CC BY-NC 4.0. Diagnostic local et facultatif de fin de partie.
// Un seul profil par appel, essais du plus ancien au plus récent.
// Chaque essai contient {notion, ok, motif} (décision numérique SQCE).
export function diagnostic(notion, essais) {
  const neutre = {action:'observer'};
  if (typeof notion !== 'string' || !notion.trim() || !Array.isArray(essais)) return neutre;
  const actions = new Map([
    ['unite','distinguer_unites'],
    ['format','illustrer_saisie'],
    ['valeur','revoir_calcul']
  ]);
  let precedent;
  for (const e of essais) {
    if (e?.notion !== notion) continue;
    if (e.ok === true && e.motif === 'correct') { precedent = null; continue; }
    if (e.ok !== false || !actions.has(e.motif)) continue;
    precedent = {motif:e.motif, repete:precedent?.motif === e.motif};
  }
  return precedent?.repete ? {action:actions.get(precedent.motif), motif:precedent.motif} : neutre;
}
