"""Representative heights from official IGN normalized surface (2.5 m, integer).
Only unambiguous building-part exterior, interior raster cells, robust dispersion.
No raw raster or personal information written to release."""
import json,sys,math
from pathlib import Path
from osgeo import ogr,gdal
import numpy as np
R,F=map(Path,sys.argv[1:]);d=json.load(open(F/'design286.json'));e,n,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef'];
def en(pt):x,z=pt;return e+x*ex+z*ez,n+x*nx+z*nz
def poly(q):
 p=ogr.Geometry(ogr.wkbPolygon);t=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in map(en,q):t.AddPoint_2D(x,z)
 t.CloseRings();p.AddGeometry(t);return p
for r in d:
 p=poly(r['q']);inside=p.Buffer(-2.2);f=F/'mds'/f"{r['frame']}.tif";r['mds']=None
 if not f.exists()or inside.IsEmpty():continue
 ds=gdal.Open(str(f));m=ds.ReadAsArray();x,dx,_,y,_,dy=ds.GetGeoTransform();assert dx==2.5 and dy==-2.5
 l,rr,t,b=inside.GetEnvelope();vals=[]
 for i in range(max(0,int((y-b)/-dy)-1),min(m.shape[0],int((y-t)/-dy)+2)):
  for j in range(max(0,int((l-x)/dx)-1),min(m.shape[1],int((rr-x)/dx)+2)):
   a,b=x+(j+.5)*dx,y+(i+.5)*dy;pt=ogr.Geometry(ogr.wkbPoint);pt.AddPoint_2D(a,b)
   if inside.Contains(pt):vals.append(float(m[i,j]))
 if not vals:continue
 v=np.array(vals);q=np.percentile(v,[10,20,50,80,90]);valid=bool(len(v)>=12 and (v>=2).mean()>=.90 and 2.5<=q[2]<=22 and q[4]-q[0]<=2.5 and q[3]-q[1]<=2)
 r['mds']={'samples':len(vals),'p10':float(q[0]),'p20':float(q[1]),'median':float(q[2]),'p80':float(q[3]),'p90':float(q[4]),'fractionElevated':float((v>=2).mean()),'valid':valid,'source':'IGN normalized MDS E2.5 WCS, integer sample heights; historical, coarse and approximate.'}
 print(r['id'],r['oldHeight'],r['mds'],flush=True)
(F/'mds286.json').write_text(json.dumps(d,separators=(',',':')))
