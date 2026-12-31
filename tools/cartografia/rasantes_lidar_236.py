"""Derive separate local 5m patches from verified official MDT50cm rasters.
Lossless 2D prediction on signed centimetres, zigzag-varint. No raw raster exported."""
import json,sys,math,base64,hashlib
from pathlib import Path
from osgeo import gdal
import numpy as np
R=Path(sys.argv[1]);ref=Path(sys.argv[2])
H=json.load(open(R/'data/relief.json'));E=json.load(open(R/'data/expansion.json'));D=json.load(open(R/'data/sector.json'))
e,n,ex,nx,ez,nz=H['georef']; origin=H['origin']
tiles=[]
for f in sorted((ref/'mdt50').glob('*.tif')):
 d=gdal.Open(str(f));g=d.GetGeoTransform();tiles.append((g,d.ReadAsArray(),f.name))
def sample(x,z):
 X,N=e+x*ex+z*ez,n+x*nx+z*nz
 for g,A,f in tiles:
  c=int((X-g[0])/.5);r=int((g[3]-N)/.5)
  if 2<=c<A.shape[1]-2 and 2<=r<A.shape[0]-2:
   v=A[r-1:r+2,c-1:c+2]
   if np.isfinite(v).all() and (v>-30000).all():return float(np.median(v))-origin,f
 raise ValueError((x,z))
def encode(h,cols):
 b=bytearray()
 for i,v in enumerate(h):
  x=i%cols;y=i//cols;pred=(h[i-1] if x else 0)+(h[i-cols] if y else 0)-(h[i-cols-1] if x and y else 0)
  d=v-pred;q=(d<<1) if d>=0 else ((-d<<1)-1)
  while q>=128:b.append((q&127)|128);q>>=7
  b.append(q)
 return base64.b64encode(b).decode()
patches=[]; audit=[]
for name,b in [('Bernardo Atxaga',[2575,575,2725,750]),('Fernando Trueba',[2650,-50,2775,150])]:
 x0,z0,x1,z1=b;cols=(x1-x0)//5+1;rows=(z1-z0)//5+1
 v=[sample(x,z) for z in range(z0,z1+1,5) for x in range(x0,x1+1,5)]
 h=[round(t*100) for t,_ in v]; assert min(h)>-32768 and max(h)<32767
 def near(q):
  return max(x for x,z in q)>=x0-15 and min(x for x,z in q)<=x1+15 and max(z for x,z in q)>=z0-15 and min(z for x,z in q)<=z1+15
 roads=[(r,t) for r,t in zip(E['r'],E['rTags']) if near(r[0])]
 osm=json.load(open(ref.parent/'ref236/osm-ways.json'))['elements']+json.load(open(ref.parent/'ref236/osm-extra.json'))['elements']
 tags={str(o['id']):o['tags'] for o in osm}
 assert all(t[0] in tags and t[1]=='no' and t[2]=='0' and tags[t[0]].get('bridge','no')=='no' and tags[t[0]].get('tunnel','no')=='no' for r,t in roads)
 assert not any(near(s[1]) for s in D['sportGrades'])
 assert not any(near(r[0]) for r in D['r'])
 points=[]
 for r,t in roads:
  q,w,kind,nm,*_=r
  if kind!='residential':continue
  dist=0
  for a,c in zip(q,q[1:]):
   dx,dz=c[0]-a[0],c[1]-a[1];L=math.hypot(dx,dz)
   if L<.1:continue
   for i in range(math.ceil(L/4)):
    s=min(i*4,L);x=a[0]+s*dx/L;z=a[1]+s*dz/L
    if x0+35<x<x1-35 and z0+35<z<z1-35:
     y,f=sample(x,z);points.append([round(x,6),round(z,6),round(dist+s,3),0,round(y,6),nm,t[0]])
   dist+=L
 p={'name':name,'x0':x0,'z0':z0,'x1':x1,'z1':z1,'cols':cols,'rows':rows,'step':5,'blend':35,'encoding':'d2zigzag','h':encode(h,cols),'sources':sorted(set(t[1] for t in v))}
 patches.append(p)
 audit.append({'name':name,'bounds':b,'nodes':len(h),'rawCmSHA256':hashlib.sha256(np.array(h,dtype='<i2').tobytes()).hexdigest(),'rawBase64Bytes':4*math.ceil(2*len(h)/3),'packedBase64Bytes':len(p['h']),'osmWays':[{ 'id':t[0], 'tags':tags[t[0]]} for r,t in roads],'points':points,'heightRangeM':[min(h)/100,max(h)/100]})
 print(name,len(h),len(points),len(p['h']),p['sources'])
(R/'inventario/TERRENO-LIDAR-v236.json').write_text(json.dumps(patches,separators=(',',':'),ensure_ascii=False))
(R/'inventario/RASANTES-LIDAR-v236.json').write_text(json.dumps(audit,indent=2,ensure_ascii=False))
