"""Public roadside tree-belt exteriors, traced on IGN PNOA frames.
Representative canopy centres/sizes, not a census or inferred access. Preserve
all previously modelled surfaces, routes, parcels, and furniture.
Usage: /usr/bin/python3 arbolado_publico_240.py BASE IMAGE REGION.json OUT CORE-GUARD.json [PREVIEW]
"""
import sys,json,math,collections
from pathlib import Path
from osgeo import ogr
from PIL import Image,ImageDraw
import numpy as np
from scipy import ndimage
BASE=Path(sys.argv[1]).resolve(); IMAGE=Path(sys.argv[2]); REGION=json.loads(Path(sys.argv[3]).read_text()); OUT=Path(sys.argv[4]).resolve()
assert BASE!=OUT
sys.path.insert(0,str(BASE/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.d,inv.e
trace=REGION['trace'];key=REGION['key'];frame=REGION['frame'];E0,N0=map(int,frame.split('-'));e,n,ex,nx,ez,nz=inv.relief['georef'];det=ex*nz-ez*nx
bbox=REGION.get("bbox",[E0-30,N0-30,E0+630,N0+630]);L,T=bbox[0],bbox[3]
loc=lambda p:inv.local(L+p[0]/2,T-p[1]/2)
pix=lambda p:((e+p[0]*ex+p[1]*ez-L)*2,(T-n-p[0]*nx-p[1]*nz)*2)
def poly(q,holes=()):
 g=ogr.Geometry(ogr.wkbPolygon)
 for ring in [q,*holes]:
  if len(ring)<3:continue
  r=ogr.Geometry(ogr.wkbLinearRing)
  for a,b,*_ in ring:r.AddPoint_2D(float(a),float(b))
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid() else g.Buffer(0)
def line(q):
 g=ogr.Geometry(ogr.wkbLineString)
 for a,b,*_ in q:g.AddPoint_2D(a,b)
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
  p=p.SimplifyPreserveTopology(.004)
  if p.GetGeometryName()=='POLYGON':out.append([[[round(x,3),round(z,3)] for x,z,*_ in p.GetGeometryRef(i).GetPoints()[:-1]]for i in range(p.GetGeometryCount())])
 return out
def read(name,variable):
 for directory in ('src/game','src/places'):
  p=BASE/directory/name
  if p.is_file():return json.JSONDecoder().raw_decode(p.read_text().split('const '+variable+'=',1)[1])[0]
 raise ValueError(name)
raw=poly([loc(q)for q in trace]);ROI=raw.Buffer(30,4)
def intersecting(q):
 return ROI.Intersects(q)
previous=[];oldcrowns=[]
prior_files=[('covibar_entorno_data.js','covibarEntornoData'),('covibar_north_street_data.js','covibarNorthStreetData'),('covibar_complejos_data.js','covibarComplexGroundData'),('partija_entorno_data.js','partijaGroundData'),('clarin_entorno_data.js','clarinGroundData'),('santa_marta_data.js','santaMartaData'),('chopera_courts_data.js','choperaCourtData')]
old=json.JSONDecoder().raw_decode((OUT/'src/game/oeste_verde_data.js').read_text().split('const westGreenData=',1)[1])[0];assert key not in old
areas=[read(f,v)for f,v in prior_files]+list(old.values())+list(read('ciclo_este_data.js','cycleNet198Data').values())
for a in areas:
 previous.extend(g for rr in a.get('features',{}).values()for r in rr for g in [poly(r[0],r[1:])]if intersecting(g))
 oldcrowns.extend(a.get('crowns',[]))
oldcrowns.extend(t[:2]for t in D['t']+E['t'])
oldcrowns.extend(t[:2]for k in old for t in old[k].get('crowns',[]))
oldcrowns.extend(r[0]for r in D['coreDetails']['treeInfo'])
# Actual prior core/landmark estimates, extracted from the baseline game.
oldcrowns.extend(json.loads(Path(sys.argv[5]).read_text()))
oldcrowns.extend(r[:2]for r in D.get('coreSurvey',{}).get('treeCandidates',[]))
m=read('mobiliario_osm_data.js','mappedFurniture209Data')
oldcrowns.extend(t[:2]for k in ('tree','bench','lamp')for t in m[k])
oldcrowns.extend(t[:2]for r in read('olivar_partija_data.js','olivarPartijaData').values()for t in r)
oldcrowns.extend(t[:2]for r in read('jardines227_data.js','jardines227Data').values()for t in r)
for batch in [250,251,253,267]:oldcrowns.extend(t[:2]for r in read(f'jardines{batch}_data.js',f'jardines{batch}Data').values()for t in r)
s=(BASE/'src/places/almendros_trees.js').read_text();oldcrowns.extend(t[:2]for t in json.JSONDecoder().raw_decode(s.split('const candidates=',1)[1])[0])
# Avoid private plot outlines and wall lines. Use a larger margin than the old
# tree runtime guard, so neither the earlier mapped foliage nor later gardens
# can be displaced by new source points.
plotdata=inv.load('urban_plots')
yards=union([g for q in plotdata['plots']for g in [poly(q[0],q[1:])]if intersecting(g)]).Buffer(.6,4)
edges=union([g.Buffer(.6,4)for _,x,z,u,v in plotdata['edges']for g in [line([(x,z),(u,v)])]if intersecting(g)])
build=union([g.Buffer(.7,4)for q,*_ in D['b']+E['b']if len(q)>=3 for g in [poly(q)]if intersecting(g)])
roads=[];paths=[]
for q,w,k,*_ in D['r']+E['r']:
 if len(q)<2:continue
 g=line(q)
 if not intersecting(g):continue
 if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway')or k.endswith('_link'):roads.append(g.Buffer(w*.5+1,4))
 if k in ('footway','path','pedestrian','steps','track','cycleway'):paths.append(g.Buffer(w*.5+.7,4))
roadguard=union(roads+paths); priorGuard=union(previous).Buffer(.25,4); guard=roadguard.Union(build).Union(yards).Union(edges).Union(priorGuard)
lon,lat=D['origin'];scale=111320*math.cos(math.radians(lat));boundary=json.load(open(BASE/'data/municipal_boundary_209.geojson'))['features'][0]['geometry']['coordinates'];localLon=lambda x,y:((x-lon)*scale,(lat-y)*111132);municipal=poly([localLon(x,y) for x,y,*_ in boundary[0]],[[localLon(x,y) for x,y,*_ in q] for q in boundary[1:]])
forest=raw.Intersection(municipal).Difference(guard)
polys=serial(forest)
forest=union([poly(r[0],r[1:])for r in polys])

# Coarse semantic surface class only, not a resampled color photograph.
# Retain a cell only where source evidence for dry soil dominates, avoid shadows,
# canopy, hard surfaces and any parcel/road/other known shape.
im=Image.open(IMAGE).convert('RGB');assert im.size==(1320,1320)
a=np.asarray(im).astype(np.int16);R,G,B=a[:,:,0],a[:,:,1],a[:,:,2];lum=a.mean(axis=2)
dry=(R>G*1.025)&(G>B*1.10)&(lum>80)&(lum<215)&(R-B>19)
roi=Image.new('L',im.size);draw=ImageDraw.Draw(roi)
for rr in polys:
 draw.polygon([pix(p)for p in rr[0]],fill=255)
 for hole in rr[1:]:draw.polygon([pix(p)for p in hole],fill=0)
valid=np.asarray(roi)>0
cells=[];stats=[];grid=12
for v in range(0,1320,grid):
 for u in range(0,1320,grid):
  inside=valid[v:v+grid,u:u+grid];npix=inside.sum()
  if npix<grid*grid*.88:continue
  fraction=float((dry[v:v+grid,u:u+grid]&inside).sum()/npix)
  if fraction<.65:continue
  p=poly([loc(q)for q in [(u,v),(u+grid,v),(u+grid,v+grid),(u,v+grid)]]).Intersection(forest)
  if p.GetArea()<25:continue
  cells.append(p);stats.append((u,v,round(fraction,3)))
full=union(cells);full=full.Buffer(-.25,4)
p=serial(full,minarea=25)
print(key,'cells',len(cells),'area',round(full.GetArea(),1),'polys',len(p))
data={'key':key,'frame':frame,'source':'IGN PNOA, conservative dry substrate class on 6 m cells. Categorical mask, no image pixels transmitted.', 'sourceCells':len(cells),'dryArea':round(sum(poly(rr[0],rr[1:]).GetArea()for rr in p),2),'polygons':p,'sampleFraction':.65,'gridM':6}
(OUT.parent/(key+'-soil300.json')).write_text(json.dumps(data,separators=(',',':')))
if len(sys.argv)>6:
 preview=im.copy();d=ImageDraw.Draw(preview)
 for rr in p:
  for ring in rr:d.line([pix(x)for x in ring+[ring[0]]],fill='#ffd330',width=2)
 preview.save(sys.argv[6],quality=90)
