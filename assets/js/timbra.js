const $ = (s) => document.querySelector(s), H = { 'x-jh': '1' };
let rows = [];
const save = () => fetch('/api/data/presenze', { method: 'PUT', headers: H, body: JSON.stringify(rows) });
const li = (t) => { const e = document.createElement('li'); e.textContent = t; return e; };
const fmt = (d) => new Date(d).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' });
function draw() {
  const live = rows.find((r) => !r.eliminato && !r.uscita);
  $('#b').textContent = live ? 'Esci da ' + live.luogo : 'Timbra entrata';
  $('#st').textContent = live ? 'In servizio dalle ' + fmt(live.entrata) : 'Non sei in servizio';
  const ok = rows.filter((r) => !r.eliminato).sort((a, b) => b.entrata.localeCompare(a.entrata)), tot = {};
  ok.forEach((r) => { if (r.uscita) tot[r.luogo] = (tot[r.luogo] || 0) + (new Date(r.uscita) - new Date(r.entrata)) / 36e5; });
  $('#tot').replaceChildren(...Object.entries(tot).map(([l, h]) => li(l + ': ' + h.toFixed(1) + ' h')));
  $('#lst').replaceChildren(...ok.slice(0, 30).map((r) => li(`${r.luogo} · ${fmt(r.entrata)} → ${r.uscita ? fmt(r.uscita) : 'in corso'} ${r.note || ''}`)));
}
$('#b').onclick = async () => {
  const live = rows.find((r) => !r.eliminato && !r.uscita), now = new Date().toISOString();
  if (live) { live.uscita = now; live.modificato = now; }
  else rows.push({ id: crypto.randomUUID(), luogo: $('#luogo').value, data: now.slice(0, 10), entrata: now, uscita: null, note: '', modificato: now, eliminato: false });
  await save(); draw();
};
$('#imp').onchange = async (e) => {
  const j = JSON.parse(await e.target.files[0].text()), ids = new Set(rows.map((r) => r.id));
  (j.registrazioni || []).forEach((r) => { if (!ids.has(r.id)) rows.push(r); });
  await save(); draw();
};
fetch('/api/data/presenze').then((r) => (r.ok ? r.json() : [])).then((d) => { rows = d; draw(); });
