"""Public/open-space surface and representative tree survey from reviewed PNOA.
Use manually traced planting pockets, compact base, road/path masks and
prior data; do not infer access, parcel limits, species, or exact trees."""
import sys,json,math,collections
from pathlib import Path
from osgeo import ogr
from PIL import Image,ImageStat
R,F,T=map(Path,sys.argv[1:]);sys.path.insert(0,str(R.resolve()/'tools/cartografia'))
import inventario_fachadas as inv
S,E=inv.load('sector'),inv.load('expansion')
def poly(q,holes=()):
 g=ogr.Geometry(ogr.wkbPolygon)
 for ring in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for a,b in ring:t.AddPoint_2D(a,b)
  t.CloseRings();g.AddGeometry(t)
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
def serial(g,minarea=.5):
 out=[]
 for p in members(g):
  if p.GetArea()<minarea:continue
  p=p.SimplifyPreserveTopology(.02)
  if p.GetGeometryName()!='POLYGON':continue
  out.append([[[round(x,3),round(z,3)] for x,z,*_ in p.GetGeometryRef(i).GetPoints()[:-1]]for i in range(p.GetGeometryCount())])
 return out
def const(p,k):return json.JSONDecoder().raw_decode(p.read_text().split('const '+k+'=',1)[1])[0]
data=const(R/'src/game/oeste_verde_data.js','westGreenData');old=dict(data)
prior=[poly(q[0],q[1:]) for v in data.values()for rows in v['features'].values()for q in rows]
for name,k in [('covibar_entorno_data.js','covibarEntornoData'),('covibar_north_street_data.js','covibarNorthStreetData'),('covibar_complejos_data.js','covibarComplexGroundData'),('partija_entorno_data.js','partijaGroundData'),('clarin_entorno_data.js','clarinGroundData'),('santa_marta_data.js','santaMartaData'),('chopera_courts_data.js','choperaCourtData')]:
 p=R/'src/game'/name
 if p.exists():
  d=const(p,k)
  prior.extend(poly(q[0],q[1:])for rows in d.get('features',{}).values()for q in rows)
cycle=const(R/'src/game/ciclo_este_data.js','cycleNet198Data')
prior.extend(poly(q[0],q[1:])for v in cycle.values()for rows in v['features'].values()for q in rows)
plants=[p[:2]for v in data.values()for p in v['crowns']]+[p[:2]for p in S['t']+E['t']]
plots=inv.load('urban_plots')
traces=json.loads((T/'traces274.json').read_text());candidates={x['i']:x for x in json.loads((T/'green_candidates.json').read_text())}
for name,t in traces.items():
 d=candidates[t['id']]; left,top,*_=d['crop']; l,b,r,tt=d['bounds'];loc=lambda p:inv.local(l+(p[0]+left)/2,tt-(p[1]+top)/2)
 roi=poly(d['q']).Buffer(-.10,3); bedraw=union(poly([loc(p)for p in q])for q in t['plant']).Intersection(roi)
 # Existing paving/parcel geometry must not be overlaid.
 buildings=[p.Buffer(.49,3)for q,*_ in S['b']+E['b'] if len(q)>2 for p in [poly(q)]if roi.Intersects(p.Buffer(.5,3))]
 motor=[];paths=[]
 for q,w,k,*_ in S['r']+E['r']:
  if len(q)<2:continue
  a=line(q)
  if a.Distance(roi)>w/2+1:continue
  if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway')or k.endswith('_link'):motor.append(a.Buffer(w*.5+.5,4))
  elif k in ('footway','path','pedestrian','steps','track'):paths.append(a.Buffer(w*.5+.35,4))
 parcels=[p.Buffer(.2,3)for q in plots['plots']for p in [poly(q[0],q[1:])]if p.Distance(roi)<.3]
 oldGround=[p.Buffer(.12,3)for p in prior if p.Distance(roi)<.2]
 mask=union(buildings+motor+parcels+oldGround)
 plant=bedraw.Difference(mask.Union(union(paths)))
 compact=roi.Difference(mask.Union(plant.Buffer(.1,3)).Union(union(paths)))
 # Actual visible greenery inside plant trace only.
 im=Image.open(F/(d['frame']+'.jpg')).convert('RGB');crowns=[]
 for ring in t['plant']:
  u0=max(0,int(min(u for u,v in ring)));u1=int(max(u for u,v in ring))
  v0=max(0,int(min(v for u,v in ring)));v1=int(max(v for u,v in ring))
  for v in range(v0+6,v1,12):
   for u in range(u0+6+(v//12%2)*6,u1,12):
    x,z=loc((u,v));p=ogr.Geometry(ogr.wkbPoint);p.AddPoint_2D(x,z)
    if not plant.Contains(p) or any(math.hypot(x-a,z-b)<3.2 for a,b in plants):continue
    U,V=u+left,v+top;a,g,b0=ImageStat.Stat(im.crop((U-3,V-3,U+4,V+4))).mean
    if not (a<104 and g<118 and b0<90 and g>=a*.91 and g>b0*1.065):continue
    radius=2.0+((u*7+v*3)%11)*.10
    if not plant.Contains(p.Buffer(radius*.68,6)):continue
    crowns.append([round(x,3),round(z,3),round(radius,1),0]);plants.append([x,z])
 # retain compact surface only where within confirmed mapped open-ground
 features={'plant':serial(plant),'compact':serial(compact),'paving':[],'forest':[]}
 prior.extend(poly(q[0],q[1:])for rows in features.values()for q in rows)
 data['este_paseos274_'+name]={'features':features,'axes':[],'curbs':[],'crowns':crowns,'areas':{k:round(sum(poly(q[0],q[1:]).GetArea()for q in rows),3)for k,rows in features.items()}}
 print(name,data['este_paseos274_'+name]['areas'],len(crowns))
assert all(data[k]==v for k,v in old.items())
(T/'oeste_verde_data_274_candidate.js').write_text('/* Derived representative open-space planting and public/common ground, IGN PNOA. */\nconst westGreenData='+json.dumps(data,separators=(',',':'))+';\n')
