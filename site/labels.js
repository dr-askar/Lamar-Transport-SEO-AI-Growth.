(()=>{
 const $=id=>document.getElementById(id);
 const palette=['#ffe19a','#b9e8d3','#bfdafa','#fdcbb4','#b1e6eb','#e3d3f4','#dbdcd7','#ffdfbb'];
 function render(){
  const raw=$('contents').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const items=raw.length?raw:Array(6).fill('');
  const invalid=items.length>6||items.some(x=>x.length>70)||!$('start').value||!$('start').validity.valid;
  $('info').textContent=invalid?'Bitte 1 bis 6 Zeilen mit höchstens 70 Zeichen und eine Startnummer von 1 bis 999 angeben.':raw.length?items.length+' von 6 Etiketten':'Ohne Eingabe erhalten Sie sechs Etiketten zum Beschriften.';
  $('prints').disabled=invalid;
  const list=$('stickers');list.textContent='';
  if(invalid)return;
  items.forEach((v,i)=>{
   const box=document.createElement('article');
   box.className='sticker';
   box.style.setProperty('--sticker',palette[$('room').selectedIndex]);
   const heading=document.createElement('strong'),text=document.createElement('p'),note=document.createElement('b');
   heading.textContent=$('room').value+' · '+String(Number($('start').value)+i).padStart(2,'0');
   text.textContent=v;
   note.textContent=[$('fragile').checked?'Zerbrechlich':'',$('early').checked?'Zuerst öffnen':''].filter(Boolean).join(' · ');
   box.append(heading,text,note);list.append(box);
  });
 }
 $('labels').addEventListener('input',render);$('prints').onclick=()=>window.print();render();
})();
