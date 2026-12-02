import { createHmac, createHash, timingSafeEqual } from 'node:crypto';
import { getStore } from '@netlify/blobs';
const h = (s) => createHash('sha256').update(s).digest();
export default async (req) => {
  if (req.method !== 'POST') return new Response('', { status: 405 });
  const { password = '', area = 'm' } = await req.json().catch(() => ({}));
  const a = area === 'i' ? 'i' : 'm';
  const expected = (a === 'i' ? process.env.INTRANET_PASSWORD : process.env.PORTAL_PASSWORD) || '';
  const st = getStore('rate'), k = 'ip-' + (req.headers.get('x-nf-client-connection-ip') || 'x').replace(/[^\w.:-]/g, '');
  const rec = (await st.get(k, { type: 'json' })) || { n: 0, t: 0 };
  if (rec.n >= 5 && Date.now() - rec.t < 15 * 60e3) return new Response('Troppi tentativi, riprova tra 15 minuti', { status: 429 });
  if (!expected || !timingSafeEqual(h(String(password)), h(expected))) {
    await st.setJSON(k, { n: rec.n + 1, t: Date.now() });
    return new Response('Password errata', { status: 401 });
  }
  await st.delete(k);
  const ttl = a === 'i' ? 3600e3 : 12 * 3600e3, exp = Date.now() + ttl;
  const s = createHmac('sha256', process.env.SESSION_SECRET).update(exp + a).digest('base64').replace(/[+/=]/g, '');
  return new Response('ok', { headers: { 'Set-Cookie': `jh${a}=${exp}.${s}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${ttl / 1000}` } });
};
