import json,sys,collections
from pathlib import Path
from osgeo import ogr,gdal
import numpy as np
R,F=map(Path,sys.argv[1:]);e,n,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef'];a=json.load(open(F/'direct296_named.json'))
def en(p):x,z=p;return e+x*ex+z*ez,n+x*nx+z*nz
def poly(qs):
 p=ogr.Geometry(ogr.wkbPolygon)
 for pts in qs:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for x,y in map(en,pts):t.AddPoint_2D(x,y)
  t.CloseRings();p.AddGeometry(t)
 return p if p.IsValid()else p.Buffer(0)
for r in a:
 ds=gdal.Open(str(F/'mds'/f"{r['frame']}.tif"));m=ds.ReadAsArray();x,dx,_,y,_,dy=ds.GetGeoTransform();by={}
 for l,rr in r['parts']:
  p=poly(rr);by[l]=p if l not in by else by[l].Union(p)
 q={}
 for l,p in by.items():
  p=p.Buffer(-.9);v=[]
  if not p.IsEmpty():
   L,R,T,B=p.GetEnvelope()
   for i in range(max(0,int((y-B)/-dy)-1),min(m.shape[0],int((y-T)/-dy)+2)):
    for j in range(max(0,int((L-x)/dx)-1),min(m.shape[1],int((R-x)/dx)+2)):
     pt=ogr.Geometry(ogr.wkbPoint);pt.AddPoint_2D(x+(j+.5)*dx,y+(i+.5)*dy)
     if p.Contains(pt)and m[i,j]>=0:v.append(float(m[i,j]))
  q[l]={'samples':len(v),'p10medianp90':np.percentile(v,[10,50,90]).tolist()if v else None}
 r['mdsByLevels']=q;print(r['id'],q)
(F/'direct296_mds.json').write_text(json.dumps(a,ensure_ascii=False,separators=(',',':')))
