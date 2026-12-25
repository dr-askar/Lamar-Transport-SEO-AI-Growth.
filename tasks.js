(()=>{
 const fields=[...document.querySelectorAll('#tasks input')], key='lamar.checklist.1';
 const msg=document.querySelector('#local');
 function update(){
  const n=fields.filter(c=>c.checked).length;
  document.querySelector('#status').textContent=n===fields.length?'Alles erledigt!':n+' von '+fields.length+' erledigt';
  document.querySelector('progress').value=n;
  try {localStorage.setItem(key,JSON.stringify(fields.map(c=>c.checked)))}
  catch {msg.textContent='Speicherung nicht verfügbar. Beim Schließen geht der Stand verloren.'}
 }
 let saved=[];
 try{saved=JSON.parse(localStorage.getItem(key))||[]}catch{}
 fields.forEach((c,i)=>{c.checked=saved[i]===true;c.addEventListener('change',update)});
 document.querySelector('#clear').onclick=()=>{if(confirm('Alle Häkchen entfernen?')){fields.forEach(c=>c.checked=false);update()}};
 update();
})();
