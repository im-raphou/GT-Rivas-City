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
frames=json.loads((ROOT/'inventario/PNOA-MARCOS-VERDE-v188.json').read_text())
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
# Pixel-space interpretation of actual IGN 1320px frames. No access inference.
framekeys={'tejo_trebol':'455400-4467000','cerro_avenida':'455400-4467600','saramago_paseo':'454200-4467000','ocho_marzo':'453600-4469400'}
traces={
'tejo_trebol':{
 'plant':[
 [(228,427),(290,379),(368,334),(449,290),(528,249),(595,214),(657,177),(697,160),(717,170),(686,198),(620,229),(560,263),(497,303),(433,339),(365,379),(301,415),(259,449)],
 [(264,463),(309,435),(355,408),(390,403),(427,380),(476,350),(524,324),(563,302),(603,277),(641,258),(697,229),(744,199),(750,214),(705,251),(649,288),(610,308),(563,337),(509,369),(460,396),(413,423),(363,448),(307,481)],
 [(740,111),(767,100),(790,105),(811,126),(822,150),(808,169),(790,158),(782,137),(751,133)],
 [(732,154),(755,158),(772,174),(756,187),(740,178)]],
 'compact':[
 [(201,430),(255,390),(329,348),(414,299),(495,255),(563,215),(650,170),(690,151),(733,160),(760,186),(754,222),(708,258),(646,294),(578,336),(513,375),(444,414),(369,461),(294,501),(259,520),(232,536),(205,526),(187,496),(183,464)],
 [(716,128),(753,101),(795,93),(825,109),(844,130),(828,165),(805,184),(787,201),(763,187),(738,165)]],
 'paving':[
 [(198,475),(215,465),(266,492),(303,476),(307,485),(266,510),(216,483)],
 [(300,422),(310,418),(358,391),(416,359),(480,320),(541,283),(606,248),(665,216),(705,194),(718,194),(707,206),(667,231),(610,263),(544,298),(482,335),(419,373),(361,405),(312,433)]],
 'crown':[(244,425,5),(279,403,4.5),(308,390,4.3),(344,370,4.2),(376,351,4.8),(412,329,5),(446,305,5),(481,288,5),(516,268,5),(543,252,4.5),(578,232,4.5),(608,214,4.6),(648,195,5),(685,175,5),(728,206,5),(709,229,4.5),(683,244,4.2),(650,264,4.3),(619,284,4.6),(587,304,4.4),(559,322,4.4),(527,340,4.2),(489,364,4.4),(457,382,4.2),(422,402,4.4),(391,422,4.6),(354,441,4.7),(323,461,4.5),(284,464,4.2),(761,113,5),(792,115,5),(806,139,4.6),(768,169,4.5)]},
'cerro_avenida':{
 'plant':[
 [(174,966),(235,936),(293,899),(356,859),(418,823),(482,792),(550,767),(620,744),(689,720),(754,692),(819,675),(882,660),(952,643),(1023,628),(1079,619),(1084,636),(1020,646),(951,662),(883,679),(820,694),(755,712),(690,738),(624,762),(556,785),(488,810),(426,841),(364,877),(301,916),(240,952),(180,984)]],
 'compact':[], 'paving':[],
 'crown':[(197,963,4),(228,944,3.8),(262,925,4),(299,905,4.2),(334,886,4),(367,863,4),(403,844,4.2),(435,830,4),(470,812,4.2),(503,801,4.1),(539,785,4),(574,771,4),(607,760,4.1),(645,746,4),(681,733,4),(720,719,4.1),(756,705,4),(800,692,4),(841,682,4),(885,671,4.2),(925,659,4),(964,650,4.1),(1005,641,4),(1044,633,4.3),(1072,625,4.1)]},
'saramago_paseo':{
 'plant':[
 [(482,1064),(500,1039),(540,1019),(566,1001),(587,1001),(591,1016),(553,1034),(523,1053),(508,1070)],
 [(608,987),(642,963),(675,947),(702,936),(719,941),(715,955),(684,969),(653,983),(626,999)],
 [(724,925),(754,906),(783,891),(806,879),(832,873),(845,883),(823,900),(791,910),(762,928),(739,936)],
 [(837,856),(862,839),(885,832),(901,839),(905,859),(883,872),(862,875)],
 [(461,1081),(483,1073),(489,1091),(490,1116),(508,1145),(510,1174),(497,1188),(480,1161),(469,1131),(463,1103)]],
 'compact':[
 [(486,1045),(553,1007),(621,969),(689,933),(757,896),(821,860),(878,822),(904,813),(921,832),(900,869),(843,902),(776,939),(707,978),(632,1016),(554,1057),(497,1091),(477,1095),(464,1080)],
 [(467,1096),(494,1092),(503,1130),(529,1166),(552,1196),(580,1227),(562,1245),(530,1219),(506,1186),(481,1151),(470,1124)]],
 'paving':[
 [(508,1046),(574,1009),(643,972),(713,933),(780,897),(845,860),(881,842),(887,852),(851,873),(786,910),(718,946),(649,985),(581,1023),(513,1060)],
 [(486,1100),(497,1097),(507,1134),(534,1171),(560,1205),(553,1212),(524,1182),(496,1145)]],
 'crown':[(502,1049,4),(540,1033,4),(565,1016,4.5),(622,982,4),(655,963,4.6),(690,949,4.1),(744,920,4.4),(777,901,4.1),(815,888,4.3),(862,852,4.6),(884,846,4.2),(481,1095,4.2),(484,1122,4.6),(497,1146,4.5),(498,1166,4.2)]},
'ocho_marzo':{
 'plant':[
 [(70,321),(112,314),(153,308),(188,318),(195,337),(162,347),(125,343),(87,336)],
 [(207,310),(263,303),(286,309),(278,329),(251,344),(216,341)],
 [(302,331),(344,314),(386,309),(426,320),(432,335),(412,349),(366,347),(323,352)],
 [(648,293),(675,277),(710,269),(741,267),(747,277),(733,289),(706,300),(676,305)],
 [(693,308),(729,297),(764,291),(805,286),(825,300),(809,312),(778,316),(738,321),(705,320)],
 [(738,271),(767,258),(805,251),(821,254),(826,269),(804,281),(771,284),(751,282)],
 [(861,267),(894,250),(935,239),(972,233),(1016,230),(1041,241),(1022,260),(980,273),(936,287),(894,296),(863,288)],
 [(1054,238),(1090,220),(1135,213),(1175,210),(1210,213),(1220,231),(1202,250),(1166,259),(1120,271),(1081,264)]],
 'compact':[
 [(19,320),(88,310),(172,301),(256,289),(340,282),(419,271),(505,267),(591,257),(677,248),(763,237),(845,226),(928,219),(1010,211),(1096,200),(1178,191),(1219,192),(1241,218),(1229,252),(1199,273),(1117,282),(1035,291),(952,302),(868,308),(784,321),(700,332),(613,341),(532,354),(445,361),(357,369),(274,379),(190,383),(105,390),(24,385)]],
 'paving':[
 [(58,344),(104,349),(151,361),(193,359),(235,347),(281,333),(324,311),(362,302),(403,313),(441,331),(481,336),(523,320),(568,303),(610,300),(647,312),(678,314),(712,303),(749,285),(789,275),(826,276),(866,290),(905,283),(944,267),(983,258),(1024,263),(1066,253),(1109,242),(1150,236),(1196,236),(1215,230),(1217,238),(1196,244),(1151,244),(1112,250),(1070,263),(1025,271),(983,266),(947,275),(908,292),(867,299),(826,285),(790,284),(750,294),(714,312),(678,323),(647,321),(609,309),(569,312),(525,329),(482,345),(440,340),(401,322),(362,311),(325,320),(284,342),(238,357),(194,367),(149,370),(101,358),(58,354)]],
 'crown':[(93,327,3),(130,327,3),(165,330,3),(222,324,3),(249,330,3),(282,317,3),(328,337,3),(364,331,3),(405,334,3),(672,291,3),(715,275,3),(761,267,3),(800,260,3),(788,304,3),(869,276,3),(918,266,3),(951,255,3),(994,244,3),(1022,248,3),(1074,245,3),(1113,232,3),(1157,232,3),(1194,233,3)]}
}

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
  if not plant.Intersects(p) or mask.Intersects(p) or (not walkway.IsEmpty() and walkway.Intersects(p)):continue
  points.append([round(x,3),round(z,3),radius,0])
  if plant.Intersects(p):compact=compact.Difference(p.Buffer(radius*.72,6))
 compact=compact.Difference(plant.Buffer(.07,3))
 woods=union([convert(q) for q in trace.get('forest',[])]).Intersection(roi).Difference(mask.Union(walkway.Buffer(.1,3)).Union(union(paths)).Union(plant).Union(compact))
 features={k:serial(g) for k,g in [('paving',walkway),('compact',compact),('plant',plant),('forest',woods)]}
 results[key]={'features':features,'axes':[],'curbs':[],'crowns':points,'areas':{k:round(sum(poly(r[0],r[1:]).GetArea() for r in v),3) for k,v in features.items()}}
(ROOT/'src/game/oeste_verde_data.js').write_text('/* Derived anonymous ground/crown survey, PNOA v155/v162/v166/v174/v188, approximate trees. */\nconst westGreenData='+json.dumps(results,separators=(',',':'))+';\n')
print({k:{'areas':v['areas'],'crowns':len(v['crowns']),'polygons':{t:len(x) for t,x in v['features'].items()}} for k,v in results.items()})
