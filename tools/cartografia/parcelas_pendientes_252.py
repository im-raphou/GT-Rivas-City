"""Read-only candidate scan: public CP parcels not yet modeled, associated
to a single source-confirmed exterior house outline. No cadastral refs,
addresses, owners, entrances or sensitive attributes exported.
Visual and actual-game checks required before any model insertion.
"""
import json,sys,zipfile,math,collections
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr
R=Path(sys.argv[1]);sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
D,E=inv.d,inv.e; e,n,ex,nx,ez,nz=inv.relief['georef']
def poly(q,holes=[]):
 g=ogr.Geometry(ogr.wkbPolygon)
 for ring in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for xy in ring:t.AddPoint_2D(*xy)
  t.CloseRings();g.AddGeometry(t)
 return g if g.IsValid() else g.Buffer(0)
def line(q):
 g=ogr.Geometry(ogr.wkbLineString)
 for a in q:g.AddPoint_2D(*a)
 return g
def cells(g,margin=0):
 l,r,t,b=g.GetEnvelope()
 return [(i,j)for i in range(math.floor((l-margin)/50),math.floor((r+margin)/50)+1)for j in range(math.floor((t-margin)/50),math.floor((b+margin)/50)+1)]
def decode(f,key):return json.JSONDecoder().raw_decode((R/f).read_text().split('const '+key+'=',1)[1])[0]
confirmed=set()
for f,key in [('src/places/alturas_bordes_data.js','coreEdgeFit'),('src/places/alturas_este_norte_data.js','residentialEastData'),('src/places/alturas_oeste_data.js','westCoreFit')]:
 a=decode(f,key)
 confirmed.update(str(k) for k,v in a.items() if v.get('profile')=='house')
build=[];grid=collections.defaultdict(list)
for row in D['b']+E['b']:
 q,h,k,id,profile,*_=row
 if len(q)<3:continue
 g=poly(q)
 if not g.IsValid()or g.IsEmpty()or g.GetGeometryName()!='POLYGON':continue
 i=len(build);build.append((str(id),g,profile=='house' or str(id) in confirmed))
 for c in cells(g):grid[c].append(i)
for v in (244,246,248):
 for a in decode(f'src/places/faltantes_catastro{v}_data.js',f'dgcMissing{v}'):
  g=poly(a['q'])
  i=len(build);build.append((a['id'],g,a['type']=='house'))
  for c in cells(g):grid[c].append(i)
Y=json.loads((R/'data/urban_plots.json').read_text());yards=[];yg=collections.defaultdict(list)
for r in Y['plots']:
 g=poly(r[0],r[1:])
 if g.IsEmpty():continue
 i=len(yards);yards.append(g)
 for c in cells(g):yg[c].append(i)
roads=[];rg=collections.defaultdict(list)
for q,w,k,*_ in D['r']+E['r']:
 if len(q)<2:continue
 g=line(q).Buffer(w/2+(1.25 if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street') else .4),4)
 i=len(roads);roads.append(g)
 for c in cells(g):rg[c].append(i)
def near(g,idx):return {j for c in cells(g)for j in idx.get(c,[])}
out=[];reasons=collections.Counter()
with zipfile.ZipFile(sys.argv[2]) as z:
 with z.open(next(n for n in z.namelist()if n.endswith('cadastralparcel.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='CadastralParcel':
    gg=o.find('./{*}geometry')
    if gg is not None:
     for pp in gg.findall('.//{*}PolygonPatch'):
      def read(node):
       v=list(map(float,node.text.split()));return [inv.local(x,y) for x,y in zip(v[::2],v[1::2])]
      a=pp.find('./{*}exterior/{*}LinearRing/{*}posList')
      if a is None or not a.text:continue
      g=poly(read(a),[read(h) for h in pp.findall('./{*}interior/{*}LinearRing/{*}posList')])
      area=g.GetArea()
      if not 95<=area<=1000 or g.GetGeometryName()!='POLYGON' or g.GetGeometryCount()!=1:continue
      matches=[];others=[]
      for j in near(g,grid):
       id,h,house=build[j]
       if not h.Intersects(g):continue
       v=h.Intersection(g).GetArea();ha=h.GetArea()
       if v<=.1:continue
       if house and 35<=ha<=450 and v/ha>=.96 and ha<=area*.83:matches.append((id,h,v))
       elif v>max(5,ha*.10):others.append((id,v))
      if len(matches)!=1 or others:reasons['ambiguous']+=1;continue
      if sum(yards[j].Intersection(g).GetArea()for j in near(g,yg) if yards[j].Intersects(g))>1:reasons['previous yard']+=1;continue
      if sum(roads[j].Intersection(g).GetArea()for j in near(g,rg) if roads[j].Intersects(g))>min(12,area*.06):reasons['road overlap']+=1;continue
      x,z0=g.Centroid().GetPoint()[:2];E0=e+x*ex+z0*ez;N0=n+x*nx+z0*nz
      q=[[round(x,3),round(z,3)]for x,z,*_ in g.GetGeometryRef(0).GetPoints()[:-1]]
      id,h,v=matches[0]
      out.append({'house':id,'area':round(area,3),'coverage':round(v/h.GetArea(),6),'frame':f'{int(E0//600)*600}-{int(N0//600)*600}','q':q})
    o.clear()
   elif k=='featureMember':o.clear()
# A single mapped outline cannot validate multiple cadastral polygons.
counts=collections.Counter(x['house']for x in out);out=[a for a in out if counts[a['house']]==1]
print('candidate count',len(out),'reasons',reasons,'frames',collections.Counter(x['frame']for x in out).most_common(20))
Path(sys.argv[3]).write_text(json.dumps(out,separators=(',',':')))
