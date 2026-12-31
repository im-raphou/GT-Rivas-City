"""Restrict a tone candidate to modeled municipal exterior residential form.
Do not infer any use from unrelated private data."""
import json,sys,math,collections
from pathlib import Path
from osgeo import ogr
R=Path(sys.argv[1]);D=json.load(open(R/'data/sector.json'));E=json.load(open(R/'data/expansion.json'))
lon0,lat0=D['origin'];scale=111320*math.cos(math.radians(lat0));local=lambda a,b:((a-lon0)*scale,(lat0-b)*111132)
def poly(q,holes=()):
 g=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  r=ogr.Geometry(ogr.wkbLinearRing)
  for a,b in xy:r.AddPoint_2D(a,b)
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid()else g.Buffer(0)
bd=json.load(open(R/'data/municipal_boundary_209.geojson'))['features'][0]['geometry']['coordinates']
municipal=poly([local(a,b)for a,b,*_ in bd[0]],[[local(a,b)for a,b,*_ in r]for r in bd[1:]])
buildings={r[3]:r for r in D['b']+E['b']};raw=json.load(open(sys.argv[2]));tags={str(r['id']):r['tags']for r in json.load(open(sys.argv[3]))['elements']}
ok=[];rej=collections.Counter()
for a in raw['audit']:
 id=a['id'];q,h,k,i,profile,floors,*_=buildings[id];g=poly(q)
 if not g.IsValid()or g.IsEmpty()or not municipal.Contains(g.Centroid())or g.Intersection(municipal).GetArea()/g.GetArea()<.97:rej['outside/invalid']+=1;continue
 b=tags.get(id,{}).get('building','')
 if b and b not in ('yes','residential','house','apartments','detached','semidetached_house','terrace','bungalow','villa','dormitory'):rej['nonresidential tag']+=1;continue
 if a['zone']=='454200-4465800':rej['industrial frame deferred']+=1;continue
 ok.append(a)
print('accepted',len(ok),collections.Counter(x['tone']for x in ok),'rejected',rej)
raw['audit']=ok;raw['tones']={a['id']:a['tone']for a in ok};raw['frames']={k:v for k,v in raw['frames'].items()if any(a['zone']==k for a in ok)}
json.dump(raw,open(sys.argv[4],'w'),separators=(',',':'))
