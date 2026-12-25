(()=>{
const query=new URLSearchParams(location.search);
const supported=['de','en','ar'];
const lang=supported.includes(query.get('lang'))?query.get('lang'):'de';
const t=(de,en,ar)=>[de,en,ar][supported.indexOf(lang)];
const root=document.querySelector('#planner');
root.lang=lang;
root.dir=lang==='ar'?'rtl':'ltr';
const modes={
 home:[t('Wohnung oder Haus','Apartment or house','شقة أو بيت'),t('Große Möbel und Kartons nach Zimmern auflisten.','List furniture and boxes by room.','سجّل قطع الأثاث الكبيرة والكرتون بكل غرفة.'),t('Schlüsselübergabe und Stellplatz an beiden Adressen klären.','Confirm key handover and parking at both homes.','نسّق استلام المفاتيح ومكان وقوف السيارة بالعنوانين.'),'umzuege','Umzug'],
 single:[t('Einzelne Möbel','A few items','قطع أثاث'),t('Größtes Teil und engste Tür ausmessen.','Measure the largest piece and the narrowest doorway.','قِس أكبر قطعة وأضيق باب.'),t('Zugang und Abholzeit mit dem Verkäufer abstimmen.','Agree on access and pickup time with the seller.','اتفق مع البائع على الوقت وطريقة الاستلام.'),'kleintransport','Möbeltransport'],
 rush:[t('Kurzfristiger Umzug','Urgent move','نقلة مستعجلة'),t('Heute anrufen und verfügbares Zeitfenster prüfen.','Call today to check availability.','اتصل اليوم وتأكد من توفر موعد.'),t('Zuerst alles auflisten, was unbedingt mitmuss.','List the essential items first.','حدّد أولاً شو لازم ينتقل فوراً.'),'kurzfristiger-umzug','kurzfristiger Umzug'],
 clear:[t('Entrümpelung','House clearance','إفراغ منزل'),t('Persönliche Unterlagen sichern und alles markieren, was bleibt.','Set aside documents and mark what stays.','احفظ الأوراق الشخصية وعلّم القطع اللي بدها تبقى.'),t('Keller, Dachboden und Garage separat erfassen.','List the cellar, attic and garage separately.','سجّل محتويات القبو والعلّية والكراج بشكل منفصل.'),'entruempelung','Entrümpelung'],
 family:[t('Umzug mit Kindern','Moving with children','نقلة مع أطفال'),t('Betreuung für den Umzugstag einplanen und Kinderzimmer ausmessen.','Arrange childcare and measure the new bedroom.','رتّب رعاية الأطفال وقِس غرفتهم الجديدة.'),t('Lieblingsspielzeug, Schlafsachen und Schulsachen separat packen.','Pack favourite toys, pyjamas and school supplies separately.','جهّز شنطة للألعاب المفضلة وثياب النوم وأغراض المدرسة.'),'checkliste','Familienumzug'],
 student:[t('WG oder Studium','Student room','غرفة طلاب'),t('Mit der WG absprechen, welche Möbel bleiben.','Agree with flatmates on which furniture stays.','اتفق مع رفقات السكن على الأثاث اللي رح يضل.'),t('Abholzeiten für Bett, Tisch und Kisten bündeln.','Coordinate pickup times for the bed, desk and boxes.','نسّق موعد استلام السرير والمكتب والكرتون.'),'studentenumzug','Studentenumzug'],
 senior:[t('Seniorenumzug','Moving in later life','انتقال كبار السن'),t('Lieblingsmöbel im neuen Grundriss einzeichnen.','Place favourite furniture on the new floor plan.','حدّد أماكن الأثاث المفضّل على مخطط البيت الجديد.'),t('Eine Begleitperson einplanen und wichtige Dinge griffbereit halten.','Arrange a companion and keep essentials within reach.','رتّب وجود شخص مرافق وخلّي الضروريات بمتناول اليد.'),'seniorenumzug','Seniorenumzug'],
 office:[t('Büro oder Firma','Office or business','مكتب أو شركة'),t('Arbeitsplätze nummerieren und IT-Umstellung planen.','Number desks and plan the IT switchover.','رقّم المكاتب ونسّق نقل تجهيزات الكمبيوتر.'),t('Lastenaufzug, Zufahrt und Ansprechpartner bestätigen.','Confirm the freight lift, access and on-site contacts.','تأكد من مصعد الحمولة والمدخل والشخص المسؤول.'),'firmenumzug','Firmenumzug'],
 piano:[t('Klavier oder Flügel','Piano or grand piano','بيانو'),t('Modell, Maße und Gewicht des Instruments notieren.','Note the model, dimensions and weight.','دوّن الموديل والقياسات والوزن.'),t('Treppenabsätze messen und enge Kurven fotografieren.','Measure landings and photograph tight corners.','قِس بسطات الدرج وصوّر المنعطفات الضيقة.'),'klaviertransport','Klaviertransport'],
 kitchen:[t('Küche','Kitchen','مطبخ'),t('Wandlängen und Anschlüsse in beiden Küchen skizzieren.','Sketch both kitchens with wall lengths and connections.','ارسم المطبخين مع أطوال الجدران وأماكن التوصيلات.'),t('Schränke nummerieren und Anschlussarbeiten gesondert klären.','Number cabinets and clarify connection work separately.','رقّم الخزائن واتفق على أعمال التوصيلات بشكل منفصل.'),'kuechenumzug','Küchenumzug']
};
const help=[
 ['pack',t('Einpackhilfe','Packing','تغليف وتوضيب'),'Einpackhilfe',t('Markieren, was das Team einpacken soll.','Mark the items the team should pack.','حدّد الأغراض اللي بدك الفريق يوضّبها.')],
 ['assembly',t('Möbelmontage','Furniture assembly','فك وتركيب الأثاث'),'Abbau und Aufbau',t('Verbindungen der Möbel vor dem Abbau fotografieren.','Photograph joints before disassembly.','صوّر وصلات الأثاث قبل الفك.')],
 ['clean',t('Reinigung','Cleaning','تنظيف'),'Reinigung',t('Reinigung zwischen Räumung und Übergabe einplanen.','Allow time for cleaning before handover.','اترك وقت للتنظيف قبل تسليم المفاتيح.')],
 ['stairs',t('Kein Aufzug','No lift','بدون مصعد'),'Zugang ohne Aufzug',t('Stockwerke und engste Treppenbreite notieren.','Record floors and narrowest stair width.','دوّن الطوابق وعرض أضيق نقطة بالدرج.')]];
const $=id=>document.getElementById(id);
const today=()=>{const d=new Date();return new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))};
const iso=d=>d.toISOString().slice(0,10);
const format=d=>new Intl.DateTimeFormat(lang==='ar'?'ar-EG':lang==='en'?'en-GB':'de-DE',{dateStyle:'medium',timeZone:'UTC'}).format(d);
const labels=[
t('Was planen Sie?','What are you planning?','شو نوع النقلة؟'),
t('Von · Ort oder PLZ','From · town or postcode','من أي مدينة أو رمز بريدي؟'),
t('Nach · Ort oder PLZ','To · town or postcode','إلى أي مدينة أو رمز بريدي؟'),
t('Wunschtermin (optional)','Preferred date (optional)','التاريخ المفضّل (اختياري)')];
root.innerHTML=`<div class="container"><div class="topline"><span class="kicker">${t('Persönlicher Umzugsplan','Personal moving plan','خطّة انتقال شخصية')}</span><div class="langs" dir="ltr"></div></div>
<h1>${t('Ihr Umzug, Schritt für Schritt','Your move, step by step','نقلتك خطوة بخطوة')}</h1>
<p>${t('Auch ohne Termin nutzbar. Änderungen erscheinen direkt im Plan.','No date needed. Your plan updates as you go.','حتى لو ما حدّدت موعدك، خطتك بتتحدث مع كل اختيار.')}</p>
<div class="desk"><div class="paper"><label>${labels[0]}<select id="mode">${Object.entries(modes).map(([k,a])=>'<option value="'+k+'">'+a[0]+'</option>').join('')}</select></label>
<div class="pair"><label>${labels[1]}<input id="from" maxlength="60" placeholder="Wolfenbüttel" dir="auto"></label><label id="target">${labels[2]}<input id="to" maxlength="60" placeholder="Braunschweig" dir="auto"></label></div>
<label>${labels[3]}<input id="date" type="date" min="${iso(today())}" max="2099-12-31"></label>
<fieldset><legend>${t('Was kommt dazu?','What else do you need?','شو بدك تضيف؟')}</legend><div class="toggles">${help.map(([k,a])=>'<label><input id="'+k+'" type="checkbox">'+a+'</label>').join('')}</div></fieldset>
<small>${t('Keine Anmeldung. Eingaben bleiben bis zur Kontaktaufnahme auf diesem Gerät.','No sign-up. Details stay on this device until you open a contact link.','بدون تسجيل. المعلومات بتبقى على جهازك لحتى تفتح رابط تواصل.')}</small></div>
<div class="paper result"><div class="kicker" id="route"></div><h2 id="planTitle"></h2><ol id="steps"></ol>
<div class="row"><button id="ics">${t('Im Kalender speichern','Save to calendar','حفظ بالتقويم')}</button><button class="ghost" id="print">${t('Drucken / PDF','Print / PDF','طباعة أو PDF')}</button></div>
<div class="row more"><a id="related"></a><a href="../checkliste/">${t('Checkliste öffnen','German checklist','قائمة المهام بالألماني')} ↗</a></div>
</div></div>
<div class="paper inquiry"><h2>${t('Ihre Anfrage an Lamar','Your enquiry in German','رسالتك للشركة بالألماني')}</h2><p>${t('Öffnen Sie den Entwurf und ergänzen Sie Ihre Nachricht vor dem Senden. Das ist noch keine Buchung.','Review the draft and add details in your app before sending. This is not a booking.','راجع النص وأضف التفاصيل بواتساب أو الإيميل قبل ما تبعت. هاد استفسار فقط، مو حجز.')}</p>
<pre id="draft" dir="ltr" lang="de"></pre><div class="row"><a class="yellow" id="wa">WhatsApp ↗</a><a class="ghost" id="mail">E-Mail ↗</a><a href="tel:+491727027748" dir="ltr">0172 702 77 48</a></div></div></div>`;
const formKeys=['mode','from','to','date',...help.map(x=>x[0])];
const mode=$('mode');
mode.value=Object.hasOwn(modes,query.get('type'))?query.get('type'):'home';
const cities=['Wolfenbüttel','Braunschweig','Gifhorn','Helmstedt','Peine','Hildesheim','Salzgitter','Goslar','Wolfsburg'];
if(cities.includes(query.get('city')))$('from').value=query.get('city');
let schedule=[];
const compact=d=>iso(d).replaceAll('-','');
function update(){
 const m=mode.value,info=modes[m],clear=m==='clear',now=today();
 $('target').hidden=clear;
 $('pack').parentElement.hidden=clear;
 $('assembly').parentElement.hidden=clear||m==='piano';
 const extras=help.filter(([key])=>$(key).checked&&!$(key).parentElement.hidden);
 const from=$('from').value.trim(),to=clear?'':$('to').value.trim();
 const chosen=$('date').value&&$('date').validity.valid?new Date($('date').value+'T00:00:00Z'):null;
 if($('date').value&&!chosen)$('date').reportValidity();
 const when=chosen?new Intl.DateTimeFormat('de-DE',{timeZone:'UTC'}).format(chosen):'noch offen';
 $('route').textContent=[from,to].filter(Boolean).join(' → ')||info[0];
 $('planTitle').textContent=chosen?info[0]+' · '+format(chosen):t('Was Sie jetzt tun können','What to do next','شو فيك تبلّش من هلق؟');
 $('ics').hidden=!chosen;
 const handover=t('Zugang und Schlüssel kontrollieren.','Check access and keys.','تأكّد من المدخل والمفاتيح.');
 const items=[[m==='rush'?99999:28,info[1]],[10,info[2]],...extras.map(x=>[x[0]==='clean'?3:7,x[3]]),[0,handover]];
 schedule=[];$('steps').textContent='';
 for(const [offset,text] of items){
  const day=chosen?new Date(Math.max(now.getTime(),chosen.getTime()-offset*86400000)):null;
  const li=document.createElement('li'),b=document.createElement('b');
  b.textContent=day?format(day):offset===0?t('Am Termin','On the day','يوم النقلة'):offset>=10?t('Jetzt','Now','هلق'):t('Vorher','Beforehand','قبل الموعد');
  li.append(b,document.createTextNode(text));$('steps').appendChild(li);
  if(day)schedule.push([day,text]);
 }
 $('related').href='../'+info[3]+'/';$('related').textContent=t('Passende Tipps','Tips in German','نصائح بالألماني')+' ↗';
 const msg=['Guten Tag, ich interessiere mich für folgende Leistung: '+info[4]+'.',from?(clear?'Einsatzort: ':'Von: ')+from:'',to?'Nach: '+to:'','Wunschtermin: '+when,extras.length?'Zusätzlich: '+extras.map(x=>x[2]).join(', '):'',m==='rush'?'Welcher Termin ist kurzfristig möglich?':'Können Sie mir bitte mitteilen, welche Angaben Sie für ein Angebot benötigen?','Vielen Dank!'].filter(Boolean).join('\n');
 $('draft').textContent=msg;
 $('wa').href='https://wa.me/491727027748?text='+encodeURIComponent(msg);
 $('mail').href='mailto:info@lamar-transport.de?subject='+encodeURIComponent('Anfrage – '+info[4])+'&body='+encodeURIComponent(msg);
}
$('print').onclick=()=>window.print();
$('ics').onclick=()=>{
 if(!schedule.length)return;
 const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 const fold=s=>{let b=0,r='';for(const ch of s){const n=new TextEncoder().encode(ch).length;if(b+n>74){r+='\r\n ';b=1}b+=n;r+=ch}return r};
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Lamar//Umzugsplan//DE','CALSCALE:GREGORIAN'];
 schedule.forEach(([d,text],i)=>lines.push('BEGIN:VEVENT','UID:lamar-'+mode.value+'-'+compact(d)+'-'+i+'@lamar-transport.de','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+compact(d),'DTEND;VALUE=DATE:'+compact(new Date(+d+86400000)),'SUMMARY:'+text.replace(/[,;]/g,'\\$&'),'END:VEVENT'));
 lines.push('END:VCALENDAR','');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')],{type:'text/calendar;charset=utf-8'}));a.download='Lamar-Umzugsplan.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
root.addEventListener('input',update);
supported.forEach((code,i)=>{
 const a=document.createElement('a');a.lang=code;a.textContent=['Deutsch','English','العربية'][i];a.href='?lang='+code;
 if(lang===code)a.setAttribute('aria-current','page');
 a.onclick=e=>{e.preventDefault();const p=new URLSearchParams({lang:code,type:mode.value});try{sessionStorage.setItem('lamar-switch',JSON.stringify(formKeys.map(k=>$(k).type==='checkbox'?$(k).checked:$(k).value)))}catch{}location.search=p.toString()};
 root.querySelector('.langs').append(a);
});
try{const prev=JSON.parse(sessionStorage.getItem('lamar-switch'));sessionStorage.removeItem('lamar-switch');if(Array.isArray(prev))formKeys.forEach((k,i)=>{const a=$(k);if(a.type==='checkbox')a.checked=!!prev[i];else if(typeof prev[i]==='string'&&(k!=='mode'||Object.hasOwn(modes,prev[i])))a.value=prev[i]})}catch{}
update();
})();
