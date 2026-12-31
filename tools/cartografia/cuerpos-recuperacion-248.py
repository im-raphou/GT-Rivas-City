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
def polys(g):
 if not g or g.IsEmpty():return []
 if g.GetGeometryName()=="POLYGON":return [g]
 return [p for i in range(g.GetGeometryCount())for p in polys(g.GetGeometryRef(i))]
def merge(gs):
 out=None
 for p in gs:out=p.Clone()if out is None else out.Union(p)
 return out
def line_length(g):
 if not g or g.IsEmpty():return 0.
 if g.GetGeometryName() in ('LINESTRING','LINEARRING'):return g.Length()
 return sum(line_length(g.GetGeometryRef(i))for i in range(g.GetGeometryCount()))
def contact(a,b):
 return sum(line_length(a.Boundary().Intersection(p.Boundary())) for p in polys(b))
def rings(g):
 return [[[round(x,5),round(z,5)]for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]]for i in range(g.GetGeometryCount())]
out=[];reject=collections.Counter()
for i,p in enumerate(pg):
 by=parts[i];u=merge(by.values());cov=u.GetArea()/p.GetArea()if u else 0;over=sum(g.GetArea()for g in by.values())/p.GetArea()-cov
 if cov<.95 or over>.003:reject['coverage']+=1;continue
 if p.Difference(u.Buffer(.6,5)).GetArea()>max(.16,p.GetArea()*.0025):reject['nonedge gap']+=1;continue
 if not by or max(by)>8:reject['levels']+=1;continue
 used=None;clean={}
 try:
  for n,g in sorted(by.items(),reverse=True):
   if used is not None:g=g.Difference(used)
   keep=polys(g)
   if not keep:continue
   g=merge(keep);clean[n]=g;used=g if used is None else used.Union(g)
  for gap in polys(p.Difference(used)):
   if gap.GetArea()<1e-8:continue
   # Only tiny edge residuals, documented by high source coverage.
   _,_,n=max((contact(gap,g),-gap.Distance(g),n)for n,g in clean.items());clean[n]=merge(polys(clean[n].Union(gap)))
  vals=[];geoms=[]
  for n,g in sorted(clean.items()):
   for f in polys(g.SimplifyPreserveTopology(.00055)):
    if f.GetArea()<.003:continue
    rr=rings(f);v=poly(rr[0],rr[1:])
    if not v.IsValid() or abs(v.GetArea()-f.GetArea())>.018:raise ValueError('invalid')
    for w in polys(v):
     if w.GetArea()<.003:continue
     vals.append([n,rings(w)]);geoms.append(w.Clone())
  if not vals or len(vals)>20 or sum(len(q)for n,rr in vals for q in rr)>500:reject['complexity']+=1;continue
  u=merge(geoms);err=p.SymmetricDifference(u).GetArea();shared=sum(g.GetArea()for g in geoms)-u.GetArea()
  if err>max(.07,p.GetArea()*.00004)or shared>.025:reject['serialized gap']+=1;continue
 except Exception as e:
  import traceback;traceback.print_exc();reject['invalid']+=1;continue
 out.append({'i':i+1,'center':data[i]['center'],'frame':data[i]['frame'],'area':data[i]['area'],'category':data[i]['category'],'q':data[i]['q'],'parts':vals,'coverage':round(cov,5),'overlap':round(over,5),'difference':round(err,5),'levels':sorted(clean)})
Path(sys.argv[4]).write_text(json.dumps({'records':out,'rejected':dict(reject)},separators=(',',':')));print('geometry candidate',len(out),dict(reject))
