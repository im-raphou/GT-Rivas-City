"""Conservative DGC stepped volume candidates across residential work sectors; existing outline and collision unchanged."""
import sys,json,zipfile,math,csv,re
from collections import defaultdict,Counter
from xml.etree import ElementTree as ET
from pathlib import Path
from osgeo import ogr
from PIL import Image
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
def poly(q,holes=[]):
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
  for j in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(j))
def rings(g):return [[[round(x,5),round(z,5)] for x,z,*_ in g.GetGeometryRef(j).GetPoints()[:-1]] for j in range(g.GetGeometryCount())]
def merge(gs):
 out=None
 for g in gs:out=g.Clone() if out is None else out.Union(g)
 return out
def lineLen(g):
 if g.GetGeometryName() in ('LINESTRING','LINEARRING','MULTILINESTRING'):return g.Length()
 if g.GetGeometryName()=='GEOMETRYCOLLECTION':return sum(lineLen(g.GetGeometryRef(j)) for j in range(g.GetGeometryCount()))
 return 0
# Exclude any explicit special mass, ground, roof, pilot, or courtyard IDs; the
# generic dominant-high floor correction alone is not a special mass.
existing=set()
for path in (ROOT/'src/places').glob('*.js'):
 if path.name=='plantas_altas_data.js':continue
 existing.update(re.findall(r'["\']([0-9]{6,})["\']',path.read_text()))
allowedFrames={'453600-4467600', '454800-4467600', '456000-4467000', '455400-4467000', '456000-4465200', '454200-4469400', '454800-4466400', '456000-4467600', '453000-4468200', '453600-4468800', '454200-4465800', '456000-4464000', '454200-4467000', '455400-4464600', '454200-4468800', '455400-4465800', '454800-4465800', '454800-4467000', '456000-4464600', '456000-4466400', '454200-4468200', '454200-4467600', '454800-4468800', '456600-4464000', '454800-4468200', '455400-4468800', '453000-4469400', '452400-4468200', '453600-4469400', '455400-4466400', '453600-4468200', '456000-4463400', '454800-4469400', '455400-4467600', '454200-4466400', '454200-4470000', '453000-4468800', '455400-4469400', '452400-4467600', '455400-4465200', '456600-4464600'}
E,N,ex,nx,ez,nz=inv.relief['georef']
def frame(q):
 x,z=inv.center(q);e,n=E+x*ex+z*ez,N+x*nx+z*nz
 return f'{int(e//600)*600}-{int(n//600)*600}'

core=inv.load('sector')['b'];expansion=inv.load('expansion')['b'];base=core+expansion;coreids={r[3] for r in core};counts=Counter(r[3] for r in base);existing.update(inv.load('sector')['roofTiers']);existing.update(inv.load('sector')['coreFacade'])
output=Path(sys.argv[2]);output.mkdir(exist_ok=True,parents=True)
qaReject=set(sys.argv[3:]);dupIds=set();
rows=[]
for q,h,k,i,profile,floors,*_ in base:
 if i in qaReject or i in dupIds:continue
 zone=frame(q)
 if zone not in allowedFrames or profile!='apartments' or counts[i]!=1 or i in existing or k or len(q)<3 or len(q)>160 or inv.area(q)<100:continue
 p=poly(q)
 if not p.IsValid() or p.GetGeometryName()!='POLYGON' or abs(p.GetArea()-inv.area(q))>.1:continue
 rows.append((i,zone,p,q,h,floors,profile))
def cells(g):
 lo,hi,b,t=g.GetEnvelope()
 return [(x,z) for x in range(math.floor(lo/45),math.floor(hi/45)+1) for z in range(math.floor(b/45),math.floor(t/45)+1)]
regions={c for _,_,p,*_ in rows for c in cells(p)}
grid=defaultdict(list);parts=[]
print('candidate rows',len(rows),flush=True)
with zipfile.ZipFile(sys.argv[1]) as z:
 with z.open(next(n for n in z.namelist() if 'buildingpart.gml' in n.lower())) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    nf=o.findtext('.//{*}numberOfFloorsAboveGround','0');pl=o.find('.//{*}exterior/{*}LinearRing/{*}posList')
    if nf.isdigit() and 0<int(nf)<=16 and pl is not None and pl.text:
     vv=list(map(float,pl.text.split()));ps=list(zip(vv[::2],vv[1::2]))
     if len(ps)>=4 and all(446000<e<462000 and 4459000<n<4475000 for e,n in ps):
      q=[inv.local(e,n) for e,n in ps];lo=min(x for x,z in q);hi=max(x for x,z in q);bo=min(z for x,z in q);to=max(z for x,z in q)
      cell0=[(x,z) for x in range(math.floor(lo/45),math.floor(hi/45)+1) for z in range(math.floor(bo/45),math.floor(to/45)+1)]
      if any(c in regions for c in cell0):
       holes=[]
       for h in o.findall('.//{*}interior/{*}LinearRing/{*}posList'):
        v=list(map(float,h.text.split()));holes.append([inv.local(e,n) for e,n in zip(v[::2],v[1::2])])
       p=poly(q,holes)
       if p.GetArea()>.20:
        j=len(parts);parts.append((p,int(nf)))
        for c in cell0:
         if c in regions:grid[c].append(j)
    o.clear()
   elif k=='featureMember':o.clear()
out={};audit=[];reasons=Counter()
def reject(zone,c):
 reasons[(zone,c)]+=1
for i,zone,p,q,height,floors,profile in rows:
 area=p.GetArea(); by={}
 for j in sorted({j for c in cells(p) for j in grid.get(c,())}):
  g,n=parts[j]
  if not p.Intersects(g):continue
  sec=p.Intersection(g)
  if sec is not None and sec.GetArea()>.12:by[n]=sec if n not in by else by[n].Union(sec)
 if not by:reject(zone,'no match');continue
 union=merge(by.values());coverage=union.GetArea()/area;overlap=sum(g.GetArea() for g in by.values())/area-coverage
 if coverage<.88 or overlap>.003:reject(zone,'coverage');continue
 # Broader coverage is accepted ONLY when the missing footprint is
 # a geometrically narrow edge strip, not a missing room or wing.
 edgeFit=coverage<.955
 outside=0.
 if edgeFit:
  outside=p.Difference(union.Buffer(.75,5)).GetArea()/area
  if outside>.0025:reject(zone,'non-edge gap');continue

 # Require at least two meaningful levels, not merely a small porch.
 sig=[n for n,g in by.items() if g.GetArea()>=max(12,area*.035)]
 if len(sig)<2 or max(sig)>12 or max(sig)<3 or min(sig)<1:reject(zone,'no significant step');continue
 # A difference >2 storeys to explicit OSM is a red flag (not a blind overwrite).
 if floors and abs(max(sig)-int(floors))>1:reject(zone,'explicit floor conflict');continue
 if max(by)>12:reject(zone,'unexpected tall part');continue
 used=None;clean={}
 try:
  for n,g in sorted(by.items(),reverse=True):
   if used is not None:g=g.Difference(used)
   keep=[v for v in members(g) if v.GetArea()>=.8]
   if not keep:continue
   g=merge(keep);clean[n]=g;used=g if used is None else used.Union(g)
  if used is None or used.GetArea()/area<(.875 if edgeFit else .945):reject(zone,'small fragments');continue
  for gap in members(p.Difference(used)):
   if gap.GetArea()<1e-8:continue
   _,_,n=max((sum(lineLen(gap.Boundary().Intersection(a.Boundary())) for a in members(g)),-gap.Distance(g),n) for n,g in clean.items())
   clean[n]=clean[n].Union(gap)
  allParts=[]
  for n,g in sorted(clean.items()):
   for f in members(g):
    f=f.SimplifyPreserveTopology(.00055)
    if f.GetArea()<.003:continue
    for v in members(f):
     rr=rings(v);vv=poly(rr[0],rr[1:])
     if not vv.IsValid() or abs(vv.GetArea()-v.GetArea())>.018:raise ValueError('invalid')
     for z in members(vv):
      if z.GetArea()<.003:continue
      rr=rings(z);allParts.append((n,rr,z.Clone()))
  if len(allParts)>7 or any(len(rr)!=1 for _,rr,_ in allParts) or sum(len(r) for _,rr,_ in allParts for r in rr)>150:reject(zone,'complexity');continue
  u=merge([a[2] for a in allParts]);err=p.SymmetricDifference(u).GetArea();shared=sum(a[2].GetArea() for a in allParts)-u.GetArea()
  if err>max(.07,area*.00004) or shared>.025:reject(zone,'serialized gap');continue
 except Exception:reject(zone,'invalid geometry');continue
 out[i]={'group':zone,'parts':[[n,r[0] if i in coreids else r] for n,r,_ in allParts],'tone':'original'}
 audit.append(dict(id=i,zone=zone,source='sector' if i in coreids else 'expansion',edgeFit=edgeFit,outerGap=round(outside,6),area=round(area,3),coverage=round(coverage,6),overlap=round(overlap,6),floors=sorted(clean),significant=sig,parts=len(allParts),difference=round(err,5),shared=round(shared,5),previous=height,osmFloors=floors,center=inv.center(q)))
print('accepted',Counter(a['zone'] for a in audit),'parts',sum(a['parts'] for a in audit),'rejects',reasons,'runtime exclusions',qaReject,flush=True)
(output/'candidatas.json').write_text(json.dumps(out,separators=(',',':'),sort_keys=True)+'\n')
(output/'candidatas-audit.json').write_text(json.dumps(sorted(audit,key=lambda a:(a['zone'],a['id'])),indent=2)+'\n')
