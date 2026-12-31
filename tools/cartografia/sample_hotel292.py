import json,sys,itertools,math
from pathlib import Path
from osgeo import ogr,gdal
import numpy as np
R,F=map(Path,sys.argv[1:]);a=json.load(open(F/'hotel292_data.json'))[0];e,n,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef'];ds=gdal.Open(str(F/'mds292.tif'));m=ds.ReadAsArray();x,dx,_,y,_,dy=ds.GetGeoTransform();assert dx==2.5 and dy==-2.5
print('gt',ds.GetGeoTransform())
def en(p):u,v=p;return e+u*ex+v*ez,n+u*nx+v*nz
def poly(qs,utm=False):
 p=ogr.Geometry(ogr.wkbPolygon)
 for pts in qs:
  ring=ogr.Geometry(ogr.wkbLinearRing)
  for X,Z in map(en,pts)if utm else pts:ring.AddPoint_2D(X,Z)
  ring.CloseRings();p.AddGeometry(ring)
 return p
q=poly([a['old'][0]]);p0=[];u=None;out=[]
for j,(l,rr)in enumerate(a['parts']):
 g=poly(rr);p0.append(g);u=g if u is None else u.Union(g);p=poly(rr,True).Buffer(-1.25);vals=[]
 if not p.IsEmpty():
  L,R,T,B=p.GetEnvelope()
  for i in range(max(0,int((y-B)/-dy)-1),min(m.shape[0],int((y-T)/-dy)+2)):
   for k in range(max(0,int((L-x)/dx)-1),min(m.shape[1],int((R-x)/dx)+2)):
    pt=ogr.Geometry(ogr.wkbPoint);pt.AddPoint_2D(x+(k+.5)*dx,y+(i+.5)*dy)
    if p.Contains(pt)and m[i,k]>=0:vals.append(float(m[i,k]))
 rec={'index':j,'levels':l,'area':g.GetArea(),'samples':len(vals),'p10medianp90':np.percentile(vals,[10,50,90]).tolist()if vals else None};out.append(rec);print(rec)
remaining=q.Difference(u)
def mem(g):
 if g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 else:
  for i in range(g.GetGeometryCount()):yield from mem(g.GetGeometryRef(i))
for i,r in enumerate(mem(remaining)):
 if r.GetArea()<.001:continue
 lengths=[round(r.Boundary().Intersection(p.Boundary()).Length(),4)for p in p0];print('residual',i,round(r.GetArea(),4),'contact',lengths,'inradius>1',r.Buffer(-1).GetArea())
(F/'hotel292_mds.json').write_text(json.dumps(out,indent=2))
