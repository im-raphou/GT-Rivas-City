"""Conservative reclassification of exterior model mass. Official residential
building-parent attributes used only in local matching; no cadastral IDs,
number of dwellings, addresses or ownership information emitted."""
import json,re,sys,collections,math,zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr
R=Path(sys.argv[1]).resolve();sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.d,inv.e;allrows=D['b']+E['b'];cnt=collections.Counter(r[3]for r in allrows)
existing=set()
for p in (R/'src/places').glob('*.js'):existing.update(re.findall(r'["\']([0-9]{6,})["\']',p.read_text()))
existing.update(D.get('roofTiers',{}));existing.update(D.get('coreFacade',{}))
e,n,ex,nx,ez,nz=inv.relief['georef']
def poly(q,holes=()):
 g=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  r=ogr.Geometry(ogr.wkbLinearRing)
  for a,b in xy:r.AddPoint_2D(a,b)
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid() else g.Buffer(0)
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryName() in ('MULTIPOLYGON','GEOMETRYCOLLECTION'):
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def merge(gs):
 out=None
 for g in gs:out=g.Clone()if out is None else out.Union(g)
 return out
def geometry(o):
 pp=[]
 for z in o.findall('.//{*}PolygonPatch'):
  def read(n):
   vs=list(map(float,n.text.split()));return [inv.local(x,y) for x,y in zip(vs[::2],vs[1::2])]
  out=z.find('./{*}exterior/{*}LinearRing/{*}posList')
  if out is not None and out.text:
   pp.append(poly(read(out),[read(h) for h in z.findall('./{*}interior/{*}LinearRing/{*}posList')]))
 return merge(pp)if pp else None
def cells(g):
 lo,hi,b,t=g.GetEnvelope()
 return [(x,z)for x in range(math.floor(lo/45),math.floor(hi/45)+1)for z in range(math.floor(b/45),math.floor(t/45)+1)]
def frame(q):
 x,z=inv.center(q);a=e+x*ex+z*ez;b=n+x*nx+z*nz
 return f'{math.floor(a/600)*600}-{math.floor(b/600)*600}'
lon0,lat0=D['origin'];scale=111320*math.cos(math.radians(lat0));local=lambda a,b:((a-lon0)*scale,(lat0-b)*111132)
bd=json.loads((R/'data/municipal_boundary_209.geojson').read_text())['features'][0]['geometry']['coordinates']
municipal=poly([local(a,b)for a,b,*_ in bd[0]],[[local(a,b)for a,b,*_ in r]for r in bd[1:]])
rows={};grid=collections.defaultdict(list);masks=collections.defaultdict(list);allpolys={};rej=collections.Counter()
for j,(q,h,k,id,profile,floors,*_) in enumerate(allrows):
 if len(q)<3 or profile=='canopy':continue
 g=poly(q)
 if g.IsEmpty()or not g.IsValid()or g.GetGeometryName()!='POLYGON'or abs(g.GetArea()-inv.area(q))>.1:continue
 allpolys[j]=g
 for c in cells(g):masks[c].append(j)
 if id in existing or cnt[id]!=1 or profile!='apartments' or k or len(q)>160 or not 38<=g.GetArea()<=320:continue
 if not municipal.Contains(g.Centroid()):continue
 rows[j]=(id,g,q,h,profile,floors,frame(q))
 for c in cells(g):grid[c].append(j)
print('target parents',len(rows),flush=True)
matches=collections.defaultdict(list);overlaps=collections.defaultdict(int);parents=[]
with zipfile.ZipFile(sys.argv[2]) as z:
 with z.open(next(n for n in z.namelist()if n.endswith('building.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    g=geometry(o)
    if g and not g.IsEmpty() and g.IsValid():
     near={j for c in cells(g)for j in grid.get(c,[])}
     for j in near:
      p=rows[j][1]
      if not g.Intersects(p):continue
      a=p.Intersection(g).GetArea();rel=a/p.GetArea()
      if rel<.04:continue
      overlaps[j]+=1
      if o.findtext('./{*}currentUse','')!='1_residential' or o.findtext('./{*}numberOfDwellings','0')!='1':continue
      if rel<.90 or a/g.GetArea()<.90:continue
      nf=o.findtext('./{*}numberOfFloorsAboveGround','0');nf=int(nf)if nf.isdigit()else 0
      matches[j].append((rel,a/g.GetArea(),nf))
    o.clear()
   elif k=='featureMember':o.clear()
qualified={j:v[0]for j,v in matches.items()if len(v)==1 and overlaps[j]==1}
print('qualified parent matches',len(qualified),collections.Counter(rows[j][6]for j in qualified),flush=True)
# Match explicit aboveground levels with full coverage of the modeled structure.
subgrid=collections.defaultdict(list);parts=[]
for j in qualified:
 for c in cells(rows[j][1]):subgrid[c].append(j)
matches2=collections.defaultdict(list)
with zipfile.ZipFile(sys.argv[2]) as z:
 with z.open(next(n for n in z.namelist()if 'buildingpart.gml' in n.lower()))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    nf=o.findtext('./{*}numberOfFloorsAboveGround','0')
    if nf.isdigit() and 0<int(nf)<=12:
     g=geometry(o)
     if g and not g.IsEmpty() and g.IsValid():
      for j in {j for c in cells(g)for j in subgrid.get(c,[])}:
       p=rows[j][1]
       if g.Intersects(p):
        sec=p.Intersection(g)
        if sec.GetArea()>.12:matches2[j].append((int(nf),sec))
    o.clear()
   elif k=='featureMember':o.clear()
# Retain a strong match with one or several observed above-ground levels.
# Fill only narrow boundary residuals; preserve the external OSM outline.
def rings(g):return [[[round(x,5),round(z,5)]for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]]for i in range(g.GetGeometryCount())]
def linelen(g):
 if g.GetGeometryName() in ('LINESTRING','LINEARRING','MULTILINESTRING'):return g.Length()
 if g.GetGeometryName()=='GEOMETRYCOLLECTION':return sum(linelen(g.GetGeometryRef(i))for i in range(g.GetGeometryCount()))
 return 0
out={};audit=[]
for j,match in qualified.items():
 id,p,q,h,profile,floors,fr=rows[j];area=p.GetArea()
 conflict=False
 for ii in {k for c in cells(p)for k in masks[c] if k!=j}:
  if p.Intersects(allpolys[ii])and p.Intersection(allpolys[ii]).GetArea()>1:conflict=True;break
 if conflict:rej['neighbor overlap']+=1;continue
 by={}
 for n,g in matches2[j]:by[n]=g if n not in by else by[n].Union(g)
 if not by:rej['no floors']+=1;continue
 union=merge(by.values());cov=union.GetArea()/area;over=sum(g.GetArea()for g in by.values())/area-cov
 if cov<.94 or over>.002:rej['coverage/overlap']+=1;continue
 sig=[n for n,g in by.items()if g.GetArea()>=max(10,area*.035)]
 if not sig or max(sig)>3 or (floors and abs(int(floors)-max(sig))>1):rej['floor ambiguity']+=1;continue
 if max(by)>3 or (match[2] and abs(match[2]-max(sig))>1):rej['parent floor difference']+=1;continue
 if p.Difference(union.Buffer(.6,5)).GetArea()>max(.16,area*.0025):rej['non-edge gap']+=1;continue
 try:
  used=None;clean={}
  for n,g in sorted(by.items(),reverse=True):
   if used is not None:g=g.Difference(used)
   keep=[v for v in members(g)if v.GetArea()>=.45]
   if not keep:continue
   g=merge(keep);clean[n]=g;used=g if used is None else used.Union(g)
  if used is None or used.GetArea()/area<.93:rej['tiny gaps']+=1;continue
  for gap in members(p.Difference(used)):
   if gap.GetArea()<1e-8:continue
   _,_,n=max((sum(linelen(gap.Boundary().Intersection(a.Boundary())) for a in members(g)),-gap.Distance(g),n) for n,g in clean.items())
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
 core=j<len(D['b'])
 out[id]={'group':fr,'parts':[[n,rr[0] if core else rr]for n,rr,_ in vals],'tone':'original','areaGroup':fr,'edgeBatch':219,'edgeMethod':'strict','profile':'house'}
 audit.append({'id':id,'source':'sector'if core else'expansion','zone':fr,'area':round(area,3),'levels':sorted(set(n for n,_,_ in vals)),'previousHeight':h,'parentCoverage':round(match[0],6),'parentReverseCoverage':round(match[1],6),'floorCoverage':round(cov,6),'difference':round(err,5),'parts':len(vals),'profile':'house','previousProfile':'apartments','center':inv.center(q)})
print('accepted',len(out),collections.Counter(r['zone']for r in audit),collections.Counter(str(r['levels'])for r in audit),rej,flush=True)
Path(sys.argv[3]).write_text(json.dumps({'records':out,'audit':audit},separators=(',',':')))
