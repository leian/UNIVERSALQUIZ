/* =====================================================================
   SOCCAQUIZ — CONSOLE DE L'ÉDITEUR (compte soccaquiz uniquement)
   Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
   Licence PolyForm Noncommercial 1.0.0
   ---------------------------------------------------------------------
   Un seul projet, deux déploiements (voir console/LISEZMOI.md) :
   - « Console » (accès Seulement moi) : la page de gestion, en onglets :
     Propositions, Bibliothèque, Invitations, Liens, Versions, Réglages ;
   - « Propositions » (accès Tout le monde) : reçoit seulement les quiz
     que les familles envoient avec « Proposer » (doPost). Sa page (doGet)
     ne montre rien à personne d'autre que l'éditeur.
   Les propositions sont gardées dans un Google Sheets du compte soccaquiz
   (« SoccaQuiz – Propositions ») ; « Publier » écrit le quiz dans
   docs/bibliotheque/ sur GitHub avec un jeton limité au dépôt.
   ===================================================================== */

const DEPOT = 'leian/UNIVERSALQUIZ';
const PAGES = 'https://leian.github.io/UNIVERSALQUIZ/';
const SOURCE_INVITATION = PAGES + 'invitation.html';
const OBJET = "SoccaQuiz : des quiz de révision à partir d'une photo de leçon";
const MATIERES_ = ['francais', 'maths', 'sciences', 'anglais', 'histoire', 'geographie', 'musique', 'autre'];
const CLASSES_ = ['PS', 'MS', 'GS', 'CP', 'CE1', 'CE2', 'CM1', 'CM2', '6e', '5e', '4e', '3e', '2de', '1re', 'Tle', 'adulte'];
const COLONNES_ = ['id', 'date', 'statut', 'titre', 'classe', 'matiere', 'nb', 'texte', 'version', 'publie'];

/* ---------------- accès ---------------- */
// l'éditeur seul : le compte qui ouvre la page est celui qui exécute le script
function proprietaire_() {
  let actif = '';
  try { actif = Session.getActiveUser().getEmail(); } catch (e) {}
  return !!actif && actif === Session.getEffectiveUser().getEmail();
}
function exiger_() { if (!proprietaire_()) throw new Error('Réservé à l\'éditeur de SoccaQuiz.'); }

function doGet(e) {
  // espace parent d'une famille : où en est la correction demandée avec ce code ? (seul qui a le code la lit)
  const code = e && e.parameter && e.parameter.correction;
  if (code) return ContentService.createTextOutput(JSON.stringify(correction_(String(code)))).setMimeType(ContentService.MimeType.JSON);
  const sortie = proprietaire_() ? pageHtml_()
    : '<!DOCTYPE html><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:17px system-ui;text-align:center;padding:40px;background:#fff8ef;color:#2a1f1a"><p>Cette adresse reçoit les quiz proposés depuis les sites SoccaQuiz.</p><p><a href="' + PAGES + '">Découvrir SoccaQuiz</a></p></body>';
  return HtmlService.createHtmlOutput(sortie)
    .setTitle('SoccaQuiz – Console')
    .setFaviconUrl(PAGES + 'icone.png')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* ---------------- réception d'une proposition (déploiement « Propositions », accès Tout le monde) ----------------
   Corps : JSON { type: 'proposition', titre, classe, texte, version }. Seul le texte du quiz est gardé :
   ni adresse, ni nom, ni adresse IP. */
function doPost(e) {
  const rep = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  let d = null;
  try { d = JSON.parse((e && e.postData && e.postData.contents) || ''); } catch (x) {}
  const r = recevoir_(d);
  return rep(r);
}
function recevoir_(d) {
  if (d && d.type === 'erreur') return recevoirErreur_(d);
  if (d && d.type === 'aide') return recevoirAide_(d);
  if (d && d.type === 'stat') return recevoirStat_(d);
  if (d && d.type === 'illus') return recevoirIllus_(d);
  if (!d || d.type !== 'proposition') return { erreur: 'Requête inconnue.' };
  const texte = String(d.texte || '').replace(/\r/g, '').trim();
  if (texte.length < 40 || texte.length > 30000) return { erreur: 'Quiz vide ou trop long.' };
  const lignes = texte.split('\n');
  const t = lignes.find(l => /^T\|/.test(l.trim()));
  const nb = lignes.filter(l => /^[QVSGOACXNPK]\|/.test(l.trim())).length;
  if (!t || nb < 3) return { erreur: 'Ce texte ne ressemble pas à un quiz SoccaQuiz.' };
  // garde-fous contre les envois en rafale : 20 par tranche de 10 minutes, 300 propositions en attente au plus
  const cache = CacheService.getScriptCache(), cle = 'envois-' + Math.floor(Date.now() / 6e5);
  const n = +(cache.get(cle) || 0);
  if (n >= 20) return { erreur: 'Trop d\'envois en ce moment : réessaie dans quelques minutes.' };
  cache.put(cle, String(n + 1), 900);
  const verrou = LockService.getScriptLock();
  verrou.waitLock(10000);
  try {
    const f = feuille_(), donnees = f.getDataRange().getValues();
    if (donnees.filter(r => r[2] === 'nouveau').length >= 300) return { erreur: 'Trop de propositions en attente : réessaie plus tard.' };
    // même quiz déjà reçu : on ne le garde qu'une fois
    if (donnees.some(r => String(r[7]) === texte)) return { ok: true, deja: true };
    const champs = t.trim().split('|');
    const classe = CLASSES_.indexOf(String(d.classe || '')) >= 0 ? String(d.classe) : '';
    const id = Utilities.getUuid().slice(0, 8);
    f.appendRow([id, new Date(), 'nouveau', texteCourt_(d.titre || champs[1], 100), classe, texteCourt_(champs[3], 20).toLowerCase(), nb, texte, texteCourt_(d.version, 12), '']);
    return { ok: true, id };
  } finally { verrou.releaseLock(); }
}
/* ---------------- erreurs signalées par les familles ----------------
   Corps : JSON { type: 'erreur', code, titre, classe, biblio, question, attendu, motif, remarque, texte, version }.
   code : tiré au hasard par l'espace parent ; il sert à relire la correction (doGet ?correction=). Rien d'autre
   n'identifie la famille. */
const COL_ERR_ = ['id', 'date', 'statut', 'code', 'titre', 'classe', 'biblio', 'question', 'attendu', 'motif', 'remarque', 'texte', 'version', 'correction', 'message', 'maj'];
function feuilleErreurs_() {
  const ss = feuille_().getParent();
  let sh = ss.getSheetByName('Erreurs');
  if (!sh) { sh = ss.insertSheet('Erreurs'); sh.appendRow(COL_ERR_); }
  return sh;
}
function recevoirErreur_(d) {
  const code = String(d.code || '');
  if (!/^[a-z0-9]{20,40}$/.test(code)) return { erreur: 'Code invalide.' };
  const texte = String(d.texte || '').replace(/\r/g, '').trim();
  if (texte.length < 40 || texte.length > 30000 || !/^T\|/m.test(texte)) return { erreur: 'Quiz vide ou trop long.' };
  const cache = CacheService.getScriptCache(), cle = 'envois-' + Math.floor(Date.now() / 6e5);
  const n = +(cache.get(cle) || 0);
  if (n >= 20) return { erreur: 'Trop d\'envois en ce moment : réessaie dans quelques minutes.' };
  cache.put(cle, String(n + 1), 900);
  const verrou = LockService.getScriptLock();
  verrou.waitLock(10000);
  try {
    const sh = feuilleErreurs_(), v = sh.getDataRange().getValues();
    if (v.some(r => String(r[3]) === code)) return { ok: true, deja: true };
    if (v.filter(r => r[2] === 'nouveau').length >= 300) return { erreur: 'Trop de signalements en attente : réessaie plus tard.' };
    const classe = CLASSES_.indexOf(String(d.classe || '')) >= 0 ? String(d.classe) : '';
    const biblio = /^[a-z0-9-]{1,80}$/.test(String(d.biblio || '')) ? String(d.biblio) : '';
    const motif = ['reponse', 'question', 'rappel', 'autre'].indexOf(d.motif) >= 0 ? d.motif : 'autre';
    const id = Utilities.getUuid().slice(0, 8), t = (x, m) => cellule_(texteCourt_(x, m));
    sh.appendRow([id, new Date(), 'nouveau', code, t(d.titre, 100), classe, biblio, t(d.question, 400), t(d.attendu, 300), motif, t(d.remarque, 300), cellule_(texte), t(d.version, 12), '', '', '']);
    return { ok: true };
  } finally { verrou.releaseLock(); }
}
/* ---------------- demandes d'aide des familles (onglet Aide) ----------------
   Corps : JSON { type: 'aide', email, message, origine, prenom, classe, version } envoyé par l'espace parent
   (adresse du compte Google du parent, modifiable) ou par la page d'aide de soccaquiz.fr (adresse tapée).
   Gardés : l'adresse, seulement pour répondre, et le message. La réponse part par mail depuis ce compte. */
const COL_AIDE_ = ['id', 'date', 'statut', 'email', 'origine', 'prenom', 'classe', 'version', 'message', 'reponse', 'maj'];
const EMAIL_ = /^[^\s@<>"',;:()\[\]\\]{1,64}@[a-z0-9.-]{1,190}\.[a-z]{2,24}$/i;
function feuilleAide_() {
  const ss = feuille_().getParent();
  let sh = ss.getSheetByName('Aide');
  if (!sh) { sh = ss.insertSheet('Aide'); sh.appendRow(COL_AIDE_); }
  return sh;
}
function recevoirAide_(d) {
  if (d.piege) return { ok: true };                    // champ caché rempli : un robot, on ne garde rien
  const email = String(d.email || '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL_.test(email)) return { erreur: 'Adresse mail invalide.' };
  const message = String(d.message || '').replace(/\r/g, '').trim();
  if (message.length < 10) return { erreur: 'Message trop court : décris ce qui se passe.' };
  if (message.length > 3000) return { erreur: 'Message trop long (3 000 caractères au plus).' };
  // garde-fous : 20 envois par tranche de 10 minutes pour tout le monde, 5 demandes par adresse en 6 heures
  const cache = CacheService.getScriptCache(), cle = 'envois-' + Math.floor(Date.now() / 6e5), n = +(cache.get(cle) || 0);
  if (n >= 20) return { erreur: 'Trop d\'envois en ce moment : réessaie dans quelques minutes.' };
  const cleMail = 'aide-' + Utilities.base64EncodeWebSafe(email).slice(0, 200), nm = +(cache.get(cleMail) || 0);
  if (nm >= 5) return { erreur: 'Tu as déjà envoyé plusieurs demandes : SoccaQuiz te répond dès que possible.' };
  const verrou = LockService.getScriptLock();
  verrou.waitLock(10000);
  try {
    const sh = feuilleAide_(), v = sh.getDataRange().getValues();
    if (v.some(r => nonCellule_(r[3]) === email && nonCellule_(r[8]) === message)) return { ok: true, deja: true };   // renvoi : pas compté
    if (v.filter(r => r[2] === 'nouveau').length >= 300) return { erreur: 'Trop de demandes en attente : réessaie plus tard, ou écris à soccaquiz@gmail.com.' };
    cache.put(cle, String(n + 1), 900); cache.put(cleMail, String(nm + 1), 21600);
    const origine = ['parent', 'installateur', 'aide'].indexOf(d.origine) >= 0 ? d.origine : 'aide';
    const classe = CLASSES_.indexOf(String(d.classe || '')) >= 0 ? String(d.classe) : '';
    const id = Utilities.getUuid().slice(0, 8), t = (x, m) => cellule_(texteCourt_(x, m));
    sh.appendRow([id, new Date(), 'nouveau', cellule_(email), origine, t(d.prenom, 40), classe, t(d.version, 12), cellule_(message), '', '']);
    return { ok: true };
  } finally { verrou.releaseLock(); }
}
/* ---------------- compteurs anonymes envoyés par le relais (onglet Statistiques) ----------------
   Corps : JSON { type: 'stat', evts: [{ e: 'installation'|'suppression', v: 'relais' }] }.
   (L'ancien installateur, retiré le 30 nov. 2026, envoyait aussi « maj » et « existant » : plus comptés.)
   Rien d'autre : ni identifiant, ni adresse, ni prénom (l'envoi part des serveurs de Google, pas de l'appareil). */
const COL_STAT_ = ['date', 'evenement', 'version', 'n'];
const EVTS_ = ['installation', 'suppression'];
function feuilleStats_() {
  const ss = feuille_().getParent();
  let sh = ss.getSheetByName('Statistiques');
  if (!sh) { sh = ss.insertSheet('Statistiques'); sh.appendRow(COL_STAT_); }
  return sh;
}
function recevoirStat_(d) {
  const evts = Array.isArray(d.evts) ? d.evts.slice(0, 3) : [];
  const lignes = evts.filter(x => x && EVTS_.indexOf(x.e) >= 0).map(x => [new Date(), x.e,
    /^v?[\w.\-]{1,15}$/.test(String(x.v || '')) ? String(x.v) : '', 1]);
  if (!lignes.length) return { erreur: 'Compteur inconnu.' };
  const cache = CacheService.getScriptCache(), cle = 'stats-' + Math.floor(Date.now() / 6e5), n = +(cache.get(cle) || 0);
  if (n >= 300) return { erreur: 'Trop d\'envois en ce moment.' };
  cache.put(cle, String(n + 1), 900);
  const verrou = LockService.getScriptLock();
  verrou.waitLock(10000);
  try { const sh = feuilleStats_(); lignes.forEach(l => sh.appendRow(l)); return { ok: true }; }
  finally { verrou.releaseLock(); }
}
/* ---------------- journal des ratés des questions illustrées (onglet Statistiques) ----------------
   Corps : JSON { type: 'illus', titre, classe, matiere, notions: [..15], part, cible, version }, envoyé par la page « Créer un quiz »
   quand la part de questions illustrées reste sous la cible : notions de la leçon qu'aucun schéma du catalogue n'illustre.
   Ni prénom, ni adresse, ni texte du quiz. Sert à choisir les prochains schémas à faire dessiner. */
const COL_ILLUS_ = ['date', 'titre', 'classe', 'matiere', 'notions', 'part', 'cible', 'version'];
function recevoirIllus_(d) {
  const court = (v, n) => String(v == null ? '' : v).replace(/[\r\n|]+/g, ' ').trim().slice(0, n);
  const notions = (Array.isArray(d.notions) ? d.notions : []).slice(0, 15).map(x => court(x, 60)).filter(x => x.length >= 3);
  if (!notions.length) return { erreur: 'Journal vide.' };
  const nombre = v => Math.max(0, Math.min(100, Math.round(+v || 0)));
  const ligne = [new Date(), cellule_(court(d.titre, 80)), cellule_(court(d.classe, 20)), cellule_(court(d.matiere, 40)), cellule_(notions.join(' ; ')), nombre(d.part), nombre(d.cible),
    /^v?[\w.\-]{1,15}$/.test(String(d.version || '')) ? String(d.version) : ''];
  const cache = CacheService.getScriptCache(), cle = 'illus-' + Math.floor(Date.now() / 6e5), n = +(cache.get(cle) || 0);
  if (n >= 300) return { erreur: 'Trop d\'envois en ce moment.' };
  // même leçon renvoyée (nouvel essai de création) : comptée une fois par 6 h
  const empreinte = 'illus-' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, ligne.slice(1, 5).join('|'))).slice(0, 40);
  if (cache.get(empreinte)) return { ok: true, doublon: true };
  cache.put(cle, String(n + 1), 900);
  cache.put(empreinte, '1', 21600);
  const verrou = LockService.getScriptLock();
  verrou.waitLock(10000);
  try {
    const ss = feuille_().getParent();
    let sh = ss.getSheetByName('Illustrations');
    if (!sh) { sh = ss.insertSheet('Illustrations'); sh.appendRow(COL_ILLUS_); }
    sh.appendRow(ligne);
    return { ok: true };
  } finally { verrou.releaseLock(); }
}
/* notions sans schéma les plus fréquentes (90 derniers jours), avec classes et matières où elles reviennent */
function illus_() {
  const sh = feuille_().getParent().getSheetByName('Illustrations');
  const res = { envois: 0, partMoyenne: 0, notions: [] };
  if (!sh || sh.getLastRow() < 2) return res;
  const depuis = Date.now() - 90 * 864e5, t = {};
  let somme = 0;
  sh.getRange(2, 1, sh.getLastRow() - 1, COL_ILLUS_.length).getValues().forEach(r => {
    const d = r[0] instanceof Date ? r[0] : new Date(r[0]);
    if (isNaN(d) || d.getTime() < depuis) return;
    res.envois++; somme += +r[5] || 0;
    nonCellule_(r[4]).split(' ; ').forEach(x => {
      const k = x.trim().toLowerCase(); if (!k) return;
      const e = t[k] || (t[k] = { notion: x.trim(), n: 0, classes: {}, matieres: {} });
      e.n++; if (r[2]) e.classes[nonCellule_(r[2])] = 1; if (r[3]) e.matieres[nonCellule_(r[3])] = 1;
    });
  });
  res.partMoyenne = res.envois ? Math.round(somme / res.envois) : 0;
  res.notions = Object.keys(t).map(k => t[k]).sort((a, b) => b.n - a.n).slice(0, 60)
    .map(e => ({ notion: e.notion, n: e.n, classes: Object.keys(e.classes).slice(0, 6), matieres: Object.keys(e.matieres).slice(0, 4) }));
  return res;
}
/* remise à zéro des compteurs : la feuille est ARCHIVÉE (renommée), jamais effacée ; la suivante se crée au prochain compteur */
function apiRemettreStatsAZero() {
  exiger_();
  const verrou = LockService.getScriptLock();
  verrou.waitLock(10000);
  try {
    const sh = feuille_().getParent().getSheetByName('Statistiques');
    const n = sh ? Math.max(0, sh.getLastRow() - 1) : 0;
    if (!n) return { ok: true, vide: true };
    const nom = 'Statistiques (archive du ' + Utilities.formatDate(new Date(), 'Europe/Paris', 'dd/MM/yyyy HH:mm:ss') + ')';
    sh.setName(nom);
    return { ok: true, archive: nom, n };
  } finally { verrou.releaseLock(); }
}
/* totaux et semaines (lundi) : installations et suppressions par le relais */
function stats_() {
  const sh = feuille_().getParent().getSheetByName('Statistiques');
  const t = { installation: 0, suppression: 0 }, semaines = {};
  let debut = '';
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, COL_STAT_.length).getValues().forEach(r => {
    const e = String(r[1]); if (!(e in t)) return;   // anciens « maj » / « existant » de l'installateur : ignorés
    const n = +r[3] || 1, d = r[0] instanceof Date ? r[0] : new Date(r[0]);
    t[e] += n;
    if (isNaN(d)) return;
    const iso = d.toISOString(); if (!debut || iso < debut) debut = iso;
    const lundi = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
    const k = Utilities.formatDate(lundi, 'Europe/Paris', 'yyyy-MM-dd');
    const w = semaines[k] || (semaines[k] = { semaine: k, installation: 0, suppression: 0 });
    w[e] += n;
  });
  return { totaux: t, debut, semaines: Object.keys(semaines).sort().reverse().slice(0, 12).map(k => semaines[k]) };
}
function trouverAide_(id) {
  const sh = feuilleAide_(), v = sh.getDataRange().getValues();
  const i = v.findIndex((r, k) => k > 0 && String(r[0]) === String(id));
  if (i < 1) throw new Error('Demande introuvable : recharge la page.');
  return { sh, ligne: i + 1, r: v[i] };
}
/* répondre : mail envoyé depuis ce compte (nom de l'onglet Invitations), la demande citée en dessous */
function apiRepondreAide(id, texte) {
  exiger_();
  texte = String(texte || '').replace(/\r/g, '').trim();
  if (texte.length < 2) return { erreur: 'Écris d\'abord ta réponse.' };
  if (texte.length > 5000) return { erreur: 'Réponse trop longue (5 000 caractères au plus).' };
  const a = trouverAide_(id), email = nonCellule_(a.r[3]);
  if (!EMAIL_.test(email)) return { erreur: 'Adresse de la famille invalide : réponds-lui à la main.' };
  if (MailApp.getRemainingDailyQuota() < 1) return { erreur: 'Gmail ne permet plus d\'envoi aujourd\'hui : réessaie demain.' };
  const quand = a.r[1] instanceof Date ? Utilities.formatDate(a.r[1], 'Europe/Paris', 'dd/MM/yyyy') : '';
  const cite = nonCellule_(a.r[8]).split('\n').map(l => '> ' + l).join('\n');
  const nom = PropertiesService.getUserProperties().getProperty('NOM') || 'SoccaQuiz';
  MailApp.sendEmail({ to: email, subject: 'SoccaQuiz : réponse à ta demande d\'aide', name: nom,
    body: texte + '\n\n—\nTa demande' + (quand ? ' du ' + quand : '') + ' :\n' + cite + '\n\nAide de SoccaQuiz : https://soccaquiz.fr/aide.html' });
  a.sh.getRange(a.ligne, 3).setValue('repondu');
  a.sh.getRange(a.ligne, 10, 1, 2).setValues([[cellule_(texte), new Date()]]);
  return { ok: true, email };
}
function apiAideStatut(id, statut) {
  exiger_();
  if (['nouveau', 'classe'].indexOf(statut) < 0) return { erreur: 'Statut inconnu.' };
  const a = trouverAide_(id);
  a.sh.getRange(a.ligne, 3).setValue(statut);
  return { ok: true };
}
function apiSupprimerAide(id) {
  exiger_();
  const a = trouverAide_(id);
  a.sh.deleteRow(a.ligne);
  return { ok: true };
}
function cellule_(v) { v = String(v == null ? '' : v); return /^[=+\-@]/.test(v) && !/^-?\d/.test(v) ? "'" + v : v; }
const nonCellule_ = v => String(v == null ? '' : v).replace(/^'(?=[=+\-@])/, '');
function correction_(code) {
  if (!/^[a-z0-9]{20,40}$/.test(code)) return { statut: 'inconnu' };
  const sh = feuille_().getParent().getSheetByName('Erreurs');
  if (!sh) return { statut: 'inconnu' };
  const r = sh.getDataRange().getValues().find(x => String(x[3]) === code);
  if (!r) return { statut: 'inconnu' };
  const statut = String(r[2]);
  if (statut === 'corrige') return { statut, texte: nonCellule_(r[13]), message: nonCellule_(r[14]) };
  if (statut === 'sans-erreur') return { statut, message: nonCellule_(r[14]) };
  return { statut: 'attente' };
}
function trouverErreur_(id) {
  const sh = feuilleErreurs_(), v = sh.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === String(id)) return { sh, i: i + 1, r: v[i] };
  return null;
}
/* d = { texte, message, pourTous } : la correction est renvoyée à la famille ; quiz de la bibliothèque et pourTous :
   corrigé aussi dans la bibliothèque (nouvelle version proposée à toutes les familles qui l'ont) */
function apiCorrigerErreur(id, d) {
  exiger_();
  d = d || {};
  const l = trouverErreur_(id); if (!l) return { erreur: 'Signalement introuvable.' };
  const texte = String(d.texte || '').replace(/\r/g, '').trim() + '\n';
  const nb = texte.split('\n').filter(x => /^[QVSGOACXNPK]\|/.test(x.trim())).length;
  if (!/^T\|/m.test(texte) || nb < 3) return { erreur: 'Le texte doit contenir une ligne T| et au moins 3 questions.' };
  let biblio = '';
  if (d.pourTous && l.r[6]) {
    if (!PropertiesService.getScriptProperties().getProperty('GITHUB_JETON')) return { erreur: 'Ajoute d\'abord le jeton GitHub (onglet Réglages), ou décoche « pour toutes les familles ».' };
    const id2 = String(l.r[6]), { index, sha } = lireIndex_(), k = index.quiz.findIndex(q => q.id === id2);
    if (k < 0) return { erreur: 'Ce quiz n\'est plus dans la bibliothèque : décoche « pour toutes les familles ».' };
    const f = lireFichier_('docs/bibliotheque/' + id2 + '.txt');
    ecrireFichier_('docs/bibliotheque/' + id2 + '.txt', texte, f && f.sha, 'Bibliothèque : correction de ' + index.quiz[k].titre);
    index.quiz[k].nb = nb; index.quiz[k].v = (+index.quiz[k].v || 1) + 1;
    index.quiz[k].corrige = Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd');
    ecrireFichier_('docs/bibliotheque/index.json', jsonJoli_(index), sha, 'Bibliothèque : correction de ' + index.quiz[k].titre);
    biblio = id2;
  }
  l.sh.getRange(l.i, 3).setValue('corrige');
  l.sh.getRange(l.i, 14).setValue(cellule_(texte));
  l.sh.getRange(l.i, 15).setValue(cellule_(texteCourt_(d.message, 400)));
  l.sh.getRange(l.i, 16).setValue(new Date());
  return { ok: true, biblio };
}
function apiSansErreur(id, message) {
  exiger_();
  const l = trouverErreur_(id); if (!l) return { erreur: 'Signalement introuvable.' };
  l.sh.getRange(l.i, 3).setValue('sans-erreur');
  l.sh.getRange(l.i, 15).setValue(cellule_(texteCourt_(message, 400)));
  l.sh.getRange(l.i, 16).setValue(new Date());
  return { ok: true };
}
function apiRouvrirErreur(id) {
  exiger_();
  const l = trouverErreur_(id); if (!l) return { erreur: 'Signalement introuvable.' };
  l.sh.getRange(l.i, 3).setValue('nouveau');
  return { ok: true };
}
function apiSupprimerErreur(id) {
  exiger_();
  const l = trouverErreur_(id); if (!l) return { erreur: 'Signalement introuvable.' };
  l.sh.deleteRow(l.i);
  return { ok: true };
}

const texteCourt_ = (v, n) => String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim().slice(0, n);

function feuille_() {
  const p = PropertiesService.getScriptProperties();
  let ss = null;
  const id = p.getProperty('PROPOSITIONS');
  if (id) try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; }
  if (!ss) {
    ss = SpreadsheetApp.create('SoccaQuiz – Propositions');
    p.setProperty('PROPOSITIONS', ss.getId());
    ss.getSheets()[0].appendRow(COLONNES_);
  }
  return ss.getSheets()[0];
}

/* ---------------- état de la console ---------------- */
/* filtre parental : même bloc que src/Code.gs (recopié tel quel, vérifié par tests/filtre-parental.test.mjs) */
/*FILTRE-DEBUT*/
/* Filtre parental (Yan, 17 déc. 2026) : relit, sans IA, tout le texte d'un quiz créé ou corrigé avant qu'un élève le voie.
   - bloquant : insultes, mots sexuels crus, injures racistes. Aucun usage scolaire : le quiz est refusé, le parent corrige.
   - avertissement : sujets sensibles qui ont leur place dans une leçon (prévention, histoire, SVT, littérature) et adresses web.
     Le quiz est créé, le parent est prévenu en tête du résultat. Les mots du corps humain (SVT) ne sont jamais signalés.
   Texte comparé en minuscules, sans accents, chiffres déguisés remis en lettres (p0rn0), lettres répétées réduites (puuute).
   Champs ignorés : svg et fig (dessins, adresses de la bibliothèque d'illustrations). */
const FILTRE_BLOQUANT_ = [
  ['insulte', /(?<![a-z])(encul(e|es|ee|ees|er|eur|eurs)|niqu(e|er|ez) ta|fils de pute|putes?|salop(e|es|ard|ards)?|connard(e|es|s)?|connasses?|pedes?|tafiole?s?)(?![a-z])/],
  ['insulte', /(?<![a-z])(fuck\w*|motherfuck\w*|cunts?|bitch(es)?|whores?|sluts?|faggots?|wankers?)(?![a-z])/],
  ['injure raciste', /(?<![a-z])(bougnoules?|youpins?|nigg(er|a|ers|as)|sale (arabe|noir|juif|negre|race|bougnoule|blanc)s?)(?![a-z])/],
  ['sexuel cru', /(?<![a-z])(branlettes?|branl(er|e|es|ent)|partouzes?|suce ma|bukkake|gangbang|baisable|nichons?)(?![a-z])/]
];
const FILTRE_AVERTIR_ = [
  ['gros mot', /(?<![a-z])(merde(s|ux|use)?|putain|chi(er|ant|ante|ants|antes)|emmerd\w*|couilles?|connes?|ntm|fdp|batards?|bastards?|shit|bullshit)(?![a-z])/],
  ['sexualité', /(?<![a-z])(porno\w*|sodomi\w*|fellations?|masturb\w*|orgasm\w*|prostitu\w*|viol(s|e|ee|es|ees|er|eur|eurs|ent)?|pedophil\w*|incest\w*|sexy)(?![a-z])/],
  ['violence', /(?<![a-z])(suicid\w*|egorg\w*|decapit\w*|tortur\w*|automutil\w*|scarifi\w*)(?![a-z])/],
  ['drogue', /(?<![a-z])(drogu(e|es|er|ee|es)|cannabis|cocaine|ecstasy|mdma|lsd|ketamine|methamphetamine|overdoses?)(?![a-z])/],
  ['propos haineux', /(?<![a-z])(negres?|negresses?|mort aux|races? inferieures?)(?![a-z])/],
  ['adresse web', /(https?:\/\/|(?<![a-z])www\.|(?<![a-z0-9-])[a-z0-9-]{2,}\.(com|net|org|io|xyz|ru|info|biz|gg|tk|fr)(?![a-z]))/]
];
const FILTRE_SURS_ = /(https?:\/\/)?(www\.)?(leian\.github\.io|soccaquiz\.fr|app\.soccaquiz\.fr|w3\.org)\S*/g;
function filtreNormaliser_(s) {
  const leet = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's' };
  return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘`]/g, "'")
    .replace(FILTRE_SURS_, ' ')
    .replace(/[a-z0-9@$]+/g, m => /[a-z]/.test(m) && /[0-9@$]/.test(m) && !/^\d+[a-z]{1,3}\d*$/.test(m) ? m.replace(/[0-9@$]/g, c => leet[c]) : m)
    .replace(/([a-z])\1{2,}/g, '$1');
}
function filtreTextes_(v, out, cle) {
  if (cle === 'svg' || cle === 'fig') return out;
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach(x => filtreTextes_(x, out));
  else if (v && typeof v === 'object') Object.keys(v).forEach(k => filtreTextes_(v[k], out, k));
  return out;
}
/* → { bloquants: [...], avertissements: [...] } ; chaque constat : { n (0 = titre ou « À retenir »), categorie, mot, extrait } */
function filtreParental_(questions, titre, memo) {
  const res = { bloquants: [], avertissements: [] }, vus = new Set();
  const examiner = (n, textes) => textes.forEach(t => {
    const norm = filtreNormaliser_(t);
    [[FILTRE_BLOQUANT_, res.bloquants], [FILTRE_AVERTIR_, res.avertissements]].forEach(([liste, dest]) => liste.forEach(([categorie, re]) => {
      const m = norm.match(re);
      if (!m) return;
      const cle = n + '|' + categorie;
      if (vus.has(cle) || dest.length >= 20) return;
      vus.add(cle);
      dest.push({ n, categorie, mot: m[0].trim().slice(0, 40), extrait: String(t).replace(/\s+/g, ' ').trim().slice(0, 100) });
    }));
  });
  examiner(0, filtreTextes_([titre || '', memo || []], []));
  (questions || []).forEach((q, i) => examiner(i + 1, filtreTextes_(q, [])));
  return res;
}
/* texte en lignes (console : propositions pour la bibliothèque) : chaque ligne de question compte comme une question */
function filtreLignes_(texte) {
  const qs = [], autres = [];
  String(texte || '').split('\n').forEach(l => { l = l.trim(); if (/^[A-Z]\|/.test(l) && !/^[TMF]\|/.test(l)) qs.push({ t: l }); else if (l) autres.push(l); });
  return filtreParental_(qs, '', autres);
}
/* résumé court gardé avec les métadonnées d'un quiz enregistré (espace parent, onglet Quiz) : 6 constats au plus */
function filtreResume_(r) {
  const tous = r.bloquants.map(c => [c, 1]).concat(r.avertissements.map(c => [c, 0]));
  return tous.length ? tous.slice(0, 6).map(([c, b]) => ({ n: c.n, c: c.categorie, b, x: c.extrait.slice(0, 80) })) : null;
}
function filtreRefus_(b) {
  const ou = c => c.n ? 'question ' + c.n : 'titre ou « À retenir »';
  return 'Ce quiz contient des mots inappropriés pour des élèves (' + b.slice(0, 3).map(c => c.categorie + ' : « ' + c.mot + ' », ' + ou(c)).join(' ; ') +
    (b.length > 3 ? ' ; et ' + (b.length - 3) + ' autre(s)' : '') + '). Il n’a pas été enregistré. Corrigez ou supprimez ces lignes dans le texte de l’IA, puis recommencez.';
}
/*FILTRE-FIN*/

function apiEtat() {
  exiger_();
  const p = PropertiesService.getScriptProperties(), u = PropertiesService.getUserProperties();
  const lignes = feuille_().getDataRange().getValues().slice(1).filter(r => r[0]);
  const props = lignes.map(r => ({ id: String(r[0]), date: r[1] instanceof Date ? r[1].toISOString() : String(r[1]), statut: String(r[2]), titre: String(r[3]), classe: String(r[4]), matiere: String(r[5]), nb: +r[6] || 0, texte: String(r[7]), version: String(r[8]), publie: String(r[9] || ''), filtre: filtreLignes_(r[7]) }))
    .sort((a, b) => b.date.localeCompare(a.date));
  let quota = null; try { quota = MailApp.getRemainingDailyQuota(); } catch (e) {}
  // quiz retirés de la bibliothèque (pour les signaler sur les propositions publiées)
  let retires = []; try { if (p.getProperty('GITHUB_JETON')) retires = lireIndex_().index.retires || []; } catch (e) {}
  let erreurs = [];
  try {
    const sh = feuille_().getParent().getSheetByName('Erreurs');
    if (sh && sh.getLastRow() > 1) erreurs = sh.getRange(2, 1, sh.getLastRow() - 1, COL_ERR_.length).getValues().filter(r => r[0]).map(r => COL_ERR_.reduce((o, c, i) => {
      o[c] = r[i] instanceof Date ? r[i].toISOString() : nonCellule_(r[i]); return o; }, {})).sort((a, b) => b.date.localeCompare(a.date));
  } catch (e) {}
  let aide = [];
  try {
    const sh = feuille_().getParent().getSheetByName('Aide');
    if (sh && sh.getLastRow() > 1) aide = sh.getRange(2, 1, sh.getLastRow() - 1, COL_AIDE_.length).getValues().filter(r => r[0]).map(r => COL_AIDE_.reduce((o, c, i) => {
      o[c] = r[i] instanceof Date ? r[i].toISOString() : nonCellule_(r[i]); return o; }, {})).sort((a, b) => b.date.localeCompare(a.date));
  } catch (e) {}
  let stats = null; try { stats = stats_(); } catch (e) {}
  let illus = null; try { illus = illus_(); } catch (e) {}
  let projetConsole = ''; try { projetConsole = lienProjetId_(ScriptApp.getScriptId()); } catch (e) {}
  return {
    propositions: props, retires, erreurs, aide, stats, illus,
    projetConsole,
    jeton: !!p.getProperty('GITHUB_JETON'), jetonRelais: !!p.getProperty('RELAIS_JETON'),
    urlPropositions: p.getProperty('URL_PROPOSITIONS') || '',
    feuille: p.getProperty('PROPOSITIONS') ? 'https:\/\/docs.google.com/spreadsheets/d/' + p.getProperty('PROPOSITIONS') : '',
    quota, signature: u.getProperty('SIGNATURE') || '', nom: u.getProperty('NOM') || '',
    matieres: MATIERES_, classes: CLASSES_
  };
}

function trouverLigne_(id) {
  const f = feuille_(), v = f.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === String(id)) return { f, i: i + 1, r: v[i] };
  return null;
}
function apiStatut(id, statut) {
  exiger_();
  if (['nouveau', 'refuse'].indexOf(statut) < 0) return { erreur: 'Statut inconnu.' };
  const l = trouverLigne_(id); if (!l) return { erreur: 'Proposition introuvable.' };
  l.f.getRange(l.i, 3).setValue(statut);
  return { ok: true };
}
function apiSupprimerProposition(id) {
  exiger_();
  const l = trouverLigne_(id); if (!l) return { erreur: 'Proposition introuvable.' };
  l.f.deleteRow(l.i);
  return { ok: true };
}
/* plusieurs propositions d'un coup (bouton « Tout supprimer » d'une rubrique) : lignes effacées du bas vers le haut */
function apiSupprimerPropositions(ids) {
  exiger_();
  const voulu = {}; (Array.isArray(ids) ? ids : []).forEach(id => { voulu[String(id)] = true; });
  const verrou = LockService.getScriptLock();
  verrou.waitLock(10000);
  try {
    const f = feuille_(), v = f.getDataRange().getValues();
    let n = 0;
    for (let i = v.length - 1; i >= 1; i--) if (voulu[String(v[i][0])]) { f.deleteRow(i + 1); n++; }
    return { ok: true, n };
  } finally { verrou.releaseLock(); }
}

/* ---------------- GitHub : lire et écrire docs/bibliotheque ---------------- */
function github_(methode, chemin, corps) {
  const jeton = PropertiesService.getScriptProperties().getProperty('GITHUB_JETON');
  const o = { method: methode, muteHttpExceptions: true, headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'SoccaQuiz-console', 'X-GitHub-Api-Version': '2022-11-28' } };
  if (jeton) o.headers.Authorization = 'Bearer ' + jeton;
  if (corps) { o.contentType = 'application/json'; o.payload = JSON.stringify(corps); }
  const r = UrlFetchApp.fetch('https:\/\/api.github.com/repos/' + DEPOT + chemin, o);
  const code = r.getResponseCode();
  let j = null; try { j = JSON.parse(r.getContentText() || 'null'); } catch (e) {}
  if (code === 401) throw new Error('Le jeton GitHub est refusé ou a expiré : crée-en un nouveau (onglet Réglages).');
  if (code === 403 && methode !== 'get') throw new Error('Le jeton GitHub n\'a pas le droit d\'écrire dans le dépôt (permission « Contents : Read and write »).');
  return { code, j };
}
function lireFichier_(chemin) {
  const r = github_('get', '/contents/' + chemin + '?ref=main');
  if (r.code === 404) return null;
  if (r.code !== 200 || !r.j) throw new Error('GitHub ne répond pas (erreur ' + r.code + ').');
  return { sha: r.j.sha, texte: Utilities.newBlob(Utilities.base64Decode(String(r.j.content).replace(/\s/g, ''))).getDataAsString('UTF-8') };
}
function ecrireFichier_(chemin, texte, sha, message) {
  const corps = { message, content: Utilities.base64Encode(texte, Utilities.Charset.UTF_8), branch: 'main' };
  if (sha) corps.sha = sha;
  const r = github_('put', '/contents/' + chemin, corps);
  if (r.code !== 200 && r.code !== 201) throw new Error('Écriture sur GitHub impossible (erreur ' + r.code + (r.j && r.j.message ? ' : ' + r.j.message : '') + ').');
}
function lireIndex_() {
  const f = lireFichier_('docs/bibliotheque/index.json');
  const index = f ? JSON.parse(f.texte) : { version: 1, quiz: [] };
  if (!Array.isArray(index.quiz)) index.quiz = [];
  return { index, sha: f && f.sha };
}
function jsonJoli_(o) { return JSON.stringify(o, null, 2) + '\n'; }

function apiBibliotheque() {
  exiger_();
  const i = lireIndex_().index;
  return { ok: true, quiz: i.quiz, retires: Array.isArray(i.retires) ? i.retires : [] };
}

/* ---------------- Saisons composées : mascotte + accessoires (outils/saisons.py, .github/workflows/saisons.yml) ---------------- */
const DOS_ACC_ = 'docs/themes/accessoires-saison/';
function apiSaisonsDonnees() {
  exiger_();
  const lireJ = function (n, d) { const f = lireFichier_(DOS_ACC_ + n); return { j: f ? JSON.parse(f.texte) : d, sha: f && f.sha }; };
  const liste = github_('get', '/contents/' + DOS_ACC_.replace(/\/$/, '') + '?ref=main');
  const dispo = liste.code === 200 && Array.isArray(liste.j) ? liste.j.filter(function (x) { return /\.png$/.test(x.name); }).map(function (x) { return x.name.replace(/\.png$/, ''); }) : [];
  return { ok: true, catalogue: lireJ('catalogue.json', { accessoires: [] }).j, auto: lireJ('auto.json', {}).j, reglages: lireJ('reglages.json', {}).j, dispo: dispo, forcee: (function () { const f = lireFichier_('src/Code.gs'), m = f && f.texte.match(RE_SAISON_ED_); return m ? m[1] : ''; })(), jeton: !!PropertiesService.getScriptProperties().getProperty('GITHUB_JETON') };
}
/* saison forcée pour toutes les familles : ligne « const SAISON_EDITEUR_ = '…'; » de src/Code.gs (le relais se republie au push) */
const RE_SAISON_ED_ = /const SAISON_EDITEUR_ = '([a-z]*)';/;
function apiSaisonForcer(s) {
  exiger_();
  if (!PropertiesService.getScriptProperties().getProperty('GITHUB_JETON')) return { erreur: 'Ajoute d\'abord le jeton GitHub (onglet Réglages).' };
  if (['', 'aucune', 'noel', 'hiver', 'paques', 'printemps', 'ete', 'rentree', 'automne', 'halloween'].indexOf(s) < 0) return { erreur: 'Saison inconnue.' };
  const f = lireFichier_('src/Code.gs');
  if (!f || !RE_SAISON_ED_.test(f.texte)) return { erreur: 'Ligne SAISON_EDITEUR_ introuvable dans src/Code.gs.' };
  if (f.texte.match(RE_SAISON_ED_)[1] === s) return { ok: true, forcee: s };
  ecrireFichier_('src/Code.gs', f.texte.replace(RE_SAISON_ED_, "const SAISON_EDITEUR_ = '" + s + "';"), f.sha, 'Console : saison ' + (s === '' ? 'selon la date' : s === 'aucune' ? 'coupée' : 'forcée (' + s + ')') + ' pour toutes les familles');
  return { ok: true, forcee: s };
}
/* cle = '<thème>-<allure>/<pose>' ; places = { id: [cx, cy, largeur, rotation] } (null = tout redevient automatique) */
function apiSaisonsEnregistrer(cle, places) {
  exiger_();
  if (!PropertiesService.getScriptProperties().getProperty('GITHUB_JETON')) return { erreur: 'Ajoute d\'abord le jeton GitHub (onglet Réglages).' };
  /* cle seule + places, ou { cle: places, … } pour enregistrer plusieurs images en une fois (un seul commit) */
  const lot = typeof cle === 'object' && cle ? cle : {}; if (typeof cle === 'string') lot[cle] = places;
  const cles = Object.keys(lot);
  if (!cles.length || cles.some(function (k) { return !/^[a-z-]+-[fm]\/(accueil|bravo|encouragement|reflexion)$/.test(k); })) return { erreur: 'Mascotte inconnue.' };
  const f = lireFichier_(DOS_ACC_ + 'reglages.json'), reg = f ? JSON.parse(f.texte) : {};
  cles.forEach(function (k) {
    const propre = {};
    Object.keys(lot[k] || {}).forEach(function (id) {
      const p = lot[k][id];
      if (/^[a-z-]{2,30}$/.test(id) && Array.isArray(p) && p.length === 4 && p.every(function (v) { return typeof v === 'number' && isFinite(v) && Math.abs(v) < 2000; })) propre[id] = p.map(function (v) { return Math.round(v); });
    });
    if (Object.keys(propre).length) reg[k] = propre; else delete reg[k];
  });
  ecrireFichier_(DOS_ACC_ + 'reglages.json', jsonJoli_(reg), f && f.sha, 'Saisons : placement corrigé (' + cles.join(', ') + ')');
  return { ok: true, reglages: reg };
}

/* d = { id, titre, matiere, classes: [], icone, description, texte, proposition, remplacer } */
function apiPublier(d) {
  exiger_();
  d = d || {};
  if (!PropertiesService.getScriptProperties().getProperty('GITHUB_JETON')) return { erreur: 'Ajoute d\'abord le jeton GitHub (onglet Réglages).' };
  const id = String(d.id || '').trim();
  if (!/^[a-z0-9-]{3,80}$/.test(id)) return { erreur: 'Identifiant : 3 à 80 caractères, minuscules, chiffres et tirets seulement.' };
  const texte = String(d.texte || '').replace(/\r/g, '').trim() + '\n';
  const nb = texte.split('\n').filter(l => /^[QVSGOACXNPK]\|/.test(l.trim())).length;
  if (!/^T\|/m.test(texte) || nb < 3) return { erreur: 'Le texte doit contenir une ligne T| et au moins 3 questions.' };
  const fp = filtreLignes_(texte);   // filtre parental : jamais de mot inapproprié dans la bibliothèque de toutes les familles
  if (fp.bloquants.length) return { erreur: 'Filtre parental : ' + fp.bloquants.slice(0, 3).map(c => c.categorie + ' « ' + c.mot + ' »' + (c.n ? ' (question ' + c.n + ')' : '')).join(', ') + '. Corrige le texte avant de publier.' };
  const titre = texteCourt_(d.titre, 100); if (!titre) return { erreur: 'Donne un titre.' };
  const matiere = MATIERES_.indexOf(d.matiere) >= 0 ? d.matiere : 'autre';
  const classes = (Array.isArray(d.classes) ? d.classes : []).filter(c => CLASSES_.indexOf(c) >= 0);
  if (!classes.length) return { erreur: 'Coche au moins une classe.' };

  const { index, sha } = lireIndex_();
  const deja = index.quiz.findIndex(q => q.id === id);
  if (deja >= 0 && !d.remplacer) return { erreur: 'Un quiz porte déjà l\'identifiant « ' + id + ' ». Change-le, ou coche « Remplacer ».', existe: true };
  const fichier = lireFichier_('docs/bibliotheque/' + id + '.txt');
  ecrireFichier_('docs/bibliotheque/' + id + '.txt', texte, fichier && fichier.sha, 'Bibliothèque : ' + titre);
  const entree = { id, titre, matiere, classes, nb, icone: texteCourt_(d.icone, 16), description: texteCourt_(d.description, 200), ajoute: Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd') };
  if (!entree.icone) delete entree.icone;
  if (!entree.description) delete entree.description;
  if (deja >= 0) entree.v = (+index.quiz[deja].v || 1) + 1;         // remplacé : les familles qui l'ont voient « Mettre à jour »
  if (deja >= 0) index.quiz[deja] = entree; else index.quiz.unshift(entree);
  if (Array.isArray(index.retires)) index.retires = index.retires.filter(x => x && x.id !== id);   // republié : plus « retiré »
  ecrireFichier_('docs/bibliotheque/index.json', jsonJoli_(index), sha, 'Bibliothèque : ' + (deja >= 0 ? 'mise à jour de ' : 'ajout de ') + titre);
  if (d.proposition) {
    const l = trouverLigne_(d.proposition);
    if (l) { l.f.getRange(l.i, 3).setValue('publie'); l.f.getRange(l.i, 10).setValue(id); }
  }
  return { ok: true, id, nb };
}

function apiRetirer(id, raison) {
  exiger_();
  const { index, sha } = lireIndex_();
  const i = index.quiz.findIndex(q => q.id === id);
  if (i < 0) return { erreur: 'Ce quiz n\'est plus dans la bibliothèque.' };
  const titre = index.quiz[i].titre;
  // les familles qui l'ont ajouté voient « Retiré de la bibliothèque » (et la raison) dans leur onglet Quiz
  // l'entrée complète est gardée : « Réintégrer » remet le quiz tel quel
  index.retires = (Array.isArray(index.retires) ? index.retires : []).filter(x => x && x.id !== id)
    .concat({ id, titre, date: Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd'), raison: String(raison || '').replace(/[<>]/g, '').trim().slice(0, 200), entree: index.quiz[i] }).slice(-200);
  index.quiz.splice(i, 1);
  // le fichier .txt reste : les familles qui l'ont déjà ajouté gardent leur copie, et il peut être republié
  ecrireFichier_('docs/bibliotheque/index.json', jsonJoli_(index), sha, 'Bibliothèque : retrait de ' + titre);
  return { ok: true };
}

/* « Tout retirer » : même chose que apiRetirer pour plusieurs quiz, en un seul commit */
function apiRetirerPlusieurs(ids, raison) {
  exiger_();
  const { index, sha } = lireIndex_(), voulu = (Array.isArray(ids) ? ids : []).map(String);
  const jour = Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd'), r = String(raison || '').replace(/[<>]/g, '').trim().slice(0, 200);
  const partis = index.quiz.filter(q => voulu.indexOf(q.id) >= 0);
  if (!partis.length) return { erreur: 'Aucun de ces quiz n\'est encore dans la bibliothèque.' };
  index.retires = (Array.isArray(index.retires) ? index.retires : []).filter(x => x && voulu.indexOf(x.id) < 0)
    .concat(partis.map(q => ({ id: q.id, titre: q.titre, date: jour, raison: r, entree: q }))).slice(-200);
  index.quiz = index.quiz.filter(q => voulu.indexOf(q.id) < 0);
  ecrireFichier_('docs/bibliotheque/index.json', jsonJoli_(index), sha, 'Bibliothèque : retrait de ' + partis.length + ' quiz');
  return { ok: true, n: partis.length };
}
/* supprimer de la liste des retirés (un ou tous) : plus de « Réintégrer » ni de mention « Retiré » chez les familles ;
   le fichier .txt reste sur GitHub (copies des familles, « Corriger et republier » d'un quiz collé) */
function apiOublierRetires(ids) {
  exiger_();
  const { index, sha } = lireIndex_(), voulu = (Array.isArray(ids) ? ids : []).map(String);
  const avant = Array.isArray(index.retires) ? index.retires : [];
  index.retires = avant.filter(x => x && voulu.indexOf(x.id) < 0);
  const n = avant.length - index.retires.length;
  if (!n) return { ok: true, n: 0 };
  ecrireFichier_('docs/bibliotheque/index.json', jsonJoli_(index), sha, 'Bibliothèque : ' + n + ' retiré(s) supprimé(s) de la liste');
  return { ok: true, n };
}

function apiReintegrer(id) {
  exiger_();
  const { index, sha } = lireIndex_();
  const r = (Array.isArray(index.retires) ? index.retires : []).filter(x => x && x.id === id)[0];
  if (!r) return { erreur: 'Ce quiz n\'est plus dans la liste des retirés.' };
  if (!r.entree || !r.entree.id) return { erreur: 'Retiré avant cette version de la console : utilise « Corriger et republier ».' };
  if (!lireFichier_('docs/bibliotheque/' + id + '.txt')) return { erreur: 'Le fichier du quiz n\'existe plus sur GitHub.' };
  index.quiz = index.quiz.filter(q => q.id !== id);
  index.quiz.unshift(r.entree);
  index.retires = index.retires.filter(x => x && x.id !== id);
  ecrireFichier_('docs/bibliotheque/index.json', jsonJoli_(index), sha, 'Bibliothèque : réintégration de ' + (r.entree.titre || id));
  return { ok: true };
}

function apiTexteBibliotheque(id) {
  exiger_();
  if (!/^[a-z0-9-]{1,80}$/.test(String(id))) return { erreur: 'Identifiant invalide.' };
  const f = lireFichier_('docs/bibliotheque/' + id + '.txt');
  return f ? { ok: true, texte: f.texte } : { erreur: 'Fichier introuvable.' };
}

/* ---------------- réglages ---------------- */
function apiJeton(jeton) {
  exiger_();
  const p = PropertiesService.getScriptProperties();
  jeton = String(jeton || '').trim();
  if (!jeton) { p.deleteProperty('GITHUB_JETON'); return { ok: true, jeton: false }; }
  if (!/^(github_pat_|ghp_)[\w]{20,}$/.test(jeton)) return { erreur: 'Ce n\'est pas un jeton GitHub (il commence par github_pat_).' };
  const avant = p.getProperty('GITHUB_JETON');
  p.setProperty('GITHUB_JETON', jeton);
  try {
    const r = github_('get', '');
    if (r.code !== 200 || !r.j) throw new Error('Le jeton ne donne pas accès au dépôt ' + DEPOT + '.');
    if (r.j.permissions && r.j.permissions.push === false) throw new Error('Le jeton peut lire le dépôt mais pas y écrire : donne-lui « Contents : Read and write ».');
    return { ok: true, jeton: true };
  } catch (e) {
    if (avant) p.setProperty('GITHUB_JETON', avant); else p.deleteProperty('GITHUB_JETON');
    return { erreur: String(e.message || e) };
  }
}

/* ---------------- bilan du relais (nouvelle installation) ----------------
   Totaux calculés par le relais sur sa base D1 : familles inscrites, inscriptions par semaine, familles actives
   (au moins une écriture : partie jouée ou réglage) sur 7 et 30 jours. Aucun identifiant, aucune donnée de famille.
   Le jeton (propriété RELAIS_JETON) est le même que le secret JETON_CONSOLE du Worker « soccaquiz-relais ». */
const RELAIS_ = 'https:\/\/soccaquiz-relais.soccaquiz.workers.dev';
function lireBilan_(jeton) {
  const r = UrlFetchApp.fetch(RELAIS_ + '/bilan', { headers: { Authorization: 'Bearer ' + jeton }, muteHttpExceptions: true });
  let j = null; try { j = JSON.parse(r.getContentText()); } catch (e) {}
  if (r.getResponseCode() !== 200 || !j || !j.ok) return null;
  const pf = j.parFamille && typeof j.parFamille === 'object' ? j.parFamille : {};
  return { familles: +j.familles || 0, enfants: Math.max(0, +j.enfants || 0), parFamille: ['1', '2', '3', '4+'].map(k => ({ k, n: Math.max(0, +pf[k] || 0) })), actives7: +j.actives7 || 0, actives30: +j.actives30 || 0,
    semaines: (Array.isArray(j.semaines) ? j.semaines : []).filter(w => w && /^\d{4}-\d{2}-\d{2}$/.test(w.semaine)).slice(0, 12).map(w => ({ semaine: w.semaine, n: +w.n || 0 })),
    drive: driveDuBilan_(j.drive) };
}
/* appels à l'API Google Drive comptés par le relais (toutes familles) : par jour (heure de Paris) et pointe par minute sur 24 h */
function driveDuBilan_(d) {
  d = d || {};
  const jours = (Array.isArray(d.jours) ? d.jours : []).filter(x => x && /^\d{4}-\d{2}-\d{2}$/.test(x.jour)).slice(0, 30)
    .map(x => ({ jour: x.jour, appels: +x.appels || 0, refus: +x.refus || 0, erreurs: +x.erreurs || 0 }));
  const total = jours.reduce((a, x) => a + x.appels, 0);
  return { jours, total30: total, moyenne: jours.length ? Math.round(total / jours.length) : 0, maxJour: jours.reduce((a, x) => Math.max(a, x.appels), 0),
    quota30: jours.reduce((a, x) => a + x.refus, 0), erreurs30: jours.reduce((a, x) => a + x.erreurs, 0),
    pointeMinute: +d.pointeMinute || 0, pointeA: /^\d{4}-\d{2}-\d{2}T/.test(String(d.pointeA || '')) ? String(d.pointeA) : '' };
}
/* Diagnostic, à exécuter depuis l'éditeur (▷ Exécuter) : exige toutes les autorisations du manifeste (Google ne redemande
   pas tout seul un accès ajouté après coup) et écrit dans le journal d'exécution celles qui sont réellement accordées. */
function autoriserConsole() {
  if (typeof ScriptApp.requireAllScopes === 'function') ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);
  let accordees = '';
  try {
    const r = UrlFetchApp.fetch('https:\/\/oauth2.googleapis.com/tokeninfo?access_token=' + encodeURIComponent(ScriptApp.getOAuthToken()), { muteHttpExceptions: true });
    accordees = String((JSON.parse(r.getContentText()) || {}).scope || '');
  } catch (e) { accordees = '(illisible : ' + (e.message || e) + ')'; }
  console.log('Autorisations accordées à la console : ' + (accordees || '(aucune lue)'));
  return 'OK';
}
function apiBilanRelais() {
  exiger_();
  const jeton = PropertiesService.getScriptProperties().getProperty('RELAIS_JETON');
  if (!jeton) return { sansJeton: true };
  try { const b = lireBilan_(jeton); return b ? { bilan: b } : { erreur: 'Le relais refuse le jeton : vérifie le secret JETON_CONSOLE dans Cloudflare (onglet Réglages).' }; }
  catch (e) { return { erreur: 'Relais injoignable : ' + (e.message || e) }; }
}
function apiJetonRelais(jeton) {
  exiger_();
  const p = PropertiesService.getScriptProperties();
  jeton = String(jeton || '').trim();
  if (!jeton) { p.deleteProperty('RELAIS_JETON'); return { ok: true, jetonRelais: false }; }
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(jeton)) return { erreur: 'Jeton invalide : 32 à 128 lettres ou chiffres (utilise « Créer un jeton »).' };
  let b = null; try { b = lireBilan_(jeton); } catch (e) { return { erreur: 'Relais injoignable : ' + (e.message || e) }; }
  if (!b) return { erreur: 'Le relais ne reconnaît pas ce jeton. Vérifie dans Cloudflare que JETON_CONSOLE (type Secret) contient exactement ce jeton, attends quelques secondes, puis réessaie. Aide : Réglages → Bilan du relais → « En cas de souci ».' };
  p.setProperty('RELAIS_JETON', jeton);
  return { ok: true, jetonRelais: true, bilan: b };
}

/* adresse du déploiement « Propositions » : publiée dans docs/soccaquiz.json, lu par les sites des familles */
function apiUrlPropositions(url) {
  exiger_();
  url = String(url || '').trim();
  if (url && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/.test(url)) return { erreur: 'Colle l\'adresse complète du déploiement « Propositions » (https:\/\/script.google.com/macros/s/…/exec).' };
  if (!PropertiesService.getScriptProperties().getProperty('GITHUB_JETON')) return { erreur: 'Ajoute d\'abord le jeton GitHub.' };
  const f = lireFichier_('docs/soccaquiz.json');
  let cfg = {}; try { cfg = f ? JSON.parse(f.texte) : {}; } catch (e) {}
  cfg.propositions = url;
  ecrireFichier_('docs/soccaquiz.json', jsonJoli_(cfg), f && f.sha, url ? 'Propositions : adresse de réception' : 'Propositions : réception coupée');
  PropertiesService.getScriptProperties().setProperty('URL_PROPOSITIONS', url);
  return { ok: true, url };
}

/* ---------------- raccourcis de l'onglet Liens : programmes Apps Script ----------------
   Console : son propre projet (ScriptApp). */
const PROJET_ = /^https:\/\/script\.google\.com\/(?:u\/\d+\/)?(?:home\/projects\/|d\/)([\w-]{20,})(?:\/[\w-]*)*\/?(?:\?.*)?$/;
function lienProjetId_(id) { return id ? 'https:\/\/script.google.com/home/projects/' + id + '/edit' : ''; }

/* ---------------- invitations (anciennement le projet « Envoi des invitations ») ---------------- */
/* « Lucie <lucie@gmail.com> », « Lucie, lucie@gmail.com », « lucie@gmail.com » … une personne par ligne.
   Seul le premier mot avant ou après l'adresse sert de prénom (« Lucie Martin » → « Bonjour Lucie, »). */
function lireListe_(texte) {
  const vus = {};
  return String(texte || '').split(/[\r\n;]+/).map(l => l.trim()).filter(Boolean).map(l => {
    const m = l.match(/[\w.+'-]+@[\w-]+(\.[\w-]+)+/);
    if (!m) return { ligne: l, erreur: 'adresse introuvable' };
    const email = m[0].toLowerCase();
    const prenom = l.replace(m[0], '').replace(/[<>,:;"()\[\]]/g, ' ').replace(/\s+/g, ' ').trim().split(' ')[0].slice(0, 40);
    if (vus[email]) return { ligne: l, erreur: 'en double' };
    vus[email] = true;
    return { ligne: l, email, prenom };
  });
}
const echapper_ = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* le mail tel qu'il est publié : ce qui est entre les repères <!--MAIL--> et <!--/MAIL--> (dans <div id="mail">) */
function modele_() {
  const r = UrlFetchApp.fetch(SOURCE_INVITATION + '?v=' + Date.now(), { muteHttpExceptions: true, followRedirects: true, headers: { 'Cache-Control': 'no-cache' } });
  if (r.getResponseCode() !== 200) throw new Error('Impossible de lire le mail sur GitHub Pages (erreur ' + r.getResponseCode() + ').');
  const html = r.getContentText('UTF-8');
  const DEBUT = '<!--MAIL-->', FIN = '<!--/MAIL-->';
  const debut = html.indexOf(DEBUT), fin = html.indexOf(FIN, debut);
  if (debut < 0 || fin < 0) throw new Error('Repère ' + (debut < 0 ? DEBUT : FIN) + ' introuvable dans le mail publié sur GitHub Pages (docs/invitation.html) : rien n\'a été envoyé. Préviens Claude.');
  return html.slice(debut + DEBUT.length, fin);
}
function personnaliser_(modele, prenom, signature) {
  return modele
    .replace(/<span id="bonjour">[^<]*<\/span>/, prenom ? 'Bonjour ' + echapper_(prenom) + ',' : 'Bonjour,')
    .replace(/<span id="signature">[^<]*<\/span>/, echapper_(signature || ''));
}
function texteBrut_(html) {
  return html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|tr|div)>/gi, '\n').replace(/<a [^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/gi, '$2 : $1')
    .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*/g, '\n\n').trim();
}
/* d = { liste, signature, nom, essai } — essai : envoie un seul mail, à soi-même */
function apiEnvoyer(d) {
  exiger_();
  d = d || {};
  const signature = String(d.signature || '').trim().slice(0, 80);
  const nom = String(d.nom || '').trim().slice(0, 60) || 'SoccaQuiz';
  const p = PropertiesService.getUserProperties();
  p.setProperty('SIGNATURE', signature); p.setProperty('NOM', nom);
  const moi = Session.getEffectiveUser().getEmail();
  const liste = d.essai ? [{ ligne: moi, email: moi, prenom: 'Test' }] : lireListe_(d.liste);
  const valides = liste.filter(x => !x.erreur);
  if (!valides.length) return { erreur: 'Aucune adresse dans la liste.', lignes: liste };
  const quota = MailApp.getRemainingDailyQuota();
  if (valides.length > quota) return { erreur: 'Gmail ne permet plus que ' + quota + ' envoi(s) aujourd\'hui : retire des adresses ou attends demain.', lignes: liste };
  const modele = modele_();
  liste.forEach(x => {
    if (x.erreur) return;
    try {
      const html = personnaliser_(modele, x.prenom, signature);
      MailApp.sendEmail({ to: x.email, subject: OBJET, name: nom, htmlBody: html, body: texteBrut_(html) });
      x.ok = true;
    } catch (e) { x.erreur = String(e.message || e); }
  });
  return { ok: true, lignes: liste, quota: MailApp.getRemainingDailyQuota() };
}


/* ---------------- pilotage de projet (lecture seule, réservé à l'éditeur) ---------------- */
const PILOTAGE_CACHE_ = 'pilotage-v1';
const PILOTAGE_TENTATIVE_ = 'pilotage-tentative-v1';
const PILOTAGE_ETATS_ = ['a_faire', 'livre', 'recette', 'suspendu', 'valide'];
const PILOTAGE_MOTEURS_ = ['SQKE', 'SQLQ', 'SQPE', 'SQCE', 'SQGE'];
const PILOTAGE_AGENTS_ = ['ChatGPT', 'Codex', 'Claude'];
const PILOTAGE_MODES_ = ['developpement', 'contre_expertise', 'recette', 'creation', 'documentation'];
const PILOTAGE_MISSIONS_ = ['a_confier', 'en_cours', 'livree', 'bloquee'];

function pilotageManifeste_(texte) {
  if (typeof texte !== 'string' || texte.length > 24000) throw new Error('Manifeste de pilotage trop volumineux.');
  const m = JSON.parse(texte), ids = new Set(), prs = new Set();
  if (!m || m.version !== 1 || typeof m.revue !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(m.revue) || !Array.isArray(m.chantiers) || m.chantiers.length > 25) throw new Error('Manifeste de pilotage invalide.');
  const champ = (v, max) => {
    if (typeof v !== 'string' || !v.trim() || v.length > max) throw new Error('Champ de pilotage invalide.');
    return v;
  };
  const reference = v => {
    if (typeof v !== 'string' || v.length > 180 || !/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_.-]+)+$/.test(v) || v.split('/').some(s => s === '.' || s === '..')) throw new Error('Référence de pilotage invalide.');
    return v;
  };
  const moteurs = [], moteurIds = new Set();
  if (m.moteurs !== undefined) {
    if (!Array.isArray(m.moteurs) || m.moteurs.length !== 5) throw new Error('Les cinq moteurs doivent être référencés.');
    m.moteurs.forEach(x => {
      if (!x || !PILOTAGE_MOTEURS_.includes(x.id) || moteurIds.has(x.id)) throw new Error('Moteur invalide ou dupliqué.');
      moteurIds.add(x.id);
      moteurs.push({ id: x.id, role: champ(x.role, 100), version: champ(x.version, 100), couverture: champ(x.couverture, 240), etat: champ(x.etat, 240), limite: champ(x.limite, 240), reference: reference(x.reference) });
    });
  }
  const chantiers = m.chantiers.map(x => {
    if (!x || typeof x.id !== 'string' || typeof x.priorite !== 'string' || !/^[A-Z0-9-]{1,32}$/.test(x.id) || ids.has(x.id) || !/^P[0-3]$/.test(x.priorite) || !PILOTAGE_ETATS_.includes(x.etat)) throw new Error('Identifiant, priorité ou état invalide.');
    ids.add(x.id);
    const c = { id: x.id, priorite: x.priorite, etat: x.etat, titre: champ(x.titre, 100), responsable: champ(x.responsable, 100),
      dependances: champ(x.dependances, 240), validation: champ(x.validation, 240), action: champ(x.action, 240) };
    if (x.pr !== undefined) {
      if (!Number.isSafeInteger(x.pr) || x.pr < 1 || x.pr > 10000000) throw new Error('Numéro de PR invalide.');
      c.pr = x.pr; prs.add(x.pr);
    }
    if (x.reference !== undefined) c.reference = reference(x.reference);
    if (x.moteur !== undefined) {
      if (!moteurIds.has(x.moteur)) throw new Error('Moteur du chantier inconnu.');
      c.moteur = x.moteur;
    }
    if (x.missions !== undefined) {
      if (!Array.isArray(x.missions) || x.missions.length > 3) throw new Error('Missions invalides.');
      const cles = new Set();
      c.missions = x.missions.map(z => {
        if (!z || !PILOTAGE_AGENTS_.includes(z.agent) || !PILOTAGE_MODES_.includes(z.mode) || !PILOTAGE_MISSIONS_.includes(z.etat)) throw new Error('Mission invalide.');
        const cle = z.agent + '/' + z.mode;
        if (cles.has(cle)) throw new Error('Mission dupliquée.');
        cles.add(cle);
        const mission = { agent: z.agent, mode: z.mode, etat: z.etat };
        if (z.preuve !== undefined) mission.preuve = champ(z.preuve, 240);
        if (z.etat !== 'a_confier' && !mission.preuve) throw new Error('Preuve de mission manquante.');
        return mission;
      });
    }
    return c;
  });
  if (prs.size > 24) throw new Error('Trop de PR suivies.');
  return { revue: m.revue, chantiers, moteurs };
}

function pilotagePr_(p, numero) {
  if (!p || p.number !== numero || !['open', 'closed'].includes(p.state) || !p.head || !/^[a-f0-9]{40}$/.test(p.head.sha)) return null;
  return { numero, titre: String(p.title || '').slice(0, 160), sha: p.head.sha,
    etat: p.state === 'open' ? (p.draft ? 'brouillon' : 'ouverte') : (p.merged_at ? 'fusionnee' : 'fermee'),
    ci: { etat: 'non_verifiee' } };
}

function pilotageCi_(pr) {
  if (!pr || !['ouverte', 'brouillon'].includes(pr.etat)) return;
  try {
    const r = github_('get', '/actions/runs?event=pull_request&head_sha=' + pr.sha + '&per_page=20');
    if (r.code !== 200 || !r.j || !Array.isArray(r.j.workflow_runs)) return;
    const runs = r.j.workflow_runs.filter(x => x && x.head_sha === pr.sha && x.event === 'pull_request' &&
      typeof x.path === 'string' && /^\.github\/workflows\/recette\.yml(?:@.*)?$/.test(x.path) &&
      Number.isSafeInteger(x.id) && x.id > 0 &&
      Array.isArray(x.pull_requests) && x.pull_requests.some(p => p.number === pr.numero));
    runs.sort((a, b) => b.id - a.id);
    const run = runs[0];
    if (!run) { pr.ci.etat = 'absente'; return; }
    pr.ci = { id: run.id, etat: run.status === 'completed' ?
      ({ success: 'reussie', failure: 'echec', cancelled: 'annulee', timed_out: 'echec', action_required: 'action_requise', skipped: 'ignoree', neutral: 'ignoree' }[run.conclusion] || 'non_verifiee') :
      (['queued', 'in_progress', 'requested', 'waiting', 'pending'].includes(run.status) ? 'en_cours' : 'non_verifiee') };
  } catch (e) { /* La recette reste non vérifiée. Aucune extrapolation. */ }
}

function pilotageCollecter_() {
  const fichier = lireFichier_('pilotage/chantiers.json');
  if (!fichier) throw new Error('Manifeste absent.');
  const m = pilotageManifeste_(fichier.texte);
  const r = github_('get', '/pulls?state=open&per_page=50');
  if (r.code !== 200 || !Array.isArray(r.j)) throw new Error('Liste des PR indisponible.');
  const ouvertes = new Map(), suivies = new Map();
  r.j.slice(0, 50).forEach(p => {
    if (p && Number.isSafeInteger(p.number) && p.number > 0 && p.state === 'open') {
      const pr = pilotagePr_(p, p.number);
      if (pr) ouvertes.set(p.number, pr);
    }
  });
  m.chantiers.forEach(c => {
    if (!c.pr || suivies.has(c.pr)) return;
    let pr = ouvertes.get(c.pr) || null;
    if (!pr) {
      try {
        const rep = github_('get', '/pulls/' + c.pr);
        if (rep.code === 200) pr = pilotagePr_(rep.j, c.pr);
      } catch (e) {}
    }
    if (pr) pilotageCi_(pr);
    suivies.set(c.pr, pr || { numero: c.pr, etat: 'inconnue', ci: { etat: 'non_verifiee' } });
  });
  const prs = Array.from(suivies.values());
  const autres = Array.from(ouvertes.values()).filter(p => !suivies.has(p.numero));
  return { date: Date.now(), revue: m.revue, chantiers: m.chantiers, moteurs: m.moteurs, prs,
    autres: autres.slice(0, 15), autresTotal: autres.length, listeLimitee: r.j.length >= 50,
    partiel: prs.some(p => p.etat === 'inconnue' || (['ouverte', 'brouillon'].includes(p.etat) && p.ci.etat === 'non_verifiee')) };
}

function apiPilotage(forcer) {
  exiger_();
  const cache = CacheService.getScriptCache();
  function lire() { try { const s = JSON.parse(cache.get(PILOTAGE_CACHE_) || 'null'); return s && Number.isFinite(s.date) ? s : null; } catch (e) { return null; } }
  function ancien(s, message) { return s ? { ...s, ancien: true, message } : { erreur: message }; }
  let s = lire();
  if (s && forcer !== true && Date.now() - s.date < 900000) return s;
  if (cache.get(PILOTAGE_TENTATIVE_)) return s ?
    { ...s, ancien: !!s.ancien || Date.now() - s.date >= 900000, message: 'Actualisation espacée d’une minute.' } : { erreur: 'Actualisation récente. Réessayez dans une minute.' };
  const verrou = LockService.getUserLock();
  if (!verrou.tryLock(100)) return ancien(s, 'Une actualisation est déjà en cours.');
  try {
    s = lire();
    if (s && forcer !== true && Date.now() - s.date < 900000) return s;
    if (cache.get(PILOTAGE_TENTATIVE_)) return ancien(s, 'Actualisation récente. Réessayez dans une minute.');
    cache.put(PILOTAGE_TENTATIVE_, '1', 60);
    try {
      const resultat = pilotageCollecter_();
      cache.put(PILOTAGE_CACHE_, JSON.stringify(resultat), 21600);
      return resultat;
    } catch (e) {
      const secours = ancien(s, 'GitHub ou le manifeste de pilotage est indisponible. Réessayez plus tard.');
      if (s) cache.put(PILOTAGE_CACHE_, JSON.stringify(secours), 21600);
      return secours;
    }
  } finally { verrou.releaseLock(); }
}

/* ---------------- liens utiles (onglet Liens) ---------------- */
const ADR_CONSOLE_ = 'https:\/\/script.google.com/macros/s/AKfycbxsZ8JGrlVuVaX6LyKZXYi5qFnMUen5PNs73QCaeGhu17HVdz8DaKikl2DH5uY6J2V8/exec';
const ADR_PROPOSITIONS_ = 'https:\/\/script.google.com/macros/s/AKfycbybQbaKtUaeZHNGLT93Balt_NpVTOSo0jGVZjSsCqxg8wSqcKkn8ZAR1H8jSSSQoIsr/exec';
const LIENS_ = [
  ['Cette console', [
    ['Console SoccaQuiz (Cloudflare)', 'https:\/\/soccaquiz.fr/console', 'Entrée actuelle de la console.'],
    ['Console Apps Script historique', ADR_CONSOLE_, 'À conserver jusqu’à validation de son retrait.'],
    ['Réception « Propositions »', ADR_PROPOSITIONS_, '⚠️ Ne jamais oublier de la republier (Nouvelle version) : c\'est par elle qu\'arrivent quiz proposés, erreurs, demandes d\'aide et compteurs. Adresse publiée dans docs/soccaquiz.json.'],
    ['Liste publiée par la console (soccaquiz.json)', PAGES + 'soccaquiz.json', 'Adresse « Propositions » lue par les sites, et interrupteur de l\'appli.']
  ]],
  ['Pour les familles', [
    ['Mail d\'invitation (aperçu)', PAGES + 'invitation.html', 'Lu aussi par l\'onglet Invitations.'],
    ['Page d\'accueil publique', 'https:\/\/soccaquiz.fr/', 'Celle que vérifie Google (dépôt leian/soccaquiz.fr).'],
    ['Règles de confidentialité', 'https:\/\/soccaquiz.fr/confidentialite.html', 'Copie aussi dans docs/ : modifier les deux.'],
    ['Page d\'aide', 'https:\/\/soccaquiz.fr/aide.html', 'Ouverte par le bouton « ? » de l\'espace parent ; son formulaire arrive dans l\'onglet Aide.'],
    ['Créer une clé Gemini gratuite', 'https:\/\/aistudio.google.com/apikey', 'Projet « Default Gemini Project ».'],
    ['Appli de l\'enfant (Cloudflare Pages)', 'https:\/\/app.soccaquiz.fr/', 'Ouverte avec ?s=<identifiant du site> ; l\'enveloppe leian.github.io/app choisit le mode (soccaquiz.json → « appli »).']
  ]],
  ['Applications — production et recette', [
    ['Application de production', 'https:\/\/app.soccaquiz.fr/', 'Environnement réel des familles.'],
    ['Application de recette (essais isolés)', 'https:\/\/soccaquiz-recette.pages.dev/', 'Compte de test uniquement ; données et services séparés de la production. Utiliser cette adresse plutôt que l’ancien environnement essai ou la recette PR 151.'],
    ['Connexion Google de recette (compte de test)', 'https:\/\/soccaquiz-recette.pages.dev/connexion/', 'Client OAuth distinct, réservé aux essais.'],
    ['Santé du relais de recette', 'https:\/\/soccaquiz-relais-recette.soccaquiz.workers.dev/sante', 'Doit répondre {"ok":true,"recette":true}.'],
    ['Console administrative de recette (accès protégé)', 'https:\/\/soccaquiz-console-recette.soccaquiz.workers.dev/', 'Recette administrative distincte de l’application famille.'],
    ['Prévisualisation de la vitrine (pas un espace famille)', 'https:\/\/preview.soccaquiz.fr/', 'Prévisualisation du site public.'],
    ['Clients OAuth de recette', 'https:\/\/console.cloud.google.com/auth/clients?project=soccaquiz-application-recette', 'Ne jamais modifier le client de production depuis la recette.'],
    ['Branche de recette', 'https:\/\/github.com/' + DEPOT + '/tree/recette/application', 'Ne jamais fusionner cette branche dans main.']
  ]],
  ['Nouvelle installation (connexion Google + relais)', [
    ['Page « Commencer avec Google »', 'https:\/\/app.soccaquiz.fr/connexion/', 'Le nouveau point de départ des familles : prénom, classe, compte Google, et c\'est installé (rien dans Apps Script). Rouvrir son espace : ?reconnecter=1.'],
    ['Relais : est-il en marche ?', 'https:\/\/soccaquiz-relais.soccaquiz.workers.dev/sante', 'Doit répondre {"ok":true}. L\'adresse du Worker seule (bouton Visit de Cloudflare) répond « Introuvable » : normal, le relais n\'a pas de page d\'accueil. Worker « soccaquiz-relais » du compte Cloudflare soccaquiz, publié par l\'Action « Relais » à chaque push.'],
    ['Cloudflare : Workers et D1', 'https:\/\/dash.cloudflare.com/?to=/:account/workers-and-pages', 'Worker « soccaquiz-relais » → Settings → Variables and Secrets : CLE_CHIFFREMENT (Secret, NE JAMAIS l\'effacer ni la modifier), GOOGLE_CLIENT_SECRET (Secret), GOOGLE_CLIENT_ID (Variable), JETON_CONSOLE (Secret, facultatif : bilan de l\'onglet Statistiques, voir Réglages). Base D1 « soccaquiz-relais » : une ligne par famille, données chiffrées.'],
    ['Journal du relais (Cloudflare)', 'https:\/\/dash.cloudflare.com/?to=/:account/workers-and-pages', 'Worker « soccaquiz-relais » → onglet Logs : demandes et erreurs des derniers jours. À ouvrir seulement pour comprendre une panne (règles de confidentialité, § 3).'],
    ['Quotas de l\'API Drive (projet soccaquiz)', 'https:\/\/console.cloud.google.com/apis/api/drive.googleapis.com/quotas?project=soccaquiz', 'Limites de Google pour le relais (toutes les familles). Niveaux Workspace « Standard » (gratuit) / « Scaled » (payant) à partir du 1er avril 2027 : comparer avec le bloc « Appels à Google Drive » de l\'onglet Statistiques (comptés par le relais).'],
    ['Google Cloud : projet « soccaquiz » (production)', 'https:\/\/console.cloud.google.com/auth/clients?project=soccaquiz', 'Choisir le projet soccaquiz : marque, client OAuth « SoccaQuiz relais », accès drive.file seulement. Ne pas toucher aux accès du projet 710131532855 pendant la validation.'],
    ['Action « Relais » (GitHub)', 'https:\/\/github.com/' + DEPOT + '/actions/workflows/relais.yml', 'Tests, puis publication du relais et de app.soccaquiz.fr. Compteurs : les installations par le relais apparaissent avec la version « relais » dans l\'onglet Statistiques.']
  ]],
  ['Site public soccaquiz.fr', [
    ['Dépôt leian/soccaquiz.fr', 'https:\/\/github.com/leian/soccaquiz.fr', 'Accueil, aide et confidentialité (en ligne dès le push).'],
    ['Domaine chez Gandi', 'https:\/\/admin.gandi.net/', 'DNS : A/AAAA vers GitHub Pages, CNAME www et app ; renouvellement chaque année.'],
    ['Cloudflare (compte soccaquiz)', 'https:\/\/dash.cloudflare.com/', 'Projet Pages « soccaquiz » (app.soccaquiz.fr), publié par l\'Action « Relais ».']
  ]],
  ['Bibliothèque', [
    ['Liste publiée (index.json)', PAGES + 'bibliotheque/index.json', 'Lue par l\'onglet Bibliothèque des sites.'],
    ['Dossier sur GitHub', 'https:\/\/github.com/' + DEPOT + '/tree/main/docs/bibliotheque', '']
  ]],
  ['Apps Script (compte soccaquiz)', [
    ['Mes projets Apps Script', 'https:\/\/script.google.com/home', 'Console : déploiements « Console » et « Propositions ».'],
    ['Code de cette console', 'https:\/\/github.com/' + DEPOT + '/blob/main/console/Code.gs', 'Même chose : recoller, puis Nouvelle version des deux déploiements.'],
    ['Activer l\'API Apps Script', 'https:\/\/script.google.com/home/usersettings', ''],
    ['Accès accordés aux applications', 'https:\/\/myaccount.google.com/permissions', 'Pour retirer SoccaQuiz et revoir les écrans d\'autorisation.']
  ]],
  ['Validation Google', [
    ['Branding', 'https:\/\/console.cloud.google.com/auth/branding?project=lucky-union-514320-c3', 'Nom, logo, page d\'accueil, « Afficher les problèmes ».'],
    ['Centre de validation', 'https:\/\/console.cloud.google.com/auth/verification?project=lucky-union-514320-c3', ''],
    ['Accès aux données (scopes)', 'https:\/\/console.cloud.google.com/auth/scopes?project=lucky-union-514320-c3', ''],
    ['Audience', 'https:\/\/console.cloud.google.com/auth/audience?project=lucky-union-514320-c3', ''],
    ['Search Console', 'https:\/\/search.google.com/search-console', 'Propriété « domaine » soccaquiz.fr (validée le 17 nov. 2026) ; anciennes : leian.github.io.'],
    ['Vidéo de démonstration', 'https:\/\/youtu.be/2zi-xip2fUc', '']
  ]],
  ['GitHub (compte leian)', [
    ['Dépôt', 'https:\/\/github.com/' + DEPOT, ''],
    ['Jetons d\'accès', 'https:\/\/github.com/settings/personal-access-tokens', 'Le jeton de la console : à renouveler avant son expiration.'],
    ['Double authentification', 'https:\/\/github.com/settings/security', 'À activer avant le 25 décembre 2026.']
  ]],
  ['Autres', [
    ['lana-quizz (Cloudflare)', 'https:\/\/lana-quizz.pages.dev', ''],
    ['Logo SoccaQuiz', PAGES + 'logo-soccaquiz.png', ''],
    ['Icône 512 px', PAGES + 'icone.png', '']
  ]]
];

/* ---------------- page de la console ---------------- */
function pageHtml_() {
  // « / » écrit « \/ » : aucune suite « // » dans le script de la page (Apps Script la prendrait pour un commentaire)
  const liens = JSON.stringify(LIENS_).replace(/</g, '\\u003c').replace(/\//g, '\\/');
  return '<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><base target="_top"><link rel="stylesheet" href="' + PAGES + 'polices/polices.css"><style>' + CSS_ + '</style></head><body>' +
    '<header class="tete"><img src="' + PAGES + 'icone-96.png" width="40" height="40" alt=""><span class="marque">Socca<em>Quiz</em></span><span class="badge">Console</span></header>' +
    '<nav class="onglets" id="onglets" role="tablist">' +
    [['pilotage', 'chart', 'Pilotage'], ['propositions', 'inbox', 'Propositions'], ['erreurs', 'flag', 'Erreurs'], ['aide', 'aide', 'Aide'], ['stats', 'chart', 'Statistiques'], ['mascottes', 'star', 'Mascottes'], ['saisons', 'star', 'Saisons'], ['recompenses', 'gift', 'Récompenses'], ['bibliotheque', 'book', 'Bibliothèque'], ['invitations', 'mail', 'Invitations'], ['liens', 'link', 'Liens'], ['reglages', 'settings', 'Réglages']]
      .map((o, i) => '<button type="button" role="tab" class="onglet' + (i ? '' : ' on') + '" data-o="' + o[0] + '"><i data-ic="' + o[1] + '"></i> ' + o[2] + (o[0] === 'propositions' ? ' <span class="nb" id="nb-prop" hidden></span>' : o[0] === 'erreurs' ? ' <span class="nb" id="nb-err" hidden></span>' : o[0] === 'aide' ? ' <span class="nb" id="nb-aide" hidden></span>' : '') + '</button>').join('') +
    '</nav><main id="contenu"><p class="petit">Chargement…</p></main>' +
    '<script>var LIENS = ' + liens + ';(' + client_.toString() + ')();</script></body></html>';
}

const CSS_ = `
.chiffres{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:8px 0}
.chiffre{background:var(--bg);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column}
.chiffre b{font:700 1.8rem Fredoka,system-ui,sans-serif;color:var(--rouge)}.chiffre small{color:var(--soft);font-size:.78rem}
table.stats{width:100%;border-collapse:collapse;font-size:.95rem}table.stats th,table.stats td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left}
table.stats td+td,table.stats th+th{text-align:right}
:root{--bg:#fff8ef;--card:#fff;--ink:#2a1f1a;--soft:#7a6658;--line:#eadfce;--rouge:#c8102e;--rouge-f:#9e0b24;--rouge-c:#fdeceb;--dore:#e8a83a;--ok:#15803d;--ko:#b91c1c}
@media (prefers-color-scheme:dark){:root{--bg:#1a1412;--card:#241c18;--ink:#f8efe6;--soft:#c4b3a3;--line:#3a2e27;--rouge:#ef4a5c;--rouge-f:#ff6b7a;--rouge-c:#3a1f22;--ok:#4ade80;--ko:#f87171}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Nunito,system-ui,sans-serif}
.tete{display:flex;align-items:center;gap:10px;max-width:900px;margin:0 auto;padding:16px 16px 4px}.tete img{border-radius:10px}
.marque{font:700 1.5rem Fredoka,system-ui,sans-serif}.marque em{font-style:normal;color:var(--rouge)}
.badge{font:700 .78rem Nunito,sans-serif;background:var(--rouge-c);color:var(--rouge);border-radius:999px;padding:2px 10px}
.onglets{display:flex;gap:2px;max-width:900px;margin:8px auto 0;padding:0 12px;position:sticky;top:0;z-index:5;background:var(--bg);box-shadow:inset 0 -2px 0 var(--line);overflow-x:auto;scrollbar-width:none}
.onglets::-webkit-scrollbar{display:none}
@media (min-width:700px){.onglets{flex-wrap:wrap;overflow-x:visible}}
.onglet{flex:0 0 auto;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;border:none;background:none;color:var(--soft);padding:12px 12px 10px;font:600 1rem Fredoka,system-ui,sans-serif;cursor:pointer;border-bottom:3px solid transparent}
.onglet.on{color:var(--rouge);border-bottom-color:var(--rouge)}
.nb{font-size:.75rem;background:var(--rouge);color:#fff;border-radius:999px;padding:0 7px}
main{max-width:900px;margin:0 auto;padding:12px 16px 48px}
.box{background:var(--card);border:2px solid var(--line);border-radius:16px;padding:14px 16px;margin:12px 0}
h2{font:600 1.15rem Fredoka,system-ui,sans-serif;margin:0 0 8px;display:flex;align-items:center;gap:8px}h2 .ic{color:var(--rouge)}
h3{font:600 1.02rem Fredoka,system-ui,sans-serif;margin:0}
.petit{font-size:.88rem;color:var(--soft)}.ok{color:var(--ok)}.ko{color:var(--ko)}
.ic{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.btn{display:inline-flex;align-items:center;gap:6px;min-height:42px;border:2px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:6px 14px;font:600 .92rem Fredoka,system-ui,sans-serif;cursor:pointer;text-decoration:none;transition:scale .12s,filter .12s}
.btn:active{scale:.95;filter:brightness(.92)}.btn:disabled{opacity:.55;cursor:default}
.retrait{margin-top:10px;padding:10px 12px;border:1px solid #fecaca;border-radius:12px;background:#fff7f7}.retrait input{width:100%;margin:6px 0}
.btn.principal{background:var(--rouge);border-color:var(--rouge);color:#fff}.btn.danger{color:var(--ko);border-color:#fecaca}
.confirmation{background:#fff5f5;border:2px solid #fecaca;border-radius:12px;padding:10px 14px;width:100%}.confirmation p{margin:.3em 0}
.btn:focus-visible,.onglet:focus-visible{outline:3px solid var(--dore);outline-offset:2px}
.carte{border:2px solid var(--line);border-radius:14px;padding:12px 14px;margin:10px 0}
.carte .meta{font-size:.84rem;color:var(--soft);margin:2px 0 8px}
.actions{display:flex;flex-wrap:wrap;gap:8px}
.etiq{display:inline-block;font:700 .74rem Nunito,sans-serif;border-radius:999px;padding:1px 9px;background:var(--line);color:var(--ink)}
.etiq.nouveau{background:var(--rouge-c);color:var(--rouge)}.etiq.publie{background:#dcfce7;color:#166534}.etiq.refuse{background:#f3f4f6;color:#6b7280}
label{display:block;font-weight:700;margin:10px 0 4px}
input[type=text],input:not([type]),textarea,select{width:100%;font:inherit;padding:9px 11px;border:2px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink)}
textarea{min-height:120px;font:.84rem/1.45 ui-monospace,Menlo,monospace}
.grille{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}@media (max-width:600px){.grille{grid-template-columns:1fr}}
.classes{display:flex;flex-wrap:wrap;gap:6px}.classes label{display:inline-flex;align-items:center;gap:4px;font-weight:600;margin:0;border:2px solid var(--line);border-radius:999px;padding:3px 10px;cursor:pointer}
.classes input{margin:0}
.apercu{margin:8px 0 0;padding-left:22px;font-size:.88rem}.apercu li{margin:2px 0}
.liens li{list-style:none;padding:8px 0;border-top:1px solid var(--line)}.liens li:first-child{border-top:0}.liens ul{margin:0;padding:0}
.liens a{color:var(--rouge);font-weight:700;text-decoration:none}.liens a:hover{text-decoration:underline}.liens .d{display:block;font-size:.85rem;color:var(--soft)}
.vide{text-align:center;color:var(--soft);padding:20px}
details summary{cursor:pointer;font-weight:700;color:var(--soft);margin:8px 0}
.message{padding:10px 14px;border-radius:12px;margin:10px 0;background:var(--rouge-c)}.message.ok{background:#dcfce7;color:#166534}
 .pilot-tete{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}.pilot-tete p{margin:0}.pilot-badges{display:flex;flex-wrap:wrap;gap:5px}.pilot-cartes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:12px}.pilot-carte{margin:0;min-width:0;overflow-wrap:anywhere}.pilot-carte p{margin:6px 0}.pilot-carte details{margin-bottom:8px}
ol.etapes{padding-left:22px}ol.etapes li{margin:4px 0}
code{font-size:.85em;word-break:break-all}
`;

/* code de la page, envoyé tel quel au navigateur (pas de « // » ici : Apps Script les prendrait pour des commentaires) */
function client_() {
  var ICONES = {
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    gift: '<path d="M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    settings: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    upload: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>', trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>', plus: '<path d="M12 5v14M5 12h14"/>', ext: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/>',
    aide: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>', flag: '<path d="M4 22V4"/><path d="M4 4h12l-2 4 2 4H4"/>', key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>'
  };
  var I = function (n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (ICONES[n] || '') + '</svg>'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var $ = function (id) { return document.getElementById(id); };
  var NOMS = { francais: 'Français', maths: 'Maths', sciences: 'Sciences', anglais: 'Anglais', histoire: 'Histoire', geographie: 'Géographie', musique: 'Musique', autre: 'Autre' };
  var ETAT = null, onglet = 'pilotage', edition = null, BIB = null;
  document.querySelectorAll('i[data-ic]').forEach(function (e) { e.outerHTML = I(e.dataset.ic); });

  function appel(fn, args, ok, ko) {
    var r = google.script.run.withSuccessHandler(function (x) { if (x && x.erreur) { (ko || erreur)(x.erreur, x); } else ok(x); })
      .withFailureHandler(function (e) { (ko || erreur)((e && e.message) || String(e)); });
    r[fn].apply(r, args || []);
  }
  /* confirmation sur place : les fenêtres confirm() / prompt() sont bloquées dans le cadre de Google Apps Script */
  function confirmer(b, question, faire) {
    if (b.dataset.arme === '1') { b.dataset.arme = ''; faire(); return; }
    var avant = b.innerHTML; b.dataset.arme = '1'; b.innerHTML = esc(question); b.classList.add('danger');
    setTimeout(function () { if (b.dataset.arme === '1') { b.dataset.arme = ''; b.innerHTML = avant; } }, 5000);
  }
  function erreur(m) { var c = $('message'); if (c) { c.className = 'message'; c.textContent = m; c.hidden = false; c.scrollIntoView({ block: 'nearest' }); } else alert(m); }
  function info(m) { var c = $('message'); if (c) { c.className = 'message ok'; c.textContent = m; c.hidden = false; } }
  var MSG = '<div id="message" class="message" hidden role="status"></div>';
  function date(d) { try { return new Date(d).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return d; } }
  function questions(t) {
    return String(t).split('\n').map(function (l) { return l.trim().match(/^([QVSGOACXNPK])\|([^|]*)(?:\|([^|]*))?/); }).filter(Boolean)
      .map(function (m) { return m[1] === 'G' ? m[2].replace(/\[[^\]]*\]/g, '…') : m[1] === 'P' ? m[2] + ' « ' + (m[3] || '') + ' »' : m[2]; });
  }
  function slug(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60); }

  function charger(apres) { appel('apiEtat', [], function (e) { ETAT = e; var n = e.propositions.filter(function (p) { return p.statut === 'nouveau'; }).length; $('nb-prop').textContent = n; $('nb-prop').hidden = !n; var ne = (e.erreurs || []).filter(function (x) { return x.statut === 'nouveau'; }).length; $('nb-err').textContent = ne; $('nb-err').hidden = !ne; var na = (e.aide || []).filter(function (x) { return x.statut === 'nouveau'; }).length; $('nb-aide').textContent = na; $('nb-aide').hidden = !na; if (apres) apres(); else afficher(); }); }

  function ouvrir(o) {
    onglet = o; edition = null;
    document.querySelectorAll('.onglet').forEach(function (b) { var on = b.dataset.o === o; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on) try { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {} });
    afficher();
  }
  $('onglets').addEventListener('click', function (e) { var b = e.target.closest('.onglet'); if (b) ouvrir(b.dataset.o); });

  function afficher() {
    var c = $('contenu');
    if (onglet === 'pilotage') { vuePilotage(c); return; }
    if (!ETAT) { c.innerHTML = '<p class="petit">Chargement…</p>'; return; }
    if (edition && edition.erreur) return editeurErreur(c);
    if (edition) return editeur(c);
    ({ propositions: vuePropositions, erreurs: vueErreurs, aide: vueAide, stats: vueStats, mascottes: vueMascottes, saisons: vueSaisons, recompenses: vueRecompenses, bibliotheque: vueBibliotheque, invitations: vueInvitations, liens: vueLiens, reglages: vueReglages }[onglet])(c);
  }



  /* ---------- Pilotage : données de projet en lecture seule ---------- */
  var PILOTAGE = null, pilotageEnCours = false, pilotageErreur = '', pilotageFiltre = 'tous', pilotageVue = 'chantiers', pilotageAgent = 'tous';
  var P_ETATS = { a_faire: 'À réaliser', livre: 'Livré — à qualifier', recette: 'Recette à confirmer', suspendu: 'Suspendu', valide: 'Validé' };
  var P_PR = { ouverte: 'PR ouverte', brouillon: 'PR brouillon', fusionnee: 'PR fusionnée', fermee: 'PR fermée sans fusion', inconnue: 'PR non vérifiée' };
  var P_CI = { reussie: 'CI réussie', echec: 'CI en échec', en_cours: 'CI en cours', annulee: 'CI annulée', absente: 'CI absente', non_verifiee: 'CI non vérifiée', action_requise: 'CI : action requise', ignoree: 'CI ignorée' };
  var P_MISSION = { a_confier: 'À confier', en_cours: 'En cours (déclaré)', livree: 'Livrée (déclarée)', bloquee: 'Bloquée' };
  var P_MODE = { developpement: 'Développement', contre_expertise: 'Contre-expertise', recette: 'Recette', creation: 'Création', documentation: 'Documentation' };
  var P_REPO = 'https:\/\/github.com/leian/UNIVERSALQUIZ';
  function lienPilotage(url, label) { return '<a class="btn" target="_blank" rel="noopener noreferrer" href="' + esc(url) + '">' + esc(label) + ' ' + I('ext') + '</a>'; }

  function pilotagePrompt(x, m) {
    var p = x.pr ? '\nPR à examiner : ' + P_REPO + '/pull/' + x.pr : '';
    var ref = x.reference ? '\nRéférence : ' + P_REPO + '/blob/main/' + x.reference : '';
    return 'SoccaQuiz — mission ' + x.id + ' (' + P_MODE[m.mode] + ') pour ' + m.agent + '.\n' +
      'Dépôt leian/UNIVERSALQUIZ. Lire AGENTS.md, CLAUDE.md, CONTEXTE_PROJET.md, echanges/README.md, pilotage/README.md et le contrat du lot. Vérifier main, le SHA et les PR avant action.' + p + ref +
      '\nObjectif : ' + x.action + '\nDépendances : ' + x.dependances + '\nCritères : ' + x.validation +
      (m.mode === 'contre_expertise' ? '\nContre-expertise indépendante : analyser les preuves et livrer un avis, sans modifier la branche étudiée.' : '\nRespecter le périmètre et les rôles existants. Exécuter uniquement les tests et livrables requis.') +
      '\nConsigner résultats réels, limites et prochaine action. Actualiser le chantier ' + x.id + ' selon pilotage/README.md, seulement dans le périmètre autorisé. Pas de fusion, activation, déploiement, changement de score ou de contrat sans accord explicite de Yan.';
  }
  var P_SIGLES = {
    SQKE: ['SoccaQuiz Knowledge Engine', 'moteur de connaissances : vérifie que les réponses sont exactes'],
    SQLQ: ['SoccaQuiz Language Quality', 'qualité de la langue : repère les questions mal formulées ou ambiguës'],
    SQPE: ['SoccaQuiz Pedagogy Engine', 'moteur pédagogique : propose une aide après des erreurs répétées'],
    SQCE: ['SoccaQuiz Correction Engine', 'moteur de correction : décide si la réponse de l’enfant est acceptée'],
    SQGE: ['SoccaQuiz Generation Engine', 'moteur de génération : fabrique des exercices sans IA']
  };
  function pilotageSigles() {
    return '<details class="pilot-sigles"><summary>Que veulent dire SQKE, SQLQ, SQPE, SQCE et SQGE ?</summary><ul>' + Object.keys(P_SIGLES).map(function (k) {
      return '<li><b>' + k + '</b> : <span lang="en">' + P_SIGLES[k][0] + '</span>, ' + P_SIGLES[k][1] + '.</li>';
    }).join('') + '</ul></details>';
  }
  function pilotageMoteurs(d) {
    var moteurs = d.moteurs || [];
    return '<div class="pilot-cartes">' + moteurs.map(function (m) {
      var cs = d.chantiers.filter(function (x) { return x.moteur === m.id; });
      return '<article class="box pilot-carte"><h2>' + esc(m.id) + ' — ' + esc(m.role) + '</h2>' + (P_SIGLES[m.id] ? '<p class="petit" lang="en">' + P_SIGLES[m.id][0] + '</p>' : '') + '<p class="petit">' + esc(m.version) +
        '</p><p><strong>État déclaré :</strong> ' + esc(m.etat) + '</p><p><strong>Couverture :</strong> ' + esc(m.couverture) +
        '</p><p><strong>Limites :</strong> ' + esc(m.limite) + '</p><h3>Chantiers associés</h3>' +
        (cs.length ? '<ul>' + cs.map(function (x) { return '<li>' + esc(x.id) + ' · ' + esc(P_ETATS[x.etat]) + (x.pr ? ' <a href="' + esc(P_REPO + '/pull/' + x.pr) + '" target="_blank" rel="noopener noreferrer">#' + x.pr + '</a>' : '') + '</li>'; }).join('') + '</ul>' : '<p class="petit">Aucun chantier actif référencé.</p>') +
        '<div class="actions">' + lienPilotage(P_REPO + '/blob/main/' + m.reference, 'Référence') + '</div></article>';
    }).join('') + (!moteurs.length ? '<p class="vide">Aucun état moteur déclaré dans ce manifeste.</p>' : '') + '</div>';
  }
  function pilotageMissions(d) {
    var lignes = [];
    d.chantiers.forEach(function (x) { (x.missions || []).forEach(function (m, i) {
      if (pilotageAgent === 'tous' || m.agent === pilotageAgent) lignes.push({ chantier: x, mission: m, i: i });
    }); });
    lignes.sort(function (a,b) { return a.chantier.priorite.localeCompare(b.chantier.priorite); });
    return '<div class="box"><p class="petit">Les missions sont préparées ou déclarées par le suivi. Aucune IA n’est lancée par cette console.</p><label for="pilot-agent">Agent</label><select id="pilot-agent"><option value="tous">Tous les agents</option><option>ChatGPT</option><option>Codex</option><option>Claude</option></select></div>' +
      '<div class="pilot-cartes">' + lignes.map(function (l) {
        var x = l.chantier, m = l.mission, cle = x.id + '-' + l.i;
        return '<article class="box pilot-carte"><h3>' + esc(x.id) + ' — ' + esc(m.agent) + '</h3><p class="pilot-badges"><span class="etiq">' + esc(P_MODE[m.mode]) + '</span> <span class="etiq">' + esc(P_MISSION[m.etat]) + '</span></p>' +
          '<p>' + esc(x.action) + '</p>' + (m.preuve ? '<p class="petit">Preuve déclarée : ' + esc(m.preuve) + '</p>' : '') +
          '<details><summary>Prompt à transmettre</summary><label for="pilot-prompt-' + esc(cle) + '">Mission</label><textarea readonly id="pilot-prompt-' + esc(cle) + '" rows="8">' + esc(pilotagePrompt(x,m)) + '</textarea>' +
          '<button class="btn" type="button" data-pilot-copy="' + esc(cle) + '">Copier la mission</button></details></article>';
      }).join('') + (!lignes.length ? '<p class="vide">Aucune mission pour ce filtre.</p>' : '') + '</div>';
  }

  function afficherPilotage(c) {
    var d = PILOTAGE, pr = Object.create(null);
    if (d) (d.prs || []).forEach(function (x) { pr[x.numero] = x; });
    var html = '<div class="box"><div class="pilot-tete"><div><h2>' + I('chart') + 'Pilotage du projet</h2><p class="petit">Chantiers, pull requests et recette automatique. Une fusion ne vaut pas validation en production.</p></div>' +
      '<button class="btn principal" id="pilot-refresh"' + (pilotageEnCours ? ' disabled' : '') + '>' + (pilotageEnCours ? 'Actualisation…' : 'Actualiser') + '</button></div>';
    if (d) {
      html += '<p class="petit">Dernière lecture GitHub : ' + esc(new Date(d.date).toLocaleString('fr-FR')) + ' · Suivi revu le ' + esc(d.revue) + '.</p>' +
        (d.ancien ? '<p class="ko" role="status">Données anciennes — état actuel non confirmé.</p>' : '') +
        (d.partiel ? '<p class="ko" role="status">Certaines informations ne sont pas vérifiées.</p>' : '') +
        (d.message ? '<p class="petit" role="status">' + esc(d.message) + '</p>' : '');
      var prioritaires = d.chantiers.filter(function (x) { return x.priorite === 'P0' && x.etat !== 'valide' && x.etat !== 'suspendu'; }).length;
      var ouvertes = d.prs.filter(function (x) { return x.etat === 'ouverte' || x.etat === 'brouillon'; }).length;
      var aVerifier = d.chantiers.filter(function (x) { return x.etat === 'livre' || x.etat === 'recette'; }).length;
      html += '<div class="chiffres"><div class="chiffre"><b>' + prioritaires + '</b><small>Chantiers P0 actifs</small></div><div class="chiffre"><b>' + ouvertes + '</b><small>PR suivies ouvertes</small></div><div class="chiffre"><b>' + aVerifier + '</b><small>Chantiers à qualifier</small></div></div>' +
        '<div class="actions" role="group" aria-label="Vues du pilotage" style="margin-top:12px">' + [['chantiers','Chantiers'],['moteurs','Moteurs'],['missions','Missions IA']].map(function (v) { return '<button class="btn' + (pilotageVue === v[0] ? ' principal' : '') + '" data-pilot-vue="' + v[0] + '" aria-pressed="' + (pilotageVue === v[0]) + '">' + v[1] + '</button>'; }).join('') + '</div>' +
        (pilotageVue === 'chantiers' ? '<label for="pilot-filtre">Afficher</label><select id="pilot-filtre"><option value="tous">Tous les chantiers</option><option value="P0">Priorité P0</option><option value="P1">Priorité P1</option><option value="P2">Priorité P2</option><option value="P3">Priorité P3</option><option value="livre">Livraisons à qualifier</option><option value="recette">Recettes à confirmer</option></select>' : '');
    }
    html += (pilotageErreur ? '<p class="ko" role="alert">' + esc(pilotageErreur) + '</p>' : '') + (!d && pilotageEnCours ? '<p class="petit" role="status">Lecture de GitHub…</p>' : '') + pilotageSigles() + '</div>';
    if (d && pilotageVue === 'moteurs') html += pilotageMoteurs(d);
    if (d && pilotageVue === 'missions') html += pilotageMissions(d);
    if (d && pilotageVue === 'chantiers') {
      var chantiers = d.chantiers.filter(function (x) { return pilotageFiltre === 'tous' || x.priorite === pilotageFiltre || x.etat === pilotageFiltre; }).slice().sort(function (a,b) { return a.priorite.localeCompare(b.priorite); });
      html += '<div class="pilot-cartes">' + chantiers.map(function (x) {
        var p = pr[x.pr], ci = p && p.ci;
        return '<article class="box pilot-carte"><div class="pilot-tete"><h3>' + esc(x.id) + ' — ' + esc(x.titre) + '</h3><span class="etiq ' + (x.priorite === 'P0' ? 'nouveau' : '') + '">' + esc(x.priorite) + '</span></div>' +
          '<p class="pilot-badges"><span class="etiq">' + esc(P_ETATS[x.etat] || 'Non vérifié') + '</span>' +
          (p ? ' <span class="etiq">' + esc(P_PR[p.etat] || 'PR non vérifiée') + '</span>' : '') +
          (ci ? ' <span class="etiq ' + (ci.etat === 'reussie' ? 'publie' : ci.etat === 'echec' ? 'nouveau' : '') + '">' + esc(P_CI[ci.etat] || 'CI non vérifiée') + '</span>' : '') + '</p>' +
          '<p class="petit">Responsable : ' + esc(x.responsable) + '</p><p><strong>Prochaine action :</strong> ' + esc(x.action) + '</p>' +
          '<details><summary>Dépendances et critères de validation</summary><p>' + esc(x.dependances) + '</p><p>' + esc(x.validation) + '</p>' + (p && p.sha ? '<p class="petit">Tête PR : <code>' + esc(p.sha.slice(0, 12)) + '</code></p>' : '') + '</details>' +
          '<div class="actions">' + (x.pr ? lienPilotage(P_REPO + '/pull/' + x.pr, 'PR #' + x.pr) : '') +
          (ci && ci.id ? lienPilotage(P_REPO + '/actions/runs/' + ci.id, 'Recette CI') : '') +
          (x.reference ? lienPilotage(P_REPO + '/blob/main/' + x.reference, 'Cahier des charges') : '') + '</div></article>';
      }).join('') + (!chantiers.length ? '<p class="vide">Aucun chantier pour ce filtre.</p>' : '') + '</div>';
      html += '<div class="box"><h2>Autres PR ouvertes</h2>' + (d.autres.length ? d.autres.map(function (p) {
        return '<div class="carte"><h3>' + esc(p.titre) + '</h3><p class="petit">' + esc(P_PR[p.etat]) + ' · Non associée au manifeste</p>' + lienPilotage(P_REPO + '/pull/' + p.numero, 'PR #' + p.numero) + '</div>';
      }).join('') : '<p class="petit">Aucune autre PR dans la liste reçue.</p>') +
        (d.autresTotal > d.autres.length || d.listeLimitee ? '<p class="petit">Liste limitée. Consultez GitHub pour toutes les PR.</p>' : '') +
        lienPilotage(P_REPO + '/pulls', 'Toutes les PR GitHub') + '</div>';
    }
    c.innerHTML = html;
    $('pilot-refresh').onclick = function () { chargerPilotage(true); };
    if ($('pilot-filtre')) { $('pilot-filtre').value = pilotageFiltre; $('pilot-filtre').onchange = function () { pilotageFiltre = this.value; afficherPilotage(c); }; }
    if ($('pilot-agent')) { $('pilot-agent').value = pilotageAgent; $('pilot-agent').onchange = function () { pilotageAgent = this.value; afficherPilotage(c); }; }
    c.querySelectorAll('[data-pilot-vue]').forEach(function (b) { b.onclick = function () { pilotageVue = b.dataset.pilotVue; afficherPilotage(c); }; });
    c.querySelectorAll('[data-pilot-copy]').forEach(function (b) { b.onclick = function () {
      var zone = $('pilot-prompt-' + b.dataset.pilotCopy);
      if (!zone) return;
      zone.focus(); zone.select();
      function selection() { b.textContent = 'Texte sélectionné — copiez-le'; }
      if (!navigator.clipboard || !navigator.clipboard.writeText) return selection();
      navigator.clipboard.writeText(zone.value).then(function () { b.textContent = 'Mission copiée'; }, selection);
    }; });
  }
  function chargerPilotage(force) {
    if (pilotageEnCours) return;
    pilotageEnCours = true; pilotageErreur = '';
    if (onglet === 'pilotage') afficherPilotage($('contenu'));
    appel('apiPilotage', [force === true], function (d) {
      PILOTAGE = d; pilotageEnCours = false;
      if (onglet === 'pilotage') afficherPilotage($('contenu'));
    }, function (m) {
      pilotageEnCours = false; pilotageErreur = m;
      if (PILOTAGE) PILOTAGE.ancien = true;
      if (onglet === 'pilotage') afficherPilotage($('contenu'));
    });
  }
  function vuePilotage(c) { afficherPilotage(c); chargerPilotage(false); }
  setInterval(function () { if (onglet === 'pilotage' && !document.hidden) chargerPilotage(false); }, 900000);

  /* ---------- Mascottes : prompts ChatGPT pour redessiner une mascotte ou une posture (au féminin, au masculin, neutre) ---------- */
  var IMG = 'https:\/\/leian.github.io/UNIVERSALQUIZ/themes/';
  var M_THEMES = [['petits', 'Petits (maternelle)', 'petite salopette en jean bleu sur un t-shirt rayé rouge et blanc (pas de ventre nu), foulard rouge noué au cou, chaussures rondes rouges, tête nue (aucun couvre-chef)', 'tout-petit de 3 à 5 ans : très petite et toute ronde, 2 têtes de haut (la part de socca fait la MOITIÉ de sa hauteur), part de socca courte et bien arrondie aux coins, bras et jambes courts et potelés, petites mains rondes, très grands yeux brillants, joues roses, petit nez, expressions naïves et émerveillées'], ['lecteurs', 'Lecteurs (CP-CE1)', 'cartable sur le dos, livre ouvert à la main, t-shirt blanc, short bleu, baskets', 'enfant de 6 à 7 ans : encore petite et ronde, 2,4 têtes de haut, coins de la socca arrondis, bras et jambes un peu plus longs que chez les tout-petits, grands yeux, légères joues roses, expressions enjouées'],
    ['explorateurs', 'Explorateurs (CE2-CM2)', 'tête nue (aucun couvre-chef), sac à dos, loupe à la main, chemisette claire, short beige à poches, chaussures de marche', 'enfant de 8 à 10 ans : 2,7 têtes de haut, corps plus long et plus tonique, bras et jambes de longueur normale, yeux un peu moins grands, plus de joues roses, air curieux et dynamique'], ['college', 'Collège', 'sweat à capuche bleu, casque audio autour du cou, short en jean, baskets, skateboard à côté (accueil seulement)', 'ado de 11 à 14 ans : plus grande et élancée, 3 têtes de haut, part de socca plus longue aux coins plus nets, jambes un peu plus longues qu\'en primaire, yeux en amande moins ronds, pas de joues roses, expressions d\'ado (sourire en coin, regard malicieux, un peu de nonchalance)'],
    ['lycee-gothique', 'Lycée gothique', 'veste noire style cuir, t-shirt violet avec une lune, bracelets noirs, pantalon noir, bottes noires', 'grand ado de 15 à 18 ans : la plus élancée des mascottes d\'élèves, 3,4 têtes de haut, épaules plus larges, jambes d\'ado (sans excès), traits du visage plus fins et plus affirmés, yeux en amande, attitude assurée et un peu mystérieuse ; sans longs cils'],
    ['parent', 'Parent', 'costume bleu marine complet (veste ET pantalon assortis), chemise blanche, cravate rouge, chaussures de ville noires, tasse de café à la main', 'adulte : proportions d\'adulte, 3,4 têtes de haut, MÊME TAILLE que la mascotte du lycée mais plus mûre (épaules et carrure d\'adulte), silhouette droite et posée, visage d\'adulte : yeux plus petits et en amande (pas de grands yeux ronds d\'enfant), sourcils fins, une ou deux rides légères au coin des yeux, petit sourire posé bouche fermée ou à peine ouverte, tête plus petite par rapport au corps qu\'un enfant, jambes d\'épaisseur normale avec un vrai pantalon, gestes mesurés ; rien d\'enfantin']];
  /* proportions mesurées en « hauteurs de tête » : la mascotte grandit régulièrement, l'adulte est la plus grande ; jambes jamais démesurées */
  var M_PROP = { petits: [2, 25], lecteurs: [2.4, 28], explorateurs: [2.7, 31], college: [3, 34], 'lycee-gothique': [3.4, 36], parent: [3.4, 36] };
  /* saisons : 1 à 2 accessoires imposés, identiques pour toutes les classes */
  var M_POSES = [['six-seven', '67 (Six-Seven)', 'Les deux mains tendues devant, paumes vers le haut, qui montent et descendent en alternance comme une balance qui pèse deux options, air faussement sérieux.'],
    ['moue', 'Gen Z Pout', 'Regard vide et blasé, lèvres pincées et poussées vers le haut en petite moue, tête immobile, léger battement de paupières.'],
    ['for-sure', 'For Sure', 'Lunettes de soleil d\'aviateur, sourire nonchalant, tête légèrement penchée, petit hochement de tête sûr de soi.'],
    ['je-men-fous', 'Je m\'en fiche', 'Hausse les épaules, une paille à la bouche, tient un verre de grenadine ; hausse les épaules puis reprend tranquillement une gorgée.'],
    ['retourne', 'Distracted Boyfriend', 'Marche vers l\'avant puis tourne brusquement la tête par-dessus l\'épaule, bouche en « o », pour fixer une étoile dorée qui passe à côté.'],
    ['clin-doeil', 'Clin d\'œil pistolet', 'Les deux mains en « pistolets de doigts » pointés vers l\'avant, clin d\'œil complice et grand sourire, petit mouvement des mains en rythme.'],
    ['mewing', 'Mewing', 'Menton levé très haut, mâchoire serrée et bien dessinée, regard vers le haut, air très concentré et un peu fier.'],
    ['toc-toc', 'Toc Toc', 'Saute à cloche-pied tout en mimant de frapper à une porte invisible avec le poing, deux petits coups à chaque saut.'],
    ['aura', 'Battle d\'aura', 'Enchaîne des gestes absurdes et dramatiques pour dégager du charisme : main sur le front, pose de héros, tour sur soi, doigt pointé vers le ciel.'],
    ['sigma', 'Sigma Boy', 'Regard déterminé, épaules en arrière, poing serré levé à hauteur de poitrine, petit mouvement de tête décidé.'],
    ['duckface', 'Duckface', 'Joues creusées, lèvres en bec de canard, regard en coin, téléphone tenu à bout de bras comme pour un selfie.'],
    ['soupir', 'Chouette française', 'Tête penchée, bouche ouverte en « ouhh », gros soupir exagéré, une main qui balaie l\'air d\'un geste blasé (sans cigarette).'],
    ['pas-french', 'I don\'t wanna be French', 'Bras croisés, regard de mépris face à nous, menton levé, petit mouvement de tête de refus.'],
    ['spiki', 'Spiki', 'Corps penché en avant, totalement absorbé par une action (taper très vite sur un petit clavier), regard fixe et yeux ronds.'],
    ['ehho', 'Ehho Ehho', 'Tête de travers, yeux écarquillés, les deux mains près des joues en surprise dramatique, petits sursauts.'],
    ['ours', 'Ours polaire', 'Déguisé en ours polaire (capuche avec oreilles rondes), assis dans la neige, regard fixe vers nous, quelques flocons.'],
    ['last-dance', 'The Last Dance', 'Deux exemplaires identiques de la mascotte côte à côte qui dansent parfaitement en synchronisation : bras qui balancent, pas de côté. Les deux tiennent ensemble dans chaque case.'],
    ['uk', 'U+K Dance', 'Les bras qui forment la lettre U au-dessus de la tête, puis la lettre K, en rythme, avec énergie.'],
    ['babydoll', 'Babydoll Dance', 'Deux pas de côté avec une rotation des hanches, bras souples, petit sourire.'],
    ['cri', 'Chicken Jockey', 'Bras tendus droit devant, bouche grande ouverte en train de pousser un cri de victoire joyeux.']];
  var M_ALLURES = { f: ['Au féminin', 'socca-f-nouvelle.png', 'une part de socca niçoise, pointe vers le BAS, grand bord croustillant en haut, barrette étoile dorée dans le coin en haut à droite, grands yeux avec cils'],
    m: ['Au masculin', 'socca-m.png', 'une part de socca niçoise, pointe vers le HAUT, bord croustillant en bas, sourcils un peu épais, petit épi de cheveux au sommet'] };
  var M_CHOIX = { quoi: 'petits', allure: 'f', img: 'accueil' };
  /* une image à la fois (28 nov. 2026) : accueil d'abord (toise + mascotte actuelle), puis les autres par modification de l'accueil */
  var M_IMAGES = [['accueil', 'Accueil', 'fait coucou d\'une main, grand sourire'], ['bravo', 'Bravo', 'explose de joie, les deux bras levés, quelques confettis autour'],
    ['encouragement', 'Encouragement', 'sourire doux et bienveillant, pouce levé'], ['reflexion', 'Réflexion', 'une main au menton, regard vers le haut, petit point d\'interrogation au-dessus de la tête']];
  /* instructions à coller une fois dans un Projet ChatGPT « SoccaQuiz mascottes » : les prompts ci-dessous les supposent */
  var M_PROJET = 'Tu dessines la mascotte de SoccaQuiz, une appli de révision pour enfants : une part de socca niçoise avec des bras et des jambes jaunes, style dessin animé mignon, trait brun foncé, couleurs vives, ton drôle et bienveillant.\n\nRÈGLES PERMANENTES, pour chaque image :\n- UNE seule image par demande, carrée 1024 × 1024, fond blanc uni, la mascotte entière en pied, centrée, avec de la marge (rien ne touche le bord).\n- Aucun texte, aucun cadre, aucune ombre au sol, aucun décor. Aucune personne réelle, aucun logo, aucun personnage connu.\n- Une tête, deux bras, deux mains, deux jambes ; rien de coupé, rien qui flotte.\n- Mascottes de base : TÊTE NUE, aucun couvre-chef ni rien sur la tête (les accessoires de saison seront posés dessus ensuite). Un seul bas, une seule paire de chaussures, un seul accessoire autour du cou.\n- JAMAIS de foulard ni de vêtement rouge noué autour de la taille (ça ressemble à une couche), même si une image jointe en montre un : le bas, c\'est celui de la tenue décrite (short, pantalon…). Seule exception : les petits, foulard rouge noué au COU.\n- Allure féminine : socca pointe vers le BAS, grand bord croustillant en HAUT, barrette étoile dorée dans le coin, cils. Allure masculine : socca pointe vers le HAUT, bord croustillant en BAS, sourcils un peu épais, petit épi au sommet (sauf sous un couvre-chef).\n- Proportions : toujours celles de la TOISE quand je la joins (des petits, 2 têtes de haut, au lycée et au parent, environ 3,4 têtes, de même taille ; jambes jamais longues ni filiformes). Une mascotte jointe ne sert que pour la tête et la tenue, jamais pour les proportions.\n- Quand je demande de MODIFIER une image : garde exactement le même personnage, la même tenue, les mêmes couleurs, proportions, taille et cadrage ; ne change que ce que je demande.\n- Écris dans ton message (jamais dans l\'image) le nom de fichier que je te donne.\n- Si une image que j\'annonce manque, dis-le et attends.';
  function mImage(quoi, allure, img) {
    var th = M_THEMES.filter(function (x) { return x[0] === quoi; })[0] || M_THEMES[0];
    var po = M_IMAGES.filter(function (x) { return x[0] === img; })[0], pr = M_PROP[th[0]];
    var dos = th[0] + '-' + allure, nom = dos + '-' + img + '.png', court = th[1].replace(/ \(.*/, '');
    if (img !== 'accueil') return { nom: nom, dossier: dos, titre: court, joindre: [], actuelle: IMG + dos + '/' + img + '.webp',
      prompt: 'Modifie l\'image Accueil validée (si c\'est une nouvelle conversation, c\'est l\'image jointe).\nNouvelle pose et expression : ' + po[2] + '.\nNom : ' + nom };
    var joindre = [{ u: IMG + 'reference/toise-' + allure + '.png', t: 'la toise : les proportions de chaque âge' }, { u: IMG + dos + '/accueil.webp', t: 'la mascotte actuelle « ' + court + ' »' }];
    return { nom: nom, dossier: dos, titre: court, joindre: joindre, actuelle: IMG + dos + '/accueil.webp',
      correction: 'Garde exactement la même image. Ne réduis QUE la tête (environ 30 % plus petite) : le corps, les bras, les jambes, la tenue et la pose gardent EXACTEMENT leur taille et leur place, seul le dessus de l\'image descend. Résultat attendu : hauteur totale = ' + String(pr[0]).replace('.', ',') + ' fois la hauteur de la tête, comme sur la toise. Si les jambes dépassent ' + pr[1] + ' % de la hauteur, raccourcis-les et allonge le buste d\'autant.',
      prompt: 'Nouvelle mascotte : « ' + court + ' », allure ' + (allure === 'f' ? 'féminine' : 'masculine') + '.\nImage 1 = la toise. Image 2 = la mascotte actuelle « ' + court + ' » (tête et tenue seulement).\n' +
        'Pose : de face, ' + (th[0] === 'parent' ? po[2].replace('grand sourire', 'sourire posé') : po[2]) + '.\n' +
        'Tête : à la taille de la tête de la toise (1/' + String(pr[0]).replace('.', ',') + ' de la hauteur totale, bord croustillant compris), PAS à la taille de l\'image 2.\n' + 'Proportions : silhouette « ' + court.replace('Lycée gothique', 'Lycée') + ' » de la toise : ' + String(pr[0]).replace('.', ',') + ' têtes de haut, jambes ≈ ' + pr[1] + ' % de la hauteur. Âge : ' + th[3] + '.\n' +
        'Tenue : ' + th[2] + '. Mêmes couleurs que l\'image 2. Tête nue.\nNom : ' + nom };
  }

  function vueMascottes(c) { return vueMascottesImage(c); }

  /* ---------- Saisons : accessoires posés sur les mascottes de base (outils/saisons.py), placement corrigé à la main ---------- */
  var SA = { d: null, saison: 'noel', allure: 'f', pose: 'accueil', theme: 'lecteurs', sel: 0, v: Date.now() };
  var SA_THEMES = [['petits', 'Petits'], ['lecteurs', 'Lecteurs'], ['explorateurs', 'Explorateurs'], ['college', 'Collège'], ['lycee-gothique', 'Lycée'], ['parent', 'Parent']];
  var SA_POSES = [['accueil', 'Accueil'], ['bravo', 'Bravo'], ['encouragement', 'Encouragement'], ['reflexion', 'Réflexion']];
  var SA_SAISONS = [['noel', 'Noël'], ['hiver', 'Hiver'], ['paques', 'Pâques'], ['printemps', 'Printemps'], ['ete', 'Été'], ['rentree', 'Rentrée'], ['halloween', 'Halloween'], ['automne', 'Automne']];
  function saPlace(cle, id) { var r = SA.d.reglages[cle], a = SA.d.auto[cle]; return (r && r[id]) || (a && a[id]) || null; }
  function saScene(theme, E, HAUT, edit, pose) {
    pose = pose || SA.pose;
    if (SA.publie && !edit) return '<div class="sa-scene" data-th="' + theme + '" data-pose="' + pose + '" style="width:' + 384 * E + 'px;height:' + 384 * E + 'px;background:var(--bg);border-radius:12px;overflow:hidden;cursor:pointer"><img src="' + esc(IMG + 'saisons/' + SA.saison + '-' + theme + '-' + SA.allure + '/' + pose + '.webp?v=' + SA.v) + '" alt="" style="width:100%;height:100%;pointer-events:none" onerror="this.style.visibility=\'hidden\'"></div>';
    var cle = theme + '-' + SA.allure + '/' + pose, acc = SA.d.catalogue.accessoires.filter(function (a) { return a.saison === SA.saison; });
    return '<div class="sa-scene" data-th="' + theme + '" data-pose="' + pose + '"' + (edit ? ' data-edit="1"' : '') + ' style="position:relative;width:' + 384 * E + 'px;height:' + (384 + HAUT) * E + 'px;background:var(--bg);border-radius:12px;overflow:hidden;touch-action:none;' + (edit ? '' : 'cursor:pointer') + '">' +
      '<img src="' + esc(IMG + theme + '-' + SA.allure + '/' + pose + '.webp?v=' + SA.v) + '" alt="" style="position:absolute;left:0;top:' + HAUT * E + 'px;width:' + 384 * E + 'px;height:' + 384 * E + 'px;pointer-events:none">' +
      acc.map(function (a, i) {
        var p = saPlace(cle, a.id); if (!p || p[2] <= 0 || SA.d.dispo.indexOf(a.id) < 0) return '';
        return '<img data-acc="' + i + '" src="' + esc(IMG + 'accessoires-saison/' + a.id + '.png?v=' + SA.v) + '" alt="" draggable="false" style="position:absolute;left:' + p[0] * E + 'px;top:' + (HAUT + p[1]) * E + 'px;width:' + p[2] * E + 'px;transform:translate(-50%,-50%) rotate(' + p[3] + 'deg);' + (edit ? (i === SA.sel ? 'outline:2px dashed var(--rouge);cursor:move' : 'opacity:.85;pointer-events:none') : 'pointer-events:none') + '">';
      }).join('') + '</div>';
  }
  document.addEventListener('keydown', function (e) { if (SA.touche) SA.touche(e); });
  function vueSaisons(c) {
    SA.touche = null;
    if (!SA.d) { c.innerHTML = MSG + '<div class="box"><p class="petit">Lecture des accessoires sur GitHub…</p></div>'; appel('apiSaisonsDonnees', [], function (d) { SA.d = d; vueSaisons(c); }); return; }
    var d = SA.d, cat = d.catalogue.accessoires, acc = cat.filter(function (a) { return a.saison === SA.saison; });
    var manque = cat.filter(function (a) { return d.dispo.indexOf(a.id) < 0; });
    var prompt = 'Dessine UNE seule image carrée, fond blanc uni, partagée en une grille INVISIBLE de 4 colonnes × 4 lignes de cases égales (pas de traits de grille).\nDans chaque case, bien centré et avec beaucoup de marge, UN seul objet, dans cet ordre (ligne par ligne, de gauche à droite) :\n' +
      cat.map(function (a, i) { return (i + 1) + '. ' + a.nom + (a.place === 'tete' ? ' (vu de face, prêt à poser sur une tête)' : ''); }).join('\n') + '\n' + (cat.length < 16 ? (cat.length + 1) + (cat.length < 15 ? ' à 16' : '') + '. case vide.\n' : '') +
      'Style : celui de la mascotte jointe (dessin animé mignon, trait brun foncé épais, couleurs vives). Objets seuls : aucun personnage, aucun texte, aucune ombre au sol, aucun cadre. Les couvre-chefs ont à peu près tous la même largeur.';
    var msgClaude = 'Intègre la planche d\'accessoires de saison jointe (accessoires-saison.png) : python3 outils/saisons.py planche <fichier>, regarde l\'aperçu des mascottes composées, refuse un accessoire raté, puis tests, commit et push.';
    var zone = function (id, t, r) { return '<textarea id="' + id + '" readonly rows="' + r + '" style="width:100%;font:inherit;font-size:.85rem;padding:10px;border-radius:10px;border:1px solid var(--line)">' + esc(t) + '</textarea>'; };
    var sel = function (id, opts, val) { return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
    var cleSel = SA.theme + '-' + SA.allure + '/' + SA.pose, E = Math.max(.6, Math.min(1.1, ((c.clientWidth || 500) - 60) / 384)), HAUT = 110;
    var a = acc[SA.sel] || acc[0], p = a && saPlace(cleSel, a.id), corrige = !!(d.reglages[cleSel] && a && d.reglages[cleSel][a.id]);
    c.innerHTML = MSG + '<div class="box"><h2>' + I('star') + 'Mascottes de saison</h2><p class="petit">Les costumes de saison ne sont plus dessinés un par un : chaque mascotte de base reçoit les accessoires de la saison (couvre-chef sur la tête, objet posé à côté). GitHub refait toutes les images du site tout seul, 2 à 3 minutes après chaque correction enregistrée ici ou chaque nouvelle mascotte de base.</p>' +
      '<details' + (manque.length ? ' open' : '') + '><summary><b>1. Les accessoires (' + (cat.length - manque.length) + ' / ' + cat.length + ' dessinés)</b></summary>' +
      '<p>' + cat.map(function (x) { return '<span style="display:inline-block;width:86px;margin:0 6px 8px 0;text-align:center;vertical-align:top"><img src="' + esc(IMG + 'accessoires-saison/' + x.id + '.png?v=' + SA.v) + '" alt="" style="width:64px;height:64px;object-fit:contain;background:var(--bg);border-radius:8px" onerror="this.style.visibility=\'hidden\'"><br><span class="petit">' + esc(x.nom.split(' ').slice(0, 3).join(' ')) + (d.dispo.indexOf(x.id) < 0 ? ' — à dessiner' : '') + '</span></span>'; }).join('') + '</p>' +
      '<p class="petit">Dans ChatGPT (Projet « SoccaQuiz mascottes ») : joins <a href="' + esc(IMG + 'lecteurs-f/accueil.webp') + '" target="_blank" rel="noopener" download>cette mascotte</a> (pour le style) et colle ce prompt. Enregistre l\'image sous <code>accessoires-saison.png</code> et donne-la à Claude.</p>' + zone('sa-prompt', prompt, 8) +
      '<div class="actions"><button type="button" class="btn principal" id="sa-copier">' + I('upload') + ' Copier le prompt</button> <button type="button" class="btn" id="sa-copier-claude">' + I('upload') + ' Copier le message pour Claude</button> <span id="sa-copie" class="petit" role="status"></span></div></details></div>' +
      '<div class="box"><h3>Saison affichée sur le site</h3><p class="petit">Pour toutes les familles (sauf celles qui ont coupé les décorations dans leurs Réglages). Mise en ligne 2 à 3 minutes après le choix.</p>' +
      '<p>' + sel('sa-forcee', [['', 'Selon la date (fonctionnement normal)'], ['aucune', 'Aucune décoration']].concat(SA_SAISONS.map(function (x) { return [x[0], 'Toujours ' + x[1]]; })), d.forcee || '') + ' <span id="sa-forcee-msg" class="petit" role="status"></span></p></div>' +
      '<div class="box"><h3>2. Vérifier et corriger</h3><div class="chiffres" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">' +
      '<label>Saison<br>' + sel('sa-saison', SA_SAISONS, SA.saison) + '</label><label>Allure<br>' + sel('sa-allure', [['f', 'Au féminin'], ['m', 'Au masculin']], SA.allure) + '</label></div>' +
      (acc.some(function (x) { return d.dispo.indexOf(x.id) < 0; }) ? '<p class="petit">⚠️ Il manque des accessoires de cette saison : elle n\'apparaîtra pas sur le site tant qu\'ils ne sont pas dessinés.</p>' : '') +
      '<div class="actions"><button type="button" class="btn" id="sa-rafr">↻ Rafraîchir les images</button> <label class="petit"><input type="checkbox" id="sa-publie"' + (SA.publie ? ' checked' : '') + '> Voir les images publiées sur le site</label></div>' +
      '<p class="petit">' + (SA.publie ? 'Vignettes = images réellement en ligne (refaites par GitHub 2 à 3 minutes après un enregistrement : clique sur « Rafraîchir » pour les recharger). ' : 'Vignettes = aperçu calculé tout de suite avec les places enregistrées. ') + 'Touche une image pour corriger ses accessoires (✎ = corrigée à la main).</p>' +
      '<div style="display:grid;grid-template-columns:auto repeat(4,auto);gap:6px;align-items:center;justify-content:start;overflow-x:auto">' +
      '<span></span>' + SA_POSES.map(function (p) { return '<b class="petit" style="text-align:center">' + p[1] + '</b>'; }).join('') +
      SA_THEMES.map(function (t) { return '<b class="petit">' + t[1] + '</b>' + SA_POSES.map(function (p) { var choisi = t[0] === SA.theme && p[0] === SA.pose; return '<div style="text-align:center;border-radius:12px' + (choisi ? ';outline:3px solid var(--rouge)' : '') + '">' + saScene(t[0], .26, HAUT, false, p[0]) + (d.reglages[t[0] + '-' + SA.allure + '/' + p[0]] ? '<span class="petit">✎</span>' : '') + '</div>'; }).join(''); }).join('') + '</div>' +
      (a ? '<h3>' + esc(SA_THEMES.filter(function (t) { return t[0] === SA.theme; })[0][1]) + ' — ' + esc(SA_POSES.filter(function (p) { return p[0] === SA.pose; })[0][1]) + '</h3>' +
        '<div class="actions">' + acc.map(function (x, i) { var q = saPlace(cleSel, x.id), vu = !q || q[2] > 0; return '<span style="display:inline-flex;align-items:center;gap:4px;margin-right:10px"><input type="checkbox" data-sa-vu="' + i + '"' + (vu ? ' checked' : '') + ' title="Afficher cet accessoire sur cette image"><button type="button" class="btn' + (i === SA.sel ? ' principal' : '') + '" data-sa-acc="' + i + '"' + (vu ? '' : ' style="text-decoration:line-through;opacity:.6"') + '>' + esc(x.nom.split(' ').slice(0, 3).join(' ')) + '</button></span>'; }).join('') + '</div><p class="petit">Case décochée = accessoire retiré de cette image (pense à enregistrer).</p>' +
        '<div style="margin:8px auto;width:' + 384 * E + 'px">' + saScene(SA.theme, E, HAUT, true) + '</div>' +
        (p && p[2] > 0 ? '<div class="chiffres" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><label>Taille : <b id="sa-tv">' + p[2] + '</b><br><input type="range" id="sa-taille" min="20" max="380" value="' + p[2] + '"></label><label>Rotation : <b id="sa-rv">' + p[3] + '°</b><br><input type="range" id="sa-rot" min="-45" max="45" value="' + p[3] + '"></label></div>' +
          '<p class="petit">Fais glisser l\'accessoire encadré pour le déplacer, ou utilise les flèches du clavier (Maj + flèche : 10 fois plus loin). ' + (corrige ? 'Placement corrigé à la main.' : 'Placement automatique.') + '</p>' : '<p class="petit">' + (p ? 'Accessoire retiré de cette image : coche sa case pour le remettre.' : 'Accessoire pas encore dessiné.') + '</p>') +
        '<div class="actions"><button type="button" class="btn principal" id="sa-enreg">' + I('upload') + ' Enregistrer cette mascotte</button> <button type="button" class="btn" id="sa-auto">Remettre la place automatique</button>' + ' <button type="button" class="btn" id="sa-dupl">Copier ces places sur les 3 autres images</button> <button type="button" class="btn" id="sa-serie">Copier sur toute la série (' + (SA.allure === 'f' ? 'féminin' : 'masculin') + ' – ' + esc(SA_SAISONS.filter(function (x) { return x[0] === SA.saison; })[0][1]) + ')</button>' + ' <span id="sa-etat" class="petit" role="status"></span></div>' : '') + '</div>';
    var copier = function (t, ok) { var x = document.createElement('textarea'); x.value = t; x.style.position = 'fixed'; x.style.opacity = '0'; document.body.appendChild(x); x.select(); var r = false; try { r = document.execCommand('copy'); } catch (e) {} x.remove(); if (!r && navigator.clipboard) navigator.clipboard.writeText(t).then(ok); else if (r) ok(); };
    $('sa-copier').onclick = function () { copier(prompt, function () { $('sa-copie').textContent = '✅ Prompt copié'; }); };
    $('sa-copier-claude').onclick = function () { copier(msgClaude, function () { $('sa-copie').textContent = '✅ Message copié'; }); };
    $('sa-rafr').onclick = function () { SA.d = null; SA.v = Date.now(); vueSaisons(c); };
    $('sa-forcee').onchange = function () {
      var v = this.value, m = $('sa-forcee-msg'); this.disabled = true; m.textContent = 'Enregistrement sur GitHub…';
      appel('apiSaisonForcer', [v], function (r) { $('sa-forcee').disabled = false; if (r && r.erreur) { m.textContent = '⚠️ ' + r.erreur; return; } SA.d.forcee = r.forcee; m.textContent = '✅ Enregistré : en ligne sur le site dans 2 à 3 minutes.'; }, function (e) { $('sa-forcee').disabled = false; m.textContent = '⚠️ ' + e; });
    };
    $('sa-publie').onchange = function () { SA.publie = this.checked; SA.v = Date.now(); vueSaisons(c); };
    [['sa-saison', 'saison'], ['sa-allure', 'allure']].forEach(function (x) { $(x[0]).onchange = function () { SA[x[1]] = this.value; SA.sel = 0; vueSaisons(c); }; });
    Array.prototype.forEach.call(c.querySelectorAll('.sa-scene:not([data-edit])'), function (s) { s.onclick = function () { SA.theme = s.getAttribute('data-th'); SA.pose = s.getAttribute('data-pose'); SA.sel = 0; vueSaisons(c); }; });
    Array.prototype.forEach.call(c.querySelectorAll('[data-sa-acc]'), function (b) { b.onclick = function () { SA.sel = +b.getAttribute('data-sa-acc'); vueSaisons(c); }; });
    if (!a) return;
    var reg = function () { var r = d.reglages[cleSel] = d.reglages[cleSel] || {}; acc.forEach(function (x) { if (!r[x.id]) { var q = saPlace(cleSel, x.id); if (q) r[x.id] = q.slice(); } }); return r; };
    $('sa-auto').onclick = function () { if (d.reglages[cleSel]) delete d.reglages[cleSel][a.id]; if (d.reglages[cleSel] && !Object.keys(d.reglages[cleSel]).length) delete d.reglages[cleSel]; vueSaisons(c); $('sa-etat').textContent = 'Place automatique : pense à enregistrer.'; };
    Array.prototype.forEach.call(c.querySelectorAll('[data-sa-vu]'), function (k) { k.onchange = function () {
      var x = acc[+k.getAttribute('data-sa-vu')], r = reg(); if (!r[x.id]) return;
      r[x.id][2] = (k.checked ? 1 : -1) * Math.abs(r[x.id][2] || 100); SA.sel = +k.getAttribute('data-sa-vu'); vueSaisons(c); $('sa-etat').textContent = 'Modifié : pense à enregistrer.'; }; });
    if ($('sa-dupl')) $('sa-dupl').onclick = function () {
      var b = this, places = {}, lot = {};
      acc.forEach(function (x) { var q = saPlace(cleSel, x.id); if (q) places[x.id] = q.slice(); });
      ['accueil', 'bravo', 'encouragement', 'reflexion'].forEach(function (p) { var k = SA.theme + '-' + SA.allure + '/' + p; lot[k] = Object.assign({}, d.reglages[k] || {}, JSON.parse(JSON.stringify(places))); });
      b.disabled = true; $('sa-etat').textContent = 'Enregistrement des 4 images…';
      appel('apiSaisonsEnregistrer', [lot], function (r) { d.reglages = r.reglages; b.disabled = false; $('sa-etat').textContent = '✅ Places copiées sur les 4 images (Accueil, Bravo, Encouragement, Réflexion) et enregistrées : GitHub refait les images d\'ici 2 à 3 minutes.'; }, function (m) { b.disabled = false; $('sa-etat').textContent = ''; erreur(m); });
    };
    /* toute la série = les 6 classes × 4 images de cette allure et de cette saison ; la correction est reportée
       par rapport à la place automatique de chaque image (même décalage, même agrandissement, même rotation),
       car la tête n'est pas au même endroit d'une mascotte à l'autre */
    $('sa-serie').onclick = function () {
      var b = this, lot = {}, n = 0;
      SA_THEMES.forEach(function (t) { ['accueil', 'bravo', 'encouragement', 'reflexion'].forEach(function (p) {
        var k = t[0] + '-' + SA.allure + '/' + p, cible = JSON.parse(JSON.stringify(d.reglages[k] || {}));
        acc.forEach(function (x) {
          var cur = saPlace(cleSel, x.id), a0 = (d.auto[cleSel] || {})[x.id], at = (d.auto[k] || {})[x.id];
          if (!cur || !a0 || !at) return;
          var r = at[2] / a0[2], w = Math.abs(cur[2]) / a0[2] * at[2];
          cible[x.id] = k === cleSel ? cur.slice() : [at[0] + (cur[0] - a0[0]) * r, at[1] + (cur[1] - a0[1]) * r, (cur[2] < 0 ? -1 : 1) * w, cur[3]];
        });
        lot[k] = cible; n++;
      }); });
      b.disabled = true; $('sa-etat').textContent = 'Enregistrement des ' + n + ' images de la série…';
      appel('apiSaisonsEnregistrer', [lot], function (r) { d.reglages = r.reglages; b.disabled = false; vueSaisons(c); $('sa-etat').textContent = '✅ Places reportées sur les ' + n + ' images de la série (6 classes × 4 images) et enregistrées : GitHub refait les images d\'ici 2 à 3 minutes. Vérifie les vignettes, puis corrige celles qui clochent.'; }, function (m) { b.disabled = false; $('sa-etat').textContent = ''; erreur(m); });
    };
    $('sa-enreg').onclick = function () {
      var b = this; b.disabled = true; $('sa-etat').textContent = 'Enregistrement…';
      appel('apiSaisonsEnregistrer', [cleSel, d.reglages[cleSel] || null], function (r) { d.reglages = r.reglages; b.disabled = false; $('sa-etat').textContent = '✅ Enregistré : les images du site seront refaites par GitHub d\'ici 2 à 3 minutes.'; }, function (m) { b.disabled = false; $('sa-etat').textContent = ''; erreur(m); });
    };
    if (!p) return;
    $('sa-taille').oninput = function () { var r = reg(); r[a.id][2] = +this.value; $('sa-tv').textContent = this.value; maj(); };
    $('sa-rot').oninput = function () { var r = reg(); r[a.id][3] = +this.value; $('sa-rv').textContent = this.value + '°'; maj(); };
    var el = c.querySelector('[data-sa-acc]') && c.querySelector('.sa-scene[data-edit]').querySelector('[data-acc="' + SA.sel + '"]'), depart = null;
    function maj() { var q = saPlace(cleSel, a.id); if (!el || !q) return; el.style.left = q[0] * E + 'px'; el.style.top = (HAUT + q[1]) * E + 'px'; el.style.width = q[2] * E + 'px'; el.style.transform = 'translate(-50%,-50%) rotate(' + q[3] + 'deg)'; }
    if (!el) return;
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); el.setPointerCapture(e.pointerId); depart = { x: e.clientX, y: e.clientY, p: saPlace(cleSel, a.id).slice() }; });
    el.addEventListener('pointermove', function (e) { if (!depart) return; var r = reg(); r[a.id][0] = Math.round(depart.p[0] + (e.clientX - depart.x) / E); r[a.id][1] = Math.round(depart.p[1] + (e.clientY - depart.y) / E); maj(); });
    el.addEventListener('pointerup', function () { depart = null; $('sa-etat').textContent = 'Modifié : pense à enregistrer.'; });
    /* flèches du clavier : 1 pixel (10 avec Maj) ; ignorées dans un champ, une liste ou un curseur */
    SA.touche = function (e) {
      var dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!dir || !document.body.contains(el) || /^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || '')) return;
      e.preventDefault(); var r = reg(), pas = e.shiftKey ? 10 : 1;
      r[a.id][0] += dir[0] * pas; r[a.id][1] += dir[1] * pas; maj(); $('sa-etat').textContent = 'Modifié : pense à enregistrer.';
    };
  }

  function vueMascottesImage(c) {
    var C = M_CHOIX, imgs = M_IMAGES;
    if (!M_THEMES.some(function (x) { return x[0] === C.quoi; })) C.quoi = M_THEMES[0][0];
    if (C.allure !== 'f' && C.allure !== 'm') C.allure = 'f';
    if (!imgs.some(function (x) { return x[0] === C.img; })) C.img = 'accueil';
    var P = mImage(C.quoi, C.allure, C.img);
    var tous = imgs.map(function (x) { return mImage(C.quoi, C.allure, x[0]).nom; });
    var msgClaude = 'Intègre ces images de mascotte dans SoccaQuiz (' + P.titre + ', ' + M_ALLURES[C.allure][0].toLowerCase() + ') : suis « Intégrer des planches de mascottes » de CLAUDE.md (python3 outils/integrer-planches.py avec les fichiers joints, images séparées, aperçu à regarder, tests, commit et push). Refuse une image ratée et dis-moi laquelle refaire.';
    var sel = function (id, opts, val) { return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
    var zone = function (id, t, r) { return '<textarea id="' + id + '" readonly rows="' + r + '" style="width:100%;font:inherit;font-size:.9rem;padding:10px;border-radius:10px;border:1px solid var(--line)">' + esc(t) + '</textarea>'; };
    c.innerHTML = '<div class="box"><h2>' + I('star') + 'Mascottes de base</h2>' +
      '<p class="petit">Les 12 mascottes de base (6 classes × 2 allures), chacune en 4 images : accueil, bravo, encouragement, réflexion. Les costumes de saison se font dans l\'onglet <b>Saisons</b> (accessoires posés dessus), les postures du collège et les autres récompenses dans l\'onglet <b>Récompenses</b>.</p>' +
      '<details class="petit" style="margin-bottom:10px"><summary><b>À faire une seule fois : le Projet ChatGPT « SoccaQuiz mascottes »</b></summary><p>Dans ChatGPT : <b>Projets → Nouveau projet</b> « SoccaQuiz mascottes », puis <b>Instructions</b> → colle le texte ci-dessous. Ouvre ensuite chaque conversation <b>dans ce projet</b>. Les images restent à joindre au message de l\'Accueil.</p>' + zone('m-projet', M_PROJET, 8) + '<div class="actions"><button type="button" class="btn" id="m-copier-projet">' + I('upload') + ' Copier les instructions du Projet</button> <span id="m-copie-projet" role="status"></span></div></details>' +
      '<p class="petit">Une conversation ChatGPT par mascotte (dans le Projet) : d\'abord l\'<b>Accueil</b> (avec la toise et la mascotte actuelle), refais-le jusqu\'à ce qu\'il soit bon, puis, dans la même conversation, les 3 autres images, qui modifient cet accueil.</p>' +
      '<div class="chiffres" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">' +
      '<label>Classe<br>' + sel('m-quoi', M_THEMES.map(function (x) { return [x[0], x[1]]; }), C.quoi) + '</label>' +
      '<label>Allure<br>' + sel('m-allure', [['f', M_ALLURES.f[0]], ['m', M_ALLURES.m[0]]], C.allure) + '</label>' +
      '<label>Image<br>' + sel('m-img', imgs.map(function (x, k) { return [x[0], (k + 1) + '. ' + x[1]]; }), C.img) + '</label></div>' +
      (P.joindre.length ? '<h3>1. Joins ces 2 images</h3><p>ChatGPT ne peut pas ouvrir les liens : enregistre-les et joins-les avec le prompt.</p><p>' + P.joindre.map(function (j, k) { return '<a href="' + esc(j.u) + '" target="_blank" rel="noopener" download style="display:inline-block;margin:0 8px 8px 0;text-align:center"><img src="' + esc(j.u) + '" alt="" style="height:110px;max-width:260px;object-fit:contain;background:var(--bg);border-radius:10px;display:block" onerror="this.replaceWith(document.createTextNode(\'(pas encore dessinée)\'))"><span class="petit">Image ' + (k + 1) + ' — ' + esc(j.t) + '</span></a>'; }).join('') + '</p>'
        : '<h3>1. Rien à joindre</h3><p class="petit">À envoyer dans la conversation où l\'Accueil a été validé. Nouvelle conversation : joins seulement l\'image d\'accueil validée.</p>') +
      '<p class="petit">Image actuelle : <img src="' + esc(P.actuelle) + '" alt="" style="height:70px;vertical-align:middle;background:var(--bg);border-radius:8px" onerror="this.replaceWith(document.createTextNode(\'(pas encore dessinée)\'))"></p>' +
      '<h3>2. Colle ce prompt</h3>' + zone('m-prompt', P.prompt, 7) +
      '<div class="actions"><button type="button" class="btn principal" id="m-copier">' + I('upload') + ' Copier le prompt</button> <span id="m-copie" class="petit" role="status"></span>' +
      (C.img !== imgs[imgs.length - 1][0] ? ' <button type="button" class="btn" id="m-suivante">Image suivante →</button>' : '') + '</div>' +
      '<h3>3. Donne les images à Claude</h3><p>Enregistre chaque image sous son nom (' + tous.map(function (n) { return '<code>' + esc(n) + '</code>'; }).join(', ') + '), donne-les ensemble à Claude (même échelle) avec ce message :</p>' + zone('m-claude', msgClaude, 4) +
      '<div class="actions"><button type="button" class="btn" id="m-copier-claude">' + I('upload') + ' Copier le message pour Claude</button> <span id="m-copie-claude" class="petit" role="status"></span></div>' +
      (P.joindre.length ? '<p class="petit"><b>Tête trop grosse ?</b> Plutôt que tout refaire, demande dans la même conversation : <i>« ' + esc(P.correction) + ' »</i> (à répéter si besoin).</p>' : '') + '<p class="petit">Image ratée : « Refais exactement la même image, mais corrige : … » (une seule correction à la fois). Ne passe à l\'image suivante qu\'avec un accueil parfait : les autres en héritent. Une nouvelle mascotte de base recompose aussi ses costumes de saison (GitHub, 2 à 3 minutes).</p></div>';
    $('m-copier-projet').onclick = function () { rCopier(M_PROJET, function () { $('m-copie-projet').textContent = '✅ Instructions copiées'; }); };
    $('m-copier').onclick = function () { rCopier(P.prompt, function () { $('m-copie').textContent = '✅ Prompt copié'; }); };
    $('m-copier-claude').onclick = function () { rCopier(msgClaude, function () { $('m-copie-claude').textContent = '✅ Message copié'; }); };
    if ($('m-suivante')) $('m-suivante').onclick = function () { var k = imgs.map(function (x) { return x[0]; }).indexOf(C.img); C.img = imgs[k + 1][0]; vueMascottes(c); };
    $('m-quoi').onchange = function () { C.quoi = this.value; C.img = 'accueil'; vueMascottes(c); };
    $('m-allure').onchange = function () { C.allure = this.value; C.img = 'accueil'; vueMascottes(c); };
    $('m-img').onchange = function () { C.img = this.value; vueMascottes(c); };
  }

  /* ---------- Récompenses : prompts pour les récompenses de chaque niveau, et placement des accessoires des petits ---------- */
  var R_ACC = [['chapeau de chef', 206, 45, 167, 132], ['couronne', 204, 45, 148, 122], ['casquette', 204, 56, 135, 111], ['écharpe', 209, 268, 228, 137],
    ['lunettes de soleil', 210, 164, 175, 73], ['nœud papillon', 211, 243, 111, 58], ['cape', 201, 305, 343, 130], ['bonnet', 205, 62, 149, 139],
    ['bandeau étoile', 207, 108, 128, 58], ['chapeau de pirate', 207, 68, 223, 151], ['chapeau de fête', 207, 60, 122, 146], ['étoile', 268, 224, 70, 66]];
  var R_CURIOSITES = ['sablier', 'astrolabe', 'globe terrestre', 'plume et encrier', 'microscope', 'boussole', 'lyre', 'longue-vue', 'livre ancien', 'fossile d\'ammonite', 'balance de Roberval', 'loupe',
    'carte au trésor', 'papillon épinglé', 'prisme', 'métronome', 'squelette de dinosaure', 'fiole de chimiste', 'rouleau de parchemin', 'planétaire', 'cristal de quartz', 'sextant', 'masque de théâtre', 'clé ancienne'];
  var R_MATIERES = ['français', 'maths', 'sciences', 'anglais', 'histoire', 'géographie'];
  /* idées de nouveaux mèmes / postures du collège (gestes amusants, sans personne réelle ni marque) */
  var R_IDEES = [['Le dab', 'Tête baissée dans le creux d\'un coude, l\'autre bras tendu en diagonale vers le haut, puis retour face à nous avec un grand sourire.'],
    ['Le floss', 'Hanches qui balancent d\'un côté pendant que les bras, tendus vers le bas, passent devant puis derrière le corps, très vite, air concentré.'],
    ['Le pas du crabe', 'Pas chassés de côté, bras en pinces de crabe qui claquent, air très sérieux.'],
    ['Le robot', 'Mouvements saccadés de robot : bras en angle droit qui pivotent par à-coups, tête qui tourne d\'un cran, regard fixe.'],
    ['Le moonwalk', 'Glisse en arrière sur la pointe des pieds en marchant, une main posée sur le chapeau imaginaire, air très cool.'],
    ['Le facepalm', 'Regarde une copie imaginaire, puis se plaque lentement une main sur le visage, soupir exagéré, épaules qui tombent.'],
    ['Le chef étoilé', 'Embrasse le bout de ses doigts réunis puis les ouvre en l\'air (« c\'est parfait ! »), yeux fermés de satisfaction.'],
    ['La victoire au ralenti', 'Saute très haut au ralenti, poing levé, cheveux et vêtements qui flottent, grand cri silencieux de joie.']];
  var R_CHOIX = { type: 'poupee', allure: 'f', pose: '', theme: 'animaux de la forêt', nom: '', desc: '', acc: R_ACC.map(function (a) { return a[0]; }).join('\n'), pos: {} };
  function rCopier(t, ok) { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); var r = false; try { r = document.execCommand('copy'); } catch (e) {} a.remove(); if (!r && navigator.clipboard) navigator.clipboard.writeText(t).then(ok); else if (r) ok(); }
  function vueRecompenses(c) {
    var C = R_CHOIX, TOUS = '*', allures = C.allure === TOUS ? ['f', 'm'] : [C.allure];
    var sel = function (id, opts, val) { return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
    var TYPES = [['poupee', 'Petits — socca à habiller (sans accessoire)'], ['accessoires', 'Petits — nouvelle planche de 12 accessoires'], ['placer', 'Petits — placer les accessoires sur la socca'],
      ['autocollants', 'Primaire — nouvel album de 24 autocollants'], ['posture', 'Collège — posture animée (mème) : nouvelle ou à redessiner'], ['curiosites', 'Lycée et adultes — cabinet de curiosités (24 objets)']];
    var avecAllure = ['poupee', 'posture', 'placer'].indexOf(C.type) >= 0;
    var tete = '<div class="chiffres" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><label>Quoi<br>' + sel('r-type', TYPES, C.type) + '</label>' +
      (avecAllure ? '<label>Allure<br>' + sel('r-allure', [['f', M_ALLURES.f[0]], ['m', M_ALLURES.m[0]]].concat(C.type === 'placer' ? [] : [[TOUS, 'Les deux allures']]), C.allure === TOUS && C.type === 'placer' ? 'f' : C.allure) + '</label>' : '') + '</div>';
    if (C.type === 'placer') { if (C.allure === TOUS) C.allure = 'f'; return placerAccessoires(c, tete); }
    var champs = '', prompt = '', fichiers = [], joindre = [], cadre = 'Contraintes : fond blanc uni, aucune ligne de séparation, aucun cadre, aucun texte, aucun numéro, aucune ombre au sol ; chaque élément entier dans sa case avec de la marge ; rien d\'une case ne déborde sur une autre.';
    if (C.type === 'poupee') {
      allures.forEach(function (al) { fichiers.push('poupee-' + al + '.png'); joindre.push({ u: IMG + 'petits-' + al + '/accueil.webp', t: 'la mascotte des petits, ' + M_ALLURES[al][0].toLowerCase() }); });
      prompt = allures.map(function (al, k) {
        return (allures.length > 1 ? '— Image n°' + (k + 1) + ' : poupee-' + al + '.png (d\'après l\'image ' + (k + 1) + ')\n' : 'Image 1 = la mascotte des petits.\n') + 'Dessine cette mascotte comme une poupée à habiller : même tête, même corps, mêmes proportions, mais SANS AUCUN accessoire ni vêtement par-dessus (ni foulard, ni salopette, ni chapeau, ni lunettes) : juste la socca avec ses bras et ses jambes jaunes et ses chaussures, debout bien de face, droite et symétrique, bras légèrement écartés du corps, mains en bas, petit sourire doux, yeux ouverts. ' + (al === 'f' ? 'Pointe de la socca vers le BAS, barrette étoile gardée.' : 'Pointe de la socca vers le HAUT.') + ' Place libre au-dessus de la tête (on y posera des chapeaux).\nNom : poupee-' + al + '.png';
      }).join('\n\n') + (allures.length > 1 ? '\n\nUne image séparée par poupée, l\'une après l\'autre, sans attendre ma réponse.' : '');
    } else if (C.type === 'accessoires') {
      champs = '<label for="r-acc">Les 12 accessoires (un par ligne, dans l\'ordre)</label><textarea id="r-acc" rows="6" style="width:100%">' + esc(C.acc) + '</textarea>';
      var acc = C.acc.split('\n').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 12);
      fichiers = ['accessoires.png'];
      prompt = 'Dessine une planche de 12 accessoires pour habiller une petite mascotte de dessin animé (une part de socca de 3 à 5 ans, style mignon, trait brun foncé, couleurs vives), format paysage 1536 × 1024, 4 colonnes × 3 lignes de cases de même taille, lues de gauche à droite puis de haut en bas. Chaque case contient UN seul accessoire, SEUL (sans personnage), vu de face, entier et centré, à la taille qu\'il aurait sur la mascotte : ' + acc.map(function (a, k) { return (k + 1) + '. ' + a; }).join(' ; ') + '.\nLes chapeaux et bonnets sont vus de face, prêts à poser sur une tête ; les lunettes et nœuds bien symétriques ; une cape s\'ouvre vers le bas. ' + cadre;
    } else if (C.type === 'autocollants') {
      champs = '<label for="r-theme">Thème de l\'album</label><input id="r-theme" value="' + esc(C.theme) + '">';
      fichiers = ['autocollants.png'];
      prompt = 'Dessine un album de 24 autocollants ronds pour des enfants de 6 à 10 ans, sur le thème « ' + C.theme + ' », format paysage 1536 × 1024, 6 colonnes × 4 lignes de cases de même taille. Numérote-les en pensée de 1 à 24 dans l\'ordre de lecture (de gauche à droite, puis ligne suivante) : ' + R_MATIERES.map(function (m, k) { return 'autocollants ' + (4 * k + 1) + ' à ' + (4 * k + 4) + ' : un clin d\'œil au ' + m + ' (objet ou scène du thème liés à cette matière)'; }).join(' ; ') + '. Chaque autocollant : un dessin rond avec un liseré blanc épais et un fin contour, couleurs vives, style mignon et joyeux, tous à la même taille. ' + cadre;
    } else if (C.type === 'posture') {
      var ex = M_POSES.filter(function (x) { return x[0] === C.pose; })[0];
      champs = '<label for="r-pose">Posture<br>' + sel('r-pose', [['', '➕ Nouvelle posture (nouveau mème)']].concat(M_POSES.map(function (x) { return [x[0], 'Redessiner « ' + x[1] + ' »']; })), C.pose || '') + '</label>' +
        (ex ? '<p class="petit">' + esc(ex[2]) + '</p>' : '<label for="r-nom">Nom du mème</label><input id="r-nom" value="' + esc(C.nom) + '" placeholder="ex. Le pas du crabe">' +
          '<label for="r-desc">Le geste, en une ou deux phrases</label><textarea id="r-desc" rows="3" style="width:100%" placeholder="ex. Pas chassés de côté, bras en pinces de crabe qui claquent, air très sérieux.">' + esc(C.desc) + '</textarea>' +
          '<p class="petit">Idées (touche pour remplir) : ' + R_IDEES.map(function (x, k) { return '<button type="button" class="btn" data-idee="' + k + '">' + esc(x[0]) + '</button>'; }).join(' ') + '</p>');
      var nomP = ex ? ex[1] : C.nom || '…', geste = ex ? ex[2] : C.desc || '…';
      var id = ex ? ex[0] : (C.nom || 'nouvelle-posture').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'nouvelle-posture';
      allures.forEach(function (al) { fichiers.push(id + '-' + al + '.png'); joindre.push({ u: IMG + 'college-' + al + '/accueil.webp', t: 'la mascotte du collège, ' + M_ALLURES[al][0].toLowerCase() }); });
      prompt = 'Exception aux règles du Projet : cette fois, une PLANCHE de 6 cases (pas une image seule).\n\n' + allures.map(function (al, k) {
        return (allures.length > 1 ? '— Planche n°' + (k + 1) + ' : ' + id + '-' + al + '.png (d\'après l\'image ' + (k + 1) + ')\n' : 'Image 1 = la mascotte du collège.\n') +
          'Dessine 6 images qui forment une petite animation en boucle (environ 1 seconde) de cette mascotte (même tête, même tenue, mêmes proportions ; sans skateboard), qui fait le mème « ' + nomP + ' » : ' + geste + ' ' + (al === 'f' ? 'Pointe de la socca vers le BAS.' : 'Pointe de la socca vers le HAUT.') +
          '\nFormat paysage 1536 × 1024, fond blanc uni, 3 colonnes × 2 lignes lues de gauche à droite puis de haut en bas, sans traits de séparation ; la mascotte entière dans chaque case, à la même taille, pieds à la même hauteur, avec de la marge ; d\'une case à l\'autre, seuls le geste et l\'expression changent un peu ; la 6e image enchaîne sur la 1re.\nNom : ' + id + '-' + al + '.png';
      }).join('\n\n') + '\n\nPour des élèves de 11 à 15 ans : drôle et bienveillant, aucune personne réelle, aucun personnage connu, aucun texte.' + (allures.length > 1 ? ' Une image séparée par planche, l\'une après l\'autre, sans attendre ma réponse.' : '');
    } else {
      fichiers = ['curiosites.png'];
      prompt = 'Dessine un « cabinet de curiosités » de 24 objets du savoir pour des lycéens et des adultes, format paysage 1536 × 1024, 6 colonnes × 4 lignes de cases de même taille, dans cet ordre de lecture (de gauche à droite, puis ligne suivante) : ' + R_CURIOSITES.map(function (o, k) { return (k + 1) + '. ' + o; }).join(' ; ') + '.\nStyle : illustration élégante façon gravure ancienne rehaussée d\'aquarelle, traits fins, palette sépia, laiton, bleu nuit et rouge profond, lumière douce ; chaque objet seul, entier, centré, tous à la même échelle visuelle ; sobre et raffiné, rien d\'enfantin, aucune mascotte. ' + cadre;
    }
    var msgClaude = 'Intègre ces récompenses dans SoccaQuiz : ' + fichiers.join(', ') + '. Suis « Intégrer des planches de mascottes » de CLAUDE.md (python3 outils/integrer-planches.py' + (C.type === 'accessoires' ? ' ne gère pas les accessoires : utilise outils/accessoires2-decouper.py puis outils/accessoires2-planches.py, avec les noms dans cet ordre : ' + C.acc.split('\n').filter(Boolean).join(', ') : '') + (C.type === 'posture' && !C.pose ? ' ; ajoute d\'abord « ' + (C.nom || '') + ' » (geste : ' + (C.desc || '') + ') à POSES de moteur/commun/animations.js' : '') + '), regarde l\'aperçu, tests, commit et push. Refuse une planche ratée et dis-moi laquelle refaire.';
    c.innerHTML = '<div class="box"><h2>' + I('gift') + 'Générateur de récompenses</h2>' +
      '<p class="petit">Ce qui existe : petits = socca à habiller (12 accessoires, un par notion acquise) ; primaire = album de 24 autocollants (un par notion maîtrisée) ; collège = postures animées (une par tranche de bonnes réponses) ; lycée et adultes = cabinet de curiosités (24 objets, un par notion maîtrisée). Choisis quoi refaire : la console prépare le prompt ChatGPT.</p>' + tete + champs +
      (joindre.length ? '<h3>1. Joins ' + (joindre.length > 1 ? 'ces images' : 'cette image') + '</h3><p class="petit">Dans le Projet ChatGPT « SoccaQuiz mascottes » (onglet Mascottes). ChatGPT ne peut pas ouvrir les liens : enregistre-les et joins-les avec le prompt.</p><p>' + joindre.map(function (j, k) { return '<a href="' + esc(j.u) + '" target="_blank" rel="noopener" download style="display:inline-block;margin:0 8px 8px 0;text-align:center"><img src="' + esc(j.u) + '" alt="" style="height:110px;object-fit:contain;background:var(--bg);border-radius:10px;display:block"><span class="petit">Image ' + (k + 1) + ' — ' + esc(j.t) + '</span></a>'; }).join('') + '</p>' : '') +
      '<h3>' + (joindre.length ? '2. ' : '1. ') + 'Colle ce prompt dans ChatGPT</h3><textarea id="r-prompt" readonly rows="12" style="width:100%;font:inherit;font-size:.9rem;padding:10px;border-radius:10px;border:1px solid var(--line)">' + esc(prompt) + '</textarea>' +
      '<div class="actions"><button type="button" class="btn principal" id="r-copier">' + I('upload') + ' Copier le prompt</button> <span id="r-copie" class="petit" role="status"></span></div>' +
      '<h3>' + (joindre.length ? '3. ' : '2. ') + 'Donne les images à Claude</h3><p>Nom' + (fichiers.length > 1 ? 's' : '') + ' de fichier : ' + fichiers.map(function (f) { return '<code>' + esc(f) + '</code>'; }).join(', ') + '. Joins-les avec ce message :</p>' +
      '<textarea id="r-claude" readonly rows="4" style="width:100%;font:inherit;font-size:.9rem;padding:10px;border-radius:10px;border:1px solid var(--line)">' + esc(msgClaude) + '</textarea>' +
      '<div class="actions"><button type="button" class="btn" id="r-copier-claude">' + I('upload') + ' Copier le message pour Claude</button> <span id="r-copie-claude" class="petit" role="status"></span></div>' +
      (C.type === 'poupee' ? '<p class="petit">Ensuite : « Petits — placer les accessoires sur la socca », pour poser les 12 accessoires sur la nouvelle socca.</p>' : '') + '</div>';
    rBrancher(c);
    $('r-copier').onclick = function () { rCopier(prompt, function () { $('r-copie').textContent = '✅ Prompt copié'; }); };
    $('r-copier-claude').onclick = function () { rCopier(msgClaude, function () { $('r-copie-claude').textContent = '✅ Message copié'; }); };
    if ($('r-pose')) $('r-pose').onchange = function () { C.pose = this.value; vueRecompenses(c); };
    Array.prototype.forEach.call(c.querySelectorAll('[data-idee]'), function (b) { b.onclick = function () { var x = R_IDEES[+b.getAttribute('data-idee')]; C.nom = x[0]; C.desc = x[1]; vueRecompenses(c); }; });
    [['r-acc', 'acc'], ['r-theme', 'theme'], ['r-nom', 'nom'], ['r-desc', 'desc']].forEach(function (x) { var e = $(x[0]); if (e) e.onchange = function () { C[x[1]] = this.value; setTimeout(function () { vueRecompenses(c); }, 0); }; });
  }
  function rBrancher(c) {
    $('r-type').onchange = function () { R_CHOIX.type = this.value; vueRecompenses(c); };
    if ($('r-allure')) $('r-allure').onchange = function () { R_CHOIX.allure = this.value; vueRecompenses(c); };
  }
  /* placer les 12 accessoires sur la socca à habiller d'une allure : glisser pour déplacer, poignée pour agrandir */
  function placerAccessoires(c, tete) {
    var C = R_CHOIX, al = C.allure, P = C.pos[al] = C.pos[al] || R_ACC.map(function (a) { return a.slice(1); }), k = C.accK || 0, E = Math.max(0.6, Math.min(1.2, ((c.clientWidth || 500) - 40) / 384)), HAUT = 90;
    var doll = IMG + (al === 'n' ? 'base/accueil.webp' : 'recompenses/poupee-' + al + '.webp');
    var json = JSON.stringify(P.map(function (p) { return p.map(function (v) { return Math.round(v); }); }));
    var msg = 'Places des accessoires de la socca à habiller (' + M_ALLURES[al][0].toLowerCase() + ') : lance python3 outils/integrer-planches.py --positions ' + al + ' \'' + json + '\' puis tests, commit et push.';
    c.innerHTML = '<div class="box"><h2>' + I('gift') + 'Placer les accessoires</h2>' + tete +
      '<p class="petit">Choisis un accessoire, puis fais-le glisser sur la socca ; la poignée en bas à droite change sa taille. Les autres restent en pointillés. La socca est celle de l\'allure choisie (<a href="' + esc(doll) + '" target="_blank" rel="noopener">image</a> ; si elle ne s\'affiche pas, elle n\'est pas encore intégrée).</p>' +
      '<div class="actions">' + R_ACC.map(function (a, i) { return '<button type="button" class="btn' + (i === k ? ' principal' : '') + '" data-acc="' + i + '">' + esc(a[0]) + '</button>'; }).join(' ') + '</div>' +
      '<div id="r-scene" style="position:relative;width:' + 384 * E + 'px;height:' + (384 + HAUT) * E + 'px;margin:10px auto;background:var(--bg);border-radius:12px;overflow:hidden;touch-action:none">' +
      '<img src="' + esc(doll) + '" alt="" style="position:absolute;left:0;top:' + HAUT * E + 'px;width:' + 384 * E + 'px;height:' + 384 * E + 'px;pointer-events:none">' +
      P.map(function (p, i) { return '<div data-a="' + i + '" style="position:absolute;left:' + (p[0] - p[2] / 2) * E + 'px;top:' + (HAUT + p[1] - p[3] / 2) * E + 'px;width:' + p[2] * E + 'px;height:' + p[3] * E + 'px;' + (i === k ? 'background:url(' + IMG + 'recompenses/accessoires2-avant.webp) ' + (i * 100 / 11) + '% 0/1200% 100% no-repeat;outline:2px solid var(--rouge);cursor:move' : 'border:1px dashed var(--soft);opacity:.5;pointer-events:none') + '">' + (i === k ? '<span data-poignee="1" style="position:absolute;right:-8px;bottom:-8px;width:18px;height:18px;border-radius:50%;background:var(--rouge);cursor:nwse-resize"></span>' : '') + '</div>'; }).join('') + '</div>' +
      '<p class="petit" style="text-align:center">' + esc(R_ACC[k][0]) + ' : centre ' + Math.round(P[k][0]) + ', ' + Math.round(P[k][1]) + ' — taille ' + Math.round(P[k][2]) + ' × ' + Math.round(P[k][3]) + ' <button type="button" class="btn" id="r-reinit">Remettre la place d\'origine</button></p>' +
      '<h3>Quand les 12 sont placés : donne ce message à Claude</h3><textarea id="r-claude" readonly rows="4" style="width:100%;font:inherit;font-size:.85rem;padding:10px;border-radius:10px;border:1px solid var(--line)">' + esc(msg) + '</textarea>' +
      '<div class="actions"><button type="button" class="btn principal" id="r-copier-claude">' + I('upload') + ' Copier le message pour Claude</button> <span id="r-copie-claude" class="petit" role="status"></span></div></div>';
    rBrancher(c);
    $('r-copier-claude').onclick = function () { rCopier(msg, function () { $('r-copie-claude').textContent = '✅ Message copié'; }); };
    $('r-reinit').onclick = function () { P[k] = R_ACC[k].slice(1); placerAccessoires(c, tete); };
    Array.prototype.forEach.call(c.querySelectorAll('[data-acc]'), function (b) { b.onclick = function () { C.accK = +b.getAttribute('data-acc'); placerAccessoires(c, tete); }; });
    var scene = $('r-scene'), el = scene.querySelector('[data-a="' + k + '"]'), depart = null;
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); el.setPointerCapture(e.pointerId); depart = { x: e.clientX, y: e.clientY, p: P[k].slice(), taille: !!e.target.getAttribute('data-poignee') }; });
    el.addEventListener('pointermove', function (e) {
      if (!depart) return;
      var f = E, dx = (e.clientX - depart.x) / f, dy = (e.clientY - depart.y) / f;
      if (depart.taille) { P[k][2] = Math.max(10, depart.p[2] + 2 * dx); P[k][3] = Math.max(10, depart.p[3] + 2 * dy); }
      else { P[k][0] = depart.p[0] + dx; P[k][1] = depart.p[1] + dy; }
      el.style.left = (P[k][0] - P[k][2] / 2) * E + 'px'; el.style.top = (HAUT + P[k][1] - P[k][3] / 2) * E + 'px'; el.style.width = P[k][2] * E + 'px'; el.style.height = P[k][3] * E + 'px';
    });
    el.addEventListener('pointerup', function () { depart = null; placerAccessoires(c, tete); });
  }

  /* ---------- Statistiques : compteurs anonymes (relais, ancien installateur) ---------- */
  /* journal des ratés des questions illustrées : notions de leçons restées sans schéma, à faire dessiner en priorité */
  function vueIllus(J) {
    var titre = '<div class="box"><h2>' + I('chart') + 'Notions sans schéma (questions illustrées)</h2>';
    if (!J || !J.envois) return titre + '<p class="petit">Rien encore. Chaque quiz créé sous la part visée de questions illustrées (25 à 45 %) envoie ici les notions de sa leçon qu\'aucun schéma n\'illustre (sans prénom ni texte du quiz).</p></div>';
    var liste = J.notions.map(function (e) { return e.notion + ' (' + e.n + ') : ' + e.classes.join(', ') + (e.matieres.length ? ' ; ' + e.matieres.join(', ') : ''); }).join('\n');
    return titre + '<p class="petit">' + J.envois + ' quiz sous la part visée en 90 jours, ' + J.partMoyenne + ' % de questions illustrées en moyenne. Les notions les plus demandées sont à dessiner en premier (prochain lot de schémas).</p>' +
      '<table class="stats"><tr><th>Notion</th><th>Fois</th><th>Classes</th><th>Matières</th></tr>' +
      J.notions.slice(0, 25).map(function (e) { return '<tr><td>' + esc(e.notion) + '</td><td>' + e.n + '</td><td>' + esc(e.classes.join(', ')) + '</td><td>' + esc(e.matieres.join(', ')) + '</td></tr>'; }).join('') + '</table>' +
      '<p class="petit">Liste à copier dans le prompt du prochain lot :</p><textarea readonly rows="6" style="width:100%">' + esc(liste) + '</textarea></div>';
  }
  function vueStats(c) {
    var S = ETAT.stats;
    if (!S) { c.innerHTML = MSG + '<div class="box"><p class="petit">Statistiques indisponibles pour l\'instant.</p></div>'; return; }
    var t = S.totaux, chiffre = function (n, lib, aide) { return '<div class="chiffre"><b>' + n + '</b><span>' + esc(lib) + '</span>' + (aide ? '<small>' + esc(aide) + '</small>' : '') + '</div>'; };
    var jour = function (k) { try { return new Date(k + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); } catch (e) { return k; } };
    c.innerHTML = MSG + '<div class="box" id="bilan-relais"><h2>' + I('chart') + 'Familles inscrites (nouvelle version)</h2><p class="petit">Lecture du relais…</p></div>' +
      '<div class="box" id="usage-drive"><h2>' + I('chart') + 'Appels à Google Drive (projet soccaquiz)</h2><p class="petit">Lecture du relais…</p></div>' +
      '<div class="box"><h2>' + I('chart') + 'Inscriptions et suppressions</h2>' +
      '<div class="chiffres">' + chiffre(t.installation, 'inscriptions') + chiffre(t.suppression, 'suppressions') + '</div>' +
      '<p class="petit">Compteurs anonymes envoyés par le relais' + (S.debut ? ' depuis le ' + esc(new Date(S.debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })) : '') + ' : un « +1 » par famille inscrite ou supprimée, sans rien sur les familles.</p>' +
      (S.semaines.length ? '<table class="stats"><tr><th>Semaine du</th><th>Inscriptions</th><th>Suppressions</th></tr>' +
        S.semaines.map(function (w) { return '<tr><td>' + esc(jour(w.semaine)) + '</td><td>' + w.installation + '</td><td>' + w.suppression + '</td></tr>'; }).join('') + '</table>' : '<p class="vide">Rien encore.</p>') + '</div>' +
      vueIllus(ETAT.illus) +
      '<div class="box"><h2>' + I('trash') + 'Remettre les compteurs à zéro</h2>' +
      '<p class="petit">Pour repartir de zéro après les essais. Concerne le bloc « Inscriptions et suppressions » (compteurs reçus du relais). Rien n\'est effacé : la feuille « Statistiques » du Sheets « SoccaQuiz – Propositions » est renommée en archive, et une nouvelle se remplit dès le compteur suivant. Le bloc « Familles inscrites » ne change pas : il compte les familles réellement inscrites dans le relais.</p>' +
      '<div class="actions" id="raz-stats"><button class="btn danger" id="raz-demander">' + I('trash') + ' Remettre à zéro…</button></div></div>';
    var total = t.installation + t.suppression;
    $('raz-demander').onclick = function () {
      $('raz-stats').innerHTML = '<div class="confirmation"><p><b>Remettre les compteurs à zéro ?</b></p>' +
        '<p>Les ' + total + ' compteurs reçus' + (S.debut ? ' depuis le ' + esc(new Date(S.debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })) : '') + ' (' + t.installation + ' inscriptions, ' + t.suppression + ' suppressions) seront rangés dans une feuille d\'archive. L\'onglet Statistiques repartira de zéro.</p>' +
        '<div class="actions"><button class="btn" id="raz-annuler">Annuler</button><button class="btn danger" id="raz-oui">' + I('trash') + ' Oui, remettre à zéro</button></div></div>';
      $('raz-annuler').onclick = function () { vueStats(c); };
      $('raz-oui').onclick = function () {
        this.disabled = true;
        appel('apiRemettreStatsAZero', [], function (r) { charger(function () { ouvrir('stats'); info(r.vide ? 'Rien à remettre à zéro.' : 'Compteurs remis à zéro. Les anciens sont gardés dans la feuille « ' + r.archive + ' ».'); }); }, function (m) { $('raz-oui').disabled = false; erreur(m); });
      };
    };
    var zoneU = $('usage-drive'), titreU = '<h2>' + I('chart') + 'Quota Google Drive (projet soccaquiz)</h2>';
    var afficherUsage = function (u) {
      if (!zoneU) return;
      if (u.erreur) { zoneU.innerHTML = titreU + '<p class="petit">' + esc(u.erreur) + '</p>'; return; }
      var nb = function (n) { return Number(n).toLocaleString('fr-FR'); };
      var heure = u.pointeA ? new Date(u.pointeA).toLocaleString('fr-FR', { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : '';
      zoneU.innerHTML = titreU + '<div class="chiffres">' + chiffre(nb(u.total30), 'appels sur 30 jours') + chiffre(nb(u.moyenne), 'par jour en moyenne', 'jour le plus chargé : ' + nb(u.maxJour)) +
        chiffre(nb(u.pointeMinute), 'pointe par minute', 'sur 24 h' + (heure ? ', ' + heure : '')) + chiffre(nb(u.quota30), 'refus pour quota', '30 jours (erreur 429)') + '</div>' +
        (u.quota30 ? '<p class="ko"><b>Google a déjà refusé des appels pour cause de quota</b> : des familles ont pu voir une erreur. Regarde la page des quotas (onglet Liens).</p>' : '') +
        (u.jours.length ? '<details><summary>Détail par jour</summary><table class="stats"><tr><th>Jour</th><th>Appels</th><th>Refus (quota)</th><th>Autres erreurs</th></tr>' +
          u.jours.slice(0, 14).map(function (j) { return '<tr><td>' + esc(jour(j.jour)) + '</td><td>' + nb(j.total) + '</td><td>' + j.quota + '</td><td>' + j.erreurs + '</td></tr>'; }).join('') + '</table></details>' : '') +
        '<p class="petit">Appels à l\'API Google Drive faits par le relais pour toutes les familles, comptés par le relais lui-même (jours à l\'heure de Paris). À comparer avec les limites du niveau « Standard » (gratuit) des API Workspace, en vigueur le 1er avril 2027 : onglet Liens → « Quotas de l\'API Drive ». Le tableau de bord de Google Cloud montre les mêmes appels.</p>';
    };
    var zone = $('bilan-relais'), titre = '<h2>' + I('chart') + 'Familles inscrites (nouvelle version)</h2>';
    appel('apiBilanRelais', [], function (r) {
      if (!zone) return;
      if (r.sansJeton) { zone.innerHTML = titre + '<p class="petit">Pas encore relié au relais : onglet <b>Réglages</b> → « Bilan du relais ».</p>'; afficherUsage({ erreur: 'Pas encore relié au relais : onglet Réglages → « Bilan du relais ».' }); return; }
      if (r.erreur || !r.bilan) { zone.innerHTML = titre + '<p class="petit">' + esc(r.erreur || 'Bilan indisponible.') + '</p>'; afficherUsage({ erreur: r.erreur || 'Bilan indisponible.' }); return; }
      var B = r.bilan; afficherUsage(B.drive);
      zone.innerHTML = titre + '<div class="chiffres">' + chiffre(B.familles, 'familles inscrites', 'en ce moment, dans le relais') + chiffre(B.enfants, 'enfants', B.familles ? 'soit ' + (Math.round(B.enfants / B.familles * 10) / 10).toString().replace('.', ',') + ' par famille' : '') + chiffre(B.actives7, 'actives sur 7 jours') + chiffre(B.actives30, 'actives sur 30 jours') + '</div>' +
        (B.familles ? '<table class="stats"><tr><th>Enfants par famille</th>' + B.parFamille.map(function (x) { return '<th>' + esc(x.k) + '</th>'; }).join('') + '</tr><tr><td>Familles</td>' + B.parFamille.map(function (x) { return '<td>' + x.n + '</td>'; }).join('') + '</tr></table>' : '') +
        (B.semaines.length ? '<table class="stats"><tr><th>Semaine du</th><th>Inscriptions (familles encore inscrites)</th></tr>' + B.semaines.map(function (w) { return '<tr><td>' + esc(jour(w.semaine)) + '</td><td>' + w.n + '</td></tr>'; }).join('') + '</table>' : '') +
        '<p class="petit">Totaux calculés par le relais : « active » = au moins une partie jouée ou un réglage enregistré ; « enfants » = profils d\'enfants des familles inscrites (le relais ne garde que leur nombre en clair). Aucun identifiant ni aucune donnée de famille ne sort du relais.</p>';
    }, function (m) { if (zone) zone.innerHTML = titre + '<p class="petit">' + esc(m) + '</p>'; afficherUsage({ erreur: m }); });
  }

  /* ---------- Demandes d'aide des familles : réponse par mail depuis ce compte ---------- */
  var ORIGINES = { parent: 'Espace parent', installateur: 'Ancien installateur', aide: 'Page d\'aide' };
  function carteAide(x) {
    var lib = { nouveau: 'À répondre', repondu: 'Répondu', classe: 'Classé' }[x.statut] || x.statut;
    return '<div class="carte" data-aide="' + esc(x.id) + '"><h3>' + esc(x.email) + ' <span class="etiq ' + (x.statut === 'nouveau' ? 'nouveau' : x.statut === 'repondu' ? 'publie' : 'refuse') + '">' + esc(lib) + '</span></h3>' +
      '<div class="meta">' + esc(date(x.date)) + ' · ' + esc(ORIGINES[x.origine] || x.origine) + (x.prenom ? ' · ' + esc(x.prenom) : '') + (x.classe ? ' · ' + esc(x.classe) : '') + (x.version ? ' · site ' + esc(x.version) : '') + '</div>' +
      '<p style="margin:6px 0;white-space:pre-wrap">' + esc(x.message) + '</p>' +
      (x.reponse ? '<p class="petit" style="margin:4px 0;white-space:pre-wrap">Ta réponse' + (x.maj ? ' (' + esc(date(x.maj)) + ')' : '') + ' : ' + esc(x.reponse) + '</p>' : '') +
      (x.statut === 'nouveau'
        ? '<label for="r-' + esc(x.id) + '">Ta réponse (envoyée par mail à ' + esc(x.email) + ')</label><textarea id="r-' + esc(x.id) + '" rows="5" maxlength="5000" placeholder="Bonjour, …"></textarea>' +
          '<div class="actions"><button class="btn principal" data-h="repondre">' + I('send') + ' Envoyer la réponse</button><button class="btn" data-h="classer">' + I('check') + ' Classer sans répondre</button></div>'
        : '<div class="actions"><button class="btn" data-h="rouvrir">' + I('undo') + ' Remettre à répondre</button><button class="btn danger" data-h="supprimer">' + I('trash') + ' Supprimer</button></div>') + '</div>';
  }
  function vueAide(c) {
    var A = ETAT.aide || [], nouv = A.filter(function (x) { return x.statut === 'nouveau'; }), autres = A.filter(function (x) { return x.statut !== 'nouveau'; });
    c.innerHTML = MSG + '<div class="box"><h2>' + I('aide') + 'Demandes d\'aide</h2><p class="petit">Envoyées depuis l\'espace parent (adresse du compte Google du parent) ou depuis la page d\'aide de soccaquiz.fr. Ta réponse part par mail depuis ce compte ; la famille peut y répondre directement.' + (ETAT.quota != null ? ' Envois restants aujourd\'hui : ' + ETAT.quota + '.' : '') + '</p>' +
      (nouv.length ? nouv.map(carteAide).join('') : '<p class="vide">Aucune demande en attente.</p>') + '</div>' +
      (autres.length ? '<div class="box"><details><summary>Déjà traitées (' + autres.length + ')</summary>' + autres.map(carteAide).join('') + '</details></div>' : '');
  }
  $('contenu').addEventListener('click', function (e) {
    var b = e.target.closest('[data-h]'); if (!b || onglet !== 'aide') return;
    var carte = e.target.closest('.carte'), id = carte && carte.dataset.aide; if (!id) return;
    var fini = function (m) { charger(function () { ouvrir('aide'); if (m) info(m); }); };
    if (b.dataset.h === 'repondre') {
      var ta = carte.querySelector('textarea');
      if (!ta || !ta.value.trim()) { erreur('Écris d\'abord ta réponse.'); if (ta) ta.focus(); return; }
      b.disabled = true;
      appel('apiRepondreAide', [id, ta.value], function (r) { fini('Réponse envoyée à ' + r.email + '.'); }, function (m) { b.disabled = false; erreur(m); });
    }
    else if (b.dataset.h === 'classer') { b.disabled = true; appel('apiAideStatut', [id, 'classe'], function () { fini(); }); }
    else if (b.dataset.h === 'rouvrir') { b.disabled = true; appel('apiAideStatut', [id, 'nouveau'], function () { fini(); }); }
    else if (b.dataset.h === 'supprimer') confirmer(b, 'Toucher encore pour supprimer', function () { appel('apiSupprimerAide', [id], function () { fini(); }); });
  });

  /* ---------- Erreurs signalées par les familles ---------- */
  var MOTIFS = { reponse: 'Bonne réponse fausse', question: 'Question mal écrite ou incomprise', rappel: 'Rappel de la leçon faux', autre: '' };
  function carteErreur(x) {
    var lib = { nouveau: 'À corriger', corrige: 'Corrigé', 'sans-erreur': 'Pas d\'erreur' }[x.statut] || x.statut;
    return '<div class="carte" data-err="' + esc(x.id) + '"><h3>' + esc(x.titre || 'Sans titre') + ' <span class="etiq ' + (x.statut === 'nouveau' ? 'nouveau' : x.statut === 'corrige' ? 'publie' : 'refuse') + '">' + esc(lib) + '</span>' + (x.biblio ? ' <span class="etiq">Bibliothèque</span>' : '') + '</h3>' +
      '<div class="meta">' + esc(date(x.date)) + (x.classe ? ' · ' + esc(x.classe) : '') + (x.version ? ' · site ' + esc(x.version) : '') + '</div>' +
      '<p style="margin:4px 0"><b>' + esc(x.question) + '</b></p>' +
      (x.attendu ? '<p class="petit" style="margin:2px 0">Réponse attendue par le quiz : ' + esc(x.attendu) + '</p>' : '') +
      (MOTIFS[x.motif] || x.remarque ? '<p class="petit" style="margin:2px 0">' + esc([MOTIFS[x.motif], x.remarque ? '« ' + x.remarque + ' »' : ''].filter(Boolean).join(' · ')) + '</p>' : '') +
      (x.message ? '<p class="petit" style="margin:2px 0">Ta réponse : « ' + esc(x.message) + ' »</p>' : '') +
      '<div class="actions">' + (x.statut === 'nouveau' ? '<button class="btn principal" data-e="corriger">' + I('eye') + ' Relire et corriger</button>'
        : '<button class="btn" data-e="corriger">' + I('eye') + ' Revoir</button><button class="btn" data-e="rouvrir">' + I('undo') + ' Remettre à corriger</button><button class="btn danger" data-e="supprimer">' + I('trash') + ' Supprimer</button>') + '</div></div>';
  }
  function vueErreurs(c) {
    var E = ETAT.erreurs || [], nouv = E.filter(function (x) { return x.statut === 'nouveau'; }), autres = E.filter(function (x) { return x.statut !== 'nouveau'; });
    c.innerHTML = MSG + '<div class="box"><h2>' + I('flag') + 'À corriger</h2><p class="petit">Erreurs signalées par les familles dans leurs quiz (questions à réviser, rappels « À retenir »). Ta correction leur revient dans l\'espace parent, qui la leur propose ; pour un quiz de la bibliothèque, elle peut corriger aussi le quiz pour toutes les familles.</p>' +
      (nouv.length ? nouv.map(carteErreur).join('') : '<p class="vide">Aucune erreur en attente.</p>') + '</div>' +
      (autres.length ? '<div class="box"><details><summary>Déjà traitées (' + autres.length + ')</summary>' + autres.map(carteErreur).join('') + '</details></div>' : '');
  }
  function editeurErreur(c) {
    var x = (ETAT.erreurs || []).filter(function (y) { return y.id === edition.id; })[0];
    if (!x) { edition = null; return afficher(); }
    var texte = x.correction || x.texte;
    c.innerHTML = MSG + '<div class="box"><h2>' + I('flag') + 'Corriger « ' + esc(x.titre) + ' »</h2>' +
      '<p><b>Question signalée :</b> ' + esc(x.question) + '</p>' +
      (x.attendu ? '<p class="petit">Réponse attendue par le quiz : ' + esc(x.attendu) + '</p>' : '') +
      (MOTIFS[x.motif] || x.remarque ? '<p class="petit">' + esc([MOTIFS[x.motif], x.remarque ? '« ' + x.remarque + ' »' : ''].filter(Boolean).join(' · ')) + '</p>' : '') +
      '<label for="x-texte">Texte du quiz (la ligne signalée est sélectionnée)</label><textarea id="x-texte" rows="16" spellcheck="false">' + esc(texte) + '</textarea>' +
      '<label for="x-msg">Message pour la famille (facultatif)</label><input id="x-msg" maxlength="400" value="' + esc(x.message || '') + '" placeholder="ex. Merci ! La réponse est corrigée.">' +
      (x.biblio ? '<label style="font-weight:600"><input type="checkbox" id="x-tous" checked> Corriger aussi dans la bibliothèque, pour toutes les familles qui ont ce quiz (« ' + esc(x.biblio) + ' »)</label>' : '') +
      '<div class="actions" style="margin-top:12px"><button class="btn principal" id="x-ok">' + I('check') + ' Envoyer la correction</button><button class="btn" id="x-rien">' + I('x') + ' Pas d\'erreur (envoyer le message)</button><button class="btn" id="x-retour">Retour</button></div></div>';
    var ta = $('x-texte'), cle = String(x.question).replace(/^À retenir : /, '').toLowerCase().replace(/[^a-z0-9à-ÿ]+/g, ' ').trim().slice(0, 30);
    var L = texte.split('\n'), pos = 0;
    for (var i = 0; i < L.length; i++) { if (cle && L[i].toLowerCase().replace(/[^a-z0-9à-ÿ]+/g, ' ').indexOf(cle) >= 0) { ta.focus(); ta.setSelectionRange(pos, pos + L[i].length); ta.scrollTop = Math.max(0, i * 19 - 80); break; } pos += L[i].length + 1; }
    $('x-retour').onclick = function () { edition = null; afficher(); };
    $('x-ok').onclick = function () {
      var b = this; b.disabled = true;
      appel('apiCorrigerErreur', [x.id, { texte: ta.value, message: $('x-msg').value, pourTous: !!($('x-tous') && $('x-tous').checked) }], function (r) {
        edition = null; charger(function () { ouvrir('erreurs'); info('Correction envoyée : la famille la verra dans son espace parent.' + (r.biblio ? ' Le quiz « ' + r.biblio + ' » est aussi corrigé dans la bibliothèque : les familles qui l\'ont verront « Mettre à jour ».' : '')); });
      }, function (m) { b.disabled = false; erreur(m); });
    };
    $('x-rien').onclick = function () {
      var b = this;
      if (!$('x-msg').value.trim()) { erreur('Écris d\'abord un petit message pour expliquer à la famille pourquoi ce n\'est pas une erreur.'); $('x-msg').focus(); return; }
      b.disabled = true;
      appel('apiSansErreur', [x.id, $('x-msg').value], function () { edition = null; charger(function () { ouvrir('erreurs'); info('Réponse envoyée à la famille.'); }); }, function (m) { b.disabled = false; erreur(m); });
    };
  }
  $('contenu').addEventListener('click', function (e) {
    var b = e.target.closest('[data-e]'); if (!b || onglet !== 'erreurs') return;
    var id = (e.target.closest('.carte') || {}).dataset; id = id && id.err; if (!id) return;
    if (b.dataset.e === 'corriger') { edition = { erreur: true, id: id }; afficher(); }
    else if (b.dataset.e === 'rouvrir') { b.disabled = true; appel('apiRouvrirErreur', [id], function () { charger(function () { ouvrir('erreurs'); }); }); }
    else if (b.dataset.e === 'supprimer') confirmer(b, 'Toucher encore pour supprimer', function () { appel('apiSupprimerErreur', [id], function () { charger(function () { ouvrir('erreurs'); }); }); });
  });

  /* ---------- Propositions ---------- */
  function blocFiltre(f) {
    if (!f || !(f.bloquants.length + f.avertissements.length)) return '';
    var l = f.bloquants.map(function (c) { return [c, 'mot inapproprié, publication refusée']; }).concat(f.avertissements.map(function (c) { return [c, c.categorie]; }));
    return '<div class="meta" style="color:#b91c1c">⚠️ Filtre parental : ' + l.slice(0, 6).map(function (x) { return esc((x[0].n ? 'question ' + x[0].n : 'titre') + ' (' + x[1] + ') « ' + x[0].extrait + ' »'); }).join(' · ') + '</div>';
  }
  function carteProp(p) {
    var lib = { nouveau: 'À relire', publie: 'Publié', refuse: 'Refusé' }[p.statut] || p.statut;
    var ret = p.publie ? (ETAT.retires || []).filter(function (x) { return x && x.id === p.publie; })[0] : null;
    return '<div class="carte" data-id="' + esc(p.id) + '"><h3>' + esc(p.titre || 'Sans titre') + ' <span class="etiq ' + esc(ret ? 'refuse' : p.statut) + '">' + esc(ret ? 'Retiré' : lib) + '</span></h3>' +
      (ret ? blocRetire(ret) : '') + blocFiltre(p.filtre) +
      '<div class="meta">' + esc(date(p.date)) + ' · ' + esc(NOMS[p.matiere] || p.matiere || '?') + (p.classe ? ' · ' + esc(p.classe) : '') + ' · ' + p.nb + ' questions' + (p.version ? ' · site ' + esc(p.version) : '') + (p.publie ? ' · publié sous « ' + esc(p.publie) + ' »' : '') + '</div>' +
      '<div class="actions">' +
      (p.statut === 'nouveau' ? '<button class="btn principal" data-a="relire">' + I('eye') + ' Relire et publier</button><button class="btn" data-a="refuser">' + I('x') + ' Refuser</button>'
        : p.statut === 'refuse' ? '<button class="btn" data-a="remettre">' + I('undo') + ' Remettre à relire</button>'
          : '<button class="btn" data-a="relire">' + I('eye') + ' Revoir</button>') +
      '<button class="btn danger" data-a="supprimer">' + I('trash') + ' Supprimer</button>' +
      '</div></div>';
  }
  function vuePropositions(c) {
    var P = ETAT.propositions, nouv = P.filter(function (p) { return p.statut === 'nouveau'; }), autres = P.filter(function (p) { return p.statut !== 'nouveau'; });
    var recep = ETAT.urlPropositions ? '' : '<div class="box"><p class="petit" style="margin:0">' + I('send') + ' La réception directe n\'est pas encore activée : les familles envoient leurs quiz par mail. Pour l\'activer, va dans <b>Réglages</b>.</p></div>';
    c.innerHTML = MSG + recep + '<div class="box"><h2>' + I('inbox') + 'À relire</h2>' +
      (nouv.length ? nouv.map(carteProp).join('') : '<p class="vide">Aucune proposition en attente.</p>') +
      '<div class="actions" style="margin-top:6px"><button class="btn" id="coller">' + I('plus') + ' Coller un quiz reçu par mail</button>' + (ETAT.feuille ? '<a class="btn" href="' + esc(ETAT.feuille) + '" target="_blank" rel="noopener">' + I('ext') + ' Ouvrir le tableau</a>' : '') +
      (nouv.length > 1 ? '<button class="btn danger" data-tout="nouv">' + I('trash') + ' Tout supprimer (' + nouv.length + ')</button>' : '') + '</div></div>' +
      (autres.length ? '<div class="box"><details><summary>Déjà traitées (' + autres.length + ')</summary>' + autres.map(carteProp).join('') +
        (autres.length > 1 ? '<div class="actions"><button class="btn danger" data-tout="autres">' + I('trash') + ' Tout supprimer (' + autres.length + ')</button></div>' : '') + '</details></div>' : '');
    $('coller').onclick = function () { edition = { texte: '', classes: [], nouveau: true }; afficher(); };
    Array.prototype.forEach.call(c.querySelectorAll('[data-tout]'), function (b) {
      var liste = b.dataset.tout === 'nouv' ? nouv : autres;
      b.onclick = function () { confirmer(b, 'Toucher encore pour supprimer les ' + liste.length + ' définitivement', function () {
        b.disabled = true;
        appel('apiSupprimerPropositions', [liste.map(function (p) { return p.id; })], function (r) { charger(function () { ouvrir('propositions'); info(r.n + ' proposition(s) supprimée(s).'); }); }, function (m) { b.disabled = false; erreur(m); });
      }); };
    });
  }
  $('contenu').addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    var carte = e.target.closest('.carte'), id = carte && carte.dataset.id, a = b.dataset.a;
    if (onglet === 'propositions' && id) {
      var p = ETAT.propositions.filter(function (x) { return x.id === id; })[0]; if (!p) return;
      if (a === 'relire') { edition = depuisTexte(p.texte, p); afficher(); }
      else if (a === 'refuser' || a === 'remettre') { b.disabled = true; appel('apiStatut', [id, a === 'refuser' ? 'refuse' : 'nouveau'], function () { charger(); }); }
      else if (a === 'supprimer') confirmer(b, 'Toucher encore pour supprimer définitivement', function () { appel('apiSupprimerProposition', [id], function () { charger(); }); });
    }
    var rid = carte && carte.dataset.retire;
    if (onglet === 'bibliotheque' && rid && a === 'reintegrer') {
      b.disabled = true;
      appel('apiReintegrer', [rid], function () { BIB = null; info('Réintégré : le quiz est de nouveau dans la bibliothèque, et la mention « Retiré » disparaît chez les familles d\'ici une minute.'); vueBibliotheque($('contenu'), true); }, function (m) { b.disabled = false; erreur(m); });
    }
    if (onglet === 'bibliotheque' && rid && a === 'oublier') confirmer(b, 'Toucher encore pour supprimer de la liste', function () {
      b.disabled = true;
      appel('apiOublierRetires', [[rid]], function () { BIB = null; info('Supprimé de la liste des retirés.'); vueBibliotheque($('contenu'), true); }, function (m) { b.disabled = false; erreur(m); });
    });
    if (onglet === 'bibliotheque' && rid && a === 'republier') {
      var r0 = (ETAT.retires || []).filter(function (x) { return x.id === rid; })[0] || { id: rid, titre: '' };
      b.disabled = true;
      appel('apiTexteBibliotheque', [rid], function (r) { edition = depuisTexte(r.texte, null); edition.id = rid; if (r0.titre) edition.titre = r0.titre; edition.remplacer = true; edition.verrou = true; afficher(); });
    }
    if (onglet === 'bibliotheque' && id) {
      var q = (BIB || []).filter(function (x) { return x.id === id; })[0]; if (!q) return;
      if (a === 'retirer') {
        if (carte.querySelector('.retrait')) return;
        var f = document.createElement('div'); f.className = 'retrait';
        f.innerHTML = '<label for="raison-' + esc(id) + '">Raison montrée aux familles qui l\'ont ajouté (facultatif)</label>' +
          '<input id="raison-' + esc(id) + '" maxlength="200" placeholder="ex. erreur dans une réponse">' +
          '<p class="petit">Le quiz quitte la bibliothèque, mais les familles qui l\'ont déjà ajouté le gardent, avec la mention « Retiré de la bibliothèque ». Tu pourras le réintégrer depuis la liste « Retirés ».</p>' +
          '<div class="actions"><button class="btn danger" data-a="retirer-ok">' + I('trash') + ' Retirer</button><button class="btn" data-a="retirer-non">Annuler</button></div>';
        carte.appendChild(f); f.querySelector('input').focus();
      }
      else if (a === 'retirer-non') { var f0 = carte.querySelector('.retrait'); if (f0) f0.remove(); }
      else if (a === 'retirer-ok') { var champ = carte.querySelector('.retrait input'); b.disabled = true; appel('apiRetirer', [id, champ ? champ.value : ''], function () { BIB = null; info('Retiré. Les familles qui l\'avaient ajouté verront « Retiré de la bibliothèque » dans leur onglet Quiz d\'ici une minute. Tu peux le réintégrer depuis la liste « Retirés » plus bas.'); vueBibliotheque($('contenu'), true); }, function (m) { b.disabled = false; erreur(m); }); }
      else if (a === 'modifier') { b.disabled = true; appel('apiTexteBibliotheque', [id], function (r) { edition = depuisTexte(r.texte, null); edition.id = q.id; edition.titre = q.titre; edition.matiere = q.matiere; edition.classes = q.classes || []; edition.icone = q.icone || ''; edition.description = q.description || ''; edition.remplacer = true; edition.verrou = true; afficher(); }); }
    }
  });

  /* éditeur : relecture d'une proposition (ou d'un quiz collé), puis publication dans la bibliothèque */
  function depuisTexte(texte, p) {
    var t = (String(texte).split('\n').filter(function (l) { return /^T\|/.test(l.trim()); })[0] || '').trim().split('|');
    var titre = (p && p.titre) || t[1] || '', matiere = String(t[3] || (p && p.matiere) || 'autre').toLowerCase();
    if (ETAT.matieres.indexOf(matiere) < 0) matiere = 'autre';
    return { texte: texte, proposition: p ? p.id : '', titre: titre, matiere: matiere, classes: p && p.classe ? [p.classe] : [], icone: t[4] || '', description: t[2] || '', id: slug(matiere + '-' + titre), deja: p && p.statut === 'publie' };
  }
  function editeur(c) {
    var e = edition;
    c.innerHTML = MSG + '<div class="box"><h2>' + I('eye') + (e.verrou ? 'Modifier un quiz de la bibliothèque' : e.nouveau ? 'Coller un quiz' : 'Relire la proposition') + '</h2>' +
      '<p class="petit">Vérifie : pas de prénom ni de détail personnel, des réponses justes, des questions claires pour un enfant. Tu peux corriger le texte directement.</p>' +
      '<label for="e-texte">Texte du quiz</label><textarea id="e-texte" rows="14">' + esc(e.texte) + '</textarea>' +
      '<div id="e-apercu"></div>' +
      '<div class="grille"><div><label for="e-titre">Titre</label><input id="e-titre" value="' + esc(e.titre) + '"></div>' +
      '<div><label for="e-id">Identifiant (adresse du fichier)</label><input id="e-id" value="' + esc(e.id) + '"' + (e.verrou ? ' readonly' : '') + '></div>' +
      '<div><label for="e-mat">Matière</label><select id="e-mat">' + ETAT.matieres.map(function (m) { return '<option value="' + m + '"' + (m === e.matiere ? ' selected' : '') + '>' + esc(NOMS[m] || m) + '</option>'; }).join('') + '</select></div>' +
      '<div><label for="e-ico">Icône (un emoji)</label><input id="e-ico" value="' + esc(e.icone) + '" maxlength="16"></div></div>' +
      '<label for="e-desc">Description (une phrase pour les parents)</label><input id="e-desc" value="' + esc(e.description) + '" maxlength="200">' +
      '<label>Classes</label><div class="classes">' + ETAT.classes.map(function (k) { return '<label><input type="checkbox" value="' + k + '"' + (e.classes.indexOf(k) >= 0 ? ' checked' : '') + '> ' + (k === 'adulte' ? 'Adulte' : k) + '</label>'; }).join('') + '</div>' +
      '<label style="font-weight:600"><input type="checkbox" id="e-remp"' + (e.remplacer ? ' checked' : '') + '> Remplacer le quiz qui porte déjà cet identifiant</label>' +
      '<div class="actions" style="margin-top:12px"><button class="btn principal" id="e-pub"' + (ETAT.jeton ? '' : ' disabled') + '>' + I('upload') + ' Publier dans la bibliothèque</button><button class="btn" id="e-ret">Retour</button></div>' +
      (ETAT.jeton ? '' : '<p class="petit">Pour publier, ajoute d\'abord le jeton GitHub dans l\'onglet <b>Réglages</b>.</p>') + '</div>';
    function apercu() {
      var q = questions($('e-texte').value);
      $('e-apercu').innerHTML = '<p class="petit" style="margin:6px 0 0">' + q.length + ' question' + (q.length > 1 ? 's' : '') + (q.length < 5 ? ' : un peu court' : '') + '</p><ol class="apercu">' + q.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    }
    apercu(); $('e-texte').addEventListener('input', apercu);
    $('e-titre').addEventListener('input', function () { if (!e.verrou && !e.idModifie) $('e-id').value = slug($('e-mat').value + '-' + $('e-titre').value); });
    $('e-mat').addEventListener('change', function () { if (!e.verrou && !e.idModifie) $('e-id').value = slug($('e-mat').value + '-' + $('e-titre').value); });
    $('e-id').addEventListener('input', function () { e.idModifie = true; });
    $('e-ret').onclick = function () { edition = null; afficher(); };
    $('e-pub').onclick = function () {
      var b = $('e-pub'); b.disabled = true; b.innerHTML = 'Publication…';
      var d = { id: $('e-id').value.trim(), titre: $('e-titre').value, matiere: $('e-mat').value, icone: $('e-ico').value, description: $('e-desc').value, texte: $('e-texte').value, proposition: e.proposition || '', remplacer: $('e-remp').checked,
        classes: [].slice.call(document.querySelectorAll('.classes input:checked')).map(function (x) { return x.value; }) };
      appel('apiPublier', [d], function (r) {
        BIB = null; edition = null;
        charger(function () { onglet = 'bibliotheque'; ouvrir('bibliotheque'); info('« ' + d.titre + ' » est publié (' + r.nb + ' questions). Il apparaît dans la bibliothèque des sites d\'ici une minute.'); });
      }, function (m) { b.disabled = false; b.innerHTML = I('upload') + ' Publier dans la bibliothèque'; erreur(m); });
    };
  }

  /* message vu par les familles qui avaient ajouté un quiz retiré (onglet Quiz de leur espace parent) */
  function blocRetire(r) {
    return '<p class="petit" style="margin:4px 0 8px;padding:8px 10px;background:var(--rouge-c);border-radius:8px">Retiré de la bibliothèque' + (r.date ? ' le ' + esc(new Date(r.date + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })) : '') + '.<br>' +
      'Les familles qui l\'avaient ajouté le gardent et voient dans l\'onglet Quiz de leur espace parent : <b>« ⚠️ Retiré de la bibliothèque' + (r.raison ? ' : ' + esc(r.raison) : '') + ' »</b></p>';
  }

  /* ---------- Bibliothèque ---------- */
  function vueBibliotheque(c, garderMsg) {
    var msg = garderMsg && $('message') ? $('message').outerHTML : MSG;
    if (!BIB) {
      c.innerHTML = msg + '<p class="petit">Lecture de la bibliothèque sur GitHub…</p>';
      appel('apiBibliotheque', [], function (r) { BIB = r.quiz; ETAT.retires = r.retires || []; if (onglet === 'bibliotheque' && !edition) vueBibliotheque(c, true); }, function (m) { c.innerHTML = MSG; erreur(m); });
      return;
    }
    c.innerHTML = msg + '<div class="box"><h2>' + I('book') + 'Bibliothèque publiée (' + BIB.length + ')</h2>' +
      (BIB.length ? BIB.map(function (q) {
        return '<div class="carte" data-id="' + esc(q.id) + '"><h3>' + esc((q.icone ? q.icone + ' ' : '') + q.titre) + '</h3><div class="meta">' + esc(NOMS[q.matiere] || q.matiere) + ' · ' + esc((q.classes || []).join(', ')) + ' · ' + (q.nb || '?') + ' questions · ajouté le ' + esc(q.ajoute || '?') + '</div>' +
          (q.description ? '<p class="petit" style="margin:0 0 8px">' + esc(q.description) + '</p>' : '') +
          '<div class="actions"><button class="btn" data-a="modifier"' + (ETAT.jeton ? '' : ' disabled') + '>' + I('eye') + ' Modifier</button><a class="btn" href="https:\/\/leian.github.io/UNIVERSALQUIZ/bibliotheque/' + esc(q.id) + '.txt" target="_blank" rel="noopener">' + I('ext') + ' Texte</a><button class="btn danger" data-a="retirer"' + (ETAT.jeton ? '' : ' disabled') + '>' + I('trash') + ' Retirer</button></div></div>';
      }).join('') : '<p class="vide">La bibliothèque est vide.</p>') +
      '<div class="actions"><button class="btn" id="b-ajout">' + I('plus') + ' Ajouter un quiz à la main</button><button class="btn" id="b-maj">' + I('undo') + ' Actualiser</button>' +
      (BIB.length > 1 ? '<button class="btn danger" id="b-retirer-tout"' + (ETAT.jeton ? '' : ' disabled') + '>' + I('trash') + ' Tout retirer (' + BIB.length + ')</button>' : '') + '</div></div>' +
      ((ETAT.retires || []).length ? '<div class="box"><h2>' + I('x') + 'Retirés de la bibliothèque (' + ETAT.retires.length + ')</h2>' +
        ETAT.retires.slice().reverse().map(function (r) {
          return '<div class="carte" data-retire="' + esc(r.id) + '"><h3>' + esc(r.titre || r.id) + ' <span class="etiq refuse">Retiré</span></h3>' + blocRetire(r) +
            '<div class="actions"><a class="btn" href="https:\/\/leian.github.io/UNIVERSALQUIZ/bibliotheque/' + esc(r.id) + '.txt" target="_blank" rel="noopener">' + I('ext') + ' Texte</a>' +
            (r.entree ? '<button class="btn principal" data-a="reintegrer"' + (ETAT.jeton ? '' : ' disabled') + '>' + I('undo') + ' Réintégrer</button>' : '') +
            '<button class="btn" data-a="republier"' + (ETAT.jeton ? '' : ' disabled') + '>' + I('eye') + ' Corriger et republier</button>' +
            '<button class="btn danger" data-a="oublier"' + (ETAT.jeton ? '' : ' disabled') + '>' + I('trash') + ' Supprimer</button></div></div>';
        }).join('') + (ETAT.retires.length > 1 ? '<p class="petit">« Supprimer » enlève le quiz de cette liste : plus de « Réintégrer », et les familles qui l\'avaient ajouté ne voient plus la mention « Retiré » (elles gardent leur copie).</p><div class="actions"><button class="btn danger" id="b-oublier-tout"' + (ETAT.jeton ? '' : ' disabled') + '>' + I('trash') + ' Tout supprimer (' + ETAT.retires.length + ')</button></div>' : '') + '</div>' : '');
    $('b-ajout').onclick = function () { edition = { texte: '', classes: [], nouveau: true }; afficher(); };
    if ($('b-retirer-tout')) $('b-retirer-tout').onclick = function () { var b = this; confirmer(b, 'Toucher encore pour retirer les ' + BIB.length + ' quiz', function () {
      b.disabled = true;
      appel('apiRetirerPlusieurs', [BIB.map(function (q) { return q.id; }), ''], function (r) { BIB = null; info(r.n + ' quiz retiré(s). Tu peux les réintégrer depuis la liste « Retirés ».'); vueBibliotheque($('contenu'), true); }, function (m) { b.disabled = false; erreur(m); });
    }); };
    if ($('b-oublier-tout')) $('b-oublier-tout').onclick = function () { var b = this; confirmer(b, 'Toucher encore pour tout supprimer de la liste', function () {
      b.disabled = true;
      appel('apiOublierRetires', [ETAT.retires.map(function (r) { return r.id; })], function (r) { BIB = null; info(r.n + ' quiz supprimé(s) de la liste des retirés.'); vueBibliotheque($('contenu'), true); }, function (m) { b.disabled = false; erreur(m); });
    }); };
    $('b-maj').onclick = function () { BIB = null; vueBibliotheque(c); };
  }

  /* ---------- Invitations ---------- */
  function vueInvitations(c) {
    c.innerHTML = MSG + '<div class="box"><h2>' + I('mail') + 'Envoyer les invitations</h2><p class="petit">Depuis ce compte Gmail, avec le mail d\'invitation mis en forme (lu sur GitHub Pages).</p>' +
      '<label for="i-liste">Les amis, un par ligne</label><textarea id="i-liste" rows="6" placeholder="Lucie lucie@gmail.com&#10;Marc, marc.dupont@orange.fr&#10;sophie@gmail.com" style="font:inherit"></textarea>' +
      '<p class="petit">Le premier mot avant l\'adresse sert au « Bonjour Lucie, ». Sans prénom : « Bonjour, ».</p>' +
      '<div class="grille"><div><label for="i-sig">Signature, en bas du mail</label><input id="i-sig" maxlength="80" placeholder="ex. Yan" value="' + esc(ETAT.signature) + '"></div>' +
      '<div><label for="i-nom">Nom de l\'expéditeur</label><input id="i-nom" maxlength="60" placeholder="ex. Yan (SoccaQuiz)" value="' + esc(ETAT.nom) + '"></div></div>' +
      '<div class="actions" style="margin-top:12px"><button class="btn principal" id="i-env">' + I('send') + ' Envoyer les invitations</button><button class="btn" id="i-essai">M\'envoyer un essai</button><a class="btn" href="https:\/\/leian.github.io/UNIVERSALQUIZ/invitation.html" target="_blank" rel="noopener">' + I('eye') + ' Voir le mail</a></div>' +
      '<p class="petit" id="i-quota">' + (ETAT.quota != null ? 'Gmail autorise encore ' + ETAT.quota + ' envoi(s) aujourd\'hui depuis ce compte.' : '') + '</p></div><div id="i-res" aria-live="polite"></div>';
    function envoyer(essai) {
      if (!essai && !$('i-liste').value.trim()) return erreur('Écris au moins une adresse.');
      $('i-env').disabled = $('i-essai').disabled = true; $('i-res').innerHTML = '<p class="petit">Envoi en cours…</p>';
      var fin = function (r, m) {
        $('i-env').disabled = $('i-essai').disabled = false;
        var l = ((r && r.lignes) || []).map(function (x) { return '<li class="' + (x.ok ? 'ok' : 'ko') + '">' + (x.ok ? 'Envoyé : ' : 'Erreur : ') + esc(x.prenom ? x.prenom + ' — ' + x.email : (x.email || x.ligne)) + (x.erreur ? ' (' + esc(x.erreur) + ')' : '') + '</li>'; }).join('');
        var n = ((r && r.lignes) || []).filter(function (x) { return x.ok; }).length;
        $('i-res').innerHTML = '<div class="box">' + (m ? '<p class="ko">' + esc(m) + '</p>' : '<p class="ok"><b>' + n + ' invitation(s) envoyée(s).</b></p>') + '<ul>' + l + '</ul></div>';
        if (!m && !essai) $('i-liste').value = ((r && r.lignes) || []).filter(function (x) { return !x.ok; }).map(function (x) { return x.ligne; }).join('\n');
        if (r && r.quota != null) { ETAT.quota = r.quota; $('i-quota').textContent = 'Gmail autorise encore ' + r.quota + ' envoi(s) aujourd\'hui depuis ce compte.'; }
        ETAT.signature = $('i-sig').value; ETAT.nom = $('i-nom').value;
      };
      appel('apiEnvoyer', [{ liste: $('i-liste').value, signature: $('i-sig').value, nom: $('i-nom').value, essai: essai }], function (r) { fin(r); }, function (m, r) { fin(r, m); });
    }
    $('i-env').onclick = function () { envoyer(false); };
    $('i-essai').onclick = function () { envoyer(true); };
  }

  /* ---------- Liens ---------- */
  /* raccourcis : copier le code à recoller, ouvrir le programme Apps Script, rappel des déploiements */
  var CODES = { console: { fichier: 'console/Code.gs' } };
  function chargerCode(k, relire) {
    var x = CODES[k]; if (x.charge || (x.texte && !relire)) return;   /* en cours, ou déjà lu (relu à chaque ouverture de l'onglet) */
    x.charge = true;
    fetch('https:\/\/raw.githubusercontent.com/leian/UNIVERSALQUIZ/main/' + x.fichier + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { x.texte = t; x.charge = false; var e = $('code-' + k); if (e) e.textContent = etatCode(k); })
      .catch(function () { x.charge = false; var e = $('code-' + k); if (e) e.textContent = 'GitHub ne répond pas : utilise « Voir sur GitHub ».'; });
  }
  function etatCode(k) {
    var x = CODES[k]; if (!x.texte) return 'lecture sur GitHub…';
    return 'prêt (' + x.texte.split('\n').length + ' lignes)';
  }
  function copierCode(k) {
    var x = CODES[k], e = $('code-' + k);
    if (!x.texte) { if (e) e.textContent = 'Encore en lecture sur GitHub… réessaie dans une seconde.'; chargerCode(k); return; }
    var ok = false, ta = document.createElement('textarea');
    ta.value = x.texte; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch (err) {}
    ta.remove();
    if (!ok && navigator.clipboard) navigator.clipboard.writeText(x.texte).then(function () { if (e) e.textContent = '✅ copié : colle-le dans le projet (Ctrl+A, Ctrl+V), puis Enregistrer.'; }, function () { if (e) e.textContent = 'Copie refusée par le navigateur : utilise « Voir sur GitHub » → « Copy raw file ».'; });
    else if (e) e.textContent = ok ? '✅ copié : colle-le dans le projet (Ctrl+A, Ctrl+V), puis Enregistrer.' : 'Copie refusée par le navigateur : utilise « Voir sur GitHub » → « Copy raw file ».';
  }
  function raccourcis() {
    var gh = function (f) { return 'https:\/\/github.com/leian/UNIVERSALQUIZ/blob/main/' + f; };
    var bouton = function (href, ic, txt, cls) { return '<a class="btn' + (cls ? ' ' + cls : '') + '" href="' + esc(href) + '" target="_blank" rel="noopener">' + I(ic) + ' ' + txt + '</a>'; };
    return '<div class="box"><h2>' + I('upload') + 'Mettre à jour le code de la console (raccourcis)</h2>' +
      '<div class="carte"><h3>Console <span class="etiq">console/Code.gs</span></h3>' +
        '<div class="actions"><button class="btn principal" data-l="copier" data-k="console">' + I('upload') + ' Copier le code</button>' + bouton(gh('console/Code.gs'), 'ext', 'Voir sur GitHub') + (ETAT.projetConsole ? bouton(ETAT.projetConsole, 'ext', 'Ouvrir son programme Apps Script') : '') + '</div>' +
        '<p class="petit" style="margin:6px 0 0">Code : <span id="code-console">' + etatCode('console') + '</span></p>' +
        '<p class="message" style="margin:8px 0 0">⚠️ Après le collage : Nouvelle version des <b>deux</b> déploiements, « <b>Console</b> » <b>et</b> « <b>Propositions</b> ». Sans « Propositions », les quiz proposés, erreurs, demandes d\'aide et compteurs envoyés par les familles sont refusés.</p></div>' +
      '<div class="actions">' + bouton('https:\/\/github.com/leian/UNIVERSALQUIZ/actions/workflows/relais.yml', 'tag', 'Action « Relais » (publication)') + bouton('https:\/\/script.google.com/home', 'ext', 'Mes projets Apps Script') + '</div></div>';
  }
  $('contenu').addEventListener('click', function (e) {
    var b = e.target.closest('[data-l]'); if (!b || onglet !== 'liens') return;
    if (b.dataset.l === 'copier') copierCode(b.dataset.k);
  });
  function vueLiensAvant() { chargerCode('console', true); }   /* toujours la dernière version de GitHub */
  function vueLiens(c) {
    vueLiensAvant();
    c.innerHTML = MSG + raccourcis() + '<p class="petit">Ouvre les pages Google avec le compte soccaquiz, et GitHub avec le compte leian.</p>' + LIENS.map(function (s) {
      return '<div class="box liens"><h2>' + I('link') + esc(s[0]) + '</h2><ul>' + s[1].map(function (l) { return '<li><a href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[0]) + '</a>' + (l[2] ? '<span class="d">' + esc(l[2]) + '</span>' : '') + '</li>'; }).join('') + '</ul></div>';
    }).join('');
  }

  /* ---------- Réglages ---------- */
  function vueReglages(c) {
    c.innerHTML = MSG + '<div class="box"><h2>' + I('key') + 'Jeton GitHub</h2>' +
      (ETAT.jeton ? '<p class="ok"><b>Jeton enregistré</b> : la console peut publier dans la bibliothèque.</p>' : '<p>Sans jeton, la console ne peut pas publier. À créer une seule fois, avec le compte GitHub <b>leian</b> :</p>') +
      '<ol class="etapes"><li>Ouvre <a href="https:\/\/github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com → Fine-grained token</a>.</li>' +
      '<li>Nom : <code>Console SoccaQuiz</code>. Expiration : la plus longue proposée (la console te prévient quand il expire).</li>' +
      '<li>Repository access : <b>Only select repositories</b> → <code>leian/UNIVERSALQUIZ</code>.</li>' +
      '<li>Permissions → Repository permissions → <b>Contents : Read and write</b> (rien d\'autre).</li>' +
      '<li><b>Generate token</b>, copie-le (il commence par <code>github_pat_</code>) et colle-le ici.</li></ol>' +
      '<label for="r-jeton">Jeton</label><input id="r-jeton" type="password" autocomplete="off" placeholder="' + (ETAT.jeton ? 'Jeton enregistré (colle un nouveau jeton pour le remplacer)' : 'github_pat_…') + '">' +
      '<div class="actions" style="margin-top:10px"><button class="btn principal" id="r-ok">' + I('check') + ' Enregistrer</button>' + (ETAT.jeton ? '<button class="btn danger" id="r-suppr">' + I('trash') + ' Effacer le jeton</button>' : '') + '</div></div>' +
      '<div class="box"><h2>' + I('send') + 'Réception directe des propositions</h2>' +
      '<p>' + (ETAT.urlPropositions ? '<span class="ok"><b>Activée</b></span> : le bouton « Envoyer à SoccaQuiz » des sites dépose les quiz dans l\'onglet Propositions.' : 'Pas encore activée : les familles envoient leurs quiz par mail.') + '</p>' +
      '<ol class="etapes"><li>Dans ce projet Apps Script : <b>Déployer → Nouveau déploiement</b> → Application web, Exécuter en tant que <b>Moi</b>, Accès <b>Tout le monde</b>, description « Propositions ».</li><li>Copie l\'adresse du déploiement et colle-la ici.</li></ol>' +
      '<label for="r-url">Adresse du déploiement « Propositions »</label><input id="r-url" value="' + esc(ETAT.urlPropositions) + '" placeholder="https:\/\/script.google.com/macros/s/…/exec">' +
      '<div class="actions" style="margin-top:10px"><button class="btn principal" id="r-url-ok"' + (ETAT.jeton ? '' : ' disabled') + '>' + I('check') + ' Activer</button>' + (ETAT.urlPropositions ? '<button class="btn danger" id="r-url-off">' + I('x') + ' Couper la réception</button>' : '') + '</div>' +
      (ETAT.jeton ? '' : '<p class="petit">Le jeton GitHub est nécessaire : l\'adresse est publiée dans docs/soccaquiz.json, que lisent les sites.</p>') + '</div>' +
      '<div class="box"><h2>' + I('key') + 'Bilan du relais</h2>' +
      (ETAT.jetonRelais ? '<p class="ok"><b>Relié</b> : l\'onglet Statistiques affiche les familles inscrites et actives.</p>' : '<p>Pour afficher dans l\'onglet Statistiques les familles inscrites et actives (des totaux seulement), la console et le relais partagent un jeton secret :</p>') +
      '<ol class="etapes"><li>Clique sur <b>Créer un jeton</b>, puis sur <b>Copier</b>.</li>' +
      '<li>Ouvre <a href="https:\/\/dash.cloudflare.com/?to=/:account/workers-and-pages" target="_blank" rel="noopener">Cloudflare → Workers & Pages</a> (compte soccaquiz) → <code>soccaquiz-relais</code> → <b>Settings</b> → <b>Variables and Secrets</b> → <b>Add</b> : type <b>Secret</b>, nom <code>JETON_CONSOLE</code>, valeur : colle le jeton → <b>Deploy</b>.</li>' +
      '<li>Reviens ici et clique sur <b>Enregistrer</b> : la console vérifie que le relais le reconnaît.</li></ol>' +
      '<details><summary>En cas de souci (à lire avant de toucher à Cloudflare)</summary><ul class="etapes">' +
      '<li><b>« Another variable with this name already exists »</b> : <code>JETON_CONSOLE</code> existe déjà (ajouté lors d\'un essai précédent). Ferme la fenêtre (<b>Cancel</b>), repère la ligne <code>JETON_CONSOLE</code> dans <b>Variables and Secrets</b> : si son type est <b>Variable</b>, supprime-la (poubelle de <b>cette ligne seulement</b>) et ajoute-la de nouveau en cochant <b>Secret</b> ; si c\'est déjà un <b>Secret</b>, clique sur le crayon et colle le jeton actuel.</li>' +
      '<li><b>Toujours le type Secret</b>, jamais Variable : une variable ordinaire est lisible par tous ceux qui ouvrent le tableau de bord.</li>' +
      '<li><b>Ne jamais supprimer ni modifier <code>CLE_CHIFFREMENT</code></b> : sans elle, les données de toutes les familles deviennent illisibles, pour de bon. Ne touche pas non plus à <code>GOOGLE_CLIENT_SECRET</code> ni à <code>GOOGLE_CLIENT_ID</code> (connexion Google des familles).</li>' +
      '<li><b>« Le relais ne reconnaît pas ce jeton »</b> : seul le <b>dernier</b> jeton créé ici compte. Si tu as cliqué plusieurs fois sur « Créer un jeton », recopie celui qui est dans le champ et remplace la valeur dans Cloudflare (crayon), puis attends quelques secondes avant <b>Enregistrer</b>. Si tu l\'as perdu : crée-en un nouveau, remplace-le dans Cloudflare, enregistre.</li>' +
      '<li><b>Le relais affiche « Introuvable »</b> (bouton <b>Visit</b> de Cloudflare, ou adresse du Worker ouverte telle quelle) : c\'est normal, il n\'a pas de page d\'accueil. Pour savoir s\'il marche, ouvre <a href="https:\/\/soccaquiz-relais.soccaquiz.workers.dev/sante" target="_blank" rel="noopener">/sante</a> : il doit répondre <code>{"ok":true}</code>.</li>' +
      '<li><b>Changer de jeton</b> (par prudence, ou s\'il a été vu par quelqu\'un) : « Créer un jeton » → crayon de <code>JETON_CONSOLE</code> dans Cloudflare → colle → Deploy → <b>Enregistrer</b> ici. L\'ancien ne marche plus aussitôt.</li>' +
      '<li><b>Délier</b> (bouton ci-dessous) : la console ne lit plus le bilan ; pour que le relais n\'accepte plus aucun jeton, supprime aussi la ligne <code>JETON_CONSOLE</code> dans Cloudflare.</li>' +
      '</ul></details>' +
      '<label for="r-relais">Jeton du relais</label><input id="r-relais" autocomplete="off" placeholder="' + (ETAT.jetonRelais ? 'Jeton enregistré (crée-en un nouveau pour le remplacer)' : 'Clique sur « Créer un jeton »') + '">' +
      '<div class="actions" style="margin-top:10px"><button class="btn" id="r-relais-creer">' + I('key') + ' Créer un jeton</button><button class="btn" id="r-relais-copier">Copier</button><button class="btn principal" id="r-relais-ok">' + I('check') + ' Enregistrer</button>' + (ETAT.jetonRelais ? '<button class="btn danger" id="r-relais-suppr">' + I('trash') + ' Délier</button>' : '') + '</div></div>';
    $('r-relais-creer').onclick = function () { var a = new Uint8Array(32); crypto.getRandomValues(a); $('r-relais').value = Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); };
    $('r-relais-copier').onclick = function () { var v = $('r-relais').value; if (!v) return erreur('Crée d\'abord un jeton.'); try { navigator.clipboard.writeText(v).then(function () { info('Jeton copié : colle-le dans Cloudflare (secret JETON_CONSOLE).'); }, function () { $('r-relais').select(); info('Sélectionné : copie-le avec Ctrl+C.'); }); } catch (e) { $('r-relais').select(); info('Sélectionné : copie-le avec Ctrl+C.'); } };
    $('r-relais-ok').onclick = function () { var v = $('r-relais').value.trim(); if (!v) return erreur('Crée d\'abord un jeton.'); this.disabled = true; appel('apiJetonRelais', [v], function () { charger(function () { vueReglages(c); info('Relais relié : ouvre l\'onglet Statistiques.'); }); }, function (m) { $('r-relais-ok').disabled = false; erreur(m); }); };
    if ($('r-relais-suppr')) $('r-relais-suppr').onclick = function () { confirmer(this, 'Toucher encore pour délier', function () { appel('apiJetonRelais', [''], function () { charger(function () { vueReglages(c); }); }); }); };
    $('r-ok').onclick = function () { var v = $('r-jeton').value.trim(); if (!v) return erreur('Colle le jeton.'); this.disabled = true; appel('apiJeton', [v], function () { charger(function () { vueReglages(c); info('Jeton enregistré et vérifié.'); }); }, function (m) { $('r-ok').disabled = false; erreur(m); }); };
    if ($('r-suppr')) $('r-suppr').onclick = function () { confirmer(this, 'Toucher encore pour effacer le jeton', function () { appel('apiJeton', [''], function () { charger(function () { vueReglages(c); }); }); }); };
    $('r-url-ok').onclick = function () { this.disabled = true; appel('apiUrlPropositions', [$('r-url').value], function () { charger(function () { vueReglages(c); info('Réception activée : les sites la proposeront d\'ici une minute.'); }); }, function (m) { $('r-url-ok').disabled = false; erreur(m); }); };
    if ($('r-url-off')) $('r-url-off').onclick = function () { confirmer(this, 'Toucher encore pour couper (retour au mail)', function () { appel('apiUrlPropositions', [''], function () { charger(function () { vueReglages(c); }); }); }); };
  }

  ouvrir('pilotage');
  charger(function () { if (onglet !== 'pilotage') afficher(); });
}
