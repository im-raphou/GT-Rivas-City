from pathlib import Path
import math,json,statistics,sys
from PIL import Image
p=Path('sector.json');d=json.loads(p.read_text());h=json.loads(Path('relief.json').read_text())
cat=Path('core_cadastre.json');floorRead=json.loads(cat.read_text()) if cat.exists() else {}
I=Image.open('pnoa.jpg').convert('RGB');w,hh=I.size
E0,N0,Ex,Nx,Ez,Nz=h['georef'];lo,so,hi,no=d['orthoExtent']
def inside(x,z,q):
 hit=False
 for i in range(len(q)):
  a,b=q[i-1];c,d=q[i]
  if (b>z)!=(d>z) and x<(c-a)*(z-b)/(d-b)+a:hit=not hit
 return hit
def pixel(x,z):
 e=E0+x*Ex+z*Ez;n=N0+x*Nx+z*Nz;u=int((e-lo)/(hi-lo)*w);v=int((no-n)/(no-so)*hh)
 return I.getpixel((u,v)) if 0<=u<w and 0<=v<hh else None
D={};count=0
for row in d['b']:
 q,hgt,kind,id,profile,floor=row[:6]
 if kind or profile=='canopy' or not any(-440<x<470 and -450<z<490 for x,z in q):continue
 X,Z=[x for x,z in q],[z for x,z in q];l,r=min(X),max(X);t,b=min(Z),max(Z);samples=[]
 for i in range(1,8):
  for j in range(1,8):
   x=l+(r-l)*i/8;z=t+(b-t)*j/8
   if inside(x,z,q):
    c=pixel(x,z)
    if c and all(a>27 for a in c) and c[1]-c[0]<14:samples.append(c)
 observed=None;tiles=0
 if len(samples)>=4:
  R,G,B=[int(statistics.median(v)) for v in zip(*samples)]
  # Relative hue from the orthophoto; soften baked lighting before combining with scene lighting.
  R,G,B=[max(67,min(192,int(a*.78+33))) for a in (R,G,B)]
  observed=(R<<16)|(G<<8)|B
  tiles=int(R-G>=14 and G-B>=4)
 if id in floorRead:count+=1
 if id in floorRead or observed!=None:D[id]=[floorRead.get(id,0),observed,tiles]
d['coreFacade']=D
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
print(len(D),'first-sector roof tones and/or floors,',count,'Catastro above-ground counts,',sum(x[2] for x in D.values()),'terracotta candidates')
