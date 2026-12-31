"""Public OSM point features: derive game-local position and representative style.
Only mapped nodes within the playable area, near mapped public streets or green
surfaces. No access, private ownership, species or engineering dimensions inferred.
OSM coordinates/IDs licensed ODbL; raw inputs are never bundled in the game."""
import json,math,sys,collections
from pathlib import Path
from scipy.spatial import cKDTree
ROOT=Path(__file__).resolve().parents[2]
S=json.loads((ROOT/'data/sector.json').read_text());E=json.loads((ROOT/'data/expansion.json').read_text());plots=json.loads((ROOT/'data/urban_plots.json').read_text())
lon,lat=S['origin'];B=E['bounds'];scale=111320*math.cos(math.radians(lat))
def pos(r):return round((r['lon']-lon)*scale,2),round((lat-r['lat'])*111132,2)
def bounds(q):return [min(p[0] for p in q),min(p[1] for p in q),max(p[0] for p in q),max(p[1] for p in q)]
def inside(x,z,q):return sum((a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0] for a,b in zip(q,q[1:]+q[:1]))%2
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
def contained(g,x,z):
 return any(a<=x<=c and b<=z<=d and inside(x,z,q) and not any(inside(x,z,h)for h in holes) for (a,b,c,d),q,holes in g.at(x,z))
blds=polygrid((r[0],[])for r in S['b']+E['b'])
yards=polygrid((q[0],q[1:]) for q in plots['plots'])
green=polygrid((q,[])for q in S['p']+E['p'])
motor={'motorway','trunk','primary','secondary','tertiary','unclassified','residential','service','living_street','motorway_link','primary_link','secondary_link','tertiary_link','trunk_link'}
ped={'footway','path','pedestrian','steps','track'}
roads=Grid()
for q,w,k,name,*_ in S['r']+E['r']:
 if k not in motor|ped|{'cycleway'}:continue
 for a,b in zip(q,q[1:]):
  dx,dz=b[0]-a[0],b[1]-a[1];L=dx*dx+dz*dz
  if L<=1e-8:continue
  r=w/2+30
  roads.add((min(a[0],b[0])-r,min(a[1],b[1])-r,max(a[0],b[0])+r,max(a[1],b[1])+r),(a[0],a[1],dx,dz,L,w,k,name))
def near(x,z):
 q=[]
 for a,b,dx,dz,L,w,k,name in roads.at(x,z):
  t=max(0,min(1,((x-a)*dx+(z-b)*dz)/L))
  X,Z=a+t*dx,b+t*dz;d=math.hypot(x-X,z-Z)
  if d<30+w/2:q.append((d,w,k,name,X,Z,dx,dz))
 return q
old={'bench':S['street']['bench']+[r[0]for r in S['coreDetails']['benches']],
     'lamp':S['street']['lamp'],'tree':[r[:2]for r in S['t']+E['t']]+[r[0]for r in S['coreDetails']['treeInfo']]}
trees=cKDTree(old['tree']);oldindex={k:cKDTree(v)for k,v in old.items()}
out={k:[]for k in old};audit={k:[]for k in old};reject=collections.Counter()
boundary=json.loads(Path(sys.argv[3]).read_text())
assert len(boundary['features'])==1 and boundary['features'][0]['geometry']['type']=='Polygon'
geo=boundary['features'][0]['geometry']['coordinates']
def in_municipio(r):return inside(r['lon'],r['lat'],geo[0]) and not any(inside(r['lon'],r['lat'],q) for q in geo[1:])
inputs=[json.loads(Path(f).read_text())for f in sys.argv[1:3]]
for data in inputs:
 assert 'remark' not in data and data['osm3s']['copyright'].find('ODbL')>=0
 for n in data['elements']:
  if n['type']!='node':continue
  t=n['tags'];typ='tree' if t.get('natural')=='tree' else 'bench' if t.get('amenity')=='bench' else 'lamp' if t.get('highway')=='street_lamp' else None
  if not typ:continue
  if not in_municipio(n):reject[typ+' fuera del municipio']+=1;continue
  x,z=pos(n);r=.36 if typ=='tree' else .2 if typ=='lamp' else 1.0
  if not (B[0]+2<x<B[2]-2 and B[1]+2<z<B[3]-2):reject[typ+' bounds']+=1;continue
  if oldindex[typ].query([x,z])[0]< (2.1 if typ=='tree' else 1.5):reject[typ+' old']+=1;continue
  if contained(blds,x,z) or contained(yards,x,z):reject[typ+' footprint or parcel']+=1;continue
  nrs=near(x,z)
  m=[v for v in nrs if v[2] in motor|{'cycleway'}]
  if any(d<w*.5+r+.22 for d,w,*_ in m):reject[typ+' road']+=1;continue
  pp=[v for v in nrs if v[2] in ped]
  if typ=='tree' and any(d<w*.5+.35 for d,w,*_ in pp):reject[typ+' path']+=1;continue
  # Proximity to mapped street/pedestrian or green area; do not infer access.
  if not any(d<18 and k not in {'motorway','motorway_link','track'} for d,w,k,*_ in nrs) and not contained(green,x,z):
   reject[typ+' unsupported']+=1;continue
  nearwalk=min(pp,key=lambda v:v[0],default=None);nearroad=min(m,key=lambda v:v[0],default=None)
  if typ=='tree':
   leaf=1 if t.get('leaf_type')=='needleleaved' else 0
   # Only leaf type is drawn where present; generic size varies by mapped point, no species guess.
   row=[x,z,leaf]
  elif typ=='bench':
   angle=None
   try:angle=-math.radians(float(t.get('direction',''))%360)
   except ValueError:pass
   v=nearwalk or nearroad
   if angle is None:angle=-math.atan2(v[-1],v[-2]) if v else 0
   material={'metal':1,'steel':1,'stone':2,'concrete':2}.get(t.get('material'),0)
   back=0 if t.get('backrest')=='no' else 1
   row=[x,z,round(angle,4),material,back]
  else:
   v=nearroad or nearwalk
   angle=math.atan2(v[4]-x,v[5]-z) if v else 0
   row=[x,z,round(angle,4)]
  out[typ].append(row);audit[typ].append({'id':n['id'],'position':row,'tags':{k:t[k]for k in ('leaf_type','material','backrest','direction','lamp_type')if k in t}})
for k in out:
 assert len(out[k])==len(audit[k])
 print(k,len(out[k]), {key:v for key,v in reject.items()if key.startswith(k)})
(ROOT/'src/game/mobiliario_osm_data.js').write_text('/* © OpenStreetMap contributors, ODbL 1.0; local point features */\nconst mappedFurniture209Data='+json.dumps(out,separators=(',',':'))+';\n')
(ROOT/'inventario/MOBILIARIO-OSM-v209.json').write_text(json.dumps({'source':'https://www.openstreetmap.org/copyright','boundarySource':'https://datosabiertos.rivasciudad.es/dataset/termino-municipal','boundaryLicense':'Creative Commons Attribution (as listed in the CKAN dataset)','sourceTimestamp':[d['osm3s']['timestamp_osm_base']for d in inputs],'candidates':audit,'rejected':dict(reject)},indent=2))
