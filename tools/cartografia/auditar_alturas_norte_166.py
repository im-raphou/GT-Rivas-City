import sys,json,math,zipfile,re
from pathlib import Path
from collections import defaultdict,Counter
from xml.etree import ElementTree as ET
from osgeo import ogr,gdal
import numpy as np
import inventario_fachadas as inv
gdal.UseExceptions()
ds=gdal.Open(sys.argv[2]);arr=ds.ReadAsArray();gt=ds.GetGeoTransform()
dx,dy=gt[1],-gt[5];E0,N0,ex,nx,ez,nz=inv.relief['georef']
xmin,xmax,ymin,ymax=gt[0],gt[0]+ds.RasterXSize*dx,gt[3]-ds.RasterYSize*dy,gt[3]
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
    num=o.findtext('.//{*}numberOfDwellings','')
    floors=o.findtext('.//{*}numberOfFloorsAboveGround','')
    patches=o.findall('.//{*}PolygonPatch')
    for s in patches:
     pl=s.findtext('./{*}exterior/{*}LinearRing/{*}posList','')
     if not pl:continue
     xy=list(map(float,pl.split()));q=list(zip(xy[::2],xy[1::2]))
     if not any(xmin-30<e<xmax+30 and ymin-30<n<ymax+30 for e,n in q):continue
     holes=[]
     for r in s.findall('./{*}interior/{*}LinearRing/{*}posList'):
      v=list(map(float,r.text.split()));holes.append(list(zip(v[::2],v[1::2])))
     p=poly(q,holes)
     if not p or p.IsEmpty() or p.GetArea()<1:continue
     j=len(records);records.append((p,int(age) if age.isdigit() else 0,use,int(num) if num.isdigit() else None,int(floors) if floors.isdigit() else None))
     for c in cells(p):grid[c].append(j)
    o.clear()
   elif k=='featureMember':o.clear()
# Existing detailed objects and special cases are not overwritten.
existing=set()
for f in Path('src/places').glob('*.js'):
 if f.name in ['plantas_altas_data.js','plantas_bajas_data.js']:continue
 existing.update(re.findall(r'["\'](\d{6,})["\']',f.read_text()))
existing|=set(inv.d['coreFacade'])|set(inv.d['roofTiers'])
allrows=inv.d['b']+inv.e['b'];cnt=Counter(str(r[3])for r in allrows)
rej=Counter();candidates=[]
for q,h,k,i,prof,levels,*_ in inv.d['b']:
 i=str(i)
 if k or prof not in ('house','apartments') or cnt[i]!=1 or i in existing:continue
 p=poly([(E0+x*ex+z*ez,N0+x*nx+z*nz)for x,z in q])
 if not p.IsValid() or p.GetGeometryName()!='POLYGON' or p.GetArea()<65:continue
 l,r,b,t=p.GetEnvelope()
 if not(xmin+2<l<r<xmax-2 and ymin+2<b<t<ymax-2):continue
 inner=p.Buffer(-1.5)
 if inner.IsEmpty():continue
 col0=max(0,int((l-gt[0])/dx));col1=min(ds.RasterXSize-1,int((r-gt[0])/dx)+1)
 row0=max(0,int((gt[3]-t)/dy));row1=min(ds.RasterYSize-1,int((gt[3]-b)/dy)+1)
 v=[]
 for row in range(row0,row1+1):
  for col in range(col0,col1+1):
   pt=ogr.Geometry(ogr.wkbPoint);pt.AddPoint_2D(gt[0]+(col+.5)*dx,gt[3]-(row+.5)*dy)
   if inner.Contains(pt):v.append(int(arr[row,col]))
 if len(v)<8:rej['small sample']+=1;continue
 good=sum(x>1 for x in v)/len(v);med=float(np.median(v));q25,q75=float(np.percentile(v,25)),float(np.percentile(v,75))
 if good<.88 or q75-q25>2.5 or not 3<=med<=35:rej['WCS weak']+=1;continue
 good=[];bad=[];uses=Counter();numset=set();floorSet=set();matches=0
 for j in sorted({j for c in cells(p) for j in grid.get(c,[])}):
  g,age,use,num,fl=records[j]
  if not p.Intersects(g):continue
  sec=p.Intersection(g)
  if sec is None or sec.GetArea()<.5:continue
  if 1900<=age<=2008 and use=='1_residential':
   good.append(sec)
   if sec.GetArea()>=.05*p.GetArea():numset.add(num);floorSet.add(fl);matches+=1
  else:bad.append(sec);uses[use]+=1
 cov=areaUnion(good)/p.GetArea();wrong=areaUnion(bad)/p.GetArea()
 if cov<.90 or wrong>.05:rej['date/use/coverage']+=1;continue
 style=prof
 # Single dwelling matched substantially, and low representative roof can be a chalet.
 # Require no contradictory source-level count.
 if numset=={1} and len(good)==1 and (floorSet.issubset({1,2,None})) and (levels<=2) and med<=9.5:style='house'
 if style==prof and abs(med-h)<1.8:rej['minor delta']+=1;continue
 if levels and abs(med-h)>4 and abs(med/3-levels)>1.3:rej['explicit floors discordant']+=1;continue
 c=inv.center(q)
 e,n=E0+c[0]*ex+c[1]*ez,N0+c[0]*nx+c[1]*nz
 candidates.append({'id':i,'oldHeight':h,'median':med,'iqr':q75-q25,'count':len(v),'coverage':round(cov,5),'oldProfile':prof,'candidateProfile':style,'sourceLevels':levels,'coordinate':[round(e,2),round(n,2)],'frame':f'{int(e//600)*600}-{int(n//600)*600}'})
print('records',len(records),'candidates',len(candidates),'rej',rej)
print('groups',Counter(x['frame']for x in candidates),'styles',Counter((x['oldProfile'],x['candidateProfile'])for x in candidates))
Path(sys.argv[3]).write_text(json.dumps(candidates,indent=2))
