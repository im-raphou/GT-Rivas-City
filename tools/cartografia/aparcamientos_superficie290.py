"""Public mapped surface-parking outlines, conservative new asphalt patches.
Clip only against pre-existing game surfaces, built envelopes, cadastral plots,
road/path widths and known vegetation. Confirm visible paving on PNOA before
rendering; no access, capacity, parking entitlement, or entrances inferred."""
import json,sys,math,re,collections
from pathlib import Path
from osgeo import ogr
R,F=map(Path,sys.argv[1:]);sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
D,E=inv.d,inv.e;lon,lat=D['origin'];scale=111320*math.cos(math.radians(lat));e,n,ex,nx,ez,nz=inv.relief['georef']
def local(x,y):return[(x-lon)*scale,(lat-y)*111132]
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for ring in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for x,z,*_ in ring:t.AddPoint_2D(x,z)
  t.CloseRings();p.AddGeometry(t)
 return p if p.IsValid()else p.Buffer(0)
def line(q):
 p=ogr.Geometry(ogr.wkbLineString)
 for x,z,*_ in q:p.AddPoint_2D(x,z)
 return p
def cells(g):
 l,r,t,b=g.GetEnvelope();return[(x,z)for x in range(math.floor(l/48),math.floor(r/48)+1)for z in range(math.floor(t/48),math.floor(b/48)+1)]
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryCount():
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def rings(g):return [[[round(x,4),round(z,4)]for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]]for i in range(g.GetGeometryCount())]
geo=json.load(open(R/'data/municipal_boundary_209.geojson'))['features'][0]['geometry']['coordinates'];municipal=poly([local(x,y)for x,y,*_ in geo[0]],[[local(x,y)for x,y,*_ in q]for q in geo[1:]])
mask=[];grid=collections.defaultdict(list);counts=collections.Counter()
def add(g,k):
 if not g or g.IsEmpty()or not g.IsValid():return
 i=len(mask);mask.append((g,k));counts[k]+=1
 for c in cells(g):grid[c].append(i)
for q,w,k,*_ in D['r']+E['r']:
 if len(q)>1 and (k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway','footway','path','pedestrian','steps','track') or k.endswith('_link')):add(line(q).Buffer(w*.5+.22,4),'way')
for q,h,k,*_ in D['b']+E['b']:
 if len(q)>=3:add(poly(q).Buffer(.10,4),'building')
for q in json.load(open(R/'data/urban_plots.json'))['plots']:add(poly(q[0],q[1:]),'parcel')
for q in D['streetDetails']['publicParking']:add(poly(q),'existing parking')
# Previous survey shape families in code-native JSON data only. Do not copy raw reference imagery.
def featureWalk(obj):
 if isinstance(obj,dict):
  for k,v in obj.items():
   if k=='features' and isinstance(v,dict):
    for typ,rows in v.items():
     if not isinstance(rows,list):continue
     for q in rows:
      if isinstance(q,list)and q and isinstance(q[0],list)and q[0]and isinstance(q[0][0],list)and len(q[0][0])>=2:
       try:add(poly(q[0],q[1:]),'prior landscape')
       except:pass
   elif k not in ('crowns','axes','curbs','b','r','p'):featureWalk(v)
 elif isinstance(obj,list):
  for q in obj:
   if isinstance(q,dict):featureWalk(q)
for f in (R/'src/game').glob('*_data.js'):
 s=f.read_text()
 for a in re.finditer(r'const\s+\w+\s*=\s*(?=[\[{])',s):
  try:featureWalk(json.JSONDecoder().raw_decode(s[a.end():])[0])
  except:pass
# Known tree trunks and garden roots; exclude around mapped vegetation.
plants=[]
for rows in [D['t'],E['t']]:plants.extend((t[0],t[1],1.2)for t in rows)
plants.extend((t[0][0],t[0][1],1.2)for t in D['coreDetails']['treeInfo'])
def dec(f,v):return json.JSONDecoder().raw_decode((R/f).read_text().split('const '+v+'=',1)[1])[0]
for i in [227,250,251,253,267]:
 for arr in dec(f'src/game/jardines{i}_data.js',f'jardines{i}Data').values():plants.extend((x,z,r+.23)for x,z,r,*_ in arr)
for rows in dec('src/game/oeste_verde_data.js','westGreenData').values():plants.extend((r[0],r[1],r[2]*.75+.3)for r in rows['crowns'])
for x,z,r in plants:
 p=ogr.Geometry(ogr.wkbPoint);p.AddPoint_2D(x,z);add(p.Buffer(r,6),'tree/plant')
print('masks',counts,flush=True)
data=json.load(open(F/'osm_parking.json'));assert 'remark'not in data and 'ODbL'in data['osm3s']['copyright'];out=[];rej=collections.Counter()
for obj in data['elements']:
 t=obj['tags'];g=obj.get('geometry',[])
 if t.get('parking')not in ('surface',None)or t.get('access')in ('private','no','permit')or not g or (g[0]['lat'],g[0]['lon'])!=(g[-1]['lat'],g[-1]['lon']):rej['not surface/public image']+=1;continue
 p=poly([local(q['lon'],q['lat'])for q in g]);area=p.GetArea()
 if p.GetGeometryName()!='POLYGON' or p.GetGeometryCount()!=1 or not 250<=area<=25000 or not municipal.Contains(p.Centroid()):rej['area/municipal']+=1;continue
 ix={i for c in cells(p)for i in grid.get(c,[])};old=sum(p.Intersection(mask[i][0]).GetArea()for i in ix if mask[i][1]in ('existing parking','prior landscape')and p.Intersects(mask[i][0]))
 if old/area>.25:rej['prior surface']+=1;continue
 q=p.Clone()
 for i in sorted(ix):
  if q.IsEmpty():break
  if q.Intersects(mask[i][0]):q=q.Difference(mask[i][0])
 if q.IsEmpty() or q.GetArea()<max(200,area*.45):rej['little uncovered after clipping']+=1;continue
 pieces=[]
 for a in members(q):
  if a.GetArea()<40 or a.Buffer(-1.0).GetArea()<12:continue
  rr=rings(a);g=poly(rr[0],rr[1:]);ifvalid=g.IsValid() and abs(g.GetArea()-a.GetArea())<.05
  if ifvalid:pieces.append(rr)
 if not pieces:rej['no broad paving']+=1;continue
 x,z=inv.center(rings(p)[0]);A,B=e+x*ex+z*ez,n+x*nx+z*nz
 out.append(dict(id=obj['id'],frame=f'{math.floor(A/600)*600}-{math.floor(B/600)*600}',old=rings(p)[0],pieces=pieces,sourceArea=area,area=sum(poly(rr[0],rr[1:]).GetArea()for rr in pieces),surface=t.get('surface','unknown'),name=t.get('name',''),mappedParking=t.get('parking','unknown')))
print('selected',len(out),collections.Counter(r['frame']for r in out),collections.Counter(r['surface']for r in out),rej,flush=True)
(F/'parking290_candidates.json').write_text(json.dumps(out,separators=(',',':'),ensure_ascii=False))
