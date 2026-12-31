"""Public cadastral building use; strict group of existing model footprints
covers one industrial parent. No source owner/reference/addresses emitted.
Preserve physical footprints and heights; visual candidates only."""
import collections,json,math,re,sys,zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr
ROOT=Path(sys.argv[1]).resolve();sys.path.insert(0,str(ROOT/'tools/cartografia'));import inventario_fachadas as inv
D,E=inv.d,inv.e;rows=D['b']+E['b'];cnt=collections.Counter(r[3]for r in rows);existing=set()
for p in (ROOT/'src/places').glob('*.js'):
 if p.name.startswith(('tonos_cubiertas_','tonos_genericos_','tonos_cuerpos_')):continue
 existing.update(re.findall(r'["\']([0-9]{6,})["\']',p.read_text()))
existing.update(D.get('roofTiers',{}));existing.update(D.get('coreFacade',{}))
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for r in [q,*holes]:
  a=ogr.Geometry(ogr.wkbLinearRing)
  for x,z,*_ in r:a.AddPoint_2D(x,z)
  a.CloseRings();p.AddGeometry(a)
 return p if p.IsValid()else p.Buffer(0)
def geom(o):
 out=None
 for p in o.findall('.//{*}PolygonPatch'):
  def read(n):a=list(map(float,n.text.split()));return [inv.local(x,y)for x,y in zip(a[::2],a[1::2])]
  q=p.find('./{*}exterior/{*}LinearRing/{*}posList')
  if q is not None and q.text:
   a=poly(read(q),[read(h)for h in p.findall('./{*}interior/{*}LinearRing/{*}posList')]);out=a if out is None else out.Union(a)
 return out
def cells(g):
 l,r,t,b=g.GetEnvelope();return[(x,z)for x in range(math.floor(l/48),math.floor(r/48)+1)for z in range(math.floor(t/48),math.floor(b/48)+1)]
lon0,lat0=D['origin'];scale=111320*math.cos(math.radians(lat0));local=lambda a,b:((a-lon0)*scale,(lat0-b)*111132)
bd=json.load(open(ROOT/'data/municipal_boundary_209.geojson'))['features'][0]['geometry']['coordinates'];municipal=poly([local(a,b)for a,b,*_ in bd[0]],[[local(a,b)for a,b,*_ in r]for r in bd[1:]])
e,n,ex,nx,ez,nz=inv.relief['georef'];grid=collections.defaultdict(list);target=set();polys={}
for i,r in enumerate(rows):
 q,h,k,id,profile,floors,*_=r
 if len(q)<3 or profile=='canopy':continue
 p=poly(q)
 if p.IsEmpty()or not p.IsValid()or p.GetGeometryName()!='POLYGON':continue
 polys[i]=p
 for c in cells(p):grid[c].append(i)
 if profile in ('house','apartments')and not k and id not in existing and cnt[id]==1 and 35<=p.GetArea()<=20000 and municipal.Contains(p.Centroid()):target.add(i)
print('target',len(target),flush=True);out=[];rej=collections.Counter();hits=collections.Counter()
with zipfile.ZipFile(sys.argv[2])as z:
 with z.open(next(n for n in z.namelist()if n.endswith('building.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    p=geom(o)
    if p and p.IsValid()and not p.IsEmpty()and p.GetGeometryName()=='POLYGON' and 35<=p.GetArea()<=40000 and municipal.Contains(p.Centroid()):
     near={j for c in cells(p)for j in grid.get(c,[])};ar=[]
     for j in near:
      q=polys[j]
      if not q.Intersects(p):continue
      a=q.Intersection(p).GetArea()
      if a/max(1,q.GetArea())>=.04:hits[j]+=1
      if a>max(.35,p.GetArea()*.001):ar.append((a,j))
     if o.findtext('./{*}currentUse','')=='3_industrial' and any(j in target for a,j in ar):
      if any(a/polys[j].GetArea()<.95 for a,j in ar):rej['component coverage']+=1
      else:
       U=None;tot=0
       for a,j in ar:
        q=polys[j];tot+=q.GetArea();U=q.Clone()if U is None else U.Union(q)
       S=U.Intersection(p).GetArea();u=S/U.GetArea();v=S/p.GetArea()
       if min(u,v)<.95 or tot-U.GetArea()>.20:rej['group coverage/overlap']+=1
       else:
        rec=[]
        for a,j in ar:
         if j not in target:continue
         q,h,k,id,profile,fl,*_=rows[j];x,z=inv.center(q);A,B=e+x*ex+z*ez,n+x*nx+z*nz
         rec.append(dict(id=id,source='sector'if j<len(D['b'])else'expansion',frame=f'{int(A//600)*600}-{int(B//600)*600}',oldProfile=profile,oldHeight=h,oldLevels=fl,area=round(polys[j].GetArea(),3),componentCoverage=round(a/polys[j].GetArea(),6),groupCoverage=round(u,6),parentCoverage=round(v,6),groupIDs=sorted(rows[i][3]for _,i in ar)))
        out.append(([(j,rows[j][3])for a,j in ar if j in target],rec))
    o.clear()
   elif k=='featureMember':o.clear()
final=[]
for grp,rec in out:
 if any(hits[j]!=1 for j,_ in grp):rej['competing parent']+=1;continue
 final.extend(rec)
print('qualified',len(final),collections.Counter(x['frame']for x in final),rej)
Path(sys.argv[3]).write_text(json.dumps(final,ensure_ascii=False,separators=(',',':')))
