"""Roof family guide for Castaños/Catalpas/Azahar/Aloe. Run with GDAL Python.

The long forms and shared walls are observed in IGN PNOA, and cross-checked
against the OSM polygon pair. Derive orientation and relative roof planes
from that shared geometry; metric ridge heights are estimates, not a survey.
"""
import json,sys,math,zipfile
from pathlib import Path
from collections import defaultdict, Counter
from xml.etree import ElementTree as ET
from osgeo import ogr
import inventario_fachadas as inv
root=Path(__file__).resolve().parents[2]
build=inv.load('sector')['b']
blocks=[
 ('catalpas',[(i,i+1) for i in range(5132,5142,2)],'graphite'),
 ('castanos-oeste',[(i,i+1) for i in range(5118,5128,2)],'sand'),
 ('castanos-este',[(5186,5187),(5188,5189),(5192,5193),(5194,5195)],'sand'),
 ('azahar-oeste',[(i,i+1) for i in range(5170,5180,2)],'warmgray'),
 ('azahar-aloe',[(i,i+1) for i in range(4162,4174,2)],'terracotta'),
]
def poly(q):
 r=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in q:r.AddPoint_2D(x,z)
 r.CloseRings()
 g=ogr.Geometry(ogr.wkbPolygon);g.AddGeometry(r)
 return g if g.IsValid() else g.Buffer(0)
selected={n:poly(build[n][0]) for _,ls,_ in blocks for ids in ls for n in ids}
span=[min(g.GetEnvelope()[0] for g in selected.values()),max(g.GetEnvelope()[1] for g in selected.values()),
      min(g.GetEnvelope()[2] for g in selected.values()),max(g.GetEnvelope()[3] for g in selected.values())]
evidence=defaultdict(dict)
with zipfile.ZipFile(sys.argv[1]) as z:
 with z.open(next(n for n in z.namelist() if 'buildingpart.gml' in n.lower())) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    nf=o.findtext('.//{*}numberOfFloorsAboveGround','0')
    pl=o.find('.//{*}exterior/{*}LinearRing/{*}posList')
    if nf.isdigit() and 0<int(nf)<=3 and pl is not None and pl.text:
     vv=list(map(float,pl.text.split())); pts=list(zip(vv[::2],vv[1::2]))
     if len(pts)>=4 and all(446000<E<462000 and 4459000<N<4475000 for E,N in pts):
      local=[inv.local(e,n) for e,n in pts]
      if all(x<span[0]-20 or x>span[1]+20 or t<span[2]-20 or t>span[3]+20 for x,t in local):
       o.clear();continue
      pg=poly(local);lev=int(nf)
      for j,out in selected.items():
       if not out.Intersects(pg):continue
       s=out.Intersection(pg)
       if s.GetArea()>.08:evidence[j][lev]=s if lev not in evidence[j] else evidence[j][lev].Union(s)
    o.clear()
   elif k=='featureMember':o.clear()
# Both houses must carry the same dominant admissible level count. Non-uniform
# plots revert to the pre-existing metric eaves, instead of claiming floor counts.
mass={}
for j,g in selected.items():
 mass[j]=sorted(((lev,coords.GetArea()/g.GetArea()) for lev,coords in evidence[j].items()),key=lambda t:-t[1])
data={};audit=[]
for family,pairs,tone in blocks:
 for k,l in pairs:
  u,v=build[k],build[l];Q,W=u[0],v[0]
  if u[4]!='house' or v[4]!='house':continue
  edge=lambda a,b:tuple(sorted((tuple(a),tuple(b))))
  side=lambda q:{edge(a,b) for a,b in zip(q,q[1:]+q[:1])}
  shared=sorted(side(Q)&side(W),key=lambda q:-math.dist(*q))
  if not shared or math.dist(*shared[0])<3:continue
  A,B=shared[0];L=math.dist(A,B)
  front=(B[1]-A[1])/L,-(B[0]-A[0])/L
  own=front[0]*A[0]+front[1]*A[1]
  sides=[all(front[0]*x+front[1]*z<=own+.08 for x,z in side) for side in [Q,W]]
  if sides[0]==sides[1]:continue
  # The observed shared edge is perpendicular to the long ridge in these rows.
  # Use a common datum/roof for the two original wall envelopes, not one collider.
  allq=Q+W
  S=[p[0]*front[0]+p[1]*front[1] for p in allq]
  T=[-p[0]*front[1]+p[1]*front[0] for p in allq]
  lo,hi,low,high=min(S),max(S),min(T),max(T)
  width=high-low
  if not 6.5<width<28 or not 11.5<hi-lo<32:continue
  er=round((u[1]+v[1])*.5,3);levels=0
  if all(mass[j] and mass[j][0][1]>=.93 and (len(mass[j])<2 or mass[j][1][1]<.05) for j in [k,l]) and mass[k][0][0]==mass[l][0][0]:
   levels=mass[k][0][0]
   er=round(levels*2.78+.48,3)
  # Roof proportions and palette represent visible morphology, not measured elevation.
  rise=round(min(1.95,max(.89,width*(.132 if tone=='terracotta' else .115))),3)
  end=round(min((hi-lo)*.26,width*(.25 if tone=='terracotta' else .18)),3)
  param=[family,tone,[round(x,9) for x in front],[round(x,6) for x in [lo,hi,low,high]],er,rise,end,levels,[u[3],v[3]]]
  for j in [k,l]:data[build[j][3]]=param
  audit.append([family,k,l,[[(n,round(f,4)) for n,f in mass[j]] for j in [k,l]],levels])
(root/'src/places/pareados_sur_data.js').write_text('/* Shared roof envelopes based on PNOA and matching OSM walls. */\nconst pareadosSurData='+json.dumps(data,separators=(',',':'),sort_keys=True)+';\n')
(root/'inventario/PAREADOS-SUR-v107.json').write_text(json.dumps({'columns':['family','osmRowIndexA','osmRowIndexB','catastroFloorCoverage','pairedDominantFloors'],'pairs':audit},indent=2)+'\n')
print('pairs',len(audit),'houses',len(data),'families',Counter(a[0] for a in audit),'cadastre',Counter(a[-1] for a in audit))
