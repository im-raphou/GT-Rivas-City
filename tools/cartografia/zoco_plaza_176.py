"""Public Zoco square and parking shoulders, visually traced from IGN PNOA.
Frame EPSG25830 454170,4468170,454830,4468830 (1320px). No bay/entry inference."""
from pathlib import Path
import json,sys,math
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
S,E=inv.load('sector'),inv.load('expansion')
def poly(q,holes=()):
 g=ogr.Geometry(ogr.wkbPolygon)
 for ring in (q,*holes):
  r=ogr.Geometry(ogr.wkbLinearRing)
  for a,b in ring:r.AddPoint_2D(a,b)
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid() else g.Buffer(0)
def line(q):
 g=ogr.Geometry(ogr.wkbLineString)
 for a,b in q:g.AddPoint_2D(a,b)
 return g
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryName() in ('MULTIPOLYGON','GEOMETRYCOLLECTION'):
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def union(gs):
 a=ogr.Geometry(ogr.wkbMultiPolygon)
 for g in gs:
  for p in members(g):a.AddGeometry(p)
 return a.UnionCascaded() if a.GetGeometryCount() else a
def serial(g,minarea=.10):
 result=[]
 for p in members(g):
  if p.GetArea()<minarea:continue
  p=p.SimplifyPreserveTopology(.004)
  if p.GetGeometryName()!='POLYGON':continue
  result.append([[[round(x,3),round(z,3)] for x,z,*_ in p.GetGeometryRef(i).GetPoints()[:-1]] for i in range(p.GetGeometryCount())])
 return result
def loc(p):return inv.local(454170+p[0]/2,4468830-p[1]/2)
def P(q):return poly([loc(p) for p in q])
roi=P([(263,287),(548,287),(548,582),(263,582)])
# Independently trace green clusters, path-adjacent space, and the long
# rectangular central landscaped bed. The surface around each is paved.
plaza=[(328,342),(400,301),(434,357),(461,402),(490,449),(511,486),(455,548),(443,529),(422,494),(391,445),(363,399),(336,356)]
plants=[
 [(342,345),(347,329),(365,322),(386,313),(400,314),(409,332),(403,341),(384,349),(363,359),(350,358)],
 [(356,366),(373,357),(387,349),(398,351),(409,365),(407,378),(394,384),(381,390),(371,391)],
 [(373,396),(386,390),(396,391),(410,390),(419,398),(425,408),(408,417),(394,423),(382,418)],
 [(408,427),(435,411),(440,419),(413,435)],
 [(415,445),(435,438),(449,433),(459,443),(466,454),(459,462),(439,469),(427,461)],
 [(427,472),(443,465),(458,461),(467,469),(473,478),(470,490),(453,499),(435,490)],
 [(446,502),(461,492),(476,487),(484,497),(481,508),(469,513),(456,520)]
]
# Candidate tree centers, independently estimated, not individual surveyed species.
crowns=[(356,344,4.0),(365,331,3.8),(388,326,4.1),(396,341,3.7),
 (367,374,3.8),(386,365,3.8),(401,374,3.4),(380,401,4.2),(399,397,3.8),(414,407,3.6),
 (421,448,4.3),(443,443,4.1),(454,453,3.8),(437,478,4.5),(459,475,4.1),(453,503,3.9),(473,500,3.8)]
# Existing road axis, no driving width or routing change.
q,w,kind,name,*_=S['r'][2077]
assert w==6 and kind=='residential' and len(q)==5
a,b=q[2],q[3];L=math.dist(a,b);dx,dz=(b[0]-a[0])/L,(b[1]-a[1])/L
parking=[]
for side,outer,start,end in [(-1,5.25,8,17),(1,5.45,7,9)]:
 def at(s,o):return (a[0]+s*dx-side*o*dz,a[1]+s*dz+side*o*dx)
 parking.append(poly([at(start,3.08),at(start+1.6,outer),at(L-end-1.6,outer),at(L-end,3.08)]))
rawParking=union(parking)
motor=[];foot=[];build=[]
for q,w,k,*_ in S['r']+E['r']:
 if len(q)<2:continue
 a=line(q)
 if not roi.Intersects(a):continue
 if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway') or k.endswith('_link'):
  motor.append(a.Buffer(w*.5+.03,4))
 elif k in ('footway','path','pedestrian','steps','track'):foot.append(a.Buffer(w*.5+.12,4))
for q,*_ in S['b']+E['b']:
 if len(q)<3:continue
 p=poly(q)
 if roi.Intersects(p):build.append(p.Buffer(.38,4))
prior=[]
for file,name in [('covibar_entorno_data.js','covibarEntornoData'),('covibar_north_street_data.js','covibarNorthStreetData'),('covibar_complejos_data.js','covibarComplexGroundData'),('partija_entorno_data.js','partijaGroundData'),('clarin_entorno_data.js','clarinGroundData'),('santa_marta_data.js','santaMartaData'),('chopera_courts_data.js','choperaCourtData')]:
 for directory in ('src/game','src/places'):
  p=ROOT/directory/file
  if p.is_file() and f'const {name}=' in p.read_text():
   d=json.JSONDecoder().raw_decode(p.read_text().split(f'const {name}=',1)[1])[0]
   prior.extend(poly(r[0],r[1:]) for q in d.get('features',{}).values() for r in q);break
priorPath=Path(sys.argv[1]);old=json.JSONDecoder().raw_decode(priorPath.read_text().split('const westGreenData=',1)[1])[0]
prior.extend(poly(r[0],r[1:]) for q in old.values() for rows in q['features'].values() for r in rows)
priorTrees=[p for q in old.values() for p in q['crowns']]
plots=inv.load('urban_plots')
yards=union([p for q in plots['plots'] for p in [poly(q[0],q[1:])] if roi.Intersects(p)]).Buffer(.18,3)
edges=union([g.Buffer(.18,3) for _,x,z,u,v in plots['edges'] for g in [line([(x,z),(u,v)])] if roi.Intersects(g)])
previous=union([p for p in prior if roi.Intersects(p)]).Buffer(.09,3)
baseMask=union(motor).Union(union(build)).Union(yards).Union(edges).Union(previous)
footMask=union(foot)
park=rawParking.Difference(baseMask.Union(footMask)).Intersection(roi)
pedArea=P(plaza).Difference(baseMask).Difference(park.Buffer(.10,3))
plant=union([P(q) for q in plants]).Intersection(pedArea).Difference(footMask)
pave=pedArea.Difference(plant.Buffer(.055,3))
features={k:serial(g) for k,g in [('parking',park),('paving',pave),('plant',plant),('compact',ogr.Geometry(ogr.wkbPolygon)),('forest',ogr.Geometry(ogr.wkbPolygon))]}
points=[]
for u,v,r in crowns:
 x,z=loc((u,v))
 if any(math.hypot(x-a,z-b)<3.5 for a,b,*_ in priorTrees):continue
 points.append([round(x,3),round(z,3),r,0])
old['zoco_plaza']={'features':features,'axes':[],'curbs':[],'crowns':points,'areas':{k:round(sum(poly(r[0],r[1:]).GetArea() for r in rows),3) for k,rows in features.items()}}
(ROOT/'src/game/oeste_verde_data.js').write_text('/* Derived anonymous ground/crown survey, PNOA, approximate trees. */\nconst westGreenData='+json.dumps(old,separators=(',',':'))+';\n')
print(old['zoco_plaza']['areas'],'crowns',len(points),'axis length',L)
