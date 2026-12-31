"""Resample IGN 2024 MDT50cm cob3 NPC01 at 5m over selected road zone.
No original raster or private/tactical information is exported."""
import json,sys,math,base64,struct
from pathlib import Path
from osgeo import gdal
import numpy as np
R=Path(sys.argv[1]);ref=Path(sys.argv[2]);out=Path(sys.argv[3])
H=json.load(open(R/'data/relief.json'));e,n,ex,nx,ez,nz=H['georef'];origin=H['origin']
x0,z0,x1,z1=2800,125,3075,475;step=5;cols=(x1-x0)//step+1;rows=(z1-z0)//step+1
def en(x,z):return e+x*ex+z*ez,n+x*nx+z*nz
f=ref/'mdt50/MDT50CM-ETRS89-H30-0560-1-8-COB3-V1.tif';d=gdal.Open(str(f));g=d.GetGeoTransform();A=d.ReadAsArray()
def height(x,z):
 X,N=en(x,z);c=int((X-g[0])/.5);r=int((g[3]-N)/.5)
 assert 2<=c<A.shape[1]-2 and 2<=r<A.shape[0]-2
 v=A[r-1:r+2,c-1:c+2];assert np.isfinite(v).all() and (v>-30000).all()
 return float(np.median(v))-origin
h=[round(height(x,z)*100)for z in range(z0,z1+1,step)for x in range(x0,x1+1,step)]
assert min(h)>-32768 and max(h)<32767 and len(h)==cols*rows
result={'x0':x0,'z0':z0,'x1':x1,'z1':z1,'cols':cols,'rows':rows,'step':step,'blend':35,'h':base64.b64encode(struct.pack('<'+'h'*len(h),*h)).decode(),'source':'Obra derivada de MDT50cm-cob3 2022-2025 CC-BY 4.0 scne.es, 0560-1-8 2024 provisional NPC01'}
out.write_text(json.dumps(result,separators=(',',':')))
print('nodes',len(h),'area',(x1-x0)*(z1-z0),'relative elevation',min(h)/100,max(h)/100)
