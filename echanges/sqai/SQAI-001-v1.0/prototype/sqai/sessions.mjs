// Demandes en cours, gardées sur cet appareil seulement et effacées après 24 heures.
import { DUREE, memeCode } from './protocole.mjs';
const CLE = 'sqai-sessions', lireTout = m => { try { const v = JSON.parse(m.getItem(CLE)); return Array.isArray(v) ? v : []; } catch { return []; } };
export function ouvrirSessions(memoire = localStorage) {
  const garder = S => memoire.setItem(CLE, JSON.stringify(S.slice(-10)));
  const liste = t => lireTout(memoire).filter(s => t - s.creee <= DUREE);
  return {
    liste, ajouter(s, t) { garder([...liste(t), s]); },
    trouver: (code, t) => { const S = lireTout(memoire), exact = S.find(s => s.code === code), proches = S.filter(s => memeCode(code, s.code)); return exact || (proches.length === 1 ? proches[0] : null); },
    derniere: t => liste(t).filter(s => !s.servie && !s.abandonnee).at(-1) || null,
    /** Une seule fois par demande : le second retour (retour arrière, lien rouvert) ne recrée rien. Le texte de la leçon est effacé. */
    servir(code, t) { const S = lireTout(memoire), s = S.find(x => x.code === code); if (!s || s.servie) return false; s.servie = t; delete s.texte; garder(S); return true; },
    /** Le parent a dit que l'IA n'a pas répondu : la demande n'est plus rouverte d'office, mais un retour tardif reste accepté. */
    abandonner(code) { const S = lireTout(memoire), s = S.find(x => x.code === code); if (s) { s.abandonnee = true; garder(S); } },
    vider() { memoire.removeItem(CLE); }
  };
}
