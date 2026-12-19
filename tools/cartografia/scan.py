import xml.etree.ElementTree as ET,math,re,json,collections
lon,lat=-3.547585,40.35533355
p=lambda a,b: [(float(b)-lon)*111320*math.cos(math.radians(lat)),(lat-float(a))*111132]
categories={'shop':{'vacant','no','yes','mall'},'office':{'no','yes','government','association','political_party'},'amenity':{'cafe','bar','restaurant','pub','ice_cream','fast_food','bank','pharmacy','veterinary','dentist','cinema','doctors','clinic','nightclub','fuel'},'leisure':{'fitness_centre','sports_centre','bowling_alley','escape_game'},'tourism':{'hotel','guest_house'}}
def nkey(el):
 t={k.get('k'):k.get('v') for k in el.findall('tag')};n=t.get('name') or t.get('brand')
 if not n or t.get('disused')=='yes':return
 for k, s in categories.items():
  c=t.get(k)
  if (k in ('shop','office') and c and c not in s) or (k not in ('shop','office') and c in s):return (n,k,c,t)
nodes={}; rows=[]
for _, e in ET.iterparse('../rivas08/plaza.osm',events=['end']):
 if e.tag=='node':
  id=e.attrib['id'];q=p(e.attrib['lat'],e.attrib['lon']);nodes[id]=q
  v=nkey(e)
  if v:rows.append(['n'+id,*v[:3],q,v[3]])
  e.clear()
 elif e.tag=='way':
  id=e.attrib['id'];v=nkey(e)
  if v:
   rr=[nodes[a.attrib['ref']] for a in e.findall('nd') if a.attrib['ref'] in nodes];q=[sum(x[k] for x in rr)/len(rr) for k in (0,1)] if rr else None
   if q:rows.append(['w'+id,*v[:3],q,v[3]])
  e.clear()
def norm(t):return re.sub(r'[^a-z0-9]','',t.casefold())
final=[]
for row in sorted(rows,key=lambda a:a[0][0]!='w'):
 id,name,k,c,(x,z),t=row
 if not (-440<x<2370 and -1450<z<2520):continue
 if t.get('access')=='private': continue
 if any(norm(a[1])==norm(name) and math.hypot(a[4][0]-x,a[4][1]-z)<18 for a in final):continue
 final.append([id,name,k,c,[round(x,2),round(z,2)]])
print(len(final));print(*[a for a in final if math.hypot(*a[4])<400],sep='\n')
from pathlib import Path
Path('mapped_shops.json').write_text(json.dumps(final,ensure_ascii=False,separators=(',',':')))
