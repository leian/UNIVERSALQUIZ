/* =====================================================================
   BADGES — un badge rond par quiz, gagné quand le quiz a été réussi
   au moins une fois à 100 %.
   ---------------------------------------------------------------------
   Badges.monter()              → panneau « Mes récompenses » :
        - dans un quiz : fixé à droite sur grand écran, en bas sur téléphone
        - sur la page d'accueil « SoccaQuiz » : dans l'élément #recompenses s'il existe
   Badges.gagner(cleQuiz, score, total, questions) → bool, partie autonome ; renvoie
                                  true si le badge est nouveau
   Sources : historique local de l'appareil + résultats enregistrés sur
   Cloudflare (/api/resultats). Les emblèmes sont dans commun/catalogue.js.
   ===================================================================== */
(function () {
  const COUL = { francais: '#2563eb', maths: '#ea580c', sciences: '#0891b2', anglais: '#b91c1c', histoire: '#a16207', geographie: '#15803d', musique: '#db2777', autre: '#475569' };
  const cle = f => { try { return decodeURIComponent(String(f || '').split('/').pop()).replace(/\.html$/i, ''); } catch (e) { return String(f); } };
  const gagnes = new Map();          // cle → date ISO de la première réussite à 100 %
  const meilleurs = new Map();       // cle → meilleur pourcentage d'une partie normale (tous appareils)
  let panneau = null, dernierNouveau = null;

  const CSS = `
  .badges-panel { box-sizing: border-box; background: #fff; border: 1px solid #e5e7eb; border-radius: 16px; padding: 12px 12px 14px; font-family: system-ui, sans-serif; color: #111; }
  .badges-panel h3 { margin: 0 0 2px; font-size: 15px; display: flex; align-items: center; gap: 6px; }
  .badges-panel .bp-count { font-size: 12px; color: #6b7280; margin-bottom: 10px; }
  .bp-aide-btn { margin-left: auto; border: 1px solid #e5e7eb; background: #fff; border-radius: 999px; width: 28px; height: 28px; font: 700 14px system-ui, sans-serif; color: #6b7280; cursor: pointer; }
  .bp-lien-aide { display: block; margin-top: 10px; font-size: 12px; color: inherit; background: none; border: 0; padding: 0; text-decoration: underline; cursor: pointer; }
  #bp-aide { position: fixed; inset: 0; background: rgba(0,0,0,.45); z-index: 1000; display: none; align-items: center; justify-content: center; padding: 16px; }
  #bp-aide.visible { display: flex; }
  #bp-aide .bpa-boite { position: relative; background: #fff; color: #111; border-radius: 18px; max-width: 520px; width: 100%; max-height: 88vh; overflow-y: auto; padding: 20px 18px 16px; font: 15px/1.45 system-ui, sans-serif; }
  #bp-aide h2 { margin: 0 34px 10px 0; font-size: 19px; }
  #bp-aide h3 { margin: 16px 0 6px; font-size: 16px; }
  #bp-aide p { margin: 4px 0; }
  #bp-aide .bpa-croix { position: absolute; top: 10px; right: 10px; width: 34px; height: 34px; border-radius: 50%; border: 1px solid #e5e7eb; background: #fff; font-size: 22px; line-height: 1; cursor: pointer; color: #374151; }
  #bp-aide .bpa-niv { display: grid; grid-template-columns: 44px 1fr; gap: 6px 10px; align-items: center; margin: 6px 0; }
  #bp-aide .bpa-niv img { width: 44px; height: 44px; }
  #bp-aide .bpa-ok { margin-top: 14px; width: 100%; border: 0; border-radius: 12px; padding: 12px; font: 700 15px system-ui, sans-serif; background: var(--main, #C8102E); color: #fff; cursor: pointer; }
  .badges-panel .bp-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(50px, 1fr)); gap: 8px; }
  .badges-panel .bp-badge { display: block; position: relative; text-decoration: none; border-radius: 50%; transition: transform .15s; }
  .badges-panel .bp-badge:hover { transform: scale(1.08); }
  .badges-panel .bp-badge svg { width: 100%; height: auto; display: block; }
  .badges-panel .bp-badge.verrou { filter: grayscale(1); opacity: .32; }
  .badges-panel .bp-badge.pop { animation: bp-pop 1.2s cubic-bezier(.2,1.6,.4,1) 2; }
  .badges-panel .bp-vide { font-size: 12px; color: #6b7280; margin-top: 8px; line-height: 1.4; }
  @keyframes bp-pop { 0% { transform: scale(.4) rotate(-20deg); } 60% { transform: scale(1.25) rotate(8deg); } 100% { transform: scale(1); } }
  /* Dans un quiz : en bas (téléphone, petit écran)… */
  body.avec-badges { flex-wrap: wrap; align-content: flex-start; }
  .badges-panel.bp-quiz { width: 100%; max-width: 700px; margin: 1.5rem auto 0; }
  /* … et fixé à droite sur grand écran */
  @media (min-width: 1180px) {
    .badges-panel.bp-quiz { position: fixed; right: 16px; top: 16px; width: 200px; max-height: calc(100vh - 32px); overflow-y: auto; margin: 0; z-index: 5; }
  }
  /* téléphone et tablette : pas de badges (liens vers les autres quiz) sous « Question suivante » pendant les questions,
     un toucher un peu bas faisait quitter le quiz ; ils restent sur l'accueil du quiz et l'écran de résultat */
  @media (max-width: 1179px) { body.en-question .badges-panel.bp-quiz { display: none; } }
  @media (max-width: 480px) { .badges-panel .bp-grid { grid-template-columns: repeat(auto-fill, minmax(42px, 1fr)); gap: 6px; } }
  .bp-nouveau { margin: 1rem auto 0; max-width: 420px; display: flex; align-items: center; gap: 12px; text-align: left; background: #fffbeb; border: 2px solid #f5c542; border-radius: 14px; padding: 10px 14px; color: #78350f; font-size: 14px; }
  .bp-nouveau svg { width: 56px; height: 56px; flex-shrink: 0; animation: bp-pop 1.2s cubic-bezier(.2,1.6,.4,1); }
  .bp-nouveau b { display: block; font-size: 16px; color: #92400e; }`;

  function svgBadge(q, uid) {
    const c = COUL[q.matiere] || COUL.autre;
    const id = 'bp' + uid;
    return `<svg viewBox="0 0 100 100" xmlns="http:\/\/www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <radialGradient id="${id}a" cx="50%" cy="35%" r="65%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fdf3dc"/></radialGradient>
        <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".8"/><stop offset="1" stop-color="${c}"/></linearGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill="url(#${id}b)"/>
      <circle cx="50" cy="50" r="43" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-dasharray="2.5 4"/>
      <circle cx="50" cy="50" r="35" fill="url(#${id}a)" stroke="#f5c542" stroke-width="3.5"/>
      <text x="50" y="51" text-anchor="middle" dominant-baseline="central" font-size="34">${q.badge || '⭐'}</text>
      <path d="M50 88l2.6 5.2 5.7.8-4.1 4 1 5.7L50 101l-5.1 2.7 1-5.7-4.1-4 5.7-.8z" fill="#f5c542" transform="translate(0 -9) scale(1 .9)"/>
      <ellipse cx="38" cy="26" rx="12" ry="5" fill="#fff" opacity=".35" transform="rotate(-25 38 26)"/>
    </svg>`;
  }
  const liste = () => (window.QUIZ || []).filter(q => /\.html$/i.test(q.fichier));
  const fmt = d => { try { return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }); } catch (e) { return ''; } };

  // seule une partie normale à 100 % compte (pas « Refaire mes erreurs », pas le défi en famille,
  // pas les pages « Mes révisions » / défi du mois) ; les anciennes parties sans mode sont des parties normales
  function partieAutonome(score, total, questions) {
    return Number.isInteger(total) && total > 0 && score === total && Array.isArray(questions) && questions.length === total && questions.every(q => q && q.ok === true && !q.i);
  }
  function noter(quiz, score, total, date, mode, autonome) {
    if (total > 0 && (!mode || mode === 'normal')) { const k0 = cle(quiz), p = Math.round(score / total * 100); if (!(meilleurs.get(k0) >= p)) meilleurs.set(k0, p); }
    if (autonome !== true || !total || score !== total || (mode && mode !== 'normal')) return;
    const k = cle(quiz);
    if (/^(revisions|defi)$/i.test(k)) return;
    if (!gagnes.has(k) || (date && date < gagnes.get(k))) gagnes.set(k, date || new Date().toISOString());
  }
  function chargerLocal() {
    try { (JSON.parse(localStorage.getItem('uqSuivi.local')) || []).forEach(r => noter(r.quiz, r.score, r.total, r.date, r.mode, r.autonome)); } catch (e) {}
  }
  async function chargerDistant() {
    if (!/^https?:/.test(location.protocol) && !(window.__UQ && window.__UQ.direct)) return;   // __UQ.direct : page assemblée par l'appli (about:srcdoc)
    try {
      const r = await fetch('/api/resultats', { cache: 'no-store', credentials: 'same-origin' });
      if (!r.ok) return;
      const donnees = await r.json();
      if (!Array.isArray(donnees.resultats)) return;
      gagnes.clear(); meilleurs.clear();
      donnees.resultats.forEach(x => noter(x.quiz, x.score, x.total, x.date, x.mode, x.autonome === true));
      // Seules les parties encore en attente complètent l'historique serveur.
      const attente = window.Suivi && Suivi.partiesEnAttente ? Suivi.partiesEnAttente() : [];
      attente.forEach(x => noter(x.quiz, x.score, x.total, x.dateLocale, x.mode, partieAutonome(x.score, x.total, x.questions)));
    } catch (e) {}
  }

  const registreBadge = (enfant, adulte) => ((window.__UQ || {}).classe === 'adulte' || document.documentElement.getAttribute('data-theme') === 'parent') ? adulte : enfant;
  function rendre() {
    if (!panneau) return;
    const L = liste();
    const n = L.filter(q => gagnes.has(cle(q.fichier))).length;
    const ici = cle(location.pathname);
    // badges gagnés d'abord, puis ceux à gagner
    const tri = [...L].sort((a, b) => (gagnes.has(cle(b.fichier)) - gagnes.has(cle(a.fichier))) || ((cle(a.fichier) === ici) ? -1 : (cle(b.fichier) === ici) ? 1 : 0));
    panneau.innerHTML = `<h3>🏅 Mes récompenses <button type="button" class="bp-aide-btn" onclick="Badges.aide()" aria-label="Comment gagner des récompenses ?" title="Comment gagner des récompenses ?">?</button></h3>
      <div class="bp-count">${n} badge${n > 1 ? 's' : ''} sur ${L.length}</div>
      <div class="bp-grid">${tri.map((q, i) => {
        const k = cle(q.fichier), g = gagnes.has(k);
        const titre = g ? `Badge « ${q.titre} » — gagné le ${fmt(gagnes.get(k))}` : `« ${q.titre} » : ${registreBadge('réussis', 'réussissez')} ce quiz à 100 % sans aide pour gagner ce badge`;
        return `<a class="bp-badge ${g ? '' : 'verrou'} ${k === dernierNouveau ? 'pop' : ''}" href="${encodeURI(q.fichier)}" title="${titre.replace(/"/g, '&quot;')}" aria-label="${titre.replace(/"/g, '&quot;')}">${svgBadge(q, i)}</a>`;
      }).join('')}</div>
      ${n === 0 ? registreBadge('<div class="bp-vide">Réussis un quiz sans aucune faute ni aide pour gagner ton premier badge !</div>', '<div class="bp-vide">Réussissez un quiz sans aucune faute ni aide pour gagner votre premier badge !</div>') : ''}
      <button type="button" class="bp-lien-aide" onclick="Badges.aide()">Comment gagner des récompenses ?</button>`;
  }

  /* fenêtre « Comment gagner des récompenses ? » : étoiles, notions (4 niveaux), badges et récompense de l'âge ;
     ouverte depuis « Mes récompenses » et le « ? » de « Tes notions » (aide('notions') : la partie notions en premier) */
  const IMG_NIV = n => 'https:\/\/leian.github.io/UNIVERSALQUIZ/themes/recompenses/niveau-' + n + '.webp';
  function texteAide(partie) {
    const theme = document.documentElement.getAttribute('data-theme') || 'explorateurs';
    const age = theme === 'petits' ? '<h3>👗 La socca à habiller</h3><p>Chaque notion <b>acquise</b> donne un nouvel accessoire pour habiller la mascotte.</p>'
      : theme === 'college' ? '<h3>🕺 Mes postures</h3><p>Les bonnes réponses sans aide font gagner des postures de la mascotte : la première à 10, puis une toutes les 25.</p>'
      : theme === 'lycee' || theme === 'parent' ? '<h3>🔭 Le cabinet de curiosités</h3><p>Chaque notion <b>maîtrisée</b> ajoute un objet du savoir à la collection (24 en tout).</p>'
      : '<h3>⭐ L\'album d\'autocollants</h3><p>Chaque notion <b>maîtrisée</b> colle un autocollant dans l’album.</p>';
    const niv = (n, nom, txt) => `<div class="bpa-niv"><img src="${IMG_NIV(n)}" alt=""><div><b>${nom}</b> — ${txt}</div></div>`;
    const notions = '<h3>🌱 ' + registreBadge('Tes notions', 'Vos notions') + '</h3><p>Chaque quiz est rangé en notions (les rubriques de ses questions). On regarde ' + registreBadge('tes', 'vos') + ' 10 dernières réponses de chaque notion. Une bonne réponse avec aide compte pour une demi-réussite :</p>' +
      niv(0, 'Découverte', registreBadge('tu viens de commencer (moins de 3 réponses).', 'vous venez de commencer (moins de 3 réponses).')) +
      niv(1, 'En progrès', registreBadge('moins de 7 bonnes réponses sur 10 : continue !', 'moins de 7 bonnes réponses sur 10 : continuez !')) +
      niv(2, 'Acquis', 'au moins 7 bonnes réponses sur 10.') +
      niv(3, 'Maîtrisé', registreBadge('au moins 9 sur 10, <b>et</b> réussi sur 2 jours différents. Rejoue un autre jour pour vérifier que tu t\'en souviens !', 'au moins 9 sur 10, <b>et</b> réussi sur 2 jours différents. Rejouez un autre jour pour vérifier vos acquis !'));
    const reste = '<h3>⭐ Les étoiles</h3><p>' + registreBadge('Ton', 'Votre') + ' meilleur score sur un quiz : 1 étoile à 50 %, 2 étoiles à 70 %, 3 étoiles à 90 %.</p>' +
      '<h3>🏅 Les badges</h3><p>Un badge par quiz, gagné quand le quiz est réussi <b>sans aucune faute ni aide</b> (100 %).</p>' + age +
      '<p>Les accessoires, autocollants et objets déjà gagnés restent acquis même si une notion demande de nouvelles révisions.</p>' +
      '<h3>🔁 Les révisions</h3><p>Les questions ratées reviennent quelques jours plus tard dans « ' + registreBadge('Pour toi', 'Pour vous') + ' » : les réussir sans aide permet d’espacer les prochaines révisions.</p>';
    return '<h2>Comment gagner des récompenses ?</h2>' + (partie === 'notions' ? notions + reste : reste.replace(/(<h3>🏅)/, notions + '$1'));
  }
  function aide(partie) {
    if (!document.getElementById('badges-css')) { const st = document.createElement('style'); st.id = 'badges-css'; st.textContent = CSS; document.head.appendChild(st); }
    let d = document.getElementById('bp-aide');
    if (!d) {
      d = document.createElement('div'); d.id = 'bp-aide';
      d.addEventListener('click', e => { if (e.target === d || e.target.closest('.bpa-croix, .bpa-ok')) d.className = ''; });
      d.addEventListener('keydown', e => { if (e.key === 'Escape') d.className = ''; });
      document.body.appendChild(d);
    }
    d.innerHTML = '<div class="bpa-boite" role="dialog" aria-modal="true" aria-label="Comment gagner des récompenses ?"><button type="button" class="bpa-croix" aria-label="Fermer">×</button>' + texteAide(partie) + '<button type="button" class="bpa-ok">J\'ai compris</button></div>';
    d.className = 'visible';
    setTimeout(() => { const b = d.querySelector('.bpa-croix'); if (b) b.focus(); }, 30);
  }

  window.Badges = {
    aide,
    async monter() {
      if (!document.getElementById('badges-css')) { const st = document.createElement('style'); st.id = 'badges-css'; st.textContent = CSS; document.head.appendChild(st); }
      const cible = document.getElementById('recompenses');
      panneau = document.createElement('section');
      panneau.className = 'badges-panel' + (cible ? '' : ' bp-quiz');
      panneau.setAttribute('aria-label', 'Mes récompenses');
      if (cible) cible.appendChild(panneau);
      else { document.body.classList.add('avec-badges'); document.body.appendChild(panneau); }
      chargerLocal(); rendre();
      await chargerDistant(); rendre();
    },
    // meilleur score avant cette partie (null : jamais joué), puis on retient celui-ci
    meilleur(pct, quiz) {
      const k = cle(quiz || location.pathname), avant = meilleurs.has(k) ? meilleurs.get(k) : null;
      if (window.__UQ && window.__UQ.apercu) return avant;           // aperçu du parent : le record ne bouge pas
      if (pct != null && !(avant >= pct)) meilleurs.set(k, pct);
      return avant;
    },
    gagner(quiz, score, total, questions) {
      if (!partieAutonome(score, total, questions)) return false;
      const k = cle(quiz || location.pathname);
      if (/^(revisions|defi)$/i.test(k)) return false;
      if (window.__UQ && window.__UQ.apercu) return false;           // aperçu du parent : aucun badge débloqué
      const nouveau = !gagnes.has(k);
      if (nouveau) { gagnes.set(k, new Date().toISOString()); dernierNouveau = k; rendre(); }
      return nouveau;
    },
    badgeHTML(quiz) {
      const k = cle(quiz || location.pathname);
      const q = liste().find(x => cle(x.fichier) === k);
      return q ? svgBadge(q, 'n') : '';
    },
    titre(quiz) { const k = cle(quiz || location.pathname); const q = liste().find(x => cle(x.fichier) === k); return q ? q.titre : ''; }
  };
})();
