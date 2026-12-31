"""Public mapped zebra crossings, photo-review candidates only. No invented
junctions, traffic priorities, school access or exact road engineering.
Require unique nearby named local drivable axis, avoid old mapped paint and
complex junctions; later match actually rendered asphalt and both sidewalks."""
import json,sys,math,collections
from pathlib import Path
from osgeo import ogr
R,F=map(Path,sys.argv[1:]);D=json.load(open(R/'data/sector.json'));E=json.load(open(R/'data/expansion.json'));bd=json.load(open(R/'data/municipal_boundary_209.geojson'))['features'][0]['geometry']['coordinates'];e,n,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef'];lon,lat=D['origin'];scale=111320*math.cos(math.radians(lat));local=lambda a,b:((a-lon)*scale,(lat-b)*111132)
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for rr in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for x,z,*_ in rr:t.AddPoint_2D(x,z)
  t.CloseRings();p.AddGeometry(t)
 return p
municipal=poly([local(x,y)for x,y,*_ in bd[0]],[[local(x,y)for x,y,*_ in q]for q in bd[1:]])
def near(x,z,a,b):
 u,v=b[0]-a[0],b[1]-a[1];L=math.hypot(u,v)
 if L<.01:return(1e6,0,0,0)
 t=max(0,min(1,((x-a[0])*u+(z-a[1])*v)/(L*L)));return(math.hypot(x-a[0]-u*t,z-a[1]-v*t),u/L,v/L,t)
def frame(x,z):A,B=e+x*ex+z*ez,n+x*nx+z*nz;return f'{math.floor(A/600)*600}-{math.floor(B/600)*600}'
frames={x.stem for x in (F.parent/'ref293/ortos').glob('*.jpg')};grid=collections.defaultdict(list);cell=32
for q,w,k,name,*_ in D['r']+E['r']:
 if k not in ('residential','tertiary','secondary','unclassified','living_street','primary')or not name or not 4.5<=w<=11:continue
 for a,b in zip(q,q[1:]):
  if math.dist(a,b)<2:continue
  for i in range(math.floor((min(a[0],b[0])-6)/cell),math.floor((max(a[0],b[0])+6)/cell)+1):
   for j in range(math.floor((min(a[1],b[1])-6)/cell),math.floor((max(a[1],b[1])+6)/cell)+1):grid[i,j].append((a,b,w,k,name))
old=[q for q in D['coreDetails']['crossings']];inst=[]
for r in D['b']+E['b']:
 if r[4]=='institution':inst.extend(r[0])
raw=json.load(open(F/'osm_crossings.json'));assert 'remark'not in raw and 'ODbL'in raw['osm3s']['copyright'];out=[];rej=collections.Counter();seen=[]
for o in raw['elements']:
 t=o.get('tags',{});c=t.get('crossing','');m=t.get('crossing:markings','')
 if m!='zebra' and c!='zebra':continue
 if c in ('unmarked','no','traffic_signals') or t.get('crossing:island')=='yes' or t.get('access')in('private','no'):rej['island/control/private']+=1;continue
 x,z=local(o['lon'],o['lat']);fr=frame(x,z)
 if False:continue
 p=ogr.Geometry(ogr.wkbPoint);p.AddPoint_2D(x,z)
 if not municipal.Contains(p):continue
 if any(min(near(x,z,a,b)[0]for a,b in zip(q,q[1:]))<8 for q in old if len(q)>1):rej['old core marking']+=1;continue
 if any(math.hypot(x-a,z-b)<25 for a,b in inst):rej['institution proximity']+=1;continue
 candidates=[]
 for a,b,w,k,name in grid[int(x//cell),int(z//cell)]:
  d,u,v,t0=near(x,z,a,b)
  if d<5:candidates.append((d,u,v,w,k,name,t0))
 if not candidates or min(a[0]for a in candidates)>1.65:rej['no axis']+=1;continue
 d,u,v,w,k,name,t0=min(candidates,key=lambda a:a[0]);
 if any(a[0]<3.2 and abs(a[1]*u+a[2]*v)<.65 for a in candidates):rej['junction ambiguity']+=1;continue
 if any(math.hypot(x-a,z-b)<7 for a,b in seen):rej['duplicate']+=1;continue
 seen.append([x,z]);out.append({'id':o['id'],'x':round(x,4),'z':round(z,4),'axis':[round(u,7),round(v,7)],'width':w,'street':name,'frame':fr,'tag':m or c,'offset':round(d,3)})
print('candidates',len(out),collections.Counter(r['frame']for r in out),rej);(F/'cross294_candidates_all.json').write_text(json.dumps(sorted(out,key=lambda a:(a['frame'],a['street'],a['x'])),ensure_ascii=False,separators=(',',':')))
