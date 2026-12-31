"""OSM public bus-stop/platform, waste basket and bike-stand points. Derived
location retained; no private access, exact dimensions, route timetable,
security or live movement inferred. Only visible street furniture."""
import json,math,sys,collections
from pathlib import Path
R,F=map(Path,sys.argv[1:]);S=json.loads((R/'data/sector.json').read_text());E=json.loads((R/'data/expansion.json').read_text());plots=json.loads((R/'data/urban_plots.json').read_text());lon,lat=S['origin'];B=E['bounds'];scale=111320*math.cos(math.radians(lat))
def pos(r):return round((r['lon']-lon)*scale,2),round((lat-r['lat'])*111132,2)
def bounds(q):return [min(p[0]for p in q),min(p[1]for p in q),max(p[0]for p in q),max(p[1]for p in q)]
def inside(x,z,q):return sum((a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]for a,b in zip(q,q[1:]+q[:1]))%2
class Grid:
 def __init__(self,cell=32):self.c=cell;self.d=collections.defaultdict(list)
 def keys(self,b):return ((i,j)for i in range(math.floor(b[0]/self.c),math.floor(b[2]/self.c)+1)for j in range(math.floor(b[1]/self.c),math.floor(b[3]/self.c)+1))
 def add(self,b,item):
  for key in self.keys(b):self.d[key].append(item)
 def at(self,x,z):return self.d.get((math.floor(x/self.c),math.floor(z/self.c)),[])
def polygrid(rows):
 g=Grid()
 for q,holes in rows:
  if len(q)>=3:
   bb=bounds(q);g.add(bb,(bb,q,holes))
 return g
def contained(g,x,z):return any(a<=x<=c and b<=z<=d and inside(x,z,q) and not any(inside(x,z,h)for h in holes) for (a,b,c,d),q,holes in g.at(x,z))
blds=polygrid((r[0],[])for r in S['b']+E['b']);yards=polygrid((q[0],q[1:])for q in plots['plots']);green=polygrid((q,[])for q in S['p']+E['p'])
motor={'motorway','trunk','primary','secondary','tertiary','unclassified','residential','service','living_street','motorway_link','primary_link','secondary_link','tertiary_link','trunk_link'};ped={'footway','path','pedestrian','steps','track'};roads=Grid()
for q,w,k,name,*_ in S['r']+E['r']:
 if k not in motor|ped|{'cycleway'}:continue
 for a,b in zip(q,q[1:]):
  dx,dz=b[0]-a[0],b[1]-a[1];L=dx*dx+dz*dz
  if L<=1e-8:continue
  r=w/2+30;roads.add((min(a[0],b[0])-r,min(a[1],b[1])-r,max(a[0],b[0])+r,max(a[1],b[1])+r),(a[0],a[1],dx,dz,L,w,k,name))
def nearest(x,z):
 q=[]
 for a,b,dx,dz,L,w,k,name in roads.at(x,z):
  t=max(0,min(1,((x-a)*dx+(z-b)*dz)/L));X,Z=a+t*dx,b+t*dz;d=math.hypot(x-X,z-Z)
  if d<30+w/2:q.append((d,w,k,name,X,Z,dx,dz))
 return q
boundary=json.loads((R/'data/municipal_boundary_209.geojson').read_text());geo=boundary['features'][0]['geometry']['coordinates'];data=json.loads((F/'public_furniture.json').read_text());assert 'remark'not in data and 'ODbL'in data['osm3s']['copyright']
# Guard existing mapped vegetation and furniture, no exact species inference.
occupied=Grid(8)
def add(x,z,kind,r):occupied.add([x-r-2,z-r-2,x+r+2,z+r+2],(x,z,kind,r))
for x,z,*_ in S['t']+E['t']:add(x,z,'tree',.65)
for q,*_ in S['coreDetails']['treeInfo']:add(*q,'tree',.65)
for q in S['street']['bench']:add(*q,'bench',.9)
for q,*_ in S['coreDetails']['benches']:add(*q,'bench',.9)
for q in S['street']['lamp']:add(*q,'lamp',.3)
text=(R/'src/game/mobiliario_osm_data.js').read_text();f=json.JSONDecoder().raw_decode(text.split('const mappedFurniture209Data=',1)[1])[0]
for k,rows in f.items():
 for x,z,*_ in rows:add(x,z,k,.7 if k=='tree'else .9 if k=='bench'else .3)
# points within exact source polygon or public paved road clearance rejected.
def safe(x,z,r=.10):
 if not(B[0]+2<x<B[2]-2 and B[1]+2<z<B[3]-2)or contained(blds,x,z)or contained(yards,x,z):return False
 if any(d<w*.5+r+.22 for d,w,k,*_ in nearest(x,z)if k in motor|{'cycleway'}):return False
 return True
def noOccupied(x,z,r):return not any(math.hypot(x-X,z-Z)<r+rad for X,Z,k,rad in occupied.at(x,z))
result=[];rej=collections.Counter();counts=collections.Counter()
for node in data['elements']:
 if node['type']!='node':continue
 t=node['tags'];k='bus'if t.get('highway')=='bus_stop'or (t.get('public_transport')=='platform'and t.get('bus')=='yes')else 'bin'if t.get('amenity')=='waste_basket'else 'bike'if t.get('amenity')=='bicycle_parking'else None
 if not k:continue
 counts[k]+=1
 if not inside(node['lon'],node['lat'],geo[0]) or any(inside(node['lon'],node['lat'],q)for q in geo[1:]):rej[k+' outside municipality']+=1;continue
 x,z=pos(node);v=nearest(x,z);m=[a for a in v if a[2]in motor and a[2] not in {'motorway','motorway_link','trunk','trunk_link','service'}];pp=[a for a in v if a[2]in ped]
 road=min(m,key=lambda a:a[0],default=None);path=min(pp,key=lambda a:a[0],default=None)
 if k=='bus' and (not road or road[0]>28):rej[k+' absent adjacent public street']+=1;continue
 if k!='bus' and not ((road and road[0]<20)or(path and path[0]<12)or contained(green,x,z)):rej[k+' unsupported']+=1;continue
 if k=='bike' and t.get('bicycle_parking')!='stands':rej[k+' unspecified/other type']+=1;continue
 if not safe(x,z,.20)or not noOccupied(x,z,.30):rej[k+' unsafe/duplicate']+=1;continue
 # Local x-axis parallel to public street/path; front faces nearest road.
 v0=road or path
 if v0:
  ux,uz=v0[-2],v0[-1];L=math.hypot(ux,uz);ux/=L;uz/=L;nx,nz=-uz,ux
  if (v0[4]-x)*nx+(v0[5]-z)*nz<0:ux,uz,nx,nz=-ux,-uz,-nx,-nz
 else:ux,uz,nx,nz=1,0,0,1
 yaw=math.atan2(-uz,ux)
 # dimensions representative, sheltered only when tagged and both entire corners and prior furniture clear.
 shelter=bool(k=='bus'and t.get('shelter')=='yes')
 def footprint(width,depth,r=.05):
  pts=[(x+ux*u+nx*v,z+uz*u+nz*v)for u in [-width/2,0,width/2]for v in [-depth/2,0,depth/2]]
  return all(safe(X,Z,r)and noOccupied(X,Z,.16)for X,Z in pts)
 if shelter and not footprint(2.8,1.15,.12):shelter=False;rej['bus shelter too little free space']+=1
 if k=='bike' and not footprint(1.7,.7,.15):rej[k+' footprint unsafe']+=1;continue
 if k=='bin' and not footprint(.40,.40,.10):rej[k+' footprint unsafe']+=1;continue
 rad=1.55 if shelter else .9 if k=='bike'else .3;add(x,z,k,rad)
 result.append({'osmId':node['id'],'kind':k,'position':[x,z,round(yaw,5)],'shelter':shelter,'shelterMapped':t.get('shelter')=='yes'if k=='bus'else False,'publicName':t.get('name','')if k=='bus'else '', 'nearStreet':road[3]if road else '', 'sourceType':t.get('bicycle_parking','')if k=='bike'else ''})
print('source',counts,'accepted',collections.Counter(r['kind']for r in result),'shelter',sum(r['shelter']for r in result),'rejected',rej)
(F/'design288.json').write_text(json.dumps({'records':result,'sourceCounts':dict(counts),'rejected':dict(rej),'source':'https://www.openstreetmap.org/copyright','sourceTimestamp':data['osm3s']['timestamp_osm_base']},separators=(',',':'),ensure_ascii=False))
