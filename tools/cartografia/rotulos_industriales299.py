"""Public business labels from mapped OSM shop POI and original building geometry.
Plain text signs are representative, not original logos or surveyed facade positions. Industrial footprint confirmed by prior PNOA inventory; no claim business remains open."""
import math,json,collections,re,sys
from pathlib import Path
ROOT=Path(sys.argv[1]).resolve();s=json.loads((ROOT/'data/sector.json').read_text());e=json.loads((ROOT/'data/expansion.json').read_text());d=json.loads((ROOT/'data/mapped_shops.json').read_text())
names=' '.join(x.read_text()for x in (ROOT/'src/places').glob('*.js') if not x.name.endswith('_data.js')).casefold()
b=s['b']+e['b'];cnt=collections.Counter(r[3]for r in b);by={r[3]:r for r in b}
def inside(x,z,q):return sum((a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]for a,b in zip(q,q[1:]+q[:1]))%2
def area(q):return abs(sum(x*v-u*z for (x,z),(u,v)in zip(q,q[1:]+q[:1])))*.5
def near(x,z,a,b):
 dx,dz=b[0]-a[0],b[1]-a[1];L=dx*dx+dz*dz
 if L<1e-8:return 1e6,0,a
 t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/L));X,Z=a[0]+t*dx,a[1]+t*dz;return math.hypot(x-X,z-Z),t,(X,Z)
class Grid:
 def __init__(self):self.d=collections.defaultdict(list)
 def add(self,q,item,pad=0):
  a,c=min(x for x,z in q)-pad,max(x for x,z in q)+pad;b,d=min(z for x,z in q)-pad,max(z for x,z in q)+pad
  for i in range(math.floor(a/32),math.floor(c/32)+1):
   for j in range(math.floor(b/32),math.floor(d/32)+1):self.d[i,j].append(item)
 def at(self,x,z):return self.d.get((math.floor(x/32),math.floor(z/32)),[])
build=Grid();roads=Grid()
for r in b:
 if len(r[0])>=3 and cnt[r[3]]==1:build.add(r[0],r)
for q,w,k,name,*_ in s['r']+e['r']:
 if not name or k not in ('primary','secondary','tertiary','residential','service','unclassified','living_street','pedestrian'):continue
 for a,b0 in zip(q,q[1:]):roads.add([a,b0],(a,b0,w,name),35)
boundary=json.loads((ROOT/'data/municipal_boundary_209.geojson').read_text())['features'][0]['geometry']['coordinates']
lon,lat=s['origin'];scale=111320*math.cos(math.radians(lat))
def municipio(x,z):
 X,Z=lon+x/scale,lat-z/111132
 return inside(X,Z,boundary[0]) and not any(inside(X,Z,h)for h in boundary[1:])
ind={str(x['id']) for x in json.load(open(ROOT/'inventario/INDUSTRIAS-OESTE-v165.json'))}; strong={r['id']:r for r in json.load(open(Path(sys.argv[2]).parent/'commercial299_strong.json'))}
previous=json.load(open(ROOT/'inventario/ROTULOS-OSM-v211.json'))['labels']
previous_osm={r['osm']for r in previous}
previous_buildings={r['building']for r in previous}
# A new name is added only when exactly one public commercial name can be attributed to that footprint.
poi_by=collections.defaultdict(set)
for poi,name,cat,kind,(x,z) in d:
 if not (cat=='shop' or cat=='amenity' and kind in ('restaurant','fast_food','cafe','bar','ice_cream')):continue
 if not name.strip():continue
 matches=[r for r in build.at(x,z)if inside(x,z,r[0])]
 if len(matches)==1:poi_by[matches[0][3]].add(name.casefold())
out=[];reject=collections.Counter();occupied=collections.defaultdict(list);names_on_building=set();locations=collections.defaultdict(list)

for id,name,cat,kind,(x,z) in d:
 if not (cat=='shop' and kind not in ('funeral_directors','chemist','nutrition_supplements','weapons','gun','cannabis') or cat=='amenity' and kind in ('restaurant','fast_food','cafe','bar','ice_cream')):continue
 if id in previous_osm:continue
 if not municipio(x,z):reject['outside municipality']+=1;continue
 if name.casefold() in names or not name.strip() or len(name)>60:reject['already modeled or name']+=1;continue
 exact=id.startswith('w') and id[1:] in by and cnt[id[1:]]==1
 rows=[by[id[1:]]] if exact else [r for r in build.at(x,z)if inside(x,z,r[0])]
 if len(rows)!=1:reject['ambiguous building']+=1;continue
 q,h,k,bid,profile,*_=rows[0];A=area(q)
 if (bid,name.casefold()) in names_on_building or any(math.hypot(x-a,z-b)<80 for a,b in locations[name.casefold()]):reject['duplicate name on same building']+=1;continue
 if bid not in strong or bid in previous_buildings or poi_by[bid]!={name.casefold()} or k or h<3.0 or A<50 or A>3600:reject['not unique industrial candidate']+=1;continue
 # Avoid special facade and large shopping mall interiors. Exact OSM
 # building/business association is stronger than ambiguous point matches.
 if exact and A>18000:reject['huge']+=1;continue
 orient=1 if sum(x*v-u*z for (x,z),(u,v)in zip(q,q[1:]+q[:1]))>0 else -1
 possible=[]
 for i,(a,b0)in enumerate(zip(q,q[1:]+q[:1])):
  dx,dz=b0[0]-a[0],b0[1]-a[1];L=math.hypot(dx,dz)
  if L<3.0:continue
  dist,t,C=near(x,z,a,b0);nx,nz=dz/L*orient,-dx/L*orient
  if not exact and dist>10:continue
  # The sign faces the closest mapped named road on the same side.
  U=max(.12,min(.88,t));P=(a[0]+dx*U,a[1]+dz*U)
  ways=[]
  for u,v,w,street in roads.at(*P):
   dd,_,X=near(*P,u,v)
   align=((X[0]-P[0])*nx+(X[1]-P[1])*nz)/max(.001,dd)
   if dd<=24 and dd>=1.2 and align>.65:ways.append((dd,street,align))
  if not ways:continue
  dd,street,align=min(ways)
  width=max(2.0,min(6.5,L*.64,2.4+min(len(name),45)*.095))
  if L<width+.30:continue
  U=max(width/2+.12,min(L-width/2-.12,U*L))/L
  score=dd+dist*(.4 if exact else 1.8)-align*1.8
  possible.append((score,i,U,width,street,dist))
 if not possible:reject['no confident street-facing edge']+=1;continue
 score,i,U,width,street,dist=min(possible)
 L=math.dist(q[i],q[(i+1)%len(q)]);u=U*L
 if any(abs(u-a)<(width+b0)/2+.3 for a,b0 in occupied[bid,i]):reject['crowded facade']+=1;continue
 occupied[bid,i].append([u,width]);names_on_building.add((bid,name.casefold()));locations[name.casefold()].append((x,z));out.append({'osm':id,'building':bid,'name':name if len(name)<=45 else name.split(' - ')[0],'mappedName':name,'sourceUse':strong[bid]['use'],'parentMatch':strong[bid]['parentMatch'],'reverse':strong[bid]['reverse'],'category':kind,'edge':i,'t':round(U,5),'width':round(width,3),'street':street,'exactAssociation':exact,'point':[x,z]})
excluded=set(sys.argv[3:]);out=[v for v in out if v['osm']not in excluded]
print('candidates',len(out),'exact',sum(r['exactAssociation']for r in out),reject)
print([(r['name'],r['street'])for r in out[:25]])
Path(sys.argv[2]).write_text(json.dumps({'labels':out,'rejected':dict(reject),'runtimeExcluded':sorted(excluded)},ensure_ascii=False,indent=2))
