"""Conservative candidate uniform above-ground floor corrections. Public DGC
INSPIRE BU exterior polygons only. No cadastral IDs, occupancy, ownership,
addresses or access details emitted. Preserve original model footprints.
"""
import collections,math,json,re,sys,zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr
R=Path(sys.argv[1]).resolve();F=Path(__file__).parent;sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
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
  if out is not None and out.text:pp.append(poly(read(out),[read(h)for h in z.findall('./{*}interior/{*}LinearRing/{*}posList')]))
 return merge(pp)if pp else None
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryName() in ('MULTIPOLYGON','GEOMETRYCOLLECTION'):
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def rings(g):return [[[round(x,5),round(z,5)]for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]]for i in range(g.GetGeometryCount())]
def lineLen(g):
 if g.GetGeometryName()in('LINESTRING','LINEARRING','MULTILINESTRING'):return g.Length()
 if g.GetGeometryName()=='GEOMETRYCOLLECTION':return sum(lineLen(g.GetGeometryRef(i))for i in range(g.GetGeometryCount()))
 return 0
def cells(g):
 lo,hi,b,t=g.GetEnvelope();return[(x,z)for x in range(math.floor(lo/45),math.floor(hi/45)+1)for z in range(math.floor(b/45),math.floor(t/45)+1)]
def frame(q):
 x,z=inv.center(q);a=e+x*ex+z*ez;b=n+x*nx+z*nz
 return f'{math.floor(a/600)*600}-{math.floor(b/600)*600}'
lon0,lat0=D['origin'];scale=111320*math.cos(math.radians(lat0));local=lambda a,b:((a-lon0)*scale,(lat0-b)*111132)
bd=json.loads((R/'data/municipal_boundary_209.geojson').read_text())['features'][0]['geometry']['coordinates'];municipal=poly([local(a,b)for a,b,*_ in bd[0]],[[local(a,b)for a,b,*_ in r]for r in bd[1:]])
rows={};grid=collections.defaultdict(list);masks=collections.defaultdict(list);allpolys={};rej=collections.Counter()
for j,(q,h,k,id,profile,floors,*_) in enumerate(allrows):
 if len(q)<3 or profile=='canopy':continue
 g=poly(q)
 if g.IsEmpty()or not g.IsValid()or g.GetGeometryName()!='POLYGON'or abs(g.GetArea()-inv.area(q))>.1:continue
 allpolys[j]=g
 for c in cells(g):masks[c].append(j)
 if id in existing or cnt[id]!=1 or profile not in ('house','apartments') or k or len(q)>160 or not 38<=g.GetArea()<=1600 or not municipal.Contains(g.Centroid()):continue
 sec=inv.sector(*inv.center(q));rows[j]=(id,g,q,h,profile,floors,frame(q),sec)
 for c in cells(g):grid[c].append(j)
print('candidates unreferenced',len(rows),collections.Counter(r[-1]for r in rows.values()),flush=True)
matches=collections.defaultdict(list);overlaps=collections.defaultdict(int)
with zipfile.ZipFile(sys.argv[2])as z:
 with z.open(next(n for n in z.namelist()if n.endswith('building.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    g=geometry(o)
    if g and not g.IsEmpty()and g.IsValid():
     for j in {j for c in cells(g)for j in grid.get(c,[])}:
      p=rows[j][1]
      if not g.Intersects(p):continue
      a=p.Intersection(g).GetArea();rel=a/p.GetArea()
      if rel<.04:continue
      overlaps[j]+=1
      if o.findtext('./{*}currentUse','')!='1_residential'or rel<.93 or a/g.GetArea()<.93:continue
      nf=o.findtext('./{*}numberOfFloorsAboveGround','0');ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','')
      if ref:matches[j].append((rel,a/g.GetArea(),ref,int(nf)if nf.isdigit() else 0,g.Clone()))
    o.clear()
   elif k=='featureMember':o.clear()
qualified={j:v[0]for j,v in matches.items()if len(v)==1 and overlaps[j]==1};reverse={r[2]:j for j,r in qualified.items()};assert len(reverse)==len(qualified)
print('qualified residential parents',len(qualified),flush=True)
parts=collections.defaultdict(list)
with zipfile.ZipFile(sys.argv[2])as z:
 with z.open(next(n for n in z.namelist()if 'buildingpart.gml'in n.lower()))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','').split('_part')[0];nf=o.findtext('./{*}numberOfFloorsAboveGround','0')
    if ref in reverse and nf.isdigit()and int(nf)>0:
     g=geometry(o)
     if g and not g.IsEmpty()and g.IsValid()and g.GetArea()>.20:parts[reverse[ref]].append((int(nf),g.Clone()))
    o.clear()
   elif k=='featureMember':o.clear()
output=[];conflicts=[];stepped=[];steppedRecords={};steppedReject=collections.Counter()
for j,m in qualified.items():
 id,p,q,h,profile,floors,fr,sec=rows[j];A=p.GetArea();by=collections.defaultdict(float)
 for lv,g in parts[j]:
  if p.Intersects(g):by[lv]+=p.Intersection(g).GetArea()
 if not by:rej['no matching aboveground part']+=1;continue
 nf=max(by,key=by.get)
 if not 1<=nf<=12 or m[3] and m[3]!=nf:rej['parent floor conflict']+=1;continue
 if (profile=='house'and nf>3) or (profile=='apartments'and nf>12):rej['profile conflict']+=1;continue
 if any(p.Intersects(allpolys[ii])and p.Intersection(allpolys[ii]).GetArea()>1 for ii in {k for c in cells(p)for k in masks[c]if k!=j}):rej['neighbor overlap']+=1;continue
 good=[];bad=[]
 for lv,g in parts[j]:
  if not p.Intersects(g):continue
  q2=p.Intersection(g)
  if q2.GetArea()<.05:continue
  (good if lv==nf else bad).append(q2)
 G=merge(good);B=merge(bad);cov=G.GetArea()/A if G else 0;wrong=B.GetArea()/A if B else 0
 if cov<.96 or wrong>.002:
  byGeom={}
  for lv,g in parts[j]:
   if not p.Intersects(g):continue
   clip=p.Intersection(g)
   if clip.GetArea()>.05:byGeom[lv]=clip if lv not in byGeom else byGeom[lv].Union(clip)
  union=merge(byGeom.values());full=union.GetArea()/A if union else 0;over=sum(g.GetArea() for g in byGeom.values())/A-full
  sig={lv:round(g.GetArea()/A,6)for lv,g in byGeom.items() if g.GetArea()>=max(10,A*.035)}
  if full>=.965 and over<=.002 and len(sig)>=2 and max(sig)<= (3 if profile=='house' else 12):
   entry={'id':id,'source':'sector'if j<len(D['b'])else'expansion','sector':sec,'frame':fr,'profile':profile,'sourceFloors':floors,'oldHeight':h,'area':round(A,3),'parentCoverage':round(m[0],6),'parentReverseCoverage':round(m[1],6),'partCoverage':round(full,6),'overlap':round(over,6), 'significantLevels':sig,'center':inv.center(q)}
   stepped.append(entry)
   if floors and abs(int(floors)-max(sig))>1:steppedReject['explicit floor conflict']+=1;continue
   if p.Difference(union.Buffer(.6,5)).GetArea()>max(.16,A*.0025):steppedReject['non-edge gap']+=1;continue
   try:
    used=None;clean={}
    for lv,g in sorted(byGeom.items(),reverse=True):
     if used is not None:g=g.Difference(used)
     keep=[v for v in members(g)if v.GetArea()>=.45]
     if not keep:continue
     g=merge(keep);clean[lv]=g;used=g if used is None else used.Union(g)
    if used is None or used.GetArea()/A<.955:steppedReject['tiny gaps']+=1;continue
    for gap in members(p.Difference(used)):
     if gap.GetArea()<1e-8:continue
     _,_,lv=max((sum(lineLen(gap.Boundary().Intersection(a.Boundary())) for a in members(g)),-gap.Distance(g),lv)for lv,g in clean.items())
     clean[lv]=clean[lv].Union(gap)
    vals=[]
    for lv,g in sorted(clean.items()):
     for v in members(g):
      v=v.SimplifyPreserveTopology(.00055)
      if v.GetArea()<.003:continue
      rr=rings(v);vv=poly(rr[0],rr[1:]);
      if not vv.IsValid()or abs(vv.GetArea()-v.GetArea())>.018:raise ValueError()
      for part in members(vv):
       if part.GetArea()>=.003:vals.append((lv,rings(part),part.Clone()))
    if len(vals)>10 or sum(len(r)for _,rr,_ in vals for r in rr)>190:steppedReject['complexity']+=1;continue
    u=merge([a[2]for a in vals]);err=p.SymmetricDifference(u).GetArea();shared=sum(a[2].GetArea()for a in vals)-u.GetArea()
    if err>max(.07,A*.00004)or shared>.025:steppedReject['serialized gap']+=1;continue
   except Exception:steppedReject['invalid geometry']+=1;continue
   core=j<len(D['b']);rec={'group':fr,'parts':[[lv,rr[0] if core else rr]for lv,rr,_ in vals],'tone':'original','areaGroup':fr,'edgeBatch':322,'edgeMethod':'strict','profile':profile}
   if core:rec['holes']={str(i):rr[1:]for i,(_,rr,_)in enumerate(vals)if len(rr)>1}
   steppedRecords[id]=rec;entry.update({'serializedDifference':round(err,6),'serializedOverlap':round(shared,6),'parts':len(vals),'prepared':True})
  rej['coverage/other floors']+=1;continue
 # Explicit OSM floor disagreement needs separate inspection, not forced override.
 hh=nf*(2.78 if profile=='house' else 2.95)+.31
 if abs(hh-h)<1.1:rej['already similar height']+=1;continue
 result={'id':id,'source':'sector'if j<len(D['b'])else'expansion','sector':sec,'frame':fr,'profile':profile,'sourceFloors':floors,'oldHeight':h,'proposedHeight':round(hh,3),'levels':nf,'area':round(A,3),'parentCoverage':round(m[0],6),'parentReverseCoverage':round(m[1],6),'partCoverage':round(cov,6),'otherLevelsCoverage':round(wrong,6),'center':inv.center(q)}
 if floors and int(floors)!=nf:conflicts.append(result);continue
 output.append(result)
print('strong candidates',len(output),collections.Counter(x['sector']for x in output),'explicit-floor conflicts',len(conflicts),collections.Counter(x['sector']for x in conflicts),'stepped source',len(stepped),collections.Counter(x['sector']for x in stepped),'prepared',len(steppedRecords),steppedReject,'rejects',rej,flush=True)
(F/'uniform322.json').write_text(json.dumps({'records':output,'separateExplicitFloorConflicts':conflicts,'steppedCandidates':stepped,'steppedRecords':steppedRecords,'steppedRejected':dict(steppedReject),'rejected':dict(rej),'source':'DGC INSPIRE BU municipality 28123, building parent + congruent above-ground parts, no cadastral IDs stored'},ensure_ascii=False,indent=2))
