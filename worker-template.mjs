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
async function input(req,limit=8192){const declared=Number(req.headers.get('content-length')||0);if(declared>limit)throw new Error('too_large');const reader=req.body?.getReader();if(!reader)throw Error('invalid');let parts=[],size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw Error('too_large')}parts.push(value)}const bytes=new Uint8Array(size);let pos=0;for(const p of parts){bytes.set(p,pos);pos+=p.length}return JSON.parse(new TextDecoder().decode(bytes))}
function draftInput(b){const txt=(key,max,required=true)=>{if(typeof b[key]!=='string'||b[key].trim().length>max||(required&&!b[key].trim()))throw Error('invalid');return b[key].trim()};const title=txt('title',70),city=txt('city',45),country=txt('country',40),type=txt('type',20),amenities=txt('amenities',160,false),description=txt('description',400);const guests=Number(b.guests),price=Number(b.price);if(!CTRY.includes(country)||!TYPE.includes(type)||!Number.isInteger(guests)||guests<1||guests>20||!Number.isInteger(price)||price<0||price>9999)throw Error('invalid');const photos=b.photos===undefined?[]:b.photos;if(!Array.isArray(photos)||photos.length>6||new Set(photos).size!==photos.length||!photos.every(p=>TEST_PHOTOS.includes(p)))throw Error('invalid');return {title,city,country,type,guests,price,amenities,description,photos}}
const DAY=86400000;
function validDay(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<'2020-01-01'||s>'2101-01-01')return false;const ms=Date.parse(s+'T00:00:00Z');return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===s}
function monthRange(month){if(typeof month!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||month<'2020-01'||month>'2100-12')return null;const start=month+'-01',d=new Date(start+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+1);return [start,d.toISOString().slice(0,10)]}
const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id);
async function ownsDraft(db,id,owner){return db.prepare('SELECT id FROM preview_drafts WHERE id=? AND owner_id=?').bind(id,owner).first()}

const ICAL_SOURCES=['airbnb','booking'];
function parseICal(raw){
 if(typeof raw!=='string'||enc.encode(raw).length>65536)throw Error('iCal mora biti manji od 64 KB.');
 const lines=raw.replace(/^\uFEFF/,'').replace(/\r\n|\r/g,'\n').replace(/\n[ \t]/g,'').trim().split('\n');
 if(lines.length>4000||lines[0]?.toUpperCase()!=='BEGIN:VCALENDAR'||lines.at(-1)?.toUpperCase()!=='END:VCALENDAR')throw Error('Neispravna iCal datoteka.');
 let event=null,count=0,version=false;const nights=new Set();
 const day=(prop)=>{if(!prop||!['',';VALUE=DATE'].includes(prop.params)||!/^\d{8}$/.test(prop.value))throw Error('Podržani su samo cjelodnevni DTSTART/DTEND datumi.');const s=prop.value.slice(0,4)+'-'+prop.value.slice(4,6)+'-'+prop.value.slice(6);if(!validDay(s))throw Error('Neispravan datum.');return s};
 for(const line of lines.slice(1,-1)){
  if(!line.trim())continue;const i=line.indexOf(':');if(i<1)throw Error('Neispravna iCal linija.');const key=line.slice(0,i).toUpperCase(),value=line.slice(i+1),name=key.split(';')[0],params=key.slice(name.length);
  if(key==='BEGIN'&&value.toUpperCase()==='VEVENT'){if(event||++count>250)throw Error('Previše ili neispravni događaji.');event=new Map();continue}
  if(key==='END'&&value.toUpperCase()==='VEVENT'){if(!event)throw Error('Neispravan VEVENT.');if(event.get('STATUS')?.value.toUpperCase()!=='CANCELLED'&&event.get('TRANSP')?.value.toUpperCase()!=='TRANSPARENT'){
    const start=day(event.get('DTSTART')),end=day(event.get('DTEND'));const n=(Date.parse(end)-Date.parse(start))/DAY;if(n<1||n>366)throw Error('Period mora imati 1–366 noćenja.');
    for(let t=Date.parse(start);t<Date.parse(end);t+=DAY){nights.add(new Date(t).toISOString().slice(0,10));if(nights.size>1098)throw Error('Uvoz je ograničen na 1098 noćenja.')}
   }event=null;continue}
  if(name==='BEGIN'||name==='END')throw Error('Nepodržana iCal komponenta.');
  if(!event){if(name==='VERSION'&&value==='2.0')version=true;continue}
  if(['RRULE','RDATE','EXDATE','EXRULE','RECURRENCE-ID','DURATION'].includes(name))throw Error('Ponavljajući ili vremenski događaji nisu podržani.');
  if(['DTSTART','DTEND','STATUS','TRANSP'].includes(name)){if(event.has(name))throw Error('Dvostruko polje događaja.');event.set(name,{params,value})}
 }
 if(event||!version)throw Error('Neispravan iCal 2.0.');
 return [...nights].sort();
}
const compactDate=s=>s.replace(/-/g,'');
function buildICal(id,rows){
 const nights=[...new Set(rows.map(r=>r.night))].sort(),runs=[];
 for(const night of nights){const end=new Date(Date.parse(night)+DAY).toISOString().slice(0,10);const last=runs.at(-1);if(last&&last.end===night)last.end=end;else runs.push({start:night,end})}
 const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//PUTOVIO//Preview Availability//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
 for(const r of runs)lines.push('BEGIN:VEVENT','UID:'+id+'-'+compactDate(r.start)+'@putovio-preview','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+compactDate(r.start),'DTEND;VALUE=DATE:'+compactDate(r.end),'SUMMARY:Unavailable','TRANSP:OPAQUE','END:VEVENT');
 return [...lines,'END:VCALENDAR',''].join('\r\n');
}

function bookingInput(b){const code=typeof b.code==='string'?b.code.trim().toLowerCase():'',start=b.start,end=b.end,guests=Number(b.guests);if(!/^[a-f0-9]{64}$/.test(code)||!validDay(start)||!validDay(end)||!Number.isInteger(guests)||guests<1||guests>20)throw Error('Provjeri testnu šifru, datume i broj gostiju.');const nights=(Date.parse(end)-Date.parse(start))/DAY;if(!Number.isInteger(nights)||nights<1||nights>90)throw Error('Odaberi 1–90 noćenja.');return {code,start,end,guests,nights}}
const participantFilter="((?='guest' AND b.guest_id=?) OR (?='host' AND d.owner_id=?))";
const participantParams=u=>[u.role,u.id,u.role,u.id];
async function messageThread(db,id,user){return db.prepare("SELECT b.id FROM preview_booking_requests b JOIN preview_drafts d ON d.id=b.draft_id WHERE b.id=? AND "+participantFilter).bind(id,...participantParams(user)).first()}
export default {async fetch(req,env){const u=new URL(req.url),path=u.pathname,m=req.method,db=env.DB;
 try {
  if(m==='GET'||m==='HEAD'){
   if(path==='/'||path==='/index.html')return new Response(m==='HEAD'?null:HTML,{headers:{...HEADERS,'Content-Type':'text/html; charset=utf-8'}});
   if(path==='/api/health')return json({ok:true,project:'putovio-preview',version:'0.7'});
   if(path==='/api/listings'){const {results}=await db.prepare('SELECT id,title,city,country,type,guests,price,photo,amenities,description FROM listings WHERE is_demo=1 ORDER BY rowid').all();return json({listings:results,demo:true})}
   if(path==='/api/me')return json({user:await session(req,db)});
   if(path==='/api/drafts'){const user=await session(req,db);if(!user)return fail('Prijavi se.',401);if(user.role!=='host')return fail('Samo račun domaćina.',403);const {results}=await db.prepare('SELECT id,title,city,country,type,guests,price,amenities,description,photos,created_at FROM preview_drafts WHERE owner_id=? ORDER BY created_at DESC LIMIT 100').bind(user.id).all();return json({drafts:results.map(x=>({...x,photos:JSON.parse(x.photos)}))})}
   if(path==='/api/calendar'){const user=await session(req,db);if(!user)return fail('Prijavi se.',401);if(user.role!=='host')return fail('Samo račun domaćina.',403);const id=u.searchParams.get('id'),range=monthRange(u.searchParams.get('month'));if(!validId(id)||!range)return fail('Neispravan nacrt ili mjesec.');if(!await ownsDraft(db,id,user.id))return fail('Nacrt nije pronađen.',404);const {results}=await db.prepare('SELECT a.night,MAX(CASE WHEN a.source_type=\'manual\' THEN 1 ELSE 0 END) AS manual,MAX(CASE WHEN a.source_type<>\'manual\' THEN 1 ELSE 0 END) AS other FROM preview_availability a JOIN preview_drafts d ON d.id=a.draft_id WHERE a.draft_id=? AND d.owner_id=? AND a.night>=? AND a.night<? GROUP BY a.night ORDER BY a.night').bind(id,user.id,...range).all();return json({days:results,month:u.searchParams.get('month')})}
   if(path==='/api/ical'||path==='/api/ical/export'){const user=await session(req,db);if(!user)return fail('Prijavi se.',401);if(user.role!=='host')return fail('Samo račun domaćina.',403);const id=u.searchParams.get('id');if(!validId(id))return fail('Neispravan nacrt.');if(!await ownsDraft(db,id,user.id))return fail('Nacrt nije pronađen.',404);
    if(path==='/api/ical'){const {results}=await db.prepare("SELECT source_key AS source,count(*) AS nights,max(created_at) AS imported_at FROM preview_availability WHERE draft_id=? AND source_type='ical' GROUP BY source_key").bind(id).all();return json({sources:results.filter(x=>ICAL_SOURCES.includes(x.source))})}
    const {results}=await db.prepare("SELECT DISTINCT night FROM preview_availability WHERE draft_id=? AND source_type IN ('manual','reservation') ORDER BY night").bind(id).all();return new Response(m==='HEAD'?null:buildICal(id,results),{headers:{...HEADERS,'Content-Type':'text/calendar; charset=utf-8','Content-Disposition':'attachment; filename="putovio-test.ics"'}})}
   if(path==='/api/test-bookings'){const user=await session(req,db);if(!user)return fail('Prijavi se.',401);const filter=user.role==='host'?'d.owner_id=?':'b.guest_id=?';const {results}=await db.prepare("SELECT b.id,b.start_date,b.end_date,b.guests,b.nights,b.nightly_price,b.total,b.status,b.created_at,d.title,a.username AS guest_name,(SELECT count(*) FROM preview_booking_messages m WHERE m.booking_id=b.id AND m.sender_id<>? AND m.read_at IS NULL) AS unread FROM preview_booking_requests b JOIN preview_drafts d ON d.id=b.draft_id JOIN preview_accounts a ON a.id=b.guest_id WHERE "+filter+" ORDER BY b.created_at DESC LIMIT 100").bind(user.id,user.id).all();return json({requests:results})}
   if(path==='/api/test-messages'){const user=await session(req,db);if(!user)return fail('Prijavi se.',401);const id=u.searchParams.get('id');if(!validId(id))return fail('Neispravan zahtjev.');if(!await messageThread(db,id,user))return fail('Razgovor nije pronađen.',404);const {results}=await db.prepare("SELECT m.id,m.body,m.created_at,m.read_at,CASE WHEN m.sender_id=? THEN 1 ELSE 0 END AS mine FROM preview_booking_messages m JOIN preview_booking_requests b ON b.id=m.booking_id JOIN preview_drafts d ON d.id=b.draft_id WHERE m.booking_id=? AND "+participantFilter+" ORDER BY m.created_at,m.id LIMIT 200").bind(user.id,id,...participantParams(user)).all();return json({messages:results})}
   return fail('Nije pronađeno.',404);
  }
  if(m!=='POST')return fail('Metoda nije podržana.',405);
  const routes=['/api/auth/register','/api/auth/login','/api/auth/logout','/api/drafts','/api/drafts/delete','/api/drafts/update','/api/calendar','/api/ical/import','/api/test-bookings/invite','/api/test-bookings/quote','/api/test-bookings/request','/api/test-bookings/decide','/api/test-messages','/api/test-messages/read'];if(!routes.includes(path))return fail('Metoda nije podržana.',405);
  if(req.headers.get('Origin')!==u.origin)return fail('Nedozvoljen zahtjev.',403);
  if(!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||''))return fail('Očekivan JSON.',415);
  let b;try{b=await input(req,path==='/api/ical/import'?131072:8192);if(!b||typeof b!=='object'||Array.isArray(b))throw Error()}catch{return fail('Neispravan zahtjev.')}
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
  const user=await session(req,db);if(!user)return fail('Prijavi se.',401);
  if(path==='/api/test-messages'||path==='/api/test-messages/read'){const id=b.id;if(!validId(id))return fail('Neispravan zahtjev.');if(!await messageThread(db,id,user))return fail('Razgovor nije pronađen.',404);
   if(path.endsWith('/read')){if(!Array.isArray(b.ids)||b.ids.length>200||!b.ids.every(validId))return fail('Neispravne poruke.');await db.prepare("UPDATE preview_booking_messages SET read_at=? WHERE booking_id=? AND sender_id<>? AND read_at IS NULL AND id IN (SELECT value FROM json_each(?)) AND EXISTS(SELECT 1 FROM preview_booking_requests b JOIN preview_drafts d ON d.id=b.draft_id WHERE b.id=? AND "+participantFilter+")").bind(Date.now(),id,user.id,JSON.stringify(b.ids),id,...participantParams(user)).run();return json({ok:true})}
   const body=typeof b.body==='string'?b.body.trim():'';if(!body||body.length>1000)return fail('Poruka mora imati 1–1000 znakova.');const mid=crypto.randomUUID(),now=Date.now();const saved=await db.prepare("INSERT INTO preview_booking_messages(id,booking_id,sender_id,body,created_at) SELECT ?,b.id,?,?,? FROM preview_booking_requests b JOIN preview_drafts d ON d.id=b.draft_id WHERE b.id=? AND "+participantFilter+" AND (SELECT count(*) FROM preview_booking_messages m WHERE m.booking_id=b.id)<200 AND (SELECT count(*) FROM preview_booking_messages m WHERE m.booking_id=b.id AND m.sender_id=? AND m.created_at>=?)<12 RETURNING id").bind(mid,user.id,body,now,id,...participantParams(user),user.id,now-60000).first();if(!saved)return fail('Ograničenje testnih poruka: najviše 12 u minuti i 200 po razgovoru.',429);return json({id:saved.id},201)
  }
  if(path==='/api/test-bookings/quote'||path==='/api/test-bookings/request'){if(user.role!=='guest')return fail('Samo testni račun gosta.',403);let x;try{x=bookingInput(b)}catch(err){return fail(err.message)}const digest=await hash(x.code);const d=await db.prepare("SELECT d.id,d.title,d.guests,d.price,EXISTS(SELECT 1 FROM preview_availability v WHERE v.draft_id=d.id AND v.night>=? AND v.night<?) AS busy FROM preview_booking_invites i JOIN preview_drafts d ON d.id=i.draft_id WHERE i.code_hash=?").bind(x.start,x.end,digest).first();
   if(!d)return fail('Testna šifra nije važeća.',404);if(x.guests>d.guests)return fail('Smještaj nema dovoljno mjesta.');const quote={title:d.title,nights:x.nights,nightly_price:d.price,total:d.price*x.nights,commission:0,available:!d.busy};
   if(path.endsWith('/quote'))return json(quote);if(d.busy)return fail('Termin nije dostupan.',409);if(b.expectedTotal!==quote.total)return fail('Cijena se promijenila. Ponovo provjeri dostupnost i cijenu.',409);
   const id=crypto.randomUUID();const saved=await db.prepare("INSERT INTO preview_booking_requests(id,draft_id,guest_id,start_date,end_date,guests,nightly_price,nights,total,status,created_at) SELECT ?,d.id,?,?,?,?,d.price,?,d.price*?,'pending',? FROM preview_booking_invites i JOIN preview_drafts d ON d.id=i.draft_id WHERE i.code_hash=? AND d.guests>=? AND d.price*?=? AND NOT EXISTS(SELECT 1 FROM preview_availability v WHERE v.draft_id=d.id AND v.night>=? AND v.night<?) AND NOT EXISTS(SELECT 1 FROM preview_booking_requests b WHERE b.draft_id=d.id AND b.guest_id=? AND b.start_date=? AND b.end_date=? AND b.status='pending') AND (SELECT count(*) FROM preview_booking_requests b WHERE b.guest_id=? AND b.status='pending')<20 RETURNING id,total,status").bind(id,user.id,x.start,x.end,x.guests,x.nights,x.nights,Date.now(),digest,x.guests,x.nights,b.expectedTotal,x.start,x.end,user.id,x.start,x.end,user.id).first();if(!saved)return fail('Termin, cijena ili zahtjev se promijenio; osvježi provjeru. Najviše 20 aktivnih testnih zahtjeva.',409);return json(saved,201)
  }
  if(user.role!=='host')return fail('Samo račun domaćina.',403);
  if(path==='/api/test-bookings/invite'){if(!validId(b.id))return fail('Neispravan nacrt.');const code=random(),digest=await hash(code);const saved=await db.prepare("INSERT INTO preview_booking_invites(draft_id,code_hash,created_at) SELECT id,?,? FROM preview_drafts WHERE id=? AND owner_id=? ON CONFLICT(draft_id) DO UPDATE SET code_hash=excluded.code_hash,created_at=excluded.created_at RETURNING draft_id").bind(digest,Date.now(),b.id,user.id).first();if(!saved)return fail('Nacrt nije pronađen.',404);return json({code})}
  if(path==='/api/test-bookings/decide'){if(!validId(b.id)||!['accepted','declined'].includes(b.status))return fail('Neispravna odluka.');const row=await db.prepare("SELECT b.id,b.status FROM preview_booking_requests b JOIN preview_drafts d ON d.id=b.draft_id WHERE b.id=? AND d.owner_id=?").bind(b.id,user.id).first();if(!row)return fail('Zahtjev nije pronađen.',404);if(row.status!=='pending')return fail('Zahtjev je već obrađen.',409);
   const result=await db.prepare("UPDATE preview_booking_requests SET status=?,decided_at=? WHERE id=? AND status='pending' AND EXISTS(SELECT 1 FROM preview_drafts d WHERE d.id=preview_booking_requests.draft_id AND d.owner_id=?) AND (?='declined' OR NOT EXISTS(SELECT 1 FROM preview_availability v WHERE v.draft_id=preview_booking_requests.draft_id AND v.night>=preview_booking_requests.start_date AND v.night<preview_booking_requests.end_date)) RETURNING id,status").bind(b.status,Date.now(),b.id,user.id,b.status).first();if(!result)return fail('Termin se preklapa ili je zahtjev već obrađen.',409);return json(result)
  }
  if(path==='/api/ical/import'){const {id,source,ics}=b;if(!validId(id)||!ICAL_SOURCES.includes(source))return fail('Neispravan izvor ili nacrt.');if(!await ownsDraft(db,id,user.id))return fail('Nacrt nije pronađen.',404);let nights;try{nights=parseICal(ics)}catch(err){return fail(err.message)}
   if(nights.length===0&&b.allowEmpty!==true)return fail('Prazan kalendar: potvrdi uklanjanje prethodnih termina tog izvora.');
   await db.batch([db.prepare("DELETE FROM preview_availability WHERE draft_id=? AND source_type='ical' AND source_key=? AND EXISTS(SELECT 1 FROM preview_drafts WHERE id=? AND owner_id=?)").bind(id,source,id,user.id),db.prepare("INSERT INTO preview_availability(draft_id,night,source_type,source_key,created_at) SELECT d.id,j.value,'ical',?,? FROM json_each(?) j JOIN preview_drafts d ON d.id=? AND d.owner_id=?").bind(source,Date.now(),JSON.stringify(nights),id,user.id)]);
   return json({ok:true,nights:nights.length,source})}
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
