"""Static comparison, not runtime road collision proof. Compare base terrain
MDT25 outside the core and measured 2024 MDT50cm along ordinary named OSM
road axes. No tagged bridge/layer or special Cristo relief points; one-way excluded.
Tunnel status must be checked separately.
A discrepancy is a candidate for later measured terrain patch, never an
instruction to override protected road grading automatically."""
import json,sys,math,base64,collections
from pathlib import Path
from osgeo import gdal
import numpy as np
R=Path(sys.argv[1]);ref=Path(sys.argv[2]);out=Path(sys.argv[3])
D=json.load(open(R/'data/sector.json'));E=json.load(open(R/'data/expansion.json'));H=json.load(open(R/'data/relief.json'));M=json.load(open(R/'data/elevation.json'));C=json.load(open(R/'data/cristo_mdt05.json'))
raw=base64.b64decode(M['h']);vals=[];pos=0;above=0
for j in range(M['rows']):
 prev=above
 for i in range(M['cols']):
  f=0;k=0
  while True:
   b=raw[pos];pos+=1;f|=(b&127)<<k;k+=7
   if not b&128:break
  prev+=(f>>1)^-(f&1)
  if i==0:above=prev
  vals.append(prev)
assert pos==len(raw)
arr=np.array(vals).reshape(M['rows'],M['cols'])*M['quantM']
old=np.array(H['data']).reshape(H['rows'],H['cols'])*.01
origin=H['origin'];e,n,ex,nx,ez,nz=H['georef']
core=[H['x0'],H['z0'],H['x0']+(H['cols']-1)*H['step'],H['z0']+(H['rows']-1)*H['step']]
def inside(x,z,b,m=0):return b[0]-m<x<b[2]+m and b[1]-m<z<b[3]+m
def sample(arr,meta,x,z):
 u=max(0,min(meta['cols']-1.00001,(x-meta['x0'])/meta['step']));v=max(0,min(meta['rows']-1.00001,(z-meta['z0'])/meta['step']))
 i,j=int(u),int(v);f,g=u-i,v-j;a,b,c,d=arr[j,i],arr[j+1,i],arr[j+1,i+1],arr[j,i+1]
 return a+(d-a)*f+(b-a)*g if f+g<1 else c+(b-c)*(1-f)+(d-c)*(1-g)
def en(x,z):return e+x*ex+z*ez,n+x*nx+z*nz
# Exclude 120m seam around the protected core as well as dedicated high-res Cristo patch.
rows=[]
for i,(row,tag) in enumerate(zip(E['r'],E['rTags'])):
 q,w,t,name,*_=row;rid,bridge,layer,oneway,surface,*_=tag
 if not name or t not in ('residential','tertiary','secondary','unclassified','living_street') or bridge!='no'or layer not in ('0','')or oneway!='no' or surface in ('dirt','ground','unpaved','gravel','sand'):continue
 if 'A-3' in name or 'M-823' in name or 'M-50' in name:continue
 points=[];total=0
 for a,b in zip(q,q[1:]):
  dx,dz=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dz)
  if L<.2:continue
  cnt=max(1,math.ceil(L/5))
  for j in range(cnt):
   f=j/cnt;x=a[0]+dx*f;z=a[1]+dz*f
   if inside(x,z,core,120) or inside(x,z,[C['x0'],C['z0'],C['x1'],C['z1']],50):continue
   points.append([x,z,total+L*f,dx/L,dz/L,None])
  total+=L
 if len(points)>=8:rows.append({'name':name,'id':rid,'type':t,'length':total,'pts':points})
for f in sorted((ref/'mdt50').glob('*.tif')):
 ds=gdal.Open(str(f));g=ds.GetGeoTransform();A=ds.ReadAsArray();x0,dx,_,y0,_,dy=g
 bx=x0+A.shape[1]*dx;by=y0+A.shape[0]*dy
 for row in rows:
  for p in row['pts']:
   x,z,s,u,v,h=p
   if h is not None:continue
   X,Y=en(x,z)
   if not x0+3<X<bx-3 or not by+3<Y<y0-3:continue
   samples=[]
   for shift in (-1.1,0,1.1):
    X,Y=en(x-shift*v,z+shift*u);ix=int((X-x0)/dx);iy=int((y0-Y)/-dy);samples.append(float(A[iy,ix]))
   if min(samples)<-30000 or max(samples)-min(samples)>.95:continue
   p[-1]=float(np.median(samples))-origin
 del A,ds
result=[];groups=collections.defaultdict(list);counts=0
for row in rows:
 pts=row['pts'];valid=[p for p in pts if p[-1] is not None]
 if len(valid)<8:continue
 errors=[]
 for x,z,s,u,v,h in valid:
  oldH=sample(arr,M,x,z);errors.append([x,z,s,oldH,h,h-oldH])
 counts+=len(errors);d=np.array([p[-1]for p in errors])
 # Runs lasting >=30m, coherent deviation and measured grade <=15%.
 runs=[];cur=[]
 for p in errors:
  if abs(p[-1])>=.8 and (not cur or p[2]-cur[-1][2]<=7.0 and p[-1]*cur[-1][-1]>0 and abs((p[4]-cur[-1][4])/max(p[2]-cur[-1][2],.1))<=.15):cur.append(p)
  else:
   if len(cur)>=7 and cur[-1][2]-cur[0][2]>=30:runs.append(cur)
   cur=[p] if abs(p[-1])>=.8 else []
 if len(cur)>=7 and cur[-1][2]-cur[0][2]>=30:runs.append(cur)
 for run in runs:
  md=float(np.median([p[-1]for p in run]));mx=max(abs(p[-1])for p in run);L=run[-1][2]-run[0][2];x,z=np.mean(np.array(run)[:,:2],axis=0)
  rec={'name':row['name'],'id':row['id'],'type':row['type'],'length':round(L,1),'medianDelta':round(md,2),'maxAbsDelta':round(mx,2),'center':[round(float(x),1),round(float(z),1)],'samples':len(run),'points':[[round(t,3)for t in p]for p in run]}
  result.append(rec);groups[(int(x//250),int(z//250))].append(rec)
print('ordinary road rows',len(rows),'valid points',counts,'candidate runs',len(result),'named streets',len({r['name']for r in result}))
for k,v in sorted(groups.items(),key=lambda x:-sum(a['length']*abs(a['medianDelta'])for a in x[1]))[:12]:print(k,round(sum(a['length']for a in v),1),[(a['name'],a['medianDelta'],a['length'])for a in sorted(v,key=lambda a:-abs(a['medianDelta'])*a['length'])[:5]])
out.write_text(json.dumps({'ordinaryRoadRows':len(rows),'sampleCount':counts,'candidateRuns':sorted(result,key=lambda a:-abs(a['medianDelta'])*a['length']),'method':'Static outside-core base MDT25 vs paired CNIG MDT50cm 2024 NPC01; not current runtime road surface, protected cases excluded provisionally.'},indent=2))
