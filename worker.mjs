const html = HTML_SOURCE;
export default {
 async fetch(req,env){
  const url=new URL(req.url);
  const headers={'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
  if(url.pathname==='/'&&['GET','HEAD'].includes(req.method))return new Response(req.method==='GET'?html:null,{headers});
  const reply=status=>new Response(null,{status,headers});
  if(url.pathname!=='/count'||req.method!=='POST')return reply(404);
  if(req.headers.get('origin')!==url.origin||req.headers.get('content-type')!=='application/json')return reply(403);
  if(!(Number(req.headers.get('content-length'))>0&&Number(req.headers.get('content-length'))<=512))return reply(413);
  const data=await req.json().catch(()=>null);
  if(!data||Object.keys(data).length!==3)return reply(400);
  const {id,who,rounds}=data;
  if(typeof id!=='string'||!/^\w{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/.test(id)||
    typeof who!=='string'||who!==who.trim()||!/^[\p{L}\p{M}\p{N} .·_-]{1,24}$/u.test(who)||
    !Number.isInteger(rounds)||rounds<1||rounds>6)return reply(400);
  await env.DB.prepare('INSERT INTO visits(id,who,rounds) VALUES(?,?,?) ON CONFLICT(id) DO NOTHING').bind(id,who,rounds).run();
  return reply(204);
 }
};
