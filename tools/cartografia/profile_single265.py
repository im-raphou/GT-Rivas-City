"""Public DGC above-ground levels on currently unadjusted exterior building
footprints. Require single layer, near-complete coverage, no neighbors.
Use only residential parent/building part geometry; no owner/address data."""
import json,re,math,sys,collections,zipfile
from pathlib import Path
from osgeo import ogr
from xml.etree import ElementTree as ET
R=Path(sys.argv[1]);sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.d,inv.e;rows=D['b']+E['b'];cnt=collections.Counter(r[3]for r in rows);existing=set()
for f in (R/'src/places').glob('*.js'):existing.update(re.findall(r'["\']([0-9]{6,})["\']',f.read_text()))
existing.update(D.get('roofTiers',{}));existing.update(D.get('coreFacade',{}))
orE,orN,ex,nx,ez,nz=inv.relief['georef']
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for a,b,*_ in xy:t.AddPoint_2D(a,b)
  t.CloseRings();p.AddGeometry(t)
 return p if p.IsValid()else p.Buffer(0)
def geom(o):
 out=None
 for z in o.findall('.//{*}PolygonPatch'):
  def read(n):
   a=list(map(float,n.text.split()));return [inv.local(x,y)for x,y in zip(a[::2],a[1::2])]
  q=z.find('./{*}exterior/{*}LinearRing/{*}posList')
  if q is not None and q.text:
   a=poly(read(q),[read(h)for h in z.findall('./{*}interior/{*}LinearRing/{*}posList')]);out=a if out is None else out.Union(a)
 return out
def cells(g):
 l,r,t,b=g.GetEnvelope();return[(x,z)for x in range(math.floor(l/45),math.floor(r/45)+1)for z in range(math.floor(t/45),math.floor(b/45)+1)]
lon0,lat0=D['origin'];scale=111320*math.cos(math.radians(lat0));local=lambda a,b:((a-lon0)*scale,(lat0-b)*111132)
bd=json.loads((R/'data/municipal_boundary_209.geojson').read_text())['features'][0]['geometry']['coordinates'];municipal=poly([local(a,b)for a,b,*_ in bd[0]],[[local(a,b)for a,b,*_ in rr]for rr in bd[1:]])

selected=json.load(open(sys.argv[3]));ids={a['id']for a in selected['audit']if a['profile']=='apartments'};target={id:poly(q)for q,h,k,id,profile,floors,*_ in rows if id in ids and cnt[id]==1}
matches=collections.defaultdict(list);hits=collections.Counter();gidx=collections.defaultdict(list)
for id,p in target.items():
 for c in cells(p):gidx[c].append(id)
with zipfile.ZipFile(sys.argv[2])as z:
 with z.open(next(n for n in z.namelist()if n.endswith('building.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    g=geom(o)
    if g and not g.IsEmpty()and g.IsValid():
     for id in {j for c in cells(g)for j in gidx.get(c,[])}:
      p=target[id]
      if not g.Intersects(p):continue
      area=g.Intersection(p).GetArea();cov=area/p.GetArea();rev=area/g.GetArea()
      if cov<.04:continue
      hits[id]+=1
      if cov>=.93 and rev>=.93 and o.findtext('./{*}currentUse','')=='1_residential' and o.findtext('./{*}numberOfDwellings','0')=='1' and p.GetArea()<=320:
       matches[id].append({'id':id,'coverage':round(cov,6),'reverse':round(rev,6),'profile':'house'})
    o.clear()
   elif k=='featureMember':o.clear()
out=[v[0]for id,v in matches.items()if hits[id]==1 and len(v)==1]
print('strict exterior single-dwelling candidates',len(out),out)
Path(sys.argv[4]).write_text(json.dumps(out,separators=(',',':')))
