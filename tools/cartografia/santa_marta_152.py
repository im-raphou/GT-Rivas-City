"""Public sports courts and municipal park, IGN PNOA frame EPSG25830
455000,4469030,455170,4469120, 1020x540. Read-only orthophoto review.
Cross-checked with OSM pitches 301967405/406 and park 565683678.
No private access or geometry of school interiors.
"""
import json,math
from pathlib import Path
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
def loc(p):return inv.local(455000+p[0]/6,4469120-p[1]/6)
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
def convert(p):return poly([loc(x) for x in p])
# Exact visible pigment edges interpreted in the photo; not a measured
# regulation court survey. Red edges confirmed by municipal photograph.
# Quads ordered along long axis for simplified original paint.
fut=[[65,111],[300,87],[316,208],[78,232]]
bas=[[319,45],[336,203],[402,195],[385,37]]
outerF=[[57,106],[304,81],[324,215],[69,241]]
outerB=[[306,37],[326,214],[416,204],[395,28]]
blue=union([convert(fut),convert(bas)])
border=union([convert(outerF),convert(outerB)]).Difference(blue)
# Public garden, conservative mapped park contour inset to ground visible.
garden=convert([[635,306],[624,284],[662,274],[861,249],[914,267],[927,433],[910,451],[660,481],[641,459]])
sand=convert([[750,343],[769,336],[795,351],[809,371],[790,394],[766,400],[752,382],[742,363]])
# Public sidewalks observed along the road and the public green's perimeter,
# never a fabricated route into adjacent parcels.
walk=[[[27,271],[483,219],[486,231],[29,283]],
      [[549,208],[836,177],[838,187],[551,221]],
      [[649,484],[921,454],[926,465],[652,494]],
      [[612,312],[624,307],[642,462],[654,480],[645,487],[631,463]]]
# Aigües Tortes asphalt shoulders: visible parked-car strips along
# municipal court frontage, opposite terraces and eastern block. Leave
# marked crossing and junction approaches clear of added parking bands.
parkingRaw=[[[29,286],[487,233],[489,277],[28,333]],
            [[546,224],[835,191],[840,238],[548,271]],
            [[30,331],[478,280],[482,315],[31,366]]]
# Existing zebra at the mapped footway between (525.8,238.3)
# and (529.5,291.6) in this photo. North/south landings meet the
# visible public sidewalks rather than the road axis.
crossN=(525.8,238.3);crossS=(529.5,291.6)
def crossingAt(along,side):
 dx=crossS[0]-crossN[0];dy=crossS[1]-crossN[1];L=math.hypot(dx,dy)
 return (crossN[0]+dx*along/L-dy*side/L,crossN[1]+dy*along/L+dx*side/L)
crossLength=math.dist(crossN,crossS)
def crossRect(a,b,c,d):return [crossingAt(a,c),crossingAt(a,d),crossingAt(b,d),crossingAt(b,c)]
# Continuous tarmac through the crossing; no parking bays across it.
crossApronRaw=convert([[487,233],[546,224],[554,291],[491,311]])
crossLandingQuads=[crossRect(-9,0,-18,18),crossRect(crossLength,crossLength+10,-18,18)]
walk+=crossLandingQuads+[
 [[480,217],[548,207],[554,224],[543,237],[508,240],[485,232]],
 [[511,293],[547,291],[576,302],[589,311],[584,319],[565,310],[539,305],[512,309]]
]
crossBars=[crossRect(1.05+i*(crossLength-2.1)/8,1.05+i*(crossLength-2.1)/8+3.1,-15,15) for i in range(8)]
# Narrow green verge outside court confirmed by canopy and hedge at south edge.
verge=convert([[108,233],[320,212],[322,223],[110,246]])
# Crown centers approximate, no species claims.
crowns=[(676,316,5.4),(647,284,4.6),(720,288,5.2),(832,284,5.2),(884,281,5.0),
 (715,410,5.6),(668,439,5.0),(846,420,5.8),(891,413,5.1),(870,353,3.8),
 (100,226,3.5),(265,47,4.3),(76,77,4.5)]
# Trace only public-court line geometry suggested by the photograph.
def at(q,u,v):
 a,b,c,d=q;return ((1-v)*((1-u)*a[0]+u*b[0])+v*((1-u)*d[0]+u*c[0]),
                  (1-v)*((1-u)*a[1]+u*b[1])+v*((1-u)*d[1]+u*c[1]))
strokes=[]
def stroke(q,p,w=.095):
 strokes.append(line([loc(at(q,*a)) for a in p]).Buffer(w/2,4))
def box(q,u,v,U,V,w=.095):stroke(q,[(u,v),(U,v),(U,V),(u,V),(u,v)],w)
def arc(q,u,v,rx,ry,lo,hi,w=.095):
 strokes.append(line([loc(at(q,u+rx*math.cos(lo+(hi-lo)*i/40),v+ry*math.sin(lo+(hi-lo)*i/40))) for i in range(41)]).Buffer(w/2,4))
for q in [fut,bas]:
 box(q,.02,.025,.98,.975);stroke(q,[(.5,.025),(.5,.975)])
 # approximate round central circle in physical scale by long and short dimensions.
 arc(q,.5,.5,.076 if q==fut else .067,.15 if q==fut else .13,0,2*math.pi)
for u,lo,hi in [(.02,-math.pi/2,math.pi/2),(.98,math.pi/2,3*math.pi/2)]:
 arc(fut,u,.5,.165,.375,lo,hi)
for u,inner,lo,hi in [(.02,.23,-math.pi/2,math.pi/2),(.98,.77,math.pi/2,3*math.pi/2)]:
 box(bas,min(u,inner),.32,max(u,inner),.68)
 arc(bas,inner,.5,.072,.135,lo,hi)
 arc(bas,u,.5,.25,.45,lo,hi)
paint=union(strokes).Intersection(blue)
roi=union([blue,border,garden,sand,verge,crossApronRaw,*[convert(q) for q in walk+parkingRaw]]).Buffer(3)
S,E=inv.load('sector'),inv.load('expansion')
build=[];motor=[];inner=[];path=[]
for q,*_ in S['b']+E['b']:
 if len(q)>=3:
  p=poly(q)
  if roi.Intersects(p):build.append(p.Buffer(.40,4))
for q,w,k,*_ in S['r']+E['r']:
 if len(q)<2:continue
 l=line(q)
 if not roi.Intersects(l):continue
 if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway') or k.endswith('_link'):
  motor.append(l.Buffer(w*.5+.35,5));inner.append(l.Buffer(w*.5-(.34 if k!='cycleway' else -.16),5))
 elif k in ('footway','path','pedestrian','steps'):path.append(l.Buffer(w*.5+.45,5))
previous=json.loads((ROOT/'src/game/partija_entorno_data.js').read_text().split('const partijaGroundData=')[1].strip().rstrip(';'))
prior=union([poly(r[0],r[1:]) for q in previous['features'].values() for r in q]).Buffer(.07,3)
plots=json.loads((ROOT/'data/urban_plots.json').read_text())['plots']
yards=union([poly(r[0],r[1:]) for r in plots if roi.Intersects(poly(r[0],r[1:]))])
mask=union(build).Union(union(motor)).Union(yards).Union(prior)
blue=blue.Difference(mask);border=border.Difference(mask)
paint=paint.Intersection(blue)
paving=union([convert(q) for q in walk]).Difference(mask.Union(blue).Union(border))
parking=union([convert(q) for q in parkingRaw]).Difference(union(build).Union(union(inner)).Union(union(path)).Union(yards).Union(prior).Union(paving.Buffer(.09,3)).Union(blue).Union(border))
crossApron=crossApronRaw.Difference(union(build).Union(union(inner)).Union(yards).Union(prior).Union(paving.Buffer(.09,3)).Union(blue).Union(border).Union(parking))
compact=sand.Intersection(garden).Difference(mask.Union(paving))
plant=garden.Union(verge).Difference(mask.Union(blue).Union(border).Union(paving).Union(compact).Union(parking).Union(crossApron))
def rings(g,minArea=.03):
 out=[]
 for p in members(g):
  if p.GetArea()<minArea:continue
  p=p.SimplifyPreserveTopology(.001)
  if p.GetGeometryName()=='POLYGON':out.append([[[round(x,3),round(z,3)] for x,z,*_ in p.GetGeometryRef(i).GetPoints()[:-1]] for i in range(p.GetGeometryCount())])
 return out
features={'paving':rings(paving),'parking':rings(parking),'crossApron':rings(crossApron),'compact':rings(compact),'plant':rings(plant),'courtBlue':rings(blue),'courtBorder':rings(border),'courtMark':rings(paint,.0001)}
areas={k:round(g.GetArea(),3) for k,g in [('paving',paving),('parking',parking),('crossApron',crossApron),('compact',compact),('plant',plant),('courtBlue',blue),('courtBorder',border),('courtMark',paint)]}
# Only public court geometry used for equipment; no entry or access layout.
res={'curbs':[],'axes':[],'areas':areas,'features':features,'crowns':[[*map(lambda n:round(n,3),loc([u,v])),r] for u,v,r in crowns],
 'crossing':{'bars':[[list(map(lambda n:round(n,3),loc(p))) for p in q] for q in crossBars], 'landings':[[list(map(lambda n:round(n,3),loc(p))) for p in q] for q in crossLandingQuads], 'ends':[loc(crossN),loc(crossS)]},
 'courts':{'football':[list(map(lambda n:round(n,3),loc(q))) for q in fut], 'basketball':[list(map(lambda n:round(n,3),loc(q))) for q in bas]}}
(ROOT/'src/game/santa_marta_data.js').write_text('/* Public Santa Marta sports and municipal garden: derived IGN and OSM. */\nconst santaMartaData='+json.dumps(res,separators=(',',':'))+';\n')
print(areas,{k:len(v) for k,v in features.items()})
