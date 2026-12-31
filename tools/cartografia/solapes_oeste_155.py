"""Check candidate outer footprints against other non-canopy model outlines."""
import json,sys
from pathlib import Path
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
def poly(q):
 p=ogr.Geometry(ogr.wkbPolygon);l=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in q:l.AddPoint_2D(x,z)
 l.CloseRings();p.AddGeometry(l);return p if p.IsValid() else p.Buffer(0)
a=json.loads((ROOT/'inventario/ALTURAS-RESIDENCIALES-v155.json').read_text())
rows={r[3]:r for r in inv.load('expansion')['b']+inv.load('sector')['b']}
report={}
for v in a:
 q=rows[v['id']][0];p=poly(q);l,r,t,b=p.GetEnvelope();over=[]
 for i,rec in rows.items():
  if i==v['id'] or rec[4]=='canopy':continue
  Q=rec[0]
  if max(x for x,z in Q)<=l or min(x for x,z in Q)>=r or max(z for x,z in Q)<=t or min(z for x,z in Q)>=b:continue
  pp=poly(Q)
  if p.Intersects(pp):
   x=p.Intersection(pp).GetArea()
   if x>1:over.append((i,round(x,2),round(x/p.GetArea(),4)))
 report[v['id']]=over
# caller validates and excludes invalid candidates
print(json.dumps(report,sort_keys=True))
