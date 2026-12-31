"""Conservative explicit OSM paved cycleway surfaces in urban east.
Widths are representative, no new crossings, grade or traffic changes."""
import json,sys,math
from pathlib import Path
from osgeo import ogr
R=Path(sys.argv[1]).resolve();sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.load('sector'),inv.load('expansion')
def poly(q,holes=()):
 g=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for x,z in xy:t.AddPoint_2D(x,z)
  t.CloseRings();g.AddGeometry(t)
 return g if g.IsValid() else g.Buffer(0)
def line(q):
 g=ogr.Geometry(ogr.wkbLineString)
 for x,z in q:g.AddPoint_2D(x,z)
 return g
def members(g,typ):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()==typ:yield g
 elif g.GetGeometryName() in ('MULTIPOLYGON','MULTILINESTRING','GEOMETRYCOLLECTION'):
  for i in range(g.GetGeometryCount()):
   yield from members(g.GetGeometryRef(i),typ)
def union(gs):
 a=ogr.Geometry(ogr.wkbMultiPolygon)
 for g in gs:
  for p in members(g,'POLYGON'):a.AddGeometry(p)
 return a.UnionCascaded() if a.GetGeometryCount() else a
def box(l,t,r,b):return poly([[l,t],[r,t],[r,b],[l,b]])
# Exclude old core, known detailed Levante segment, stations and bridge areas.
roi=union([box(2380,-1450,3600,1320),box(2670,1320,3600,2480),box(2600,2530,3600,3520)])
city=union([poly(q) for q in inv.load('citywide')['rings']]);roi=roi.Intersection(city)
candidates=[]
for row,tag in zip(E['r'],E['rTags']):
 q,w,kind,name=row
 if tag[0]!='1236679779' or kind!='cycleway' or tag[4] not in ('asphalt','paved') or tag[1]!='no' or tag[2] not in ('0',''):continue
 a=line(q)
 if not a.Intersects(roi):continue
 g=a.Intersection(roi)
 if g.Length()>8:candidates.append((tag[0],g,float(w),name))
# Only mask in the vicinity of candidates. Road/path margins include full
# representative half width and no unverified shared-junction surfaces.
island=union([g.Buffer(14,3) for _,g,_,_ in candidates]);motor=[];other=[];build=[];yards=[];prior=[]
for q,w,k,*_ in D['r']+E['r']:
 if len(q)<2 or k=='cycleway':continue
 g=line(q)
 if not island.Intersects(g):continue
 if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk') or k.endswith('_link'):motor.append(g.Buffer(w*.5+.35,4))
 elif k in ('footway','path','pedestrian','steps','track'):other.append(g.Buffer(w*.5+.10,4))
for q,*_ in D['b']+E['b']:
 if len(q)<3:continue
 g=poly(q)
 if island.Intersects(g):build.append(g.Buffer(.3,3))
P=inv.load('urban_plots')
for q in P['plots']:
 g=poly(q[0],q[1:])
 if island.Intersects(g):yards.append(g.Buffer(.12,3))
for _,x,z,u,v in P['edges']:
 g=line([(x,z),(u,v)])
 if island.Intersects(g):yards.append(g.Buffer(.25,3))
for file,key in [('src/game/covibar_entorno_data.js','covibarEntornoData'),('src/game/covibar_north_street_data.js','covibarNorthStreetData'),('src/places/covibar_complejos_data.js','covibarComplexGroundData'),('src/game/partija_entorno_data.js','partijaGroundData'),('src/game/clarin_entorno_data.js','clarinGroundData'),('src/game/santa_marta_data.js','santaMartaData'),('src/game/oeste_verde_data.js','westGreenData'),('src/game/chopera_courts_data.js','choperaCourtData')]:
 f=R/file
 if not f.exists():continue
 v=json.JSONDecoder().raw_decode(f.read_text().split(f'const {key}=',1)[1])[0]
 features=[v['features']] if 'features' in v else [x['features'] for x in v.values() if 'features' in x]
 for group in features:
  for rows in group.values():
   for q in rows:
    g=poly(q[0],q[1:])
    if island.Intersects(g):prior.append(g.Buffer(.10,3))
# No access, crossing, or railway inference. Remove trees near bike centerlines.
for x,z,*_ in D['t']+E['t']:
 pt=ogr.Geometry(ogr.wkbPoint);pt.AddPoint_2D(x,z)
 if island.Intersects(pt):prior.append(pt.Buffer(1.0,6))
mask=union(motor+build+yards+prior)
# This OSM way is explicitly a paved cycleway and overlaps a mapped pedestrian line; preserve shared-use appearance, no exclusive lane markings.
# Use a conservative uniform half-width bounded by mapped representative width.
half=1.05;guard=mask.Buffer(half+.13,4)
geom=[];audit=[];axes=[]
for osm,g,w,name in candidates:
 valid=g.Difference(guard)
 for l in members(valid,'LINESTRING'):
  if l.Length()<12:continue
  # Short end trims also avoid ambiguous crossing approaches.
  p=l.Buffer(min(half,w/2),5).Difference(mask).Intersection(roi)
  if p.GetArea()<15:continue
  geom.append(p);axes.append(l)
  audit.append({'osm':osm,'length':round(l.Length(),3),'width':round(min(2*half,w),3),'surfaceArea':round(p.GetArea(),3),'name':name})
allg=union(geom)
# Tiles only for rendering; merged polygons stay connected at tile boundaries.
l,r,t,b=allg.GetEnvelope();out={}
for x in range(math.floor(l/300),math.ceil(r/300)):
 for z in range(math.floor(t/300),math.ceil(b/300)):
  geom=allg.Intersection(box(x*300,z*300,x*300+300,z*300+300))
  rings=[]
  for p in members(geom,'POLYGON'):
   if p.GetArea()<.12:continue
   p=p.SimplifyPreserveTopology(.01)
   if p.GetGeometryName()!='POLYGON':continue
   rr=[[[round(x,3),round(z,3)] for x,z,*_ in p.GetGeometryRef(k).GetPoints()[:-1]] for k in range(p.GetGeometryCount())]
   rings.append(rr)
  if rings:out[f'ciclo_{x}_{z}']={'features':{'paving':[],'cycleAsphalt':rings},'axes':[],'curbs':[],'crowns':[],'areas':{'cycleAsphalt':round(sum(poly(q[0],q[1:]).GetArea() for q in rings),3)}}
dest=Path(sys.argv[2]);dest.mkdir(exist_ok=True,parents=True)
(dest/'data.json').write_text(json.dumps(out,separators=(',',':'),sort_keys=True)+chr(10))
(dest/'axis.json').write_text(json.dumps([[[round(x,3),round(z,3)] for x,z,*_ in l.GetPoints()] for l in axes])+chr(10))
(dest/'audit.json').write_text(json.dumps({'rows':len(candidates),'runs':len(audit),'area':round(allg.GetArea(),3),'mappedLengthBefore':round(sum(g.Length() for _,g,_,_ in candidates),3),'individualRunLengths':audit,'combinedAxesLength':round(sum(g.Length() for g in axes),3),'tiles':len(out)},indent=2)+chr(10))
print('rows',len(candidates),'runs',len(audit),'area',allg.GetArea(),'tiles',len(out),flush=True)
