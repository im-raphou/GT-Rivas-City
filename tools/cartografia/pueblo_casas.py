"""Catastro BuildingPart floor evidence matched to selected PNOA/OSM shapes.
Run with GDAL Python: almendros_cuerpos.py path/to/municipal-building-zip
Only OSM building keys, derived levels and simplified cuts are exported.
"""
from pathlib import Path
from collections import Counter, defaultdict
from xml.etree import ElementTree as ET
from osgeo import ogr
import math,sys,zipfile,json,csv
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
def polygon(q):
 r=ogr.Geometry(ogr.wkbLinearRing)
 for x,y in q:r.AddPoint_2D(x,y)
 r.CloseRings()
 p=ogr.Geometry(ogr.wkbPolygon);p.AddGeometry(r)
 return p if p.IsValid() else p.Buffer(0)
def cells(g):
 lo,hi,b,t=g.GetEnvelope()
 return [(x,z) for x in range(math.floor(lo/45),math.floor(hi/45)+1) for z in range(math.floor(b/45),math.floor(t/45)+1)]
grid=defaultdict(list);parts=[];rootzip=Path(sys.argv[1])
with zipfile.ZipFile(rootzip) as z:
 with z.open(next(n for n in z.namelist() if 'buildingpart.gml' in n.lower())) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    nf=o.findtext('.//{*}numberOfFloorsAboveGround','0')
    pl=o.find('.//{*}exterior/{*}LinearRing/{*}posList')
    if nf.isdigit() and 0<int(nf)<=24 and pl is not None and pl.text:
     vv=list(map(float,pl.text.split())); pts=list(zip(vv[::2],vv[1::2]))
     if len(pts)>=4 and all(446000<E<462000 and 4459000<N<4475000 for E,N in pts):
      if all(E<455930 or E>456040 or N<4464340 or N>4464510 for E,N in pts):
       o.clear();continue
      p=polygon([inv.local(e,n) for e,n in pts])
      if p.GetArea()>.20:
       j=len(parts);parts.append((p,int(nf)))
       for cell in cells(p):grid[cell].append(j)
    o.clear()
   elif k=='featureMember':o.clear()

# Two rows opposite the fields, identified in PNOA frame 455775,4464280,456155,4464580 (4 px/m).
bld=inv.load('expansion')['b']
orders={'oeste':[7375,7369,7373,7382,7368,7377,7365,7378,7379,7370],
        'este':[7380,7364,7367,7372,7381,7371,7383,7374]}
rowpolys={k:[polygon(bld[i][0]) for i in v] for k,v in orders.items()}
selected={bld[i][3] for v in orders.values() for i in v}
nearby=[polygon(q) for q,h,k,osm,profile,*_ in bld if osm not in selected and any(2440<x<2590 and 2810<z<2990 for x,z in q)]
out={}; audit={}
for name,polys in rowpolys.items():
 union=polys[0].Clone()
 for p in polys[1:]:union=union.Union(p)
 elig=[]
 for pg,n in parts:
  if n not in (1,2,3) or pg.GetGeometryName()!='POLYGON' or pg.GetGeometryCount()!=1 or pg.GetArea()<3 or not union.Intersects(pg):continue
  area=pg.GetArea();overlap=union.Intersection(pg).GetArea()/area
  if overlap<.60:continue
  if any(pg.Intersects(q) and pg.Intersection(q).GetArea()>max(.30,area*.035) for q in nearby):continue
  simplified=pg.SimplifyPreserveTopology(.00035)
  if simplified.GetGeometryName()!='POLYGON' or simplified.GetGeometryCount()!=1:continue
  coords=[[round(x,4),round(z,4)] for x,z,*_ in simplified.GetGeometryRef(0).GetPoints()[:-1]]
  g=polygon(coords)
  if g.GetGeometryName()!='POLYGON' or g.GetGeometryCount()!=1 or abs(area-g.GetArea())>.015:continue
  elig.append((g,n,coords))
 total=elig[0][0].Clone()
 for pg,n,q in elig[1:]:total=total.Union(pg)
 coverage=total.Intersection(union).GetArea()/union.GetArea()
 if coverage<.82 or sum(pg.GetArea() for pg,n,q in elig)-total.GetArea()>.03:raise ValueError((name,coverage))
 # Entire source polygons are modeled at ground-plan position. We do not snap the ground
 # plan to the outlines of the roof image or attribute them to individual houses.
 out[name]={'replace':[bld[i][3] for i in orders[name]],'parts':[[n,q] for _,n,q in sorted(elig,key=lambda p:(p[0].GetEnvelope()[2],p[0].GetEnvelope()[0],p[1]))]}
 audit[name]={'mapFootprints':len(orders[name]),'parts':len(elig),'levels':dict(Counter(n for _,n,_ in elig)),'mapArea':round(union.GetArea(),3),'sourceArea':round(total.GetArea(),3),'overlapFraction':round(coverage,5),'outsideMapArea':round(total.Difference(union).GetArea(),3),'overlapBetweenParts':round(sum(pg.GetArea() for pg,n,q in elig)-total.GetArea(),4)}
print(audit)
(ROOT/'src/places/pueblo_casas_data.js').write_text('/* DGC floor parts, selected in two rows from PNOA/OSM. */\nconst puebloCasasData='+json.dumps(out,separators=(',',':'),sort_keys=True)+';\n')
(ROOT/'inventario/PUEBLO-CASAS-v132.json').write_text(json.dumps(audit,indent=2)+'\n')
