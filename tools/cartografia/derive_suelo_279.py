"""Public-facing exterior sport surfaces traced from IGN PNOA. No access/internals.
Source candidate only: actual terrain and prior mesh checks mandatory."""
import sys,json,math
from pathlib import Path
from osgeo import ogr
R,F=map(Path,sys.argv[1:]);sys.path.insert(0,str(R.resolve()/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.d,inv.e;data=json.loads((F/'supera_suelo279.json').read_text())
j,k=map(int,data['frame'].split('-')); l,t=j-30,k+630;L,T=data['crop']
def loc(p):return inv.local(l+(L+p[0])/2,t-(T+p[1])/2)
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for a,b,*_ in xy:t.AddPoint_2D(a,b)
  t.CloseRings();p.AddGeometry(t)
 return p if p.IsValid()else p.Buffer(0)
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
def getconst(p,name):return json.JSONDecoder().raw_decode(p.read_text().split('const '+name+'=',1)[1])[0]
roi=poly([loc(p)for p in data['outer']])
def trace(r):return poly([loc(p)for p in r]).Intersection(roi)
build=[p.Buffer(.49,3)for q,*_ in D['b']+E['b'] if len(q)>2 for p in [poly(q)]if roi.Distance(p)<.7]
motor=[]
for q,w,k,*_ in D['r']+E['r']:
 if len(q)<2:continue
 a=line(q)
 if a.Distance(roi)>w/2+1:continue
 if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway')or k.endswith('_link'):motor.append(a.Buffer(w*.5+.5,4))
plots=inv.load('urban_plots')['plots'];parcels=[p.Buffer(.2,3)for q in plots for p in [poly(q[0],q[1:])]if p.Distance(roi)<.3]
prior=[]
for file,name in [('oeste_verde_data.js','westGreenData'),('parques274_data.js','parques274Data'),('ciclo_este_data.js','cycleNet198Data')]:
 p=R/'src/game'/file
 if p.exists():
  d=getconst(p,name)
  prior.extend(poly(q[0],q[1:]) for v in d.values() for rows in v['features'].values() for q in rows)
prior=[p.Buffer(.12,3)for p in prior if p.Distance(roi)<.3]
fields=getconst(R/'src/game/campos277_data.js','campos277Data')
prior.extend(p.Buffer(.15,3)for f in fields for p in [poly(f['turf'])]if p.Distance(roi)<.3)
mask=union(build+motor+parcels+prior)
grass=union(trace(q)for q in data['grass']).Difference(mask)
water=union(trace(q)for q in data['water']).Difference(mask)
court=trace(data['court']).Difference(mask)
sand=trace(data['sand']).Difference(mask)
unclassified=trace(data['paleBlueUnclassified'])
# All emitted ground categories must be disjoint; the water is inside
# the observed green area, so explicitly remove it from the lawn.
grass=grass.Difference(water.Buffer(.04,3).Union(court.Buffer(.04,3)).Union(sand.Buffer(.04,3)))
sand=sand.Difference(court.Buffer(.04,3))

# Do not invent the function of the pale-blue rectangle: leave base unchanged.
paving=roi.Difference(mask.Union(grass.Buffer(.025,3)).Union(water.Buffer(.025,3)).Union(court.Buffer(.025,3)).Union(sand.Buffer(.025,3)).Union(unclassified.Buffer(.025,3)))
# Court outlines and markings are visually legible, with a representative
# rectangular boundary and central division. No equipment or access inferred.
courtLine=data['court'];A,B,C,D0=courtLine
def m(u,v):return loc([((1-u)*A[i]+u*B[i])*(1-v)+((1-u)*D0[i]+u*C[i])*v for i in [0,1]])
path=[m(.09,.06),m(.91,.06),m(.91,.94),m(.09,.94),m(.09,.06)]
lines=[path,[m(.09,.5),m(.91,.5)]]
mark=union(line(q).Buffer(.055,3)for q in lines).Intersection(court.Buffer(-.015,3))
out={'poolGarden':{'features':{'paving':serial(paving),'plant':serial(grass),'water':serial(water),'rim':[],'parking':[]},'axes':[],'curbs':[],'crowns':[]},'courtSand':{'features':{'paving':[],'plant':[],'compact':serial(sand),'courtBlue':serial(court),'courtMark':serial(mark)},'axes':[],'curbs':[],'crowns':[]}}
for k,v in out.items():print(k,{name:round(sum(poly(q[0],q[1:]).GetArea()for q in rows),3) for name,rows in v['features'].items()})
(F/'supera_suelo279_candidate.js').write_text('/* IGN PNOA exterior recreational surfaces, no imagery copied. */\nconst superaSuelo279Data='+json.dumps(out,separators=(',',':'))+';\n')
