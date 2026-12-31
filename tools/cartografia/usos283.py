"""Nonresidential exterior use classifications explicitly identified in DGC BU, geometry unchanged.
No ownership, names, exact addresses, or source references exported."""
import math,json,sys,zipfile,re
from pathlib import Path
from collections import defaultdict,Counter
from xml.etree import ElementTree as ET
from osgeo import ogr
R=Path(sys.argv[1]);sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.d,inv.e;rows=D['b']+E['b'];cnt=Counter(r[3]for r in rows)
existing=set()
for f in (R/'src/places').glob('*.js'):
 if f.name=='tonos_cubiertas_221_data.js':continue
 existing.update(re.findall(r'["\']([0-9]{6,})["\']',f.read_text()))
existing.update(D.get('roofTiers',{}))
e,n,ex,nx,ez,nz=inv.relief['georef']
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for a,b,*_ in xy:t.AddPoint_2D(a,b)
  t.CloseRings();p.AddGeometry(t)
 return p if p.IsValid()else p.Buffer(0)
def geom(o):
 out=None
 for z in o.findall('.//{*}PolygonPatch'):
  def read(n):a=list(map(float,n.text.split()));return [inv.local(x,y)for x,y in zip(a[::2],a[1::2])]
  q=z.find('./{*}exterior/{*}LinearRing/{*}posList')
  if q is not None and q.text:
   a=poly(read(q),[read(h)for h in z.findall('./{*}interior/{*}LinearRing/{*}posList')]);out=a if out is None else out.Union(a)
 return out
def cells(g):
 l,r,t,b=g.GetEnvelope();return [(x,z)for x in range(math.floor(l/45),math.floor(r/45)+1)for z in range(math.floor(t/45),math.floor(b/45)+1)]
lon0,lat0=D['origin'];scale=111320*math.cos(math.radians(lat0));local=lambda a,b:((a-lon0)*scale,(lat0-b)*111132)
bd=json.loads((R/'data/municipal_boundary_209.geojson').read_text())['features'][0]['geometry']['coordinates'];municipal=poly([local(a,b)for a,b,*_ in bd[0]],[[local(a,b)for a,b,*_ in rr]for rr in bd[1:]])
build={};grid=defaultdict(list);target={};rej=Counter()
for j,(q,h,k,id,profile,floors,*_)in enumerate(rows):
 if len(q)<3 or profile=='canopy':continue
 p=poly(q)
 if not p.IsValid()or p.IsEmpty()or p.GetGeometryName()!='POLYGON':continue
 build[j]=p
 for c in cells(p):grid[c].append(j)
 if id in existing or cnt[id]!=1 or k or profile!='apartments' or not 50<=p.GetArea()<=15000 or len(q)>160 or abs(p.GetArea()-inv.area(q))>.1 or not municipal.Contains(p.Centroid()):continue
 target[j]=(id,p,h,profile,floors)
print('target',len(target),flush=True)
matches=defaultdict(list);parents={}
with zipfile.ZipFile(sys.argv[2])as z:
 with z.open(next(n for n in z.namelist()if n.endswith('building.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    use=o.findtext('./{*}currentUse','')
    if use in ('3_industrial','4_2_retail','4_1_office'):
     p=geom(o)
     if p and p.IsValid()and p.GetGeometryName()=='POLYGON'and p.GetGeometryCount()==1 and 50<=p.GetArea()<=15000:
      hits=sorted((build[j].Intersection(p).GetArea(),j)for j in {j for c in cells(p)for j in grid.get(c,[])}if p.Intersects(build[j]))
      if hits:
       ar,j=hits[-1]
       if j in target:
        id,q,h,profile,fl=target[j];cov=ar/q.GetArea();rev=ar/p.GetArea()
        if cov>=.94 and rev>=.94 and (len(hits)<2 or hits[-2][0]<.3):
         ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','')
         if ref:parents[ref]=(j,p,cov,rev,use);matches[j].append(ref)
    o.clear()
   elif k=='featureMember':o.clear()
parents={r:p for r,p in parents.items()if len(matches[p[0]])==1};print('unique candidate parents',len(parents),flush=True)
out=[]
for ref,(j,p,cov,rev,use) in parents.items():
 id,q,h,profile,fl=target[j];x,z=inv.center(rows[j][0]);A,B=e+x*ex+z*ez,n+x*nx+z*nz
 out.append({'id':id,'source':'sector'if j<len(D['b'])else'expansion','frame':f'{math.floor(A/600)*600}-{math.floor(B/600)*600}','q':rows[j][0],'center':[x,z],'sourceUse':use,'oldFloors':fl,'oldHeight':h,'coverage':round(cov,6),'reverse':round(rev,6),'area':round(q.GetArea(),3)})
print('result',len(out),Counter(r['sourceUse']for r in out),Counter(r['frame']for r in out),flush=True)
Path(sys.argv[3]).write_text(json.dumps(out,separators=(',',':')))
