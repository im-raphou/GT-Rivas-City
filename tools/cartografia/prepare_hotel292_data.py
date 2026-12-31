"""Conservative public exterior footprint alignment, no private access or floors of rooms.
Source cadastral parts clipped to original OSM building, narrow uncovered boundary
slivers assigned by adjacent contact only. One tiny ambiguous sliver assigned to
lowest adjacent source volume, not a measured height. No new collider."""
import json,sys,itertools
from pathlib import Path
from osgeo import ogr
F=Path(sys.argv[1]);a=json.load(open(F/'hotel292_data.json'))[0];mds=json.load(open(F/'hotel292_mds.json'))
def poly(qs):
 p=ogr.Geometry(ogr.wkbPolygon)
 for pts in qs:
  ring=ogr.Geometry(ogr.wkbLinearRing)
  for x,z in pts:ring.AddPoint_2D(x,z)
  ring.CloseRings();p.AddGeometry(ring)
 return p
q=poly([a['old'][0]]);p0=[];u=None
for l,rr in a['parts']:
 g=poly(rr);p0.append(g);u=g if u is None else u.Union(g)
def members(g):
 if g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 else:
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def rings(g):return [[[round(x,4),round(z,4)]for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]]for i in range(g.GetGeometryCount())]
rec=[];parts=p0.copy()
for i,r in enumerate(members(q.Difference(u))):
 if r.GetArea()<1e-5:continue
 assert r.Buffer(-1).IsEmpty(),'not narrow'
 overlaps=[r.Intersection(p.Buffer(.04)).GetArea()for p in p0];order=sorted(range(len(p0)),key=lambda i:-overlaps[i]);j=order[0]
 if overlaps[j]<.5*sum(overlaps):raise AssertionError('no dominant adjacent edge')
 if r.GetArea()<.5 and overlaps[order[1]]>overlaps[j]*.35:
  j=min([k for k in order if overlaps[k]>overlaps[order[0]]*.35],key=lambda k:a['parts'][k][0]);how='tiny ambiguous boundary, lowest nearby part'
 else:how='dominant buffered adjacent contact'
 parts[j]=parts[j].Union(r);rec.append({'area':r.GetArea(),'assignedIndex':j,'method':how})
U=None;flat=[]
for j,p in enumerate(parts):
 assert p.IsValid()
 for g in members(p):
  if g.GetArea()<1e-6:continue
  rr=rings(g);flat.append([a['parts'][j][0],rr]);U=g if U is None else U.Union(g)
assert abs(U.GetArea()-q.GetArea())<.005
out={'id':a['id'],'old':a['old'],'coverage':a['coverage'],'reverse':a['reverse'],'sourceUse':a['sourceUse'],'parts':flat,'sourceParts':len(a['parts']),'residual':rec,'sourceClippedArea':u.GetArea(),'renderArea':U.GetArea(),'originalArea':q.GetArea(),'mds':mds,'heightByLevels':{'1':3.5,'2':7,'3':10,'4':13},'note':'main 3 levels MDS median 10m, low/tower estimates from Catastro and public photo, not measured elevations or room counts. OSM outline preserved, 33.85m² narrow edge assignment.'}
(F/'hotel292_candidate.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')));print('flat',len(flat),'render area',U.GetArea(),'residual',sum(z['area']for z in rec),'overlap',sum(poly(x[1]).Intersection(poly(y[1])).GetArea()for x,y in itertools.combinations(flat,2)))
