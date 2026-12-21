(() => {
  const nav=document.getElementById('reception-nav'), panel=document.getElementById('reception'), pilotage=document.getElementById('contenu'),historique=document.getElementById('historique');
  const el=(tag,text,parent)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(parent)parent.append(node);return node;};
  const button=(label,parent,fn)=>{const b=el('button',label,parent);b.type='button';b.className='btn';b.addEventListener('click',fn);return b;};
  let generation=0, type='';
  function selection(t){generation++;type=t;const legacy=['mascottes','saisons','recompenses'].includes(t);
    window.SQHistorique?.fermer();pilotage.hidden=!!t;panel.hidden=!t||legacy;historique.hidden=!legacy;
    if(legacy){window.SQHistorique?.ouvrir(t);return;}
    if(t==='bibliotheque')bibliotheque(generation);else if(t==='invitations')invitations();else if(t==='stat')statistiques(generation);else if(t==='liens')liens();else if(t==='reglages')reglages(generation);else if(t)charger(t,null,generation);
  }
  button('Pilotage',nav,()=>selection(''));
  for(const [t,label] of Object.entries({proposition:'Propositions',erreur:'Erreurs',aide:'Aide',stat:'Statistiques',illus:'Schémas manquants'}))button(label,nav,()=>selection(t));
  button('Bibliothèque',nav,()=>selection('bibliotheque'));
  button('Invitations',nav,()=>selection('invitations'));
  for(const [t,label] of Object.entries({mascottes:'Mascottes',saisons:'Saisons',recompenses:'Récompenses',liens:'Liens',reglages:'Réglages'}))button(label,nav,()=>selection(t));
  function lien(parent,label,url){const a=el('a',label,parent);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
  function tableau(parent,titres,lignes){const t=el('table',null,parent);t.className='stats';const head=el('tr',null,t);for(const h of titres)el('th',h,head);for(const l of lignes){const r=el('tr',null,t);for(const v of l)el('td',String(v??''),r);}return t;}
  function liens(){
    panel.replaceChildren();el('h2','Liens utiles',panel);
    for(const [g,items] of Object.entries({
      'SoccaQuiz':[['Accueil','https://soccaquiz.fr/'],['Console','https://soccaquiz.fr/console'],['Aide','https://soccaquiz.fr/aide.html'],['Confidentialité','https://soccaquiz.fr/confidentialite.html'],['Connexion familles','https://app.soccaquiz.fr/connexion/']],
      'Infrastructure':[['Cloudflare Workers et Pages','https://dash.cloudflare.com/?to=/:account/workers-and-pages'],['Santé du relais','https://soccaquiz-relais.soccaquiz.workers.dev/sante'],['Google Cloud OAuth','https://console.cloud.google.com/auth/overview'],['Quota Drive','https://console.cloud.google.com/apis/api/drive.googleapis.com/quotas?project=soccaquiz'],['Gandi','https://admin.gandi.net/']],
      'GitHub':[['Application','https://github.com/leian/UNIVERSALQUIZ'],['Vitrine','https://github.com/leian/soccaquiz.fr'],['Bibliothèque','https://github.com/leian/UNIVERSALQUIZ/tree/main/docs/bibliotheque'],['Console Cloudflare (documentation)','https://github.com/leian/UNIVERSALQUIZ/tree/main/console/cloudflare'],['Recette CI','https://github.com/leian/UNIVERSALQUIZ/actions/workflows/recette.yml']],
      'Transition':[['Configuration publiée','https://leian.github.io/UNIVERSALQUIZ/soccaquiz.json'],['Ancien Apps Script (à conserver jusqu’à validation)','https://script.google.com/home']]
    })){el('h3',g,panel);const ul=el('ul',null,panel);for(const [label,url] of items)lien(el('li',null,ul),label,url);}
  }
  async function reglages(g){
    panel.replaceChildren(el('p','Chargement…'));
    try{const d=await api('/api/reglages');if(g!==generation)return;panel.replaceChildren();el('h2','Réglages',panel);
      tableau(panel,['Service','État'],[['Access',d.access?'Compte vérifié':'Non vérifié'],['Réception',d.mode],['GitHub lecture',d.githubLecture?'Jeton configuré':'Lecture publique'],['Bibliothèque',d.bibliotheque?'PR autorisées':'Aperçu seulement'],['Saisons',d.saisons?'PR autorisées':'Plan local'],['Gmail',d.gmailConfigure?d.mail:'Non configuré'],['Plafond mail sur 24 h',d.mailPlafond??'Non défini'],['Bilan relais',d.bilanRelais?'Jeton configuré':'Non relié']]);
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
      el('p','Les secrets se configurent dans Cloudflare uniquement après autorisation. Aucun secret ne transite par cet écran.',panel);
      lien(panel,'Cloudflare — Workers et Pages','https://dash.cloudflare.com/?to=/:account/workers-and-pages');
      el('p','Ne modifiez pas les clés du relais familles. La bascule de l’adresse publique nécessite une PR spécifique.',panel);
    }catch(e){if(g===generation)panel.replaceChildren(el('p',e.message));}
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
    el('h3','Préparer un quiz pour la bibliothèque',form);
    const id=champ(form,'Identifiant (minuscules, chiffres, tirets)','input',initial.id||'');
    const titre=champ(form,'Titre','input',initial.titre||'');
    const matiere=champ(form,'Matière','select');
    for(const m of ['francais','maths','sciences','anglais','histoire','geographie','musique','autre']){const o=el('option',m,matiere);o.value=m;}matiere.value=initial.matiere||'autre';
    const classes=champ(form,'Classes (séparées par des virgules)','input',(initial.classes||[]).join(', '));
    const icone=champ(form,'Icône','input',initial.icone||'');
    const description=champ(form,'Description','input',initial.description||'');
    const texte=champ(form,'Texte de quiz à relire et anonymiser','textarea',initial.texte||'');texte.rows=10;
    const label=el('label',' Remplacer un quiz existant',form);const remplacer=el('input',null,label);remplacer.type='checkbox';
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
  async function bibliotheque(g){
    panel.replaceChildren(el('p','Chargement…'));
    try{
      const data=await api('/api/bibliotheque');if(g!==generation)return;
      panel.replaceChildren();el('h2','Bibliothèque',panel);formulaireQuiz(panel,{},data.publicationActive);
      for(const [items,retire] of [[data.quiz,false],[data.retires,true]]){
        el('h3',retire?'Quiz retirés':'Quiz publiés',panel);
        for(const q of items){const card=el('article',null,panel);card.className='carte';el('p',q.titre+' — '+q.id,card);
          button('Relire le quiz',card,async()=>{try{const f=await api('/api/bibliotheque?id='+encodeURIComponent(q.id));if(g===generation)formulaireQuiz(card,{...(q.entree||q),texte:f.texte},data.publicationActive);}catch(e){el('p',e.message,card);}});
          const raison=retire?null:champ(card,'Motif de retrait (facultatif)');
          preparer(card,()=>({action:retire?'reintegrer':'retirer',id:q.id,raison:raison?.value||''}),data.publicationActive);
          if(retire)button('Oublier le retrait',card,()=>preparer(card,()=>({action:'oublier',id:q.id}),data.publicationActive));
        }
      }
    }catch(e){if(g===generation)panel.replaceChildren(el('p',e.message));}
  }
  function invitations(){
    panel.replaceChildren();el('h2','Invitations',panel);
    const email=champ(panel,'Adresse du destinataire');email.type='email';
    const prenom=champ(panel,'Prénom (facultatif)'),signature=champ(panel,'Signature (facultative)');
    const label=el('label',' Le destinataire a accepté de recevoir cette invitation.',panel),consent=el('input',null,label);consent.type='checkbox';
    const feedback=el('p',null,panel);feedback.setAttribute('role','status');
    for(const essai of [true,false])button(essai?'Envoyer un essai à SoccaQuiz':'Envoyer l’invitation',panel,async()=>{
      if(!essai&&!consent.checked)return;
      if(!confirm(essai?'Envoyer uniquement à SoccaQuiz ?':'Confirmer l’envoi à '+email.value+' ?'))return;
      try{await api('/api/invitation',{email:email.value,prenom:prenom.value,signature:signature.value,essai,consentement:consent.checked,confirmer:true});feedback.textContent='Envoi confirmé.';}
      catch(e){feedback.textContent=e.message;}
    });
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
      for(const row of d.lignes){
        const card=el('article',null,panel);card.className='carte';
        el('h3',row.donnees.titre||row.donnees.email||row.id,card);
        el('p',new Date(row.date).toLocaleString('fr-FR')+' — '+row.statut,card);
        for(const [k,v] of Object.entries(row.donnees)){const detail=el('details',null,card);el('summary',k,detail);el('pre',typeof v==='string'?v:JSON.stringify(v,null,2),detail).style.whiteSpace='pre-wrap';}
        if(!['proposition','erreur','aide'].includes(t))continue;
        const feedback=el('p',null,card);feedback.setAttribute('role','status');
        const txt=el('textarea',null,card);txt.rows=5;txt.setAttribute('aria-label',t==='erreur'?'Quiz corrigé':'Réponse');txt.value=t==='erreur'?(row.correction||row.donnees.texte||''):'';
        txt.hidden=t==='proposition';txt.maxLength=t==='erreur'?30000:5000;txt.style.width='100%';
        const msg=el('input',null,card);msg.setAttribute('aria-label','Message pour la famille');msg.maxLength=400;msg.value=row.message||'';msg.hidden=t!=='erreur';
        if(t==='proposition')button('Préparer pour la bibliothèque',card,async()=>{try{const b=await api('/api/bibliotheque');if(g===generation)formulaireQuiz(card,{titre:row.donnees.titre,matiere:row.donnees.matiere,classes:row.donnees.classe?[row.donnees.classe]:[],texte:row.donnees.texte,proposition:row.id,attendu:row.maj??row.date},b.publicationActive);}catch(e){feedback.textContent=e.message;}});
        if(t==='proposition'&&row.statut!=='publie')button('Vérifier la publication sur GitHub',card,async()=>{if(!confirm('Vérifier la PR et rapprocher la proposition si son contenu est fusionné ?'))return;try{await api('/api/bibliotheque',{action:'reconcilier',proposition:row.id,attendu:row.maj??row.date,confirmer:true});if(g===generation)charger(t,suite,g);}catch(e){feedback.textContent=e.message;}});
        const actions=t==='proposition'?{refuse:'Refuser',nouveau:'Rouvrir'}:t==='erreur'?{corrige:'Corriger', 'sans-erreur':'Sans erreur',nouveau:'Rouvrir'}:{...(d.mailReel?{repondre:'Envoyer la réponse'}:{'repondre-test':'Tester la réponse (à SoccaQuiz)'}),classe:'Classer',nouveau:'Rouvrir'};
        const zone=el('div',null,card);
        for(const [action,label] of Object.entries({...actions,supprimer:'Supprimer'}))button(label,zone,async()=>{
          if((action==='supprimer'||action==='repondre-test'||action==='repondre'||action==='corrige'||action==='sans-erreur')&&!confirm(label+' ?'))return;
          for(const b of zone.querySelectorAll('button'))b.disabled=true;
          try{
            const r=await fetch('/api/reception',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:row.id,attendu:row.maj??row.date,action,texte:txt.value,message:msg.value,confirmer:true}),redirect:'error'});
            const d=await r.json();if(!r.ok||d.erreur)throw Error(d.erreur||'Action non confirmée.');
            if(d.essai){feedback.textContent=d.message;return;}
            if(g===generation)charger(t,suite,g);
          }catch(e){feedback.textContent=e.message;}finally{for(const b of zone.querySelectorAll('button'))b.disabled=false;}
        });
      }
      if(d.suite)button('Page suivante',panel,()=>charger(t,d.suite,g));
    }catch{if(g===generation)panel.replaceChildren(el('p','Réception indisponible.'));}
  }
})();
