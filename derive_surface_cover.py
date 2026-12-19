"""Classify broad surface cover, not objects, from IGN PNOA + OSM road/building context."""
from pathlib import Path
import base64,zlib,json
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as ndi

base=Path(__file__).parent
d=json.loads((base/'sector.json').read_text())
h=json.loads((base/'relief.json').read_text())
origin_x,origin_z=-550,-1500
cols,rows,step=500,684,6
xx,zz=np.meshgrid(origin_x+np.arange(cols)*step,origin_z+np.arange(rows)*step)
e,n,ex,nx,ez,nz=h['georef']
l,b,r,t=d['orthoExtent']
im=np.asarray(Image.open(base/'pnoa.jpg').convert('RGB')).astype('int16')
med=np.stack([ndi.median_filter(im[...,i],size=3) for i in range(3)],axis=2)
u=np.round((e+ex*xx+ez*zz-l)/(r-l)*(im.shape[1]-1)).astype(int)
v=np.round((t-n-nx*xx-nz*zz)/(t-b)*(im.shape[0]-1)).astype(int)
valid=(u>=0)&(u<im.shape[1])&(v>=0)&(v<im.shape[0])
R,G,B=med[np.clip(v,0,im.shape[0]-1),np.clip(u,0,im.shape[1]-1)].transpose(2,0,1)
bright=(R+G+B)/3
span=np.maximum(np.maximum(R,G),B)-np.minimum(np.minimum(R,G),B)

geom=lambda: Image.new('L',(cols,rows))
def coords(q):return [((x-origin_x)/step,(z-origin_z)/step) for x,z in q]
build=geom(); g=ImageDraw.Draw(build)
for q,*_ in d['b']:g.polygon(coords(q),fill=255)
footprint=np.asarray(build)>0
road=geom(); g=ImageDraw.Draw(road)
for q,w,k,*_ in d['r']:
 if k not in ('path','footway','steps','cycleway','motorway','motorway_link') and len(q)>1:
  g.line(coords(q),fill=255,width=1 if w<7 else 2)
paveRoad=np.asarray(road)>0
parks=geom(); g=ImageDraw.Draw(parks)
for q in d['p']:g.polygon(coords(q),fill=255)
park=np.asarray(parks)>0
urban=(ndi.uniform_filter(footprint.astype(float),size=19)>.095)|((ndi.distance_transform_edt(~footprint)<5)&(ndi.distance_transform_edt(~paveRoad)<5))
conifer=(G-R>=7)&(G-B>=11)&(bright>=70)
drygreen=(G-B>=14)&(np.abs(G-R)<9)&(bright>75)
earth=(R-G>=7)&(G-B>=10)&(bright>=104)
neutral=(span<=22)&(bright>=95)
paving=neutral&(bright>=151)
tile=(R-G>=9)&(R-B>=16)&(G-B<14)&(bright>120)
classed=np.where(urban,5,3).astype(np.uint8)
classed[conifer]=1
classed[drygreen]=2
classed[earth]=3
classed[neutral&urban]=4
classed[paving&urban]=5
classed[tile&urban]=6
classed[park&conifer]=1
classed[park&drygreen]=2
classed[park&earth]=3
# Roof or shadow affects colour in the orthophoto, but is not a ground material.
classed[footprint&urban]=5
weak=(bright<79)&~conifer&~footprint&valid
_,ii=ndi.distance_transform_edt(weak,return_indices=True)
classed[weak]=classed[ii[0][weak],ii[1][weak]]
classed[~valid]=0
# Gentle texture variation, not photos or shadow geometry.
modes=np.stack([ndi.uniform_filter((classed==i).astype(np.float32),size=3) for i in range(7)])
best=np.argmax(modes,axis=0).astype(np.uint8)
classed=np.where(np.max(modes,axis=0)>.54,best,classed).astype(np.uint8)
if classed.size%2: enc=np.pad(classed.ravel(),(0,1))
else: enc=classed.ravel()
data=enc[::2]|(enc[1::2]<<4)
o=dict(x=origin_x,z=origin_z,width=cols,height=rows,step=step,values=base64.b64encode(data.tobytes()).decode())
(base/'urban_cover.json').write_text(json.dumps(o,separators=(',',':')))
print('Classes',np.bincount(classed.ravel()).tolist(),'compressed classes',len(zlib.compress(data.tobytes(),9)))
