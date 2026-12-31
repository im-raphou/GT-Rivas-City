import json,math,collections,sys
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
lo,top,hi,bottom=D['bounds'];cell=32;grid=collections.defaultdict(list);inst=collections.defaultdict(list);foot=collections.defaultdict(list)
def box(a,b,pad):
 for i in range(math.floor((min(a[0],b[0])-pad)/cell),math.floor((max(a[0],b[0])+pad)/cell)+1):
  for j in range(math.floor((min(a[1],b[1])-pad)/cell),math.floor((max(a[1],b[1])+pad)/cell)+1):yield i,j
def near(x,z,a,b):
 u,v=b[0]-a[0],b[1]-a[1];L=math.hypot(u,v)
 if L<.01:return(1e6,0,0)
 t=max(0,min(1,((x-a[0])*u+(z-a[1])*v)/(L*L)));return(math.hypot(x-a[0]-u*t,z-a[1]-v*t),u/L,v/L)
def frame(x,z):A,B=e+x*ex+z*ez,n+x*nx+z*nz;return f'{math.floor(A/600)*600}-{math.floor(B/600)*600}'
for q,w,k,name,*_ in D['r']+E['r']:
 if k not in ('residential','tertiary','secondary','unclassified','living_street','primary','service','cycleway','motorway','primary_link','secondary_link','tertiary_link','motorway_link'):continue
 for a,b in zip(q,q[1:]):
  if math.dist(a,b)<.25:continue
  for key in box(a,b,max(9,w/2+6)):grid[key].append((a,b,w,k,name))
for r in D['b']+E['b']:
 if r[4]=='institution':
  for p in r[0]:
   for key in box(p,p,40):inst[key].append(p)
# select continuous mapped sidewalk sections near public streets outside core bounds. Width is representative, not measured.
raw=json.load(open(F/'sidewalks295-all.json'))['elements'];out=[];rej=collections.Counter();
for w in raw:
 t=w.get('tags',{});wid=t.get('width');
 if t.get('footway')!='sidewalk' or t.get('access')in ('no','private','customers') or t.get('bridge')=='yes' or t.get('tunnel')=='yes' or t.get('layer','0')!='0':continue
 try:width=min(2.4,max(1.3,float(wid))) if wid else 1.65
 except:width=1.65
 if t.get('surface')in ('dirt','earth','ground','unpaved','gravel','grass'):continue
 q=[local(p['lon'],p['lat'])for p in w['geometry']];chains=[];chain=[]
 def flush():
  global chain
  if len(chain)>=2:chains.append(chain)
  chain=[]
 for a,b in zip(q,q[1:]):
  L=math.dist(a,b)
  if L<.2:continue
  K=math.ceil(L/1.5);u,v=(b[0]-a[0])/L,(b[1]-a[1])/L
  for i in range(K):
   p=[a[0]+(b[0]-a[0])*i/K,a[1]+(b[1]-a[1])*i/K];Q=[a[0]+(b[0]-a[0])*(i+1)/K,a[1]+(b[1]-a[1])*(i+1)/K];x,z=(p[0]+Q[0])/2,(p[1]+Q[1])/2;key=(int(x//cell),int(z//cell));good=False
   if not(lo-4<=x<=hi+4 and top-4<=z<=bottom+4) and not any(math.hypot(x-A,z-B)<35 for A,B in inst.get(key,())):
    pt=ogr.Geometry(ogr.wkbPoint);pt.AddPoint_2D(x,z)
    if municipal.Contains(pt):
     g=[(near(x,z,A,B),rw,k,name)for A,B,rw,k,name in grid.get(key,())];g.sort(key=lambda t:t[0][0]-t[1]/2)
     if g:
      (d,U,V),rw,k,name=g[0];margin=d-rw/2
      if k in ('residential','tertiary','secondary','unclassified','living_street','primary')and name and width/2+.18<margin<width/2+2.3 and abs(u*U+v*V)>.9:
       if all((d-rw/2)>width/2+.12 for (d,_,_),rw,_,_ in g):good=True
   if not good:flush();continue
   if not chain:chain=[(p,name),(Q,name)]
   elif chain[-1][1]==name and math.dist(chain[-1][0],p)<.05:chain.append((Q,name))
   else:flush();chain=[(p,name),(Q,name)]
 flush()
 for c in chains:
  name=c[0][1];q=[v[0]for v in c];L=sum(math.dist(a,b)for a,b in zip(q,q[1:]));
  if L<12:continue
  frameSet={frame(*p) for p in q};
  if len(frameSet)!=1:continue
  out.append({'id':w['id'],'street':name,'surface':t.get('surface','unspecified'),'width':width,'widthMeasured':bool(wid),'frame':next(iter(frameSet)),'length':round(L,2),'q':[[round(x,3),round(z,3)]for x,z in q]})
print('candidate segments',len(out),'metres',round(sum(x['length']for x in out),1),'frames',collections.Counter(x['frame']for x in out).most_common(10));out.sort(key=lambda r:r['length'],reverse=True);print(*[(r['id'],r['street'],r['length'],r['frame'])for r in out[:15]],sep='\n');(F/'sidewalks295-candidates.json').write_text(json.dumps(out,ensure_ascii=False))
