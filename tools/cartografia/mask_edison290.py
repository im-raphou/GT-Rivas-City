"""Conservative photo-reviewed exclusions at Thomas Edison, no structure modeling.
Pixel boxes are on the PNOA review mosaic crop (l=812,t=1179, 0.5 m/px).
They cover visible small rooftop/utility forms and uncertain pavement islands."""
import json,sys
from pathlib import Path
from osgeo import ogr
from math import hypot
R,F=map(Path,sys.argv[1:]);e,n,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef'];det=ex*nz-ez*nx
p=F/'parking290_confirmed.json';data=json.loads(p.read_text());a=data[0];assert a['id']==189184507;E,N=map(int,a['frame'].split('-'))
def local(u,v):
 A=E-30+(u+812)/2-e; B=N+630-(v+1179-1200)/2-n
 return [(A*nz-B*ez)/det,(B*ex-A*nx)/det]
def poly(rings):
 p=ogr.Geometry(ogr.wkbPolygon)
 for ring in rings:
  q=ogr.Geometry(ogr.wkbLinearRing)
  for x,z,*_ in ring:q.AddPoint_2D(x,z)
  q.CloseRings();p.AddGeometry(q)
 return p if p.IsValid() else p.Buffer(0)
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryCount():
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def rings(g):return [[[round(x,4),round(z,4)]for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]]for i in range(g.GetGeometryCount())]
boxes=[(399,123,427,156),(437,244,468,279),(533,212,566,245),(328,269,364,300),(301,150,332,184),(498,97,521,124)]
mask=[poly([[local(l,t),local(r,t),local(r,b),local(l,b)]])for l,t,r,b in boxes]
out=[]
for rr in a['pieces']:
 g=poly(rr)
 for m in mask:
  if g.Intersects(m):g=g.Difference(m)
 for q in members(g):
  if q.GetArea()>40 and q.Buffer(-1).GetArea()>12:out.append(rings(q))
a['photoExclusions']=[rings(m)[0]for m in mask];a['pieces']=out;a['area']=sum(poly(q).GetArea()for q in out);a['photoReview']+='; adjacent PNOA frames complete mosaic, six uncertain/roof elements excluded.'
p.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')));print('Edison after photo exclusion',a['area'],len(out),'total',sum(o['area']for o in data))
