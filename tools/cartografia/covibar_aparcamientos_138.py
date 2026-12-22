"""Visually selected parallel-parking strips on IGN PNOA, constrained by mapped roads and walks.
No lane or parking-space count inferred. Geometry only; public road edge treatment.
EPSG 25830: 453390,4468665,453710,4468985, 960px review frame.
"""
import json,math
from pathlib import Path
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
def polygon(q,holes=()):
 g=ogr.Geometry(ogr.wkbPolygon)
 for ring in (q,*holes):
  r=ogr.Geometry(ogr.wkbLinearRing)
  for x,z in ring:r.AddPoint_2D(x,z)
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid() else g.Buffer(0)
def line(q):
 a=ogr.Geometry(ogr.wkbLineString)
 for x,z in q:a.AddPoint_2D(x,z)
 return a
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
S=inv.load('sector'); E=inv.load('expansion')
# Between mapped junction approaches. Outer limits measured visually in the
# orthophoto (roughly 4.7–5.4m from the axis), not an engineering survey.
# Each value gives left/right outer offset, start/end setback in metres.
selections=[
 ('sector',62,2,3,5.25,5.25,3,3),('sector',62,5,6,5.15,5.15,3,3),
 ('sector',103,2,3,5.20,5.20,3,3),('sector',103,7,8,5.20,5.20,3,3),
 ('expansion',807,2,3,5.15,5.15,3,3),('expansion',807,4,5,5.15,5.15,3,3),
 ('sector',63,3,4,5.15,5.15,3,3),('sector',63,7,8,5.10,5.10,3,3),
 ('sector',356,1,2,5.20,5.20,3,3)
]
strips=[];axes=[]
for source,i,a,b,l,r,begin,end in selections:
 q,w,k,name,*_=(S if source=='sector' else E)['r'][i]
 assert k=='residential' and w==6
 A,B=q[a],q[b]; L=math.dist(A,B)
 dx=(B[0]-A[0])/L;dz=(B[1]-A[1])/L
 for side,outer in ((-1,l),(1,r)):
  def at(s,o):return (A[0]+s*dx-side*o*dz,A[1]+s*dz+side*o*dx)
  off=w/2-.17
  # Taper before the corners; the interior strip remains continuous.
  g=polygon([at(begin,off),at(begin+1.5,outer),at(L-end-1.5,outer),at(L-end,off)])
  strips.append(g);axes.append({'name':name,'source':source,'index':i,'side':side,'q':[[round(x,3),round(z,3)] for x,z in [A,B]],'outer':outer,'setbacks':[begin,end]})
raw=union(strips);roi=raw.Buffer(12)
hard=[];foot=[];build=[]
for q,w,k,*_ in S['r']+E['r']:
 if len(q)<2:continue
 L=line(q)
 if not roi.Intersects(L):continue
 if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','motorway_link','primary_link','secondary_link','tertiary_link'):
  hard.append(L.Buffer(max(.5,w*.5-.17),6))
 elif k in ('footway','path','pedestrian','steps','cycleway'):
  foot.append(L.Buffer(w*.5+.12,6))
for q,*_ in S['b']+E['b']:
 if len(q)>=3:
  p=polygon(q)
  if roi.Intersects(p):build.append(p.Buffer(.55,4))
prior=json.loads((ROOT/'src/game/covibar_entorno_data.js').read_text().split('const covibarEntornoData=')[1].strip().rstrip(';'))
prior_mask=union([polygon(r[0],r[1:]) for q in prior['features'].values() for r in q]).Buffer(.07,4)
mask=union(hard).Union(union(foot)).Union(union(build)).Union(prior_mask)
paving=raw.Difference(mask)
out=[]
for g in members(paving):
 if g.GetArea()<1:continue
 g=g.SimplifyPreserveTopology(.004)
 if g.GetGeometryName()!='POLYGON':continue
 out.append([[[round(x,3),round(z,3)] for x,z,*_ in g.GetGeometryRef(j).GetPoints()[:-1]] for j in range(g.GetGeometryCount())])
data={'sourceArea':round(paving.GetArea(),3),'strips':out,'axes':axes}
(ROOT/'src/game/covibar_aparcamiento_data.js').write_text('/* PNOA and stored OSM road edges. */\nconst covibarParkingData='+json.dumps(data,separators=(',',':'))+';\n')
print(data['sourceArea'],len(out),len(axes))
