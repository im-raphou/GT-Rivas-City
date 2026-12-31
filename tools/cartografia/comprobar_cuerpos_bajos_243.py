import json,sys,zipfile,math,collections
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr
R=Path(sys.argv[1]);sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
D,E=inv.d,inv.e;ids=set(sys.argv[3:]);by={r[3]:r for r in D['b']+E['b'] if r[3] in ids}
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
  def read(n):vs=list(map(float,n.text.split()));return [inv.local(x,y)for x,y in zip(vs[::2],vs[1::2])]
  q=z.find('./{*}exterior/{*}LinearRing/{*}posList')
  if q is not None and q.text:
   a=poly(read(q),[read(h)for h in z.findall('./{*}interior/{*}LinearRing/{*}posList')]);out=a if out is None else out.Union(a)
 return out
pg={i:poly(r[0])for i,r in by.items()}
results={i:[]for i in ids}
with zipfile.ZipFile(sys.argv[2]) as z:
 for typ in ('Building','BuildingPart'):
  name=next(n for n in z.namelist()if n.lower().endswith(typ.lower()+'.gml'))
  with z.open(name) as f:
   for _,o in ET.iterparse(f,events=('end',)):
    k=o.tag.rsplit('}',1)[-1]
    if k==typ:
     g=geom(o)
     if g and g.IsValid() and not g.IsEmpty():
      for i,p in pg.items():
       if not p.Intersects(g):continue
       area=p.Intersection(g).GetArea();rel=area/p.GetArea();rev=area/g.GetArea()
       if rel<.03:continue
       nf=o.findtext('./{*}numberOfFloorsAboveGround','0');results[i].append({'typ':typ,'coverage':round(rel,4),'reverse':round(rev,4),'aboveGround':nf,'use':o.findtext('./{*}currentUse','')if typ=='Building' else ''})
     o.clear()
    elif k=='featureMember':o.clear()
for i,row in by.items():print(i,'model',row[1:],'matches',results[i])
