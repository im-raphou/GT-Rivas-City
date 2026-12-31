"""Inter-block verges from IGN PNOA EPSG25830 frame 454350,4468790,455310,4469390,
1920x1200. Coordinates below are in the crop at pixel (970,90). OSM routes
preserved, no implied private access. Anonymous derived geometry only."""
import json,math
from pathlib import Path
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
def loc(p):return inv.local(454350+(970+p[0])/2,4469390-(90+p[1])/2)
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
 return a.UnionCascaded()
def pt(p):
 g=ogr.Geometry(ogr.wkbPoint);g.AddPoint_2D(*p);return g
def convert(q):return poly([loc(p) for p in q])
S,E=inv.load('sector'),inv.load('expansion')
roi=convert([[8,44],[646,12],[650,450],[634,518],[220,477],[27,569],[8,327]])
# Continuous wooded edges, garden strips between housing and north street, and
# the central sandy/wooded common area; traced to visible canopy/ground edges.
green=[
 [(14,183),(53,169),(133,148),(181,137),(189,155),(155,164),(148,186),(99,195),(84,218),(86,263),(57,279),(13,271)],
 [(15,268),(49,248),(82,262),(95,284),(98,296),(78,302),(61,296),(41,307),(13,309)],
 [(208,132),(248,123),(280,111),(307,101),(318,118),(319,137),(283,145),(271,158),(241,150),(214,154)],
 [(340,91),(388,78),(428,67),(448,62),(454,81),(436,95),(411,112),(379,113),(350,129),(340,123)],
 [(484,56),(529,43),(565,34),(580,44),(586,63),(575,67),(534,70),(513,84),(490,92)],
 [(138,180),(153,180),(168,285),(153,293),(137,277),(125,207)],
 [(252,148),(280,138),(302,277),(277,284),(262,260)],
 [(390,119),(414,112),(434,226),(414,235),(399,206)],
 [(524,69),(548,64),(567,44+55),(582,259),(552,265),(541,222)],
 [(228,289),(270,281),(300,279),(320,287),(326,299),(293,303),(238,306)],
 [(363,288),(375,264),(396,250),(420,240),(448,238),(468,248),(478,267),(469,287),(458,306),(434,318),(415,306),(391,319),(374,309)],
 [(389,320),(420,317),(430,435),(414,442),(395,429)],
 [(472,275),(492,271),(512,423),(492,435),(482,415)],
 [(544,278),(565,275),(587,410),(572,421),(555,409)],
 [(277,308),(296,305),(310,348),(319,414),(302,442),(293,425)],
 [(40,321),(68,316),(93,314),(104,327),(73,339),(49,341)],
 [(108,305),(147,303),(164,323),(157,347),(143,363),(121,354),(110,330)],
 [(25,356),(48,351),(61,365),(53,377),(33,379)],
 [(112,412),(136,403),(140,428),(126,446),(118,458),(100,460)],
 [(190,318),(204,318),(213,345),(225,443),(214,458),(202,440)],
]
compact=[
 [(16,278),(41,283),(68,301),(94,298),(105,309),(99,326),(79,348),(46,351),(43,368),(27,375),(17,331)],
 [(367,248),(388,242),(397,249),(393,273),(409,280),(425,270),(443,267),(459,286),(450,305),(430,310),(414,293),(398,311),(376,319),(367,309)],
 [(18,342),(42,339),(88,342),(112,327),(125,337),(136,348),(111,371),(65,365),(31,373)]
]
# Mapped public footways in the reviewed footprint. Wider crossing and
# peripheral sidewalks are visible in orthophoto; no invented connectors.
footids=[1489,1545,1547,1560,1561,1754,1755,1756,1757,1867,1868,1954,1955,1956,1957,1958,1959,1960,1967,1968,1969,1970,1971,1972,1973,1974,1975,1976,1977,1978,1979]
walk=[line(E['r'][i][0]).Buffer(.87,5) for i in footids]
paved=[
 [(15,316),(194,292),(201,307),(20,334)],
 [(225,291),(479,259),(487,281),(230,309)],
 [(499,260),(607,248),(611,267),(502,282)],
 [(232,449),(480,421),(486,440),(251,470),(242,464)],
 [(515,420),(617,408),(624,431),(521,440)],
 [(352,287),(365,285),(369,315),(357,318)],
 [(359,319),(369,319),(383,330),(395,331),(396,340),(377,337)],
]
walk.extend(convert(q) for q in paved)
# parking aisles not individual bays. The widths are visible on the aerial
# image and remain distinct from painted parking rules.
parking=[
 [(185,166),(192,161),(210,298),(203,300)],
 [(205,151),(216,148),(234,285),(226,291)],
 [(221,309),(231,308),(249,447),(242,450)],
 [(237,306),(247,306),(267,443),(258,445)],
 [(314,125),(322,121),(340,281),(331,283)],
 [(338,117),(344,115),(363,278),(354,280)],
 [(342,307),(350,305),(367,445),(357,447)],
 [(365,311),(375,309),(391,440),(383,441)],
 [(451,85),(461,84),(482,262),(472,263)],
 [(476,96),(483,95),(502,255),(494,258)],
 [(481,282),(491,280),(508,418),(498,421)],
 [(505,278),(513,277),(532,414),(522,417)],
 [(587,73),(596,71),(615,249),(606,251)],
 [(608,78),(619,78),(638,247),(630,250)],
 [(608,270),(618,268),(635,410),(623,415)],
 [(629,268),(640,266),(653,410),(645,417)],
]
# 0.151: visible asphalt extends across the gap to the carriageway.
# Doñana / Cazorla and Ordesa: preserve outer limits and extend only the
# road-facing edges. Timanfaya's shaded, wooded boundary stays untouched.
parking += [
 [(192,161),(203,161),(220,298),(210,298)],
 [(201,151),(205,151),(226,291),(218,291)],
 [(220,309),(225,309),(242,450),(236,450)],
 [(322,121),(334,121),(352,281),(340,281)],
 [(333,117),(338,117),(354,280),(351,280)],
 [(350,305),(354,305),(370,445),(367,445)],
 [(354,311),(365,311),(383,441),(369,441)],
 [(596,71),(598,71),(618,249),(615,249)],
 [(598,78),(608,78),(630,250),(617,250)],
 [(618,268),(620,268),(636,410),(635,410)],
 [(622,268),(629,268),(645,417),(636,417)],
]
# Distinct visible crowns or estimated centers inside continuous canopy.
# Radius is interpreted, not a measured species or tree inventory.
crowns=[
 (32,186,3.8),(48,175,3.6),(67,178,4.2),(85,169,4.6),(107,163,4.8),(128,155,4.1),(151,153,4.4),(171,150,3.3),
 (28,206,4.6),(45,213,4.5),(62,197,5),(79,204,4.2),(99,182,4.8),(120,181,4.6),(136,174,3.5),
 (20,242,5),(39,247,4.7),(58,242,5),(76,236,4.6),(37,271,4.5),(58,278,3.5),(78,280,3.2),(89,288,2.2),
 (219,139,3.4),(238,132,3.6),(257,123,4.4),(279,118,4.6),(299,113,4.3),(313,129,3.2),
 (351,98,4.2),(368,94,4.5),(387,88,4.8),(406,82,4.3),(429,74,4.5),(447,81,3.1),
 (499,56,4.2),(519,53,4.7),(544,45,4.3),(561,47,3.9),(574,50,3.4),
 (141,204,3.4),(144,221,2.7),(148,239,3.2),(149,259,3.7),(153,277,2.8),
 (265,164,3.8),(270,183,4.2),(275,201,3.2),(281,226,4.2),(284,248,3.5),(289,268,3.2),
 (405,133,2.8),(405,153,3.4),(414,174,3.7),(418,197,3.8),(421,220,4.2),
 (532,89,3.5),(538,111,3.6),(541,133,3.9),(545,153,3.8),(550,177,3.7),(554,199,3.9),(555,218,4.2),(560,238,3.8),(561,252,4),
 (243,292,2.7),(261,287,3.3),(283,289,3.4),(305,286,3.9),
 (377,265,4.1),(388,254,4.6),(409,249,4.2),(431,247,4.7),(450,251,4.8),(466,260,4.2),
 (376,292,4.4),(389,303,3.5),(405,313,4.4),(437,310,4.2),(455,292,4.1),(471,288,3.8),
 (405,334,3.7),(409,357,3.4),(413,378,3),(416,402,4),(420,428,3.7),
 (484,287,4.4),(488,310,4.5),(492,332,4.4),(496,355,4.8),(498,378,4.4),(502,401,4),(503,423,3),
 (553,292,3),(557,314,3.5),(560,335,3.7),(563,358,3.5),(566,378,3.2),(570,398,3.4),(573,412,3.1),
 (285,321,3.4),(291,346,3.3),(295,374,3.4),(301,396,3.6),(303,424,3.6),
 (47,331,3.2),(67,328,2.7),(86,326,3.2),(120,314,3.2),(140,321,3.2),(152,336,3.4),(133,348,3.6),(117,355,2.7),
 (33,365,3.2),(48,365,3.2),(123,424,3.6),(118,444,4.3),(111,453,3.5),(197,330,3.4),(204,354,3.2),(208,374,3.8),(210,399,4.2),(214,421,3.8)
]
build=[];motor=[];inner=[];path=[]
for q,*_ in S['b']+E['b']:
 if len(q)<3:continue
 p=poly(q)
 if roi.Intersects(p):build.append(p.Buffer(.40,4))
for q,w,k,*_ in S['r']+E['r']:
 if len(q)<2:continue
 l=line(q)
 if not roi.Intersects(l):continue
 if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway') or k.endswith('_link'):
  motor.append(l.Buffer(w*.5+.18,5));inner.append(l.Buffer(w*.5-(.34 if k!='cycleway' else -.16),5))
 elif k in ('footway','path','pedestrian','steps'):path.append(l.Buffer(w*.5+.15,5))
b=union(build); m=union(motor); inn=union(inner); fw=union(path)
plots=json.loads((ROOT/'data/urban_plots.json').read_text())['plots']
yards=union([poly(r[0],r[1:]) for r in plots if roi.Intersects(poly(r[0],r[1:]))])
blocked=b.Union(yards).Union(m)
paving=union(walk).Intersection(roi).Difference(blocked)
park=union([convert(q) for q in parking]).Intersection(roi).Difference(b.Union(yards).Union(inn).Union(fw).Union(paving.Buffer(.09,3)))
compact=union([convert(q) for q in compact]).Intersection(roi).Difference(blocked.Union(paving.Buffer(.045,3)).Union(park))
plant=union([convert(q) for q in green]).Intersection(roi).Difference(blocked.Union(paving.Buffer(.25,3)).Union(park.Buffer(.12,3)).Union(compact))
def rings(g):
 out=[]
 for p in members(g):
  if p.GetArea()<.22:continue
  p=p.SimplifyPreserveTopology(.004)
  if p.GetGeometryName()=='POLYGON':out.append([[[round(x,3),round(z,3)] for x,z,*_ in p.GetGeometryRef(i).GetPoints()[:-1]] for i in range(p.GetGeometryCount())])
 return out
features={'paving':rings(paving),'parking':rings(park),'compact':rings(compact),'plant':rings(plant)}
areas={k:round(g.GetArea(),3) for k,g in [('paving',paving),('parking',park),('compact',compact),('plant',plant)]}
res={'curbs':[],'axes':[],'areas':areas,'features':features,'crowns':[[*map(lambda n:round(n,3),loc([u,v])),r] for u,v,r in crowns if plant.Contains(pt(loc([u,v]))) or compact.Contains(pt(loc([u,v])))]}
(ROOT/'src/game/partija_entorno_data.js').write_text('/* Partija: IGN PNOA and OSM; anonymous traced surfaces. */\nconst partijaGroundData='+json.dumps(res,separators=(',',':'))+';\n')
print(areas,{k:len(v) for k,v in features.items()},'candidates',len(res['crowns']))
