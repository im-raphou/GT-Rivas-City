"""Conservative explicit OSM exterior-use correction candidates. Only existing
mapped footprints, exact public way id and near-identical outline. Never export
address/owner tags or geometry from reference beyond existing model footprint."""
import collections,json,math,re,sys
from pathlib import Path
from osgeo import ogr
ROOT=Path(sys.argv[1]).resolve();sys.path.insert(0,str(ROOT/'tools/cartografia'));import inventario_fachadas as inv
D,E=inv.d,inv.e;M=collections.Counter(r[3] for r in D['b']+E['b']);T={};existing=set()
for p in (ROOT/'src/places').glob('*.js'):
 if p.name.startswith(('tonos_cubiertas_','tonos_genericos_','tonos_cuerpos_')):continue
 existing.update(re.findall(r'["\']([0-9]{6,})["\']',p.read_text()))
existing.update(D.get('roofTiers',{}));existing.update(D.get('coreFacade',{}))
lon0,lat0=D['origin'];scale=111320*math.cos(math.radians(lat0));local=lambda a,b:((a-lon0)*scale,(lat0-b)*111132)
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for r in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for x,y,*_ in r:t.AddPoint_2D(x,y)
  t.CloseRings();p.AddGeometry(t)
 return p if p.IsValid() else p.Buffer(0)
bd=json.loads((ROOT/'data/municipal_boundary_209.geojson').read_text())['features'][0]['geometry']['coordinates'];municipal=poly([local(a,b) for a,b,*_ in bd[0]],[[local(a,b) for a,b,*_ in r] for r in bd[1:]])
for src,rows in [('sector',D['b']),('expansion',E['b'])]:
 for r in rows:
  q,h,k,id,profile,floors,*_=r
  if profile!='apartments' or k or id in existing or M[id]!=1 or len(q)<3 or not 30<=inv.area(q)<=350 or h>12:continue
  p=poly(q)
  if p.IsEmpty() or p.GetGeometryName()!='POLYGON' or not municipal.Contains(p.Centroid()):continue
  T[id]=(src,r,p)
if sys.argv[2]=='--ids':
 print(json.dumps(sorted(map(int,T))))
 sys.exit()
raw=json.load(open(sys.argv[2]));roads=[]
for q,w,k,n,*_ in D['r']+E['r']:
 if not n or k not in ('residential','living_street','tertiary','secondary','unclassified','primary'):continue
 for a,b in zip(q,q[1:]):roads.append((n,a,b))
def dist(p,a,b):
 x,y=p;u,v=a;m,n=b;dx=m-u;dy=n-v;z=dx*dx+dy*dy;t=max(0,min(1,((x-u)*dx+(y-v)*dy)/z)) if z else 0;return (x-u-dx*t)**2+(y-v-dy*t)**2
out=[];rej=collections.Counter()
for item in raw['elements']:
 id=str(item['id']);tags=item.get('tags',{});typ=tags.get('building','')
 if id not in T or item.get('type')!='way' or typ not in ('house','detached','semidetached_house','terrace','bungalow'):continue
 src,r,p=T[id];q,h,k,id,profile,floors,*_=r
 if not item.get('geometry'):rej['missing geom']+=1;continue
 g=poly([local(a['lon'],a['lat']) for a in item['geometry']]);
 if g.IsEmpty() or not g.IsValid() or g.GetArea()<1:rej['source invalid']+=1;continue
 a=p.Intersection(g).GetArea();u,v=a/p.GetArea(),a/g.GetArea()
 if min(u,v)<.95:rej['outline mismatch']+=1;continue
 f=tags.get('building:levels','');lv=int(f) if f.isdigit() else None
 if lv and (lv>3 or floors and lv!=floors):rej['conflicting levels']+=1;continue
 if typ=='bungalow' and floors and floors!=1:rej['bungalow conflict']+=1;continue
 x,z=inv.center(q);street=min(roads,key=lambda b:dist((x,z),b[1],b[2]));md=dist((x,z),street[1],street[2])**.5
 if md>55:rej['no named street']+=1;continue
 out.append(dict(id=id,source=src,public_osm_tag=typ,public_osm_levels=lv,old_height=h,old_levels=floors,coverage=round(u,6),reverse=round(v,6),street=street[0],distanceStreet=round(md,2),zone=inv.sector(x,z)))
print('candidate count',len(out),'street counts',collections.Counter(r['street']for r in out),'rejected',rej)
Path(sys.argv[3]).write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
