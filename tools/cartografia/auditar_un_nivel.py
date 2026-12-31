"""Audit strong single-level matches in OSM and public Catastro BU.
No geometry or heights changed at this stage."""
from pathlib import Path
import math,json,sys,zipfile,re
from xml.etree import ElementTree as ET
from collections import Counter,defaultdict
from osgeo import ogr
R=Path(sys.argv[1]).resolve()
sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
S,E=inv.load('sector'),inv.load('expansion')
def poly(q,holes=()):
 g=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  r=ogr.Geometry(ogr.wkbLinearRing)
  for x,y in xy:r.AddPoint_2D(x,y)
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid() else g.Buffer(0)
def cells(g):
 lo,hi,b,t=g.GetEnvelope()
 return [(x,z) for x in range(math.floor(lo/45),math.floor(hi/45)+1) for z in range(math.floor(b/45),math.floor(t/45)+1)]
def union(gs):
 a=ogr.Geometry(ogr.wkbMultiPolygon)
 for g in gs:
  if g.GetGeometryName()=='POLYGON':a.AddGeometry(g)
  elif g.GetGeometryName()=='MULTIPOLYGON':
   for i in range(g.GetGeometryCount()):a.AddGeometry(g.GetGeometryRef(i))
 return a.UnionCascaded() if a.GetGeometryCount() else a
existing=set()
for path in (R/'src/places').glob('*.js'):
 existing.update(re.findall(r'["\']([0-9]{6,})["\']',path.read_text()))
existing.update(S.get('roofTiers',{}));existing.update(S.get('coreFacade',{}))
counts=Counter(r[3] for r in S['b']+E['b'])
e,n,ex,nx,ez,nz=inv.relief['georef']
rows=[]
for source,d in [('sector',S),('expansion',E)]:
 for q,h,k,i,profile,floors,*_ in d['b']:
  if profile!='house' or k or len(q)<3 or len(q)>160 or inv.area(q)<30 or counts[i]!=1 or i in existing:continue
  p=poly(q)
  if p.GetGeometryName()!='POLYGON' or abs(p.GetArea()-inv.area(q))>.1:continue
  x,z=inv.center(q);E0,N0=e+x*ex+z*ez,n+x*nx+z*nz
  frame=f'{int(E0//600)*600}-{int(N0//600)*600}'
  rows.append((source,i,p,q,h,floors,frame))
regions={c for _,_,p,*_ in rows for c in cells(p)}
grid=defaultdict(list);parts=[]
print('candidate rows',len(rows),flush=True)
with zipfile.ZipFile(sys.argv[2]) as z:
 with z.open(next(n for n in z.namelist() if 'buildingpart.gml' in n.lower())) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    nf=o.findtext('.//{*}numberOfFloorsAboveGround','0');pl=o.find('.//{*}exterior/{*}LinearRing/{*}posList')
    if nf.isdigit() and 0<int(nf)<=16 and pl is not None and pl.text:
     vv=list(map(float,pl.text.split()));ps=list(zip(vv[::2],vv[1::2]))
     if len(ps)>=4 and all(446000<E0<462000 and 4459000<N0<4475000 for E0,N0 in ps):
      q=[inv.local(E0,N0) for E0,N0 in ps];lo=min(x for x,z in q);hi=max(x for x,z in q);bo=min(z for x,z in q);to=max(z for x,z in q)
      cell0=[(x,z) for x in range(math.floor(lo/45),math.floor(hi/45)+1) for z in range(math.floor(bo/45),math.floor(to/45)+1)]
      if any(c in regions for c in cell0):
       holes=[]
       for h in o.findall('.//{*}interior/{*}LinearRing/{*}posList'):
        v=list(map(float,h.text.split()));holes.append([inv.local(x,y) for x,y in zip(v[::2],v[1::2])])
       p=poly(q,holes)
       if p.GetArea()>.20:
        j=len(parts);parts.append((p,int(nf)))
        for c in cell0:
         if c in regions:grid[c].append(j)
    o.clear()
   elif k=='featureMember':o.clear()
# All original OSM footprints: candidate must not overlap a neighbor by >1m².
allrows=S['b']+E['b'];masks=defaultdict(list)
for j,r in enumerate(allrows):
 if len(r[0])<3 or r[4]=='canopy':continue
 p=poly(r[0])
 for c in cells(p):masks[c].append((j,p.Clone()))
out=[];reasons=Counter()
for source,i,p,q,height,floors,frame in rows:
 area=p.GetArea();by={}
 for j in sorted({j for c in cells(p) for j in grid.get(c,())}):
  g,n=parts[j]
  if p.Intersects(g):
   sec=p.Intersection(g)
   if sec is not None and sec.GetArea()>.10:by[n]=sec if n not in by else by[n].Union(sec)
 if not by:reasons['no match']+=1;continue
 coverage=union(by.values()).GetArea()/area;overlap=sum(g.GetArea() for g in by.values())/area-coverage
 if coverage<.970 or overlap>.003:reasons['coverage']+=1;continue
 level=max(by,key=lambda n:by[n].GetArea())
 dominant=by[level].GetArea()/area
 other=sum(g.GetArea() for n,g in by.items() if n!=level)/area
 if level not in (1,2,3) or dominant<.962 or other>.018 or any(g.GetArea()>2.2 for n,g in by.items() if n!=level):reasons['multi']+=1;continue
 if floors and int(floors)!=level:reasons['osm floor conflict']+=1;continue
 newH=level*(2.78 if source=='sector' else 2.95)+(.47 if source=='sector' else .31)
 if abs(height-newH)<.82:reasons['no significant correction']+=1;continue
 conflicts=[]
 used=set()
 for c in cells(p):
  for j,g in masks[c]:
   if j in used or allrows[j][3]==i:continue
   used.add(j)
   if p.Intersects(g) and p.Intersection(g).GetArea()>1.:conflicts.append(allrows[j][3])
 if conflicts:reasons['overlap footprint']+=1;continue
 out.append(dict(id=i,source=source,frame=frame,level=level,oldH=height,newH=round(newH,3),area=round(area,3),coverage=round(coverage,6),dominant=round(dominant,6),other=round(other,6),center=inv.center(q)))
print('selected',len(out),Counter(r['source'] for r in out),Counter(r['frame'] for r in out).most_common(25),reasons,flush=True)
Path(sys.argv[3]).write_text(json.dumps(sorted(out,key=lambda a:(a['frame'],a['id'])),indent=2)+'\n')
