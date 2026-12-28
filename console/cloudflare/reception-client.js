(() => {
  const nav=document.getElementById('reception-nav'), panel=document.getElementById('reception'), pilotage=document.getElementById('contenu'),historique=document.getElementById('historique');
  const el=(tag,text,parent)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(parent)parent.append(node);return node;};
  const button=(label,parent,fn,icone,style)=>{const b=el('button',null,parent);b.type='button';b.className='btn'+(style?' '+style:'');if(icone)b.innerHTML=ICONE(icone);b.append(label);b.addEventListener('click',fn);return b;};
  const NOMS={francais:'Français',maths:'Maths',sciences:'Sciences',anglais:'Anglais',histoire:'Histoire',geographie:'Géographie',musique:'Musique',autre:'Autre'};
  const bloc=(tag,classe,parent)=>{const n=el(tag,null,parent);n.className=classe;return n;};
  const pluriel=(n,mot)=>n+' '+mot+(n>1?'s':'');
  // Ligne compacte : case facultative, titre, étiquette, détail sur une ligne, boutons à droite.
  function ligne(parent,titre,statut,meta){
    const card=bloc('article','carte',parent),l=bloc('div','ligne',card),corps=bloc('div','corps',l);
    const h=el('h3',titre+' ',corps);if(statut){const e=el('span',statut[1],h);e.className='etiq '+statut[0];}
    const m=el('div',meta.filter(Boolean).join(' · '),corps);m.className='meta';
    return {card,l,corps,actions:bloc('div','actions',l)};
  }
  // Barre « Tout sélectionner » + suppression, propre à une liste : rien n'est coché hors de la liste visible.
  function barreLot(parent,supprimer,actif=true,libelle='Supprimer les quiz sélectionnés'){
    const barre=bloc('div','lot',parent),cases=[],label=el('label',null,barre),tout=el('input',null,label);tout.type='checkbox';label.append('Tout sélectionner');
    const etat=el('span',null,barre);etat.setAttribute('role','status');
    let enCours=false;
    const choisis=()=>cases.filter(c=>c.x.checked);
    const b=button(libelle,barre,async()=>{
      enCours=true;maj();
      try{await supprimer(choisis().map(c=>c.item),etat);}catch(e){etat.textContent=e.message;}
      finally{enCours=false;maj();}
    },'trash','danger');
    function maj(){const n=choisis().length;b.lastChild.textContent=libelle+(n?' ('+n+')':'');b.disabled=enCours||!actif||!n;tout.checked=n>0&&n===cases.length;tout.indeterminate=n>0&&n<cases.length;for(const c of [tout,...cases.map(c=>c.x)])c.disabled=enCours;}
    tout.addEventListener('change',()=>{for(const c of cases)c.x.checked=tout.checked;maj();});
    maj();
    return {barre,cocher(l,titre,item){const x=el('input');x.type='checkbox';x.setAttribute('aria-label','Sélectionner '+titre);l.prepend(x);x.addEventListener('change',maj);cases.push({x,item});maj();}};
  }
  let generation=0, type='';
  function selection(t){generation++;marquer(t);
    type=t;panel.classList.toggle('quota-vue',t==='quotas');const legacy=['mascottes','saisons','recompenses'].includes(t);
    window.SQHistorique?.fermer();pilotage.hidden=!!t;panel.hidden=!t||legacy;historique.hidden=!legacy;
    if(legacy){window.SQHistorique?.ouvrir(t);return;}
    if(t==='bibliotheque')bibliotheque(generation);else if(t==='invitations')invitations(generation);else if(t==='stat')statistiques(generation);else if(t==='quotas')quotas(generation);else if(t==='liens')liens();else if(t==='architecture')architecture();else if(t==='reglages')reglages(generation);else if(t)charger(t,null,generation);
  }
  // Deux niveaux : un thème, puis ses onglets. Un thème rouvre le dernier onglet consulté.
  const THEMES=[
    ['Administration','settings',[['','chart','Pilotage'],['stat','chart','Statistiques'],['quotas','chart','Quotas'],['liens','link','Liens'],['architecture','eye','Architecture'],['reglages','settings','Réglages']]],
    ['À traiter','inbox',[['proposition','inbox','Propositions'],['erreur','flag','Erreurs'],['illus','eye','Schémas manquants']]],
    ['Messages','mail',[['aide','aide','Aide'],['invitations','mail','Invitations']]],
    ['Contenu','book',[['bibliotheque','book','Bibliothèque'],['mascottes','star','Mascottes'],['saisons','star','Saisons'],['recompenses','gift','Récompenses']]]
  ];
  const themes=bloc('div','themes',nav),groupes=THEMES.map(([nom,ic,onglets])=>{
    const g={dernier:onglets[0][0],b:button(nom,themes,()=>{if(g.rang.hidden)selection(g.dernier);},ic),rang:el('div')};
    g.b.className='theme';g.rang.className='rang';g.rang.setAttribute('role','group');g.rang.setAttribute('aria-label',nom);nav.append(g.rang);
    for(const [t,i,label] of onglets){const b=button(label,g.rang,()=>selection(t),i);b.className='onglet';b.dataset.o=t;}
    return g;
  });
  function marquer(t){
    for(const g of groupes){
      let ici=false;
      for(const b of g.rang.children){const on=b.dataset.o===t;b.classList.toggle('on',on);if(on){ici=true;g.dernier=t;b.setAttribute('aria-current','page');}else b.removeAttribute('aria-current');}
      g.rang.hidden=!ici;g.b.classList.toggle('on',ici);g.b.setAttribute('aria-expanded',ici);
    }
  }
  marquer('');
  function lien(parent,label,url){const a=el('a',label,parent);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
  function tableau(parent,titres,lignes){const t=el('table',null,parent);t.className='stats';const head=el('tr',null,t);for(const h of titres)el('th',h,head);for(const l of lignes){const r=el('tr',null,t);for(const v of l)el('td',String(v??''),r);}return t;}
  function architecture(){
    panel.replaceChildren();
    const vue=bloc('section','architecture-vue',panel);
    el('h2','Architecture de SoccaQuiz',vue);
    el('p','État au '+ARCHITECTURE.date+' · référence GitHub '+ARCHITECTURE.reference+' — photographie, non surveillance en direct.',vue);
    for(const section of ARCHITECTURE.sections){
      const carte=bloc('section','box architecture-section '+section.type,vue);
      el('h3',section.titre,carte);
      const flux=bloc('ol','architecture-flux',carte);
      for(const [titre,detail] of section.noeuds){
        const noeud=bloc('li','architecture-noeud',flux);
        el('strong',titre,noeud);el('p',detail,noeud);
      }
      el('p',section.note,carte);
      if(section.liens.length){const liens=bloc('ul','architecture-liens',carte);for(const [label,url] of section.liens)lien(el('li',null,liens),label,url);}
    }
    const comptes=bloc('section','box',vue);el('h3','Comptes et responsabilités',comptes);
    const liste=bloc('dl','architecture-comptes',comptes);
    for(const [service,role] of ARCHITECTURE.comptes){const item=el('div',null,liste);el('dt',service,item);el('dd',role,item);}
    el('p',ARCHITECTURE.note,comptes);
    lien(vue,'Source de la carte (GitHub)','https://github.com/leian/UNIVERSALQUIZ/blob/main/console/cloudflare/architecture.json');
  }
  function liens(){
    panel.replaceChildren();el('h2','Liens utiles',panel);
    for(const [g,items] of Object.entries({
      'SoccaQuiz':[['Accueil public','https://soccaquiz.fr/'],['Console de production','https://soccaquiz.fr/console'],['Aide','https://soccaquiz.fr/aide.html'],['Confidentialité','https://soccaquiz.fr/confidentialite.html']],
      'Applications — production et recette':[['Application de production','https://app.soccaquiz.fr/'],['Connexion familles (production)','https://app.soccaquiz.fr/connexion/'],['Application de recette (essais isolés)','https://soccaquiz-recette.pages.dev/'],['Connexion Google de recette (compte de test)','https://soccaquiz-recette.pages.dev/connexion/'],['Console administrative de recette (accès protégé)','https://soccaquiz-console-recette.soccaquiz.workers.dev/'],['Prévisualisation de la vitrine (pas un espace famille)','https://preview.soccaquiz.fr/']],
      'Infrastructure':[['Cloudflare Workers et Pages','https://dash.cloudflare.com/?to=/:account/workers-and-pages'],['Santé du relais de production','https://soccaquiz-relais.soccaquiz.workers.dev/sante'],['Santé du relais de recette','https://soccaquiz-relais-recette.soccaquiz.workers.dev/sante'],['Clients OAuth de production','https://console.cloud.google.com/auth/clients?project=soccaquiz'],['Clients OAuth de recette','https://console.cloud.google.com/auth/clients?project=soccaquiz-application-recette'],['Quota Drive','https://console.cloud.google.com/apis/api/drive.googleapis.com/quotas?project=soccaquiz'],['Gandi','https://admin.gandi.net/']],
      'GitHub':[['Application','https://github.com/leian/UNIVERSALQUIZ'],['Vitrine','https://github.com/leian/soccaquiz.fr'],['Bibliothèque','https://github.com/leian/UNIVERSALQUIZ/tree/main/docs/bibliotheque'],['Console Cloudflare (documentation)','https://github.com/leian/UNIVERSALQUIZ/tree/main/console/cloudflare'],['Recette CI','https://github.com/leian/UNIVERSALQUIZ/actions/workflows/recette.yml'],['Déploiements de recette (branche dédiée)','https://github.com/leian/UNIVERSALQUIZ/tree/recette/application']],
      'Transition':[['Configuration publiée','https://leian.github.io/UNIVERSALQUIZ/soccaquiz.json'],['Ancien Apps Script (à conserver jusqu’à validation)','https://script.google.com/home']]
    })){el('h3',g,panel);if(g==='Applications — production et recette')el('p','Pour les essais de l’application, utilisez la recette isolée. L’ancien environnement essai et la recette PR 151 sont historiques.',panel);const ul=el('ul',null,panel);for(const [label,url] of items)lien(el('li',null,ul),label,url);}
  }
  async function reglages(g){
    panel.replaceChildren(el('p','Chargement…'));
    try{const d=await api('/api/reglages');if(g!==generation)return;panel.replaceChildren();el('h2','Réglages',panel);
      tableau(panel,['Service','État'],[['Access',d.access?'Compte vérifié':'Non vérifié'],['Console reliée aux demandes',d.mode],['GitHub lecture',d.githubLecture?'Jeton configuré':'Lecture publique'],['Bibliothèque',d.bibliotheque?'PR autorisées':'Aperçu seulement'],['Saisons',d.saisons?'PR autorisées':'Plan local'],['Gmail',d.gmailConfigure?d.mail:'Non configuré'],['Plafond mail sur 24 h',d.mailPlafond??'Non défini'],['Bilan relais',d.bilanRelais?'Jeton configuré':'Non relié'],['Mesures Cloudflare (Quotas)',d.mesuresCloudflare?'Jeton configuré':'Non reliées']]);
      if(d.mode==='recette'){
        const section=el('section',null,panel);el('h3','Diagnostic GitHub',section);
        const resultat=el('div',null,section);resultat.setAttribute('role','status');
        const b=button('Tester la lecture GitHub',section,async()=>{
          b.disabled=true;resultat.replaceChildren(el('p','Test en cours…'));
          try{const x=await api('/api/diagnostic-github');if(g!==generation)return;
            resultat.replaceChildren(el('p','Mode : '+x.mode));
            tableau(resultat,['Lecture','HTTP','État','Quota restant','Quota total','Réessai (s)'],x.tests.map(t=>[t.nom,t.http??'—',t.etat,t.restant??'—',t.limite??'—',t.attente??'—']));
            const derniere=x.tests.at(-1);if(derniere?.reinitialisation)el('p','Renouvellement du quota : '+new Date(derniere.reinitialisation*1000).toLocaleString('fr-FR',{timeZone:'Europe/Paris'}),resultat);
          }catch{if(g===generation)resultat.replaceChildren(el('p','Diagnostic indisponible.'));}
          finally{b.disabled=false;}
        });
      }
      if(d.mode==='recette'&&d.mail==='inactif'){
        const section=el('section',null,panel);el('h3','Diagnostic Gmail',section);
        el('p','Ce test vérifie uniquement le renouvellement OAuth. Il ne consulte ni n’envoie aucun message.',section);
        const resultat=el('p',null,section);resultat.setAttribute('role','status');
        const b=button('Tester l’autorisation Gmail (sans envoi)',section,async()=>{
          b.disabled=true;resultat.textContent='Test en cours…';
          try{const x=await api('/api/diagnostic-gmail',{});if(g!==generation)return;
            const labels={aucune:'Renouvellement OAuth réussi. Envoi Gmail non testé.',mode:'Diagnostic réservé à la recette, envoi désactivé.',configuration:'Configuration Gmail incomplète.',invalid_grant:'Autorisation de renouvellement refusée (invalid_grant).',invalid_client:'Client OAuth refusé (invalid_client).',unauthorized_client:'Client OAuth non autorisé (unauthorized_client).',invalid_scope:'Autorisation de portée invalide (invalid_scope).',invalid_request:'Requête OAuth invalide (invalid_request).',unsupported_grant_type:'Type de renouvellement non accepté.',quota:'Limite de requêtes atteinte.',service:'Service Google indisponible.',reseau_delai:'Connexion OAuth ou délai échoué.',preparation_delai:'Initialisation du délai OAuth impossible.',reseau:'Connexion OAuth échouée avant réponse HTTP.',delai:'Délai OAuth dépassé.',redirection:'Redirection OAuth refusée.',reponse_invalide:'Réponse OAuth inexploitable.',http:'Requête OAuth refusée.'};
            resultat.textContent=(labels[x.cause]||'Diagnostic indisponible.')+(Number.isInteger(x.http)?' HTTP '+x.http+'.':'');
          }catch{if(g===generation)resultat.textContent='Diagnostic indisponible.';}
          finally{b.disabled=false;}
        });
      }
      el('p','Les secrets se configurent dans Cloudflare uniquement après autorisation. Aucun secret ne transite par cet écran.',panel);
      lien(panel,'Cloudflare — Workers et Pages','https://dash.cloudflare.com/?to=/:account/workers-and-pages');
      el('p','Ne modifiez pas les clés du relais familles. La bascule de l’adresse publique nécessite une PR spécifique.',panel);
    }catch(e){if(g===generation)panel.replaceChildren(el('p',e.message));}
  }
  function quotas(g){
    const {QUOTAS_REFERENCE,QUOTAS_CLAIRS,DRIVE_UNITES_MAX,niveauQuota,projeterQuotas}=QUOTAS_MODELE;
    const fmt=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:1});
    const part=r=>r>0&&r<0.1?'moins de 0,1 %':fmt(r)+' %';
    panel.replaceChildren(el('h2','Capacité et quotas'));
    const verdict=bloc('section','quota-verdict',panel);verdict.setAttribute('role','status');
    const alertes=el('div',null,panel);alertes.setAttribute('role','status');
    const actualiser=button('Actualiser',panel,charger);
    const mesures={},cartes={},grille=bloc('div','quota-grille',panel);
    for(const ref of QUOTAS_REFERENCE){
      const info=QUOTAS_CLAIRS[ref.id],c=bloc('section','carte',grille),h=el('h3',info.titre+' ',c);el('small',info.technique,h);
      el('p',info.aide,c).className='petit';cartes[ref.id]=el('div',null,c);
      const d=el('details',null,c);el('summary','Si la limite est atteinte',d);el('p',info.atteinte,d);lien(d,'Voir chez '+(ref.id==='drive'?'Google':'Cloudflare'),ref.tableau);
    }
    function afficher(id,n,enCours){
      const ref=QUOTAS_REFERENCE.find(r=>r.id===id),info=QUOTAS_CLAIRS[id],z=cartes[id];
      mesures[id]=Number.isFinite(n)&&n>=0?n:null;z.replaceChildren();
      if(mesures[id]===null){el('p',enCours?'Lecture en cours…':'Mesure indisponible',z);return;}
      const q=niveauQuota(n,ref.limite),t=el('p',null,z);t.className='quota-part';el('b',part(q.ratio),t).style.color=q.couleur;t.append(' utilisés');
      const p=el('progress',null,z);p.max=100;p.value=Math.min(100,q.ratio);p.style.accentColor=q.couleur;p.setAttribute('aria-label',info.titre+' : '+part(q.ratio)+' de la limite');
      el('p',fmt(n)+' sur '+fmt(ref.limite)+' '+info.unite,z).className='petit';
    }
    // Jamais « Tout va bien » si une seule mesure manque.
    function juger(enCours){
      verdict.replaceChildren();
      if(enCours){verdict.style.borderColor='';el('span','Lecture des mesures…',verdict);return;}
      const lus=QUOTAS_REFERENCE.filter(r=>mesures[r.id]!==null).map(r=>({titre:QUOTAS_CLAIRS[r.id].titre,q:niveauQuota(mesures[r.id],r.limite)})).sort((a,b)=>b.q.ratio-a.q.ratio);
      const manque=QUOTAS_REFERENCE.length-lus.length,max=lus[0],r=max?max.q.ratio:0;
      const mot=r>=100?'Limite atteinte':r>=85?'Limite proche':r>=70?'À surveiller':manque?'Relevé incomplet':'✓ Tout va bien';
      const couleur=manque&&r<70?'#6b7280':max.q.couleur;
      verdict.style.borderColor=couleur;el('b',mot,verdict).style.color=couleur;
      el('span',(max?'La limite la plus proche est remplie à '+part(r)+' ('+max.titre+'). ':'')+(manque?pluriel(manque,'mesure')+' indisponible'+(manque>1?'s':'')+'. ':'')+'Relevé du '+new Date().toLocaleString('fr-FR',{timeZone:'Europe/Paris',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+'.',verdict);
    }
    const cloudflare=['workers','d1Lectures','d1Ecritures'];
    async function chargerCF(){
      try{
        const x=await api('/api/quotas-cloudflare');if(g!==generation)return;
        const messages={non_configure:'Lecture Cloudflare non configurée. Secret à ajouter : CLOUDFLARE_ANALYTICS_TOKEN.',refuse:'Accès Cloudflare refusé.',limite:'Limite de lecture Cloudflare atteinte.',indisponible:'Mesures Cloudflare indisponibles.',sans_donnees:'Aucune donnée Cloudflare retournée.',partiel:'Mesures Cloudflare partielles.'};
        if(x.etat!=='ok'){
          const causes={aucune:'Lecture réussie',http:'Erreur HTTP',graphql:'Erreur GraphQL',graphql_acces:'Accès GraphQL refusé',graphql_schema:'Schéma ou paramètres GraphQL refusés',graphql_limite:'Limite GraphQL atteinte',reponse:'Réponse illisible',taille:'Réponse trop volumineuse',compte:'Compte absent ou ambigu',donnees:'Données absentes ou partielles',delai:'Délai dépassé',reseau:'Échec réseau',redirection:'Redirection refusée'};
          const diagnostic=(jeu,nom)=>{
            const d=x.diagnostics?.[jeu];if(!d)return '';
            const cause=Object.hasOwn(causes,d.cause)?causes[d.cause]:'Indisponible';
            return nom+' : '+cause+(Number.isInteger(d.http)&&d.http>=100&&d.http<=599?' (HTTP '+d.http+')':'')+'.';
          };
          el('p',[messages[x.etat]||messages.indisponible,diagnostic('workers','Workers'),diagnostic('d1','D1')].filter(Boolean).join(' '),alertes);
        }
        for(const id of cloudflare)afficher(id,x.mesures?.[id]??null);
      }catch{if(g===generation){el('p','Mesures Cloudflare indisponibles. Réessayez.',alertes);for(const id of cloudflare)afficher(id,null);}}
    }
    // Le relais compte des appels, Google des unités : chaque appel est compté au tarif de la méthode la plus chère.
    async function chargerDrive(){
      let n=null;
      try{
        const x=await api('/api/bilan-relais');if(g!==generation)return;
        const d=x.drive;zone.replaceChildren();
        if(x.sansJeton)el('p','Bilan non relié. Secret à ajouter : RELAIS_BILAN_TOKEN.',alertes);
        else if(!d||!Array.isArray(d.jours)||!d.jours.length)el('p','Aucune mesure Drive disponible.',alertes);
        else{
          n=d.pointeMinute*DRIVE_UNITES_MAX;
          const jour=new Intl.DateTimeFormat('fr-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),a=d.jours.find(j=>j.jour===jour);
          tableau(zone,['Google Drive, compté par le relais','Valeur'],[['Appels aujourd’hui',a?fmt(a.appels):'Non mesuré'],['Appels sur 30 jours au plus',fmt(d.total30)],['Minute la plus chargée sur 24 h',pluriel(d.pointeMinute,'appel')],['Demandes refusées par Google (quota)',fmt(d.quota30)],['Autres erreurs',fmt(d.erreurs30)]]);
        }
      }catch{if(g===generation)el('p','Bilan du relais indisponible. Réessayez.',alertes);}
      if(g===generation)afficher('drive',n);
    }
    let enCours=false;
    async function charger(){
      if(enCours)return;enCours=true;actualiser.disabled=true;alertes.replaceChildren();
      for(const ref of QUOTAS_REFERENCE)afficher(ref.id,null,true);juger(true);
      await Promise.all([chargerCF(),chargerDrive()]);
      enCours=false;actualiser.disabled=false;if(g===generation)juger();
    }
    const scenario=bloc('section','box',panel);el('h3','Et si SoccaQuiz grandit ?',scenario);
    const resume=el('p',null,scenario);resume.className='petit';
    const sortie=el('div',null,scenario);sortie.id='quota-projections';sortie.setAttribute('aria-live','polite');
    const hypotheses=el('details',null,scenario);el('summary','Modifier les hypothèses',hypotheses);
    function choix(t,id,options,def){const l=el('label',t,hypotheses),c=el('select',null,l);c.id=id;c.style.display='block';for(const v of options){const o=el('option',v+' %',c);o.value=v;}c.value=def;return c;}
    const actifs=choix('Inscrits actifs chaque jour','quota-actifs',[5,20,50,100],20),onglets=choix('Parents ouvrant les onglets Quiz et Réglages','quota-onglets',[0,50,100],50),cache=choix('Lectures à refaire dans Google Drive (cache vide)','quota-cache',[0,20,50,100],20),pic=choix('Part du trafic concentrée en 10 minutes','quota-pic',[5,10,25],10);
    function rendre(){
      const p={actifsPct:+actifs.value,ongletsPct:+onglets.value,cachePct:+cache.value,picPct:+pic.value};
      resume.textContent='Simulation, avec '+p.actifsPct+' % des inscrits actifs chaque jour. Ce n’est pas une capacité garantie.';
      const lignes=[5000,10000,25000,50000].map(n=>{const x=projeterQuotas(n,p),m=QUOTAS_REFERENCE.map(r=>({titre:QUOTAS_CLAIRS[r.id].titre,q:niveauQuota(x[r.id],r.limite)})).sort((a,b)=>b.q.ratio-a.q.ratio)[0];return {n,x,m};});
      sortie.replaceChildren();const t=tableau(sortie,['Inscrits','Actifs par jour','Limite la plus proche','Remplie à'],lignes.map(({n,x,m})=>[fmt(n),fmt(x.actifs),m.titre,part(m.q.ratio)+(m.q.ratio>=100?' (dépassée)':'')]));
      lignes.forEach(({m},k)=>{const c=t.rows[k+1].lastChild;c.style.color=m.q.couleur;c.style.fontWeight='700';});
    }
    for(const c of [actifs,onglets,cache,pic])c.addEventListener('change',rendre);
    const technique=bloc('details','box',panel);el('summary','Détails techniques',technique);
    const zone=el('div',null,technique);
    el('p','Couleurs : vert sous 70 %, puis à surveiller, limite proche à 85 %, limite atteinte à 100 %. Limites publiques des offres Free (Cloudflare) et Standard (Google) relevées le 21/12/2026 ; celles de votre compte restent à confirmer.',technique);
    el('p','Cloudflare : relevé du compte entier depuis minuit UTC, parfois en retard ou échantillonné ; ce n’est pas une facture. Google Drive : minute la plus chargée sur 24 h × '+DRIVE_UNITES_MAX+' unités par appel, donc une estimation haute et non un relevé de Google.',technique);
    el('p','Simulation : 80 % des actifs sont des apprenants (2 parties par jour), 20 % des parents (1 tableau et 0,25 création par jour). Workers : avec 0,02 appel de réception par actif et 100 appels d’administration par jour. D1 : opérations du relais seul, hors index et réception. Drive : 3 téléchargements par cache vide et 50 unités par écriture, pic moyen sur 10 minutes.',technique);
    const sources=el('p','Sources : ',technique);for(const ref of QUOTAS_REFERENCE.filter(r=>r.id!=='d1Ecritures')){lien(sources,ref.nom.replace(' — lectures',''),ref.source);sources.append(' ');}
    rendre();charger();
  }
  async function statistiques(g,archiveApres=""){
    panel.replaceChildren(el('p','Chargement…'));
    try{const d=await api('/api/statistiques'+(archiveApres?'?archiveApres='+encodeURIComponent(archiveApres):''));if(g!==generation)return;panel.replaceChildren();el('h2','Statistiques',panel);
      const bilan=el('section',null,panel);el('h3','Familles inscrites et Google Drive',bilan);el('p','Lecture du relais…',bilan);
      api('/api/bilan-relais').then(x=>{if(g!==generation)return;bilan.replaceChildren(el('h3','Familles inscrites et Google Drive'));
        if(x.sansJeton){el('p','Bilan non relié. Voir Réglages.',bilan);return;}
        tableau(bilan,['Indicateur','Valeur'],[['Familles inscrites',x.familles],['Enfants',x.enfants],['Actives 7 jours',x.actives7],['Actives 30 jours',x.actives30],['Appels Drive sur 30 jours',x.drive.total30],['Pointe minute',x.drive.pointeMinute],['Refus quota Drive',x.drive.quota30],['Autres erreurs',x.drive.erreurs30]]);
        tableau(bilan,['Jour','Appels','Refus','Erreurs'],x.drive.jours.map(j=>[j.jour,j.appels,j.refus,j.erreurs]));
      },e=>{if(g===generation)bilan.replaceChildren(el('p',e.message));});
      el('h3','Compteurs anonymes — cycle '+d.cycle,panel);tableau(panel,['Inscriptions','Suppressions'],[[d.totaux.installation,d.totaux.suppression]]);
      tableau(panel,['Semaine du','Inscriptions','Suppressions'],d.semaines.map(w=>[w.semaine,w.installation,w.suppression]));
      button('Archiver et remettre les compteurs à zéro',panel,async()=>{if(!confirm('Archiver le cycle actuel sans effacer les événements ?'))return;try{await api('/api/statistiques',{cycle:d.cycle,confirmer:true});if(g===generation)statistiques(g);}catch(e){el('p',e.message,panel);}});
      if(d.archives.length){el('h3','Cycles archivés',panel);tableau(panel,['Cycle','Date de clôture','Inscriptions','Suppressions'],d.archives.map(a=>[a.id,new Date(a.ferme).toLocaleString('fr-FR'),a.installation,a.suppression]));}
      if(d.archivesImportees?.length||archiveApres){el('h3','Archives Apps Script',panel);
        tableau(panel,['Archive','Inscriptions','Suppressions'],(d.archivesImportees||[]).map(a=>[a.nom,a.installation,a.suppression]));
        if(archiveApres)button('Premières archives',panel,()=>statistiques(g));
        if(d.archiveSuite)button('Archives suivantes',panel,()=>statistiques(g,d.archiveSuite));
      }
      el('h3','Notions sans schéma — 90 jours',panel);el('p',d.illus.envois+' envois examinés'+(d.illus.partiel?' (extrait limité aux 5 000 plus récents, bilan partiel)':'')+' ; '+d.illus.partMoyenne+' % illustrés en moyenne.',panel);
      tableau(panel,['Notion','Fois','Classes','Matières'],d.illus.notions.map(n=>[n.notion,n.n,n.classes.join(', '),n.matieres.join(', ')]));
      button('Voir les événements bruts',panel,()=>charger('stat',null,g));
    }catch(e){if(g===generation)panel.replaceChildren(el('p',e.message));}
  }
  async function api(path,body){
    const r=await fetch(path,{cache:'no-store',redirect:'error',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
    const d=await r.json();if(!r.ok||d.erreur)throw Error(d.erreur||'Action non confirmée.');return d;
  }
  function champ(parent,label,tag='input',value=''){
    const l=el('label',label,parent),x=el(tag,null,l);x.value=value;x.style.display='block';x.style.width='100%';return x;
  }
  function formulaireQuiz(parent,initial={},actif=false){
    const form=el('article',null,parent);form.className='carte';
    el('h3',initial.id?'Modifier un quiz de la bibliothèque':'Relire et publier dans la bibliothèque',form);
    const grille=bloc('div','grille',form);
    const id=champ(grille,'Identifiant (minuscules, chiffres, tirets)','input',initial.id||'');
    const titre=champ(grille,'Titre','input',initial.titre||'');
    const matiere=champ(grille,'Matière','select');
    for(const m of ['francais','maths','sciences','anglais','histoire','geographie','musique','autre']){const o=el('option',NOMS[m],matiere);o.value=m;}matiere.value=initial.matiere||'autre';
    const classes=champ(grille,'Classes (séparées par des virgules)','input',(initial.classes||[]).join(', '));
    const icone=champ(grille,'Icône','input',initial.icone||'');
    const description=champ(grille,'Description','input',initial.description||'');
    const texte=champ(form,'Texte de quiz à relire et anonymiser','textarea',initial.texte||'');texte.rows=10;
    const label=el('label',' Remplacer un quiz existant',form);const remplacer=el('input',null,label);remplacer.type='checkbox';remplacer.checked=!!initial.remplacer;
    button('Fermer',form,()=>form.remove());
    preparer(form,()=>({action:'publier',id:id.value,titre:titre.value,matiere:matiere.value,classes:classes.value.split(',').map(s=>s.trim()).filter(Boolean),icone:icone.value,description:description.value,texte:texte.value,remplacer:remplacer.checked,...(initial.proposition?{proposition:initial.proposition,attendu:initial.attendu}:{})}),actif);
  }
  function preparer(parent,lire,actif){
    const resultat=el('div',null,parent);
    const b=button('Préparer la modification',parent,async()=>{
      b.disabled=true;resultat.replaceChildren();
      try{
        const data=lire(),preview=await api('/api/bibliotheque',data);
        el('p',preview.action+' : '+preview.id+' — '+preview.fichiers.join(', '),resultat);
        if(!actif){el('p','Création de PR désactivée. Aperçu uniquement.',resultat);return;}
        const avert=el('label',' Je confirme avoir relu le contenu et retiré toutes les données personnelles.',resultat),ok=el('input',null,avert);ok.type='checkbox';
        const send=button('Créer une PR brouillon',resultat,async()=>{
          if(!ok.checked||!confirm('Créer une PR GitHub publique sans la fusionner ?'))return;
          send.disabled=true;
          try{const x=await api('/api/bibliotheque',{...data,base:preview.base,empreinte:preview.empreinte,envoyer:true,confirmer:true,sansDonnees:true});
            const link=el('a','Ouvrir la PR #'+x.pr,resultat);link.href='https://github.com/leian/UNIVERSALQUIZ/pull/'+x.pr;link.rel='noopener noreferrer';
          }catch(e){el('p',e.message,resultat);}
        });
      }catch(e){el('p',e.message,resultat);}finally{b.disabled=false;}
    });
  }
  async function bibliotheque(g,info){
    panel.replaceChildren(el('p','Chargement…'));
    try{
      const data=await api('/api/bibliotheque');if(g!==generation)return;
      panel.replaceChildren();
      const actif=data.publicationActive,suite=data.suppressionDirecte?'':' Une demande de fusion (PR) sera créée.';
      if(info){const p=el('p',info,panel);p.className='message ok';p.setAttribute('role','status');}
      if(!actif)el('p','Lecture seule : pour modifier ou supprimer ici, il manque le jeton GitHub de la bibliothèque (GITHUB_BIBLIO_PR, dans Cloudflare).',panel).className='message';
      const editer=async(card,q)=>{
        card.querySelector('.edition')?.remove();const zone=bloc('div','edition',card);
        try{const f=await api('/api/bibliotheque?id='+encodeURIComponent(q.id));if(g===generation)formulaireQuiz(zone,{...(q.entree||q),texte:f.texte,remplacer:!q.entree},actif);}catch(e){el('p',e.message,zone);}
      };
      const lot=(action,raison)=>async(items,etat)=>{
        const n=items.length+' quiz';
        if(!confirm(action==='retirer'?'Retirer '+n+' de la bibliothèque ? Vous pourrez les réintégrer. Les familles qui les ont ajoutés gardent leur copie.'+suite:'Supprimer définitivement '+n+' de la liste des retirés ?'+suite))return;
        etat.textContent='En cours…';
        const corps={action,ids:items.map(q=>q.id),raison:raison?.value||''},vu=await api('/api/bibliotheque',corps);
        const x=await api('/api/bibliotheque',{...corps,base:vu.base,empreinte:vu.empreinte,envoyer:true,confirmer:true,sansDonnees:true});
        if(x.directe){if(g===generation)bibliotheque(g,action==='retirer'?n+' retiré'+(items.length>1?'s':'')+' de la bibliothèque, visible chez les familles d’ici quelques minutes. Réintégration possible depuis « Retirés ».':n+' supprimé'+(items.length>1?'s':'')+' de la liste des retirés.');return;}
        etat.textContent=(action==='retirer'?'Retrait préparé, effectif':'Suppression préparée, effective')+' après fusion : ';lien(etat,'PR #'+x.pr,'https://github.com/leian/UNIVERSALQUIZ/pull/'+x.pr);
      };
      for(const [items,retire] of [[data.quiz,false],[data.retires,true]]){
        const box=bloc('section','box',panel);el('h2',(retire?'Retirés de la bibliothèque (':'Bibliothèque publiée (')+items.length+')',box);
        if(!retire){const zone=el('div');button('Ajouter un quiz à la main',box,()=>{zone.replaceChildren();formulaireQuiz(zone,{},actif);},'plus');box.append(zone);}
        if(!items.length){el('p',retire?'Aucun quiz retiré.':'La bibliothèque est vide.',box).className='petit';continue;}
        let raison;
        const barre=barreLot(box,(i,e)=>lot(retire?'oublier':'retirer',raison)(i,e),actif,retire?undefined:'Retirer les quiz sélectionnés');
        if(!retire){raison=el('input',null,barre.barre);raison.maxLength=200;raison.placeholder='Raison montrée aux familles (facultatif)';raison.setAttribute('aria-label',raison.placeholder);}
        for(const q of retire?[...items].reverse():items){
          const e=q.entree||q,{card,l,actions}=ligne(box,(e.icone?e.icone+' ':'')+(q.titre||q.id),retire?['refuse','Retiré']:null,[NOMS[e.matiere]||e.matiere,(e.classes||[]).join(', '),e.nb&&e.nb+' questions',retire?'retiré le '+(q.date||'?'):'ajouté le '+(q.ajoute||'?'),retire&&q.raison]);
          barre.cocher(l,q.titre||q.id,q);
          button(retire?'Corriger et republier':'Modifier',actions,()=>editer(card,q),'eye');
          lien(actions,'Texte','https://leian.github.io/UNIVERSALQUIZ/bibliotheque/'+encodeURIComponent(q.id)+'.txt').className='btn';
          if(retire&&q.entree)button('Réintégrer',actions,()=>{card.querySelector('.edition')?.remove();preparer(bloc('div','edition',card),()=>({action:'reintegrer',id:q.id}),actif);},'undo');
        }
      }
    }catch(e){if(g===generation)panel.replaceChildren(el('p',e.message));}
  }
  function invitations(g){
    panel.replaceChildren();el('h2','Invitations',panel);
    const email=champ(panel,'Adresse du destinataire');email.type='email';
    const prenom=champ(panel,'Prénom (facultatif)'),signature=champ(panel,'Signature (facultative)');
    const label=el('label',' Le destinataire a accepté de recevoir cette invitation.',panel),consent=el('input',null,label);consent.type='checkbox';
    const feedback=el('p',null,panel);feedback.setAttribute('role','status');
    for(const essai of [true,false])button(essai?'Envoyer un essai à SoccaQuiz':'Envoyer l’invitation',panel,async()=>{
      if(!essai&&!consent.checked)return;
      if(!confirm(essai?'Envoyer uniquement à SoccaQuiz ?':'Confirmer l’envoi à '+email.value+' ?'))return;
      try{const r=await api('/api/invitation',{email:email.value,prenom:prenom.value,signature:signature.value,essai,consentement:consent.checked,confirmer:true});feedback.textContent='Envoi confirmé par Gmail.'+(r.gmailId?' Identifiant Gmail : '+r.gmailId:'');}
      catch(e){feedback.textContent=e.message;}finally{if(g===generation)chargerJournal();}
    });
    const section=el('section',null,panel);el('h3','Journal des envois',section);
    el('p','Les tentatives incertaines ou en cours consomment aussi le plafond. Vérifiez les messages envoyés dans Gmail avant toute décision ; aucune relance automatique.',section);
    const journal=el('div',null,section);journal.setAttribute('role','status');
    async function chargerJournal(){
      try{const j=await api('/api/journal-mails');if(g!==generation)return;
        journal.replaceChildren(el('p',j.tentatives24h+' tentative(s) sur 24 h — plafond : '+(j.plafond??'non défini')+'.'));
        const table=tableau(journal,['Date','Type','État'],j.lignes.map(x=>[new Date(x.date).toLocaleString('fr-FR'),x.usage,({en_cours:'En cours / à vérifier',envoye:'Envoi confirmé',incertain:'Incertain — ne pas renvoyer'})[x.statut]||'Inconnu']));table.style.tableLayout='fixed';table.style.width='100%';table.style.overflowWrap='anywhere';
      }catch{if(g===generation)journal.replaceChildren(el('p','Journal mail indisponible.'));}
    }
    button('Actualiser le journal',section,chargerJournal);chargerJournal();
  }
  function propositions(d,suite,g){
    const recharger=()=>{if(g===generation)charger('proposition',suite,g);};
    const supprimer=async(rows,etat)=>{
      if(!confirm('Supprimer définitivement '+pluriel(rows.length,'proposition')+' ? Un quiz déjà publié reste dans la bibliothèque.'))return;
      etat.textContent='Suppression…';
      const r=await api('/api/reception',{action:'supprimer-lot',lignes:rows.map(x=>({id:x.id,attendu:x.maj??x.date}))});
      if(r.refus){alert(pluriel(r.refus,'proposition')+' non supprimée(s) : modifiée(s) entre-temps ou envoi de mail à vérifier.');}
      recharger();
    };
    const nouvelles=d.lignes.filter(x=>x.statut==='nouveau'),traitees=d.lignes.filter(x=>x.statut!=='nouveau');
    for(const [rows,titre] of [[nouvelles,'À relire'],[traitees,'Déjà traitées']]){
      if(rows===traitees&&!rows.length)continue;
      const box=bloc('section','box',panel);let zone=box;
      if(rows===nouvelles)el('h2',titre+' ('+rows.length+')',box);
      else{zone=el('details',null,box);zone.open=!nouvelles.length;el('summary',titre+' ('+rows.length+')',zone);}
      if(!rows.length){el('p','Aucune proposition à relire sur cette page.',zone).className='petit';continue;}
      const barre=barreLot(zone,supprimer);
      for(const row of rows){
        const q=row.donnees,titreQuiz=q.titre||'Sans titre',version=row.maj??row.date;
        const {card,l,actions}=ligne(zone,titreQuiz,[row.statut,({nouveau:'À relire',publie:'Publié',refuse:'Refusé'})[row.statut]||row.statut],[new Date(row.date).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}),NOMS[q.matiere]||q.matiere,q.classe,q.nb&&q.nb+' questions',q.version&&'site '+q.version,q.publie&&'publié sous « '+q.publie+' »']);
        barre.cocher(l,titreQuiz,row);
        const feedback=el('p');feedback.setAttribute('role','status');
        const agir=(corps,url='/api/reception')=>async()=>{for(const b of actions.children)b.disabled=true;try{await api(url,corps);recharger();}catch(e){feedback.textContent=e.message;}finally{for(const b of actions.children)b.disabled=false;}};
        const statut=action=>agir({id:row.id,attendu:version,action});
        if(row.statut==='nouveau'){
          button('Relire et publier',actions,async()=>{card.querySelector('.edition')?.remove();const z=bloc('div','edition',card);try{const b=await api('/api/bibliotheque');if(g===generation)formulaireQuiz(z,{titre:q.titre,matiere:q.matiere,classes:q.classe?[q.classe]:[],texte:q.texte,proposition:row.id,attendu:version},b.publicationActive);}catch(e){el('p',e.message,z);}},'eye','principal');
          button('Refuser',actions,statut('refuse'),'x');
          button('Déjà fusionné ?',actions,agir({action:'reconcilier',proposition:row.id,attendu:version,confirmer:true},'/api/bibliotheque')).title='Marque la proposition « Publié » si sa PR est fusionnée sur GitHub';
        }else if(row.statut==='refuse')button('Remettre à relire',actions,statut('nouveau'),'undo');
        const detail=el('details',null,card);el('summary','Voir le quiz',detail);el('pre',q.texte||'',detail);
        card.append(feedback);
      }
    }
  }
  async function charger(t,suite,g){
    panel.replaceChildren(el('p','Chargement…'));
    try{
      const p=new URLSearchParams({type:t,...(suite||{})});
      const r=await fetch('/api/reception?'+p,{cache:'no-store',redirect:'error'}),d=await r.json();
      if(g!==generation)return;
      panel.replaceChildren();
      if(!r.ok||d.erreur){el('p',d.erreur||'Lecture indisponible.',panel);return;}
      el('h2',({proposition:'Propositions',erreur:'Erreurs signalées',aide:'Demandes d’aide',stat:'Statistiques',illus:'Schémas manquants'})[t],panel);
      if(d.bilan)for(const b of d.bilan)el('p',b.evenement+' : '+b.n+' (hors archives)',panel);
      if(suite)button('Première page',panel,()=>charger(t,null,g));
      if(!d.lignes.length)el('p','Aucune demande.',panel);
      if(t==='proposition')propositions(d,suite,g);else for(const row of d.lignes){
        const card=el('article',null,panel);card.className='carte';
        el('h3',row.donnees.titre||row.donnees.email||row.id,card);
        el('p',new Date(row.date).toLocaleString('fr-FR')+' — '+row.statut,card);
        const court=([,v])=>v===''||v==null||typeof v!=='object'&&String(v).length<=80&&!String(v).includes('\n');
        const champs=Object.entries(row.donnees);
        el('p',champs.filter(c=>court(c)&&c[1]!==''&&c[1]!=null).map(([k,v])=>k+' : '+v).join(' · '),card).className='meta';
        for(const [k,v] of champs.filter(c=>!court(c))){const detail=el('details',null,card);el('summary',k,detail);el('pre',typeof v==='string'?v:JSON.stringify(v,null,2),detail).style.whiteSpace='pre-wrap';}
        if(!['erreur','aide'].includes(t))continue;
        const feedback=el('p',null,card);feedback.setAttribute('role','status');
        const txt=el('textarea',null,card);txt.rows=5;txt.setAttribute('aria-label',t==='erreur'?'Quiz corrigé':'Réponse');txt.value=t==='erreur'?(row.correction||row.donnees.texte||''):'';
        txt.maxLength=t==='erreur'?30000:5000;txt.style.width='100%';
        const msg=el('input',null,card);msg.setAttribute('aria-label','Message pour la famille');msg.maxLength=400;msg.value=row.message||'';msg.hidden=t!=='erreur';
        const actions=t==='erreur'?{corrige:'Corriger', 'sans-erreur':'Sans erreur',nouveau:'Rouvrir'}:{...(d.mailReel?{repondre:'Envoyer la réponse'}:{'repondre-test':'Tester la réponse (à SoccaQuiz)'}),classe:'Classer',nouveau:'Rouvrir'};
        const zone=bloc('div','actions',card);
        for(const [action,label] of Object.entries({...actions,supprimer:'Supprimer'}))button(label,zone,async()=>{
          if((action==='supprimer'||action==='repondre-test'||action==='repondre'||action==='corrige'||action==='sans-erreur')&&!confirm(label+' ?'))return;
          for(const b of zone.querySelectorAll('button'))b.disabled=true;
          try{
            const r=await fetch('/api/reception',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:row.id,attendu:row.maj??row.date,action,texte:txt.value,message:msg.value,confirmer:true}),redirect:'error'});
            const d=await r.json();if(!r.ok||d.erreur)throw Error(d.erreur||'Action non confirmée.');
            if(d.essai){feedback.textContent=d.message+(d.gmailId?' Identifiant Gmail : '+d.gmailId:'');return;}
            if(g===generation)charger(t,suite,g);
          }catch(e){feedback.textContent=e.message;}finally{for(const b of zone.querySelectorAll('button'))b.disabled=false;}
        });
      }
      if(d.suite)button('Page suivante',panel,()=>charger(t,d.suite,g));
    }catch{if(g===generation)panel.replaceChildren(el('p','Réception indisponible.'));}
  }
})();

