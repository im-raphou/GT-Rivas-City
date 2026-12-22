"""Public street-edge interpretation from IGN PNOA, frame 453380,4468630,453860,4469570, 3px/m.
Street centreline geometry comes from OSM. No named parking bays, traffic rules or new routes.
"""
import json,math,sys
from pathlib import Path
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
def loc(p):return inv.local(453380+p[0]/3,4469570-p[1]/3)
def polygon(q,holes=()):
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
def convert(q):return polygon([loc(p) for p in q])
S,E=inv.load('sector'),inv.load('expansion')
# Segments reviewed visually: nominal asphalt shoulder offsets and pale sidewalk
# strips. Start/end setback is per intersection, not every intermediate OSM vertex.
# A value of 0 means no parking strip on either side.
select=[
 (619,0,3,4.85,4.85),(619,3,5,4.85,4.85),
 (626,0,4,4.85,4.85),(626,4,6,4.85,4.85),
 (627,15,19,4.85,4.85),(627,13,15,4.85,4.85),
 (629,8,10,0,0),(629,10,12,0,0),
 (632,8,10,0,0),(632,10,13,0,0),
 (852,3,5,4.85,4.85),(852,5,8,4.85,4.85),(852,8,12,4.85,4.85),
 (854,0,2,4.85,4.85),(855,0,3,4.85,4.85),(879,0,1,4.85,4.85),
]
review=convert([[8,3],[1429,3],[1429,1130],[8,1130]])
# Offset a polyline with mitered joins; preserve actual intermediate bends.
def trim(q,cut=4.5):
 def head(q):
  q=list(q);remain=cut
  while len(q)>1:
   d=math.dist(q[0],q[1])
   if d<=remain:q.pop(0);remain-=d;continue
   a,b=q[:2];q[0]=[a[i]+(b[i]-a[i])*remain/d for i in range(2)];break
  return q
 return list(reversed(head(list(reversed(head(q))))))
def offset(q,d):
 N=[]
 for a,b in zip(q,q[1:]):
  L=math.dist(a,b);N.append((-(b[1]-a[1])/L,(b[0]-a[0])/L))
 ret=[]
 for i,p in enumerate(q):
  u=N[max(0,i-1)];v=N[min(i,len(N)-1)];w=(u[0]+v[0],u[1]+v[1]);D=1+u[0]*v[0]+u[1]*v[1]
  ret.append([p[0]+w[0]*d/D,p[1]+w[1]*d/D])
 return ret
def strip(q,a,b):return polygon(offset(q,a)+offset(q,b)[::-1])
parking=[];walk=[];curbCandidates=[];axes=[]
for i,lo,hi,left,right in select:
 q,w,k,name,*_=E['r'][i];assert k=='residential' and w==6
 q=trim(q[lo:hi+1])
 if len(q)<2 or line(q).Length()<1:continue
 for side,m in [(-1,left),(1,right)]:
  inner=(m+.14 if m else 3.24);outer=inner+2.10
  if m:parking.append(strip(q,side*2.85,side*m))
  walk.append(strip(q,side*inner,side*outer))
  curbCandidates.append(offset(q,side*(inner+1.02)))
  axes.append({'name':name,'q':q,'side':side,'inner':inner,'outer':outer,'parking':m})
# Existing mapped parallel perimeter walks at the two large blocks.
mapped=[E['r'][1092][0],E['r'][961][0][21:36]]
for q in mapped:walk.append(line(q).Buffer(.85,5))
# More widely paved areas at corners and selected small public verges.
# Tree centres are separately verified against road, yard and walkway masks.
corner=[[[666,345],[696,355],[690,377],[680,391],[662,379],[653,369]],[[780,373],[803,357],[813,381],[794,400],[784,402]],
 [[704,435],[730,431],[746,434],[764,427],[776,442],[762,453],[738,446],[720,450]],
 [[615,250],[638,232],[649,243],[636,260]],[[475,113],[490,100],[505,112],[494,126]]]
plant=[[[686,346],[697,354],[693,364],[681,359]],[[779,406],[792,409],[798,422],[784,416]],
 [[710,436],[722,434],[732,440],[720,447]],[[623,251],[636,242],[641,248],[630,259]]]
# Public crown candidates, visually interpreted from the orthophoto. Size is estimated.
crowns=[
 [603,251,2.4],[630,293,2.2],[674,310,2.5],[712,307,2.8],[765,333,2.3],
 [671,377,2.9],[666,401,3.0],[787,373,3.2],[792,423,2.2],
 [723,442,2.9],[745,452,2.2],[851,497,3.2],
 [1130,18,2.2],[1104,54,2.7],[1128,85,2.0],
 [1171,64,2.0],[1186,43,2.1],[1197,89,2.5],[1176,108,3.5],
 [1248,20,3.3],[1303,53,2.6],[1287,83,2.6],[1257,130,3.8],
 [1168,132,2.7],[1149,149,2.1]
]
# Public sandy square and planted linear strip beside the Hatshepsut/Beguinas
# junction; trace only the visible public surface, not adjacent building patios.
compactRaw=[[[1106,104],[1153,63],[1233,3],[1280,5],[1317,18],[1324,35],[1311,76],[1297,109],[1275,154],[1251,189],[1244,209],[1217,193],[1193,166],[1169,145],[1140,128]]]
plazaBeds=[[[1120,104],[1158,73],[1223,19],[1249,9],[1266,23],[1246,39],[1196,76],[1179,100],[1152,116]],
 [[1273,147],[1283,129],[1297,103],[1307,85],[1308,105],[1295,145],[1281,171],[1268,185]],
 [[1141,126],[1154,116],[1174,131],[1187,146],[1170,149],[1153,141]]]
plant.extend(plazaBeds)

paving=union(walk+[convert(q) for q in corner]).Intersection(review)
asphalt=union(parking).Intersection(review)
raw=paving.Union(asphalt);roi=raw.Buffer(15)
build=[];motor=[];foot=[];cycle=[]
for q,*_ in S['b']+E['b']:
 if len(q)>=3:
  p=polygon(q)
  if roi.Intersects(p):build.append(p.Buffer(.45,4))
for q,w,k,*_ in S['r']+E['r']:
 if len(q)<2:continue
 l=line(q)
 if not roi.Intersects(l):continue
 if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk') or k.endswith('_link'):
  motor.append(l.Buffer(w*.5+.15,5))
 elif k=='cycleway':cycle.append(l.Buffer(w*.5+.15,5))
 elif k in ('footway','path','pedestrian','steps'):foot.append(l.Buffer(w*.5+.12,5))
# Full individual CP geometry is supplied as local anonymous review GeoJSON.
cp=json.loads(Path(sys.argv[1]).read_text())
cpMask=union([ogr.CreateGeometryFromJson(json.dumps(f['geometry'])) for f in cp['features']]).Buffer(.15,3)
# Mask every prior modeled yard ground, even beyond the selected CP region.
prior=json.loads((ROOT/'data/urban_plots.json').read_text())
yard=union([polygon(r[0],r[1:]) for r in prior['plots'] if roi.Intersects(polygon(r[0],r[1:]))]).Buffer(.15,3)
block=union(build).Union(cpMask).Union(yard).Union(union(cycle))
walkBlock=block.Union(union(motor))
paving=paving.Difference(walkBlock)
# Parking covers next to the standard roadway; exact inner strip is refined
# by the mesh's independent inner buffer below.
motorInner=[]
for q,w,k,*_ in S['r']+E['r']:
 if len(q)<2:continue
 l=line(q)
 if roi.Intersects(l) and (k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk') or k.endswith('_link')):
  motorInner.append(l.Buffer(max(.5,w*.5-.17),5))
asphalt=asphalt.Difference(block.Union(union(motorInner)).Union(union(foot)).Union(paving.Buffer(.09,3)))
beds=union([convert(q) for q in plant]).Difference(walkBlock).Difference(asphalt.Buffer(.1,3))
paving=paving.Difference(beds.Buffer(.036,3))
compact=union([convert(q) for q in compactRaw]).Difference(walkBlock).Difference(paving.Buffer(.036,3)).Difference(asphalt.Buffer(.09,3)).Difference(beds.Buffer(.036,3))
# Tiny visible public tree pits are not invented. Trees are only those candidates
# outside road and yard and outside the through-walk corridor.
def rings(g):
 out=[]
 for p in members(g):
  if p.GetArea()<.22:continue
  p=p.SimplifyPreserveTopology(.003)
  if p.GetGeometryName()!='POLYGON':continue
  out.append([[[round(x,3),round(z,3)] for x,z,*_ in p.GetGeometryRef(i).GetPoints()[:-1]] for i in range(p.GetGeometryCount())])
 return out
# Physical curb only when the full width of a 1.64m trace lies in accepted sidewalk.
curbs=[]
for q in curbCandidates+[mapped[0],mapped[1]]:
 chain=[]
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
   if not all(paving.Contains(pt((x-dz*l,z+dx*l))) for x,z in (p,m,r) for l in (-.72,0,.72)):
    flush();continue
   if not chain:chain.extend([p,r])
   elif math.dist(chain[-1],p)<.002:chain.append(r)
   else:flush();chain.extend([p,r])
 flush()
features={k:rings(g) for k,g in [('paving',paving),('plant',beds),('parking',asphalt),('compact',compact)]}
res={'curbs':curbs,'areas':{k:round(g.GetArea(),3) for k,g in [('paving',paving),('plant',beds),('parking',asphalt),('compact',compact)]},'features':features,'axes':axes,'crowns':[[*map(lambda n:round(n,3),loc([u,v])),r] for u,v,r in crowns if not walkBlock.Intersects(pt(loc([u,v])))]}
(ROOT/'src/game/covibar_north_street_data.js').write_text('/* PNOA and OSM street-edge survey. */\nconst covibarNorthStreetData='+json.dumps(res,separators=(',',':'))+';\n')
print(res['areas'],{k:len(v) for k,v in features.items()},'curbs',len(curbs),'crowns',len(res['crowns']))
