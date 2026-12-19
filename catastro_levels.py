# Only public geometry and above-ground counts, never cadastral IDs or linked addresses.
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
levels={}
for row in data['b']:
 q,h,kind,id,profile,floor=row[:6]
 if kind or profile=='canopy' or not any(-440<x<470 and -450<z<490 for x,z in q):continue
 G=polygon(q);A=G.GetArea()
 if A<=5:continue
 co=Counter()
 for i in set(i for k in grid(q) for i in bins.get(k,[])):
  p,f0,a=features[i]
  section=G.Intersection(p)
  if section and not section.IsEmpty():co[f0]+=section.GetArea()
 if co and sum(co.values())>=A*.54:
  f,overlap=co.most_common(1)[0]
  if overlap>=A*.30:levels[id]=f
Path('core_cadastre.json').write_text(json.dumps(levels,separators=(',',':')))
print(len(features),'cadastral parts in core;',len(levels),'reliably matched mapped buildings; no IDs embedded other than OSM keys')
