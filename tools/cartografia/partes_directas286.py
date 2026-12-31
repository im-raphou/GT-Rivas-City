"""Direct unambiguous Catastro BuildingPart-to-OSM exterior match.
For source parents that aggregate multiple mapped structures, use individual
surface parts instead of inferring the parent's overall floor count. No raw
source reference, owner, or address retained, no interiors or accesses."""
from pathlib import Path
import math,json,sys,zipfile,re
from xml.etree import ElementTree as ET
from collections import defaultdict,Counter
from osgeo import ogr
R=Path(sys.argv[1]);sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
D,E=inv.d,inv.e;rows=D['b']+E['b'];cnt=Counter(r[3]for r in rows);existing=set()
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
 if id in existing or cnt[id]!=1 or k or profile not in ('house','apartments','shed','shops') or not 35<=p.GetArea()<=4000 or len(q)>160 or abs(p.GetArea()-inv.area(q))>.1 or not municipal.Contains(p.Centroid()):continue
 target[j]=(id,p,h,profile,floors)
print('target',len(target),flush=True)
parent={}
with zipfile.ZipFile(sys.argv[2])as z:
 with z.open(next(n for n in z.namelist()if n.endswith('building.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    use=o.findtext('./{*}currentUse','');ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','')
    if ref and use in ('1_residential','3_industrial','4_2_retail','4_1_office'):parent[ref]=use
    o.clear()
   elif k=='featureMember':o.clear()
matched=defaultdict(list);overlaps=defaultdict(list);allparts=Counter()
with zipfile.ZipFile(sys.argv[2])as z:
 with z.open(next(n for n in z.namelist()if 'buildingpart.gml'in n.lower()))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','').split('_part')[0];nf=o.findtext('./{*}numberOfFloorsAboveGround','0');nf=int(nf)if nf.isdigit()else 0
    g=geom(o)
    if g and g.IsValid() and not g.IsEmpty() and g.GetArea()>.20:
     allparts[ref]+=1
     hits=sorted((build[j].Intersection(g).GetArea(),j)for j in {j for c in cells(g)for j in grid.get(c,[])}if g.Intersects(build[j]))
     for ar,j in hits:
      if j not in target or ar<.25:continue
      id,q,h,profile,fl=target[j];cov=ar/q.GetArea();rev=ar/g.GetArea();overlaps[j].append(ar)
      if ref not in parent or nf<1 or nf>12 or cov<.94 or rev<.94 or g.GetGeometryName()!='POLYGON' or g.GetGeometryCount()!=1 or j!=hits[-1][1] or (len(hits)>1 and hits[-2][0]>.25):continue
      matched[j].append((ref,nf,cov,rev,ar,g.Clone()))
    o.clear()
   elif k=='featureMember':o.clear()
print('one-to-one candidate part matches',len(matched),flush=True)
out=[]
for j,hit in matched.items():
 if len(hit)!=1:rej['ambiguous']+=1;continue
 ref,lv,cov,rev,ar,g=hit[0];id,q,h,profile,fl=target[j]
 if sum(overlaps[j])-ar>.30:rej['other part']+=1;continue
 if any(q.Intersection(build[ii]).GetArea()>.25 for ii in {k for c in cells(q)for k in grid[c]if k!=j}):rej['neighbor']+=1;continue
 use=parent[ref];targetProfile='shed'if use=='3_industrial'else 'shops'if use=='4_2_retail'else 'apartments'if use=='4_1_office'else 'house'if profile=='house' else 'apartments'
 if targetProfile=='house'and lv>4:rej['house levels']+=1;continue
 if use=='1_residential' and profile not in ('house','apartments'):rej['residential disagreement']+=1;continue
 # Only exchange inferred heights or profile, never explicit conflicting floor tags without independent evidence.
 if fl and abs(int(fl)-lv)>1:rej['explicit disagreement']+=1;continue
 expected=lv*(2.78 if targetProfile=='house'else 2.99)+.47
 if abs(expected-h)<1.2 and targetProfile==profile:rej['already close']+=1;continue
 if allparts[ref]<2:rej['parent single part']+=1;continue
 x,z=inv.center(rows[j][0]);A,B=e+x*ex+z*ez,n+x*nx+z*nz
 out.append(dict(id=id,source='sector'if j<len(D['b'])else'expansion',frame=f'{math.floor(A/600)*600}-{math.floor(B/600)*600}',q=rows[j][0],levels=lv,oldHeight=h,oldLevels=fl,oldProfile=profile,profile=targetProfile,use=use,coverage=round(cov,6),reverse=round(rev,6),partArea=round(g.GetArea(),3),parentPartCount=allparts[ref]))
print('accepted',len(out),Counter(r['use']for r in out),Counter(r['frame']for r in out),rej,flush=True)
Path(sys.argv[3]).write_text(json.dumps(out,separators=(',',':')))
