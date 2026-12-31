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
frames=json.loads((ROOT/'inventario/PNOA-MARCOS-VERDE-v193.json').read_text())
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
framekeys={'miralrio_pinar':'456000-4463400','miralrio_paseos':'456000-4463400','pueblo_jardines':'456000-4464000','pueblo_avenidas':'456000-4464000','este_parterres':'455400-4464600','este_arbolado':'455400-4464600','canteras_paseo':'454800-4466400','canteras_avenida':'454800-4466400'}
traces={
'miralrio_pinar':{
 'forest':[
 [(75,123),(120,107),(168,117),(203,130),(208,164),(255,169),(276,202),(268,238),(308,249),(341,287),(394,324),(412,370),(426,412),(457,449),(482,488),(464,522),(440,518),(402,480),(367,434),(333,395),(297,350),(259,304),(223,263),(179,226),(141,185),(101,154)],
 [(244,100),(295,98),(323,121),(366,131),(380,180),(384,229),(352,255),(321,230),(292,187),(255,166)],
 [(503,565),(543,570),(562,597),(565,641),(542,664),(497,631),(460,599),(454,567)],
 [(605,552),(641,543),(675,528),(705,518),(745,521),(786,546),(790,577),(760,600),(717,599),(672,624),(640,644),(604,633),(588,601)]],
 'plant':[
 [(45,79),(85,70),(115,77),(128,99),(97,114),(71,108)],
 [(196,107),(228,101),(236,121),(224,151),(201,139)],
 [(291,271),(324,267),(353,283),(365,307),(351,326),(318,305)],
 [(383,328),(410,317),(428,343),(433,376),(415,390),(395,362)],
 [(449,473),(474,463),(486,489),(495,516),(480,535),(457,508)]],
 'compact':[
 [(222,174),(248,176),(255,212),(283,242),(280,254),(250,222),(240,190),(223,190)],
 [(284,241),(309,239),(334,256),(340,275),(322,269),(304,252),(285,252)],
 [(344,299),(368,306),(381,327),(397,343),(394,359),(375,342),(362,322),(346,315)],
 [(422,409),(437,420),(455,446),(463,470),(451,478),(442,448),(418,423)],
 [(477,499),(486,503),(502,539),(524,559),(522,572),(492,548)],
 [(600,549),(633,535),(675,515),(710,513),(745,520),(776,539),(774,550),(742,532),(710,524),(676,526),(638,545),(601,562)],
 [(601,627),(635,650),(668,641),(709,617),(744,611),(766,598),(776,607),(746,623),(712,631),(672,653),(633,663),(594,641)]],
 'paving':[], 'crown':[]},
'miralrio_paseos':{
 'forest':[], 'plant':[
 [(528,115),(544,112),(573,127),(597,155),(606,180),(587,202),(563,192),(543,163),(534,143)],
 [(574,211),(604,203),(622,224),(632,254),(621,280),(593,261),(584,239)],
 [(620,282),(641,271),(667,300),(674,328),(661,344),(638,331),(625,309)],
 [(651,337),(678,332),(696,350),(683,372),(660,365)],
 [(456,399),(474,392),(495,403),(505,432),(493,458),(468,447),(459,427)],
 [(457,469),(492,459),(510,488),(512,517),(492,538),(467,520)]],
 'compact':[
 [(526,104),(558,103),(589,117),(612,146),(630,187),(620,229),(639,263),(660,288),(686,319),(706,349),(695,375),(663,376),(635,353),(616,320),(590,283),(571,237),(552,201),(536,161)],
 [(447,394),(479,382),(501,397),(516,433),(510,470),(530,509),(514,549),(480,549),(467,527),(452,500),(444,469),(436,427)]],
 'paving':[], 'crown':[]},
'pueblo_jardines':{
 'forest':[
 [(883,254),(915,245),(927,277),(944,319),(959,365),(966,399),(954,424),(937,418),(923,400),(904,350),(891,315),(874,276)],
 [(1006,544),(1030,539),(1051,564),(1062,598),(1074,637),(1089,675),(1096,706),(1080,732),(1057,718),(1038,685),(1020,646),(1012,609)],
 [(1051,446),(1097,417),(1149,399),(1200,376),(1242,354),(1290,334),(1290,373),(1249,392),(1207,413),(1159,435),(1101,455),(1065,474)],
 [(1013,450),(1034,443),(1051,455),(1046,476),(1031,480),(1014,469)]],
 'plant':[
 [(932,426),(955,415),(978,437),(984,463),(971,477),(947,469),(936,451)],
 [(1051,418),(1080,406),(1106,402),(1128,410),(1124,432),(1097,446),(1072,441)],
 [(1016,499),(1044,491),(1055,514),(1042,537),(1020,535)]],
 'compact':[
 [(871,250),(886,246),(897,279),(909,318),(930,375),(939,413),(960,440),(969,460),(956,473),(938,450),(927,425),(918,389),(900,344),(886,303)],
 [(995,549),(1007,544),(1020,584),(1032,630),(1050,676),(1064,718),(1064,741),(1051,739),(1034,702),(1017,659),(1003,618),(991,579)]],
 'paving':[], 'crown':[]},
'pueblo_avenidas':{
 'forest':[
 [(505,675),(541,650),(580,637),(619,625),(643,643),(634,670),(610,680),(577,698),(545,718),(515,716)],
 [(641,630),(670,615),(699,585),(726,581),(756,600),(771,625),(748,649),(710,660),(686,671),(652,666)],
 [(278,791),(298,781),(328,786),(356,807),(371,833),(350,862),(317,870),(282,859),(262,837)],
 [(70,816),(96,804),(120,811),(133,834),(116,850),(86,848)]],
 'plant':[
 [(741,565),(766,555),(791,562),(812,576),(820,600),(807,613),(780,616),(762,602)],
 [(642,681),(665,675),(685,674),(706,674),(712,686),(688,700),(663,705),(647,699)],
 [(389,748),(413,742),(429,758),(428,778),(404,784),(386,772)]],
 'compact':[
 [(510,687),(552,681),(595,663),(624,645),(645,629),(665,610),(689,588),(715,574),(743,562),(770,553),(799,563),(817,585),(817,608),(803,630),(780,645),(744,663),(703,682),(658,701),(612,713),(565,732),(529,742),(511,727)],
 [(269,779),(307,773),(349,786),(381,812),(392,841),(371,873),(335,885),(299,888),(266,870),(251,843),(254,808)]],
 'paving':[], 'crown':[(525,696,4.2),(551,681,4.2),(585,663,4.8),(619,651,4.3),(648,650,4.8),(676,637,4.3),(713,620,4.7),(747,612,4.0),(307,829,5.1),(338,835,4.6)]},
'este_parterres':{
 'forest':[], 'plant':[
 [(425,484),(448,473),(471,473),(482,488),(474,508),(447,511),(432,501)],
 [(476,455),(506,453),(538,458),(554,473),(545,491),(518,492),(492,478)],
 [(430,526),(458,521),(485,529),(506,542),(503,570),(475,565),(452,550)],
 [(492,510),(515,494),(534,497),(551,513),(553,536),(534,550),(510,541)],
 [(533,562),(554,554),(576,567),(581,591),(563,605),(541,596)],
 [(521,636),(547,627),(575,635),(590,655),(577,679),(550,673),(530,658)],
 [(481,692),(505,680),(536,682),(557,699),(552,718),(528,726),(501,721)],
 [(617,468),(637,461),(655,487),(664,526),(663,566),(654,582),(642,571),(639,528),(634,499)],
 [(633,644),(649,642),(658,675),(668,705),(657,715),(643,697)],
 [(552,729),(601,716),(636,709),(655,711),(660,728),(617,735),(572,743)]],
 'compact':[
 [(412,484),(453,458),(500,437),(550,432),(596,440),(633,450),(655,472),(672,515),(680,578),(677,640),(674,707),(661,735),(614,745),(563,756),(515,751),(479,735),(459,718),(450,675),(443,619),(433,580),(424,530)]],
 'paving':[], 'crown':[]},
'este_arbolado':{
 'forest':[], 'plant':[
 [(696,42),(711,37),(724,67),(733,104),(742,147),(751,186),(754,228),(760,271),(768,313),(776,354),(780,398),(782,442),(786,483),(788,525),(794,563),(796,606),(785,620),(773,604),(772,566),(766,526),(763,487),(762,445),(756,410),(751,368),(746,327),(738,284),(732,246),(727,205),(718,166),(710,125),(701,84)]],
 'compact':[], 'paving':[], 'crown':[(706,62,3.8),(718,105,4),(729,151,3.6),(740,191,4),(744,235,3.8),(752,276,4),(758,319,4),(766,359,4),(768,404,3.8),(773,448,4),(778,489,3.8),(780,531,4),(786,574,4),(788,608,3.6)]},
'canteras_paseo':{
 'forest':[], 'plant':[
 [(1137,312),(1173,308),(1210,316),(1247,329),(1277,349),(1290,374),(1277,393),(1245,394),(1215,376),(1187,356),(1158,345)],
 [(1099,335),(1124,333),(1146,354),(1152,381),(1147,403),(1127,417),(1107,397),(1099,365)],
 [(1161,406),(1189,390),(1221,402),(1253,425),(1284,435),(1288,463),(1271,479),(1245,468),(1219,450),(1196,433),(1176,433)],
 [(1101,429),(1128,424),(1142,448),(1155,469),(1148,495),(1124,505),(1108,480),(1095,456)]],
 'compact':[
 [(1097,305),(1142,295),(1195,304),(1241,318),(1289,347),(1289,483),(1260,500),(1223,477),(1180,463),(1169,496),(1134,520),(1109,503),(1087,472),(1082,434),(1091,388),(1089,349)]],
 'paving':[], 'crown':[]},
'canteras_avenida':{
 'forest':[], 'plant':[
 [(187,272),(214,274),(245,293),(280,314),(316,336),(353,357),(391,380),(435,408),(476,435),(514,458),(552,478),(591,506),(632,530),(672,553),(706,574),(750,595),(788,616),(827,635),(834,648),(817,653),(775,637),(737,615),(695,594),(658,573),(617,550),(578,523),(540,501),(501,476),(461,452),(421,427),(380,400),(343,379),(307,357),(270,334),(236,311),(198,292)],
 [(55,774),(86,789),(126,810),(158,829),(197,850),(238,873),(274,895),(309,917),(347,938),(378,952),(386,969),(366,977),(331,956),(294,935),(256,912),(222,891),(183,868),(143,846),(104,824),(70,808)],
 [(437,1031),(479,1052),(515,1073),(555,1096),(593,1118),(628,1136),(655,1151),(650,1168),(620,1156),(584,1138),(547,1118),(509,1095),(469,1074),(429,1049)]],
 'compact':[], 'paving':[], 'crown':[]}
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
(ROOT/'src/game/oeste_verde_data.js').write_text('/* Derived anonymous ground/crown survey, PNOA v155–v193, approximate trees. */\nconst westGreenData='+json.dumps(results,separators=(',',':'))+';\n')
print({k:{'areas':v['areas'],'crowns':len(v['crowns']),'polygons':{t:len(x) for t,x in v['features'].items()}} for k,v in results.items()})
