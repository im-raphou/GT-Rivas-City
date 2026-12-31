"""Match OSM explicitly mapped above-ground public exterior building parts to
already unique modeled footprints. No addresses, owner info or private use
in output. Preserve original footprint and collision."""
import json,sys,math,re,collections
from pathlib import Path
from osgeo import ogr
R=Path(sys.argv[1]).resolve();sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.load('sector'),inv.load('expansion');allrows=D['b']+E['b'];cnt=collections.Counter(r[3]for r in allrows)
existing=set()
for p in (R/'src/places').glob('*.js'):existing.update(re.findall(r'["\']([0-9]{6,})["\']',p.read_text()))
existing.update(D.get('roofTiers',{}));existing.update(D.get('coreFacade',{}))
lon0,lat0=D['origin'];scale=111320*math.cos(math.radians(lat0))
def local(lon,lat):return (round((lon-lon0)*scale,2),round((lat0-lat)*111132,2))
def poly(q,holes=()):
 g=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  r=ogr.Geometry(ogr.wkbLinearRing)
  for x,y in xy:r.AddPoint_2D(x,y)
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid() else g.Buffer(0)
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryName() in ('MULTIPOLYGON','GEOMETRYCOLLECTION'):
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def merge(gs):
 out=None
 for g in gs:out=g.Clone() if out is None else out.Union(g)
 return out
def rings(g):return [[[round(x,5),round(z,5)] for x,z,*_ in g.GetGeometryRef(j).GetPoints()[:-1]] for j in range(g.GetGeometryCount())]
def lineLen(g):
 if g.GetGeometryName() in ('LINESTRING','LINEARRING','MULTILINESTRING'):return g.Length()
 if g.GetGeometryName()=='GEOMETRYCOLLECTION':return sum(lineLen(g.GetGeometryRef(i))for i in range(g.GetGeometryCount()))
 return 0
def cells(g):
 lo,hi,b,t=g.GetEnvelope()
 return [(x,z)for x in range(math.floor(lo/45),math.floor(hi/45)+1)for z in range(math.floor(b/45),math.floor(t/45)+1)]
boundary=json.loads((R/'data/municipal_boundary_209.geojson').read_text())['features'][0]['geometry']['coordinates']
municipal=poly([local(x,z)for x,z,*_ in boundary[0]],[[local(x,z)for x,z,*_ in r]for r in boundary[1:]])
excluded=set(sys.argv[4:])
rows={};grid=collections.defaultdict(list);masks=collections.defaultdict(list);allpolys={};rej=collections.Counter()
for j,(q,h,k,id,profile,floors,*_) in enumerate(allrows):
 if len(q)<3 or profile=='canopy':continue
 g=poly(q)
 if g.IsEmpty()or not g.IsValid()or g.GetGeometryName()!='POLYGON'or abs(g.GetArea()-inv.area(q))>.1:continue
 allpolys[j]=g
 for c in cells(g):masks[c].append(j)
 if id in existing or id in excluded or cnt[id]!=1 or profile not in ('house','apartments') or k or len(q)>160 or g.GetArea()<38:continue
 if not municipal.Contains(g.Centroid()):continue
 rows[j]=(id,g,q,h,profile,floors)
 for c in cells(g):grid[c].append(j)
print('target parents',len(rows),flush=True)
d=json.load(open(sys.argv[2]));matches=collections.defaultdict(list);parts=0
for e in d['elements']:
 t=e.get('tags',{});n=t.get('building:levels','')
 if t.get('building:part')!='yes' or not n.isdigit() or not 1<=int(n)<=12 or any(k in t for k in ('min_height','building:min_level','min_level','building:min_height')):continue
 pts=[local(v['lon'],v['lat'])for v in e.get('geometry',[])]
 if len(pts)<4 or pts[0]!=pts[-1]:continue
 p=poly(pts[:-1])
 if p.GetGeometryName()!='POLYGON' or p.IsEmpty() or p.GetArea()<.5 or not p.IsValid():continue
 near={i for c in cells(p)for i in grid.get(c,[])}
 if not near:continue
 if not municipal.Contains(p.Centroid()):continue
 # Source part must belong almost entirely to one model parent;
 # discard overlapping model parents or competing ownership.
 hits=sorted((p.Intersection(rows[i][1]).GetArea(),i)for i in near if p.Intersects(rows[i][1]))
 if not hits:continue
 ar,j=hits[-1]
 if ar/p.GetArea()<.96 or len(hits)>1 and hits[-2][0]>max(.8,p.GetArea()*.018):continue
 matches[j].append((str(e['id']),p,int(n)));parts+=1
print('assigned parts',parts,'parents',len(matches),flush=True)
out={};audit=[]
for j,records in matches.items():
 id,p,q,h,profile,floors=rows[j];area=p.GetArea()
 if len(records)<2:rej['single part']+=1;continue
 near={i for c in cells(p)for i in masks[c] if i!=j};conflict=False
 for i in near:
  g=allpolys[i]
  if g.Intersects(p)and p.Intersection(g).GetArea()>1.:conflict=True;break
 if conflict:rej['other model overlap']+=1;continue
 by={}
 for code,g,n in records:
  part=p.Intersection(g)
  if part.IsEmpty()or part.GetArea()<.2:continue
  by[n]=part if n not in by else by[n].Union(part)
 if not by:continue
 union=merge(by.values());cov=union.GetArea()/area;over=sum(g.GetArea()for g in by.values())/area-cov
 if cov<.965 or over>.002:rej['coverage/overlap']+=1;continue
 sig=[n for n,g in by.items()if g.GetArea()>=max(10,area*.035)]
 if len(sig)<2:rej['no significant step']+=1;continue
 if profile=='house' and max(sig)>3:rej['house ambiguous tall']+=1;continue
 if floors and abs(max(sig)-int(floors))>1:rej['explicit levels conflict']+=1;continue
 try:
  used=None;clean={}
  for n,g in sorted(by.items(),reverse=True):
   if used is not None:g=g.Difference(used)
   keep=[v for v in members(g)if v.GetArea()>=.45]
   if not keep:continue
   g=merge(keep);clean[n]=g;used=g if used is None else used.Union(g)
  if used is None or used.GetArea()/area<.955:rej['tiny gaps']+=1;continue
  if p.Difference(used.Buffer(.55,5)).GetArea()>max(.16,area*.0025):rej['non-edge gap']+=1;continue
  for gap in members(p.Difference(used)):
   if gap.GetArea()<1e-8:continue
   _,_,n=max((sum(lineLen(gap.Boundary().Intersection(a.Boundary())) for a in members(g)),-gap.Distance(g),n) for n,g in clean.items())
   clean[n]=clean[n].Union(gap)
  vals=[]
  for n,g in sorted(clean.items()):
   for f in members(g):
    f=f.SimplifyPreserveTopology(.00055)
    if f.GetArea()<.003:continue
    for v in members(f):
     rr=rings(v);vv=poly(rr[0],rr[1:])
     if not vv.IsValid()or abs(vv.GetArea()-v.GetArea())>.018:raise ValueError('invalid')
     for z in members(vv):
      if z.GetArea()<.003:continue
      vals.append((n,rings(z),z.Clone()))
  if len(vals)>10 or any(len(rr)!=1 for _,rr,_ in vals)or sum(len(r)for _,rr,_ in vals for r in rr)>190:rej['geometry complexity']+=1;continue
  u=merge([a[2]for a in vals]);err=p.SymmetricDifference(u).GetArea();shared=sum(a[2].GetArea()for a in vals)-u.GetArea()
  if err>max(.07,area*.00004)or shared>.025:rej['serialized gap']+=1;continue
 except Exception:rej['invalid geometry']+=1;continue
 x,z=inv.center(q);en,nn,ex,nx,ez,nz=inv.relief['georef'];X=en+x*ex+z*ez;Z=nn+x*nx+z*nz
 frame=f'{math.floor(X/600)*600}-{math.floor(Z/600)*600}'
 core=j<len(D['b'])
 out[id]={'group':frame,'parts':[[n,rr[0] if core else rr]for n,rr,_ in vals],'tone':'original','areaGroup':frame,'edgeBatch':216,'edgeMethod':'strict','profile':profile}
 audit.append({'id':id,'source':'sector'if core else'expansion','zone':frame,'coverage':round(cov,6),'overlap':round(over,6),'parts':len(vals),'floors':sig,'area':round(area,3),'difference':round(err,5),'osmPartIds':[i for i,_,_ in records],'profile':profile})
print('accepted',len(out),'zones',collections.Counter(x['zone']for x in audit),'parts',sum(x['parts']for x in audit),'rejects',rej,flush=True)
Path(sys.argv[3]).write_text(json.dumps({'records':out,'audit':audit,'timestamp':d['osm3s']['timestamp_osm_base'],'excluded':sorted(excluded),'rejected':dict(rej)},separators=(',',':')))
