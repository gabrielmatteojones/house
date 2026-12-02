const a = new URLSearchParams(location.search).get('a') === 'i' ? 'i' : 'm';
if (a === 'i') document.getElementById('t').textContent = 'Accesso Intranet';
const go = async () => {
  const r = await fetch('/.netlify/functions/login', { method: 'POST', body: JSON.stringify({ password: document.getElementById('pw').value, area: a }) });
  if (r.ok) location.href = a === 'i' ? '/intranet/' : '/'; else document.getElementById('err').textContent = await r.text();
};
document.getElementById('go').onclick = go;
document.getElementById('pw').onkeydown = (e) => e.key === 'Enter' && go();
