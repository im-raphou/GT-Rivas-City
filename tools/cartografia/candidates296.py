"""Conservative residential exterior height candidates: public BU parent/parts
and IGN MDSn E2.5. No names, addresses, catastral IDs or owner data emitted.
Requires one residential parent, dominant source roof level, robust heights,
no competing footprint. PNOA visual check required before applying."""
import json,re,math,sys,collections,zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr,gdal
import numpy as np
R,F=map(Path,sys.argv[1:]);sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
D,E=inv.d,inv.e;rows=D['b']+E['b'];cnt=collections.Counter(r[3]for r in rows);existing=set()
for p in (R/'src/places').glob('*.js'):existing.update(re.findall(r'["\']([0-9]{6,})["\']',p.read_text()))
existing.update(D.get('roofTiers',{}));existing.update(D.get('coreFacade',{}));e,n,ex,nx,ez,nz=inv.relief['georef']
def en(p):x,z=p;return e+x*ex+z*ez,n+x*nx+z*nz
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for rr in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for x,z,*_ in rr:t.AddPoint_2D(x,z)
  t.CloseRings();p.AddGeometry(t)
 return p if p.IsValid()else p.Buffer(0)
def geom(o):
 g=None
 for p in o.findall('.//{*}PolygonPatch'):
  def read(n):a=list(map(float,n.text.split()));return list(zip(a[::2],a[1::2]))
  q=p.find('./{*}exterior/{*}LinearRing/{*}posList')
  if q is not None and q.text:
   a=poly(read(q),[read(h)for h in p.findall('./{*}interior/{*}LinearRing/{*}posList')]);g=a if g is None else g.Union(a)
 return g
def cells(g):
 l,r,t,b=g.GetEnvelope();return[(x,y)for x in range(math.floor(l/48),math.floor(r/48)+1)for y in range(math.floor(t/48),math.floor(b/48)+1)]
lon,lat=D['origin'];scale=111320*math.cos(math.radians(lat));boundary=json.load(open(R/'data/municipal_boundary_209.geojson'))['features'][0]['geometry']['coordinates'];local=lambda x,y:en([(x-lon)*scale,(lat-y)*111132]);municipal=poly([local(x,y)for x,y,*_ in boundary[0]],[[local(x,y)for x,y,*_ in rr]for rr in boundary[1:]])
frames={p.stem for p in (F/'mds').glob('*.tif')if p.stat().st_size>100000 and p.open('rb').read(2)in (b'II',b'MM') and (F/'ortos'/f'{p.stem}.jpg').exists()};grid=collections.defaultdict(list);allp={};rej=collections.Counter();target={};tgrid=collections.defaultdict(list)
for i,r in enumerate(rows):
 q,h,k,id,profile,floors,*_=r
 if len(q)<3 or profile=='canopy':continue
 p=poly([en(a)for a in q]);
 if p.IsEmpty()or not p.IsValid()or p.GetGeometryName()!='POLYGON':continue
 allp[i]=p
 for c in cells(p):grid[c].append(i)
 if id in existing or cnt[id]!=1 or k or profile not in ('house','terrace') or not 45<=p.GetArea()<=550 or not municipal.Contains(p.Centroid()):continue
 X,Y=en(inv.center(q));frame=f'{math.floor(X/600)*600}-{math.floor(Y/600)*600}'
 if frame not in frames:continue
 target[i]=(r,p,frame)
for i,(r,p,f)in list(target.items()):
 if any(j!=i and p.Intersects(allp[j])and p.Intersection(allp[j]).GetArea()>1 for j in {j for c in cells(p)for j in grid[c]}):rej['overlap']+=1;target.pop(i);continue
 for c in cells(p):tgrid[c].append(i)
print('targets',len(target),flush=True);matches=collections.defaultdict(list);hits=collections.Counter()
with zipfile.ZipFile(F.parent/'ref292/BU28123.zip')as z:
 with z.open(next(n for n in z.namelist()if n.endswith('building.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    g=geom(o)
    if g and g.IsValid()and not g.IsEmpty():
     for i in {i for c in cells(g)for i in tgrid.get(c,[])}:
      p=target[i][1]
      if not g.Intersects(p):continue
      ar=g.Intersection(p).GetArea();cov,rev=ar/p.GetArea(),ar/g.GetArea()
      if cov<.04:continue
      hits[i]+=1
      if cov>=.93 and rev>=.93 and o.findtext('./{*}currentUse','')=='1_residential':matches[i].append((o.findtext('./{*}inspireId/{*}Identifier/{*}localId',''),cov,rev))
    o.clear()
   elif k=='featureMember':o.clear()
 good={v[0][0]:(i,v[0][1],v[0][2])for i,v in matches.items()if hits[i]==1 and len(v)==1};by=collections.defaultdict(list)
 with z.open(next(n for n in z.namelist()if 'buildingpart.gml'in n.lower()))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','').split('_part')[0];l=o.findtext('./{*}numberOfFloorsAboveGround','0')
    if ref in good and l.isdigit()and 1<=int(l)<=12:
     p=geom(o)
     if p and p.IsValid()and not p.IsEmpty():by[ref].append((int(l),p))
    o.clear()
   elif k=='featureMember':o.clear()
print('strong residential',len(good),flush=True);out=[];multi=[]
for ref,(i,cov,rev)in good.items():
 r,p,frame=target[i];q,h,k,id,profile,floors,*_=r;parts=by[ref]
 if not parts:rej['no floor evidence']+=1;continue
 areas=collections.Counter()
 for l,g in parts:
  if p.Intersects(g):areas[l]+=p.Intersection(g).GetArea()
 if not areas:continue
 L=areas.most_common(1)[0][0];dominant=areas[L]/p.GetArea();other=sum(v for l,v in areas.items()if l!=L)/p.GetArea()
 if not 1<=L<=3 or dominant<.95 or other>.025 or (floors and abs(floors-L)>1):
  rej['multi/levels']+=1;clip=[];union=None
  for l,g in parts:
   if not p.Intersects(g):continue
   a=p.Intersection(g)
   if a.GetArea()<.1:continue
   union=a if union is None else union.Union(a)
   def pieces(g):
    if g.IsEmpty():return
    if g.GetGeometryName()=='POLYGON':yield g
    else:
     for j in range(g.GetGeometryCount()):yield from pieces(g.GetGeometryRef(j))
   for b in pieces(a):
    if b.GetArea()<.1:continue
    rings=[[[round(x,4),round(z,4)]for X,Y,*_ in b.GetGeometryRef(j).GetPoints()[:-1]for x,z in [inv.local(X,Y)]]for j in range(b.GetGeometryCount())];clip.append([l,rings])
  if union:
   coverage=union.GetArea()/p.GetArea();overlap=sum(areas.values())/p.GetArea()-coverage
   multi.append({'id':id,'source':'sector'if i<len(D['b'])else'expansion','q':q,'frame':frame,'oldHeight':h,'oldLevels':floors,'parentMatch':cov,'reverse':rev,'partCoverage':coverage,'partOverlap':overlap,'parts':clip,'levels':dict(areas),'sector':inv.sector(*inv.center(q))})
  continue
 ds=gdal.Open(str(F/'mds'/f'{frame}.tif'));m=ds.ReadAsArray();x,dx,_,y,_,dy=ds.GetGeoTransform();assert dx==2.5 and dy==-2.5;inner=p.Buffer(-1.35);vals=[]
 if inner.IsEmpty():continue
 l,rr,t,b=inner.GetEnvelope()
 if not(x+2<l<rr<x+m.shape[1]*dx-2 and y+m.shape[0]*dy+2<t<b<y-2):rej['frame border']+=1;continue
 for i0 in range(max(0,int((y-b)/-dy)-1),min(m.shape[0],int((y-t)/-dy)+2)):
  for j in range(max(0,int((l-x)/dx)-1),min(m.shape[1],int((rr-x)/dx)+2)):
   pt=ogr.Geometry(ogr.wkbPoint);pt.AddPoint_2D(x+(j+.5)*dx,y+(i0+.5)*dy)
   if inner.Contains(pt):vals.append(float(m[i0,j]))
 if len(vals)<7:rej['few samples']+=1;continue
 v=np.array(vals);p10,p20,med,p80,p90=np.percentile(v,[10,20,50,80,90]);
 if (v>=2).mean()<.95 or p90-p10>2.6 or p80-p20>1.8 or not 2.5<=med<=12 or abs(med-(L*2.95+.35))>1.55:rej['height uncertainty']+=1;continue
 if not 0.9<=abs(med-h)<=5:rej['delta']+=1;continue
 out.append({'id':id,'source':'sector'if i<len(D['b'])else'expansion','q':q,'frame':frame,'oldHeight':h,'oldLevels':floors,'levels':L,'newHeight':float(med),'area':round(p.GetArea(),2),'coverage':cov,'reverse':rev,'dominant':dominant,'other':other,'samples':len(vals),'mds':[float(z)for z in [p10,p20,med,p80,p90]],'sector':inv.sector(*inv.center(q))})
print('selected',len(out),collections.Counter(o['frame']for o in out),rej,flush=True);(F/'candidates296.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')));(F/'multi296.json').write_text(json.dumps(multi,ensure_ascii=False,separators=(',',':')))
