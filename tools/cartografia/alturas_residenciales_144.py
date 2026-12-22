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
 if path.name in ('plantas_altas_data.js','alturas_residenciales_data.js'):continue
 existing.update(re.findall(r'["\']([0-9]{6,})["\']',path.read_text()))
base=inv.load('expansion')['b'];counts=Counter(r[3] for r in base+inv.load('sector')['b'])
# Runtime inspection of first candidate: two roof occlusions and one
# ground-intersecting lower roof. Keep their prior representation.
qaReject={'502200810':'roof occlusion','669559328':'roof occlusion','1491307864':'terrain clearance'}
# Three mapped section outlines are near-complete duplicates of individually
# mapped townhouses. Keep the original colliders for conservative navigation,
# but show the individual home volumes instead of a second enclosing roof.
dupIds={'1384965057','1384965058','1384965059'}
allRows={r[3]:r for r in base}
duplicates={}
for parent in sorted(dupIds):
 q=allRows[parent][0];g=poly(q);l,r,t,b=g.GetEnvelope();found=[];child=[]
 for a in base:
  Q,H,K,I,P,F,*_=a
  if I==parent or not (1490713539<=int(I)<=1490713566) or not any(l-2<x<r+2 and t-2<z<b+2 for x,z in Q):continue
  p=poly(Q)
  if p.Intersects(g) and p.Intersection(g).GetArea()>1:
   child.append(p);found.append(I)
 u=merge(child);coverage=g.Intersection(u).GetArea()/g.GetArea()
 assert len(found) in (6,16) and coverage>.98
 duplicates[parent]={'children':sorted(found),'coverage':round(coverage,6)}
assert len({i for r in duplicates.values() for i in r['children']})==28
rows=[]
for q,h,k,i,profile,floors,*_ in base:
 if i in qaReject or i in dupIds:continue
 zone=inv.sector(*inv.center(q))
 if zone not in ('04','05','07') or profile not in ('house','apartments') or counts[i]!=1 or i in existing or k or len(q)<3 or len(q)>160 or inv.area(q)<180:continue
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
 if coverage<.955 or overlap>.003:reject(zone,'coverage');continue
 # Require at least two meaningful levels, not merely a small porch.
 sig=[n for n,g in by.items() if g.GetArea()>=max(12,area*.035)]
 if len(sig)<2 or max(sig)<3:reject(zone,'no significant step');continue
 # A difference >2 storeys to explicit OSM is a red flag (not a blind overwrite).
 if floors and abs(max(sig)-int(floors))>2:reject(zone,'explicit floor conflict');continue
 used=None;clean={}
 try:
  for n,g in sorted(by.items(),reverse=True):
   if used is not None:g=g.Difference(used)
   keep=[v for v in members(g) if v.GetArea()>=.8]
   if not keep:continue
   g=merge(keep);clean[n]=g;used=g if used is None else used.Union(g)
  if used is None or used.GetArea()/area<.945:reject(zone,'small fragments');continue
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
  if len(allParts)>45 or sum(len(r) for _,rr,_ in allParts for r in rr)>1100:reject(zone,'complexity');continue
  u=merge([a[2] for a in allParts]);err=p.SymmetricDifference(u).GetArea();shared=sum(a[2].GetArea() for a in allParts)-u.GetArea()
  if err>max(.07,area*.00004) or shared>.025:reject(zone,'serialized gap');continue
 except Exception:reject(zone,'invalid geometry');continue
 out[i]={'group':zone,'parts':[[n,r] for n,r,_ in allParts],'tone':'original'}
 audit.append(dict(id=i,zone=zone,area=round(area,3),coverage=round(coverage,6),overlap=round(overlap,6),floors=sorted(clean),significant=sig,parts=len(allParts),difference=round(err,5),shared=round(shared,5),previous=height,osmFloors=floors,center=inv.center(q)))
print('accepted',Counter(a['zone'] for a in audit),'parts',sum(a['parts'] for a in audit),'rejects',reasons,'runtime exclusions',qaReject,'duplicate rows',duplicates,flush=True)
(ROOT/'src/places/alturas_residenciales_data.js').write_text('/* DGC fitted anonymous volumes. */\nconst residentialTierData='+json.dumps(out,separators=(',',':'),sort_keys=True)+';\nconst residentialDuplicateData='+json.dumps(duplicates,separators=(',',':'),sort_keys=True)+';\n')
(ROOT/'inventario/ALTURAS-RESIDENCIALES-v144.json').write_text(json.dumps(sorted(audit,key=lambda a:(a['zone'],a['id'])),indent=2)+'\n')
