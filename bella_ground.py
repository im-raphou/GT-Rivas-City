"""Coarse classes from IGN to place sand, scrub, mown areas, and woods; not image texturing."""
import base64,json
from pathlib import Path
import numpy as np
from PIL import Image
H=json.loads(Path('relief.json').read_text());d=json.loads(Path('sector.json').read_text());B=d['bella']
X,Z=min(p[0] for p in B['park']),min(p[1] for p in B['park']);R,S=max(p[0] for p in B['park']),max(p[1] for p in B['park'])
w,h=int((R-X)/2)+1,int((S-Z)/2)+1
e,n,ex,nx,ez,nz=H['georef'];l,t,s=(455024.18157973,4467740.916396885,.500049145126979)
im=np.asarray(Image.open('../landmark-reference/bella.jpg').convert('RGB')).astype(float)
Y,U=np.indices((h,w));x=X+2*U;z=Z+2*Y
col=np.clip(((e+ex*x+ez*z-l)/s).astype(int),3,im.shape[1]-4)
row=np.clip(((t-n-nx*x-nz*z)/s).astype(int),3,im.shape[0]-4)
a=np.mean([im[row+j,col+i] for j in [-2,0,2] for i in [-2,0,2]],axis=0)
r,g,b=np.moveaxis(a,2,0)
m=(r+g+b)/3
f=np.zeros(x.shape,dtype=bool)
for [u,v],[p,q] in zip(B['park'],B['park'][1:]+B['park'][:1]):
 if v!=q:f^=((v>z)!=(q>z))&(x<(p-u)*(z-v)/(q-v)+u)
a=np.where(f,1,0);a[f&(m>134)&((r-b)>10)]=2;a[f&(m>179)&(g-b<26)]=3
a[f&(m<119)&(g-b>8)&(g-r>0)]=4;a[f&(m<82)&(g-b>7)]=5
a[f&(r-g>10)&(m>91)&(m<157)]=6
B['ground']={'origin':[X,Z],'size':[w,h],'classes':base64.b64encode(a.astype('uint8').tobytes()).decode()}
Path('sector.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
print(w,h,dict(zip(*np.unique(a,return_counts=True))))
