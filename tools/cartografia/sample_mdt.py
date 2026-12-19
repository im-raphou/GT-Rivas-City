# Convert official IGN MDT05 sample heights to the same local coordinates as OSM.
# /usr/bin/python3 with GDAL/NumPy
from osgeo import gdal,osr
from pathlib import Path
import math,json,numpy as np
LAT,LON=40.35533355,-3.547585
src=gdal.Open('mdt05.tif');assert src
to=osr.SpatialReference();to.ImportFromEPSG(25830);to.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
fr=osr.SpatialReference();fr.ImportFromEPSG(4326);fr.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
tr=osr.CoordinateTransformation(fr,to)
def utm(x,z): return tr.TransformPoint(LON+x/(111320*math.cos(math.radians(LAT))),LAT-z/111132)[:2]
raw=src.ReadAsArray().astype(float);nodata=src.GetRasterBand(1).GetNoDataValue()
gt=src.GetGeoTransform()
def h(x,z):
 e,n=utm(x,z); a=(e-gt[0])/gt[1]-.5;b=(n-gt[3])/gt[5]-.5
 i,j=math.floor(a),math.floor(b);u,v=a-i,b-j
 q=raw[j:j+2,i:i+2];assert q.shape==(2,2) and (q>450).all() and (q<900).all()
 return (q[0,0]*(1-u)+q[0,1]*u)*(1-v)+(q[1,0]*(1-u)+q[1,1]*u)*v
x0,z0,x1,z1,step=-605,-1560,2480,2665,5
aa=np.array([[h(x,z) for x in range(x0,x1+1,step)] for z in range(z0,z1+1,step)])
# Filter quantization of first-party integer elevations without inventing city relief.
for _ in range(2):
 aa[1:-1,:]=.25*aa[:-2,:]+.5*aa[1:-1,:]+.25*aa[2:,:]
 aa[:,1:-1]=.25*aa[:,:-2]+.5*aa[:,1:-1]+.25*aa[:,2:]
ref=round(float(aa[-z0//step,-x0//step]),2)
section=aa[(-1450-z0)//step:(2520-z0)//step+1,(-440-x0)//step:(2370-x0)//step+1]
s=round(float(section.max()-section.min()),1)
origin=utm(0,0);east=utm(1,0);north=utm(0,1)
d=dict(x0=x0,z0=z0,step=step,cols=aa.shape[1],rows=aa.shape[0],origin=ref,rangeM=s,
    georef=[*origin,east[0]-origin[0],east[1]-origin[1],north[0]-origin[0],north[1]-origin[1]],
    data=np.round((aa-ref)*100).astype(int).flatten().tolist())
Path('relief.json').write_text(json.dumps(d,separators=(',',':')))
print(d['cols'],d['rows'],ref,round(aa.min(),2),round(aa.max(),2),s)
