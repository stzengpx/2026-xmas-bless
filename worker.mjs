const html = HTML_SOURCE;
const deck = DECK_SOURCE;
export default {
 async fetch(req,env){
  const url=new URL(req.url);
  const headers={'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
  if(url.pathname==='/'&&['GET','HEAD'].includes(req.method))return new Response(req.method==='GET'?html:null,{headers});
  if(url.pathname==='/blessings.json' && ['GET','HEAD'].includes(req.method)){
    return new Response(req.method==='GET'?deck:null,{headers:{
      ...headers,'Content-Type':'application/json;charset=utf-8',
      'Cache-Control':'public, max-age=3600','X-Content-Type-Options':'nosniff'
    }});
  }
  const reply=status=>new Response(null,{status,headers});
  if(url.pathname!=='/count'||req.method!=='POST')return reply(404);
  if(req.headers.get('origin')!==url.origin||req.headers.get('content-type')!=='application/json')return reply(403);
  if(!(Number(req.headers.get('content-length'))>0&&Number(req.headers.get('content-length'))<=512))return reply(413);
  const data=await req.json().catch(()=>null);
  if(!data || typeof data!=='object' || Array.isArray(data))return reply(400);
  const {id,rounds,blessed}=data;
  // Reject legacy requests containing a name and any extra fields.
  if(Object.keys(data).length!==3 ||
     !Number.isSafeInteger(id) || id<1 ||
     !Number.isInteger(rounds) || rounds<1 || rounds>7 ||
     (blessed!==0 && blessed!==1) || blessed>=rounds)return reply(400);
  await env.DB.prepare(`
    INSERT INTO counts(id,rounds,blessed) VALUES(?,?,?)
    ON CONFLICT(id) DO UPDATE SET
      rounds=excluded.rounds,
      blessed=excluded.blessed
    WHERE excluded.rounds>=counts.rounds AND counts.blessed=0
  `).bind(id,rounds,blessed).run();
  return reply(204);
 }
};
