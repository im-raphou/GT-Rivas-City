"""GEO1 mobile stores building-outline coordinates in exact centimeters.
Snap only the three new direct outlines to centimeters; re-clip their public
source parts to this 1cm outline, fill tiny edge slivers by adjacent level.
No quantization of the old source or unverified broad residuals."""
import json,sys,collections,math
from pathlib import Path
from osgeo import ogr
F=Path(sys.argv[1]);p=F/'structures293_candidate.json';data=json.loads(p.read_text());
def poly(qs,repair=False):
 p=ogr.Geometry(ogr.wkbPolygon)
 for r in qs:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for x,z,*_ in r:t.AddPoint_2D(x,z)
  t.CloseRings();p.AddGeometry(t)
 return p if not repair or p.IsValid()else p.Buffer(0)
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 else:
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def union(gs):
 u=None
 for g in gs:
  if g and not g.IsEmpty():u=g.Clone()if u is None else u.Union(g)
 return u
def rings(g):
 out=[]
 for i in range(g.GetGeometryCount()):
  q=[]
  for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]:
   t=[round(x,5),round(z,5)]
   if not q or q[-1]!=t:q.append(t)
  if len(q)>1 and q[0]==q[-1]:q.pop()
  if len(q)>=3:out.append(q)
 return out
for r in data['records']:
 if r['mode']!='direct':continue
 assert 'unsnapped'not in r
 q=[]
 for x,z in r['q']:
  t=[round(x,2),round(z,2)]
  if not q or q[-1]!=t:q.append(t)
 if q[0]==q[-1]:q.pop()
 p0=poly([r['q']]);P=poly([q]);assert P.IsValid();delta=P.SymmetricDifference(p0).GetArea();assert delta<1.2
 by=collections.defaultdict(list)
 for l,rr in r['parts']:
  g=poly(rr);assert g.IsValid();c=g.Intersection(P)
  if c.GetArea()>1e-7:by[l].append(c)
 u=union([g for gs in by.values()for g in gs]);gap=P.Difference(u);assert gap.GetArea()<1.2 and gap.Buffer(-.015).IsEmpty();rem=gap.Clone();orig={l:union(gs)for l,gs in by.items()}
 for rad in (.005,.01,.02,.04):
  for l in sorted(orig):
   a=rem.Intersection(orig[l].Buffer(rad,4))
   if a.GetArea()>1e-10:by[l].append(a);rem=rem.Difference(a)
 assert rem.GetArea()<.003,rem.GetArea();flat=[]
 for l,gs in by.items():
  for g in members(union(gs)):
   if g.GetArea()<.0003:continue
   rr=rings(g);v=poly(rr);healed=v if v.IsValid() else v.MakeValid()
   for h in members(healed):
    if h.GetArea()<.0003:continue
    r2=rings(h);p2=poly(r2);assert p2.IsValid()and abs(p2.GetArea()-h.GetArea())<.005;flat.append([l,r2,p2])
 U=union(x[2]for x in flat);dif=P.SymmetricDifference(U).GetArea();over=sum(x[2].GetArea()for x in flat)-U.GetArea();assert dif<.04 and over<.025,(dif,over)
 r['unsnapped']=r['q'];r['q']=q;r['parts']=[[l,rr]for l,rr,_ in flat];r['cmSnap']={'differenceM2':delta,'subcentimeterGapM2':gap.GetArea(),'roundtripDifferenceM2':dif,'overlapM2':over};r['area']=P.GetArea();r['changedArea']=P.SymmetricDifference(poly([r['old']])).GetArea();print(r['id'],len(flat),r['cmSnap'])
p.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
