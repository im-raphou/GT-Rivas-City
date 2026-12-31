"""Representative parking paint lines, picked from bright peaks in photo-defined rows.
Source pixels are 2x display of 0.5m PNOA crops; no exact capacity, signs or access.
Keep only visible contrasts; eventual mesh must clip to actual 0.290 asphalt."""
import json,math,sys
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
R=Path(sys.argv[1]);F=Path(sys.argv[2]);OUT=Path(sys.argv[3]);e,n,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef'];det=ex*nz-ez*nx
refs={3:('454800-4469400',711,1159,958304667),4:('456000-4465800',894,1068,221708338),5:('456000-4465200',1020,23,221708341)}
# Directed row origins and end of row; stripe extends in the indicated vector.
# Coordinates manually constrained to the visible painted rows, no new bays invented.
rows={3:[('white',(33,57),(389,18),(3,21)),('white',(98,94),(380,63),(-2,-18)),('white',(111,141),(384,111),(3,17)),('white',(47,194),(377,155),(-1,-18))],
4:[('white',(154,102),(307,294),(19,-14)),('white',(173,88),(326,279),(-19,14)),('yellow',(97,151),(251,335),(18,-13)),('yellow',(115,138),(270,321),(-18,13))],
5:[('white',(124,54),(274,280),(20,-13)),('white',(144,41),(294,266),(-20,13)),('yellow',(73,105),(219,327),(18,-13)),('yellow',(91,92),(237,312),(-18,13))]}
def local(j,u,v):
 frame,l,t,_=refs[j];E,N=map(int,frame.split('-'));A=E-30+(u/2+l)/2-e;B=N+630-(v/2+t)/2-n
 return [round((A*nz-B*ez)/det,4),round((B*ex-A*nx)/det,4)]
def pix(a,x,y,color):
 if x<1 or y<1 or x>=a.shape[1]-1 or y>=a.shape[0]-1:return 0
 ix,iy=int(x),int(y);tx=x-ix;ty=y-iy;v=a[iy,ix]*(1-tx)*(1-ty)+a[iy,ix+1]*tx*(1-ty)+a[iy+1,ix]*(1-tx)*ty+a[iy+1,ix+1]*tx*ty
 return float(v.mean() if color=='white'else (v[0]+v[1])*.5-v[2]*.7)
output=[]
for j,rs in rows.items():
 im=Image.open(F/f'p{j}-ref.jpg').convert('RGB');a=np.array(im,dtype=float);draw=ImageDraw.Draw(im);out=[]
 for rid,(c,p,q,v)in enumerate(rs):
  L=math.dist(p,q);u=((q[0]-p[0])/L,(q[1]-p[1])/L);N=math.floor(L);sc=[]
  for i in range(N+1):
   x,y=p[0]+u[0]*i,p[1]+u[1]*i
   def mean(off):return np.mean([pix(a,x+v[0]*t+u[0]*off,y+v[1]*t+u[1]*off,c)for t in np.linspace(.15,.83,9)])
   sc.append(float(mean(0)-.5*(mean(-3)+mean(3))))
  peak=[i for i in range(3,N-3)if sc[i]>=max(sc[i-2:i+3])and sc[i]>(4.5 if j==3 else 3.2)]
  chosen=[]
  for i in sorted(peak,key=lambda i:-sc[i]):
   if all(abs(i-k)>=6 for k in chosen):chosen.append(i)
  for i in sorted(chosen):
   x,y=p[0]+u[0]*i,p[1]+u[1]*i;z=[x+v[0],y+v[1]];draw.line([(x,y),z],fill=(0,255,255),width=2)
   out.append({'id':refs[j][3],'row':rid,'color':c,'q':[local(j,x,y),local(j,*z)],'photoContrast':round(sc[i],2),'frame':refs[j][0],'approximate':True})
  print(j,rid,len(chosen),round(np.mean([sc[i]for i in chosen]),1)if chosen else 0)
 output+=out;im.save(OUT/f'paint{j}-review.jpg',quality=90)
(OUT/'paint291_candidates.json').write_text(json.dumps(output,ensure_ascii=False,separators=(',',':')));print('total',len(output))
