"""Publicly visible ground use and approximate tree crowns in the Clarín/
Dolores Ibárruri/Joan Miró blocks. Orthophoto IGN PNOA EPSG25830 frame
452840,4467901,453029,4468341; 756x1760, 4 pixels/m (no raster distributed).
All polygons are derived manually, not inferred property boundaries.
No routing, road width, stair physics or surveyed species changes."""
import json,re
from pathlib import Path
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
def loc(p):return inv.local(452840+p[0]/4,4468341-p[1]/4)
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
def P(q):return poly([loc(p) for p in q])
def point(p):
 g=ogr.Geometry(ogr.wkbPoint);g.AddPoint_2D(*p);return g
roi=P([(4,5),(751,5),(751,1755),(4,1755)])
S,E=inv.load('sector'),inv.load('expansion')
# Foliage, planting strips and garden beds recognizable from the aerial.
# Boundaries in shade are conservative visual interpretations, not a survey.
green=[
 [(213,5),(350,4),(365,58),(357,95),(325,118),(273,107),(240,92),(198,81),(174,90)],
 [(50,125),(110,78),(178,81),(172,136),(165,187),(106,181),(78,176)],
 [(257,113),(326,122),(345,145),(344,195),(311,207),(249,202),(233,189),(239,156)],
 [(483,6),(555,8),(588,62),(563,100),(516,104),(491,130),(477,171),(459,148),(474,101)],
 [(435,154),(532,161),(524,203),(493,240),(498,284),(482,343),(493,388),(415,381),(404,352),(409,291),(423,246),(418,205)],
 [(620,145),(676,139),(730,174),(736,216),(691,223),(646,217),(630,265),(611,305),(583,338),(591,285)],
 [(609,329),(644,359),(682,362),(715,390),(703,420),(680,446),(654,454),(632,487),(590,526),(560,527),(565,484),(580,436)],
 [(62,277),(111,284),(184,295),(210,322),(208,374),(175,395),(139,410),(94,388),(40,383),(46,333)],
 [(241,328),(292,348),(294,386),(266,415),(235,411),(227,389)],
 [(140,407),(188,412),(241,435),(230,490),(221,546),(208,604),(141,608),(116,580),(128,521)],
 [(344,430),(382,461),(419,466),(452,479),(432,512),(417,549),(379,563),(331,549),(330,489)],
 [(454,484),(501,495),(548,503),(563,531),(531,540),(491,531),(461,523)],
 [(437,580),(480,570),(505,592),(503,625),(462,657),(428,674),(399,665),(410,631)],
 [(305,704),(351,691),(395,705),(378,738),(341,774),(309,802),(284,791),(280,748)],
 [(102,699),(170,702),(198,714),(192,766),(170,799),(112,791),(76,770),(83,728)],
 [(684,468),(745,443),(753,500),(748,579),(733,623),(695,627),(652,614),(622,595),(629,561)],
 [(680,660),(719,626),(750,642),(720,734),(723,814),(719,881),(720,946),(700,993),(664,994),(642,961),(651,906),(660,840),(673,771)],
 [(462,706),(492,724),(517,752),(507,806),(493,849),(469,870),(430,849),(404,832),(365,840),(388,800),(411,774)],
 [(315,841),(359,853),(372,885),(354,930),(335,944),(302,939),(282,922),(280,895)],
 [(158,920),(183,922),(175,967),(155,1007),(144,1049),(126,1087),(112,1119),(104,1162),(88,1171),(92,1133),(106,1084),(121,1030),(139,973)],
 [(271,1005),(295,1020),(282,1075),(271,1130),(246,1187),(220,1222),(198,1248),(188,1242),(197,1218),(212,1180),(228,1117),(245,1070)],
 [(380,1082),(437,1092),(465,1120),(455,1182),(443,1235),(398,1243),(355,1217),(362,1163),(374,1127)],
 [(550,1155),(608,1162),(619,1199),(607,1249),(590,1262),(544,1250),(539,1216)],
 [(540,1282),(585,1269),(617,1288),(618,1319),(597,1342),(544,1340),(494,1329),(437,1323),(374,1320),(317,1305),(288,1287),(300,1265),(360,1278),(431,1282),(486,1276)],
 [(77,1280),(96,1272),(99,1308),(87,1328),(76,1326)],
 [(75,1366),(94,1360),(95,1397),(82,1441),(76,1474),(65,1471),(66,1428)],
 [(61,1510),(79,1511),(81,1531),(67,1563),(42,1561),(48,1535)],
 [(184,1285),(207,1298),(192,1374),(178,1436),(169,1493),(151,1577),(131,1580),(133,1550),(146,1487),(155,1414),(169,1350)],
 [(289,1297),(345,1313),(337,1356),(322,1427),(298,1486),(286,1557),(274,1630),(251,1648),(236,1623),(251,1543),(268,1472),(273,1414)],
 [(437,1486),(477,1489),(512,1499),(549,1514),(526,1545),(491,1574),(462,1600),(432,1592),(439,1558)],
 [(607,1476),(620,1488),(599,1522),(559,1560),(525,1601),(471,1655),(441,1687),(425,1670),(453,1630),(499,1582),(545,1535)],
 [(114,1610),(154,1631),(190,1657),(205,1694),(180,1740),(152,1753),(105,1752),(99,1719),(103,1663)],
 [(270,1645),(309,1658),(346,1642),(381,1614),(405,1618),(417,1644),(386,1672),(355,1711),(318,1755),(286,1754),(283,1707)],
]
# Light paved pedestrian passages identifiable between blocks. Explicitly
# exclude every mapped stair including the two Clarín footway steps.
paving=[
 [(243,201),(324,213),(330,228),(308,229),(249,217)],
 [(213,321),(235,325),(231,387),(220,395),(210,389)],
 [(146,394),(221,407),(218,420),(144,405)],
 [(168,307),(214,313),(211,325),(163,319)],
 [(329,561),(395,574),(396,587),(324,573)],
 [(164,812),(209,818),(209,833),(163,829)],
 [(269,806),(304,811),(308,828),(273,824)],
 [(371,960),(476,982),(475,996),(370,976)],
 [(528,968),(646,992),(658,1014),(647,1023),(528,988)],
 [(656,1031),(686,1060),(700,1112),(686,1136),(650,1128),(652,1097),(666,1091),(660,1068),(637,1043)],
 [(220,1219),(280,1235),(323,1249),(361,1259),(392,1263),(437,1270),(463,1287),(459,1296),(362,1278),(325,1267),(270,1252),(214,1238)],
 [(537,1319),(604,1333),(640,1350),(654,1358),(646,1370),(620,1360),(595,1347),(531,1334)],
 [(406,1411),(461,1423),(505,1431),(568,1443),(568,1456),(502,1445),(417,1431)],
 [(227,1654),(272,1665),(272,1679),(224,1669)],
]
compact=[
 [(238,339),(278,346),(285,377),(263,399),(239,393)],
 [(389,1166),(422,1170),(435,1195),(415,1212),(389,1202)],
]
# Parking forecourts visibly asphalt/tarmac; no claimed bays or parking rules.
parking=[
 [(369,104),(463,122),(462,135),(423,147),(379,138),(368,127)],
 [(421,510),(503,527),(523,536),(514,549),(465,540),(455,573),(441,598),(423,588),(425,552)],
 [(304,654),(382,670),(408,685),(404,698),(356,690),(318,682),(311,708),(298,719),(287,710)],
 [(170,813),(253,827),(278,844),(270,855),(202,846),(184,871),(170,894),(158,882)],
 [(540,1111),(605,1122),(700,1137),(713,1151),(702,1168),(629,1154),(645,1204),(632,1243),(623,1262),(612,1259),(624,1200),(625,1158),(549,1146),(543,1178),(529,1176)],
 [(423,1435),(503,1448),(570,1461),(584,1476),(566,1494),(502,1480),(435,1464)],
 # Broad asphalt visible at the fork to the unnamed branch and the
 # two adjacent parking edges; no line markings/travel routes invented.
 [(580,548),(598,551),(583,577),(576,611),(567,649),(559,683),(543,695),(526,684),(515,673),(482,672),(480,656),(517,614),(553,578)],
 [(519,582),(529,592),(508,615),(485,643),(461,663),(447,672),(437,669),(449,651),(472,629),(491,605)],
 [(561,683),(576,669),(566,734),(553,802),(540,869),(530,930),(521,950),(512,948),(515,917),(526,852),(540,790),(552,731)],
 [(519,721),(534,726),(524,776),(516,814),(501,819),(504,785),(511,746)],
 [(95,1258),(122,1264),(114,1286),(101,1285)],
 [(99,1317),(119,1320),(110,1361),(94,1359)],
 [(83,1449),(105,1450),(96,1502),(76,1504)],
]
footids=[1264,1265,1266,1268]
# The existing crossings are visible in PNOA. Snap the transverse
# bars to the mapped centerline so the width matches the modeled carriageway.
# Keep approaches small, solely at the two visible landings.
def axis_crossing(index,center):
 q,w=E['r'][index][:2];p=loc(center)
 best=None
 for a,b in zip(q,q[1:]):
  dx=b[0]-a[0];dz=b[1]-a[1];L=(dx*dx+dz*dz)**.5
  if L<.05:continue
  t=max(0,min(L,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L))
  x=a[0]+t*dx/L;z=a[1]+t*dz/L;d=(p[0]-x)**2+(p[1]-z)**2
  if best is None or d<best[0]:best=(d,x,z,dx/L,dz/L)
 _,x,z,ux,uz=best
 def at(along,side):return (x+ux*along-uz*side,z+uz*along+ux*side)
 # Bars parallel to travel, distributed over the entire street width.
 # Dimensions are visual estimates rather than a surveyed marking plan.
 n=max(4,round(w/.76));step=(w-.20)/n;bar=min(.43,step*.58)
 bands=[[at(a,b) for a,b in [(-1.35,-w/2+.1+i*step+(step-bar)/2),(1.35,-w/2+.1+i*step+(step-bar)/2),(1.35,-w/2+.1+i*step+(step+bar)/2),(-1.35,-w/2+.1+i*step+(step+bar)/2)]] for i in range(n)]
 landings=[poly([at(a,b) for a,b in [(-1.65,sign*(w/2+.10)),(1.65,sign*(w/2+.10)),(1.65,sign*(w/2+1.55)),(-1.65,sign*(w/2+1.55))]]) for sign in (-1,1)]
 return bands,landings,at,w
crossings=[axis_crossing(926,(537,551)),axis_crossing(945,(596,540))]
walks=[line(E['r'][i][0]).Buffer(.87,5) for i in footids]+[P(q) for q in paving]+[g for v in crossings for g in v[1]]

# Approximate visible crown centres, sampled along discernible continuous tree
# lines; candidate size is a radius estimate, not taxonomic identification.
crowns=[
 (238,33,3.8),(267,52,4.1),(292,65,4.3),(319,84,3.8),(337,58,4.1),(222,67,3.5),
 (74,153,3.6),(93,130,4.1),(115,121,4.0),(134,150,3.9),(150,171,3.7),
 (266,143,3.4),(282,169,3.4),(307,180,4.0),(330,132,3.8),
 (518,34,4.3),(542,55,4.4),(558,79,4.5),(511,90,3.9),(500,115,3.8),(491,149,3.7),
 (450,178,4.1),(474,203,4.0),(455,229,4.6),(466,253,4.4),(447,279,4.8),(448,306,4.8),(462,333,4.3),(468,359,3.9),
 (633,164,4.2),(661,179,4.5),(687,199,4.2),(715,196,3.6),(624,230,4.1),(617,261,4.5),(610,290,4.3),(603,318,4.2),
 (626,361,4.2),(651,386,4.0),(678,407,4.4),(654,427,4.4),(627,454,4.6),(609,478,4.7),(584,509,4.2),
 (73,303,4),(100,316,4.2),(134,325,4.5),(160,330,4.3),(183,354,4.1),(151,377,3.7),(89,357,3.6),
 (271,364,3.3),(282,389,3.7),
 (161,437,4.3),(181,460,4.5),(198,487,4.4),(173,507,4.1),(164,531,4.4),(157,555,4.2),(176,577,4.2),(199,584,4.1),
 (370,465,4.3),(354,490,4.1),(372,518,4.3),(396,538,4.1),(422,489,3.7),(477,511,3.2),(518,520,3.5),
 (455,598,4.0),(460,628,4.4),(438,649,4.4),(416,658,3.3),
 (326,724,4.1),(352,733,4.5),(345,760,4.2),(324,783,4.4),(298,764,3.9),
 (115,734,4.4),(142,751,4.5),(167,774,4.3),(105,770,3.9),
 (718,495,4.5),(686,521,4.7),(705,548,4.3),(688,577,4.5),(722,601,3.8),
 (710,679,4.2),(700,716,4.3),(700,752,4.5),(693,789,4.1),(690,826,4.5),(682,865,4.4),(684,907,4.4),(678,950,3.9),(680,977,3.4),
 (472,739,4.1),(489,768,4.2),(475,803,4.0),(452,817,4.6),(424,823,3.9),(397,825,3.4),
 (337,872,4.2),(315,900,4.4),(310,927,3.5),
 (169,935,3.8),(160,968,4.1),(148,1000,4.0),(136,1037,4.3),(124,1070,4.4),(115,1103,4.2),(100,1144,3.6),
 (271,1045,4.5),(254,1079,4.6),(243,1119,4.7),(235,1158,4.5),(217,1194,4.3),(199,1233,3.9),
 (403,1105,4.5),(432,1127,4.6),(434,1158,4.1),(382,1161,4.0),(382,1195,4.3),(412,1218,4.6),(434,1232,3.7),
 (580,1185,4.3),(571,1218,4.5),(589,1243,4.0),
 (558,1290,4.3),(529,1303,3.8),(498,1305,4.3),(461,1304,4.0),(431,1304,4.1),(398,1297,4.2),(368,1291,4.1),(329,1284,3.5),
 (89,1294,3.8),(84,1382,4.0),(80,1410,4.1),(69,1451,4.0),(65,1530,3.9),(55,1548,3.6),
 (187,1320,4.3),(175,1365,4.2),(170,1403,4.4),(166,1447,4.4),(155,1495,4.5),(143,1540,4.4),(141,1567,3.7),
 (310,1346,4.1),(304,1388,4.3),(296,1430,4.4),(284,1468,4.3),(270,1510,4.3),(263,1552,4.4),(257,1596,4.3),(249,1623,3.6),
 (463,1513,4.1),(492,1527,4.3),(509,1546,4.1),(479,1570,4.3),(455,1582,3.4),
 (595,1510,3.5),(573,1543,3.7),(546,1573,4.1),(515,1604,4.3),(486,1636,4.4),(452,1664,3.6),
 (131,1640,4.4),(162,1659,4.6),(179,1684,4.4),(159,1720,4.4),(128,1735,4.1),(114,1700,3.4),
 (322,1674,4.1),(349,1666,4.4),(380,1641,4.3),(384,1669,4.0),(351,1705,4.4),(319,1732,4.2),
]
build=[];motor=[];inner=[];path=[];steps=[]
for q,*_ in S['b']+E['b']:
 if len(q)<3:continue
 g=poly(q)
 if g.Intersects(roi):build.append(g.Buffer(.38,4))
for q,w,k,*_ in S['r']+E['r']:
 if len(q)<2:continue
 l=line(q)
 if not roi.Intersects(l):continue
 if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway') or k.endswith('_link'):
  motor.append(l.Buffer(w*.5+.2,5));inner.append(l.Buffer(w*.5-(.16 if k!='cycleway' else -.16),5))
 elif k in ('footway','path','pedestrian','steps','track'):
  path.append(l.Buffer(w*.5+.20,5))
  if k=='steps':steps.append(l.Buffer(w*.5+.72,5))
# No overlap with existing high-detail ground modules or residential parcel tiles.
prior=[]
for file in ['src/game/covibar_entorno_data.js','src/game/covibar_north_street_data.js','src/places/covibar_complejos_data.js','src/game/partija_entorno_data.js']:
 s=(ROOT/file).read_text()
 for m in re.finditer(r'const\s+\w+\s*=\s*(\{)',s):
  data=json.JSONDecoder().raw_decode(s[m.start(1):])[0]
  for rings in [r for f in data.get('features',{}).values() for r in f]:
   g=poly(rings[0],rings[1:])
   if g.Intersects(roi):prior.append(g.Buffer(.08,3))
plots=json.loads((ROOT/'data/urban_plots.json').read_text())['plots']
yards=union([poly(r[0],r[1:]) for r in plots if roi.Intersects(poly(r[0],r[1:]))])
b=union(build).Union(yards).Union(union(prior))
m=union(motor);inn=union(inner);fw=union(path);stairs=union(steps)
blocked=b.Union(m).Union(stairs)
pave=union(walks).Intersection(roi).Difference(blocked)
park=union([P(q) for q in parking]).Intersection(roi).Difference(b.Union(inn).Union(fw).Union(pave.Buffer(.10,3)).Union(stairs))
earth=union([P(q) for q in compact]).Intersection(roi).Difference(blocked.Union(fw).Union(pave.Buffer(.04,3)).Union(park))
plant=union([P(q) for q in green]).Intersection(roi).Difference(blocked.Union(fw).Union(pave.Buffer(.22,3)).Union(park.Buffer(.12,3)).Union(earth))
def rings(g):
 out=[]
 for p in members(g):
  if p.GetArea()<.22:continue
  p=p.SimplifyPreserveTopology(.004)
  if p.GetGeometryName()=='POLYGON':out.append([[[round(x,3),round(z,3)] for x,z,*_ in p.GetGeometryRef(i).GetPoints()[:-1]] for i in range(p.GetGeometryCount())])
 return out
features={'paving':rings(pave),'parking':rings(park),'compact':rings(earth),'plant':rings(plant)}
areas={k:round(g.GetArea(),3) for k,g in [('paving',pave),('parking',park),('compact',earth),('plant',plant)]}
res={'curbs':[],'axes':[],'areas':areas,'features':features,'crowns':[[*map(lambda n:round(n,3),loc([u,v])),r] for u,v,r in crowns if plant.Contains(point(loc([u,v]))) or earth.Contains(point(loc([u,v])))]}
# Short, visible white markings at the north fork. Widths and positions
# are interpreted at the orthophoto resolution; no new traffic rules.
mark_groups={
 'cebreado-bifurcacion': [((537+4.5*i,655+1.6*i),(540+5.0*i,640-4.1*i),1.5) for i in range(5)],
 'contorno-cebreado': [((565,618),(560,666),.9),((560,666),(533,660),.9),((533,660),(565,618),.9)],
}
def stripe(a,b,w):
 dx=b[0]-a[0];dy=b[1]-a[1];L=(dx*dx+dy*dy)**.5;u=-dy/L*w/2;v=dx/L*w/2
 return [[round(x,3) for x in loc(q)] for q in [(a[0]+u,a[1]+v),(b[0]+u,b[1]+v),(b[0]-u,b[1]-v),(a[0]-u,a[1]-v)]]
road_paint={k:[stripe(*r) for r in v] for k,v in mark_groups.items()}
def rounded(q):return [[round(x,3) for x in p] for p in q]
road_paint.update({'paso-acceso-norte':[rounded(q) for q in crossings[0][0]],'paso-avenida':[rounded(q) for q in crossings[1][0]]})
(ROOT/'src/game/clarin_entorno_data.js').write_text('/* Clarín sector: IGN PNOA and OSM; manually traced anonymous surfaces. */\nconst clarinGroundData='+json.dumps(res,separators=(',',':'))+';\nconst clarinRoadPaintData='+json.dumps(road_paint,separators=(',',':'))+';\n')
print(areas,{k:len(v) for k,v in features.items()},'candidates',len(res['crowns']), 'prior overlaps masked',len(prior))
