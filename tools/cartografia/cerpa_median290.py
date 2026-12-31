"""Photo-confirmed central median, no new driveway or parking count.
PNOA frame 454800-4469400, crop x711 y1159, enlarged 2x; local mapping 0.25m/px.
The hand traced outline and crown radii are representative, not survey-grade."""
import json,sys
from pathlib import Path
from osgeo import ogr
R,F=map(Path,sys.argv[1:]);e,n,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef'];det=ex*nz-ez*nx
p=F/'parking290_confirmed.json';data=json.loads(p.read_text());a=next(o for o in data if o['id']==958304667);assert 'median'not in a;E,N=map(int,a['frame'].split('-'))
def local(u,v):
 A=E-30+(u/2+711)/2-e; B=N+630-(v/2+1159)/2-n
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
outline=[(88,116),(111,104),(169,99),(228,85),(294,78),(345,77),(390,74),(406,91),(395,110),(345,111),(286,118),(229,126),(167,136),(100,141)]
M=poly([[local(*q)for q in outline]]);assert M.IsValid();parking=[];median=[]
for rr in a['pieces']:
 g=poly(rr)
 for q in members(g.Intersection(M)):
  if q.GetArea()>2:median.append(rings(q))
 for q in members(g.Difference(M)):
  if q.GetArea()>8:parking.append(rings(q))
a['pieces']=parking;a['median']=median;a['area']=sum(poly(q).GetArea()for q in parking)
# Dark crowns or trunk/crown points visible on the actual central strip.
points=[(99,126,1.3),(143,120,1.25),(169,102,1.35),(196,107,1.15),(219,92,1.15),(249,110,1.25),(269,87,1.2),(297,103,1.3),(320,82,1.15),(345,95,1.2),(371,95,1.15)]
a['crowns']=[[round(x,4),round(z,4),r,0]for u,v,r in points for x,z in [local(u,v)]];a['photoReview']+='; central tan median and 11 visible representative tree centres traced; source mask prevents asphalt overlap.'
p.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')));print('CERPA parking',a['area'],'median',sum(poly(q).GetArea()for q in median),'crowns',len(a['crowns']))
