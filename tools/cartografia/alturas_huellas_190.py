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
parents={};matches={};rej=Counter()
with zipfile.ZipFile(sys.argv[2]) as z:
 with z.open(next(n for n in z.namelist() if n.endswith('building.gml'))) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    use=o.findtext('./{*}currentUse','');dwell=o.findtext('./{*}numberOfDwellings','0')
    if use=='1_residential' and dwell.isdigit() and int(dwell)>0:
     p=geometry(o)
     if p and p.IsValid() and p.GetArea()>=40 and p.GetGeometryName()=='POLYGON' and p.GetGeometryCount()==1:
      near={}
      for c in cells(p):
       for j,g in masks[c]:near[j]=g
      hits=sorted((g.Intersection(p).GetArea(),j) for j,g in near.items() if p.Intersects(g))
      if hits:
       ar,j=hits[-1];i=allrows[j][3]
       if i in rows:
        _,q,_,_,_=rows[i]
        # Unique close outline. Reject one parent covering another major building.
        if ar/q.GetArea()>=.70 and ar/p.GetArea()>=.70 and (len(hits)<2 or hits[-2][0]<max(3,p.GetArea()*.025)):
         ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId')
         if i in matches:rej['duplicate parent']+=1;matches[i]=None
         else:matches[i]=ref
         parents[ref]=(i,p,int(dwell),ar/q.GetArea(),ar/p.GetArea())
    o.clear()
   elif k=='featureMember':o.clear()
assigned={r for r in matches.values() if r is not None}
parents={i:v for i,v in parents.items() if i in assigned};print('unique matched parents',len(parents),flush=True)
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
for ref,(i,p,dwell,coverOld,coverNew) in parents.items():
 j,q,h,profile,osm=rows[i]
 oldQ=q
 if coverOld<.78 or coverNew<.78 or not (.85<=p.GetArea()/q.GetArea()<=1.20):rej['ratio']+=1;continue
 if p.Centroid().Distance(q.Centroid())>1.8:rej['center']+=1;continue
 if p.Difference(q.Buffer(2.,5)).GetArea()/p.GetArea()>.0025 or q.Difference(p.Buffer(2.,5)).GetArea()/q.GetArea()>.0025:rej['far wing']+=1;continue
 # Must actually differ substantially enough to warrant a correction.
 if p.SymmetricDifference(q).GetArea()/q.GetArea()<.08:rej['already close']+=1;continue
 # Every original yard/edge/landscape is protected below.
 # Quantize official footprint to GEO1 exact centimeter precision.
 new=[[round(x,2),round(z,2)] for x,z,*_ in p.GetGeometryRef(0).GetPoints()[:-1]]
 q=poly(new)
 if not q.IsValid() or q.GetGeometryName()!='POLYGON' or abs(q.GetArea()-p.GetArea())>.20:rej['rounded geometry']+=1;continue
 arr=parts[ref];by={}
 for g,nf in arr:
  a=q.Intersection(g)
  if a.GetArea()>.1:by[nf]=a if nf not in by else by[nf].Union(a)
 if not by:rej['no positive parts']+=1;continue
 u=union(by.values());cov=u.GetArea()/q.GetArea();over=sum(a.GetArea() for a in by.values())/q.GetArea()-cov
 if cov<.975 or over>.003:rej['coverage']+=1;continue
 if q.Difference(u.Buffer(.20,5)).GetArea()/q.GetArea()>.0025:rej['gap']+=1;continue
 sig=[nf for nf,g in by.items() if g.GetArea()>=max(12,q.GetArea()*.035)]
 if len(sig)<1:rej['no significant']+=1;continue
 typ='house' if dwell<=2 and q.GetArea()<450 else 'apartments'
 if (typ=='house' and max(sig)>3) or max(sig)>12 or (osm and abs(max(sig)-int(osm))>1):rej['levels']+=1;continue
 # Height correction, classification, or multiple actual levels.
 newH=max(sig)*(2.78 if typ=='house' else 2.99)+.47
 
 if max(by)>(3 if typ=='house' else 12):rej['unexpected parts']+=1;continue
 # No overlap with a different mapped building. Same original polygon.
 near={}
 for c in cells(q):
  for j0,g in masks[c]:
   if j0!=j:near[j0]=g
 if any(q.Intersects(g) and q.Intersection(g).GetArea()>.12 for g in near.values()):rej['other footprint']+=1;continue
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
 records[i]={'group':frame,'parts':[[nf,rr[0] if source=='sector' else rr] for nf,rr,_ in spans],**({'holes':{str(k):rr[1:] for k,(nf,rr,_) in enumerate(spans) if len(rr)>1}} if source=='sector' else {}),'profile':typ,'tone':'original','replacement':new}
 out.append(dict(id=i,source=source,zone=frame,profile=typ,original=profile,levels=sig,oldHeight=h,area=round(q.GetArea(),3),coverage=round(cov,6),edgeFit=False,shapeDifference=round(oldQ.SymmetricDifference(q).GetArea()/oldQ.GetArea(),6),oldOverlap=round(coverOld,6),newOverlap=round(coverNew,6),parts=len(spans),difference=round(err,5),shared=round(shared,5),center=inv.center(allrows[j][0])))
print('same contour candidates',len(out),Counter((r['profile'],r['original']) for r in out),rej,flush=True)
dest=Path(sys.argv[3]);dest.mkdir(exist_ok=True,parents=True)
(dest/'candidatas.json').write_text(json.dumps(records,separators=(',',':'),sort_keys=True)+'\n')
(dest/'candidatas-audit.json').write_text(json.dumps(sorted(out,key=lambda a:(a['zone'],a['id'])),indent=2)+'\n')
