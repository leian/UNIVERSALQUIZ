// SQAI-Router : choisit la méthode de création. Déterministe, sans IA, sans réseau, sans horloge cachée (maintenant est fourni).
// Chaque information du contexte porte son origine : « detectee » (sûre), « deduite » (probable) ou « declaree » (dite par le parent).
const H = 3600e3;

/** Lit l'appareil avec les seules informations utiles au choix. Rien n'est enregistré ni envoyé. */
export function lireAppareil(n = navigator, w = window) {
  const ua = n.userAgent || '', tactileMac = /Macintosh/.test(ua) && (n.maxTouchPoints || 0) > 1;
  const os = /Android/.test(ua) ? 'android' : /iPhone|iPod/.test(ua) ? 'ios' : /iPad/.test(ua) || tactileMac ? 'ipados' : /Windows/.test(ua) ? 'windows' : /Macintosh/.test(ua) ? 'mac' : 'autre';
  const navigateur = n.brave ? 'brave' : /SamsungBrowser/.test(ua) ? 'samsung' : /EdgA?\/|EdgiOS/.test(ua) ? 'edge' : /FxiOS|Firefox/.test(ua) ? 'firefox' : /CriOS|Chrome/.test(ua) ? 'chrome' : /Safari/.test(ua) ? 'safari' : 'autre';
  let fichiers = false; try { fichiers = !!(n.share && n.canShare && n.canShare({ files: [new File(['x'], 'p.jpg', { type: 'image/jpeg' })] })); } catch { /* pas de partage */ }
  return {
    os: { valeur: os, origine: 'deduite' }, navigateur: { valeur: navigateur, origine: 'deduite' },
    pwa: { valeur: !!(n.standalone || w.matchMedia?.('(display-mode: standalone)').matches), origine: 'detectee' },
    partageTexte: { valeur: !!n.share && /android|ios|ipados/.test(os), origine: 'detectee' },
    partageFichiers: { valeur: fichiers, origine: 'detectee' }
  };
}

/** Longueur réelle de l'adresse une fois la demande encodée. */
export const encoder = (texte, plus) => { const e = encodeURIComponent(texte).replace(/[()'*!]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()); return plus ? e.replace(/%20/g, '+') : e; };
export const adresse = (m, demande) => m.url.replace('{q}', () => encoder(demande, m.plus));

/** Résultats de la recette → probabilité et qualité mesurées. En dessous de essaisMin, rien n'est conclu. */
export function mesurer(essais, id, regles) {
  const E = essais.filter(e => e.methode === id); if (E.length < regles.essaisMin) return null;
  const Q = E.filter(e => typeof e.qualite === 'number');
  return { essais: E.length, probabilite: E.filter(e => e.reussi).length / E.length, qualite: Q.length ? Q.reduce((s, e) => s + e.qualite, 0) / Q.length : null };
}

function refus(m, f, c, regles, demandeLongueur) {
  const a = c.appareil, j = c.journal || {}, t = c.maintenant;
  if (j.indisponibles?.[f.id] > t - regles.indispoHeures * H) return 'service indisponible';
  const E = (j.echecs?.[m.id] || []).filter(x => x > t - regles.pauseHeures * H); if (E.length >= regles.echecsPause) return 'plusieurs échecs récents';
  if (f.integration === 'interdite') return 'conditions du service';
  if (m.navigateur && a.navigateur.valeur !== m.navigateur) return 'seulement dans le navigateur ' + m.navigateur[0].toUpperCase() + m.navigateur.slice(1);
  if (f.compte === 'requis' && m.canal === 'lien' && !(c.comptes || []).includes(f.id)) return 'compte non déclaré par le parent';
  if (m.canal === 'partage-texte' && !a.partageTexte?.valeur) return 'seulement sur téléphone ou tablette';
  if (m.canal === 'partage' && !a.partageFichiers.valeur) return 'partage impossible sur cet appareil';
  if (m.photos && !c.lecon.photos) return 'aucune photo à partager';
  if (!m.photos && !c.lecon.texte) return 'texte de la leçon absent';
  if (!m.photos && c.lecon.aRelire) return 'texte à relire avant l’envoi';
  if ((m.coutCentimes || 0) > regles.budgetCentimes) return 'coût supérieur au budget';
  if (m.canal === 'lien' && demandeLongueur(m) > m.urlMax) return 'leçon trop longue pour un lien';
  if (m.etat === 'essai' && !m.mesure && !c.essais) return 'méthode pas encore validée';
  if (m.probabilite != null && m.probabilite < regles.probabiliteMin) return 'réussite insuffisante';
  if (m.qualite != null && m.qualite < regles.qualiteMin) return 'qualité insuffisante';
  return '';
}

/** Validée (5 essais réels), puis réussie au moins une fois en vrai, puis réussie mais lente, puis copier-coller universel, puis jamais réussie (site de test seulement). */
const rang = m => m.etat === 'valide' || m.mesure ? 0 : m.etat === 'reussi' ? (m.lent ? 2 : 1) : m.etat === 'secours' ? 3 : 4;

/**
 * Classe les méthodes. Renvoie { choisie, classement, ecartees, motif }.
 * Ordre : choix du parent pour ce quiz, ordre fixé par Yan (registre.ordre), puis pour les autres : dernière réussite, méthodes prouvées avant les méthodes à tester, puis les huit critères demandés par Yan, puis l'identifiant (résultat toujours identique).
 */
export function choisir(registre, c, demandeLongueur = () => 0) {
  const regles = { ...registre.regles, ...c.regles }, gardees = [], ecartees = [];
  for (const brut of registre.methodes) {
    const mes = mesurer(c.resultats || [], brut.id, regles), m = mes ? { ...brut, probabilite: mes.probabilite, qualite: mes.qualite ?? brut.qualite, mesure: mes } : brut;
    const f = { id: m.fournisseur, ...registre.fournisseurs[m.fournisseur] }, r = refus(m, f, c, regles, demandeLongueur);
    if (r) ecartees.push({ id: m.id, raison: r }); else gardees.push({ ...m, f });
  }
  const derniere = c.journal?.reussite, p = c.preference, ordre = registre.ordre || [], place = m => ordre.includes(m.id) ? ordre.indexOf(m.id) : ordre.length;
  const cle = m => [m.id === p ? 0 : 1, place(m), m.id === derniere ? 0 : 1, rang(m), m.clics, -(m.probabilite ?? 0), m.copier ? 1 : 0, -(m.qualite ?? 0), -m.f.confidentialite, -m.rapidite, m.coutCentimes || 0, -m.f.perennite];
  gardees.sort((x, y) => { const a = cle(x), b = cle(y); for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return x.id < y.id ? -1 : 1; });
  const choisie = gardees[0] || null;
  return { choisie, classement: gardees, ecartees, motif: !choisie ? 'aucune' : choisie.id === p ? 'preference' : ordre.includes(choisie.id) ? 'ordre' : choisie.id === derniere ? 'derniere reussite' : 'classement' };
}

/** Journal de l'appareil : réussites, échecs et indisponibilités. Renvoie un nouveau journal. */
export function noter(journal = {}, id, fournisseur, resultat, maintenant) {
  const j = structuredClone(journal); j.echecs ||= {}; j.indisponibles ||= {};
  if (resultat === 'reussi') { j.reussite = id; delete j.echecs[id]; delete j.indisponibles[fournisseur]; }
  else if (resultat === 'indisponible') j.indisponibles[fournisseur] = maintenant;
  else { j.echecs[id] = [...(j.echecs[id] || []), maintenant].slice(-5); if (j.reussite === id) delete j.reussite; }
  return j;
}
