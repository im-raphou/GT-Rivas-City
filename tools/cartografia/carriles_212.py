"""Indicative lane markings for one-way asphalt OSM cycleways, photo-confirmed corridors only.
Plan section positions from mapped axes; the renderer accepts only supported asphalt. No new junctions."""
import math,json,sys,collections
from pathlib import Path
R=Path(sys.argv[1]).resolve(); sys.path.insert(0,str(R/'tools/cartografia'))
def inside(x,z,q):return sum((a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]for a,b in zip(q,q[1:]+q[:1]))%2
class Grid:
 def __init__(self):self.d=collections.defaultdict(list)
 def add(self,q,item,pad=0):
  a,c=min(x for x,z in q)-pad,max(x for x,z in q)+pad;b,d=min(z for x,z in q)-pad,max(z for x,z in q)+pad
  for i in range(math.floor(a/32),math.floor(c/32)+1):
   for j in range(math.floor(b/32),math.floor(d/32)+1):self.d[i,j].append(item)
 def at(self,x,z):return self.d.get((math.floor(x/32),math.floor(z/32)),[])

def rd(k):return json.loads((R/'data'/f'{k}.json').read_text())
D,E=rd('sector'),rd('expansion')
lon,lat=D['origin']; scale=111320*math.cos(math.radians(lat))
boundary=json.loads((R/'data/municipal_boundary_209.geojson').read_text())['features'][0]['geometry']['coordinates']
def municipio(x,z):return inside(lon+x/scale,lat-z/111132,boundary[0]) and not any(inside(lon+x/scale,lat-z/111132,h)for h in boundary[1:])
# Eight PNOA scenes checked; only these bands in the photographed named avenues.
frames=[(453000,4469400),(454200,4469400),(454800,4469400),(455400,4469400),(456000,4467000),(456000,4467600),(456000,4464600),(456600,4464000)]
e,n,a,b,c,d=rd('citywide')['georef']
def ortho(p):
 x,z=p;X=e+a*x+c*z;Z=n+b*x+d*z
 return any(u-23<X<u+623 and v-23<Z<v+623 for u,v in frames)
def canon(n):return n.lower().replace('de las víctimas','víctimas')
allow=['avenida víctimas del terrorismo','paseo de las provincias','avenida de pilar miró','avenida de ángel saavedra','avenida de francia','avenida del campillo de san isidro']
G=Grid()
for q,w,k,name in D['r']+E['r']:
 if k not in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk') and not k.endswith('_link'):continue
 for a0,b0 in zip(q,q[1:]):
  dx,dz=b0[0]-a0[0],b0[1]-a0[1];L=math.hypot(dx,dz)
  if L>.05:G.add([a0,b0],(a0,b0,dx/L,dz/L,L,w,name,k),12)
def nearest(p,r):
 a,b,ux,uz,L,*_=r
 t=max(0,min(L,(p[0]-a[0])*ux+(p[1]-a[1])*uz));x=a[0]+t*ux;z=a[1]+t*uz
 return math.hypot(x-p[0],z-p[1]),(x,z)
selected=[];reject=collections.Counter()
for row,tag in zip(E['r'],E['rTags']):
 q,w,k,name=row
 if k!='cycleway' or tag[4]!='asphalt' or tag[1]!='no' or tag[2] not in ('0','') or tag[3]!='yes':continue
 # Avoid prior Levante, Sanidad, bridges and unsurveyed minor links.
 if tag[0] in ('1238552576','1238552587','1236679779'):continue
 length=sum(math.dist(a,b) for a,b in zip(q,q[1:]));along=0
 if length<18:continue
 runs=[];last=None
 for A,B in zip(q,q[1:]):
  L=math.dist(A,B)
  if L<.06:continue
  ux,uz=(B[0]-A[0])/L,(B[1]-A[1])/L
  steps=math.ceil(L/1.5)
  for j in range(steps):
   dt=L/steps;s=along+(j+.5)*dt;m=((j+.5)/steps)
   x,z=A[0]+(B[0]-A[0])*m,A[1]+(B[1]-A[1])*m
   if s<5 or length-s<5 or not ortho((x,z)) or not municipio(x,z):last=None;continue
   near=[(nearest((x,z),r),r)for r in G.at(x,z)]
   near.sort(key=lambda t:t[0][0]);nearestway=next((v for v in near if canon(v[1][-2]) in allow and abs(ux*v[1][2]+uz*v[1][3])>.94),None)
   if not nearestway:last=None;reject['no parallel named lane']+=1;continue
   (dist,(cx,cz)),r=nearestway
   # Delineation stays beside rather than through ordinary travel axis.
   if not 2.45<=dist<=4.05 or any(dd<1.80 for ((dd,_),m) in near):last=None;reject['central road space']+=1;continue
   # No junction/crossing markings; reject close transverse roads.
   if any(dd < max(4.5,m[5]*.5+2.3) and abs(m[2]*ux+m[3]*uz)<.80 for ((dd,_),m) in near):last=None;reject['junction']+=1;continue
   nx,nz=(cx-x)/dist,(cz-z)/dist
   # Source trace is the bicycle centreline, not a lane edge. Use a
   # representative 1.30 m band and car-facing separation.
   p0=[round(x-ux*dt/2,3),round(z-uz*dt/2,3)]
   p1=[round(x+ux*dt/2,3),round(z+uz*dt/2,3)]
   side=1 if nx*-uz+nz*ux>=0 else -1
   key=(r[-2],side)
   if last is None or last['street']!=key[0] or last['side']!=key[1] or math.dist(last['axis'][-1],p0)>.02:
    last={'osm':tag[0],'street':key[0],'side':side,'axis':[p0,p1]};runs.append(last)
   else:last['axis'].append(p1)
  along+=L
 for rec in runs:
  if sum(math.dist(a,b)for a,b in zip(rec['axis'],rec['axis'][1:]))>=10:selected.append(rec)
# Collapse collinear subdivisions to reduce file size (the renderer resamples).
for r in selected:
 q=r['axis'];out=[q[0]]
 for i in range(1,len(q)-1):
  a,b,c=out[-1],q[i],q[i+1];u,v=b[0]-a[0],b[1]-a[1];d=math.hypot(u,v)
  if d and abs(u*(c[1]-a[1])-v*(c[0]-a[0]))/d<.003:continue
  out.append(b)
 out.append(q[-1]);r['axis']=out
stats=collections.Counter()
for r in selected:stats[r['street']]+=sum(math.dist(a,b)for a,b in zip(r['axis'],r['axis'][1:]))
out={'frames':frames,'runs':selected,'lengths':dict(stats),'reject':dict(reject)}
# Production keeps only the two avenues with valid existing road support.
# Victimas and Campillo require measured road-section correction first.
if '--production' in sys.argv:
 out['runs']=[r for r in selected if r['street'] in ('Paseo de las Provincias','Avenida de Pilar Miró')]
Path(sys.argv[2]).write_text(json.dumps(out,ensure_ascii=False,indent=2))
print('runs',len(selected),'ways',len(set(r['osm']for r in selected)),'lengths',stats,'reject',reject)
