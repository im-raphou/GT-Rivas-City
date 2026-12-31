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
frames=json.loads((ROOT/'inventario/PNOA-MARCOS-VERDE-v174.json').read_text())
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
# Visually traced landscape only, leave sports surfaces and houses untouched.
framekeys={'partija_plazas':'454200-4468800','urbano_corredor':'454800-4468800','cerro_este_sur':'456000-4467000','cerro_este_norte':'456000-4467600'}
def circle(x,y,rx,ry):
 return [(round(x+rx*math.cos(j*2*math.pi/28),2),round(y+ry*math.sin(j*2*math.pi/28),2)) for j in range(28)]
traces={
'partija_plazas':{
 'plant':[circle(1038,95,24,24),circle(834,184,23,23),circle(115,680,23,24),circle(460,814,27,25),circle(263,934,23,23),circle(751,669,22,22),
 [(297,155),(319,137),(341,119),(362,103),(392,81),(425,60),(461,41),(493,29),(508,48),(490,61),(451,79),(413,99),(381,120),(352,144),(326,165),(307,177)],
 [(179,196),(192,176),(213,159),(238,143),(260,130),(274,145),(249,167),(229,186),(205,208),(185,218)]],
 'compact':[circle(1038,95,33,33),circle(834,184,33,32),circle(317,558,30,30),circle(115,680,32,31),circle(460,814,33,32),circle(263,934,32,32),circle(751,669,31,31)],
 'paving':[],
 'crown':[(1030,89,4.2),(1044,102,4.4),(831,180,4.1),(845,187,4.1),(106,679,4.0),(121,686,3.8),(451,812,4.7),(466,819,4.5),(260,928,4.4),(273,936,4.3),(747,657,3.9),(757,680,3.9)]},
'urbano_corredor':{
 'plant':[
 [(75,325),(82,347),(99,390),(112,438),(120,482),(124,524),(136,571),(140,619),(150,674),(161,720),(174,766),(180,802),(173,826),(155,817),(142,781),(130,736),(121,687),(109,645),(105,602),(98,557),(86,508),(76,460),(66,408),(60,363)],
 [(134,825),(151,835),(165,875),(179,917),(193,960),(218,1001),(240,1048),(258,1088),(278,1123),(282,1155),(261,1170),(243,1139),(229,1104),(206,1061),(187,1027),(170,987),(158,945),(147,899)],
 [(207,273),(224,249),(260,241),(299,236),(336,219),(370,211),(408,199),(444,190),(484,184),(498,195),(482,214),(447,227),(412,229),(375,243),(342,254),(304,265),(272,278),(238,294),(213,302)],
 [(388,387),(410,369),(433,357),(460,357),(474,375),(479,399),(463,425),(440,438),(413,428),(393,411)],
 [(491,389),(513,367),(538,365),(560,380),(583,395),(590,422),(570,445),(546,448),(523,429),(504,422)],
 [(684,723),(705,709),(736,705),(755,724),(763,752),(747,774),(715,783),(692,763)]],
 'compact':[],
 'paving':[],
 'crown':[(92,393,3.5),(107,465,3.8),(128,560,4),(148,664,4),(169,743,4),(161,882,4),(181,952,4),(207,1014,4),(230,1075,4),(253,1126,4),(222,271,4),(258,262,4),(304,251,4),(346,231,4),(396,220,4),(443,205,4),(467,194,4),(425,395,4.2),(450,405,4.1),(522,396,4.4),(552,418,4),(713,737,4),(737,744,4)]},
'cerro_este_sur':{
 'plant':[],
 'compact':[],
 'paving':[],
 'forest':[
 [(705,30),(894,30),(960,61),(1039,86),(1104,94),(1150,123),(1200,154),(1266,176),(1288,210),(1288,272),(1214,291),(1166,319),(1130,354),(1100,402),(1067,445),(1009,491),(962,462),(904,422),(835,373),(785,333),(748,285),(722,224),(711,157)],
 [(1177,976),(1220,935),(1270,914),(1288,899),(1288,1088),(1251,1118),(1215,1140),(1170,1129),(1156,1090),(1163,1044)]],
 'crown':[]},
'cerro_este_norte':{
 'plant':[],
 'compact':[],
 'paving':[],
 'forest':[
 [(605,30),(635,30),(656,98),(671,139),(713,151),(753,173),(806,203),(850,240),(861,268),(848,308),(811,335),(770,354),(736,390),(710,439),(700,502),(698,563),(713,616),(749,653),(751,691),(729,730),(707,767),(695,809),(704,854),(734,887),(780,897),(823,918),(854,953),(865,993),(845,1047),(824,1081),(792,1113),(754,1145),(727,1190),(730,1288),(677,1288),(645,1204),(635,1105),(620,1009),(619,925),(618,845),(606,759),(605,690),(599,601),(590,519),(590,432),(583,349),(582,259),(577,160),(568,90),(560,30)],
 [(694,30),(1035,30),(1098,68),(1135,109),(1184,126),(1220,133),(1278,151),(1288,192),(1288,261),(1230,274),(1183,258),(1142,259),(1083,283),(1034,312),(993,352),(956,389),(918,413),(891,385),(866,351),(884,324),(896,288),(884,248),(860,221),(817,192),(767,161),(716,129),(681,91)],
 [(748,417),(784,391),(824,377),(855,399),(875,441),(893,481),(878,527),(863,565),(841,614),(816,660),(783,692),(766,662),(731,623),(715,584),(714,529),(728,478)],
 [(783,736),(828,700),(867,674),(900,653),(936,665),(968,694),(970,736),(952,777),(934,822),(918,857),(880,900),(850,884),(818,870),(779,863),(749,844),(727,820),(739,780)],
 [(917,921),(956,876),(1004,854),(1041,864),(1096,895),(1128,924),(1157,962),(1183,1004),(1220,1032),(1288,1042),(1288,1120),(1243,1150),(1203,1185),(1165,1232),(1141,1288),(915,1288),(885,1248),(863,1213),(830,1173),(818,1140),(850,1104),(873,1068),(890,1027)],
 [(1181,847),(1220,813),(1288,788),(1288,1020),(1232,1006),(1192,971),(1158,933),(1149,890)]],
 'crown':[]}}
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
prior.extend(poly(r[0],r[1:]) for q in old.values() for rows in q['features'].values() for r in rows)
oldcrowns=[p for q in old.values() for p in q['crowns']]
# Candidate centers within individually traced public/common vegetation
# polygons. Green texture is a sampling filter, not an individual tree census.
from PIL import Image,ImageStat
for key,trace in traces.items():
 im=Image.open(Path(sys.argv[2])/(framekeys[key]+'.jpg')).convert('RGB')
 for typ,step in [('plant',20),('forest',24)]:
  zones=union([poly(q) for q in trace.get(typ,[])])
  if zones.IsEmpty():continue
  l,r,t,b=zones.GetEnvelope()
  for v in range(max(4,int(t)+step//2),min(1315,int(b)),step):
   for u in range(max(4,int(l)+step//2+(v//step%2)*step//2),min(1315,int(r)),step):
    pt=ogr.Geometry(ogr.wkbPoint);pt.AddPoint_2D(u,v)
    if not zones.Contains(pt) or any(math.hypot(u-x,v-y)<11 for x,y,*_ in trace['crown']):continue
    a,g,b0=ImageStat.Stat(im.crop((u-3,v-3,u+4,v+4))).mean
    if a<(92 if typ=='forest' else 105) and g<(113 if typ=='forest' else 125) and b0<105 and g>=a*.96 and g>b0*1.04:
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
 plant=union([convert(q) for q in trace['plant']]).Intersection(roi).Difference(mask.Union(walkway.Buffer(.1,3)).Union(union(paths)))
 compact=union([convert(q) for q in trace['compact']]).Intersection(roi).Difference(mask.Union(walkway.Buffer(.1,3)))
 # Keep the visible canopy patches green: retain ground beneath interpreted crowns.
 points=[]
 for u,v,radius in trace['crown']:
  x,z=loc([u,v]);p=ogr.Geometry(ogr.wkbPoint);p.AddPoint_2D(x,z)
  
  if any(math.hypot(x-a,z-b)<3.5 for a,b,*_ in oldcrowns):continue
  points.append([round(x,3),round(z,3),radius,int(key.startswith('cerro_este'))])
  if plant.Intersects(p):compact=compact.Difference(p.Buffer(radius*.72,6))
 compact=compact.Difference(plant.Buffer(.07,3))
 woods=union([convert(q) for q in trace.get('forest',[])]).Intersection(roi).Difference(mask.Union(walkway.Buffer(.1,3)).Union(union(paths)).Union(plant).Union(compact))
 features={k:serial(g) for k,g in [('paving',walkway),('compact',compact),('plant',plant),('forest',woods)]}
 results[key]={'features':features,'axes':[],'curbs':[],'crowns':points,'areas':{k:round(sum(poly(r[0],r[1:]).GetArea() for r in v),3) for k,v in features.items()}}
(ROOT/'src/game/oeste_verde_data.js').write_text('/* Derived anonymous ground/crown survey, PNOA v155/v162/v166/v174, approximate trees. */\nconst westGreenData='+json.dumps(results,separators=(',',':'))+';\n')
print({k:{'areas':v['areas'],'crowns':len(v['crowns']),'polygons':{t:len(x) for t,x in v['features'].items()}} for k,v in results.items()})
