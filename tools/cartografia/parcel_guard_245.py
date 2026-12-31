"""Conservative candidate layer for the 12 verified DGC houses.
No data write to game; raw CP geometry from previous verified read-only audit.
"""
import json,sys,math
from pathlib import Path
from osgeo import ogr
from collections import Counter
R=Path(sys.argv[1]);cp=json.loads(Path(sys.argv[2]).read_text());rr=json.loads(Path(sys.argv[3]).read_text())
def poly(q,holes=[]):
 g=ogr.Geometry(ogr.wkbPolygon)
 for ring in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for xy in ring:t.AddPoint_2D(*xy)
  t.CloseRings();g.AddGeometry(t)
 return g if g.IsValid() else g.Buffer(0)
def line(q):
 g=ogr.Geometry(ogr.wkbLineString)
 for a in q:g.AddPoint_2D(*a)
 return g
def members(g,kind):
 if g.IsEmpty():return
 if g.GetGeometryName()==kind:yield g
 elif g.GetGeometryName().startswith('MULTI')or g.GetGeometryName()=='GEOMETRYCOLLECTION':
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i),kind)
def union(gs):
 a=ogr.Geometry(ogr.wkbMultiPolygon)
 for g in gs:
  for p in members(g,'POLYGON'):a.AddGeometry(p)
 return a.UnionCascaded()
def rings(g):return [[[round(x,3),round(z,3)] for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]] for i in range(g.GetGeometryCount())]
P=[(a['i'],poly(a['q'][0],a['q'][1:]))for a in cp]
allg=union([p for i,p in P]);near=allg.Buffer(14)
l,r,t,b=near.GetEnvelope()
def close(q):
 return q and min(x for x,z in q)<=r and max(x for x,z in q)>=l and min(z for x,z in q)<=b and max(z for x,z in q)>=t
D,E=[json.loads((R/'data'/f'{n}.json').read_text()) for n in ('sector','expansion')]
base=json.loads((R/'data/urban_plots.json').read_text())
existing=union([poly(q[0],q[1:]) for q in base['plots'] if q and close(q[0])])
build=union([poly(row[0]).Buffer(.14,3)for row in D['b']+E['b'] if len(row[0])>=3 and close(row[0])]+[poly(a['q']).Buffer(.14,3)for a in rr if close(a['q'])])
motor={'motorway','primary','secondary','tertiary','unclassified','residential','service','living_street'}
roads=union([line(q).Buffer(w/2+(1.6 if k in motor else .48),4)for q,w,k,*_ in D['r']+E['r'] if len(q)>=2 and close(q)])
prior=[]
for file,key in [('src/game/covibar_entorno_data.js','covibarEntornoData'),('src/game/covibar_north_street_data.js','covibarNorthStreetData'),('src/places/covibar_complejos_data.js','covibarComplexGroundData'),('src/game/partija_entorno_data.js','partijaGroundData'),('src/game/clarin_entorno_data.js','clarinGroundData'),('src/game/santa_marta_data.js','santaMartaData'),('src/game/oeste_verde_data.js','westGreenData'),('src/game/chopera_courts_data.js','choperaCourtData')]:
 p=R/file
 if not p.is_file():continue
 v=json.JSONDecoder().raw_decode(p.read_text().split(f'const {key}=',1)[1])[0]
 features=[v['features']] if 'features' in v else [x['features']for x in v.values()if 'features'in x]
 prior += [poly(q[0],q[1:]) for g in features for f in g.values()for q in f if close(q[0])]
surf=union(prior);barriers=build.Union(roads).Union(surf.Buffer(.055,3)).Union(existing.Buffer(.02,3))
oldedge=union([line([[x,z],[u,v]]).Buffer(.045,3) for _,x,z,u,v in base['edges']if close([[x,z],[u,v]])])
boundaries=P[0][1].Boundary()
for _,p in P[1:]:boundaries=boundaries.Union(p.Boundary())
edges=boundaries.Difference(barriers).Difference(oldedge)
segments=[];yards=[];audit=[]
for a in members(edges,'LINESTRING'):
 pts=a.GetPoints()
 for (x,z,*_),(u,v,*_) in zip(pts,pts[1:]):
  L=math.hypot(u-x,v-z)
  if L<.45:continue
  pp=ogr.Geometry(ogr.wkbPoint);pp.AddPoint_2D((x+u)/2,(z+v)/2)
  shared=sum(p.Boundary().Distance(pp)<.065 for _,p in P)>1
  segments.append([int(shared),*[round(y,3)for y in (x,z,u,v)]])
for i,p in P:
 area=p.GetArea();overlap=existing.Intersection(p).GetArea();roads0=roads.Intersection(p).GetArea();prior0=surf.Intersection(p).GetArea()
 if overlap>1 or prior0>2:
  audit.append({'i':i,'rejected':True,'existing':round(overlap,3),'prior':round(prior0,3)});continue
 g=p.Buffer(-.14,3).Difference(barriers)
 pieces=[a for a in members(g,'POLYGON')if a.GetArea()>9]
 yards.extend(rings(a)for a in pieces)
 audit.append({'i':i,'area':round(area,3),'yards':len(pieces),'yardArea':round(sum(a.GetArea() for a in pieces),3),'roadCut':round(roads0,3),'existing':round(overlap,3),'prior':round(prior0,3)})
print('audit',audit)
print('edges',len(segments),'internal',sum(math.hypot(u-x,v-z)for s,x,z,u,v in segments if s),'outer',sum(math.hypot(u-x,v-z)for s,x,z,u,v in segments if not s),'yards',len(yards))
# Edge treatments and frontage assumptions still require visual review and actual scene QA.
Path(sys.argv[4]).write_text(json.dumps({'plots':yards,'edges':segments,'audit':audit},separators=(',',':')))
