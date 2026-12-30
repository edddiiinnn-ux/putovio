const HEADERS={'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store','Content-Security-Policy':"default-src 'self'; img-src 'self' https://images.unsplash.com; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"};
const enc=new TextEncoder(), hex=a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
async function passwordHash(password,salt){const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:100000},key,256))}
function same(a,b){if(a.length!==b.length)return false;let v=0;for(let i=0;i<a.length;i++)v|=a.charCodeAt(i)^b.charCodeAt(i);return v===0}
const json=(value,status=200,extra={})=>Response.json(value,{status,headers:{...HEADERS,...extra}});
const fail=(message,status=400)=>json({error:message},status);
const cookie=(token,seconds)=>'pv_session='+token+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+seconds;
function sessionToken(req){return (req.headers.get('Cookie')||'').match(/(?:^|;\s*)pv_session=([a-f0-9]{64})(?:;|$)/)?.[1]||''}
async function session(req,db){const token=sessionToken(req);if(!token)return null;return db.prepare('SELECT a.id,a.username,a.role FROM preview_sessions s JOIN preview_accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.expires_at>?').bind(await hash(token),Date.now()).first()}
async function newSession(db,id){const token=random(),now=Date.now();await db.prepare('DELETE FROM preview_sessions WHERE expires_at<=?').bind(now).run();await db.prepare('INSERT INTO preview_sessions(token_hash,account_id,expires_at) VALUES(?,?,?)').bind(await hash(token),id,now+86400000).run();return token}
async function rateLimit(req,db){const now=Date.now(),window=Math.floor(now/600000),ip=req.headers.get('CF-Connecting-IP')||'unknown',key=await hash('pv-auth:'+window+':'+ip);await db.prepare('DELETE FROM preview_auth_limits WHERE expires_at<=?').bind(now).run();const row=await db.prepare('INSERT INTO preview_auth_limits(bucket_key,expires_at,attempts) VALUES(?,?,1) ON CONFLICT(bucket_key) DO UPDATE SET attempts=attempts+1 RETURNING attempts').bind(key,(window+1)*600000).first();return row.attempts<=12}
const CTRY=['Bosna i Hercegovina','Hrvatska','Srbija','Crna Gora','Slovenija','Sjeverna Makedonija','Albanija'];
const TEST_PHOTOS=["photo-1522708323590-d24dbb6b0267", "photo-1600596542815-ffad4c1539a9", "photo-1600607687939-ce8a6c25118c", "photo-1449158743715-0a90ebb6d2d8", "photo-1560448204-e02f11c3d0e2", "photo-1600607687920-4e2a09cf159d", "photo-1518732714860-b62714ce0c59", "photo-1524758631624-e2822e304c36"];
const TYPE=['Apartman','Kuća','Vila','Kućica','Studio'];
async function input(req){const declared=Number(req.headers.get('content-length')||0);if(declared>8192)throw new Error('too_large');const reader=req.body?.getReader();if(!reader)throw Error('invalid');let parts=[],size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();throw Error('too_large')}parts.push(value)}const bytes=new Uint8Array(size);let pos=0;for(const p of parts){bytes.set(p,pos);pos+=p.length}return JSON.parse(new TextDecoder().decode(bytes))}
function draftInput(b){const txt=(key,max,required=true)=>{if(typeof b[key]!=='string'||b[key].trim().length>max||(required&&!b[key].trim()))throw Error('invalid');return b[key].trim()};const title=txt('title',70),city=txt('city',45),country=txt('country',40),type=txt('type',20),amenities=txt('amenities',160,false),description=txt('description',400);const guests=Number(b.guests),price=Number(b.price);if(!CTRY.includes(country)||!TYPE.includes(type)||!Number.isInteger(guests)||guests<1||guests>20||!Number.isInteger(price)||price<0||price>9999)throw Error('invalid');const photos=b.photos===undefined?[]:b.photos;if(!Array.isArray(photos)||photos.length>6||new Set(photos).size!==photos.length||!photos.every(p=>TEST_PHOTOS.includes(p)))throw Error('invalid');return {title,city,country,type,guests,price,amenities,description,photos}}
const DAY=86400000;
function validDay(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<'2020-01-01'||s>'2101-01-01')return false;const ms=Date.parse(s+'T00:00:00Z');return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===s}
function monthRange(month){if(typeof month!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||month<'2020-01'||month>'2100-12')return null;const start=month+'-01',d=new Date(start+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+1);return [start,d.toISOString().slice(0,10)]}
const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id);
async function ownsDraft(db,id,owner){return db.prepare('SELECT id FROM preview_drafts WHERE id=? AND owner_id=?').bind(id,owner).first()}
export default {async fetch(req,env){const u=new URL(req.url),path=u.pathname,m=req.method,db=env.DB;
 try {
  if(m==='GET'||m==='HEAD'){
   if(path==='/'||path==='/index.html')return new Response(m==='HEAD'?null:HTML,{headers:{...HEADERS,'Content-Type':'text/html; charset=utf-8'}});
   if(path==='/api/health')return json({ok:true,project:'putovio-preview',version:'0.4'});
   if(path==='/api/listings'){const {results}=await db.prepare('SELECT id,title,city,country,type,guests,price,photo,amenities,description FROM listings WHERE is_demo=1 ORDER BY rowid').all();return json({listings:results,demo:true})}
   if(path==='/api/me')return json({user:await session(req,db)});
   if(path==='/api/drafts'){const user=await session(req,db);if(!user)return fail('Prijavi se.',401);if(user.role!=='host')return fail('Samo račun domaćina.',403);const {results}=await db.prepare('SELECT id,title,city,country,type,guests,price,amenities,description,photos,created_at FROM preview_drafts WHERE owner_id=? ORDER BY created_at DESC LIMIT 100').bind(user.id).all();return json({drafts:results.map(x=>({...x,photos:JSON.parse(x.photos)}))})}
   if(path==='/api/calendar'){const user=await session(req,db);if(!user)return fail('Prijavi se.',401);if(user.role!=='host')return fail('Samo račun domaćina.',403);const id=u.searchParams.get('id'),range=monthRange(u.searchParams.get('month'));if(!validId(id)||!range)return fail('Neispravan nacrt ili mjesec.');if(!await ownsDraft(db,id,user.id))return fail('Nacrt nije pronađen.',404);const {results}=await db.prepare('SELECT a.night,MAX(CASE WHEN a.source_type=\'manual\' THEN 1 ELSE 0 END) AS manual,MAX(CASE WHEN a.source_type<>\'manual\' THEN 1 ELSE 0 END) AS other FROM preview_availability a JOIN preview_drafts d ON d.id=a.draft_id WHERE a.draft_id=? AND d.owner_id=? AND a.night>=? AND a.night<? GROUP BY a.night ORDER BY a.night').bind(id,user.id,...range).all();return json({days:results,month:u.searchParams.get('month')})}
   return fail('Nije pronađeno.',404);
  }
  if(m!=='POST')return fail('Metoda nije podržana.',405);
  const routes=['/api/auth/register','/api/auth/login','/api/auth/logout','/api/drafts','/api/drafts/delete','/api/drafts/update','/api/calendar'];if(!routes.includes(path))return fail('Metoda nije podržana.',405);
  if(req.headers.get('Origin')!==u.origin)return fail('Nedozvoljen zahtjev.',403);
  if(!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||''))return fail('Očekivan JSON.',415);
  let b;try{b=await input(req);if(!b||typeof b!=='object'||Array.isArray(b))throw Error()}catch{return fail('Neispravan zahtjev.')}
  if(path==='/api/auth/register'||path==='/api/auth/login'){
   if(!await rateLimit(req,db))return fail('Previše pokušaja. Pokušaj kasnije.',429);
   const username=typeof b.username==='string'?b.username.trim().toLowerCase():'',password=typeof b.password==='string'?b.password:'';
   if(!/^[a-z0-9_-]{3,30}$/.test(username)||password.length<12||password.length>128)return fail('Nadimak: 3–30 znakova (a-z, 0-9, _ ili -). Testna lozinka: najmanje 12 znakova.');
   if(path.endsWith('register')){
    const role=b.role;if(!['guest','host'].includes(role))return fail('Odaberi vrstu računa.');
    const exists=await db.prepare('SELECT id FROM preview_accounts WHERE username=?').bind(username).first();if(exists)return fail('Nadimak je zauzet.',409);
    const id=crypto.randomUUID(),salt=random(),digest=await passwordHash(password,salt);
    try{await db.prepare('INSERT INTO preview_accounts(id,username,password_salt,password_hash,role,created_at) VALUES(?,?,?,?,?,?)').bind(id,username,salt,digest,role,Date.now()).run()}catch{return fail('Račun nije kreiran. Pokušaj drugi nadimak.',409)}
    const token=await newSession(db,id);return json({user:{id,username,role}},201,{'Set-Cookie':cookie(token,86400)});
   }
   const row=await db.prepare('SELECT id,username,role,password_salt,password_hash FROM preview_accounts WHERE username=?').bind(username).first();
   const digest=await passwordHash(password,row?.password_salt||'0'.repeat(64));
   if(!row||!same(digest,row.password_hash))return fail('Pogrešan nadimak ili lozinka.',401);
   const token=await newSession(db,row.id);return json({user:{id:row.id,username:row.username,role:row.role}},200,{'Set-Cookie':cookie(token,86400)});
  }
  if(path==='/api/auth/logout'){const token=sessionToken(req);if(token)await db.prepare('DELETE FROM preview_sessions WHERE token_hash=?').bind(await hash(token)).run();return json({ok:true},200,{'Set-Cookie':cookie('',0)})}
  const user=await session(req,db);if(!user)return fail('Prijavi se.',401);if(user.role!=='host')return fail('Samo račun domaćina.',403);
  if(path==='/api/calendar'){const {id,start,end,action}=b;if(!validId(id)||!validDay(start)||!validDay(end)||!['block','release'].includes(action))return fail('Neispravan period.');const nights=(Date.parse(end)-Date.parse(start))/DAY;if(!Number.isInteger(nights)||nights<1||nights>366)return fail('Odaberi period od 1 do 366 noćenja.');if(!await ownsDraft(db,id,user.id))return fail('Nacrt nije pronađen.',404);
   if(action==='block'){await db.prepare("WITH RECURSIVE dates(night) AS (SELECT ? UNION ALL SELECT date(night,'+1 day') FROM dates WHERE date(night,'+1 day') < ?) INSERT OR IGNORE INTO preview_availability(draft_id,night,source_type,source_key,created_at) SELECT d.id,dates.night,'manual','',? FROM dates JOIN preview_drafts d ON d.id=? AND d.owner_id=?").bind(start,end,Date.now(),id,user.id).run()}
   else{await db.prepare("DELETE FROM preview_availability WHERE draft_id=? AND night>=? AND night<? AND source_type='manual' AND EXISTS(SELECT 1 FROM preview_drafts WHERE id=? AND owner_id=?)").bind(id,start,end,id,user.id).run()}return json({ok:true})}
  if(path==='/api/drafts/delete'){if(typeof b.id!=='string'||b.id.length>64)return fail('Neispravan nacrt.');await db.prepare('DELETE FROM preview_drafts WHERE id=? AND owner_id=?').bind(b.id,user.id).run();return json({ok:true})}
  let x;try{x=draftInput(b)}catch{return fail('Provjeri podatke oglasa.')}
  if(path==='/api/drafts/update'){if(typeof b.id!=='string'||b.id.length>64)return fail('Neispravan nacrt.');const updated=await db.prepare('UPDATE preview_drafts SET title=?,city=?,country=?,type=?,guests=?,price=?,amenities=?,description=?,photos=? WHERE id=? AND owner_id=? RETURNING id').bind(x.title,x.city,x.country,x.type,x.guests,x.price,x.amenities,x.description,JSON.stringify(x.photos),b.id,user.id).first();if(!updated)return fail('Nacrt nije pronađen.',404);return json({id:updated.id})}
  const limit=await db.prepare('SELECT count(*) AS n FROM preview_drafts WHERE owner_id=?').bind(user.id).first();if(limit.n>=20)return fail('Testni račun ima ograničenje od 20 nacrta.',409);
  const id=crypto.randomUUID();await db.prepare('INSERT INTO preview_drafts(id,owner_id,title,city,country,type,guests,price,amenities,description,photos,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,user.id,x.title,x.city,x.country,x.type,x.guests,x.price,x.amenities,x.description,JSON.stringify(x.photos),Date.now()).run();return json({id},201);
 }catch{return fail('Privremena greška. Pokušaj ponovo.',503)}
}};
