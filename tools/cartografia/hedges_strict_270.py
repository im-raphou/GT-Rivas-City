"""Conservative source candidate hedge strips on already mapped common
parcel divisions. Dark-green narrow continuity only; representative height,
no exact botanical ID, no gates or parcel ownership/access."""
from pathlib import Path
import math,json,sys,collections
from PIL import Image,ImageDraw
import numpy as np
from scipy.spatial import cKDTree
R,F=map(Path,sys.argv[1:]);e,n,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef']
d=json.load(open(R/'data/urban_plots.json'));edges=d['edges'];images={}
for f in sorted((F/'ortos').glob('*.jpg')):
 ec,nc=map(int,f.stem.split('-'));im=Image.open(f).convert('RGB');px=np.asarray(im,dtype=np.int16);r,g,b=px.transpose(2,0,1)
 dark=(r<=119)&(g<=145)&(b<=109)&(g-r>=3)&(g-b>=7)&(r+g+b>75)&(r+g+b<385)
 images[f.stem]=(ec-30,nc+630,dark)
def coord(x,z):return e+x*ex+z*ez,n+x*nx+z*nz
old=[]
for i in [227,250,251,253,267]:
 p=R/f'src/game/jardines{i}_data.js';a=json.JSONDecoder().raw_decode(p.read_text().split(f'const jardines{i}Data=',1)[1])[0];old.extend(t for s in a.values()for t in s)
D=json.load(open(R/'data/sector.json'));X=json.load(open(R/'data/expansion.json'))
old.extend([t[0],t[1],1.6,1]for t in D['t']+X['t'])
tree=cKDTree([p[:2]for p in old])
# Guard every old source plant (including rejected); no visual overlaps.
def clear(x,z):
 return all(math.hypot(x-old[i][0],z-old[i][1])>=old[i][2]+.65 for i in tree.query_ball_point([x,z],4.0))
results=[];reason=collections.Counter()
for i,(shared,x,z,u,v)in enumerate(edges):
 L=math.hypot(x-u,z-v)
 if not shared or L<4.2 or L>40:continue
 a,b=coord(x,z);c,d0=coord(u,v)
 frame=None
 for name,(left,top,M)in images.items():
  if left+4<min(a,c) and max(a,c)<left+656 and top-656<min(b,d0) and max(b,d0)<top-4:frame=name;break
 if not frame:continue
 left,top,M=images[frame];dx=(u-x)/L;dz=(v-z)/L;nn=(-dz,dx)
 def darkat(xx,zz):
  A,B=coord(xx,zz);r=round(2*(top-B));c=round(2*(A-left))
  if not(1<=r<1319 and 1<=c<1319):return False
  return bool(M[r,c]) # no dilation
 run=[];good=[]
 for k in range(1,math.floor(L/.55)):
  t=k*.55;X0=x+dx*t;Z0=z+dz*t
  cross=[darkat(X0+nn[0]*offset,Z0+nn[1]*offset) for offset in [-1.8,-1.2,-.6,0,.6,1.2,1.8]]
  # At least 3 closely contiguous center pixels; reject broad crown on both sides.
  # Find lateral side consistently, but source-only hedge center mostly within .6m of shared boundary.
  narrow=sum(cross[2:5])>=2 and cross[3] and not cross[0] and not cross[-1]
  if narrow and clear(X0,Z0):run.append(t)
  elif run:
   if len(run)>=7:good.append(run)
   run=[]
 if len(run)>=7:good.append(run)
 for run in good:
  l,r=run[0],run[-1]
  if r-l<3.25:continue
  # Centerline slightly shortened at both ends; a narrow representative strip
  q=[[round(x+dx*(l+.12),3),round(z+dz*(l+.12),3)],[round(x+dx*(r-.12),3),round(z+dz*(r-.12),3)]]
  results.append({'i':i,'frame':frame,'q':q,'length':round(r-l-.24,3),'width':.80})
print(len(results),round(sum(a['length']for a in results),3),collections.Counter(a['frame']for a in results))
(F/'hedges-candidates270.json').write_text(json.dumps(results,separators=(',',':')))
# contact sheets show context around each candidate strip, not deliverable images.
for frame in sorted(set(a['frame']for a in results)):
 im=Image.open(F/'ortos'/f'{frame}.jpg').convert('RGB');dr=ImageDraw.Draw(im);left,top,_=images[frame]
 for j,a in enumerate(results,1):
  if a['frame']!=frame:continue
  q=[coord(*p)for p in a['q']];p=[(2*(E-left),2*(top-N))for E,N in q];dr.line(p,fill='#ffdb35',width=2);dr.text(p[0],str(j),fill='white',stroke_fill='black',stroke_width=1)
 im.thumbnail((980,980));im.save(F/'review'/f'{frame}.jpg',quality=93)
