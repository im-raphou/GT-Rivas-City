"""Read-only Catastro part counts/geometry coverage for missing-mass candidates.
No cadastral IDs, addresses, owner records or private attributes emitted."""
import json,sys,math,zipfile,collections
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr
sys.path.insert(0,str(Path(sys.argv[1])/'tools/cartografia'));import inventario_fachadas as inv
data=json.load(open(sys.argv[3]))
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  a=ogr.Geometry(ogr.wkbLinearRing)
  for v in xy:a.AddPoint_2D(*v)
  a.CloseRings();p.AddGeometry(a)
 return p if p.IsValid() else p.Buffer(0)
def geom(o):
 out=None
 for z in o.findall('.//{*}PolygonPatch'):
  def read(n):
   vs=list(map(float,n.text.split()));return [inv.local(x,y)for x,y in zip(vs[::2],vs[1::2])]
  q=z.find('./{*}exterior/{*}LinearRing/{*}posList')
  if q is not None and q.text:
   a=poly(read(q),[read(h)for h in z.findall('./{*}interior/{*}LinearRing/{*}posList')]);out=a if out is None else out.Union(a)
 return out
def cells(g):
 a,c,b,d=g.GetEnvelope();return[(x,z)for x in range(math.floor(a/45),math.floor(c/45)+1)for z in range(math.floor(b/45),math.floor(d/45)+1)]
pg=[poly(a['q'])for a in data];grid=collections.defaultdict(list)
for i,g in enumerate(pg):
 for c in cells(g):grid[c].append(i)
parts=[{}for _ in pg];reverse=[[]for _ in pg]
with zipfile.ZipFile(sys.argv[2]) as z:
 with z.open(next(n for n in z.namelist()if n.lower().endswith('buildingpart.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    nf=o.findtext('./{*}numberOfFloorsAboveGround','0')
    if nf.isdigit() and 0<int(nf)<=16:
     g=geom(o)
     if g and g.IsValid() and not g.IsEmpty():
      for i in {v for c in cells(g)for v in grid.get(c,[])}:
       p=pg[i]
       if p.Intersects(g):
        a=p.Intersection(g)
        if a.GetArea()>.12:
         n=int(nf);parts[i][n]=parts[i][n].Union(a)if n in parts[i]else a;reverse[i].append([n,round(a.GetArea()/g.GetArea(),4)])
    o.clear()
   elif k=='featureMember':o.clear()
out=[]
for i,p in enumerate(pg):
 by=parts[i];u=None
 for g in by.values():u=g if u is None else u.Union(g)
 cov=u.GetArea()/p.GetArea()if u else 0;over=sum(g.GetArea()for g in by.values())/p.GetArea()-cov
 out.append({'i':i+1,'center':data[i]['center'],'frame':data[i]['frame'],'area':data[i]['area'],'levels':{n:round(g.GetArea()/p.GetArea(),5)for n,g in by.items()},'coverage':round(cov,5),'overlap':round(over,5),'reciprocal':reverse[i]})
Path(sys.argv[4]).write_text(json.dumps(out,indent=2));print('coverage >=0.95 and overlap <=0.003:',sum(a['coverage']>=.95 and a['overlap']<=.003 for a in out),'single level',sum(a['coverage']>=.95 and a['overlap']<=.003 and len(a['levels'])==1 for a in out))
