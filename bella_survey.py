"""Align the cached IGN reference to the baked IGN map; output inferred vegetation points only."""
import json
from pathlib import Path
import numpy as np
from scipy import ndimage as nd, optimize
from PIL import Image
H=json.loads(Path('relief.json').read_text());d=json.loads(Path('sector.json').read_text())
L,S,R,N=d['orthoExtent'];e,n,ex,nx,ez,nz=H['georef'];det=ex*nz-ez*nx
city=np.asarray(Image.open('pnoa.jpg').convert('RGB')).astype('float32');hh,ww=city.shape[:2]
high=np.asarray(Image.open('../landmark-reference/bella.jpg').convert('RGB')).astype('float32');h,w=high.shape[:2]
def inv(E,N):
 a,b=E-e,N-n
 return (a*nz-b*ez)/det,(b*ex-a*nx)/det
U,V=np.meshgrid(np.arange(16,w-16,13),np.arange(20,h-20,13))
xx=U.ravel();zz=V.ravel();rgb=high[zz,xx]
# Register the changing grayscale structure rather than relying on labels.
gray=city.mean(axis=2);v=nd.gaussian_filter(high.mean(axis=2),2.6)[zz,xx]
v=(v-v.mean())/(v.std() or 1)
def f(q):
 l,t,s=q
 Y=(N-t+zz*s)/(N-S)*hh;X=(l+xx*s-L)/(R-L)*ww
 a=nd.map_coordinates(gray,[Y,X],order=1,mode='nearest',prefilter=False)
 return -np.mean((a-a.mean())/(a.std() or 1)*v)
rough=optimize.differential_evolution(f,[(454945,455095),(4467560,4467900),(.30,.64)],seed=85232,tol=.001,popsize=18,maxiter=53,polish=True)
l,t,s=rough.x;print('registration',float(l),float(t),float(s),'correlation',-rough.fun)
assert -rough.fun>.60
p=Path('../rivas08/plaza.osm')
import xml.etree.ElementTree as T
levels=T.parse(p).getroot()
ids={'32683178'}
points={a.get('id'):[(float(a.get('lon'))+3.547585)*84837.0,(40.35533355-float(a.get('lat')))*111132] for a in levels.findall('node')}
park=[points[a.get('ref')] for a in levels.find('way[@id="32683178"]').findall('nd')]
geom=d['bella']
def inside(x,z,Q):
 a=np.zeros(x.shape,dtype=bool)
 for [x1,z1],[x2,z2] in zip(Q,Q[1:]+Q[:1]):
  if z1==z2:continue
  a^=((z1>z)!=(z2>z))&(x<(x2-x1)*(z-z1)/(z2-z1)+x1)
 return a
Y,X=np.indices((h,w));px,pz=inv(l+X*s,t-Y*s)
green=(high[:,:,1]-high[:,:,0]>-2)&(high[:,:,1]-high[:,:,2]>11)&(high.mean(axis=2)<113)
cover=nd.gaussian_filter(green.astype(float),2.5/s)
dark=nd.gaussian_filter(high.mean(axis=2),1.6/s)
quality=(cover-.58)*90+(118-dark)*.35
valid=(cover>.49)&inside(px,pz,park)&~inside(px,pz,geom['pond'])
# Open terraces, paths and internal platforms stay clear.
for q,wid,t,*_ in d['r']:
 if not any(1530<x<1940 and -400<z<190 for x,z in q):continue
 for [a,b],[c,d0] in zip(q,q[1:]):
  dx=c-a;dz=d0-b;le=dx*dx+dz*dz
  if le<.001:continue
  rr=wid*.50+1.35
  x0,z0=px,pz
  si=np.clip(((x0-a)*dx+(z0-b)*dz)/le,0,1)
  valid&=(x0-a-si*dx)**2+(z0-b-si*dz)**2>rr*rr
q=np.where(valid,quality,-1e9);peaks=(q==nd.maximum_filter(q,size=int(2.4/s)*2+1))&valid
candidates=np.dstack(np.where(peaks))[0];items=[]
dist=nd.distance_transform_edt(green)*s
for a,b in sorted(candidates,key=lambda x:q[tuple(x)],reverse=True):
 x,z=px[a,b],pz[a,b]
 if any(mathyp<3.6**2 for mathyp in ((x-X)**2+(z-Z)**2 for X,Z,*_ in items)):continue
 k=round(min(4,max(1.55,0.9*dist[a,b]+1.12*cover[a,b])),2)
 items.append([round(x,2),round(z,2),k])
 if len(items)>=520:break
geom['trees']=items;geom['park']=park
Path('sector.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
print('canopy centres',len(items))
