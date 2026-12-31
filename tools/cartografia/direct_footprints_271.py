"""One-to-one exterior footprint replacement candidates from DGC Building
and BuildingPart. New contour must be independently photo-confirmed, not a
weaker match to keep old outline. Exclude overlapping paths, roads, parcels
or neighboring structures. No owners, addresses or source IDs retained."""
from pathlib import Path
import math,json,sys,zipfile,re
from xml.etree import ElementTree as ET
from collections import defaultdict,Counter
from osgeo import ogr
R=Path(sys.argv[1]);sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
D,E=inv.d,inv.e;rows=D['b']+E['b'];cnt=Counter(r[3]for r in rows)
existing=set()
for f in (R/'src/places').glob('*.js'):
 if f.name=='tonos_cubiertas_221_data.js':continue
 existing.update(re.findall(r'["\']([0-9]{6,})["\']',f.read_text()))
existing.update(D.get('roofTiers',{}));existing.update(D.get('coreFacade',{}))
e,n,ex,nx,ez,nz=inv.relief['georef']
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for a,b,*_ in xy:t.AddPoint_2D(a,b)
  t.CloseRings();p.AddGeometry(t)
 return p if p.IsValid()else p.Buffer(0)
def line(q):
 p=ogr.Geometry(ogr.wkbLineString)
 for a,b,*_ in q:p.AddPoint_2D(a,b)
 return p
def geom(o):
 out=None
 for z in o.findall('.//{*}PolygonPatch'):
  def read(n):a=list(map(float,n.text.split()));return [inv.local(x,y)for x,y in zip(a[::2],a[1::2])]
  q=z.find('./{*}exterior/{*}LinearRing/{*}posList')
  if q is not None and q.text:
   a=poly(read(q),[read(h)for h in z.findall('./{*}interior/{*}LinearRing/{*}posList')]);out=a if out is None else out.Union(a)
 return out
def cells(g):
 l,r,t,b=g.GetEnvelope();return[(x,z)for x in range(math.floor(l/45),math.floor(r/45)+1)for z in range(math.floor(t/45),math.floor(b/45)+1)]
lon0,lat0=D['origin'];scale=111320*math.cos(math.radians(lat0));local=lambda a,b:((a-lon0)*scale,(lat0-b)*111132)
bd=json.loads((R/'data/municipal_boundary_209.geojson').read_text())['features'][0]['geometry']['coordinates'];municipal=poly([local(a,b)for a,b,*_ in bd[0]],[[local(a,b)for a,b,*_ in rr]for rr in bd[1:]])
build={};grid=defaultdict(list);target={};rej=Counter()
for j,(q,h,k,id,profile,floors,*_)in enumerate(rows):
 if len(q)<3 or profile=='canopy':continue
 p=poly(q)
 if not p.IsValid()or p.IsEmpty()or p.GetGeometryName()!='POLYGON':continue
 build[j]=p
 for c in cells(p):grid[c].append(j)
 if id in existing or cnt[id]!=1 or k or profile not in ('house','apartments') or not 30<=p.GetArea()<=1600 or len(q)>160 or abs(p.GetArea()-inv.area(q))>.1 or not municipal.Contains(p.Centroid()):continue
 target[j]=(id,p,h,profile,floors)
print('target',len(target),flush=True)
# Existing parcel ground must stay intact. Check only actual changed contour
# area, not overlapping old building in existing legacy source.
masks=[];mg=defaultdict(list)
def add(a):
 if not a.IsEmpty():
  i=len(masks);masks.append(a)
  for c in cells(a):mg[c].append(i)
for q in json.load(open(R/'data/urban_plots.json'))['plots']:add(poly(q[0],q[1:]))
for q,w,k,*_ in D['r']+E['r']:
 if len(q)>1 and k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway','footway','path','pedestrian','steps','track') or len(q)>1 and k.endswith('_link'):
  add(line(q).Buffer(w*.5+.35,4))
matches=defaultdict(list);parents={}
with zipfile.ZipFile(sys.argv[2])as z:
 with z.open(next(n for n in z.namelist()if n.endswith('building.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    if o.findtext('./{*}currentUse','')=='1_residential':
     p=geom(o)
     if p and p.IsValid()and p.GetGeometryName()=='POLYGON'and p.GetGeometryCount()==1 and 30<=p.GetArea()<=1600:
      hits=sorted((build[j].Intersection(p).GetArea(),j)for j in {j for c in cells(p)for j in grid.get(c,[])}if p.Intersects(build[j]))
      if hits:
       ar,j=hits[-1]
       if j in target:
        id,q,h,profile,fl=target[j];cov=ar/q.GetArea();rev=ar/p.GetArea()
        if cov>=.85 and rev>=.85 and q.SymmetricDifference(p).GetArea()/q.GetArea()>=.05 and (len(hits)<2 or hits[-2][0]<.3):
         added=p.Difference(q)
         if any(added.Intersection(masks[i]).GetArea()>.12 for i in {i for c in cells(p)for i in mg.get(c,[])}if added.Intersects(masks[i])):rej['ground or road']+=1
         elif p.Difference(municipal).GetArea()>.01:rej['boundary']+=1
         else:
          ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','')
          if ref:
           dwell=o.findtext('./{*}numberOfDwellings','0');typ='house' if dwell.isdigit()and 0<int(dwell)<=2 and p.GetArea()<450 else profile
           parents[ref]=(j,p,cov,rev,typ);matches[j].append(ref)
    o.clear()
   elif k=='featureMember':o.clear()
parents={r:p for r,p in parents.items()if len(matches[p[0]])==1};print('unique candidate parents',len(parents),rej,flush=True)
parts=defaultdict(list)
with zipfile.ZipFile(sys.argv[2])as z:
 with z.open(next(n for n in z.namelist()if 'buildingpart.gml'in n.lower()))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','').split('_part')[0]
    if ref in parents:
     nf=o.findtext('./{*}numberOfFloorsAboveGround','0');nf=int(nf)if nf.isdigit()else 0
     p=geom(o)
     if p and p.IsValid()and p.GetArea()>.2:parts[ref].append((nf,p))
    o.clear()
   elif k=='featureMember':o.clear()
def rings(g):return [[[round(x,4),round(z,4)]for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]]for i in range(g.GetGeometryCount())]
def members(g):
 if g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryCount():
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
out=[]
for ref,(j,p,cov,rev,typ)in parents.items():
 id,q,h,profile,fl=target[j]
 ar=parts[ref]
 if not ar or any(l<1 or l>(3 if typ=='house' else 12)for l,g in ar):rej['levels']+=1;continue
 if any(g.Difference(p).GetArea()>.25 for l,g in ar):rej['part beyond parent']+=1;continue
 spans={}
 for l,g in ar:
  a=g.Intersection(p);spans[l]=a if l not in spans else spans[l].Union(a)
 u=None
 for g in spans.values():u=g.Clone()if u is None else u.Union(g)
 if u is None or u.GetArea()/p.GetArea()<.985 or sum(g.GetArea()for g in spans.values())-u.GetArea()>.04:rej['incomplete/overlap']+=1;continue
 # do not invent missing portions; require actual parent part union shape.
 if u.GetGeometryName()!='POLYGON'or u.GetGeometryCount()!=1 or p.Difference(u).GetArea()>.2:rej['gap or multipart']+=1;continue
 new=u
 if any(new.Intersection(build[ii]).GetArea()>.25 for ii in {k for c in cells(new)for k in grid[c]if k!=j}):rej['other footprint']+=1;continue
 vals=[(l,rings(a))for l,g in sorted(spans.items())for a in members(g)if a.GetArea()>.1]
 if len(vals)>12 or sum(len(s)for _,rr in vals for s in rr)>220:rej['complex']+=1;continue
 if j<len(D['b']) and any(len(rr)>1 for l,rr in vals):rej['core courtyard']+=1;continue
 x,z=inv.center(rows[j][0]);A,B=e+x*ex+z*ez,n+x*nx+z*nz
 out.append({'id':id,'source':'sector'if j<len(D['b'])else'expansion','frame':f'{math.floor(A/600)*600}-{math.floor(B/600)*600}','q':rings(new)[0],'old':rows[j][0],'parts':vals,'profile':typ,'oldProfile':profile,'oldHeight':h,'coverage':round(cov,6),'reverse':round(rev,6),'newArea':round(new.GetArea(),3),'oldArea':round(q.GetArea(),3)})
print('result',len(out),Counter(r['frame']for r in out),rej)
Path(sys.argv[3]).write_text(json.dumps(out,separators=(',',':')))
