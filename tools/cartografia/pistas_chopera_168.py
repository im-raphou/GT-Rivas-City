"""Pigment geometry of three outdoor sport surfaces in PNOA, crop 454380,4468580,454500,4468700, 720x720.
No inference of access, ownership, equipment or interior spaces."""
import json,math
from pathlib import Path
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
def loc(p):return inv.local(454380+p[0]/6,4468700-p[1]/6)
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
def conv(q):return poly([loc(p) for p in q])
# Blue courts longitudinal direction from upper short end to lower short end.
c1=[(281,365),(359,320),(445,467),(367,512)]
c2=[(401,298),(482,252),(568,397),(487,445)]
g1=[(378,529),(572,417),(635,531),(439,645)]
outer1=[(259,360),(489,232),(586,404),(366,533)]
outer2=[(366,533),(586,404),(654,535),(438,659)]
def at(q,u,v):
 a,b,c,d=q
 return ((1-v)*((1-u)*a[0]+u*b[0])+v*((1-u)*d[0]+u*c[0]),
         (1-v)*((1-u)*a[1]+u*b[1])+v*((1-u)*d[1]+u*c[1]))
def circle(q,u,v,rx,ry):
 return conv([at(q,u+rx*math.cos(2*math.pi*j/64),v+ry*math.sin(2*math.pi*j/64))for j in range(64)])
def half(q,u,v,rx,ry,lo,hi):
 return conv([at(q,u+rx*math.cos(lo+(hi-lo)*j/40),v+ry*math.sin(lo+(hi-lo)*j/40))for j in range(41)])
def qrect(q,u,v,U,V):
 return conv([at(q,u,v),at(q,U,v),at(q,U,V),at(q,u,V)])
blue=union([conv(c1),conv(c2)])
green=conv(g1)
outer=union([conv(outer1),conv(outer2)])
# Visible faded yellow areas: two yellow key zones and centre circle
# on each blue court; semicircular areas and circle on the green court.
yellow=[]
for c in [c1,c2]:
 yellow.extend([qrect(c,.27,.005,.73,.19),half(c,.5,.19,.23,.09,0,math.pi),
 qrect(c,.27,.80,.73,.995),half(c,.5,.80,.23,.09,math.pi,2*math.pi),circle(c,.5,.5,.125,.065)])
# Green surface's long axis follows u, not v.
yellow.extend([half(g1,.01,.5,.20,.43,-math.pi/2,math.pi/2),half(g1,.99,.5,.20,.43,math.pi/2,3*math.pi/2),circle(g1,.5,.5,.086,.14)])
y=union(yellow).Intersection(blue.Union(green))
# Only observed general paint (perimeters, central lines and arcs),
# not a specification of regulation dimensions.
strokes=[]
def stroke(q,p,w=.09):strokes.append(line([loc(at(q,*a)) for a in p]).Buffer(w/2,4))
def arc(q,u,v,rx,ry,lo,hi,w=.09):
 stroke(q,[(u+rx*math.cos(lo+(hi-lo)*j/48),v+ry*math.sin(lo+(hi-lo)*j/48))for j in range(49)],w)
for q in [c1,c2]:
 stroke(q,[(.025,.015),(.975,.015),(.975,.985),(.025,.985),(.025,.015)])
 stroke(q,[(.025,.5),(.975,.5)])
 arc(q,.5,.04,.45,.26,0,math.pi)
 arc(q,.5,.96,.45,.26,math.pi,2*math.pi)
stroke(g1,[(.02,.024),(.98,.024),(.98,.976),(.02,.976),(.02,.024)])
stroke(g1,[(.5,.024),(.5,.976)])
paint=union(strokes).Intersection(blue.Union(green))
S,E=inv.load('sector'),inv.load('expansion');roi=outer.Buffer(2)
mask=[]
for q,*_ in S['b']+E['b']:
 if len(q)>=3:
  p=poly(q)
  if roi.Intersects(p):mask.append(p.Buffer(.40,4))
for q,w,k,*_ in S['r']+E['r']:
 if len(q)<2:continue
 a=line(q)
 if not roi.Intersects(a):continue
 if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway') or k.endswith('_link'):
  mask.append(a.Buffer(w*.5+.35,4))
plots=inv.load('urban_plots')['plots']
for r in plots:
 p=poly(r[0],r[1:])
 if roi.Intersects(p):mask.append(p.Buffer(.05,3))
for file,name in [('covibar_entorno_data.js','covibarEntornoData'),('covibar_north_street_data.js','covibarNorthStreetData'),('covibar_complejos_data.js','covibarComplexGroundData'),('partija_entorno_data.js','partijaGroundData'),('clarin_entorno_data.js','clarinGroundData'),('santa_marta_data.js','santaMartaData'),('oeste_verde_data.js','westGreenData')]:
 for direct in ('src/game','src/places'):
  p=ROOT/direct/file
  if p.is_file() and f'const {name}=' in p.read_text():
   v=json.JSONDecoder().raw_decode(p.read_text().split(f'const {name}=',1)[1])[0]
   groups=v.values() if name=='westGreenData' else [v]
   for g in groups:
    for rows in g.get('features',{}).values():
     for r in rows:
      a=poly(r[0],r[1:])
      if roi.Intersects(a):mask.append(a.Buffer(.10,3))
   break
M=union(mask)
blue=blue.Difference(M);green=green.Difference(M);y=y.Difference(M)
red=outer.Difference(M).Difference(blue.Union(green))
paint=paint.Intersection(union([blue.Difference(y).Buffer(-.045,3),green.Difference(y).Buffer(-.045,3),y.Buffer(-.045,3)]))
def serial(g,minarea=.01):
 result=[]
 for p in members(g):
  if p.GetArea()<minarea:continue
  p=p.SimplifyPreserveTopology(.001)
  if p.GetGeometryName()=='POLYGON':result.append([[[round(x,3),round(z,3)]for x,z,*_ in p.GetGeometryRef(i).GetPoints()[:-1]]for i in range(p.GetGeometryCount())])
 return result
features={'paving':[],'compact':[],'plant':[],'courtBlue':serial(blue.Difference(y)),'courtGreen':serial(green.Difference(y)),'courtYellow':serial(y),'courtBorder':serial(red),'courtMark':serial(paint,.003)}
data={'curbs':[],'axes':[],'features':features,'crowns':[],'areas':{k:round(sum(poly(r[0],r[1:]).GetArea()for r in v),3)for k,v in features.items()},'courts':[[list(loc(p))for p in q]for q in [c1,c2,g1]]}
(ROOT/'src/game/chopera_courts_data.js').write_text('/* Visible PNOA exterior sport pigments, approximate. */\nconst choperaCourtData='+json.dumps(data,separators=(',',':'))+';\n')
print(data['areas'])
