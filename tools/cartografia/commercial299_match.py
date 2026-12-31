"""Conservative public roof material survey, no occupancy/owner/access data.
Only unique matched residential footprints and visibly consistent PNOA roof tones.
No imagery distributed. No geometry, height, parcel, or collision changes.
"""
import json,re,math,sys,collections,zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
R,F=map(Path,sys.argv[1:]);sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
D,E=inv.d,inv.e;rows=D['b']+E['b'];cnt=collections.Counter(r[3]for r in rows);existing=set()
for p in (R/'src/places').glob('*.js'):existing.update(re.findall(r'["\']([0-9]{6,})["\']',p.read_text()))
existing.update(D.get('roofTiers',{}));existing.update(D.get('coreFacade',{}));e,n,ex,nx,ez,nz=inv.relief['georef']
def en(p):x,z=p;return e+x*ex+z*ez,n+x*nx+z*nz
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for rr in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for x,z,*_ in rr:t.AddPoint_2D(x,z)
  t.CloseRings();p.AddGeometry(t)
 return p if p.IsValid()else p.Buffer(0)
def geom(o):
 g=None
 for p in o.findall('.//{*}PolygonPatch'):
  def read(n):a=list(map(float,n.text.split()));return list(zip(a[::2],a[1::2]))
  q=p.find('./{*}exterior/{*}LinearRing/{*}posList')
  if q is not None and q.text:
   a=poly(read(q),[read(h)for h in p.findall('./{*}interior/{*}LinearRing/{*}posList')]);g=a if g is None else g.Union(a)
 return g
def cells(g):
 l,r,t,b=g.GetEnvelope();return[(x,y)for x in range(math.floor(l/48),math.floor(r/48)+1)for y in range(math.floor(t/48),math.floor(b/48)+1)]
lon,lat=D['origin'];scale=111320*math.cos(math.radians(lat));boundary=json.load(open(R/'data/municipal_boundary_209.geojson'))['features'][0]['geometry']['coordinates'];local=lambda x,y:en([(x-lon)*scale,(lat-y)*111132]);municipal=poly([local(x,y)for x,y,*_ in boundary[0]],[[local(x,y)for x,y,*_ in q]for q in boundary[1:]])
# Public trade POIs contained in one building. Parent must match closely,
# and the mapped building cannot already carry the earlier signage.
shops=json.load(open(R/'data/mapped_shops.json'));previous=json.load(open(R/'inventario/ROTULOS-OSM-v211.json'))['labels'];prev={r['building']for r in previous}
grid=collections.defaultdict(list);allp={};rej=collections.Counter();target={};tgrid=collections.defaultdict(list)
for i,r in enumerate(rows):
 q,h,k,id,profile,floors,*_=r
 if len(q)<3 or profile=='canopy' or cnt[id]!=1:continue
 p=poly([en(a)for a in q])
 if p.IsEmpty()or not p.IsValid()or p.GetGeometryName()!='POLYGON':continue
 allp[i]=p
 for c in cells(p):grid[c].append(i)
poi_by=collections.defaultdict(set)
for poi,name,cat,kind,(x,z) in shops:
 if not (cat=='shop' or cat=='amenity' and kind in ('restaurant','fast_food','cafe','bar','ice_cream')) or not name.strip():continue
 X,Y=en((x,z));pt=ogr.Geometry(ogr.wkbPoint);pt.AddPoint_2D(X,Y)
 match=[i for i in grid.get((math.floor(X/48),math.floor(Y/48)),[]) if allp[i].Contains(pt)]
 if len(match)==1:poi_by[match[0]].add(name.casefold())
for i,names in poi_by.items():
 r=rows[i];q,h,k,id,profile,floors,*_=r;p=allp[i]
 if len(names)!=1 or id in prev or k or not 50<=p.GetArea()<=3600 or not municipal.Contains(p.Centroid()):continue
 X,Y=en(inv.center(q));frame=f'{math.floor(X/600)*600}-{math.floor(Y/600)*600}'
 target[i]=(r,p,frame)
for i,(r,p,f)in list(target.items()):
 if any(j!=i and p.Intersects(allp[j])and p.Intersection(allp[j]).GetArea()>1 for j in {j for c in cells(p)for j in grid[c]}):rej['overlap']+=1;target.pop(i);continue
 for c in cells(p):tgrid[c].append(i)
print('targets',len(target),flush=True);matches=collections.defaultdict(list);hits=collections.Counter()
with zipfile.ZipFile(F.parent/'ref292/BU28123.zip')as z:
 with z.open(next(n for n in z.namelist()if n.endswith('building.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    g=geom(o)
    if g and g.IsValid()and not g.IsEmpty() and g.GetGeometryName()=='POLYGON' and g.GetGeometryCount()==1:
     for i in {i for c in cells(g)for i in tgrid.get(c,())}:
      r,p,frame=target[i];ar=g.Intersection(p).GetArea();cov,rev=ar/p.GetArea(),ar/g.GetArea()
      if cov<.04:continue
      hits[i]+=1
      if cov>=.93 and rev>=.93 and o.findtext('./{*}currentUse','').split('_')[0] in ('2','3','4'):matches[i].append((g.Clone(),cov,rev,o.findtext('./{*}currentUse','')))
    o.clear()
   elif k=='featureMember':o.clear()
o=[]
for i,v in matches.items():
 if hits[i]!=1 or len(v)!=1:continue
 g,cov,rev,use=v[0];r,p,frame=target[i];q,h,k,id,profile,floors,*_=r
 parent=[[round(x,3),round(z,3)]for x,z in [inv.local(X,Y)for X,Y,*_ in g.GetGeometryRef(0).GetPoints()[:-1]]]
 o.append({'id':id,'source':'sector','frame':frame,'profile':profile,'q':q,'parent':parent,'area':p.GetArea(),'parentMatch':cov,'reverse':rev,'use':use,'name':next(iter(poi_by[i]))})
print('review',len(o));(F/'commercial299_strong.json').write_text(json.dumps(o,ensure_ascii=False))
