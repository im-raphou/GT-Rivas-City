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
# Actual canopy evidence: pixels dominated by darker leafy greens, smoothed
# only for local maximum detection. Distances are in the known 2-px/m frame.
im=Image.open(IMAGE).convert('RGB');assert im.size==(round((bbox[2]-bbox[0])*2),round((bbox[3]-bbox[1])*2))
a=np.asarray(im).astype(np.int16);R,G,B=a[:,:,0],a[:,:,1],a[:,:,2];lum=a.mean(axis=2)
mask=(G>=R*1.025)&(G>B*1.10)&(lum<115)&(lum>23)&(B<100)
mask=ndimage.binary_closing(mask,iterations=2)
roi=Image.new('L',im.size);ImageDraw.Draw(roi).polygon([tuple(p)for p in trace],fill=255)
mask&=(np.asarray(roi)>0)
d=ndimage.distance_transform_edt(mask);peaks=(d==ndimage.maximum_filter(d,size=13))&(d>=3.2)
ys,xs=np.where(peaks)
pks=sorted(zip(xs.tolist(),ys.tolist()),key=lambda p:-d[p[1],p[0]])
points=[];rejected=collections.Counter();chosen=[]
for u,v in pks:
 x,z=loc((u,v));p=ogr.Geometry(ogr.wkbPoint);p.AddPoint_2D(x,z)
 r=round(float(np.clip(d[v,u]*.5*1.08,1.3,4.4)),2);style=1 if r>=2.65 else 0
 if not forest.Contains(p) or forest.Boundary().Distance(p)<.7:
  tags=[k for k,g in [('road/path',roadguard),('build',build),('plot',yards),('edge',edges),('previous',priorGuard)]if g.Intersects(p)]
  rejected['geometry:'+','.join(tags or ['margin'])]+=1;continue
 if any(math.hypot(x-a,z-b)<max(3.7,r*.9)for a,b,*_ in oldcrowns):rejected['older/candidate vegetation']+=1;continue
 if any(math.hypot(x-a,z-b)<max(3.6,.65*(r+rr))for a,b,rr,*_ in points):rejected['spacing']+=1;continue
 points.append([round(x,3),round(z,3),r,style]);chosen.append((u,v,r))
features={'paving':[],'compact':[],'plant':[],'forest':[]}
new={'features':features,'axes':[],'curbs':[],'crowns':points,'areas':{'paving':0,'compact':0,'plant':0,'forest':0}}
old[key]=new
(OUT/'src/game/oeste_verde_data.js').write_text('/* Derived anonymous ground/crown survey, PNOA. Approximate trees; no inferred access. */\nconst westGreenData='+json.dumps(old,separators=(',',':'))+';\n')
audit={'frame':frame,'trace':trace,'key':key,'sourceCandidates':len(pks),'rawArea':raw.GetArea(),'candidateArea':forest.GetArea(),'acceptedSource':len(points),'rejected':dict(rejected),'data':new}
(OUT/('inventario/ARBOLADO-PUBLICO-'+key+'-v298.json')).write_text(json.dumps(audit,indent=2))
if len(sys.argv)>6:
 preview=im.copy();draw=ImageDraw.Draw(preview)
 for ring in polys:
  for r in ring:draw.line([pix(x) for x in r+[r[0]]],fill='#ffaa00',width=2)
 for u,v,r in chosen:draw.ellipse((u-2*r,v-2*r,u+2*r,v+2*r),outline='#00e9da',width=2)
 preview.save(sys.argv[6],quality=92)
print({k:v for k,v in audit.items() if k not in ('data','trace')})
