/* =====================================================================
   SUIVI DES RÉSULTATS — commun à tous les quiz SoccaQuiz
   ---------------------------------------------------------------------
   Suivi.debut()                 → à appeler quand une partie commence
   Suivi.enregistrer({ … })      → à appeler à la fin d'une partie
   Les résultats sont envoyés à /api/resultats (Cloudflare Pages Function
   + KV). En cas d'échec (hors ligne, KV pas encore relié…), ils restent
   dans une file d'attente locale et sont renvoyés au prochain chargement
   ou au retour de la connexion, et par quelques réessais temporisés lorsque la page reste ouverte. Chaque partie a un _id : le serveur
   ignore une partie déjà reçue (envoi interrompu puis recommencé).
   Un appareil « parent » peut désactiver l'enregistrement depuis le
   tableau de bord (clé localStorage uqSuivi.off = "1").
   ===================================================================== */
(function () {
  const API = '/api/resultats';
  const K_FILE = 'uqSuivi.file', K_LOCAL = 'uqSuivi.local', K_OFF = 'uqSuivi.off';
  let t0 = null, derniere = null;
  const observateurs = new Set();
  // Un aperçu ou l’espace parent ne doit jamais vider la file réelle de l’apprenant.
  const horsEnregistrement = () => !!(window.__UQ && (window.__UQ.apercu || window.__UQ.espace === 'parent'));

  const lire = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  // texte seul, sans exécuter ni charger quoi que ce soit (DOMParser ne charge pas les images, contrairement à une div)
  const texte = html => { let t = ''; try { t = new DOMParser().parseFromString(String(html ?? ''), 'text/html').body.textContent || ''; } catch (e) { t = String(html ?? '').replace(/<[^>]*>/g, ''); } return t.replace(/\s+/g, ' ').trim().slice(0, 400); };
  const idQuiz = () => {
    const pageQuiz = window.__UQ && window.__UQ.page;
    if (pageQuiz) return pageQuiz;
    try { return decodeURIComponent(location.pathname.split('/').pop() || 'inconnu').replace(/\.html$/i, ''); }
    catch (e) { return 'inconnu'; }
  };

  // file d'attente : dans le stockage local ; s'il est bloqué (cookies tiers refusés, navigation privée…),
  // en mémoire le temps de la page, pour que la partie parte quand même tout de suite
  let stockage = true, memoire = [], refusMemoire = [];
  const K_REFUS = 'uqSuivi.refus';
  try { localStorage.setItem('uqSuivi.test', '1'); localStorage.removeItem('uqSuivi.test'); } catch (e) { stockage = false; }
  const lireFile = () => stockage ? lire(K_FILE, []) : memoire.slice();
  const ecrireFile = f => { if (stockage && ecrire(K_FILE, f)) return; if (stockage) refusMemoire = lire(K_REFUS, []); stockage = false; memoire = f; };
  const lireRefus = () => stockage ? lire(K_REFUS, []) : refusMemoire.slice();
  function garderRefus(r) {
    const f = lireRefus();
    if (!f.some(x => cle(x) === cle(r))) f.push(r);
    // En cas de quota, laisser la partie dans la file plutôt que perdre sa copie.
    if (stockage) return ecrire(K_REFUS, f);
    refusMemoire = f; return true;
  }

  /*T06-DEBUT*/
  // Une réponse HTTP positive ne suffit pas : le serveur doit confirmer la partie.
  async function statutEnvoi_(res) {
    if (res.status === 400 || res.status === 413 || res.status === 422) return 'refuse';
    if (!res.ok) return 'attente';
    try {
      const d = await res.json();
      if (d && d.essai) return 'attente';   // un aperçu n’a rien enregistré, même si HTTP et ok sont positifs
      if (d && d.supprime) return 'refuse';
      if (d && d.ok === true && !d.erreur) return d.ignore ? 'ignore' : 'confirme';
    } catch (e) {}
    return 'attente';
  }
  /*T06-FIN*/
  // Réessais bornés : une panne du service ne doit ni bloquer la page ni la transformer en sonde réseau.
  // Les délais sont des minimums, un léger décalage évite des reprises simultanées après une panne générale.
  const DELAIS_REPRISE = [30000, 60000, 120000, 300000];
  const DELAI_CONFIRMATION = 20000;
  let enCours = null, minuteur = null, repetitions = 0;
  const cle = r => r._id || JSON.stringify(r);
  // État de la dernière partie de cette page, jamais déduit du seul fait que la file est vide.
  function etatSynchronisation() {
    if (!derniere || horsEnregistrement()) return null;
    const file = lireFile(), refus = lireRefus(), id = derniere.id;
    let etat = derniere.etat;
    if (etat === 'attente' && id && !file.some(r => cle(r) === id)) etat = 'incertain';
    return { etat, durable: stockage, autresAttente: file.filter(r => cle(r) !== id).length,
      autresRefus: refus.filter(r => cle(r) !== id).length };
  }
  function notifierSynchronisation() {
    if (!observateurs.size) return;
    const etat = etatSynchronisation();
    for (const fn of observateurs) try { fn(etat); } catch (_) {}
  }
  function etatPartie(r, etat) {
    if (derniere && derniere.id === cle(r)) { derniere.etat = etat; notifierSynchronisation(); }
  }
  const connecte = () => navigator.onLine !== false;
  const visible = () => document.visibilityState !== 'hidden';
  const envoyable = () => !horsEnregistrement() && connecte() &&
    (/^https?:/.test(location.protocol) || !!(window.__UQ && window.__UQ.direct));
  function annulerReprise() {
    if (minuteur !== null) clearTimeout(minuteur);
    minuteur = null;
  }
  function planifierReprise() {
    if (minuteur !== null || enCours || !envoyable() || !visible() ||
        !lireFile().length || repetitions >= DELAIS_REPRISE.length) return;
    const delai = DELAIS_REPRISE[repetitions];
    minuteur = setTimeout(() => {
      minuteur = null;
      if (!envoyable() || !visible() || !lireFile().length) return;
      repetitions++;
      envoyerFile();
    }, delai + Math.floor(Math.random() * delai / 5));
  }
  function envoyerFile(nouvelle = false) {
    if (!envoyable()) return Promise.resolve();
    // Seule l'arrivée effective d'une nouvelle partie demande un passage supplémentaire pendant un envoi.
    // Les appels de chargement, retour réseau et interface partagent la promesse en cours.
    if (enCours) return nouvelle === true ? enCours.then(() => envoyerFile()) : enCours;
    annulerReprise();
    if (!lireFile().length) { repetitions = 0; return Promise.resolve(); }
    enCours = envoyer().catch(() => {}).finally(() => {
      enCours = null;
      if (!lireFile().length) repetitions = 0;
      else planifierReprise();
      notifierSynchronisation();
    });
    return enCours;
  }
  async function envoyerAvecDelai(body) {
    let garde;
    const controle = typeof AbortController === 'function' ? new AbortController() : null;
    const options = { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: body.length < 60000, credentials: 'same-origin' };
    if (controle) options.signal = controle.signal;
    // Le pont Google peut ne pas prendre en charge AbortSignal. La course borne quand même l'attente
    // et toute confirmation tardive sera recoupée avec le même identifiant de partie au réessai.
    const reponse = Promise.resolve().then(() => fetch(API, options)).then(statutEnvoi_).catch(() => 'attente');
    try {
      return await Promise.race([reponse, new Promise(ok => {
        garde = setTimeout(() => { ok('attente'); if (controle) controle.abort(); }, DELAI_CONFIRMATION);
      })]);
    } finally { clearTimeout(garde); }
  }
  async function envoyer() {
    if (!envoyable()) return;
    const file = lireFile();
    if (!file.length) return;
    const partis = new Set();
    for (const r of file) {
      if (!envoyable()) break;
      try {
        etatPartie(r, 'envoi');
        const statut = await envoyerAvecDelai(JSON.stringify(r));
        if (statut === 'confirme' || statut === 'ignore' || (statut === 'refuse' && garderRefus(r))) {
          partis.add(cle(r));
          if (statut !== 'confirme') ecrire(K_LOCAL, lire(K_LOCAL, []).filter(x => x._id !== r._id));
          etatPartie(r, statut);
        } else {
          etatPartie(r, 'attente');
          // Un incident transitoire (dont 429) : ne pas insister sur le reste de la file pendant la panne.
          break;
        }
      } catch (e) { etatPartie(r, 'attente'); break; }
    }
    // on relit la file : une partie a pu y être ajoutée pendant l'envoi
    if (partis.size) ecrireFile(lireFile().filter(r => !partis.has(cle(r))));
  }

  window.Suivi = {
    texte,
    actif: () => { try { return localStorage.getItem(K_OFF) !== '1'; } catch (e) { return true; } },
    desactiver: () => { try { localStorage.setItem(K_OFF, '1'); } catch (e) {} },
    activer: () => { try { localStorage.removeItem(K_OFF); } catch (e) {} },
    enAttente: () => lireFile().length,          // parties gardées sur l'appareil, pas encore envoyées
    historiqueLocal: () => lire(K_LOCAL, []),
    partiesEnAttente: () => lireFile().slice(),
    refuses: () => lireRefus().length,
    stockageDurable: () => stockage,
    envoyerFile,
    etatSynchronisation,
    observerSynchronisation(fn) {
      if (typeof fn !== 'function') return () => {};
      observateurs.add(fn);
      return () => observateurs.delete(fn);
    },

    debut() { t0 = Date.now(); },

    /* r = { titre, matiere, score, total, mode, questions:[{q, cat, donne, attendu, ok, k, o, i}] }
       mode : 'normal' | 'erreurs' (Refaire mes erreurs) | 'duel' (défi en famille) | 'revision' (Mes révisions, défi du mois)
       renvoie une promesse résolue quand l'envoi est terminé (réussi ou non : voir enAttente()) */
    enregistrer(r) {
      if (horsEnregistrement()) { t0 = null; derniere = null; return Promise.resolve(); }   // parent/aperçu : ni historique local, ni file d'envoi
      derniere = { id: null, etat: 'impossible' };
      try {
        const questions = (r.questions || []).slice(0, 200).map(x => ({
          q: texte(x.q), cat: texte(x.cat), donne: texte(x.donne), attendu: texte(x.attendu), ok: !!x.ok,
          k: String(x.k || '').slice(0, 40), o: typeof x.o === 'string' ? x.o.slice(0, 6000) : '', i: x.i ? 1 : 0
        }));
        const cats = Object.create(null);
        questions.forEach(x => { const c = x.cat || '—'; cats[c] = cats[c] || { ok: 0, total: 0 }; cats[c].total++; if (x.ok) cats[c].ok++; });
        const rec = {
          quiz: idQuiz(),
          titre: texte(r.titre || document.title).slice(0, 120),
          matiere: r.matiere || '',
          score: Number(r.score) || 0,
          total: Number(r.total) || questions.length,
          duree: t0 ? Math.round((Date.now() - t0) / 1000) : null,
          dateLocale: new Date().toISOString(),
          appareil: /Mobi|Android/i.test(navigator.userAgent) ? 'mobile' : 'ordinateur',
          mode: ['normal', 'erreurs', 'duel', 'revision'].includes(r.mode) ? r.mode : 'normal',
          cats, questions,
          _id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
        };
        t0 = null;
        const hist = lire(K_LOCAL, []);
        hist.push({ _id: rec._id, quiz: rec.quiz, score: rec.score, total: rec.total, date: rec.dateLocale, mode: rec.mode, autonome: rec.total > 0 && rec.score === rec.total && questions.length === rec.total && questions.every(q => q.ok === true && !q.i) });
        ecrire(K_LOCAL, hist.slice(-300));
        if (!Suivi.actif()) { derniere.etat = 'desactive'; notifierSynchronisation(); return Promise.resolve(); }
        const file = lireFile();
        if (!file.length) repetitions = 0;
        file.push(rec);
        ecrireFile(file);
        derniere = { id: cle(rec), etat: 'attente' };
        notifierSynchronisation();
        return envoyerFile(true);
      } catch (e) { derniere.etat = 'impossible'; notifierSynchronisation(); console.warn('Suivi : enregistrement impossible', e); return Promise.resolve(); }
    }
  };

  // renvoie ce qui n'a pas pu partir lors d'une visite précédente
  if (!horsEnregistrement()) {
    if (document.readyState === 'complete') envoyerFile();
    else window.addEventListener('load', () => setTimeout(envoyerFile, 800));
    // et dès que la connexion revient (partie finie hors ligne)
    window.addEventListener('online', () => {
      repetitions = 0;
      if (visible()) envoyerFile();
    });
    window.addEventListener('offline', annulerReprise);
    window.addEventListener('pagehide', annulerReprise);
    document.addEventListener('visibilitychange', () => {
      if (visible()) planifierReprise(); else annulerReprise();
    });
    window.addEventListener('pageshow', () => planifierReprise());
    // Un autre onglet peut avoir modifié la file. Ne jamais en déduire une confirmation serveur.
    window.addEventListener('storage', notifierSynchronisation);
  }
})();
