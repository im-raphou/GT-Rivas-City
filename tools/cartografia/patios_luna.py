"""Restores inner rings omitted by the original OSM building import.
Input: OSM map.json for La Luna, e.g. bbox=-3.550,40.370,-3.536,40.380.
Requires GDAL; accepted under strict topology and common-outer checks.
"""
from pathlib import Path
import json,sys,zipfile
from xml.etree import ElementTree as ET
from collections import defaultdict
from osgeo import ogr,osr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
osr.UseExceptions()
src=osr.SpatialReference();src.ImportFromEPSG(4326);src.SetAxisMappingStrategy(0)
dst=osr.SpatialReference();dst.ImportFromEPSG(25830);dst.SetAxisMappingStrategy(0)
transform=osr.CoordinateTransformation(src,dst)
data=json.loads(Path(sys.argv[1]).read_text())['elements']
node={x['id']:x for x in data if x['type']=='node'}
way={x['id']:x for x in data if x['type']=='way'}
game={b[3]:b for b in inv.load('expansion')['b']}
def poly(outer,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for ring in [outer,*holes]:
  g=ogr.Geometry(ogr.wkbLinearRing)
  for a,b in ring:g.AddPoint_2D(a,b)
  g.CloseRings()
  p.AddGeometry(g)
 return p
def ring(m):
 ids=way[m['ref']]['nodes']
 if len(ids)<4 or ids[0]!=ids[-1]:raise ValueError('unclosed')
 points=[node[i] for i in ids[:-1]]
 en=[transform.TransformPoint(p['lon'],p['lat'])[:2] for p in points]
 return [[round(n,2) for n in inv.local(*e)] for e in en]
accepted={};audit={};target={}
for x in data:
 if x['type']!='relation' or x.get('tags',{}).get('building') not in ('apartments','residential'):continue
 id=str(x['id']); outer=[m for m in x['members'] if m['role']=='outer']; inner=[m for m in x['members'] if m['role']=='inner']
 if not inner or id=='2657417' or id not in game:continue
 if len(outer)!=1: audit[id]='multi outer';continue
 try:q=ring(outer[0]);ints=[ring(m) for m in inner]
 except (ValueError, KeyError):audit[id]='map bbox incomplete or member unclosed';continue
 g=poly(game[id][0]);p=poly(q);ph=poly(game[id][0],ints)
 if not (g.IsValid() and p.IsValid() and ph.IsValid()): audit[id]='invalid topology';continue
 ratio=g.Intersection(p).GetArea()/g.Union(p).GetArea()
 if ratio<.98: audit[id]='outer differs';continue
 if any(not g.Contains(poly(r)) for r in ints):audit[id]='ring not enclosed';continue
 area=sum(inv.area(r) for r in ints)
 if area<18: audit[id]='unconvincing small total';continue
 accepted[id]=ints
 if not game[id][5]:target[id]=ph
 a,z=inv.center(game[id][0]);audit[id]={'holes':len(ints),'m2':round(area,1),'outerIoU':round(ratio,5),'floors':game[id][5],'x':round(a,2),'z':round(z,2)}
levels={}
if len(sys.argv)>2:
 covers=defaultdict(dict)
 with zipfile.ZipFile(sys.argv[2]) as z:
  with z.open(next(n for n in z.namelist() if 'buildingpart.gml' in n.lower())) as f:
   for _,el in ET.iterparse(f,events=('end',)):
    k=el.tag.rsplit('}',1)[-1]
    if k=='BuildingPart':
     n=el.findtext('.//{*}numberOfFloorsAboveGround','0')
     pl=el.find('.//{*}exterior/{*}LinearRing/{*}posList')
     if n.isdigit() and 0<int(n)<=14 and pl is not None and pl.text:
      vv=list(map(float,pl.text.split())); en=list(zip(vv[::2],vv[1::2]))
      if len(en)>=4 and any(453300<x<454700 and 4468700<y<4470180 for x,y in en):
       q=poly([inv.local(x,y) for x,y in en])
       if q.IsValid():
        for id,band in target.items():
         if not band.Intersects(q):continue
         chunk=band.Intersection(q)
         if chunk.GetArea()>.20:
          n=int(n);old=covers[id].get(n);covers[id][n]=chunk if old is None else old.Union(chunk)
     el.clear()
    elif k=='featureMember':el.clear()
 for id,parts in covers.items():
  ranking=sorted(((part.GetArea()/target[id].GetArea(),n) for n,part in parts.items()),reverse=True)
  match,n=ranking[0]
  if match>=.93 and not any(w>.055 for w,_ in ranking[1:]):
   levels[id]=n;audit[id]['catastroPlantas']=n;audit[id]['catastroCobertura']=round(match,5)
out=ROOT/'src/places/patios_luna_data.js'
out.write_text('/* OSM La Luna relations, genuine enclosed inner ways; separate DGC upper-storey sourcing. */\nconst lunaHoles='+json.dumps(accepted,sort_keys=True,separators=(',',':'))+';\nconst lunaCourtyardFloors='+json.dumps(levels,sort_keys=True,separators=(',',':'))+';\n')
(ROOT/'inventario/PATIOS-LUNA-v090.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(audit,indent=2))
