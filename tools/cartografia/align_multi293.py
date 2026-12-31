"""Align narrow residual boundary strips on the original OSM footprints to
nearest public Catastro volume region (0.05m distance bands). Preserve all
mapped roof-level parts; no new outline or height from MDSn (historical zero).
Tie resolution is lower level, and the approximation is logged per building.
Reject if broad gap, overlap, invalid geometry or unresolved residual."""
import json,sys,math,itertools,collections
from pathlib import Path
from osgeo import ogr
F=Path(sys.argv[1]);A=json.load(open(F/'multi293_mds.json'))
def poly(qs,repair=True):
 p=ogr.Geometry(ogr.wkbPolygon)
 for r in qs:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for x,y in r:t.AddPoint_2D(x,y)
  t.CloseRings();p.AddGeometry(t)
 return p if not repair or p.IsValid()else p.Buffer(0)
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 else:
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def merge(gs):
 u=None
 for g in gs:
  if g is not None and not g.IsEmpty():u=g.Clone()if u is None else u.Union(g)
 return u
def rings(g):
 out=[]
 for i in range(g.GetGeometryCount()):
  q=[]
  for x,y,*_ in g.GetGeometryRef(i).GetPoints()[:-1]:
   z=[round(x,5),round(y,5)]
   if not q or q[-1]!=z:q.append(z)
  if len(q)>1 and q[0]==q[-1]:q.pop()
  if len(q)>=3:out.append(q)
 return out
out=[]
for r in A:
 p=poly([r['q']]);orig={}
 for l,rr in r['parts']:
  g=poly(rr);orig[l]=g if l not in orig else orig[l].Union(g)
 levels=sorted(orig);u=merge(orig.values());area=p.GetArea();over=sum(q.GetArea()for q in orig.values())-u.GetArea();gap=p.Difference(u)
 if u.GetArea()/area<.965 or over>.03 or gap.Buffer(-1).GetArea()>.002:print('REJECT original',r['id'],u.GetArea()/area,over,gap.Buffer(-1).GetArea());continue
 initial=gap.GetArea();remaining=gap.Clone();add=collections.defaultdict(list);maxrad=0; assigned=collections.Counter();
 for rad in [k*.05 for k in range(1,41)]:
  if remaining.IsEmpty()or remaining.GetArea()<1e-5:break
  for l in levels:
   part=remaining.Intersection(orig[l].Buffer(rad,4));
   if part.IsEmpty()or part.GetArea()<1e-7:continue
   add[l].append(part);assigned[l]+=part.GetArea();remaining=remaining.Difference(part);maxrad=rad
 if remaining.GetArea()>.008:print('REJECT unresolved',r['id'],remaining.GetArea());continue
 body={l:merge([orig[l],*add[l]])for l in levels};flat=[];invalid=False
 for l,g in body.items():
  for f in members(g):
   if f.GetArea()<.0003:continue
   # Tiny rounding only, preserve shared boundary geometry.
   rr=rings(f);v=poly(rr,False)
   healed=v if v.IsValid()else v.MakeValid()
   vv=[]
   for h in members(healed):
    if h.GetArea()<.0003:continue
    r2=rings(h);p2=poly(r2,False)
    if not p2.IsValid()or abs(p2.GetArea()-h.GetArea())>.003:invalid=True;break
    vv.append((l,r2,p2))
   if invalid or abs(sum(x[2].GetArea()for x in vv)-f.GetArea())>.015:invalid=True;break
   flat.extend(vv)
 if invalid:print('REJECT invalid',r['id']);continue
 union=merge(z[2]for z in flat);bad=p.SymmetricDifference(union).GetArea();shared=sum(z[2].GetArea()for z in flat)-union.GetArea();verts=sum(len(t)for l,rr,g in flat for t in rr)
 if bad>.05 or shared>.025 or verts>1600 or len(flat)>40:print('REJECT complexity',r['id'],bad,shared,verts,len(flat));continue
 o={k:v for k,v in r.items()if k!='parts'};o.update(parts=[[l,rr]for l,rr,g in flat],alignment={'sourceClippedArea':u.GetArea(),'originalArea':area,'assigned':dict(assigned),'residualArea':initial,'distanceBandM':.05,'maxAssignedRadius':maxrad,'unresolved':remaining.GetArea(),'roundedSymmetricDifference':bad,'overlap':shared,'vertices':verts,'bodyPolygons':len(flat),'note':'narrow residual edge strips extended to nearest documented level using 0.05m buffers; lower level tie. Heights representative from documented cadastral aboveground levels; historical MDSn lacks these buildings.'});out.append(o);print('ACCEPT',r['id'],o['alignment'],flush=True)
(F/'multi293_aligned.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')));print('accepted',len(out))
