import json,math,re,unicodedata,collections,pathlib
def features(f): return json.load(open(f+'.json'))['features']
def polygons(g): return [g['coordinates']] if g['type']=='Polygon' else g['coordinates'] if g['type']=='MultiPolygon' else []
def inring(p,r):
 x,y=p; hit=False
 for (a,b),(c,d) in zip(r,r[1:]+r[:1]):
  if ((b>y)!=(d>y)) and x<(c-a)*(y-b)/(d-b)+a:hit=not hit
 return hit
def inside(p,poly): return any(inring(p,r[0]) and not any(inring(p,h) for h in r[1:]) for r in poly)
def dist(a,b): return math.hypot((a[0]-b[0])*math.cos(math.radians((a[1]+b[1])/2)),a[1]-b[1])*111000
def norm(n): return re.sub(r'[^\w]+','',unicodedata.normalize('NFKD',n.casefold()))
allpoly=features('polygons'); b=next(f for f in allpoly if f['properties'].get('osm_id')=='2528142'); bound=polygons(b['geometry']); print('country polygon rings:',len(bound),sum(len(r[0]) for r in bound))
places=[(f['geometry']['coordinates'][:2],f['properties']['name'],f['properties']['place']) for f in features('places') if f.get('geometry')]
rows=[]; skip=collections.Counter()
for f in features('points')+allpoly:
 p=f['properties']; g=f.get('geometry'); name=str(p.get('name') or '').strip(); kind=p.get('tourism')
 if not kind or not g:continue
 if not name or len(name)>180 or '@' in name or re.search(r'\+?\d[\d .()/+-]{7,}\d',name):skip['name']+=1;continue
 if g['type']=='Point': xy=g['coordinates'][:2]; ident='node/'+p['osm_id']
 else:
  pp=polygons(g)
  if not pp:continue
  ring=max((x[0] for x in pp),key=len); xy=[sum(x[i] for x in ring[:-1])/max(1,len(ring)-1) for i in (0,1)]
  if not inside(xy,pp):xy=ring[0][:2]
  ident=('way/'+p['osm_way_id']) if p.get('osm_way_id') else ('relation/'+p['osm_id'])
 if not inside(xy,bound) or p.get('addr_country','BA').upper() not in ['BA','BIH','BOSNIA AND HERZEGOVINA','BOSNA I HERCEGOVINA','']:skip['outside']+=1;continue
 if any(norm(name)==norm(r['name']) and dist(xy,[r['lon'],r['lat']])<150 for r in rows):skip['duplicate']+=1;continue
 city=p.get('addr_city') or p.get('addr_place') or ''
 # Only an explicitly tagged locality; otherwise leave unknown rather than invent the address.
 city=str(city).strip()[:120]
 if '@' in city or re.search(r'\d{6,}',city):city=''
 if not city:
  nearby=min(places,key=lambda pl:dist(xy,pl[0]))
  if dist(xy,nearby[0])<=5000 and inside(nearby[0],bound):
   city=nearby[1][:120]; approx=1
  else:approx=0
 else:approx=0
 rows.append(dict(osm_id=ident,name=name,category=kind,locality=city,locality_approx=approx,lat=round(xy[1],5),lon=round(xy[0],5)))
rows.sort(key=lambda r:(r['name'].casefold(),r['osm_id']))
meta=dict(country='BA',source='https://download.geofabrik.de/europe/bosnia-herzegovina/',snapshot='2026-12-30',license='ODbL-1.0',attribution='© OpenStreetMap contributors',license_url='https://www.openstreetmap.org/copyright',objects=rows)
pathlib.Path('bih-directory-data.json').write_text(json.dumps(meta,ensure_ascii=False,separators=(',',':'))+'\n')
print('rows',len(rows),'removed',skip,'categories',collections.Counter(r['category'] for r in rows),'localities',sum(bool(r['locality']) for r in rows))
