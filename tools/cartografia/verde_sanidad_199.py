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
frames=json.loads((ROOT/'inventario/PNOA-CICLO-v198.json').read_text())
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
# Pixel-space half-resolution traces from IGN frame, kept outside paved corridor.
framekeys={'este_sanidad_norte':'456000-4465200','este_sanidad_sur':'456000-4464600','este_sanidad_final':'456600-4464600'}
# Measured canopy strips and small landscaped patches, not the whole road verge.
half={
 'este_sanidad_norte':[
 [(336,31),(350,32),(361,61),(375,96),(386,125),(390,139),(378,142),(365,115),(352,84),(344,59)],
 [(385,162),(396,160),(405,185),(419,218),(433,247),(423,252),(408,223),(396,194)],
 [(423,257),(437,254),(447,286),(459,321),(466,351),(472,387),(460,392),(451,354),(443,323),(434,293)],
 [(460,399),(473,395),(480,433),(482,473),(485,515),(490,556),(497,596),(493,618),(484,619),(479,584),(473,546),(469,504),(467,463),(464,425)],
 [(319,35),(329,32),(341,65),(351,101),(360,129),(351,136),(341,111),(331,82)],
 [(367,164),(377,161),(388,190),(400,221),(407,243),(399,249),(386,222),(375,192)],
 [(401,265),(413,260),(425,293),(433,326),(440,360),(444,393),(450,431),(454,471),(456,509),(462,551),(469,587),(471,619),(461,622),(454,584),(449,545),(446,506),(444,474),(440,435),(434,399),(430,361),(423,331),(413,300)],
 [(376,38),(398,47),(415,64),(430,89),(422,105),(401,96),(390,82),(381,64)],
 [(409,108),(433,104),(453,113),(463,128),(446,143),(426,142),(415,129)],
 ],
 'este_sanidad_sur':[
 [(485,32),(498,26),(508,62),(518,96),(530,130),(542,166),(554,199),(566,231),(576,262),(567,273),(553,239),(541,208),(530,175),(516,138),(505,105),(494,68)],
 [(463,38),(475,34),(483,68),(493,101),(505,136),(516,166),(527,201),(537,230),(549,263),(539,272),(527,241),(516,211),(504,180),(492,144),(480,107),(470,72)],
 [(563,300),(575,295),(587,327),(599,358),(608,390),(619,421),(630,449),(626,457),(615,446),(602,416),(591,385),(580,351),(568,320)],
 [(599,468),(610,465),(618,489),(630,517),(625,529),(615,515),(607,491)],
 ],
 'este_sanidad_final':[
 [(41,404),(51,399),(64,430),(77,461),(90,496),(103,526),(95,537),(83,508),(70,474),(58,445),(46,415)],
 [(66,347),(84,351),(95,374),(102,395),(113,421),(125,443),(125,467),(112,470),(105,445),(93,417),(82,393),(69,373)],
 [(132,534),(143,519),(163,512),(174,523),(166,541),(151,549)],
 ]
}
traces={key:{'plant':[[[2*u,2*v] for u,v in ring]for ring in rings],'crown':[],'forest':[],'compact':[],'paving':[]}for key,rings in half.items()}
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
 for typ,step in [('plant',14),('forest',24)]:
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
 walkway=union([convert(q) for q in trace['paving']]).Intersection(roi).Difference(mask)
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
 features={k:serial(g) for k,g in [('paving',walkway),('compact',compact),('plant',plant),('forest',woods)]}
 prior.extend(poly(r[0],r[1:]) for rows in features.values() for r in rows)
 oldcrowns.extend(points)
 results[key]={'features':features,'axes':[],'curbs':[],'crowns':points,'areas':{k:round(sum(poly(r[0],r[1:]).GetArea() for r in v),3) for k,v in features.items()}}
(ROOT/'src/game/oeste_verde_data.js').write_text('/* Derived anonymous ground/crown survey, PNOA v155–v199, approximate trees. */\nconst westGreenData='+json.dumps(results,separators=(',',':'))+';\n')
print({k:{'areas':v['areas'],'crowns':len(v['crowns']),'polygons':{t:len(x) for t,x in v['features'].items()}} for k,v in results.items()})
