"""Find open residential courtyards in DGC Building geometry (not addresses).
Match to existing OSM game mass. Keep existing collision outline, no access.
Review every candidate against orthophoto; persist approved ones only.
"""
import json,sys,zipfile,math,re
from pathlib import Path
from collections import defaultdict,Counter
from xml.etree import ElementTree as ET
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for ring in [q,*holes]:
  g=ogr.Geometry(ogr.wkbLinearRing)
  for a,b in ring:g.AddPoint_2D(a,b)
  g.CloseRings();p.AddGeometry(g)
 return p
def cell(g):
 l,r,t,b=g.GetEnvelope()
 return [(x,z) for x in range(math.floor(l/60),math.floor(r/60)+1) for z in range(math.floor(t/60),math.floor(b/60)+1)]
def rings(g):
 return [[[round(x,3),round(z,3)] for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]] for i in range(g.GetGeometryCount())]
def parts(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryName() in ('MULTIPOLYGON','GEOMETRYCOLLECTION'):
  for i in range(g.GetGeometryCount()):yield from parts(g.GetGeometryRef(i))
rows=inv.load('expansion')['b'];allrows=inv.load('sector')['b']+rows
counts=Counter(r[3] for r in allrows)
rowids={r[3] for r in rows}
existing=set()
for path in (ROOT/'src/places').glob('*.js'):
 if path.name in ('plantas_altas_data.js','patios_dgc_data.js','alturas_residenciales_data.js','alturas_sur_data.js'):continue
 existing.update(re.findall(r'["\']([0-9]{6,})["\']',path.read_text()))
# Existing specific stepped mass sections must not be overwritten. For
# tone-only entries, preserve the original color but use the courtyard.
for fn,var in [('alturas_residenciales_data.js','residentialTierData'),('alturas_sur_data.js','residentialSouthData')]:
 s=(ROOT/'src/places'/fn).read_text();v=json.JSONDecoder().raw_decode(s.split('const '+var+'=')[1])[0]
 existing.update(k for k,o in v.items() if o.get('parts'))
# generic building geometry only
grid=defaultdict(list);massgrid=defaultdict(list);buildings=[]
for q,h,k,i,profile,floors,*_ in allrows:
 if len(q)<3:continue
 p=poly(q)
 if not p.IsValid():continue
 j=len(buildings);buildings.append((p,i,profile))
 for c in cell(p):massgrid[c].append(j)
 if profile not in ('house','apartments') or counts[i]!=1 or i in existing or k or p.GetArea()<100:continue
 # ensure this is from expansion, not core rows
 if i not in rowids:continue
 for c in cell(p):grid[c].append((i,p,h,floors,profile))
out={};reasons=Counter()
with zipfile.ZipFile(sys.argv[1]) as z:
 with z.open(next(n for n in z.namelist() if n.endswith('building.gml'))) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    g=o.find('./{*}geometry')
    if g is None:o.clear();continue
    for patch in g.findall('.//{*}PolygonPatch'):
     inter=patch.findall('./{*}interior/{*}LinearRing/{*}posList')
     if not inter:continue
     ext=patch.find('./{*}exterior/{*}LinearRing/{*}posList')
     if ext is None or not ext.text:continue
     def local(e):
      a=list(map(float,e.text.split()));return [inv.local(x,y) for x,y in zip(a[::2],a[1::2])][:-1]
     outer=poly(local(ext))
     if not outer.IsValid() or outer.GetArea()<100:continue
     ids={}
     for c in cell(outer):
      for i,p,h,f,profile in grid.get(c,[]):ids[i]=(p,h,f,profile)
     for i,(p,h,f,profile) in ids.items():
      if not p.Intersects(outer):continue
      iou=p.Intersection(outer).GetArea()/p.Union(outer).GetArea()
      if iou<.96:continue
      holes=[]
      for node in inter:
       r=poly(local(node))
       if not r.IsValid() or not p.Contains(r) or r.GetArea()<18:continue
       if r.Buffer(-.85,4).GetArea()<5:continue
       # Existing geometry inside the hole should not be erased or
       # interpreted as open sky. Reject if a second footprint covers it.
       overlaps=[]
       for j in {k for c in cell(r) for k in massgrid.get(c,())}:
        b,id,pr=buildings[j]
        if id==i or not b.Intersects(r):continue
        a=b.Intersection(r).GetArea()
        if a>max(1.0,r.GetArea()*.018):overlaps.append((id,a))
       if overlaps:continue
       holes.append(rings(r)[0])
      if not holes:continue
      ph=poly(rings(p)[0],holes)
      if not ph.IsValid():continue
      area=p.GetArea()-ph.GetArea()
      if area<18 or area/p.GetArea()>.65:continue
      old=out.get(i)
      if old and old['iou']>=iou:continue
      out[i]={'id':i,'iou':round(iou,6),'area':round(area,3),'outline':rings(p)[0],'holes':holes,'height':h,'floors':f,'sector':inv.sector(*inv.center(rings(p)[0])),'center':inv.center(rings(p)[0]),'profile':profile}
    o.clear()
   elif k=='featureMember':o.clear()
# Private review candidate file; no raw DGC IDs, addresses, identifiers.
Path(sys.argv[2]).write_text(json.dumps(out,indent=2))
print('candidates',len(out),Counter(v['sector'] for v in out.values()))
