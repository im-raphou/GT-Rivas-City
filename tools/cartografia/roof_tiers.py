# Analyze above-ground counts, and divide only the existing OSM polygons.
# No cadastral boundaries or identifiers are published by this step.
from osgeo import ogr
import math,json,sys,zipfile,xml.etree.ElementTree as T
from collections import defaultdict,Counter
from pathlib import Path
r=json.loads(Path('relief.json').read_text());e,n,ex,nx,ez,nz=r['georef'];det=ex*nz-ez*nx
data=json.loads(Path('sector.json').read_text());gml='{http://www.opengis.net/gml/3.2}'; bu='{http://inspire.jrc.ec.europa.eu/schemas/bu-ext2d/2.0}'
def xy(a,b):
 u,v=a-e,b-n
 return [(u*nz-v*ez)/det,(v*ex-u*nx)/det]
def polygon(q):
 ring=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in q:ring.AddPoint_2D(x,z)
 ring.CloseRings()
 p=ogr.Geometry(ogr.wkbPolygon);p.AddGeometry(ring)
 if not p.IsValid():p=p.Buffer(0)
 return p
def grid(q):
 l,r=min(x for x,z in q),max(x for x,z in q); t,b=min(z for x,z in q),max(z for x,z in q)
 for i in range(math.floor(l/48),math.floor(r/48)+1):
  for j in range(math.floor(t/48),math.floor(b/48)+1):yield i,j
bins=defaultdict(list); features=[]
with zipfile.ZipFile(sys.argv[1]) as z:
 with z.open(next(n for n in z.namelist() if 'buildingpart.gml' in n)) as f:
  for _,e0 in T.iterparse(f,events=('end',)):
   if e0.tag==bu+'BuildingPart':
    floors=e0.findtext(bu+'numberOfFloorsAboveGround','0')
    pl=e0.find('.//'+gml+'exterior/'+gml+'LinearRing/'+gml+'posList')
    if floors.isdigit() and 0<int(floors)<=18 and pl is not None:
     A=list(map(float,pl.text.split()))
     if A and 452990<min(A[::2])<454065 and 4466750<min(A[1::2])<4467850:
      q=[xy(x,z) for x,z in zip(A[::2],A[1::2])];P=polygon(q);area=P.GetArea()
      if area>=3 and max(z for x,z in q)>-460 and min(z for x,z in q)<500 and min(x for x,z in q)<480 and max(x for x,z in q)>-450:
       i=len(features);features.append((P,int(floors),area))
       for cell in grid(q):bins[cell].append(i)
    e0.clear()
   elif e0.tag==gml+'featureMember':e0.clear()

def coords(p):
 if p.GetGeometryName()!='POLYGON' or p.GetGeometryCount()!=1:return None
 return [[round(x,3),round(z,3)] for x,z,*_ in p.GetGeometryRef(0).GetPoints()[:-1]]
def union_intersection_area(g,parts):
 C=Counter()
 for pg,f in parts:
  ix=g.Intersection(pg)
  if ix and not ix.IsEmpty(): C[f]+=ix.GetArea()
 return C

def try_blocks(row):
 q,h,kind,id,profile,floor=row[:6]
 if kind or profile=='canopy' or not id or not any(-440<x<470 and -450<z<490 for x,z in q):return None
 G=polygon(q);A=G.GetArea()
 if A<68:return None
 possible=[]
 for i in set(i for k in grid(q) for i in bins.get(k,[])):
  p,f0,a=features[i]
  section=G.Intersection(p)
  if section and not section.IsEmpty() and section.GetArea()>=3.0:possible.append((section,f0))
 if len(possible)<2:return None
 co=Counter()
 used=None;clips=[]
 for p,f in sorted(possible,key=lambda a:-a[1]):
  if used:
   part=p.Difference(used)
  else:part=p
  if part and not part.IsEmpty() and part.GetArea()>2.0:
   co[f]+=part.GetArea();clips.append((part,f))
  used=p.Clone() if used is None else used.Union(p)
 if sum(co.values())<A*.73 or len(co)<2:return None
 (f1,a1),(f2,a2)=co.most_common(2)
 if a2<A*.20 or abs(f1-f2)>4:return None
 old=(a1/A);best=None
 u,v=max(zip(q,q[1:]+q[:1]),key=lambda k:(k[0][0]-k[1][0])**2+(k[0][1]-k[1][1])**2)
 dx,dz=v[0]-u[0],v[1]-u[1]
 a=math.hypot(dx,dz)
 if a<1:return None
 dx/=a;dz/=a
 ox,oz=q[0]
 for d1,d2 in [(dx,dz),(-dz,dx)]:
  q0=[(x-ox)*d1+(z-oz)*d2 for x,z in q]
  q1=[(x-ox)*(-d2)+(z-oz)*d1 for x,z in q]
  lo,hi=min(q0)-.25,max(q0)+.25
  rest=(min(q1)-1,max(q1)+1)
  if hi-lo<9:continue
  def inv(X,Z):return [ox+X*d1-Z*d2,oz+X*d2+Z*d1]
  for j in range(3,14):
   sep=lo+(hi-lo)*j/16
   cutter=polygon([inv(x,z) for x,z in [(lo,rest[0]),(sep,rest[0]),(sep,rest[1]),(lo,rest[1])]])
   l=G.Intersection(cutter);r=G.Difference(cutter)
   if not l or not r or l.GetArea()<A*.19 or r.GetArea()<A*.19:continue
   ca,cb=coords(l),coords(r)
   if ca is None or cb is None or len(ca)<3 or len(cb)<3:continue
   cA,cB=union_intersection_area(l,clips),union_intersection_area(r,clips)
   if not cA or not cB:continue
   aF,av=cA.most_common(1)[0];bF,bv=cB.most_common(1)[0]
   if aF==bF or abs(aF-bF)>4 or av<l.GetArea()*.69 or bv<r.GetArea()*.69:continue
   score=(av+bv)/A
   if score<old+.145:continue
   if best is None or score>best[0]:best=(score,[[ca,aF],[cb,bF]])
 return best
res={}
for row in data['b']:
 B=try_blocks(row)
 if B:res[row[3]]=B
data['roofTiers']={id:parts for id,(_,parts) in res.items()}
Path('sector.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
print('Validated two-tier buildings',len(res),'mean overlap',round(sum(x[0] for x in res.values())/max(1,len(res)),3))
print('Floor pairs',Counter(tuple(sorted([q[1] for q in x[1]])) for x in res.values()))
