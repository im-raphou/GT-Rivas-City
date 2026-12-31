"""Read-only candidates for missing model masses based on public DGC BU.
No cadastral IDs, addresses, occupancies or owners emitted.
A candidate is not a building addition; PNOA correspondence and prior
rendered geometry, roads and parcel checks are required before modeling."""
import json,sys,math,collections,zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr
R=Path(sys.argv[1]);sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
D,E=inv.d,inv.e;rows=D['b']+E['b'];l,t,r,b=E['bounds'];H=inv.relief;e,n,ex,nx,ez,nz=H['georef']
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  a=ogr.Geometry(ogr.wkbLinearRing)
  for v in xy:a.AddPoint_2D(*v)
  a.CloseRings();p.AddGeometry(a)
 return p if p.IsValid() else p.Buffer(0)
def geom(o):
 out=None
 for z in o.findall('.//{*}PolygonPatch'):
  def read(n):
   vs=list(map(float,n.text.split()));return [inv.local(x,y)for x,y in zip(vs[::2],vs[1::2])]
  q=z.find('./{*}exterior/{*}LinearRing/{*}posList')
  if q is not None and q.text:
   a=poly(read(q),[read(h)for h in z.findall('./{*}interior/{*}LinearRing/{*}posList')]);out=a if out is None else out.Union(a)
 return out
def cells(g,margin=0):
 a,c,b,d=g.GetEnvelope();return[(x,z)for x in range(math.floor((a-margin)/50),math.floor((c+margin)/50)+1)for z in range(math.floor((b-margin)/50),math.floor((d+margin)/50)+1)]
lon0,lat0=D['origin'];scale=111320*math.cos(math.radians(lat0));local=lambda a,b:((a-lon0)*scale,(lat0-b)*111132)
bd=json.loads((R/'data/municipal_boundary_209.geojson').read_text())['features'][0]['geometry']['coordinates']
municipal=poly([local(a,b)for a,b,*_ in bd[0]],[[local(a,b)for a,b,*_ in ring]for ring in bd[1:]])
build=[];grid=collections.defaultdict(list)
for q,h,k,id,profile,*_ in rows:
 if len(q)<3:continue
 g=poly(q)
 if not g.IsValid()or g.IsEmpty():continue
 i=len(build);build.append(g)
 for c in cells(g):grid[c].append(i)
# Exclude any overlap with mapped named road corridor and all road axes,
# including paths. This is conservative (road buffer approximate).
roads=[];roadgrid=collections.defaultdict(list)
for q,w,k,name,*_ in D['r']+E['r']:
 if len(q)<2:continue
 g=ogr.Geometry(ogr.wkbLineString)
 for a,b0 in q:g.AddPoint_2D(a,b0)
 g=g.Buffer(max(.8,w/2)+1.4,4);i=len(roads);roads.append(g)
 for c in cells(g):roadgrid[c].append(i)
out=[];reasons=collections.Counter()
with zipfile.ZipFile(sys.argv[2]) as z:
 with z.open(next(n for n in z.namelist()if n.endswith('building.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    g=geom(o)
    if g and g.IsValid() and not g.IsEmpty() and g.GetGeometryName()=='POLYGON' and 60<=g.GetArea()<=6000 and g.GetGeometryCount()==1:
     x,z=g.Centroid().GetPoint()[:2]
     if l+10<x<r-10 and t+10<z<b-10 and municipal.Contains(g.Centroid()):
      near={j for c in cells(g,3)for j in grid.get(c,[])}
      if any(build[j].Distance(g)<1.2 for j in near):reasons['near existing']+=1
      elif any(roads[j].Intersects(g)for c in cells(g)for j in roadgrid.get(c,[])):reasons['roads']+=1
      else:
       # Model only external generic silhouette once source validated.
       p=[[round(a,2),round(b,2)]for a,b,*_ in g.GetGeometryRef(0).GetPoints()[:-1]]
       if len(p)<=80:
        X,N=e+x*ex+z*ez,n+x*nx+z*nz
        out.append({'center':[round(x,2),round(z,2)],'frame':f'{int(X//600)*600}-{int(N//600)*600}','area':round(g.GetArea(),2),'q':p,'category':o.findtext('./{*}currentUse','unknown')})
    o.clear()
   elif k=='featureMember':o.clear()
out.sort(key=lambda r:-r['area']);Path(sys.argv[3]).write_text(json.dumps(out,separators=(',',':'),ensure_ascii=False));print('candidate count',len(out),'reasons',reasons,'frames',collections.Counter(r['frame']for r in out).most_common(10));print([(r['frame'],r['area'],r['category'],r['center'])for r in out[:12]])
