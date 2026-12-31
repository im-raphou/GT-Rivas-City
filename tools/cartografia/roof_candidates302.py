"""Existing mapped exterior roofs, representative color only; avoid prior reviewed ids."""
import json,re,math,sys,collections
from pathlib import Path
from osgeo import ogr
R=Path(sys.argv[1]);F=Path(sys.argv[2]);D=json.load(open(R/'data/sector.json'));E=json.load(open(R/'data/expansion.json'));H=json.load(open(R/'data/relief.json'));e,n,ex,nx,ez,nz=H['georef']
existing=set()
for p in (R/'src/places').glob('*.js'):existing.update(re.findall(r'["\']([0-9]{6,})["\']',p.read_text()))
existing.update(D.get('roofTiers',{}));existing.update(D.get('coreFacade',{}))
lon0,lat0=D['origin'];scale=111320*math.cos(math.radians(lat0));local=lambda a,b:((a-lon0)*scale,(lat0-b)*111132)
def poly(q,holes=()):
 g=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  r=ogr.Geometry(ogr.wkbLinearRing)
  for a,b in xy:r.AddPoint_2D(a,b)
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid()else g.Buffer(0)
bd=json.load(open(R/'data/municipal_boundary_209.geojson'))['features'][0]['geometry']['coordinates'];municipal=poly([local(a,b)for a,b,*_ in bd[0]],[[local(a,b)for a,b,*_ in r]for r in bd[1:]])
frames={p.stem for p in (F/'ortos').glob('*.jpg')};out=collections.defaultdict(list);nrows=D['b']+E['b'];cnt=collections.Counter(r[3]for r in nrows)
for i,r in enumerate(nrows):
 q,h,k,id,profile,floors,*_=r
 if id in existing or cnt[id]!=1 or k or profile not in ('house','apartments','terrace') or len(q)<3:continue
 g=poly(q);area=g.GetArea()
 if not g.IsValid()or g.IsEmpty()or not 45<=area<=2500 or not municipal.Contains(g.Centroid())or g.Intersection(municipal).GetArea()/area<.99:continue
 x,z=g.Centroid().GetPoint_2D();X,Y=e+x*ex+z*ez,n+x*nx+z*nz;frame=f'{math.floor(X/600)*600}-{math.floor(Y/600)*600}'
 if frame in frames:out[frame].append([i<len(D['b']),id,q,h,profile,floors,round(area,2)])
(F/'genericRoofRows302.json').write_text(json.dumps(out,separators=(',',':')));print('generic candidate footprint count',sum(map(len,out.values())),len(out))
