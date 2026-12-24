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
  if(!data || typeof data!=='object' || Array.isArray(data))return reply(400);
  const {id,who,rounds}=data;
  // Older tabs only send their three fields after displaying a blessing.
  const legacy=!Object.hasOwn(data,'blessed');
  const blessed=legacy?true:data.blessed;
  if(Object.keys(data).length!==(legacy?3:4) ||
    typeof id!=='string'||!/^([\da-f]{8})-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/.test(id)||
    typeof who!=='string'||who!==who.trim()||!/^[\p{L}\p{M}\p{N} .·_-]{1,24}$/u.test(who)||
    typeof blessed!=='boolean'||!Number.isInteger(rounds)||rounds<0||rounds>6||
    (blessed && rounds===0))return reply(400);
  // A retry or delayed request must never undo progress.
  await env.DB.prepare(`
    INSERT INTO visits(id,who,rounds,blessed) VALUES(?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET
      who=excluded.who,
      rounds=excluded.rounds,
      blessed=MAX(visits.blessed,excluded.blessed)
    WHERE excluded.rounds>=visits.rounds AND visits.blessed=0
  `).bind(id,who,rounds,Number(blessed)).run();
  return reply(204);
 }
};
