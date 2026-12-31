"""Anonymous green/common ground and approximate visible crowns in PNOA frames v155.
No inference of public access, boundaries of private use, species or individual owners.
The three areas remain separate for terrain indexing and frustum culling.
"""
import json,math,sys
from pathlib import Path
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
S,E=inv.load('sector'),inv.load('expansion')
frames=json.loads((ROOT/'inventario/PNOA-PLAZAS-v202.json').read_text())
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
# Nine visible housing courts/traffic islands. Ground and vegetation only:
# no inferred public/private access, no changes to traffic or collision.
framekeys={k:('454800-4469400' if k in ('este_plazas_almendros','este_plazas_picos') else '454200-4468800')for k in [
 'este_plazas_alicante','este_plazas_barcelona','este_plazas_santander_n','este_plazas_coruna_n','este_plazas_coruna_s','este_plazas_santander_s','este_plazas_sanse','este_plazas_almendros','este_plazas_picos']}
def ellipse(x,y,rx,ry):
 return [(round(x+rx*math.cos(i*math.tau/24),2),round(y+ry*math.sin(i*math.tau/24),2))for i in range(24)]
# Measured from the reviewed half-meter pixels, using the existing road mask.
courts={
 'este_plazas_alicante':([(741,156),(831,113),(902,210),(826,254),(754,212)],(827,181,29,25)),
 'este_plazas_barcelona':([(987,59),(1114,57),(1132,139),(1088,151),(1001,153)],(1044,91,27,25)),
 'este_plazas_santander_n':([(247,524),(352,490),(409,567),(359,612),(287,651)],(309,566,33,30)),
 'este_plazas_coruna_n':([(51,629),(140,602),(177,662),(180,714),(98,752),(53,712)],(108,676,28,30)),
 'este_plazas_coruna_s':([(168,896),(285,854),(344,946),(290,1003),(191,977)],(261,936,31,29)),
 'este_plazas_santander_s':([(396,772),(501,735),(554,827),(526,882),(445,903),(415,856)],(455,819,28,28)),
 'este_plazas_sanse':([(668,620),(773,577),(824,669),(796,720),(704,747)],(752,665,28,28)),
 'este_plazas_almendros':([(144,1218),(275,1182),(320,1267),(270,1289),(169,1281)],(246,1255,25,29)),
 'este_plazas_picos':([(1092,1092),(1203,1090),(1236,1203),(1184,1235),(1091,1210)],(1151,1151,32,28)),
}
traces={}
for k,(p,ell) in courts.items():
 traces[k]={'paving':[p],'plant':[ellipse(*ell)],'forest':[],'compact':[],'crown':[]}

prior_files=[('covibar_entorno_data.js','covibarEntornoData'),('covibar_north_street_data.js','covibarNorthStreetData'),('covibar_complejos_data.js','covibarComplexGroundData'),('partija_entorno_data.js','partijaGroundData'),('clarin_entorno_data.js','clarinGroundData'),('santa_marta_data.js','santaMartaData')]
# Previous files can live under either directory; only read constants with features.
prior=[]
for file,name in prior_files:
 for directory in ('src/game','src/places'):
  p=ROOT/directory/file
  if p.is_file() and f'const {name}=' in p.read_text():
   v=json.JSONDecoder().raw_decode(p.read_text().split(f'const {name}=',1)[1])[0]
   prior.extend(poly(r[0],r[1:]) for q in v.get('features',{}).values() for r in q)
   break
plotdata=inv.load('urban_plots');plots=plotdata['plots']
oldfile=Path(sys.argv[1])
old=json.JSONDecoder().raw_decode(oldfile.read_text().split('const westGreenData=',1)[1])[0]
court_path=ROOT/'src/game/chopera_courts_data.js'
if court_path.is_file():
 court=json.JSONDecoder().raw_decode(court_path.read_text().split('const choperaCourtData=',1)[1])[0]
 prior.extend(poly(r[0],r[1:]) for rows in court['features'].values() for r in rows)
cycle=json.JSONDecoder().raw_decode((ROOT/'src/game/ciclo_este_data.js').read_text().split('const cycleNet198Data=',1)[1])[0]
prior.extend(poly(r[0],r[1:]) for q in cycle.values() for rows in q['features'].values() for r in rows)
prior.extend(poly(r[0],r[1:]) for q in old.values() for rows in q['features'].values() for r in rows)
oldcrowns=[p for q in old.values() for p in q['crowns']] + [t[:2] for t in S['t']+E['t']]
# Candidate centers within individually traced public/common vegetation
# polygons. Green texture is a sampling filter, not an individual tree census.
from PIL import Image,ImageStat
for key,trace in traces.items():
 im=Image.open(Path(sys.argv[2])/(framekeys[key]+'.jpg')).convert('RGB')
 for typ,step in [('plant',12),('forest',24)]:
  zones=union([poly(q) for q in trace.get(typ,[])])
  if zones.IsEmpty():continue
  l,r,t,b=zones.GetEnvelope()
  for v in range(max(4,int(t)+step//2),min(1315,int(b)),step):
   for u in range(max(4,int(l)+step//2+(v//step%2)*step//2),min(1315,int(r)),step):
    pt=ogr.Geometry(ogr.wkbPoint);pt.AddPoint_2D(u,v)
    if not zones.Contains(pt) or any(math.hypot(u-x,v-y)<11 for x,y,*_ in trace['crown']):continue
    a,g,b0=ImageStat.Stat(im.crop((u-3,v-3,u+4,v+4))).mean
    if a<(92 if typ=='forest' else 112) and g<(113 if typ=='forest' else 130) and b0<105 and g>=a*.96 and g>b0*1.04:
     trace['crown'].append((u,v,round(2.4+((u*7+v*3)%13)*.10,1)))
results=dict(old)
for key,trace in traces.items():
 l,b,r,t=frames[framekeys[key]]['bounds']
 loc=lambda p:inv.local(l+p[0]/2,t-p[1]/2)
 convert=lambda q:poly([loc(p) for p in q])
 roi=convert([[31,31],[1289,31],[1289,1289],[31,1289]])
 build=[];motor=[];paths=[]
 for q,*_ in S['b']+E['b']:
  if len(q)<3:continue
  p=poly(q)
  if roi.Intersects(p):build.append(p.Buffer(.45,4))
 for q,w,k,*_ in S['r']+E['r']:
  if len(q)<2:continue
  a=line(q)
  if not roi.Intersects(a):continue
  if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway') or k.endswith('_link'):
   motor.append(a.Buffer(w*.5+.35,4))
  elif k in ('footway','path','pedestrian','steps','track'):paths.append(a.Buffer(w*.5+.35,4))
 yards=union([poly(q[0],q[1:]) for q in plots if roi.Intersects(poly(q[0],q[1:]))]).Buffer(.18,3)
 edges=union([g.Buffer(.18,3) for _,x,z,u,v in plotdata['edges'] for g in [line([(x,z),(u,v)])] if roi.Intersects(g)])
 yards=yards.Union(edges)
 previous=union([p for p in prior if roi.Intersects(p)])
 mask=union(build).Union(union(motor)).Union(yards).Union(previous.Buffer(.09,3))
 # The later close PNOA frame shows three sport surfaces here; a tree
 # crown or shadow is not planted soil. Preserve the whole visible floor.
 if key=='chopera_norte':
  sports=union([poly([inv.local(454380+u/6,4468700-v/6)for u,v in q])for q in [
   [(259,360),(489,232),(586,404),(366,533)],
   [(366,533),(586,404),(654,535),(438,659)]
  ]])
  mask=mask.Union(sports.Buffer(.12,3))

 # Trace visible paving and preserve a continuous corridor for mapped paths.
 walkway=union([convert(q) for q in trace['paving']]).Intersection(roi).Difference(mask.Union(union([convert(q) for q in trace['plant']]).Buffer(.07,3)))
 pathmask=union(paths)
 forestOG=union([convert(q) for q in trace.get("forest",[])])
 plant=union([convert(q) for q in trace['plant']]).Intersection(roi).Difference(mask.Union(walkway.Buffer(.1,3)).Union(union(paths)))
 compact=union([convert(q) for q in trace['compact']]).Intersection(roi).Difference(mask.Union(walkway.Buffer(.1,3)))
 # Keep the visible canopy patches green: retain ground beneath interpreted crowns.
 if key=="pueblo_avenidas":compact=compact.Difference(forestOG.Buffer(.12,3))
 forestOG=forestOG.Intersection(roi).Difference(mask.Union(walkway.Buffer(.1,3)).Union(pathmask).Union(plant).Union(compact))
 points=[]
 for u,v,radius in trace['crown']:
  x,z=loc([u,v]);p=ogr.Geometry(ogr.wkbPoint);p.AddPoint_2D(x,z)
  
  if any(math.hypot(x-a,z-b)<3.5 for a,b,*_ in oldcrowns):continue
  if not (plant.Intersects(p) or forestOG.Intersects(p)) or pathmask.Intersects(p) or mask.Intersects(p) or (not walkway.IsEmpty() and walkway.Intersects(p)):continue
  points.append([round(x,3),round(z,3),radius,int(forestOG.Intersects(p))])
  if plant.Intersects(p):compact=compact.Difference(p.Buffer(radius*.72,6))
 compact=compact.Difference(plant.Buffer(.07,3))
 woods=forestOG
 features={k:serial(g) for k,g in [('paving',walkway),('compact',compact),('plant',ogr.Geometry(ogr.wkbMultiPolygon)),('forest',woods)]};points=[]
 prior.extend(poly(r[0],r[1:]) for rows in features.values() for r in rows)
 oldcrowns.extend(points)
 results[key]={'features':features,'axes':[],'curbs':[],'crowns':points,'areas':{k:round(sum(poly(r[0],r[1:]).GetArea() for r in v),3) for k,v in features.items()}}
(ROOT/'src/game/oeste_verde_data.js').write_text('/* Derived anonymous ground/crown survey, PNOA v155–v202, approximate trees. */\nconst westGreenData='+json.dumps(results,separators=(',',':'))+';\n')
print({k:{'areas':v['areas'],'crowns':len(v['crowns']),'polygons':{t:len(x) for t,x in v['features'].items()}} for k,v in results.items()})
