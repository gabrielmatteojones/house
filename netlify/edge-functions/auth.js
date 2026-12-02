// Cancello unico: ogni richiesta passa da qui (pagine, dati, funzioni). Cookie firmato HMAC.
const enc = new TextEncoder();
async function sig(s, k) {
  const key = await crypto.subtle.importKey('raw', enc.encode(k), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const b = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(s)));
  return btoa(String.fromCharCode(...b)).replace(/[+/=]/g, '');
}
const same = (a, b) => a.length === b.length && [...a].reduce((r, c, i) => r | (c.charCodeAt(0) ^ b.charCodeAt(i)), 0) === 0;
export default async (req) => {
  const u = new URL(req.url), p = u.pathname;
  if (p === '/login/' || p.startsWith('/assets/') || p === '/.netlify/functions/login' || p.startsWith('/api/ics/')) return;
  const secret = Netlify.env.get('SESSION_SECRET');
  const area = p.startsWith('/intranet') ? 'i' : 'm';
  const c = (req.headers.get('cookie') || '').match(new RegExp('(?:^|; )jh' + area + '=([^;]+)'));
  const [exp, s] = (c ? c[1] : '').split('.');
  if (secret && exp && +exp > Date.now() && s && same(s, await sig(exp + area, secret))) return;
  if (p.startsWith('/api/') || p.startsWith('/.netlify/')) return new Response('Non autorizzato', { status: 401 });
  return Response.redirect(new URL('/login/?a=' + area, u), 302);
};
export const config = { path: '/*' };
