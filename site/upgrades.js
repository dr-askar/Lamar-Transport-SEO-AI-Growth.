function updatePreview(panel,r,engine){
  const summary=document.querySelector('#local-price');
  if(!summary)return;
  const target=document.getElementById('items');
  const nav=document.querySelector('.lt-jumps');
  const key=panel.dataset.modePanel;
  if(nav.dataset.active!==key){
    nav.dataset.active=key;
    nav.textContent='';
    panel.querySelectorAll('[data-section]').forEach(section=>{
      const legend=section.querySelector('legend,summary .lr-section-title');
      if(!legend)return;
      const button=document.createElement('button');
      button.type='button';
      button.textContent=legend.textContent;
      button.onclick=()=>{if(section.tagName==='DETAILS')section.open=true;section.scrollIntoView({block:'start'});};
      button.section=section;
      nav.appendChild(button);
    });
  }
  Array.from(nav.children).forEach(button=>button.hidden=!!button.section.closest('[hidden]'));
  const success=r.status==='ok';
  summary.textContent=success?r.display:r.reason==='special'?'Individuelles Angebot erforderlich':r.incomplete_text||'Preis auf Anfrage';
  document.querySelector('#local-meta').textContent=r.status==='incomplete'?'':r.meta.join(' · ');
  document.querySelector('#local-notes').textContent=[success?r.vat_text:'',r.minimum_applied?'Mindestpreis berücksichtigt.':'',...(r.notes||[])].filter(Boolean).join(' ');
  target.textContent='';
  r.lines.forEach(line=>{
    const row=document.createElement('li');
    const label=document.createElement('span');
    label.textContent=line.label;
    if(line.detail){
      const detail=document.createElement('small');
      detail.textContent=line.detail;
      label.appendChild(detail);
    }
    const cost=document.createElement('b');
    cost.textContent=line.amount_cents===null?'auf Anfrage':engine.formatCents(line.amount_cents)+' €';
    row.append(label,cost);
    target.appendChild(row);
  });
  target.parentElement.hidden=!r.lines.length;
  const jump=document.querySelector('#return-price');
  jump.textContent=success?'Zur Schätzung · '+r.display:'Zur Übersicht ↑';
  jump.onclick=()=>summary.parentElement.scrollIntoView({block:'start'});
}
