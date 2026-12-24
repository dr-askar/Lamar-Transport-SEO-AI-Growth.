const form = document.querySelector('#planner');
const el = id => document.getElementById(id);
const result = form.querySelector('output');
function resetDraft() {
  const clearing = el('kind').value === 'Entrümpelung';
  el('dest').hidden = clearing;
  el('end').disabled = clearing;
  el('boxes').parentElement.hidden = clearing;
  el('boxes').disabled = clearing;
  result.textContent = '';
  el('send').hidden = true;
  for (const id of ['chat','mail']) el(id).removeAttribute('href');
}
form.addEventListener('input', resetDraft);
form.addEventListener('submit', event => {
  event.preventDefault();
  const lines = ['Guten Tag, ich bitte um ein Angebot für folgende Leistung:', el('kind').value,
    'Start: ' + el('start').value];
  if (!el('end').disabled) lines.push('Ziel: ' + el('end').value);
  if (el('floor').value) lines.push('Etage am Start: ' + el('floor').value);
  lines.push('Aufzug am Start: ' + el('lift').value);
  if (!el('boxes').disabled && el('boxes').value) lines.push('Kartons: ' + el('boxes').value);
  result.textContent = lines.join('\n');
  const body = encodeURIComponent(result.textContent);
  el('chat').href = 'https://wa.me/491727027748?text=' + body;
  el('mail').href = 'mailto:info@lamar-transport.de?subject=Anfrage&body=' + body;
  el('send').hidden = false;
});
resetDraft();
form.hidden = false;
