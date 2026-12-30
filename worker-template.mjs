export default { async fetch(request,env) {
  const url=new URL(request.url);
  const headers={'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'self'; img-src 'self' https://images.unsplash.com; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"};
  if(request.method!=='GET' && request.method!=='HEAD') return new Response('Method not allowed',{status:405,headers:{...headers,Allow:'GET, HEAD'}});
  if(url.pathname==='/api/health') return Response.json({ok:true,project:'putovio-preview'},{headers});
  if(url.pathname==='/api/listings') {
    try {const {results}=await env.DB.prepare('SELECT id,title,city,country,type,guests,price,photo,amenities,description FROM listings WHERE is_demo=1 ORDER BY rowid').all();return Response.json({listings:results,demo:true},{headers:{...headers,'Cache-Control':'no-store'}})}
    catch { return Response.json({error:'Listings unavailable'},{status:503,headers}); }
  }
  if(url.pathname==='/'||url.pathname==='/index.html') return new Response(request.method==='HEAD'?null:HTML,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
  return new Response('Not found',{status:404,headers});
}};
