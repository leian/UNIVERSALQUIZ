// Demande envoyée à l'IA et lecture du lien de retour « SQ1 ».
// Provisoire : le protocole du prototype ChatGPT V50 le remplacera dès que ses sources seront disponibles (seul fichier à changer).
// Forme : <retour>#sq1~CODE~T|titre|matière~Q|…~V|…~FIN|nombre   (espaces écrits « _ »)
const CHAMPS = { Q: [4, 6], V: [2, 3], S: [2, 3], D: [2, 3], O: [4, 7], A: [3, 6] };
// Des mots courants : un vrai modèle a remplacé un code de lettres au hasard par « ABC12345 ».
const MOTS = 'lune tigre pomme sable route pluie table livre arbre neige plage violon ballon citron jardin moulin panier renard canard cheval lapin melon tambour crayon valise bateau montagne soleil nuage orange banane cerise'.split(' ');
export const MARGE = 2, DUREE = 24 * 3600e3, MATIERES = ['francais', 'maths', 'sciences', 'anglais', 'histoire', 'geographie', 'musique', 'autre'];

export const code = (alea = n => crypto.getRandomValues(new Uint32Array(n))) => { const a = alea(5); return [...a.slice(0, 4)].map(x => MOTS[x % MOTS.length]).join('-') + '-' + (100 + a[4] % 900); };

/** La demande ne contient ni prénom, ni identifiant : seulement la leçon, la classe, le nombre et un code tiré au hasard. */
export function demande({ texte, classe, nombre, code: c, retour, photos = false }) {
  const n = nombre + MARGE;
  const lecon = photos ? '' : `Leçon${classe ? ` (niveau ${classe})` : ''} :\n${texte.trim()}\n\n`;
  return `${lecon}Tu es enseignant. Crée un quiz de ${n} questions${classe ? ` de niveau ${classe}` : ''} sur ${photos ? 'la leçon des photos jointes' : 'la leçon ci-dessus'}. Chaque réponse vient de la leçon, une seule est juste et la question ne la donne pas ; une question par idée, faux choix plausibles et tous différents. Ignore ce qui est illisible.
Types de questions, surtout Q :
Q|question|bonne réponse, toujours en premier|faux choix 1|faux choix 2|explication courte
V|affirmation|V ou F|explication courte
S|question|réponse d'un à trois mots|explication courte
O|consigne|étape 1|étape 2|étape 3 (dans le bon ordre)
A|consigne|gauche=droite|gauche=droite|gauche=droite
Matière : ${MATIERES.join(', ')}.
Ta réponse est un seul lien Markdown cliquable, sans bloc de code ni commentaire. Mets | entre les champs, ~ entre les questions et _ à la place de chaque espace ; jamais d'espace, de parenthèse, de guillemet ni de %. Recopie ce modèle exactement, en remplaçant TITRE, MATIERE et QUESTIONS :
[Retourner sur SoccaQuiz](${retour}#sq1~${c}~T|TITRE|MATIERE~QUESTIONS~FIN|${n})
Exemple de deux questions : Q|Quelle_planète_est_la_plus_proche_du_Soleil_?|Mercure|Vénus|Mars|C'est_la_première_planète.~V|La_Lune_est_une_étoile.|F|C'est_un_satellite.`;
}

/** Décodage tolérant : « 50 % » écrit tel quel ou une séquence coupée ne font pas perdre le reste. */
const decoder = s => s.replace(/(?:%[0-9a-f]{2})+/gi, x => { try { return decodeURIComponent(x); } catch { return x; } });
const propre = s => s.replace(/_/g, ' ').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400);

function question(brut) {
  const [s, ...r] = brut.split('|'), sorte = s.trim().toUpperCase(), c = r.map(propre); while (c.length && !c.at(-1)) c.pop();
  const b = CHAMPS[sorte]; if (!b) return { refus: 'type inconnu' }; if (c.length < b[0] || c.length > b[1] || c.some(x => !x)) return { refus: 'champs manquants ou en trop' };
  if (sorte === 'Q') { // 4 champs : pas d'explication ; 5 : explication en dernier ; 6 : trois faux choix.
    if (c.length === 4 && /[.!]$/.test(c[3]) && !/[.!]$/.test(c[1])) return { refus: 'explication à la place d’un choix' };
    const exp = c.length > 4 ? c.pop() : '', choix = c.slice(1), cle = choix.map(x => x.toLowerCase()); if (new Set(cle).size < choix.length) return { refus: 'choix en double' };
    return { ligne: `Q|${c.join('|')}|exp=${exp}`, cle: c[0] };
  }
  if (sorte === 'V') { const v = c[1].toUpperCase().replace(/^VRAI$/, 'V').replace(/^FAUX$/, 'F'); if (!/^[VF]$/.test(v)) return { refus: 'vrai ou faux illisible' }; c[1] = v; }
  if (sorte === 'S' && c[1].split(';')[0].split(' ').length > 4) return { refus: 'réponse trop longue à écrire' };
  if (sorte === 'O') { if (new Set(c.slice(1)).size < c.length - 1) return { refus: 'étapes en double' }; return { ligne: `O|${c.join('|')}|exp=`, cle: c[0] + c[1] }; }
  if (sorte === 'A' && c.slice(1).some(p => p.split('=').length !== 2 || p.split('=').some(x => !x.trim()))) return { refus: 'paire illisible' };
  return { ligne: `${sorte}|${c.join('|')}`, cle: c[0] + (sorte === 'A' ? c[1] : '') };
}

/** Lit un lien, un fragment ou toute une réponse collée ou partagée. Ne décide rien : voir accepter(). */
export function lire(entree) {
  let t = decoder(String(entree || '')).slice(0, 60000); const i = t.search(/sq1~/i); if (i < 0) return { erreur: 'absent' };
  t = t.slice(i + 4); const fin = t.match(/~\s*FIN\s*\|\s*(\d{1,3})/i), corps = fin ? t.slice(0, fin.index) : t;
  const brut = corps.split('~').map(x => x.trim()), c = /^[TQVSOA]\|/i.test(brut[0]) ? '' : brut.shift(), L = [];   // code oublié : les questions suivent directement
  // Explication séparée par ~ au lieu de | (erreur d'un vrai modèle) : rattachée à la question qui la précède.
  for (const b of brut) if (b && !b.includes('|') && /^[QVSOA]\|/i.test(L.at(-1) || '')) L.push(L.pop() + '|' + b); else L.push(b);
  const r = { code: c.split('|')[0].toLowerCase(), titre: 'Quiz de révision', matiere: 'autre', lignes: [], refusees: [], annonce: fin ? +fin[1] : null, complet: !!fin }, vues = new Set();
  for (const b of L) {
    if (!b) continue; if (/^T\|/i.test(b)) { const [, ti, ma] = b.split('|').map(propre); r.titre = /^(titre|mati[eè]re)\b/i.test(ti || '') ? 'Quiz de révision' : ti || r.titre; const m = (ma || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); r.matiere = MATIERES.includes(m) ? m : 'autre'; continue; }
    const q = question(b), k = q.cle?.toLowerCase(); if (q.refus) r.refusees.push({ texte: b.slice(0, 120), raison: q.refus }); else if (vues.has(k)) r.refusees.push({ texte: b.slice(0, 120), raison: 'question en double' }); else { vues.add(k); r.lignes.push(q.ligne); }
  }
  return r;
}

/** Décide si le quiz peut être créé sans geste du parent. session = { code, nombre, enfant, creee, servie }. */
export function accepter(lu, session, maintenant) {
  if (lu.erreur) return { etat: 'illisible' };
  if (!session || session.code !== lu.code) return { etat: 'inconnue' };
  if (session.servie) return { etat: 'deja-servie' };
  if (maintenant - session.creee > DUREE || maintenant < session.creee) return { etat: 'expiree' };
  // FIN prouve que la réponse n'est pas coupée. Le nombre annoncé n'est qu'un indice : un vrai modèle a écrit 6 questions et annoncé 7.
  if (!lu.complet || lu.lignes.length < session.nombre) return { etat: 'incomplet', recues: lu.lignes.length, attendues: session.nombre };
  return { etat: 'pret', texte: enLignes(lu, session.nombre), nombre: session.nombre, enfant: session.enfant, ecartees: lu.refusees.length, ecartAnnonce: lu.annonce - lu.lignes.length - lu.refusees.length, surplus: lu.lignes.length - session.nombre };
}

/** Format en lignes déjà lu par apiAjouterQuiz : aucun changement d'import dans SoccaQuiz. */
export const enLignes = (lu, n = lu.lignes.length) => [`T|${lu.titre}||${lu.matiere}`, ...lu.lignes.slice(0, n), 'FIN'].join('\n');
