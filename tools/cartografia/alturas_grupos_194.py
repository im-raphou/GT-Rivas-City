"""Audit single OSM footprint matched to a residential DGC building parent.
Only anonymous OSM IDs and aggregated geometry are emitted; no cadastral IDs,
addresses or property references are retained in outputs.
"""
from pathlib import Path
import math,json,sys,zipfile,re
from xml.etree import ElementTree as ET
from collections import Counter,defaultdict
from osgeo import ogr
R=Path(sys.argv[1]).resolve();sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
S,E=inv.load('sector'),inv.load('expansion')
def poly(q,holes=()):
 g=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  r=ogr.Geometry(ogr.wkbLinearRing)
  for x,y in xy:r.AddPoint_2D(x,y)
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid() else g.Buffer(0)
def polys(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryName() in ('MULTIPOLYGON','GEOMETRYCOLLECTION'):
  for i in range(g.GetGeometryCount()):yield from polys(g.GetGeometryRef(i))
def union(gs):
 a=ogr.Geometry(ogr.wkbMultiPolygon)
 for g in gs:
  for p in polys(g):a.AddGeometry(p)
 return a.UnionCascaded()
def lineLen(g):
 if g.GetGeometryName() in ('LINESTRING','LINEARRING','MULTILINESTRING'):return g.Length()
 if g.GetGeometryName()=='GEOMETRYCOLLECTION':return sum(lineLen(g.GetGeometryRef(i)) for i in range(g.GetGeometryCount()))
 return 0
def rings(g):return [[[round(x,5),round(z,5)] for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]] for i in range(g.GetGeometryCount())]
def cells(g):
 lo,hi,b,t=g.GetEnvelope()
 return [(x,z) for x in range(math.floor(lo/45),math.floor(hi/45)+1) for z in range(math.floor(b/45),math.floor(t/45)+1)]
def geometry(o):
 pp=[]
 for z in o.findall('.//{*}PolygonPatch'):
  def read(n):
   vs=list(map(float,n.text.split()));return [inv.local(x,y) for x,y in zip(vs[::2],vs[1::2])]
  out=z.find('./{*}exterior/{*}LinearRing/{*}posList')
  if out is not None and out.text:
   pp.append(poly(read(out),[read(h) for h in z.findall('./{*}interior/{*}LinearRing/{*}posList')]))
 return union(pp) if pp else None
existing=set()
for path in (R/'src/places').glob('*.js'):
 if path.name=='plantas_altas_data.js':continue
 existing.update(re.findall(r'["\']([0-9]{6,})["\']',path.read_text()))
existing.update(S.get('roofTiers',{}));existing.update(S.get('coreFacade',{}))
allrows=S['b']+E['b'];counts=Counter(r[3] for r in allrows);masks=defaultdict(list);rows={}
for j,(q,h,k,i,profile,floors,*_) in enumerate(allrows):
 if len(q)<3 or profile=='canopy':continue
 p=poly(q)
 if not p or not p.IsValid() or p.GetArea()<1:continue
 for c in cells(p):masks[c].append((j,p.Clone()))
 if profile not in ('house','apartments') or k or len(q)>160 or inv.area(q)<40 or counts[i]!=1 or i in existing:continue
 if p.GetGeometryName()!='POLYGON' or abs(p.GetArea()-inv.area(q))>.1:continue
 rows[i]=(j,p,h,profile,floors)
print('target OSM',len(rows),flush=True)
parents={};matches=defaultdict(list);otherMatches=defaultdict(set);rej=Counter()
with zipfile.ZipFile(sys.argv[2]) as z:
 with z.open(next(n for n in z.namelist() if n.endswith('building.gml'))) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    use=o.findtext('./{*}currentUse','');dwell=o.findtext('./{*}numberOfDwellings','0')
    if use=='1_residential' and dwell.isdigit() and int(dwell)>0:
     p=geometry(o)
     if p and p.IsValid() and p.GetArea()>=80 and p.GetArea()<50000:
      near={}
      for c in cells(p):
       for j,g in masks[c]:near[j]=g
      hits=sorted((g.Intersection(p).GetArea(),j) for j,g in near.items() if p.Intersects(g))
      ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId')
      for ar,j in hits:
       i=allrows[j][3]
       if i in rows and ar/near[j].GetArea()>.025:otherMatches[i].add(ref)
      major=[(ar,j) for ar,j in hits if ar>15 and ar/near[j].GetArea()>.12]
      good=[(ar,j) for ar,j in major if ar/near[j].GetArea()>=.93 and counts[allrows[j][3]]==1]
      # Multiple distinct modeled footprints jointly fit one official
      # building record. No part is apportioned by residence counts.
      if 2<=len(good)<=64 and len(good)==len(major):
       whole=union([near[j] for _,j in good]);over=sum(near[j].GetArea() for _,j in good)-whole.GetArea()
       coverage=whole.Intersection(p).GetArea()/p.GetArea()
       if coverage>=.87 and whole.Intersection(p).GetArea()/whole.GetArea()>=.93 and over<=max(.15,whole.GetArea()*.001):
        group=[]
        for ar,j in good:
         i=allrows[j][3]
         if i in rows:
          matches[i].append(ref);group.append((i,ar/near[j].GetArea(),coverage))
        if group:parents[ref]=(p,int(dwell),len(good),group)
    o.clear()
   elif k=='featureMember':o.clear()
qualified={i:r[0] for i,r in matches.items() if len(r)==1 and otherMatches[i]=={r[0]}}
parents={r:(p,d,n,[x for x in group if qualified.get(x[0])==r]) for r,(p,d,n,group) in parents.items()}
parents={r:v for r,v in parents.items() if v[3]}
print('multi parent matched groups',len(parents),'new unique footprints',sum(len(v[3]) for v in parents.values()),flush=True)
parts=defaultdict(list)
with zipfile.ZipFile(sys.argv[2]) as z:
 with z.open(next(n for n in z.namelist() if n.endswith('buildingpart.gml'))) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','').split('_part')[0]
    nf=o.findtext('./{*}numberOfFloorsAboveGround','0')
    if ref in parents and nf.isdigit() and 0<int(nf)<=16:
     p=geometry(o)
     if p and p.IsValid() and p.GetArea()>.20:parts[ref].append((p,int(nf)))
    o.clear()
   elif k=='featureMember':o.clear()
# Analyze only one parent/one footprint, and preserve the original envelope in
# this pilot. Large missing areas are not filled arbitrarily; next pass could
# substitute official contours after road and prior-plot checks.
e,n,ex,nx,ez,nz=inv.relief['georef'];out=[];records={}
candidates=[(ref,i,p,dwell,n,coverOld,coverNew) for ref,(p,dwell,n,group) in parents.items() for i,coverOld,coverNew in group]
for ref,i,p,dwell,groupN,coverOld,coverNew in candidates:
 j,q,h,profile,osm=rows[i]
 arr=parts[ref];by={}
 for g,nf in arr:
  a=q.Intersection(g)
  if a.GetArea()>.1:by[nf]=a if nf not in by else by[nf].Union(a)
 if not by:rej['no positive parts']+=1;continue
 u=union(by.values());cov=u.GetArea()/q.GetArea();over=sum(a.GetArea() for a in by.values())/q.GetArea()-cov
 if cov<.94 or over>.003:rej['coverage']+=1;continue
 if cov<.955 and q.Difference(u.Buffer(.65,5)).GetArea()/q.GetArea()>.0025:rej['gap']+=1;continue
 sig=[nf for nf,g in by.items() if g.GetArea()>=max(12,q.GetArea()*.035)]
 if len(sig)<1:rej['no significant']+=1;continue
 typ='house' if max(sig)<=3 and (profile=='house' or (q.GetArea()<220 and groupN<=dwell<=2*groupN)) else 'apartments'
 if (typ=='house' and max(sig)>3) or max(sig)>12 or (osm and abs(max(sig)-int(osm))>1):rej['levels']+=1;continue
 # Height correction, classification, or multiple actual levels.
 newH=max(sig)*(2.78 if typ=='house' else 2.99)+.47
 if len(sig)==1 and typ==profile and abs(h-newH)<.82:rej['same']+=1;continue
 if max(by)>(3 if typ=='house' else 12):rej['unexpected parts']+=1;continue
 # No overlap with a different mapped building. Same original polygon.
 near={}
 for c in cells(q):
  for j0,g in masks[c]:
   if j0!=j:near[j0]=g
 if any(q.Intersects(g) and q.Intersection(g).GetArea()>1. for g in near.values()):rej['other footprint']+=1;continue
 try:
  used=None;clean={}
  for nf,g in sorted(by.items(),reverse=True):
   if used is not None:g=g.Difference(used)
   keep=[v for v in polys(g) if v.GetArea()>=.8]
   if not keep:continue
   g=union(keep);clean[nf]=g;used=g if used is None else used.Union(g)
  if used is None or used.GetArea()/q.GetArea()<(.875 if cov<.955 else .945):rej['fragments']+=1;continue
  for gap in polys(q.Difference(used)):
   if gap.GetArea()<1e-8:continue
   _,_,nf=max((sum(lineLen(gap.Boundary().Intersection(a.Boundary())) for a in polys(g)),-gap.Distance(g),nf) for nf,g in clean.items())
   clean[nf]=clean[nf].Union(gap)
  spans=[]
  for nf,g in sorted(clean.items()):
   for f in polys(g):
    f=f.SimplifyPreserveTopology(.00055)
    if f.GetArea()<.003:continue
    for v in polys(f):
     rr=rings(v);vv=poly(rr[0],rr[1:])
     if not vv.IsValid() or abs(vv.GetArea()-v.GetArea())>.018:raise ValueError('invalid')
     for z0 in polys(vv):
      if z0.GetArea()<.003:continue
      spans.append((nf,rings(z0),z0.Clone()))
  if len(spans)>14 or sum(len(a) for _,rr,_ in spans for a in rr)>300:rej['complexity']+=1;continue
  
  unionSpan=union([a[2] for a in spans]);err=q.SymmetricDifference(unionSpan).GetArea();shared=sum(a[2].GetArea() for a in spans)-unionSpan.GetArea()
  if err>max(.07,q.GetArea()*.00004) or shared>.025:rej['serialize gap']+=1;continue
 except Exception:rej['invalid geom']+=1;continue
 x,z=inv.center(allrows[j][0]);E0,N0=e+x*ex+z*ez,n+x*nx+z*nz
 frame=f'{int(E0//600)*600}-{int(N0//600)*600}';source='sector' if j<len(S['b']) else 'expansion'
 records[i]={'group':frame,'parts':[[nf,rr[0] if source=='sector' else rr] for nf,rr,_ in spans],**({'holes':{str(k):rr[1:] for k,(nf,rr,_) in enumerate(spans) if len(rr)>1}} if source=='sector' else {}),'profile':typ,'tone':'original'}
 out.append(dict(id=i,source=source,zone=frame,profile=typ,original=profile,levels=sig,oldHeight=h,area=round(q.GetArea(),3),coverage=round(cov,6),edgeFit=cov<.955,oldOverlap=round(coverOld,6),groupCoverage=round(coverNew,6),parentGroupSize=groupN,parts=len(spans),difference=round(err,5),shared=round(shared,5),center=inv.center(allrows[j][0])))
print('multi-group candidates',len(out),Counter((r['profile'],r['original']) for r in out),rej,flush=True)
dest=Path(sys.argv[3]);dest.mkdir(exist_ok=True,parents=True)
(dest/'candidatas.json').write_text(json.dumps(records,separators=(',',':'),sort_keys=True)+'\n')
(dest/'candidatas-audit.json').write_text(json.dumps(sorted(out,key=lambda a:(a['zone'],a['id'])),indent=2)+'\n')
