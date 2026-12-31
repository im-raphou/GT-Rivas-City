"""Protect all previously surveyed plot ground/divisions, public landscape and
mapped road margins before substituting a small official footprint.
No cadastral parent reference is distributed.
"""
import json,sys,math
from pathlib import Path
from collections import defaultdict,Counter
from osgeo import ogr
R=Path(sys.argv[1]).resolve();sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.load('sector'),inv.load('expansion');allrows={r[3]:r for r in D['b']+E['b']}
def poly(q,holes=[]):
 g=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for x,z in xy:t.AddPoint_2D(x,z)
  t.CloseRings();g.AddGeometry(t)
 return g if g.IsValid() else g.Buffer(0)
def line(q):
 g=ogr.Geometry(ogr.wkbLineString)
 for x,z in q:g.AddPoint_2D(x,z)
 return g
def cells(g):
 l,r,b,t=g.GetEnvelope()
 return [(x,z) for x in range(math.floor(l/30),math.floor(r/30)+1) for z in range(math.floor(b/30),math.floor(t/30)+1)]
raw=Path(sys.argv[2]);cand=json.load(open(raw/'candidatas.json'));audit={a['id']:a for a in json.load(open(raw/'candidatas-audit.json'))}
geom={i:poly(r['replacement']) for i,r in cand.items()};regions={c for g in geom.values() for c in cells(g)}
grid=defaultdict(list);masks=[]
def add(g,k):
 cc=[c for c in cells(g) if c in regions]
 if not cc or g.IsEmpty():return
 j=len(masks);masks.append((g,k))
 for c in cc:grid[c].append(j)
P=inv.load('urban_plots')
for q in P['plots']:add(poly(q[0],q[1:]),'yard')
for _,x,z,u,v in P['edges']:add(line([(x,z),(u,v)]).Buffer(.10,3),'wall')
for q,w,k,*_ in D['r']+E['r']:
 if len(q)<2:continue
 if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway') or k.endswith('_link'):margin=w*.5+.35
 elif k in ('footway','path','pedestrian','steps','track'):margin=w*.5+.25
 else:continue
 for a,b in zip(q,q[1:]):add(line([a,b]).Buffer(margin,4),'way')
for file,key in [('src/game/covibar_entorno_data.js','covibarEntornoData'),('src/game/covibar_north_street_data.js','covibarNorthStreetData'),('src/places/covibar_complejos_data.js','covibarComplexGroundData'),('src/game/partija_entorno_data.js','partijaGroundData'),('src/game/clarin_entorno_data.js','clarinGroundData'),('src/game/santa_marta_data.js','santaMartaData'),('src/game/oeste_verde_data.js','westGreenData'),('src/game/chopera_courts_data.js','choperaCourtData')]:
 f=R/file
 if not f.exists():continue
 v=json.JSONDecoder().raw_decode(f.read_text().split(f'const {key}=',1)[1])[0]
 features=[v['features']] if 'features' in v else [x['features'] for x in v.values() if 'features' in x]
 for group in features:
  for rows in group.values():
   for q in rows:add(poly(q[0],q[1:]),'landscape')
# Existing complex footprints, e.g. new cadastral independent homes already generated in Pueblo.
p=R/'src/places/pueblo_casas_data.js'
if p.exists():
 v=json.JSONDecoder().raw_decode(p.read_text().split('const puebloCasasData=',1)[1])[0]
 for f in v.values():
  for _,q in f['parts']:add(poly(q),'prior body')
selected={};reasons=Counter();newgrid=defaultdict(list);reject={}
for i in sorted(cand,key=lambda i:(-min(audit[i]['oldOverlap'],audit[i]['newOverlap']),i)):
 g=geom[i];old=poly(allrows[i][0])
 # Check the added footprint area only: no old collision/plot is enlarged into existing features.
 delta=g.Difference(old)
 if delta.IsEmpty():reasons['no added footprint/shape reduction']+=1 # reduction can still be safe
 found=[]
 for j in sorted({i for c in cells(g) for i in grid.get(c,())}):
  p,k=masks[j]
  if k=='way':toCheck=g # all new footprint must stay away from mapped traffic
  else:toCheck=delta
  if p.Intersects(toCheck):
   a=p.Intersection(toCheck).GetArea()
   if a>.015:found.append((k,round(a,4)))
 if found:
  reason=max(found,key=lambda v:v[1])[0];reasons[reason]+=1;reject[i]=found;continue
 if any(g.Intersection(geom[j]).GetArea()>.12 for j in {j for c in cells(g) for j in newgrid.get(c,())}):reasons['new counterpart overlap']+=1;continue
 selected[i]=cand[i]
 for c in cells(g):newgrid[c].append(i)
dest=Path(sys.argv[3]);dest.mkdir(exist_ok=True,parents=True)
(dest/'candidatas.json').write_text(json.dumps(selected,separators=(',',':'),sort_keys=True)+'\n')
(dest/'candidatas-audit.json').write_text(json.dumps([audit[i] for i in sorted(selected)],indent=2)+'\n')
(dest/'reject.json').write_text(json.dumps({'counts':dict(reasons),'conflicts':reject},indent=2)+'\n')
print('kept',len(selected),'rejected',reasons,'masks',len(masks),flush=True)
