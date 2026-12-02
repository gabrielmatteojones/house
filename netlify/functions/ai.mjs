export default async (req) => {
  if (req.method !== 'POST' || req.headers.get('x-jh') !== '1') return new Response('', { status: 403 });
  if (!process.env.OPENAI_API_KEY) return new Response('OPENAI_API_KEY mancante', { status: 500 });
  const { messages = [] } = await req.json().catch(() => ({}));
  const msgs = messages.slice(-20).map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content).slice(0, 4000) }));
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.OPENAI_API_KEY },
    body: JSON.stringify({ model: process.env.OPENAI_MODEL || 'gpt-4o-mini', messages: [{ role: 'system', content: "Sei l'assistente personale di Gabriel Jones: appunti, scuola, organizzazione. Rispondi in italiano, breve e chiaro." }, ...msgs] }),
  });
  const j = await r.json();
  return Response.json({ text: j.choices?.[0]?.message?.content || j.error?.message || 'Errore' });
};
export const config = { path: '/api/ai' };
