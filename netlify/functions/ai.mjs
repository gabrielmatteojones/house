export default async (req)=>{
  if(req.headers.get('x-pw')!==Netlify.env.get('SITE_PASSWORD'))return new Response('no',{status:401});
  const {messages}=await req.json();
  const r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',
    headers:{'content-type':'application/json',authorization:'Bearer '+Netlify.env.get('OPENAI_API_KEY')},
    body:JSON.stringify({model:Netlify.env.get('OPENAI_MODEL')||'gpt-4o-mini',messages})});
  return new Response(await r.text(),{headers:{'content-type':'application/json'}});
};
