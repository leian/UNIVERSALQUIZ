import { accepter, code, contientQuiz, demande, enLignes, estRetour, lire, memeCode } from './sqai/protocole.mjs';
import { adresse, choisir, encoder, lireAppareil, mesurer, noter } from './sqai/routeur.mjs';
import { ouvrirSessions } from './sqai/sessions.mjs';
const $ = i => document.getElementById(i), el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; };
const mem = { lire: (k, d) => { try { return JSON.parse(localStorage.getItem('sqai-' + k)) ?? d; } catch { return d; } }, garder: (k, v) => localStorage.setItem('sqai-' + k, JSON.stringify(v)) };
const S = ouvrirSessions(), appareil = lireAppareil(), [registre, lecons] = await Promise.all(['registre', 'lecons'].map(n => fetch(`sqai/${n}.json`).then(r => r.json())));
/* Une demande faite avec une IA retirée depuis reste lisible : elle devient un copier-coller. */
const M = new Proxy(Object.fromEntries(registre.methodes.map(m => [m.id, m])), { get: (o, k) => o[k] || o.copier }), F = registre.fournisseurs, ACCUEIL = location.origin + '/';
let photos = [], source = '', aRelire = false, clics = 0, choix = null, session = null, quiz = null, lectureEnCours = 0;
addEventListener('click', e => { if (e.isTrusted && e.target.closest('button,label.bouton')) clics++; }, true);

// Un choix de dépannage ne vaut que pour un quiz ; un nouvel ordre efface l'ancien choix.
if (mem.lire('ordre') !== registre.ordre.join()) { mem.garder('ordre', registre.ordre.join()); mem.garder('preference', null); }

// --- leçon
for (const l of lecons) $('lecon').append(Object.assign(el('option', l.nom), { value: l.id }));
$('lecon').onchange = () => { const l = lecons.find(x => x.id === $('lecon').value); if (!l) return; photos = []; aRelire = false; source = l.id; $('texte').value = l.texte; $('classe').value = l.classe; $('matiere').value = l.matiere || 'autre'; $('lecture').textContent = ''; clics = 0; montrer(); };
for (const i of ['camera', 'fichiers']) $(i).onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) lirePhotos(f); };
async function lirePhotos(fichiers) {
  const n = ++lectureEnCours; photos = [...photos, ...fichiers].slice(0, 8); source = 'photo'; clics = 0; $('texte').value = ''; aRelire = true; montrer();
  const t = performance.now(), morceaux = [];
  try {
    const { lireFichier } = await import('./ocr/lecture.mjs'); let douteux = 0, mots = 0;
    for (const [k, f] of photos.entries()) { $('lecture').textContent = `Lecture sur votre appareil, page ${k + 1} sur ${photos.length}…`; const { doc } = await lireFichier(f); if (n !== lectureEnCours) return; morceaux.push(doc.texte_structure); douteux += doc.bilan.mots_incertains; mots += doc.bilan.mots; }
    $('texte').value = morceaux.join('\n\n'); $('lecture').textContent = mots ? `${photos.length > 1 ? photos.length + ' pages lues' : 'Page lue'} en ${Math.round((performance.now() - t) / 1000)} s. ${douteux ? `${douteux} ${douteux > 1 ? 'mots' : 'mot'} à vérifier sur ${mots}.` : ''}` : 'Aucun texte trouvé. Reprenez la photo de plus près.';
  } catch (e) { if (n !== lectureEnCours) return; console.error(e); $('lecture').textContent = 'La lecture sur l’appareil n’est pas disponible. Vous pouvez partager les photos ou écrire le texte.'; }
  $('relu').checked = false; montrer();
}
for (const i of ['texte', 'relu', 'nombre', 'classe']) $(i).oninput = () => montrer();

// --- choix de la méthode
const texteDemande = (m, c = 'AAAAAAAA') => demande({ texte: $('texte').value, classe: $('classe').value, nombre: +$('nombre').value, code: c, retour: ACCUEIL, photos: !!m.photos, chevrons: m.chevrons !== false, bloc: m.bloc || false, decrit: !!m.decrit });
const contexte = () => ({ appareil, essais: true, maintenant: Date.now(), comptes: mem.lire('comptes', []), preference: mem.lire('preference', null), journal: mem.lire('journal', {}), resultats: mem.lire('essais', []), lecon: { texte: !!$('texte').value.trim(), photos: photos.length, aRelire: aRelire && !$('relu').checked } });
/** Une IA mise de côté après un échec n'est plus proposée d'office, mais le parent peut toujours la reprendre. */
const enPause = x => x.raison === 'service indisponible' || x.raison === 'plusieurs échecs récents';
function montrer() {
  const t = !!$('texte').value.trim(); $('zone-texte').hidden = !t && !photos.length; $('zone-relu').hidden = !(aRelire && t); $('choix').hidden = !t && !photos.length; if ($('choix').hidden) return;
  const r = choisir(registre, contexte(), m => encoder(texteDemande(m), m.plus).length); choix = r.choisie; $('creer').hidden = !choix; $('note').textContent = '';
  if (choix) { $('creer').textContent = choix.nom || `Créer le quiz avec ${choix.f.nom}`; $('note').textContent = choix.note || choix.f.note; }
  $('bloque').textContent = choix ? '' : aRelire && !$('relu').checked && t ? 'Relisez le texte, puis cochez la case.' : 'Aucune méthode ne convient pour cette leçon.';
  $('methodes').replaceChildren(...r.classement.filter(m => m !== choix).map(m => { const b = el('button', m.nom || m.f.nom, 'methode'); b.append(el('small', (m.note || m.f.note) + (m.etat === 'essai' ? ' À tester.' : ''))); b.onclick = () => { mem.garder('preference', m.id); montrer(); $('creer').scrollIntoView({ block: 'center' }); }; return b; }), ...r.ecartees.filter(enPause).map(x => { const m = M[x.id], b = el('button', m.nom || F[m.fournisseur].nom, 'methode'); b.append(el('small', `En pause : ${x.raison}. Essayer quand même.`)); b.onclick = () => { const j = mem.lire('journal', {}); delete j.echecs?.[m.id]; delete j.indisponibles?.[m.fournisseur]; mem.garder('journal', j); mem.garder('preference', m.id); montrer(); $('creer').scrollIntoView({ block: 'center' }); }; return b; }), ...r.ecartees.filter(x => !enPause(x)).map(x => el('p', `${M[x.id].nom || F[M[x.id].fournisseur].nom} : ${x.raison}.`)));
}
for (const [id, f] of Object.entries(F)) if (registre.methodes.some(m => m.fournisseur === id && !/^partage/.test(m.canal)) && f.compte === 'requis') { const l = el('label'), c = Object.assign(el('input'), { type: 'checkbox', checked: mem.lire('comptes', []).includes(id) }); c.onchange = () => { const v = new Set(mem.lire('comptes', [])); c.checked ? v.add(id) : v.delete(id); mem.garder('comptes', [...v]); montrer(); }; l.append(c, ' ' + f.nom); $('comptes').append(l); }

$('site').checked = !!mem.lire('site', false); $('site').onchange = () => mem.garder('site', $('site').checked);
/** « Site web, pas l'appli » : passe par une page relais, voir ouvrir.mjs. */
function ouvrir(u) { if ($('site').checked) { localStorage.setItem('sqai-ouvrir', u); u = '/ouvrir.html'; } window.open(u, '_blank', 'noopener,noreferrer'); }

// --- envoi : toujours après un clic du parent, avec le nom du service sur le bouton
async function envoyer(m, s) {
  const d = demande({ texte: s.texte, classe: s.classe, nombre: s.nombre, code: s.code, retour: ACCUEIL, photos: !!m.photos, chevrons: m.chevrons !== false, bloc: m.bloc || false, decrit: !!m.decrit });
  if (m.canal === 'lien') { ouvrir(adresse(m, d)); return; }
  if (m.canal === 'coller') { const ok = await navigator.clipboard.writeText(d).then(() => true, () => false); if (!ok) { $('a-etat').textContent = 'La copie a été refusée par le navigateur.'; return; } if (m.aide) $('a-etat').textContent = m.aide; if (m.url) ouvrir(m.url); return; }
  if (m.canal === 'partage-texte') { navigator.clipboard?.writeText(d).catch(() => {}); await navigator.share({ text: d }); $('a-etat').textContent = 'Si la demande n’apparaît pas dans l’appli, collez-la : elle est déjà copiée.'; return; }
  const copie = navigator.clipboard?.writeText(d).then(() => true, () => false);
  if (m.canal === 'partage') await navigator.share({ files: photos.filter(p => p.type.startsWith('image/')), text: d });
  $('a-etat').textContent = await copie ? 'Demande copiée : collez-la dans l’IA.' : 'La copie a été refusée par le navigateur.';
}
$('creer').onclick = () => {
  const m = choix; if (!m) return; session = { code: code(), nombre: +$('nombre').value, enfant: $('enfant').value, classe: $('classe').value, matiere: $('matiere').value, texte: $('texte').value, methode: m.id, lecon: source, creee: Date.now(), clics };
  S.ajouter(session, Date.now()); attendre(); envoyer(m, session).catch(e => { $('a-etat').textContent = e.name === 'AbortError' ? 'Partage annulé.' : 'L’ouverture a échoué. Essayez une autre IA.'; });
};
function attendre() {
  const m = M[session.methode], f = F[m.fournisseur]; $('creation').hidden = $('retour').hidden = true; $('attente').hidden = false; $('a-zone').hidden = true; $('a-etat').textContent = '';
  $('a-titre').textContent = `Quiz en préparation avec ${f.nom}`; $('a-texte').textContent = `Dans ${f.nom}, ${m.canal === 'coller' ? 'collez la demande déjà copiée et envoyez-la' : m.envoi === 'auto' ? 'attendez la réponse' : 'envoyez la demande'}, puis ${m.copier ? 'copiez-la, revenez ici. Si rien ne se passe, cliquez sur « Coller la réponse »' : 'cliquez sur « Retourner sur SoccaQuiz »'}.`;
}
$('a-rouvrir').onclick = () => envoyer(M[session.methode], session).catch(() => {});
$('a-coller').onclick = async () => { let t = ''; try { t = await navigator.clipboard.readText(); } catch { /* refusé : champ visible */ } if (contientQuiz(t)) recevoir(t, 'colle'); else { $('a-zone').hidden = false; $('a-champ').focus(); } };
/** Retour sans collage : si le navigateur a déjà l'autorisation de lire le presse-papiers, la réponse copiée dans l'IA est lue au retour du parent.
 * Seulement pendant une attente, sur l'appareil, et seulement si elle porte le code de cette demande ; tout autre texte est ignoré. */
let lectureCopie = false;
async function lireCopie() {
  if (lectureCopie || $('attente').hidden || !session || document.visibilityState !== 'visible' || !document.hasFocus()) return; lectureCopie = true;
  try { if ((await navigator.permissions.query({ name: 'clipboard-read' })).state !== 'granted') return; const t = await navigator.clipboard.readText(); if (!$('attente').hidden && contientQuiz(t) && memeCode(lire(t).code, session.code)) recevoir(t, 'copie'); } catch { /* navigateur sans cette autorisation : bouton « Coller la réponse » */ } finally { lectureCopie = false; }
}
addEventListener('focus', lireCopie); document.addEventListener('visibilitychange', lireCopie);
$('a-champ').oninput = e => { if (/FIN\b/.test(e.target.value) && contientQuiz(e.target.value)) recevoir(e.target.value, 'colle'); };
function echec(type) { const m = M[session.methode]; mem.garder('journal', noter(mem.lire('journal', {}), m.id, m.fournisseur, type, Date.now())); if (mem.lire('preference') === m.id) mem.garder('preference', null); consigner({ reussi: false, etat: type }); S.abandonner(session.code); reprendre(); }
$('a-echec').onclick = () => echec('echec'); $('a-indispo').onclick = () => echec('indisponible');
/** La leçon est toujours là : aucune nouvelle photo. Le parent choisit lui-même l'IA suivante. */
function reprendre() { if (session?.texte) { $('texte').value = session.texte; $('classe').value = session.classe; $('matiere').value = session.matiere || 'autre'; $('nombre').value = session.nombre; $('enfant').value = session.enfant; source = session.lecon; } $('attente').hidden = $('retour').hidden = true; $('creation').hidden = false; montrer(); if (choix) $('bloque').textContent = `Votre leçon est conservée. Vous pouvez essayer ${choix.nom ? `« ${choix.nom} »` : choix.f.nom}.`; }

// --- retour
/** Une seule ligne par demande : un nouvel état remplace le précédent. */
function consigner(x) { const E = mem.lire('essais', []).filter(e => !e.codeAttendu || e.codeAttendu !== session.code); E.push({ date: new Date().toISOString(), methode: session.methode, lecon: session.lecon, demandees: session.nombre, secondes: Math.round((Date.now() - session.creee) / 1000), clicsSite: session.clics, os: appareil.os.valeur, navigateur: appareil.navigateur.valeur, pwa: appareil.pwa.valeur, codeAttendu: session.code, ...x }); mem.garder('essais', E.slice(-200)); journal(); }
function recevoir(entree, voie, confirme) {
  const t = Date.now(), lu = lire(entree), codeRecu = lu.code, attendue = S.derniere(t); if (confirme) lu.code = confirme; const profil = s => s.enfant === 'a' ? 'profil d’essai A' : 'profil d’essai B'; session = lu.code && S.trouver(lu.code, t) || session; const a = accepter(lu, lu.code ? S.trouver(lu.code, t) : null, t, !!confirme);
  $('creation').hidden = $('attente').hidden = true; $('retour').hidden = false; $('r-questions').replaceChildren(); $('r-note').hidden = $('r-autre').hidden = $('r-oui').hidden = true; quiz = lu.lignes?.length ? enLignes(lu) : null;
  const dire = (h, p) => { $('r-titre').textContent = h; $('r-texte').textContent = p; };
  if (a.etat === 'pret' && S.servir(session.code, t)) {
    quiz = a.texte; mem.garder('preference', null); mem.garder('journal', noter(mem.lire('journal', {}), session.methode, M[session.methode].fournisseur, 'reussi', t)); consigner({ reussi: true, etat: 'pret', voie, recues: a.nombre, ecartees: a.ecartees, surplus: a.surplus, raisons: lu.refusees.map(x => x.raison), motif: lu.motif, codeRecu: codeRecu === session.code ? 'exact' : codeRecu, caracteres: String(entree).length });
    dire(`Quiz créé : ${lu.titre}`, `${a.nombre} questions pour le ${profil(a)}.`); $('r-note').hidden = false; $('r-note').reset();
  } else if (a.etat === 'incomplet') { consigner({ reussi: false, etat: 'incomplet', voie, recues: a.recues, raisons: lu.refusees.map(x => x.raison) }); dire('Quiz incomplet', `${a.recues} questions correctes sur ${a.attendues} demandées. Rien n’a été créé.`); $('r-autre').hidden = false; }
  else if (a.etat === 'deja-servie') dire('Quiz déjà créé', 'Ce lien a déjà servi. Rien n’a été créé en double.');
  else if (a.etat === 'expiree') dire('Lien trop ancien', 'Ce quiz a été demandé il y a plus de 24 heures. Rien n’a été créé.');
  else if (a.etat === 'reduit' || a.etat === 'inconnue' && attendue && accepter({ ...lu, code: attendue.code }, attendue, t, true).etat === 'pret') { // plus court ou code mal recopié : jamais automatique
    const cible = a.etat === 'reduit' ? session : attendue, court = lu.lignes.length < cible.nombre;
    dire('À confirmer', `${a.etat === 'inconnue' ? `Le quiz « ${lu.titre} » est-il bien celui que vous attendez` : `Le quiz « ${lu.titre} »`} pour le ${profil(cible)}${a.etat === 'inconnue' ? ' ?' : ' est plus court que prévu.'}${court ? ` Il a ${lu.lignes.length} questions correctes sur ${cible.nombre} demandées.` : ''}${court && lu.motif ? ` Raison donnée par l’IA : ${lu.motif}` : ''}`);
    $('r-oui').hidden = false; $('r-autre').hidden = !court; $('r-oui').onclick = () => recevoir(entree, voie + ' confirmé', cible.code);
  } else if (a.etat === 'inconnue') dire('Quiz demandé ailleurs', 'Ce quiz n’a pas été demandé depuis cette fenêtre. Copiez-le, ouvrez SoccaQuiz là où vous l’avez demandé, puis cliquez sur « Coller la réponse ».');
  else dire('Réponse illisible', a.raison === 'plusieurs' ? 'Il y a plusieurs quiz. Copiez seulement le dernier. Rien n’a été créé.' : 'Le lien ne contient pas de quiz. Rien n’a été créé.');
  $('r-copier').hidden = !quiz || a.etat === 'incomplet'; $('r-copier').textContent = a.etat === 'inconnue' ? 'Copier le quiz' : 'Copier le quiz pour SoccaQuiz'; $('r-copier').dataset.brut = a.etat === 'inconnue' ? String(entree) : '';
  for (const l of (quiz || '').split('\n').filter(x => /^[QVSOA]\|/.test(x))) { const [s, q, ...c] = l.split('|'), li = el('li', q); li.append(el('small', s === 'Q' ? `✓ ${c[0]} · ✗ ${c.slice(1).filter(x => !x.startsWith('exp=')).join(' · ✗ ')}` : c.filter(x => x !== 'exp=').join(' · '))); $('r-questions').append(li); }
}
$('r-copier').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(b.dataset.brut || quiz); b.textContent = 'Quiz copié'; } catch { b.textContent = 'Copie refusée par le navigateur'; } };
$('r-autre').onclick = reprendre; $('r-nouveau').onclick = () => { session = null; photos = []; $('texte').value = $('lecon').value = ''; aRelire = false; $('retour').hidden = true; $('creation').hidden = false; $('lecture').textContent = ''; montrer(); };
$('r-note').onsubmit = e => { e.preventDefault(); const f = e.target, E = mem.lire('essais', []), d = E.findLast(x => x.reussi); if (!d) return; d.clicsIA = +f.clicsIA.value; d.manuel = f.manuel.checked; d.qualite = Math.max(0, 1 - f.fausses.value / d.recues); mem.garder('essais', E); f.hidden = true; journal(); };

// --- résultats
function journal() {
  const E = mem.lire('essais', []), t = el('table'), r = el('tr'); for (const h of ['IA', 'Leçon', 'Résultat', 'Questions', 'Secondes', 'Clics', 'Qualité']) r.append(el('th', h)); t.append(r);
  for (const e of E.slice(-30).reverse()) { const l = el('tr'); for (const c of [e.methode, e.lecon, e.etat, e.recues != null ? `${e.recues}/${e.demandees}` : '–', e.secondes, e.clicsIA ? e.clicsSite + e.clicsIA : `${e.clicsSite} + ?`, e.qualite != null ? Math.round(e.qualite * 100) + ' %' : '–']) l.append(el('td', c)); t.append(l); }
  $('journal').replaceChildren(E.length ? t : el('p', 'Aucun essai pour l’instant.'), ...registre.methodes.map(m => [m, mesurer(E, m.id, registre.regles)]).filter(x => x[1]).map(([m, x]) => el('p', `${m.id} : ${Math.round(x.probabilite * 100)} % de réussite sur ${x.essais} essais.`)));
}
$('appareil').textContent = `Appareil reconnu : ${appareil.os.valeur}, ${appareil.navigateur.valeur}${appareil.pwa.valeur ? ', appli installée' : ''}. Partage de photos : ${appareil.partageFichiers.valeur ? 'oui' : 'non'}.`;
$('exporter').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(JSON.stringify({ version: registre.version, essais: mem.lire('essais', []) }, null, 1)); b.textContent = 'Résultats copiés'; } catch { b.textContent = 'Copie refusée'; } };
$('effacer').onclick = () => { for (const k of ['essais', 'journal', 'preference', 'comptes', 'sessions']) localStorage.removeItem('sqai-' + k); location.reload(); };
journal(); montrer();

/** Le quiz quitte l'adresse et l'historique dès sa lecture. */
async function arrivee() {
  const h = location.hash, partage = new URLSearchParams(location.search).has('partage'); if (estRetour(h)) { history.replaceState(null, '', '/'); if (contientQuiz(h) || !(session = S.derniere(Date.now()))) { recevoir(h, 'lien'); return; } attendre(); $('a-etat').textContent = 'Le lien était vide ou illisible. Copiez la réponse de l’IA, puis cliquez sur « Coller la réponse ».'; lireCopie(); return; }
  if (partage) { history.replaceState(null, '', '/'); const c = await caches.open('sqai-partage'), r = await c.match('/partage-recu'); if (r) { const t = await r.text(); await c.delete('/partage-recu'); recevoir(t, 'partage'); return; } }
  session = S.derniere(Date.now()); if (session) attendre();
}
addEventListener('hashchange', arrivee); await arrivee();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
