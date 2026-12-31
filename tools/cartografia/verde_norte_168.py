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
frames=json.loads((ROOT/'inventario/PNOA-MARCOS-v166.json').read_text())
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
framekeys={'zarzuela_norte':'453600-4468200','chopera_norte':'454200-4468200','ladera_sur':'454800-4468200'}
traces={
'zarzuela_norte':{
 'plant':[
 [(95,107),(129,94),(153,111),(185,157),(218,195),(208,219),(184,202),(155,163),(122,139),(98,135)],
 [(104,308),(130,301),(154,306),(176,329),(188,352),(170,369),(149,379),(124,359),(106,337)],
 [(28,906),(58,909),(87,924),(112,941),(133,956),(121,979),(93,967),(64,938),(27,934)],
 [(13,1097),(48,1088),(75,1105),(95,1137),(122,1156),(123,1173),(87,1165),(67,1147),(43,1123),(8,1128)],
 [(220,1023),(253,1007),(280,1021),(296,1044),(288,1084),(249,1102),(221,1081),(206,1052)],
 [(329,1084),(356,1080),(375,1110),(394,1148),(413,1191),(399,1211),(382,1178),(360,1149),(337,1120)],
 [(369,1222),(392,1207),(423,1227),(453,1261),(459,1308),(423,1315),(403,1283),(379,1252)],
 [(1240,765),(1262,752),(1280,759),(1300,779),(1306,810),(1288,838),(1268,844),(1249,827),(1234,807)],
 [(805,724),(835,716),(865,722),(878,743),(875,765),(853,782),(827,780),(810,766)],
 [(850,903),(876,922),(887,949),(885,976),(863,988),(831,968),(817,938),(830,916)]],
 'compact':[],
 'paving':[
 [(343,1068),(353,1063),(382,1116),(420,1194),(412,1198),(373,1120)],
 [(401,1204),(410,1199),(445,1255),(467,1316),(458,1318),(437,1259)],
 [(809,794),(816,787),(841,807),(829,814)]],
 'crown':[(129,117,3.8),(152,147,4),(178,178,4),(194,201,4),(121,324,4.2),(148,337,4.6),(170,354,4),(70,927,4.1),(91,948,4),(110,959,3.8),(252,1032,4.4),(272,1045,4.4),(264,1081,4.5),(349,1100,3.6),(372,1130,4),(391,1164,4),(416,1241,4),(432,1273,4),(1261,779,4.5),(1287,805,4.3),(1267,825,4.2)]},
'chopera_norte':{
 'plant':[
 [(428,260),(464,244),(501,252),(531,277),(553,306),(554,329),(528,343),(502,346),(473,324),(450,303),(430,285)],
 [(334,334),(359,319),(383,317),(399,340),(409,365),(407,389),(385,397),(359,381),(343,365)],
 [(398,420),(410,413),(435,425),(458,442),(473,469),(469,487),(443,495),(423,476),(407,448)],
 [(597,414),(616,410),(641,422),(650,443),(638,458),(618,462),(601,447)],
 [(470,759),(491,743),(516,731),(544,730),(558,750),(549,773),(526,793),(498,795),(478,780)],
 [(572,712),(599,698),(622,699),(650,681),(672,679),(677,701),(664,724),(638,736),(605,742),(586,756),(571,742)],
 [(675,609),(700,592),(733,591),(767,611),(791,637),(795,660),(772,679),(741,679),(719,658),(691,649)],
 [(668,760),(687,748),(715,735),(741,722),(756,735),(751,754),(720,770),(693,787),(673,783)],
 [(260,1210),(273,1183),(296,1166),(325,1153),(348,1141),(385,1120),(418,1100),(439,1099),(444,1114),(423,1130),(396,1149),(365,1165),(335,1181),(306,1200),(289,1228)],
 [(465,1088),(496,1070),(529,1051),(559,1038),(589,1018),(619,1001),(650,984),(679,968),(710,953),(742,935),(770,920),(803,900),(814,919),(783,939),(753,954),(720,972),(690,989),(660,1007),(628,1024),(596,1044),(568,1060),(536,1076),(505,1094),(478,1107)],
 [(828,891),(850,878),(880,864),(907,849),(938,831),(972,813),(1004,795),(1035,782),(1063,765),(1095,749),(1125,732),(1155,715),(1182,701),(1207,693),(1219,710),(1193,727),(1166,743),(1136,757),(1106,776),(1075,790),(1046,807),(1014,825),(982,842),(953,858),(923,876),(892,891),(855,908)]],
 'compact':[
 [(444,302),(457,315),(477,337),(501,367),(526,398),(553,438),(573,463),(560,480),(535,461),(509,431),(484,398),(457,368),(438,341),(431,326)],
 [(579,758),(614,745),(640,734),(668,718),(692,700),(717,686),(744,680),(768,681),(777,700),(749,715),(721,729),(694,746),(671,760),(638,779),(608,785),(583,775)]],
 'paving':[
 [(411,279),(420,274),(463,332),(499,378),(536,431),(567,476),(561,484),(528,439),(491,387),(454,339)],
 [(321,408),(331,402),(369,429),(387,452),(414,485),(431,523),(422,528),(405,492),(378,458),(358,435)],
 [(467,1099),(470,1111),(816,924),(811,918)],
 [(833,912),(836,919),(1215,718),(1212,709)]],
 'crown':[(468,268,4.2),(495,281,4.7),(518,298,4.7),(532,323,4.6),(504,328,4.5),(461,303,4.3),(364,341,4.2),(383,351,4.5),(389,378,4.2),(420,433,3.8),(445,448,4.4),(453,472,4.3),(426,476,3.6),(618,433,4),(633,446,4),(498,774,4.4),(521,755,4.6),(540,766,4.4),(596,728,4.4),(618,716,4.4),(640,707,4.4),(659,694,4.5),(703,621,4.5),(730,611,4.6),(755,625,4.6),(778,651,4.5),(690,765,4),(713,754,4),(737,742,4)]},
'ladera_sur':{
 'plant':[
 [(206,489),(225,464),(245,433),(260,399),(271,380),(284,384),(282,414),(270,444),(257,477),(242,510),(224,534),(207,525)],
 [(137,571),(160,549),(179,526),(187,534),(174,564),(156,591),(141,624),(117,642),(105,632),(122,603)],
 [(936,197),(965,186),(991,194),(1015,206),(1041,208),(1058,225),(1048,246),(1027,255),(1002,246),(978,235),(950,228),(932,214)],
 [(1145,177),(1176,168),(1202,165),(1232,157),(1260,152),(1287,146),(1316,143),(1316,164),(1288,169),(1261,175),(1231,182),(1204,185),(1178,197),(1151,197)]],
 'compact':[],
 'paving':[
 [(198,548),(207,540),(227,506),(248,468),(266,414),(284,359),(291,363),(275,417),(257,473),(235,511),(216,546),(202,554)]],
 'forest':[
 [(1178,983),(1214,961),(1251,951),(1280,962),(1319,984),(1319,1171),(1288,1154),(1254,1132),(1222,1111),(1190,1079),(1177,1040)],
 [(1007,1094),(1036,1066),(1057,1071),(1082,1092),(1115,1110),(1134,1137),(1142,1173),(1118,1205),(1085,1244),(1068,1284),(1044,1319),(977,1319),(987,1288),(1012,1260),(1035,1228),(1054,1196),(1035,1179),(1010,1153),(998,1119)],
 [(1169,1150),(1200,1157),(1234,1184),(1257,1205),(1282,1232),(1319,1249),(1319,1319),(1136,1319),(1156,1287),(1184,1261),(1202,1238),(1179,1209)]],
 'crown':[(230,488,4.2),(253,459,4.4),(270,416,4),(163,578,3.9),(140,610,4.2),(954,208,3.8),(982,221,4),(1017,226,4),(1167,181,3.5),(1200,177,3.7),(1241,165,3.7),(1280,158,3.8)]}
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
prior.extend(poly(r[0],r[1:]) for q in old.values() for rows in q['features'].values() for r in rows)
oldcrowns=[p for q in old.values() for p in q['crowns']]
# Candidate centers within individually traced public/common vegetation
# polygons. Green texture is a sampling filter, not an individual tree census.
from PIL import Image,ImageStat
for key,trace in traces.items():
 im=Image.open(Path(sys.argv[2])/(framekeys[key]+'.jpg')).convert('RGB')
 for typ,step in [('plant',18),('forest',14)]:
  zones=union([poly(q) for q in trace.get(typ,[])])
  if zones.IsEmpty():continue
  l,r,t,b=zones.GetEnvelope()
  for v in range(max(4,int(t)+step//2),min(1315,int(b)),step):
   for u in range(max(4,int(l)+step//2+(v//step%2)*step//2),min(1315,int(r)),step):
    pt=ogr.Geometry(ogr.wkbPoint);pt.AddPoint_2D(u,v)
    if not zones.Contains(pt) or any(math.hypot(u-x,v-y)<11 for x,y,*_ in trace['crown']):continue
    a,g,b0=ImageStat.Stat(im.crop((u-3,v-3,u+4,v+4))).mean
    if a<105 and g<125 and b0<105 and g>=a*.96 and g>b0*1.04:
     trace['crown'].append((u,v,round(2.4+((u*7+v*3)%13)*.10,1)))
results=dict(old)
for key,trace in traces.items():
 l,b,r,t=frames[framekeys[key]]['bounds']
 loc=lambda p:inv.local(l+p[0]/2,t-p[1]/2)
 convert=lambda q:poly([loc(p) for p in q])
 roi=convert([[0,0],[2*(r-l),0],[2*(r-l),2*(t-b)],[0,2*(t-b)]])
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
  points.append([round(x,3),round(z,3),radius,int(key=='ladera_sur' and v>960 and u>900)])
  if plant.Intersects(p):compact=compact.Difference(p.Buffer(radius*.72,6))
 plant=plant.Difference(compact.Buffer(.07,3))
 woods=union([convert(q) for q in trace.get('forest',[])]).Intersection(roi).Difference(mask.Union(walkway.Buffer(.1,3)).Union(union(paths)).Union(plant).Union(compact))
 features={k:serial(g) for k,g in [('paving',walkway),('compact',compact),('plant',plant),('forest',woods)]}
 results[key]={'features':features,'axes':[],'curbs':[],'crowns':points,'areas':{k:round(sum(poly(r[0],r[1:]).GetArea() for r in v),3) for k,v in features.items()}}
(ROOT/'src/game/oeste_verde_data.js').write_text('/* Derived anonymous ground/crown survey, PNOA v155/v162/v166, approximate trees. */\nconst westGreenData='+json.dumps(results,separators=(',',':'))+';\n')
print({k:{'areas':v['areas'],'crowns':len(v['crowns']),'polygons':{t:len(x) for t,x in v['features'].items()}} for k,v in results.items()})
