"""Audit multiple residential DGC parents within one OSM footprint.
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
 if profile not in ('house','apartments') or k or len(q)>160 or inv.area(q)<115 or counts[i]!=1 or i in existing:continue
 if p.GetGeometryName()!='POLYGON' or abs(p.GetArea()-inv.area(q))>.1:continue
 rows[i]=(j,p,h,profile,floors)
print('target OSM',len(rows),flush=True)

parents={};byq=defaultdict(list);rej=Counter();foreign=defaultdict(float)
with zipfile.ZipFile(sys.argv[2]) as z:
 with z.open(next(n for n in z.namelist() if n.endswith('building.gml'))) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    p=geometry(o)
    if p and p.IsValid() and p.GetArea()>=22 and p.GetArea()<8000:
     near={}
     for c in cells(p):
      for j,g in masks[c]:near[j]=g
     hits=sorted((g.Intersection(p).GetArea(),j) for j,g in near.items() if p.Intersects(g))
     if hits:
      ar,j=hits[-1];i=allrows[j][3]
      use=o.findtext('./{*}currentUse','');dwell=o.findtext('./{*}numberOfDwellings','0')
      if i in rows and ar/p.GetArea()>=.93 and (len(hits)<2 or hits[-2][0]<max(2,p.GetArea()*.025)) and use=='1_residential' and dwell.isdigit() and int(dwell)>0:
       ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId')
       parents[ref]=(i,p,int(dwell)<=2,round(ar/p.GetArea(),6));byq[i].append(ref)
      else:
       for a0,j0 in hits:
        i0=allrows[j0][3]
        if i0 in rows and a0>2:foreign[i0]+=a0
    o.clear()
   elif k=='featureMember':o.clear()
qualified={}
for i,rs in byq.items():
 if not 2<=len(rs)<=16:continue
 j,q,h,profile,osm=rows[i]
 if foreign[i]>max(3.,q.GetArea()*.025):rej['foreign parent']+=1;continue
 p=union([parents[r][1] for r in rs]);inside=p.Intersection(q)
 if p.GetGeometryName()!='POLYGON' or p.GetGeometryCount()!=1 or inside.GetArea()/q.GetArea()<.74 or inside.GetArea()/p.GetArea()<.93 or not (.75<=p.GetArea()/q.GetArea()<=1.08) or p.Centroid().Distance(q.Centroid())>3.0:rej['coverage parent group']+=1;continue
 overlap=sum(parents[r][1].GetArea() for r in rs)-p.GetArea()
 if overlap>max(.1,q.GetArea()*.001):rej['overlapping parents']+=1;continue
 near={}
 for c in cells(q):
  for j0,g in masks[c]:
   if j0!=j:near[j0]=g
 if any(q.Intersects(g) and q.Intersection(g).GetArea()>1. for g in near.values()):rej['other footprint']+=1;continue
 new=[[round(x,2),round(z,2)] for x,z,*_ in p.GetGeometryRef(0).GetPoints()[:-1]]
 pnew=poly(new)
 if not pnew.IsValid() or pnew.GetGeometryName()!='POLYGON' or abs(pnew.GetArea()-p.GetArea())>.20:rej['round geometry']+=1;continue
 if any(pnew.Intersects(g) and pnew.Intersection(g).GetArea()>.12 for g in near.values()):rej['new other footprint']+=1;continue
 qualified[i]=(rs,new)
wanted=set(r for rs,new in qualified.values() for r in rs)
print('qualified multi-parent OSM groups',len(qualified),'official parent geometries',len(wanted),flush=True)
parts=defaultdict(list)
with zipfile.ZipFile(sys.argv[2]) as z:
 with z.open(next(n for n in z.namelist() if n.endswith('buildingpart.gml'))) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','').split('_part')[0]
    nf=o.findtext('./{*}numberOfFloorsAboveGround','0')
    if ref in wanted and nf.isdigit() and 0<int(nf)<=16:
     p=geometry(o)
     if p and p.IsValid() and p.GetArea()>.2:parts[ref].append((p,int(nf)))
    o.clear()
   elif k=='featureMember':o.clear()
e,n,ex,nx,ez,nz=inv.relief['georef'];records={};out=[]
for i,(rs,new) in qualified.items():
 j,oldQ,h,profile,osm=rows[i]
 q=poly(new)
 # Stable spatial parent order, store only ordinal and derived geometry.
 rs=sorted(rs,key=lambda r:(round(parents[r][1].Centroid().GetY(),3),round(parents[r][1].Centroid().GetX(),3)))
 volumes={};raw=[];okay=True
 for idx,r in enumerate(rs):
  pp=q.Intersection(parents[r][1]);by={}
  for g,nf in parts[r]:
   a=pp.Intersection(g)
   if a.GetArea()>.12:by[nf]=a if nf not in by else by[nf].Union(a)
  if not by:okay=False;break
  total=union(by.values());cov=total.GetArea()/pp.GetArea()
  if cov<.94 or sum(x.GetArea() for x in by.values())-total.GetArea()>max(.07,pp.GetArea()*.002) or pp.Difference(total.Buffer(.40,5)).GetArea()>max(.04,pp.GetArea()*.0025):
   okay=False;break
  for nf,g in sorted(by.items(),reverse=True):
   raw.append((idx,nf,g))
 if not okay:rej['part coverage per parent']+=1;continue
 u=union([g for _,_,g in raw]);cov=u.GetArea()/q.GetArea()
 if cov<.94 or q.Difference(u.Buffer(.40,5)).GetArea()/q.GetArea()>.0025:rej['whole part coverage']+=1;continue
 sig=sorted(set(nf for _,nf,g in raw if g.GetArea()>=max(8,q.GetArea()*.012)))
 if not sig or max(sig)>12 or (osm and abs(max(sig)-int(osm))>1):rej['levels']+=1;continue
 typ='house' if max(sig)<=3 and all(parents[r][2] and parents[r][1].GetArea()<250 for r in rs) else profile
 if typ=='house' and max(sig)>3:rej['house tall']+=1;continue
 if profile=='house' and max(sig)>3:rej['ambiguous house height']+=1;continue
 try:
  used=None;clean={}
  for idx,nf,g in sorted(raw,key=lambda v:(-v[1],v[0])):
   if used is not None:g=g.Difference(used)
   keep=[v for v in polys(g) if v.GetArea()>.7]
   if not keep:continue
   g=union(keep);clean[idx,nf]=g;used=g if used is None else used.Union(g)
  if used is None or used.GetArea()/q.GetArea()<.91:rej['fragments']+=1;continue
  for gap in polys(q.Difference(used)):
   if gap.GetArea()<1e-8:continue
   _,_,idx,nf=max((sum(lineLen(gap.Boundary().Intersection(a.Boundary())) for a in polys(g)),-gap.Distance(g),idx,nf) for (idx,nf),g in clean.items())
   clean[idx,nf]=clean[idx,nf].Union(gap)
  spans=[]
  for (idx,nf),g in sorted(clean.items()):
   for f in polys(g):
    f=f.SimplifyPreserveTopology(.00055)
    if f.GetArea()<.003:continue
    for v in polys(f):
     rr=rings(v);vv=poly(rr[0],rr[1:])
     if not vv.IsValid() or abs(vv.GetArea()-v.GetArea())>.018:raise ValueError('invalid')
     for z0 in polys(vv):
      if z0.GetArea()<.003:continue
      spans.append((idx,nf,rings(z0),z0.Clone()))
  if len(spans)>50 or sum(len(a) for _,_,rr,_ in spans for a in rr)>850:rej['complexity']+=1;continue
  unionSpan=union([a[3] for a in spans]);err=q.SymmetricDifference(unionSpan).GetArea();shared=sum(a[3].GetArea() for a in spans)-unionSpan.GetArea()
  if err>max(.07,q.GetArea()*.00004) or shared>.025 or len({idx for idx,*_ in spans})!=len(rs):rej['serialize gap']+=1;continue
 except Exception:rej['invalid geom']+=1;continue
 x,z=inv.center(allrows[j][0]);E0,N0=e+x*ex+z*ez,n+x*nx+z*nz
 frame=f'{int(E0//600)*600}-{int(N0//600)*600}';source='sector' if j<len(S['b']) else 'expansion'
 records[i]={'group':frame,'parts':[[nf,rr[0] if source=='sector' else rr] for idx,nf,rr,_ in spans],**({'holes':{str(k):rr[1:] for k,(idx,nf,rr,_) in enumerate(spans) if len(rr)>1}} if source=='sector' else {}),'profile':typ,'tone':'original','bodyGroups':[idx for idx,nf,rr,g in spans],'replacement':new}
 out.append(dict(id=i,source=source,zone=frame,profile=typ,original=profile,levels=sig,oldHeight=h,area=round(q.GetArea(),3),coverage=round(cov,6),edgeFit=cov<.955,parentCount=len(rs),shapeDifference=round(oldQ.SymmetricDifference(q).GetArea()/oldQ.GetArea(),6),oldOverlap=round(oldQ.Intersection(q).GetArea()/oldQ.GetArea(),6),newOverlap=round(oldQ.Intersection(q).GetArea()/q.GetArea(),6),parts=len(spans),difference=round(err,5),shared=round(shared,5),center=inv.center(allrows[j][0])))
print('multi-parent candidates',len(out),Counter((r['profile'],r['original']) for r in out),rej,flush=True)
dest=Path(sys.argv[3]);dest.mkdir(exist_ok=True,parents=True)
(dest/'candidatas.json').write_text(json.dumps(records,separators=(',',':'),sort_keys=True)+chr(10))
(dest/'candidatas-audit.json').write_text(json.dumps(sorted(out,key=lambda a:(a['zone'],a['id'])),indent=2)+chr(10))
