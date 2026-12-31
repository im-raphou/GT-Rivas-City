"""Public derived 5m game-grid cache. Not original LiDAR and not sufficient for
surveyed point validation; keep the raw official rasters out of releases."""
import sys,json,hashlib
from pathlib import Path
import numpy as np
from osgeo import gdal
R=Path(sys.argv[1]);ref=Path(sys.argv[2])
H=json.load(open(R/'data/relief.json'));E=json.load(open(R/'data/expansion.json'))
e,n,ex,nx,ez,nz=H['georef'];x0,z0,x1,z1=E['bounds'];Z,X=np.meshgrid(np.arange(z0,z1+1,5),np.arange(x0,x1+1,5),indexing='ij')
east=e+X*ex+Z*ez;north=n+X*nx+Z*nz
prior=np.load(R/'data/mdt_local_cache_v236.npz')['cm'];assert prior.shape==Z.shape
out=prior.copy();sources=[]
for f in sorted((ref/'mdt50').glob('*.tif')):
 d=gdal.Open(str(f));g=d.GetGeoTransform();A=d.ReadAsArray()
 xx=np.floor((east-g[0])/.5).astype('i4');yy=np.floor((g[3]-north)/.5).astype('i4')
 mask=(out==-32768)&(xx>=2)&(yy>=2)&(xx<A.shape[1]-2)&(yy<A.shape[0]-2)
 rr,cc=np.where(mask);ix=xx[mask];iy=yy[mask]
 vv=np.stack([A[iy+y,ix+x] for y in (-1,0,1) for x in (-1,0,1)])
 good=np.isfinite(vv).all(axis=0)&(vv>-30000).all(axis=0);q=np.rint((np.median(vv[:,good],axis=0)-H['origin'])*100)
 assert (q>-32768).all() and (q<=32767).all()
 out[rr[good],cc[good]]=q.astype('<i2')
 sources.append({'name':f.name,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'nodes':int(good.sum())})
 del A,vv
p=R/'data/mdt_local_cache_extension_v237.npz'
assert np.array_equal(out[prior!=-32768],prior[prior!=-32768])
extension=np.where(prior==-32768,out,-32768).astype('<i2')
np.savez_compressed(p,cm=extension,x0=x0,z0=z0,step=5,origin=H['origin'])
meta={'bounds':E['bounds'],'step':5,'origin':H['origin'],'shape':list(out.shape),'validNodes':int((extension!=-32768).sum()),'totalNodesWith236':int((out!=-32768).sum()),'nodata':-32768,'sources':sources,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'attribution':'Obra derivada de MDT50cm-cob3 2022-2025 CC-BY 4.0 scne.es, 2024 NPC01 provisional. No originales ni resultados de acceso.'}
(R/'inventario/CACHE-MDT-v237.json').write_text(json.dumps(meta,indent=2));print(json.dumps(meta))
# Must recover exact same integers for all released patch nodes.
audit=json.load(open(R/'inventario/RASANTES-LIDAR-v236.json'))
for a in audit:
 l,t,r,b=a['bounds']
 v=out[(t-z0)//5:(b-z0)//5+1,(l-x0)//5:(r-x0)//5+1]
 assert hashlib.sha256(v.tobytes()).hexdigest()==a['rawCmSHA256'],a['name']
