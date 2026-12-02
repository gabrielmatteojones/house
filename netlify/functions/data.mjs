import { getStore } from '@netlify/blobs';
export default async (req, ctx) => {
  const col = ctx.params.col;
  if (!/^[a-z0-9-]{1,32}$/.test(col)) return new Response('Nome non valido', { status: 400 });
  const st = getStore('portale');
  if (req.method === 'GET') return Response.json((await st.get(col, { type: 'json' })) || []);
  if (req.method === 'PUT') {
    if (req.headers.get('x-jh') !== '1') return new Response('CSRF', { status: 403 });
    const t = await req.text();
    if (t.length > 1e6) return new Response('Troppo grande', { status: 413 });
    await st.set(col, JSON.stringify(JSON.parse(t)));
    return new Response('ok');
  }
  return new Response('', { status: 405 });
};
export const config = { path: '/api/data/:col' };
