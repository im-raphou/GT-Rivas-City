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
frames=json.loads((ROOT/'inventario/PNOA-MARCOS-v162.json').read_text())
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
# Trace common spaces in five PNOA tiles v162; not private features.
framekeys={'alamos':'vi-454200-4466400','paseo':'vi-453600-4467600','parque':'vi-454800-4467000','ladera':'vi-454800-4468200','jardines':'vi-453600-4468200'}
traces={
'alamos':{
 'plant':[
 [(531,0),(567,0),(600,47),(649,78),(666,100),(648,120),(610,100),(580,76),(550,39)],
 [(602,108),(625,103),(660,132),(683,166),(691,198),(677,233),(658,239),(641,205),(640,178),(620,151)],
 [(711,307),(730,320),(748,348),(775,368),(795,403),(813,428),(801,445),(776,420),(756,396),(727,369),(712,342)],
 [(804,394),(825,407),(847,434),(865,451),(884,473),(909,491),(918,505),(892,507),(862,486),(844,463),(824,450)],
 [(1016,472),(1039,456),(1060,448),(1091,461),(1118,475),(1111,491),(1086,498),(1047,489)],
 [(1051,341),(1084,333),(1108,345),(1130,360),(1120,382),(1090,374),(1061,362)],
 [(1020,584),(1046,574),(1072,591),(1090,617),(1103,641),(1085,652),(1063,642),(1050,615),(1030,608)],
 [(1130,699),(1165,710),(1192,731),(1222,749),(1250,763),(1284,774),(1317,801),(1317,824),(1282,808),(1249,794),(1220,780),(1188,763),(1151,746),(1125,730)]],
 'compact':[],
 'paving':[
 [(569,0),(577,0),(614,49),(636,62),(633,72),(605,55)],
 [(692,237),(700,233),(721,266),(755,299),(751,308),(713,272)],
 [(1050,508),(1056,501),(1092,514),(1129,491),(1135,498),(1093,524)]],
 'crown':[(548,19,3.8),(562,37,4),(582,59,3.6),(608,90,3.7),(642,112,3.8),(651,133,4),(666,155,4.1),(678,177,4.6),(678,198,4.5),(666,217,4),(650,211,4),(643,183,3.8),(620,139,3.7),(720,330,3.5),(741,351,3.8),(762,374,3.5),(783,400,4.2),(798,428,4),(827,423,3.7),(847,446,4),(867,469,3.7),(888,490,3.5),(1042,470,3.4),(1082,468,4),(1097,486,3.5),(1074,350,4),(1107,359,3.7),(1050,594,4),(1069,608,4),(1083,632,4),(1147,718,4),(1170,736,3.9),(1195,752,4.4),(1223,768,4),(1250,779,4),(1280,790,4.5),(1302,810,3.8)]},
'paseo':{
 'plant':[
 [(497,72),(525,72),(548,99),(543,151),(535,196),(525,244),(517,292),(506,341),(493,389),(478,388),(480,342),(489,297),(500,250),(508,200),(514,152),(507,105)],
 [(420,410),(450,401),(475,409),(470,444),(453,458),(428,453),(420,437)],
 [(409,477),(442,466),(466,474),(462,503),(437,521),(412,516)],
 [(400,532),(444,522),(462,535),(456,564),(433,579),(396,574)],
 [(402,640),(440,640),(465,655),(476,676),(461,694),(436,695),(408,682)],
 [(411,704),(432,707),(453,725),(447,748),(426,766),(401,766),(398,747)],
 [(300,295),(333,276),(363,287),(383,313),(369,334),(345,348),(310,352),(294,334)],
 [(230,339),(257,322),(282,321),(294,342),(276,360),(248,375),(227,369)],
 [(111,392),(144,368),(177,351),(192,359),(204,378),(179,395),(153,411),(127,419)]],
 'compact':[
 [(331,251),(376,222),(402,204),(445,211),(470,246),(479,272),(449,291),(417,287),(392,309),(376,288),(352,274)],
 [(403,581),(450,580),(461,604),(449,628),(409,632),(395,610)]],
 'paving':[
 [(477,64),(487,61),(505,106),(495,157),(485,202),(475,250),(466,296),(456,343),(446,388),(436,385),(448,338),(458,294),(467,248),(477,200),(486,155),(493,107)],
 [(304,280),(396,223),(402,232),(309,289)],[(378,373),(390,366),(431,395),(426,406)]],
 'crown':[(520,88,3.4),(531,109,3.5),(529,134,3.4),(525,157,3.5),(520,182,3.4),(516,206,3.6),(511,232,3.4),(507,257,3.6),(503,283,3.5),(497,310,3.8),(492,336,3.5),(486,363,3.5),(442,418,4),(439,442,4),(430,491,3.5),(447,484,3),(421,551,3.5),(444,545,3.8),(423,662,4),(445,673,4),(414,731,4),(431,744,3.8),(321,318,5.1),(345,311,5.1),(366,325,4.8),(250,348,4.2),(275,335,4.5),(139,402,4),(168,382,4.8),(188,371,4.2)]},
'parque':{
 'plant':[
 [(526,62),(547,44),(578,47),(607,77),(621,112),(609,153),(580,180),(553,196),(528,180),(519,146)],
 [(864,50),(898,34),(925,43),(958,66),(985,87),(998,111),(985,130),(953,116),(928,98),(899,108),(879,94)],
 [(905,150),(942,144),(979,158),(1008,177),(1020,209),(1007,229),(976,240),(940,226),(914,204)],
 [(1040,34),(1074,18),(1100,32),(1114,57),(1104,89),(1082,107),(1051,98),(1027,68)],
 [(1119,101),(1152,77),(1181,91),(1206,127),(1208,164),(1185,185),(1154,172),(1129,145)],
 [(920,278),(944,267),(969,280),(987,300),(978,323),(947,350),(922,340),(904,314)],
 [(740,467),(771,453),(799,459),(832,480),(839,516),(811,539),(788,550),(766,519),(746,507)],
 [(849,465),(878,447),(909,458),(922,486),(904,504),(877,502),(855,487)],
 [(624,629),(648,607),(671,619),(696,654),(713,684),(724,723),(701,738),(674,699),(655,674),(633,651)],
 [(1044,474),(1072,460),(1090,476),(1092,521),(1081,562),(1063,598),(1038,620),(1021,600),(1042,560),(1054,522)],
 [(893,724),(918,711),(953,715),(983,741),(989,782),(969,815),(947,839),(928,867),(894,893),(876,869),(898,841),(928,811),(941,780),(920,751)]],
 'compact':[],
 'paving':[
 [(828,108),(836,103),(885,170),(914,226),(942,259),(936,268),(904,234),(878,180)],
 [(966,245),(973,239),(1018,263),(1069,275),(1064,286),(1014,274)],
 [(1000,351),(1008,345),(1052,369),(1107,390),(1104,400),(1048,378)],
 [(742,523),(755,520),(776,554),(804,573),(800,581),(766,560)],
 [(991,711),(1002,715),(969,775),(954,817),(943,815),(961,771)]],
 'crown':[(550,69,4.6),(571,66,4.8),(596,85,5),(610,120,4.5),(580,142,5.4),(542,153,4.8),(566,179,4.8),(886,69,4.8),(911,71,4),(938,84,5),(964,102,4.2),(928,171,4.8),(950,183,5),(980,200,4.2),(994,215,4.5),(1051,55,4.7),(1078,41,4.8),(1097,74,4.7),(1142,123,4.4),(1172,123,4.4),(1185,155,4.6),(1160,158,4.5),(929,301,4.7),(951,288,4.7),(966,315,4.5),(941,325,4.8),(775,480,4.2),(789,502,4.5),(808,490,4.4),(813,516,4.2),(867,478,4.1),(888,470,4),(903,486,4.3),(648,633,4.1),(668,655,4.4),(690,682,4.2),(704,707,4.1),(1069,485,4.5),(1076,518,4.5),(1064,548,4.2),(1054,576,4.7),(1040,600,4.5),(925,735,4.5),(950,748,4.8),(970,772,4.7),(955,800,4.6),(933,832,4.5),(909,860,4.4)]},
'ladera':{
 'plant':[], 'compact':[], 'paving':[],
 'forest':[
 [(982,322),(1031,300),(1085,318),(1107,359),(1129,395),(1152,411),(1180,404),(1214,417),(1251,444),(1271,479),(1246,508),(1209,523),(1172,530),(1131,550),(1095,581),(1068,594),(1033,578),(994,567),(976,539),(940,553),(914,544),(900,518),(925,475),(958,446),(968,400)],
 [(878,568),(919,562),(953,579),(978,612),(993,658),(973,690),(949,715),(933,749),(914,769),(887,754),(868,718),(858,683),(860,638)],
 [(819,749),(847,743),(872,765),(888,797),(885,834),(903,864),(882,889),(860,906),(849,937),(823,958),(798,946),(781,917),(774,875),(786,833),(794,785)]],
 'crown':[(1000,345,4.5),(1028,332,4.7),(1066,347,5),(1083,379,4.6),(1062,417,4.7),(1010,394,4.8),(993,434,4.5),(1030,453,4.8),(1070,465,4.4),(1110,459,5),(1140,447,4.9),(1177,440,4.9),(1217,461,4.8),(1244,481,4.6),(1202,499,4.8),(1164,510,4.4),(1127,522,5),(1087,536,4.9),(1050,539,4.5),(1012,525,4.9),(981,501,4.5),(950,513,4.3),(893,601,5),(925,597,4.5),(949,623,4.6),(962,657,4.9),(926,664,4.8),(887,650,4.5),(886,688,4.5),(916,704,4.6),(911,734,4.3),(819,778,4.4),(851,794,4.7),(821,819,4.9),(802,850,4.5),(852,851,4.5),(869,878,4.7),(835,895,4.5),(808,915,4.3),(829,939,4.7)]},
'jardines':{
 'plant':[
 [(101,701),(134,720),(166,752),(185,772),(203,805),(222,842),(245,874),(265,906),(278,927),(268,939),(242,917),(218,878),(196,842),(174,807),(144,773),(114,745)],
 [(167,723),(189,731),(215,757),(239,795),(265,825),(291,865),(318,900),(328,925),(314,931),(296,904),(272,878),(247,839),(221,808),(196,771),(177,751)],
 [(813,727),(841,716),(871,719),(885,749),(880,774),(857,792),(825,789),(803,768)],
 [(822,898),(847,889),(868,906),(883,937),(895,968),(885,987),(858,980),(837,955),(824,931)]],
 'paving':[
 [(123,696),(130,690),(169,729),(209,773),(254,839),(295,902),(287,906),(247,844),(201,778),(161,735)],
 [(186,710),(193,704),(235,752),(280,812),(329,892),(321,899),(272,817),(227,757)]],
 'compact':[],
 'crown':[(129,731,3.8),(149,754,4),(176,786,4.1),(196,817,4.2),(220,851,4.2),(246,890,4),(267,918,3.7),(194,744,3.5),(213,773,3.6),(238,807,4),(263,841,4),(284,874,4),(307,911,4.2),(824,741,3.5),(849,735,4.4),(875,752,4.1),(868,775,4.2),(833,774,3.8),(834,914,3.5),(849,938,3.9),(871,965,4.2)]}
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
plots=inv.load('urban_plots')['plots']
oldfile=Path(sys.argv[1])
old=json.JSONDecoder().raw_decode(oldfile.read_text().split('const westGreenData=',1)[1])[0]
prior.extend(poly(r[0],r[1:]) for q in old.values() for rows in q['features'].values() for r in rows)
oldcrowns=[p for q in old.values() for p in q['crowns']]
# Sample representative clusters only inside the visually traced woodland,
# and only where PNOA shows green canopy. This is not a tree census.
from PIL import Image,ImageStat
im=Image.open(Path(sys.argv[2])/'vi-454800-4468200.jpg').convert('RGB')
forestpix=union([poly(q) for q in traces['ladera']['forest']])
crowns=traces['ladera']['crown']
for v in range(310,960,15):
 for u in range(780+(v//15%2)*7,1272,15):
  point=ogr.Geometry(ogr.wkbPoint);point.AddPoint_2D(u,v)
  if not forestpix.Contains(point) or any(math.hypot(u-x,v-y)<11 for x,y,*_ in crowns):continue
  r,g,b=ImageStat.Stat(im.crop((u-3,v-3,u+4,v+4))).mean
  if r<95 and g<118 and b<100 and g>=r*.96 and g>b*1.06:
   crowns.append((u,v,round(2.4+((u*7+v*3)%11)*.10,1)))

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
 yards=union([poly(q[0],q[1:]) for q in plots if roi.Intersects(poly(q[0],q[1:]))])
 previous=union([p for p in prior if roi.Intersects(p)])
 mask=union(build).Union(union(motor)).Union(yards).Union(previous)
 # Trace visible paving and preserve a continuous corridor for mapped paths.
 walkway=union([convert(q) for q in trace['paving']]).Intersection(roi).Difference(mask)
 plant=union([convert(q) for q in trace['plant']]).Intersection(roi).Difference(mask.Union(walkway.Buffer(.1,3)).Union(union(paths)))
 compact=union([convert(q) for q in trace['compact']]).Intersection(roi).Difference(mask.Union(walkway.Buffer(.1,3)))
 # Keep the visible canopy patches green: retain ground beneath interpreted crowns.
 points=[]
 for u,v,radius in trace['crown']:
  x,z=loc([u,v]);p=ogr.Geometry(ogr.wkbPoint);p.AddPoint_2D(x,z)
  
  if any(math.hypot(x-a,z-b)<3.5 for a,b,*_ in oldcrowns):continue
  points.append([round(x,3),round(z,3),radius,int(key=='ladera')])
  if plant.Intersects(p):compact=compact.Difference(p.Buffer(radius*.72,6))
 plant=plant.Difference(compact.Buffer(.07,3))
 woods=union([convert(q) for q in trace.get('forest',[])]).Intersection(roi).Difference(mask.Union(walkway.Buffer(.1,3)).Union(union(paths)).Union(plant).Union(compact))
 features={k:serial(g) for k,g in [('paving',walkway),('compact',compact),('plant',plant),('forest',woods)]}
 results[key]={'features':features,'axes':[],'curbs':[],'crowns':points,'areas':{k:round(sum(poly(r[0],r[1:]).GetArea() for r in v),3) for k,v in features.items()}}
(ROOT/'src/game/oeste_verde_data.js').write_text('/* Derived anonymous ground/crown survey, PNOA v155/v162, approximate trees. */\nconst westGreenData='+json.dumps(results,separators=(',',':'))+';\n')
print({k:{'areas':v['areas'],'crowns':len(v['crowns']),'polygons':{t:len(x) for t,x in v['features'].items()}} for k,v in results.items()})
