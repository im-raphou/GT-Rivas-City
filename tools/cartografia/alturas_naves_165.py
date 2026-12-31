import sys,json,math,zipfile
from pathlib import Path
from collections import defaultdict,Counter
from xml.etree import ElementTree as ET
from osgeo import ogr,gdal
import numpy as np
import inventario_fachadas as inv
D={str(r[3]):r for r in inv.d['b']};E0,N0,ex,nx,ez,nz=inv.relief['georef']
def poly(q,holes=[]):
 g=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  r=ogr.Geometry(ogr.wkbLinearRing)
  for x,y in xy:r.AddPoint_2D(x,y)
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid() else g.Buffer(0)
def cells(p):
 l,r,b,t=p.GetEnvelope()
 return [(i,j)for i in range(math.floor(l/30),math.floor(r/30)+1)for j in range(math.floor(b/30),math.floor(t/30)+1)]
def areaUnion(rows):
 g=None
 for p in rows:g=p if g is None else g.Union(p)
 return g.GetArea() if g else 0
grid=defaultdict(list);records=[]
with zipfile.ZipFile(sys.argv[1]) as z:
 with z.open(next(n for n in z.namelist() if 'building.gml' in n)) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    age=o.findtext('.//{*}dateOfConstruction/{*}DateOfEvent/{*}end','')[:4]
    use=o.findtext('.//{*}currentUse','')
    patches=o.findall('.//{*}PolygonPatch')
    for s in patches:
     pl=s.findtext('./{*}exterior/{*}LinearRing/{*}posList','')
     if not pl:continue
     xy=list(map(float,pl.split()));q=list(zip(xy[::2],xy[1::2]))
     if not any(453580<e<454920 and 4465780<n<4467120 for e,n in q):continue
     holes=[]
     for r in s.findall('./{*}interior/{*}LinearRing/{*}posList'):
      v=list(map(float,r.text.split()));holes.append(list(zip(v[::2],v[1::2])))
     p=poly(q,holes)
     if not p or p.IsEmpty() or p.GetArea()<1:continue
     j=len(records);records.append((p,int(age) if age.isdigit() else 0,use))
     for c in cells(p):grid[c].append(j)
    o.clear()
   elif k=='featureMember':o.clear()
# For the old first-coverage normalized elevation grid, measure interior
# pixels only. Coverage and roof age must agree with today's Catastro and PNOA.
gdal.UseExceptions()
ds=gdal.Open(sys.argv[2]);arr=ds.ReadAsArray();gt=ds.GetGeoTransform()
assert gt[1]==2.5 and gt[5]==-2.5
root=Path(__file__).resolve().parents[2]
f=root/'src/places/industrias_oeste_data.js'
reg=json.loads(f.read_text().split('const westIndustrialFit=')[1].strip().rstrip(';'))
priorIds={r['id'] for r in json.loads((root/'inventario/INDUSTRIAS-OESTE-v162.json').read_text())}
a=[]
for o in json.loads((root/'inventario/INDUSTRIAS-OESTE-v165.json').read_text()):
 if o['id'] in priorIds:continue
 q,h,k,i,prof,fl,*_=D[o['id']]
 p=poly([(E0+x*ex+z*ez,N0+x*nx+z*nz)for x,z in q])
 if not p.IsValid():continue
 l,r,b,t=p.GetEnvelope()
 if not(gt[0]+1<l<r<gt[0]+ds.RasterXSize*2.5-1 and gt[3]-ds.RasterYSize*2.5+1<b<t<gt[3]-1):continue
 inner=p.Buffer(-1.5)
 if inner.IsEmpty():continue
 cs=range(max(0,int((l-gt[0])/2.5)),min(ds.RasterXSize-1,int((r-gt[0])/2.5)+1)+1)
 rs=range(max(0,int((gt[3]-t)/2.5)),min(ds.RasterYSize-1,int((gt[3]-b)/2.5)+1)+1)
 v=[]
 for row in rs:
  for col in cs:
   pt=ogr.Geometry(ogr.wkbPoint);pt.AddPoint_2D(gt[0]+(col+.5)*2.5,gt[3]-(row+.5)*2.5)
   if inner.Contains(pt):v.append(int(arr[row,col]))
 if len(v)<8:continue
 good=sum(x>1 for x in v)/len(v);med=float(np.median(v));q25,q75=float(np.percentile(v,25)),float(np.percentile(v,75))
 a.append({'id':o['id'],'n':len(v),'modelH':h,'median':med,'iqr':q75-q25,'validFraction':round(good,3),'area':o['area']})
fits=[];rej=Counter()
for v in a:
 if v['id']=='670991176':continue
 if v['validFraction']<.9 or v['iqr']>2.5 or v['n']<12 or v['median']<3 or v['median']>20:rej['wcs weak']+=1;continue
 if abs(v['median']-v['modelH'])<2:rej['small diff']+=1;continue
 p=poly([(E0+x*ex+z*ez,N0+x*nx+z*nz)for x,z in D[v['id']][0]])
 good=[];bad=[]
 for i in sorted({i for c in cells(p) for i in grid.get(c,[])}):
  q,year,use=records[i]
  if not p.Intersects(q):continue
  sec=p.Intersection(q)
  if sec is None or sec.GetArea()<.5:continue
  (good if 1900<=year<=2008 and use=='3_industrial' else bad).append(sec)
 cov=areaUnion(good)/p.GetArea();wrong=areaUnion(bad)/p.GetArea()
 if cov<.90 or wrong>.05:rej['date/use/coverage']+=1;continue
 fits.append({**v,'oldIndustrialCoverage':round(cov,5),'otherCoverage':round(wrong,5)})
print('records',len(records),'fits',len(fits),'rejected',rej,'>=200m²',sum(v['area']>=200 for v in fits))
print('first',sorted(fits,key=lambda v:-v['area'])[:10])
for v in fits:
 reg[v['id']]['height']=v['median']
f.write_text('/* PNOA warehouse profile and older IGN normalized-height crosscheck; 2D collision retained. */\nconst westIndustrialFit='+json.dumps(reg,separators=(',',':'),sort_keys=True)+';\n')
(root/'inventario/ALTURAS-INDUSTRIALES-v165.json').write_text(json.dumps({'coverage':'IGN MDS normalizado edificación 2.5m, primera cobertura; Catastro actual anterior a 2009, orto v162','sampled':len(a),'accepted':len(fits),'rejected':dict(rej),'records':fits},indent=2)+'\n')
