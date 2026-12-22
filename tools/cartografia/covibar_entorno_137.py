"""IGN PNOA visual interpretation for the four courtyard groups of Toledo/Provincias.
Coordinates in the 960px review frame (EPSG:25830 bbox 453390,4468665,453710,4468985).
No photographic texture, property identifiers or inferred access. OSM path buffers are
render treatments only; do not alter the routing graph or legal parcel limits.
"""
import json,math
from pathlib import Path
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
def loc(p):return inv.local(453390+p[0]/3,4468985-p[1]/3)
def polygon(q):
 r=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in q:r.AddPoint_2D(x,z)
 r.CloseRings()
 a=ogr.Geometry(ogr.wkbPolygon);a.AddGeometry(r)
 return a if a.IsValid() else a.Buffer(0)
def line(q):
 a=ogr.Geometry(ogr.wkbLineString)
 for x,z in q:a.AddPoint_2D(x,z)
 return a
def union(gs):
 a=ogr.Geometry(ogr.wkbMultiPolygon)
 for g in gs:
  for p in members(g):a.AddGeometry(p)
 return a.UnionCascaded()
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryName() in ('MULTIPOLYGON','GEOMETRYCOLLECTION'):
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def convert(q):return polygon([loc(p) for p in q])
# Four visually open spaces. These are surface perimeters, NOT legal plots.
courts=[
 [[442,229],[485,202],[522,187],[541,206],[565,233],[590,263],[617,276],[645,253],[658,267],[634,297],[599,321],[565,340],[539,329],[514,303],[484,271],[460,250]],
 [[195,370],[238,342],[269,365],[306,396],[336,404],[359,444],[376,460],[352,482],[325,498],[283,459],[247,420],[217,397]],
 [[435,747],[572,620],[600,610],[613,635],[586,666],[484,786],[460,803],[444,784]],
 [[660,515],[690,478],[715,467],[738,446],[760,451],[785,480],[810,502],[786,531],[760,528],[723,554],[689,581],[660,554]]
]
# Planted beds and scrub strips; summer PNOA shows soil rather than continuous lawns.
beds=[
 [[441,234],[456,214],[483,211],[497,222],[485,237],[471,245],[455,243]],
 [[473,250],[491,255],[512,283],[532,307],[567,335],[545,331],[521,310],[506,291]],
 [[525,190],[551,215],[565,236],[545,229],[531,215]],
 [[609,298],[636,269],[652,269],[634,296],[609,314],[575,334],[587,321]],
 [[211,375],[237,350],[267,365],[293,389],[280,396],[258,381],[233,380]],
 [[238,409],[254,410],[280,436],[306,457],[318,476],[306,480],[282,459],[263,439]],
 [[326,414],[345,424],[363,457],[350,477],[331,463],[328,447]],
 [[452,749],[472,726],[488,720],[505,709],[518,708],[499,732],[482,748],[469,774]],
 [[489,695],[511,670],[535,654],[552,644],[563,650],[544,672],[517,695]],
 [[563,631],[586,613],[598,616],[602,631],[585,646]],
 [[666,516],[688,499],[706,507],[712,522],[691,552],[681,563],[667,547]],
 [[741,456],[765,455],[782,476],[774,490],[756,483],[737,483],[726,472]],
 [[744,501],[759,489],[784,494],[801,504],[785,524],[762,526],[750,518]]
]
# Two visible sandy internal routes in the last courtyard are surface only, no route creation.
visible_paths=[
 [[666,515],[687,495],[710,496],[726,485],[742,477],[753,480],[728,491],[717,503],[690,504],[668,522]],
 [[726,485],[734,492],[741,506],[758,524],[752,528],[735,511],[724,495],[716,504],[711,498]],
]
S=inv.load('sector'); E=inv.load('expansion')
selected=[('sector',i) for i in (761,769,770,771,773,774,1072)]+[('expansion',1003)]
# Keep mapped source endpoints, 1.7m nominal mapped width.
axes=[]
for source,i in selected:
 row=(S if source=='sector' else E)['r'][i]
 assert row[2]=='footway'
 axes.append({'source':source,'index':i,'q':row[0],'width':row[1]})
roi=union([convert(p) for p in courts]+[line(a['q']).Buffer(a['width']/2,5) for a in axes]).Buffer(12)
bld=[]
for q,*_ in S['b']+E['b']:
 if len(q)<3:continue
 if not roi.Intersects(polygon(q)):continue
 bld.append(polygon(q).Buffer(.53,3))
build=union(bld)
hard=[];otherwalk=[];stair=[]
selected_q={tuple(map(tuple,a['q'])) for a in axes}
motor={'motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','cycleway','trunk'}
for q,w,k,*_ in S['r']+E['r']:
 if len(q)<2:continue
 L=line(q)
 if not roi.Intersects(L):continue
 if k in motor:hard.append(L.Buffer(w*.5+.20,5))
 elif k in ('footway','path','pedestrian','steps') and tuple(map(tuple,q)) not in selected_q:
  otherwalk.append(L.Buffer(w*.5+.12,5))
  if k=='steps':stair.append(L.Buffer(w*.5+.15,5))
road=union(hard);other=union(otherwalk);blocked=build.Union(road)
paving=union([line(a['q']).Buffer(a['width']/2,6) for a in axes]).Difference(blocked).Difference(union(stair))
court=union([convert(p) for p in courts]).Difference(blocked).Difference(other).Difference(paving.Buffer(.036,4))
sandwalk=union([convert(p) for p in visible_paths]).Intersection(court)
plant=union([convert(p) for p in beds]).Intersection(court).Difference(sandwalk.Buffer(.036,4))
compact=court.Difference(plant.Buffer(.036,4)).Difference(sandwalk.Buffer(.036,4))
def rings(g):
 out=[]
 for p in members(g):
  if p.GetArea()<.22:continue
  p=p.SimplifyPreserveTopology(.003)
  if p.GetGeometryName()!='POLYGON':continue
  out.append([[[round(x,3),round(z,3)] for x,z,*_ in p.GetGeometryRef(i).GetPoints()[:-1]] for i in range(p.GetGeometryCount())])
 return out
# distinct crown centres read visually, sizes approximate (radius metres). No new private paths.
crowns=[
[463,217,3.8],[487,226,4.0],[515,224,4.6],[533,234,3.5],[450,247,3.1],[470,254,3.5],[489,272,2.4],[510,290,2.5],[526,306,2.5],[551,323,3.6],[568,332,4.5],[637,282,5.0],[647,287,4.0],[572,265,2.6],[594,294,3.1],
[237,363,3.7],[253,376,5.0],[277,381,4.2],[289,387,3.9],[319,403,4.0],[332,417,4.3],[347,446,4.4],[347,466,4.2],[313,478,3.5],[300,465,3.1],[281,446,2.6],[258,427,3.7],[240,412,3.4],
[452,749,3.5],[468,735,4.2],[476,745,3.7],[491,731,3.6],[516,694,4.4],[532,670,3.7],[545,650,3.5],[570,635,2.5],[591,624,2.2],[598,646,3.1],[485,773,3.8],[457,783,3.6],
[676,530,4.5],[686,547,4.2],[698,525,4.7],[714,512,3.3],[728,463,4.8],[747,466,3.7],[768,484,4.8],[783,501,4.0],[770,515,4.0]
]
features={k:rings(g) for k,g in [('paving',paving),('compact',compact),('plant',plant),('sandwalk',sandwalk)]}
# Only the four perimeter routes are curb-height walks. Build conservative
# contiguous spans whose full width is in the accepted mapped paving mask.
curbs=[]
def pt(x,z):
 p=ogr.Geometry(ogr.wkbPoint);p.AddPoint_2D(x,z);return p
for a in axes:
 if a['index'] not in (761,774,1072,1003):continue
 q=a['q'];chain=[]
 def flush():
  if len(chain)>1:curbs.append([[round(x,3),round(z,3)] for x,z,*_ in line(chain).Simplify(.004).GetPoints()])
  chain.clear()
 for A,B in zip(q,q[1:]):
  L=math.dist(A,B)
  if L<.02:continue
  dx=(B[0]-A[0])/L;dz=(B[1]-A[1])/L;N=math.ceil(L/.75)
  def at(t):return (A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t)
  for j in range(N):
   p,r=at(j/N),at((j+1)/N);m=at((j+.5)/N)
   if not all(paving.Contains(pt(x-dz*l,z+dx*l)) for x,z in (p,m,r) for l in (-.72,0,.72)):
    flush();continue
   if not chain:chain.extend([p,r])
   elif math.dist(chain[-1],p)<.002:chain.append(r)
   else:flush();chain.extend([p,r])
 flush()
res={'curbs':curbs,'areas':{k:round(g.GetArea(),3) for k,g in [('paving',paving),('compact',compact),('plant',plant),('sandwalk',sandwalk)]},'features':features,'axes':axes,'crowns':[[*map(lambda n:round(n,3),loc([u,v])),r] for u,v,r in crowns]}
(ROOT/'src/game/covibar_entorno_data.js').write_text('/* PNOA surface interpretation, OSM mapped paths. */\nconst covibarEntornoData='+json.dumps(res,separators=(',',':'))+';\n')
print(res['areas'],{k:len(v) for k,v in features.items()},len(crowns))
