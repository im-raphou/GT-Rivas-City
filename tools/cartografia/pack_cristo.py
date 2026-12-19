"""Generate the northeast terrain patch from IGN WCS Elevacion25830_5 GeoTIFF.
Usage: python pack_cristo.py cristo-mdt05.tif (numpy, scipy and pillow).
Coverage UTM30N: x(455440,456180) y(4469860,4471250).
"""
import sys,json,base64
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter1d
from scipy.spatial import cKDTree
E=json.load(open(ROOT / 'data/elevation.json'))
east,north,ex,nx,ez,nz=E['georef']
im=Image.open(sys.argv[1]); A=np.asarray(im,dtype=float); ox,oy=im.tag_v2[33922][3:5]; rx,ry=im.tag_v2[33550][:2]
def mdt(x,z):
 u=(east+ex*x+ez*z-ox)/rx-.5;v=(oy-north-nx*x-nz*z)/ry-.5
 assert u.min()>=0 and v.min()>=0 and u.max()<A.shape[1]-1 and v.max()<A.shape[0]-1
 return map_coordinates(A,[v,u],order=1)-E['origin']
expa=json.load(open(ROOT / 'data/expansion.json')); ref={t[0]:r[0] for t,r in zip(expa['rTags'],expa['r'])}
Q=np.array(json.load(open(ROOT / 'pruebas/cristo_path.json'))[0]['q']); S=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]
assert np.all(np.diff(S)>0)
def points(s):return np.c_[np.interp(s,S,Q[:,0]),np.interp(s,S,Q[:,1])]
s=np.arange(0,S[-1],1.); P=points(s); d=mdt(P[:,0],P[:,1])
print('raw 5m',max(abs(np.diff(d))), 'heights',d.min(),d.max())
# Filter short embankment spikes, retaining the actual descent and climb.
h=gaussian_filter1d(d,18.)
# Bounded grades, projected alternately forward and backward to avoid a bias in the curve.
g=h.copy()
for i in range(1,len(g)): g[i]=np.clip(h[i],g[i-1]-.085,g[i-1]+.085)
k=h.copy()
for i in range(len(k)-2,-1,-1): k[i]=np.clip(h[i],k[i+1]-.085,k[i+1]+.085)
h=gaussian_filter1d((g+k)/2,8.)
print('profile',round(max(abs(np.diff(h)))*100,2), 'max deviation to smoothed',round(max(abs(h-gaussian_filter1d(d,18.))),2), 'max deviation to terrain',round(max(abs(h-d)),2))
# Roundabout branch tie-ins: apply common grade across the paved ring, not only
# across the tested route's lane. Smooth the verge into the lidar terrain.
ring=np.array(ref['32682519']); center=np.mean(ring[:-1],axis=0)
x0,z0,x1,z1,step=1950,-3900,2600,-2575,5
xs=np.arange(x0,x1+1,step);zs=np.arange(z0,z1+1,step); X,Z=np.meshgrid(xs,zs)
flat=np.c_[X.ravel(),Z.ravel()]
D=mdt(flat[:,0],flat[:,1])
dist,idx=cKDTree(P).query(flat)
ss=s[idx]; V=P[np.minimum(idx+1,len(P)-1)]-P[np.maximum(0,idx-1)]
V/=np.linalg.norm(V,axis=1)[:,None]
delta=flat-P[idx]; t=(delta*V).sum(axis=1)
ss=np.clip(ss+t,0,len(h)-1); dist=np.linalg.norm(flat-points(ss),axis=1)
road=np.interp(ss,s,h)-.013*np.minimum(dist,5)
def smooth(v):v=np.clip(v,0,1);return v*v*(3-2*v)
weight=(1-smooth((dist-6)/17))*smooth(ss/32)*smooth((s[-1]-ss)/19)
circle=1-smooth((np.linalg.norm(flat-center,axis=1)-20)/20)
# Remove transverse cambers inherited from terrain within the turning area.
hr=float(np.median(h[(P[:,0]>2060)&(P[:,0]<2087)&(P[:,1]<-2910)&(P[:,1]>-2935)]))
if np.isfinite(hr):
 a=.51*circle
 road=(1-a)*road+a*hr
 D=(1-.86*circle)*D+.86*circle*hr
D+=weight*(road-D)
data=np.rint(D.reshape(X.shape)*100).astype('<i2')
out=dict(x0=x0,x1=x1,z0=z0,z1=z1,step=step,cols=len(xs),rows=len(zs),h=base64.b64encode(data.tobytes()).decode())
open(ROOT / 'data/cristo_mdt05.json','w').write(json.dumps(out,separators=(',',':')))
