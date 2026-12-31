"""Repair a five-decimal rounding self-intersection and cut the exact
Montarco green region into valid simple source polygons. No new extent."""
from osgeo import ogr
from pathlib import Path
import math,json
F=Path(__file__).parent
q=json.load(open(F/'courts310.json'))
def pg(rr):
 p=ogr.Geometry(ogr.wkbPolygon)
 for ring in rr:
  r=ogr.Geometry(ogr.wkbLinearRing)
  for x,z in ring:r.AddPoint_2D(x,z)
  r.CloseRings();p.AddGeometry(r)
 return p
def members(p):
 if p.IsEmpty():return
 if p.GetGeometryName()=='POLYGON':yield p
 else:
  for i in range(p.GetGeometryCount()):yield from members(p.GetGeometryRef(i))
def rings(g):return [[[round(x,5),round(z,5)]for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]]for i in range(g.GetGeometryCount())]
f=q['sites']['montarco']['features'];before=pg(f['courtGreen'][0]);valid=before.Buffer(0);assert valid.IsValid() and abs(valid.GetArea()-before.GetArea())<.001
pieces=[]
for triangle in members(valid.DelaunayTriangulation(0)):
 for poly in members(triangle.Intersection(valid)):
  if poly.GetArea()>.00001:
   rr=rings(poly);p=pg(rr)
   if p.IsValid() and p.GetArea()>.00001:pieces.append(rr)
assert len(pieces)>2 and all(len(r)==1 for r in pieces)
union=None
for r in pieces:
 p=pg(r);union=p if union is None else union.Union(p)
assert union.IsValid() and abs(union.GetArea()-valid.GetArea())<.005 and valid.SymDifference(union).GetArea()<.007
assert abs(sum(pg(r).GetArea()for r in pieces)-union.GetArea())<.005
f['courtGreen']=pieces
(F/'courts310.json').write_text(json.dumps(q,ensure_ascii=False,separators=(',',':')))
print('repaired',len(pieces),valid.GetArea(),union.GetArea(),valid.SymDifference(union).GetArea())
