(() => {
  const nav=document.getElementById('reception-nav'), panel=document.getElementById('reception'), pilotage=document.getElementById('contenu');
  const el=(tag,text,parent)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(parent)parent.append(node);return node;};
  const button=(label,parent,fn)=>{const b=el('button',label,parent);b.type='button';b.className='btn';b.addEventListener('click',fn);return b;};
  let generation=0, type='';
  function selection(t){generation++;type=t;pilotage.hidden=!!t;panel.hidden=!t;if(t==='bibliotheque')bibliotheque(generation);else if(t==='invitations')invitations();else if(t)charger(t,null,generation);}
  button('Pilotage',nav,()=>selection(''));
  for(const [t,label] of Object.entries({proposition:'Propositions',erreur:'Erreurs',aide:'Aide',stat:'Statistiques',illus:'Schémas manquants'}))button(label,nav,()=>selection(t));
  button('Bibliothèque',nav,()=>selection('bibliotheque'));
  button('Invitations',nav,()=>selection('invitations'));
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
    preparer(form,()=>({action:'publier',id:id.value,titre:titre.value,matiere:matiere.value,classes:classes.value.split(',').map(s=>s.trim()).filter(Boolean),icone:icone.value,description:description.value,texte:texte.value,remplacer:remplacer.checked}),actif);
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
        if(t==='proposition')button('Préparer pour la bibliothèque',card,async()=>{try{const b=await api('/api/bibliotheque');if(g===generation)formulaireQuiz(card,{titre:row.donnees.titre,matiere:row.donnees.matiere,classes:row.donnees.classe?[row.donnees.classe]:[],texte:row.donnees.texte},b.publicationActive);}catch(e){feedback.textContent=e.message;}});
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
