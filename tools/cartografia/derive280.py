"""Public sports ground vegetation belts, approximate representative trees.
No inference of species, access, or private plot layout."""
import sys,json,math
from pathlib import Path
from osgeo import ogr
from PIL import Image,ImageStat
R,F,IM=map(Path,sys.argv[1:]);sys.path.insert(0,str(R.resolve()/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.d,inv.e
data=json.loads((F/'vivero_verde280.json').read_text())
j,k=map(int,data['frame'].split('-'));l,t=j-30,k+630;L,T=data['crop']
def loc(p):return inv.local(l+(L+p[0])/2,t-(T+p[1])/2)
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for a,b,*_ in xy:t.AddPoint_2D(a,b)
  t.CloseRings();p.AddGeometry(t)
 return p if p.IsValid() else p.Buffer(0)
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
def serial(g,minarea=.5):
 out=[]
 for p in members(g):
  if p.GetArea()<minarea:continue
  p=p.SimplifyPreserveTopology(.02)
  if p.GetGeometryName()=='POLYGON':
   out.append([[[round(x,3),round(z,3)]for x,z,*_ in p.GetGeometryRef(i).GetPoints()[:-1]]for i in range(p.GetGeometryCount())])
 return out
def getconst(p,name):return json.JSONDecoder().raw_decode(p.read_text().split('const '+name+'=',1)[1])[0]
roi=union(poly([loc(p)for p in ring])for ring in data['plant'])
build=[p.Buffer(.49,3)for q,*_ in D['b']+E['b'] if len(q)>2 for p in [poly(q)]if roi.Distance(p)<.7]
motor=[]
for q,w,k,*_ in D['r']+E['r']:
 if len(q)<2:continue
 a=line(q)
 if a.Distance(roi)>w/2+1:continue
 if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway','footway','path','pedestrian','steps','track')or k.endswith('_link'):motor.append(a.Buffer(w*.5+.5,4))
plots=inv.load('urban_plots')['plots'];parcels=[p.Buffer(.25,3)for q in plots for p in [poly(q[0],q[1:])]if p.Distance(roi)<.4]
prior=[];plants=[list(p[:2])for p in D['t']+E['t']]
# Existing actual game core tree found by the first rendered QA; retain it.
plants.append([-245.5,-374.5])
for file,name in [('oeste_verde_data.js','westGreenData'),('parques274_data.js','parques274Data'),('ciclo_este_data.js','cycleNet198Data'),('supera_suelo279_data.js','superaSuelo279Data'),('covibar_entorno_data.js','covibarEntornoData'),('covibar_north_street_data.js','covibarNorthStreetData'),('covibar_complejos_data.js','covibarComplexGroundData'),('partija_entorno_data.js','partijaGroundData'),('clarin_entorno_data.js','clarinGroundData'),('santa_marta_data.js','santaMartaData'),('chopera_courts_data.js','choperaCourtData')]:
 p=R/'src/game'/file
 if p.exists():
  d=getconst(p,name)
  if 'features' in d:d={'single':d}
  prior.extend(poly(q[0],q[1:]) for v in d.values() for rows in v['features'].values() for q in rows)
  plants.extend(list(q[:2])for v in d.values()for q in v.get('crowns',[]))
prior=[p.Buffer(.15,3)for p in prior if p.Distance(roi)<.4]
fields=getconst(R/'src/game/campos277_data.js','campos277Data')
prior.extend(p.Buffer(.85,3)for f in fields for p in [poly(f['turf'])]if p.Distance(roi)<1)
mask=union(build+motor+parcels+prior)
forest=roi.Difference(mask)
im=Image.open(IM).convert('RGB');assert im.size==(1320,1320),im.size
crowns=[]
for ring in data['plant']:
 u0=int(min(u for u,v in ring));u1=int(max(u for u,v in ring));v0=int(min(v for u,v in ring));v1=int(max(v for u,v in ring))
 for v in range(v0+6,v1,11):
  for u in range(u0+6+(v//11%2)*5,u1,11):
   x,z=loc((u,v));p=ogr.Geometry(ogr.wkbPoint);p.AddPoint_2D(x,z)
   radius=2.1+((u*7+v*3)%11)*.1
   if not forest.Contains(p.Buffer(radius*.72,6)) or any(math.hypot(x-a,z-b)<3.6 for a,b in plants):continue
   U,V=u+L,v+T;a,g,b=ImageStat.Stat(im.crop((U-3,V-3,U+4,V+4))).mean
   if not (a<103 and g<118 and b<89 and g>=a*.91 and g>b*1.065):continue
   crowns.append([round(x,3),round(z,3),round(radius,1),0]);plants.append([x,z])
out={'features':{'forest':serial(forest),'paving':[],'plant':[],'compact':[]},'axes':[],'curbs':[],'crowns':crowns}
print('forest',sum(poly(q[0],q[1:]).GetArea()for q in out['features']['forest']),'crowns',len(crowns))
(F/'vivero_verde280_data.js').write_text('/* IGN PNOA, representative vegetation around Vivero. */\nconst viveroVerde280Data='+json.dumps(out,separators=(',',':'))+';\n')
