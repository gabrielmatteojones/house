const msgs = [], chat = document.getElementById('chat');
const add = (c, cls) => { const p = document.createElement('p'); p.className = cls || ''; p.textContent = c; chat.append(p); };
document.getElementById('s').onclick = async () => {
  const q = document.getElementById('q'); if (!q.value.trim()) return;
  msgs.push({ role: 'user', content: q.value }); add(q.value, 'u'); q.value = '';
  const r = await fetch('/api/ai', { method: 'POST', headers: { 'x-jh': '1' }, body: JSON.stringify({ messages: msgs }) });
  const t = (await r.json()).text; msgs.push({ role: 'assistant', content: t }); add(t);
};
