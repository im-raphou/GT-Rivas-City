import json,sys,math,base64,collections
from pathlib import Path
import numpy as np
from osgeo import gdal
R=Path(sys.argv[1]);ref=Path(sys.argv[2])
D=json.load(open(R/'data/sector.json'));E=json.load(open(R/'data/expansion.json'));H=json.load(open(R/'data/relief.json'));A=json.load(open(R/'data/elevation.json'))
x0,z0,x1,z1=E['bounds'];old=np.load(R/'data/mdt_local_cache_v236.npz')['cm'];extension=np.load(R/'data/mdt_local_cache_extension_v237.npz')['cm'];cache=np.where(old!=-32768,old,extension)
raw=base64.b64decode(A['h']);v=[];p=0;above=0
for j in range(A['rows']):
 prev=above
 for i in range(A['cols']):
  f=0;k=0
  while True:
   b=raw[p];p+=1;f|=(b&127)<<k;k+=7
   if b<128:break
  prev+=(f>>1)^-(f&1)
  if i==0:above=prev
  v.append(prev)
coarse=np.array(v).reshape(A['rows'],A['cols'])*A['quantM']
legacy=np.array(H['data']).reshape(H['rows'],H['cols'])*.01
core=(H['x0'],H['z0'],H['x0']+(H['cols']-1)*H['step'],H['z0']+(H['rows']-1)*H['step'])
def interp(Q,X,Z,step,x,z):
 u=np.clip((x-X)/step,0,Q.shape[1]-1.00001);v=np.clip((z-Z)/step,0,Q.shape[0]-1.00001);i=u.astype(int);j=v.astype(int);f=u-i;g=v-j
 a=Q[j,i];b=Q[j+1,i];c=Q[j+1,i+1];d=Q[j,i+1]
 return np.where(f+g<1,a+(d-a)*f+(b-a)*g,c+(b-c)*(1-f)+(d-c)*(1-g))
def baseline(x,z):
 q=np.clip(x,core[0],core[2]);r=np.clip(z,core[1],core[3]);u=np.minimum(1,np.hypot(x-q,z-r)/95)
 c=interp(coarse,A['x0'],A['z0'],A['step'],x,z)
 return c+(1-u*u*(3-2*u))*(interp(legacy,H['x0'],H['z0'],H['step'],q,r)-interp(coarse,A['x0'],A['z0'],A['step'],q,r))
def jsjson(path,key):
 s=(R/path).read_text();i=s.index('const '+key+'=')+len('const '+key+'=');return json.JSONDecoder().raw_decode(s[i:])[0]
metro=jsjson('src/places/metro_surface_data.js','metroSurfaceData');pueblo=jsjson('src/places/pueblo_metro_data.js','puebloMetroData')
cristo=json.load(open(R/'data/cristo_mdt05.json'))
protected=[[cristo['x0'],cristo['z0'],cristo['x1'],cristo['z1']],[2800,125,3075,475],[2575,575,2725,750],[2650,-50,2775,150]]+[a['bounds']for a in json.load(open(R/'inventario/RASANTES-LIDAR-v238.json'))]
def bboxes(polys):
 return np.array([[min(x for x,z in q),min(z for x,z in q),max(x for x,z in q),max(z for x,z in q)]for q in polys if q])
def segments(polys):
 return bboxes([[a,b]for q in polys for a,b in zip(q,q[1:])])
droad=bboxes([a[0]for a in D['r']]+[s[1]for s in D['sportGrades']])
special=segments([m[k]for m in metro for k in ('openNorth','cover','openSouth')]+pueblo['extension']+[a[1]for a in D['motorways']])
eroad=bboxes([a[0]for a in E['r']])
bad=np.array([t[1]!='no' or t[2]!='0' for t in E['rTags']])
points=[]
for k,(q,w,kind,nm,*_)in enumerate(E['r']):
 if not nm or kind not in ('residential','tertiary','unclassified','living_street'):continue
 for a,b in zip(q,q[1:]):
  L=math.dist(a,b)
  for s in np.arange(0,L,5):
   u=s/L;points.append([a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1]),k])
P=np.array(points);x,z=P[:,:2].T
y=interp(cache,x0,z0,5,x,z)*.01;B=baseline(x,z);delta=np.abs(y-B)
def overlap(xs,b,m):
 l,t,r,s=b;return (xs[:,0]<=r+m)&(xs[:,2]>=l-m)&(xs[:,1]<=s+m)&(xs[:,3]>=t-m)
# Require all four corners safely inside same already downloaded raw tile.
e,n,ex,nx,ez,nz=H['georef'];tiles=[]
for f in (ref/'mdt50').glob('*.tif'):
 d=gdal.Open(str(f));g=d.GetGeoTransform();tiles.append((g[0]+3,g[3]+d.RasterYSize*g[5]+3,g[0]+d.RasterXSize*g[1]-3,g[3]-3))
def rawcontains(b):
 l,t,r,s=b;pts=[(e+u*ex+v*ez,n+u*nx+v*nz)for u,v in [(l,t),(l,s),(r,t),(r,s)]]
 return any(all(a<X<c and b<Y<d for X,Y in pts)for a,b,c,d in tiles)
cand=[]
for l in range(-1300,3601,50):
 for t in list(range(-2200,-1550,50))+list(range(2675,3951,50)):
  for w,h in [(300,300),(350,350),(400,300),(250,400),(250,250),(200,300)]:
   r,s=l+w,t+h;b=[l,t,r,s]
   if r>x1 or s>z1 or not rawcontains(b):continue
   if (l<core[2]+10 and r>core[0]-10 and t<core[3]+10 and s>core[1]-10):continue
   if overlap(np.array(protected),b,15).any() or overlap(droad,b,15).any() or overlap(special,b,35).any() or (overlap(eroad,b,15)&bad).any():continue
   C=cache[(t-z0)//5:(s-z0)//5+1,(l-x0)//5:(r-x0)//5+1]
   if C.shape!=((h//5)+1,(w//5)+1)or(C==-32768).any():continue
   mask=(x>l+35)&(x<r-35)&(z>t+35)&(z<s-35)&(y>-300)
   if mask.sum()<45:continue
   err=delta[mask]; names=collections.Counter(E['r'][int(k)][3] for k in P[mask,2]);score=err.sum()
   cand.append(dict(bounds=b,n=int(mask.sum()),mae=round(float(err.mean()),3),max=round(float(err.max()),3),score=round(float(score),1),names=names.most_common(5)))
cand.sort(key=lambda c:-c['score']);picked=[]
for c in cand:
 if not picked or not overlap(np.array([a['bounds']for a in picked]),c['bounds'],25).any():
  picked.append(c)
  if len(picked)>=12:break
print(json.dumps(picked,ensure_ascii=False,indent=2));(Path(sys.argv[3])).write_text(json.dumps(picked,ensure_ascii=False,indent=2))
