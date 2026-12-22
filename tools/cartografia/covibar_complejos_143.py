"""Covibar central courtyard blocks: fit anonymous DGC BuildingParts to
existing OSM outlines, with independently traced PNOA courtyard surfaces.
No imagery, cadastral identifiers, private access or legal boundary claims.
Usage: /usr/bin/python3 tools/cartografia/covibar_complejos_143.py BU.zip ortho.jpg
"""
import sys,json,zipfile,math,csv
from xml.etree import ElementTree as ET
from pathlib import Path
from osgeo import ogr
from PIL import Image
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
ids={'19332969':'grafito','1262898964':'grafito','1262898965':'grafito','1262898966':'grafito','1262898967':'claro','1426690401':'grafito','1426690402':'grafito','1426690404':'claro'}
E,N,ex,nx,ez,nz=inv.relief['georef']
def uv(p):return inv.local(453380+(p[0]+180)/3,4469570-(p[1]+450)/3)
def poly(q,holes=[]):
 g=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  r=ogr.Geometry(ogr.wkbLinearRing)
  for x,y in xy:r.AddPoint_2D(x,y)
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid() else g.Buffer(0)
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryName() in ('MULTIPOLYGON','GEOMETRYCOLLECTION'):
  for j in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(j))
def rings(g):return [[[round(x,5),round(z,5)] for x,z,*_ in g.GetGeometryRef(j).GetPoints()[:-1]] for j in range(g.GetGeometryCount())]
def merge(gs):
 out=None
 for g in gs:out=g.Clone() if out is None else out.Union(g)
 return out
def lineLen(g):
 if g.GetGeometryName() in ('LINESTRING','LINEARRING','MULTILINESTRING'):return g.Length()
 if g.GetGeometryName()=='GEOMETRYCOLLECTION':return sum(lineLen(g.GetGeometryRef(j)) for j in range(g.GetGeometryCount()))
 return 0
rows=[r for r in inv.load('expansion')['b'] if r[3] in ids]
assert len(rows)==len(ids)
box=merge([poly(r[0]) for r in rows]).GetEnvelope()
parts=[]
with zipfile.ZipFile(sys.argv[1]) as z:
 with z.open(next(n for n in z.namelist() if 'buildingpart.gml' in n.lower())) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    nf=o.findtext('.//{*}numberOfFloorsAboveGround','0');pl=o.find('.//{*}exterior/{*}LinearRing/{*}posList')
    if nf.isdigit() and 0<int(nf)<=12 and pl is not None and pl.text:
     vv=list(map(float,pl.text.split()));ps=list(zip(vv[::2],vv[1::2]))
     if len(ps)>=4 and any(453435<=e<=453750 and 4469175<=n<=4469420 for e,n in ps):
      holes=[]
      for h in o.findall('.//{*}interior/{*}LinearRing/{*}posList'):
       v=list(map(float,h.text.split()));holes.append([inv.local(e,n) for e,n in zip(v[::2],v[1::2])])
      p=poly([inv.local(e,n) for e,n in ps],holes)
      if p.GetArea()>.20:parts.append((p,int(nf)))
    o.clear()
   elif k=='featureMember':o.clear()
out={};audit=[]
for q,h,k,i,profile,floors,*_ in rows:
 p=poly(q);area=p.GetArea(); by={}
 for g,n in parts:
  if not p.Intersects(g):continue
  sec=p.Intersection(g)
  if sec.GetArea()>.12:by[n]=sec if n not in by else by[n].Union(sec)
 u=merge(by.values());coverage=u.GetArea()/area;overlap=sum(g.GetArea() for g in by.values())/area-coverage
 assert coverage>=(.90 if i=='19332969' else .95) and overlap<.004,(i,coverage,overlap)
 used=None;clean={}
 for n,g in sorted(by.items(),reverse=True):
  if used is not None:g=g.Difference(used)
  keep=[v for v in members(g) if v.GetArea()>=.55]
  if not keep:continue
  g=merge(keep);clean[n]=g;used=g if used is None else used.Union(g)
 # Preserve original game outline. Small perspective-displaced roof edge
 # slivers go to the level sharing the longest boundary, not treated as new
 # measured geometry. Western fit deliberately discloses 90% direct coverage.
 for gap in members(p.Difference(used)):
  if gap.GetArea()<1e-8:continue
  _,_,n=max((sum(lineLen(gap.Boundary().Intersection(a.Boundary())) for a in members(g)),-gap.Distance(g),n) for n,g in clean.items())
  clean[n]=clean[n].Union(gap)
 allParts=[]
 for n,g in sorted(clean.items()):
  for f in members(g):
   f=f.SimplifyPreserveTopology(.00035)
   if f.GetArea()<.002:continue
   rr=rings(f);v=poly(rr[0],rr[1:])
   if not v.IsValid() or abs(v.GetArea()-f.GetArea())>.015:raise ValueError((i,n,'invalid'))
   for vv in members(v):
    if vv.GetArea()<.002:continue
    rr=rings(vv);allParts.append((n,rr,vv.Clone()))
 union=merge([a[2] for a in allParts]);err=p.SymmetricDifference(union).GetArea();shared=sum(a[2].GetArea() for a in allParts)-union.GetArea()
 assert err<.12 and shared<.03,(i,err,shared)
 out[i]={'tone':ids[i],'group':'oeste' if i=='19332969' else 'este','parts':[[n,r] for n,r,_ in allParts]}
 audit.append(dict(id=i,area=round(area,3),coverage=round(coverage,6),overlap=round(overlap,6),floors=sorted(clean),parts=len(allParts),difference=round(err,5),shared=round(shared,5)))
 print(audit[-1])
# Local public reference orthophoto, crop 180,450,920x700 at 3px/m.
assert Image.open(sys.argv[2]).size==(1440,2820)
# outlines traced on the visible surface; no access rights are inferred.
west=[[129,383],[302,252],[396,397],[421,421],[271,525],[246,516],[172,445]]
east=[[408,237],[404,211],[439,168],[462,115],[588,81],[654,168],[717,237],[667,278],[585,332],[552,403],[494,324]]
# East courtyard is broader: separate paving near upper pool, green in
# lower terraces. Keep actual roof edges unmoved by clipping all footprints.
westGreen=[[[170,376],[241,323],[278,383],[210,433]],[[206,321],[250,285],[273,315],[235,345]],[[268,278],[292,263],[315,299],[288,318]],[[231,444],[277,413],[306,447],[261,474]]]
eastGreen=[[[533,183],[590,146],[652,237],[598,275],[555,242]],[[457,273],[503,238],[548,293],[588,349],[548,397]]]
water=[[[256,387],[297,354],[317,380],[277,411]],[[509,161],[548,133],[564,153],[528,178]],[[513,311],[535,295],[553,324],[533,343]]]
# West pool actually extends along the NW-SE axis; trace visible blue edge.
water[0]=[[253,383],[304,347],[321,371],[270,407]]
# Define paving as court perimeter; grass and pool subtract from base, not overlays.
def gp(v):return poly([uv(p) for p in v])
raw=merge([gp(west),gp(east)])
pools=merge([gp(q) for q in water])
# Pale pool copings and existing garden paths visible in the orthophoto.
# Widths are model estimates, not measured construction drawings.
rim=pools.Buffer(.85,1).Difference(pools)
def walk(q,width):
 g=ogr.Geometry(ogr.wkbLineString)
 for p in q:g.AddPoint_2D(*uv(p))
 return g.Buffer(width/2,4)
paths=merge([walk([[177,379],[211,423],[234,409]],1.25),
 walk([[587,155],[601,180],[599,207],[590,228],[582,247],[593,267]],2.2),
 walk([[556,237],[581,228],[608,224],[635,228]],1.4)])
green=merge([gp(q) for q in westGreen+eastGreen]).Difference(pools.Union(rim).Union(paths))
# include each pool only if visible and within courtyard bounds; reject
# local footprints with a 0.52m body clearance and nearby old mapped surfaces.
assert all(raw.Buffer(.5).Contains(gp(q)) for q in water)
l,r,t,b=raw.GetEnvelope();obs=[]
for q,*_ in inv.load('expansion')['b']+inv.load('sector')['b']:
 if max(x for x,z in q)<l-2 or min(x for x,z in q)>r+2 or max(z for x,z in q)<t-2 or min(z for x,z in q)>b+2:continue
 obs.append(poly(q).Buffer(.53,4))
for f in ['src/game/covibar_entorno_data.js','src/game/covibar_north_street_data.js','src/game/covibar_aparcamiento_data.js']:
 s=(ROOT/f).read_text();data=json.loads(s[s.index('=')+1:s.rindex(';')])
 if 'features' not in data:continue
 for arr in data['features'].values():
  for rr in arr:
   p=poly(rr[0],rr[1:])
   if p.Intersects(raw):obs.append(p.Buffer(.04))
mask=merge(obs)
accepted=raw.Difference(mask) if mask else raw
features={}
for k,g in [('water',pools.Intersection(accepted)),('rim',rim.Intersection(accepted)),('plant',green.Intersection(accepted)),('paving',accepted.Difference(pools.Union(rim).Union(green)))]:
 features[k]=[rings(p) for p in members(g) if p.GetArea()>.15]
 print(k,sum(poly(rr[0],rr[1:]).GetArea() for rr in features[k]),'pieces',len(features[k]))
assert len(features['water'])==3
# Crown centres approximate; runtime blocks any existing trees or paths.
crowns=[[*uv(p),r/3] for p,r in [([242,426],12),([263,442],10),([277,435],9),([574,219],11),([605,232],9),([627,223],10),([567,267],8),([514,284],9),([558,362],10)]]
data={'features':features,'axes':[],'curbs':[],'crowns':[[round(v,5) for v in p] for p in crowns]}
(ROOT/'src/places/covibar_complejos_data.js').write_text('/* DGC fitted anonymous volumes and PNOA visually traced shared grounds. */\nconst covibarComplexData='+json.dumps(out,separators=(',',':'),sort_keys=True)+';\nconst covibarComplexGroundData='+json.dumps(data,separators=(',',':'),sort_keys=True)+';\n')
(ROOT/'inventario/COVIBAR-COMPLEJOS-v143.json').write_text(json.dumps(audit,indent=2)+'\n')
