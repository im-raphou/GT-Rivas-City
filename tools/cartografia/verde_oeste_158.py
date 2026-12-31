"""Anonymous green/common ground and approximate visible crowns in PNOA frames v155.
No inference of public access, boundaries of private use, species or individual owners.
The three areas remain separate for terrain indexing and frustum culling.
"""
import json,math
from pathlib import Path
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
S,E=inv.load('sector'),inv.load('expansion')
frames=json.loads((ROOT/'inventario/PNOA-MARCOS-v155.json').read_text())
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
# Widths in pixels at 2 px/m. Radii below in metres, not inventory counts.
traces={
 'arandano':{
  'plant':[
   [(228,141),(255,127),(278,122),(296,138),(307,157),(290,172),(268,181),(245,183),(229,170)],
   [(432,27),(459,12),(483,6),(510,20),(521,37),(499,53),(474,65),(450,67),(434,54)],
   [(161,219),(177,212),(190,227),(207,238),(225,243),(244,267),(254,285),(228,301),(201,315),(182,299),(165,269),(152,248)],
   [(252,263),(272,251),(298,239),(325,226),(334,236),(316,248),(291,260),(270,274)]],
  'compact':[
   [(231,147),(259,132),(286,128),(298,151),(286,173),(259,181),(235,170)],
   [(422,35),(452,20),(480,10),(512,11),(529,28),(529,53),(496,70),(471,73),(444,69),(425,54)],
   [(169,264),(184,257),(207,287),(200,304),(183,297)],
   [(216,246),(229,243),(251,264),(260,282),(241,288),(229,276)]],
  'paving':[
   [(211,185),(218,193),(307,149),(311,157),(222,204),(215,201)],
   [(148,241),(158,237),(207,319),(198,323)],
   [(197,311),(215,307),(328,252),(334,257),(217,318),(205,321)],
   [(418,26),(424,34),(505,0),(512,5),(430,42),(422,38)]],
  'crown':[(244,144,3.8),(258,137,4.2),(272,132,3.0),(282,142,3.2),(292,151,3.2),(274,157,4.0),(260,170,3.7),(246,176,3.4),
   (436,39,3.1),(450,28,2.6),(469,20,3.0),(489,15,3.4),(505,23,3.1),(510,39,4),(492,52,2.5),(475,57,3.4),(457,57,3.1),
   (165,228,4.2),(177,239,4.7),(179,257,4.7),(194,252,4.4),(203,271,5.1),(190,282,3.9),(214,287,4.7),(232,273,3.7),(235,292,3.2),
   (266,263,2.5),(280,251,3.0),(298,243,2.8),(316,233,2.5)]},
 'nogales':{
  'plant':[
   [(153,204),(183,188),(204,182),(222,171),(239,165),(259,158),(286,150),(306,145),(326,138),(348,131),(378,120),(400,117),(405,143),(386,164),(365,174),(342,168),(320,168),(299,178),(280,194),(266,218),(253,234),(248,254),(221,283),(201,289),(184,271),(167,240)],
   [(246,250),(264,233),(282,222),(306,216),(326,205),(348,196),(367,186),(390,180),(406,177),(408,203),(385,218),(365,226),(343,233),(325,242),(304,254),(282,264),(258,275)]],
  'compact':[
   [(244,201),(268,186),(291,175),(315,164),(335,166),(357,163),(380,151),(397,159),(404,177),(371,188),(350,199),(329,207),(301,222),(279,233),(261,240),(244,236)],
   [(198,263),(216,248),(241,250),(253,259),(233,278),(215,284),(200,280)]],
  'paving':[
   [(145,204),(153,200),(210,293),(204,297)],
   [(210,293),(218,296),(408,208),(408,215),(224,304),(215,304)],
   [(153,204),(149,199),(398,100),(401,107),(159,211)]],
  'crown':[(162,212,4.3),(176,219,4.6),(186,199,4.7),(202,199,5.2),(212,216,5.2),(194,234,5.1),(181,246,4.7),
   (211,239,4.7),(225,226,4.2),(236,205,5),(250,180,4.5),(266,170,4),(284,163,4.0),(304,154,3.8),
   (327,149,3.9),(346,140,4.7),(366,134,4.3),(388,129,4.0),(383,148,4.0),
   (232,256,4.1),(227,270,4.5),(203,271,3.7),(253,262,3.2),(272,250,4.6),(292,244,4.4),(311,234,4.7),(332,225,4.6),
   (350,217,5.0),(370,207,4.3),(389,200,4.6),(402,191,3.0)]},
 'eucaliptos':{
  'plant':[
   [(0,433),(21,419),(45,405),(65,389),(93,385),(110,390),(105,410),(90,426),(77,440),(56,453),(49,479),(31,491),(0,491)],
   [(0,550),(25,566),(55,552),(78,536),(96,508),(106,472),(120,461),(136,474),(142,494),(138,518),(121,539),(103,555),(75,574),(39,591),(0,592)],
   [(143,390),(158,396),(171,421),(184,451),(191,474),(190,505),(182,516),(161,511),(154,481),(148,455),(136,427)],
   [(626,633),(655,633),(680,646),(705,673),(727,695),(746,716),(734,743),(703,757),(681,754),(666,735),(647,709),(633,679),(618,658)],
   [(715,778),(748,768),(776,790),(792,816),(800,856),(779,899),(762,927),(748,953),(725,995),(698,1033),(675,1080),(644,1118),(609,1161),(586,1199),(562,1243),(505,1243),(534,1201),(562,1163),(586,1121),(614,1076),(647,1028),(668,990),(687,948),(701,911),(710,869),(712,824)],
   [(572,16),(610,9),(642,22),(680,33),(710,56),(710,81),(698,99),(671,89),(643,77),(610,64),(592,44)]],
  'compact':[
   [(110,456),(127,451),(154,451),(168,468),(178,490),(170,510),(149,523),(135,515),(132,487),(119,474)],
   [(18,405),(38,397),(62,386),(72,401),(43,424),(23,432)]],
  'paving':[
   [(0,430),(55,405),(72,391),(109,373),(114,380),(78,398),(60,412),(0,437)],
   [(0,580),(45,589),(117,552),(205,502),(211,509),(122,560),(46,597),(0,588)]],
  'crown':[(13,447,4.4),(31,442,3.8),(45,449,3.5),(58,438,3.7),(75,415,4.1),(91,400,4.2),(82,432,3.1),
   (25,568,4.3),(43,567,4.3),(65,553,4.7),(82,541,4.2),(96,526,4.4),(112,509,4.0),(120,485,3.4),(114,465,3.8),
   (147,398,3.1),(159,415,3.4),(170,436,3.7),(179,456,3.6),(185,479,4.1),(174,497,3.7),
   (637,647,4.6),(652,647,4.4),(669,654,4.8),(683,670,5),(700,683,4.7),(712,699,4.8),(729,716,4.4),
   (644,670,4.3),(657,690,4.5),(678,706,5),(695,729,4.8),(716,739,4.7),
   (724,797,4.8),(747,794,5),(770,805,4.7),(785,830,4.5),(746,832,4.7),(723,849,4.4),(768,864,5),(749,890,4.8),
   (731,908,5),(749,925,4.7),(715,946,4.9),(728,964,4.4),(706,986,4.6),(686,1010,4.8),(698,1030,4.6),
   (662,1035,4.5),(675,1061,4.9),(642,1070,4.6),(654,1090,4.8),(623,1104,4.7),(635,1120,4.6),
   (605,1133,4.8),(618,1150,4.5),(584,1169,4.7),(602,1184,4.4),(565,1205,4.8),(584,1220,4.7),(550,1231,4.6),
   (588,18,4.5),(605,24,4.8),(627,35,4.1),(646,44,4.7),(668,56,4.4),(694,65,4.2)]}
}
# The original thin wooded strip would visually underrepresent a continuous
# canopy. Trace the visible broader forest edge, not individual private trees.
# Additional centers are representative clusters in the contiguous pine cover.
forest=traces['eucaliptos']
forest['forest']=forest['plant'][3:]+[
 [(618,639),(644,628),(666,632),(696,638),(722,652),(741,672),(769,690),(794,699),(805,724),(797,752),(775,770),(754,773),(729,759),(709,747),(683,722),(653,694),(630,672)],
 [(730,774),(759,759),(783,778),(806,799),(811,825),(805,852),(793,876),(777,897),(769,922),(756,948),(739,974),(720,1000),(708,1027),(688,1052),(668,1089),(645,1118),(618,1150),(597,1184),(587,1216),(584,1244),(552,1244),(563,1213),(584,1171),(609,1128),(638,1091),(665,1049),(685,1009),(704,969),(719,934),(730,894),(737,855)],
 [(653,1125),(685,1083),(707,1055),(734,1023),(750,1005),(761,1024),(782,1051),(805,1085),(815,1117),(819,1244),(584,1244),(607,1199),(628,1163)]
]
forest['plant']=forest['plant'][:3]
forest['crown'] += [
 (690,647,4.6),(712,656,4.5),(735,677,4.3),(758,697,4.2),(778,709,4.8),(790,731,4.7),(770,749,4.8),(749,742,4.4),
 (759,783,4.6),(786,798,4.7),(798,819,4.1),(784,853,4.3),(790,875,4.6),(763,884,4.5),
 (777,907,4.5),(761,936,4.7),(753,958,4.3),(740,983,4.6),(723,1014,4.8),(714,1038,4.5),(690,1061,4.4),(675,1085,4.4),
 (659,1110,4.6),(646,1135,4.7),(631,1162,4.5),(617,1188,4.9),(600,1214,4.5),(596,1232,4.5),
 (732,1050,4.6),(752,1043,4.6),(776,1067,4.8),(795,1093,4.7),(806,1116,4.8),(787,1131,4.3),(754,1101,4.7),
 (720,1092,4.9),(698,1118,4.6),(670,1144,4.8),(658,1172,4.4),(635,1201,4.4),(619,1227,4.7),(654,1234,4.5),
 (685,1217,4.6),(684,1182,4.5),(712,1157,4.6),(745,1139,4.8),(762,1169,4.6),(785,1187,4.5),(809,1161,4.4),
 (809,1210,4.7),(778,1226,4.5),(736,1210,4.7),(719,1233,4.5),(709,1191,4.6),(742,1187,4.4)
]
# Compact ground in the Arándano islands is only visible bare strips;
# don't override shaded planting with a continuous square. Trim around crowns.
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
results={}
for key,trace in traces.items():
 l,b,r,t=frames[key]['bounds']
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
  points.append([round(x,3),round(z,3),radius,int(key=="eucaliptos" and (u>500))])
  if plant.Intersects(p):compact=compact.Difference(p.Buffer(radius*.72,6))
 plant=plant.Difference(compact.Buffer(.07,3))
 woods=union([convert(q) for q in trace.get('forest',[])]).Intersection(roi).Difference(mask.Union(walkway.Buffer(.1,3)).Union(union(paths)).Union(plant).Union(compact))
 features={k:serial(g) for k,g in [('paving',walkway),('compact',compact),('plant',plant),('forest',woods)]}
 results[key]={'features':features,'axes':[],'curbs':[],'crowns':points,'areas':{k:round(sum(poly(r[0],r[1:]).GetArea() for r in v),3) for k,v in features.items()}}
(ROOT/'src/game/oeste_verde_data.js').write_text('/* Derived anonymous ground/crown survey, PNOA v155, approximate trees. */\nconst westGreenData='+json.dumps(results,separators=(',',':'))+';\n')
print({k:{'areas':v['areas'],'crowns':len(v['crowns']),'polygons':{t:len(x) for t,x in v['features'].items()}} for k,v in results.items()})
