import {getStore} from '@netlify/blobs';
export default async (req)=>{
  if(req.headers.get('x-pw')!==Netlify.env.get('SITE_PASSWORD'))return new Response('no',{status:401});
  const s=getStore('jh18f');
  if(req.method==='POST'){await s.set('reg',await req.text());return new Response('ok')}
  return new Response(await s.get('reg')||'[]',{headers:{'content-type':'application/json'}});
};
