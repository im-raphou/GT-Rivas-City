"""Conservative reclassification of exterior model mass. Official residential
building-parent attributes used only in local matching; no cadastral IDs,
number of dwellings, addresses or ownership information emitted."""
import json,re,sys,collections,math,zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr
R=Path(sys.argv[1]).resolve();sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.d,inv.e;allrows=D['b']+E['b'];cnt=collections.Counter(r[3]for r in allrows)
existing=set()
for p in (R/'src/places').glob('*.js'):
 if p.name=='tonos_cubiertas_221_data.js':continue
 existing.update(re.findall(r'["\']([0-9]{6,})["\']',p.read_text()))
existing.update(D.get('roofTiers',{}));existing.update(D.get('coreFacade',{}))
e,n,ex,nx,ez,nz=inv.relief['georef']
def poly(q,holes=()):
 g=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  r=ogr.Geometry(ogr.wkbLinearRing)
  for a,b in xy:r.AddPoint_2D(a,b)
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid() else g.Buffer(0)
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryName() in ('MULTIPOLYGON','GEOMETRYCOLLECTION'):
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def merge(gs):
 out=None
 for g in gs:out=g.Clone()if out is None else out.Union(g)
 return out
def geometry(o):
 pp=[]
 for z in o.findall('.//{*}PolygonPatch'):
  def read(n):
   vs=list(map(float,n.text.split()));return [inv.local(x,y) for x,y in zip(vs[::2],vs[1::2])]
  out=z.find('./{*}exterior/{*}LinearRing/{*}posList')
  if out is not None and out.text:
   pp.append(poly(read(out),[read(h) for h in z.findall('./{*}interior/{*}LinearRing/{*}posList')]))
 return merge(pp)if pp else None
def cells(g):
 lo,hi,b,t=g.GetEnvelope()
 return [(x,z)for x in range(math.floor(lo/45),math.floor(hi/45)+1)for z in range(math.floor(b/45),math.floor(t/45)+1)]
def frame(q):
 x,z=inv.center(q);a=e+x*ex+z*ez;b=n+x*nx+z*nz
 return f'{math.floor(a/600)*600}-{math.floor(b/600)*600}'
lon0,lat0=D['origin'];scale=111320*math.cos(math.radians(lat0));local=lambda a,b:((a-lon0)*scale,(lat0-b)*111132)
bd=json.loads((R/'data/municipal_boundary_209.geojson').read_text())['features'][0]['geometry']['coordinates']
municipal=poly([local(a,b)for a,b,*_ in bd[0]],[[local(a,b)for a,b,*_ in r]for r in bd[1:]])
rows={};grid=collections.defaultdict(list);masks=collections.defaultdict(list);allpolys={};rej=collections.Counter()
for j,(q,h,k,id,profile,floors,*_) in enumerate(allrows):
 if len(q)<3 or profile=='canopy':continue
 g=poly(q)
 if g.IsEmpty()or not g.IsValid()or g.GetGeometryName()!='POLYGON'or abs(g.GetArea()-inv.area(q))>.1:continue
 allpolys[j]=g
 for c in cells(g):masks[c].append(j)
 if id in existing or cnt[id]!=1 or profile!='apartments' or k or len(q)>160 or not 38<=g.GetArea()<=320:continue
 if not municipal.Contains(g.Centroid()):continue
 rows[j]=(id,g,q,h,profile,floors,frame(q))
 for c in cells(g):grid[c].append(j)
print('target parents',len(rows),flush=True)
matches=collections.defaultdict(list);overlaps=collections.defaultdict(int);parents=[]
with zipfile.ZipFile(sys.argv[2]) as z:
 with z.open(next(n for n in z.namelist()if n.endswith('building.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    g=geometry(o)
    if g and not g.IsEmpty() and g.IsValid():
     near={j for c in cells(g)for j in grid.get(c,[])}
     for j in near:
      p=rows[j][1]
      if not g.Intersects(p):continue
      a=p.Intersection(g).GetArea();rel=a/p.GetArea()
      if rel<.04:continue
      overlaps[j]+=1
      if o.findtext('./{*}currentUse','')!='1_residential' or o.findtext('./{*}numberOfDwellings','0')!='1':continue
      if rel<.90 or a/g.GetArea()<.90:continue
      nf=o.findtext('./{*}numberOfFloorsAboveGround','0');nf=int(nf)if nf.isdigit()else 0
      matches[j].append((rel,a/g.GetArea(),nf))
    o.clear()
   elif k=='featureMember':o.clear()
qualified={j:v[0]for j,v in matches.items()if len(v)==1 and overlaps[j]==1}
print('qualified parent matches',len(qualified),collections.Counter(rows[j][6]for j in qualified),flush=True)
out=[]
for j,match in qualified.items():
 id,p,q,h,profile,floors,fr=rows[j]
 if match[0]<.95 or match[1]<.95 or ((floors or 0) not in (1,2,3) and h>7.5):continue
 if not (Path(sys.argv[4])/(fr+'.jpg')).exists():continue
 if floors and abs(h-(floors*2.95+.47))>1.5:continue
 if any(p.Intersects(allpolys[ii]) and p.Intersection(allpolys[ii]).GetArea()>1 for ii in {k for c in cells(p)for k in masks[c] if k!=j}):continue
 out.append({'id':id,'source':'sector'if j<len(D['b'])else'expansion','zone':fr,'q':q,'area':p.GetArea(),'height':h,'floors':floors,'parentFloors':match[2],'match':match[:2]})
print('profile-only candidates',len(out),collections.Counter(x['zone']for x in out),collections.Counter((x['floors'],x['parentFloors']) for x in out))
Path(sys.argv[3]).write_text(json.dumps(out,separators=(',',':')))
