"""Conservative residential exterior height candidates: public BU parent/parts
and IGN MDSn E2.5. No names, addresses, catastral IDs or owner data emitted.
Requires one residential parent, dominant source roof level, robust heights,
no competing footprint. PNOA visual check required before applying."""
import json,re,math,sys,collections,zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr,gdal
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
lon,lat=D['origin'];scale=111320*math.cos(math.radians(lat));boundary=json.load(open(R/'data/municipal_boundary_209.geojson'))['features'][0]['geometry']['coordinates'];local=lambda x,y:en([(x-lon)*scale,(lat-y)*111132]);municipal=poly([local(x,y)for x,y,*_ in boundary[0]],[[local(x,y)for x,y,*_ in rr]for rr in boundary[1:]])
frames={p.stem for p in (F/'ortos').glob('*.jpg')};wanted={r["id"]:r for r in json.load(open(F/"genericTones302.json"))["audit"]};grid=collections.defaultdict(list);allp={};rej=collections.Counter();target={};tgrid=collections.defaultdict(list)
for i,r in enumerate(rows):
 q,h,k,id,profile,floors,*_=r
 if len(q)<3 or profile=='canopy':continue
 p=poly([en(a)for a in q]);
 if p.IsEmpty()or not p.IsValid()or p.GetGeometryName()!='POLYGON':continue
 allp[i]=p
 for c in cells(p):grid[c].append(i)
 if id not in wanted or wanted[id]['zone']=='454200-4465800':continue
 X,Y=en(inv.center(q));frame=f'{math.floor(X/600)*600}-{math.floor(Y/600)*600}'
 if frame not in frames:continue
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
    if g and g.IsValid()and not g.IsEmpty():
     for i in {i for c in cells(g)for i in tgrid.get(c,[])}:
      p=target[i][1]
      if not g.Intersects(p):continue
      ar=g.Intersection(p).GetArea();cov,rev=ar/p.GetArea(),ar/g.GetArea()
      if cov<.04:continue
      hits[i]+=1
      if cov>=.96 and rev>=.96 and o.findtext('./{*}currentUse','')=='1_residential':matches[i].append((o.findtext('./{*}inspireId/{*}Identifier/{*}localId',''),cov,rev))
    o.clear()
   elif k=='featureMember':o.clear()
 good={v[0][0]:(i,v[0][1],v[0][2])for i,v in matches.items()if hits[i]==1 and len(v)==1}
out=[]
for _,(i,cov,rev) in good.items():
 row,p,frame=target[i];r=wanted[row[3]];out.append(dict(r,coverageBU=round(cov,4),reverseBU=round(rev,4),footprint=row[0]))
print('strict Catastro residential',len(out),collections.Counter(r['tone'] for r in out))
(F/'genericRoofVerified302.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
