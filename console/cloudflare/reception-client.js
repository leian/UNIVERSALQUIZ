(() => {
  const nav=document.getElementById('reception-nav'), panel=document.getElementById('reception'), pilotage=document.getElementById('contenu');
  const el=(tag,text,parent)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(parent)parent.append(node);return node;};
  const button=(label,parent,fn)=>{const b=el('button',label,parent);b.type='button';b.className='btn';b.addEventListener('click',fn);return b;};
  let generation=0, type='';
  function selection(t){generation++;type=t;pilotage.hidden=!!t;panel.hidden=!t;if(t)charger(t,null,generation);}
  button('Pilotage',nav,()=>selection(''));
  for(const [t,label] of Object.entries({proposition:'Propositions',erreur:'Erreurs',aide:'Aide',stat:'Statistiques',illus:'Schémas manquants'}))button(label,nav,()=>selection(t));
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
        const actions=t==='proposition'?{refuse:'Refuser',nouveau:'Rouvrir'}:t==='erreur'?{corrige:'Corriger', 'sans-erreur':'Sans erreur',nouveau:'Rouvrir'}:{'repondre-test':'Tester la réponse (à SoccaQuiz)',classe:'Classer',nouveau:'Rouvrir'};
        const zone=el('div',null,card);
        for(const [action,label] of Object.entries({...actions,supprimer:'Supprimer'}))button(label,zone,async()=>{
          if((action==='supprimer'||action==='repondre-test'||action==='corrige'||action==='sans-erreur')&&!confirm(label+' ?'))return;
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
