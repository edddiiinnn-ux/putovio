const DIRECTORY_FIELDS='d.osm_id,d.name,d.category,d.locality,d.locality_approx,d.lat,d.lon,d.country,d.source,d.license,d.snapshot';
const DIRECTORY_VISIBLE=" FROM bih_osm_directory d LEFT JOIN bih_directory_visibility v ON v.osm_id=d.osm_id WHERE coalesce(v.hidden,0)=0";
const DIRECTORY_CATEGORIES=new Set(['hotel','motel','guest_house','hostel','apartment','chalet','camp_site','caravan_site','alpine_hut','wilderness_hut']);
const osmId=x=>typeof x==='string'&&/^(node|way|relation)\/[0-9]{1,20}$/.test(x);
async function bihDirectory(req,db,u,path,b=null){
 const isAdmin=path==='/api/bih-directory/admin';
 if(path==='/api/bih-directory/export'){
  const {results}=await db.prepare('SELECT '+DIRECTORY_FIELDS+DIRECTORY_VISIBLE+' ORDER BY d.osm_id').all();
  return json({country:'BA',license:'ODbL-1.0',attribution:'© OpenStreetMap contributors',license_url:'https://www.openstreetmap.org/copyright',source_url:'https://download.geofabrik.de/europe/bosnia-herzegovina/',objects:results},200,{'Content-Disposition':'attachment; filename="putovio-bih-osm-odbl.json"'});
 }
 if(req.method==='GET'||req.method==='HEAD'){
  if(isAdmin){const user=await session(req,db);if(!user?.is_admin)return fail('Samo administrator.',403);
   const {results}=await db.prepare("SELECT r.id,r.osm_id,r.kind,r.note,r.status,r.created_at,r.reviewed_at,a.username,d.name,coalesce(v.hidden,0) AS hidden FROM bih_directory_requests r JOIN bih_osm_directory d ON d.osm_id=r.osm_id JOIN preview_accounts a ON a.id=r.account_id LEFT JOIN bih_directory_visibility v ON v.osm_id=d.osm_id ORDER BY CASE WHEN r.status='pending' THEN 0 ELSE 1 END,r.created_at DESC LIMIT 100").all();
   const stats=await db.prepare("SELECT (SELECT count(*) FROM bih_osm_directory) AS imported,(SELECT count(*) FROM bih_directory_visibility WHERE hidden=1) AS hidden,(SELECT count(*) FROM bih_directory_requests WHERE status='pending') AS pending").first();const hidden=await db.prepare('SELECT d.osm_id,d.name FROM bih_directory_visibility v JOIN bih_osm_directory d ON d.osm_id=v.osm_id WHERE v.hidden=1 ORDER BY d.name LIMIT 100').all();return json({stats,requests:results,hidden:hidden.results});
  }
  const q=(u.searchParams.get('q')||'').trim().slice(0,100),category=u.searchParams.get('category')||'',page=Math.min(1000,Math.max(1,parseInt(u.searchParams.get('page')||'1',10)||1));
  if(category&&!DIRECTORY_CATEGORIES.has(category))return fail('Nepoznata kategorija.');
  const clauses=[],params=[];if(q){clauses.push("(instr(lower(d.name),lower(?))>0 OR instr(lower(d.locality),lower(?))>0)");params.push(q,q)}
  if(category){clauses.push('d.category=?');params.push(category)}
  const where=DIRECTORY_VISIBLE+(clauses.length?' AND '+clauses.join(' AND '):'');
  const total=await db.prepare('SELECT count(*) AS n'+where).bind(...params).first();
  const {results}=await db.prepare('SELECT '+DIRECTORY_FIELDS+where+' ORDER BY d.name COLLATE NOCASE,d.osm_id LIMIT 48 OFFSET ?').bind(...params,(page-1)*48).all();
  return json({objects:results,total:total.n,page,page_size:48,country:'BA',attribution:'© OpenStreetMap contributors',license:'ODbL-1.0'});
 }
 const user=await session(req,db);if(!user)return fail('Prijavi se.',401);
 if(isAdmin){
  if(!user.is_admin)return fail('Samo administrator.',403);
  if(!osmId(b.osm_id)||!['hide','restore','reviewed','rejected'].includes(b.action))return fail('Neispravan zahtjev.');
  if(['hide','restore'].includes(b.action)){
   const row=await db.prepare('SELECT osm_id FROM bih_osm_directory WHERE osm_id=?').bind(b.osm_id).first();if(!row)return fail('Objekat nije pronađen.',404);
   await db.batch([db.prepare('INSERT INTO bih_directory_visibility(osm_id,hidden,updated_at) VALUES(?,?,?) ON CONFLICT(osm_id) DO UPDATE SET hidden=excluded.hidden,updated_at=excluded.updated_at').bind(b.osm_id,b.action==='hide'?1:0,Date.now()),db.prepare('INSERT INTO preview_admin_audit(id,actor_id,target_id,action,created_at) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),user.id,b.osm_id,'directory_'+b.action,Date.now())]);return json({ok:true});
  }
  if(!validId(b.id))return fail('Neispravan zahtjev.');
  const row=await db.prepare("UPDATE bih_directory_requests SET status=?,reviewed_at=? WHERE id=? AND osm_id=? AND status='pending' RETURNING id").bind(b.action,Date.now(),b.id,b.osm_id).first();return row?json({ok:true}):fail('Zahtjev nije pronađen.',404);
 }
 if(!osmId(b.osm_id)||!['claim','correction','removal'].includes(b.kind))return fail('Neispravan zahtjev.');
 if(b.kind==='claim'&&user.role!=='host')return fail('Potreban je račun domaćina.',403);
 const note=typeof b.note==='string'?b.note.trim():'';if(note.length<5||note.length>600)return fail('Unesi obrazloženje od 5 do 600 znakova.');
 if(!await rateLimit(req,db))return fail('Pokušaj kasnije.',429);
 const row=await db.prepare('SELECT d.osm_id'+DIRECTORY_VISIBLE+' AND d.osm_id=?').bind(b.osm_id).first();if(!row)return fail('Objekat nije pronađen.',404);
 const count=await db.prepare("SELECT count(*) AS n FROM bih_directory_requests WHERE account_id=? AND created_at>?").bind(user.id,Date.now()-86400000).first();if(count.n>=10)return fail('Dnevno ograničenje zahtjeva.',429);
 const created=await db.prepare("INSERT OR IGNORE INTO bih_directory_requests(id,osm_id,account_id,kind,note,created_at) VALUES(?,?,?,?,?,?) RETURNING id").bind(crypto.randomUUID(),b.osm_id,user.id,b.kind,note,Date.now()).first();
 return created?json({ok:true,id:created.id},201):fail('Već postoji otvoren zahtjev.',409);
}
