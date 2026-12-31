"""Partial, source-confirmed two-level upper bodies. Separate method from
full-envelope cadastral matching: keep original one-level mass in unverified
residual; do not extend the verified upper part outside its measured shape.
No raw cadastral identifiers, addresses, owners, interiors or access data
written. Candidate only, visual review and live geometry QA required."""
import json,re,sys,collections,math,zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr
R=Path(sys.argv[1]).resolve();sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.d,inv.e;allrows=D['b']+E['b'];cnt=collections.Counter(r[3]for r in allrows)
targets={str(a['osm'])for file in sys.argv[4:]for a in json.loads(Path(file).read_text())}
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
  if out is not None and out.text:pp.append(poly(read(out),[read(h)for h in z.findall('./{*}interior/{*}LinearRing/{*}posList')]))
 return merge(pp)if pp else None
def cells(g):
 lo,hi,b,t=g.GetEnvelope();return[(x,z)for x in range(math.floor(lo/45),math.floor(hi/45)+1)for z in range(math.floor(b/45),math.floor(t/45)+1)]
def frame(q):
 x,z=inv.center(q);a=e+x*ex+z*ez;b=n+x*nx+z*nz
 return f'{math.floor(a/600)*600}-{math.floor(b/600)*600}'
def rings(g):return [[[round(x,5),round(z,5)]for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]]for i in range(g.GetGeometryCount())]
rows={};grid=collections.defaultdict(list);masks=collections.defaultdict(list);allpolys={};rej=collections.Counter()
for j,(q,h,k,id,profile,floors,*_) in enumerate(allrows):
 if len(q)<3 or profile=='canopy':continue
 g=poly(q)
 if g.IsEmpty()or not g.IsValid()or g.GetGeometryName()!='POLYGON'or abs(g.GetArea()-inv.area(q))>.1:continue
 allpolys[j]=g
 for c in cells(g):masks[c].append(j)
 if str(id)not in targets or id in existing or cnt[id]!=1 or profile!='house' or k or floors!=1 or len(q)>160 or not 38<=g.GetArea()<=320:continue
 rows[j]=(id,g,q,h,profile,floors,frame(q))
 for c in cells(g):grid[c].append(j)
print('target parents with existing one-storey mass',len(rows),flush=True)
matches=collections.defaultdict(list);overlaps=collections.defaultdict(int)
with zipfile.ZipFile(sys.argv[2])as z:
 with z.open(next(n for n in z.namelist()if n.endswith('building.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    g=geometry(o)
    if g and not g.IsEmpty()and g.IsValid():
     for j in {j for c in cells(g)for j in grid.get(c,[])}:
      p=rows[j][1]
      if not g.Intersects(p):continue
      a=p.Intersection(g).GetArea();rel=a/p.GetArea()
      if rel<.04:continue
      overlaps[j]+=1
      if o.findtext('./{*}currentUse','')!='1_residential'or o.findtext('./{*}numberOfDwellings','0')!='1':continue
      if rel<.93 or a/g.GetArea()<.93:continue
      ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','')
      if ref:matches[j].append((rel,a/g.GetArea(),ref,g.Clone()))
    o.clear()
   elif k=='featureMember':o.clear()
qualified={j:v[0]for j,v in matches.items()if len(v)==1 and overlaps[j]==1}
reverse={q[2]:j for j,q in qualified.items()}
assert len(reverse)==len(qualified)
parts=collections.defaultdict(list)
with zipfile.ZipFile(sys.argv[2])as z:
 with z.open(next(n for n in z.namelist()if 'buildingpart.gml'in n.lower()))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','').split('_part')[0];nf=o.findtext('./{*}numberOfFloorsAboveGround','0')
    if ref in reverse and nf.isdigit()and int(nf)>0:
     g=geometry(o)
     if g and not g.IsEmpty()and g.IsValid()and g.GetArea()>.20:parts[reverse[ref]].append((int(nf),g.Clone()))
    o.clear()
   elif k=='featureMember':o.clear()
out={};audit=[]
for j,match in qualified.items():
 id,p,q,h,profile,floors,fr=rows[j];area=p.GetArea()
 if any(p.Intersects(allpolys[ii])and p.Intersection(allpolys[ii]).GetArea()>1 for ii in {k for c in cells(p)for k in masks[c]if k!=j}):rej['neighbor overlap']+=1;continue
 arr=parts[j]
 if not arr or any(n>2 for n,g in arr):rej['more than two levels/unknown']+=1;continue
 u=merge(g for n,g in arr if n==2);low=merge(g for n,g in arr if n==1)
 if not u or not low or u.IsEmpty()or low.IsEmpty():rej['missing upper/lower']+=1;continue
 clipped=u.Intersection(p);up=clipped.GetArea();evidence=up/u.GetArea()
 if not 0.13<=up/area<=.50 or up<15 or evidence<.95 or u.Intersection(match[3]).GetArea()/u.GetArea()<.97:rej['upper coverage']+=1;continue
 if low.Intersection(clipped).GetArea()>max(.05,up*.002)or low.Intersection(p).GetArea()/area<.45:rej['overlapping/low evidence']+=1;continue
 base=p.Difference(clipped);vals=[]
 try:
  for level,shape in [(1,base),(2,clipped)]:
   for g in members(shape):
    if g.GetArea()<.003:continue
    rr=rings(g);v=poly(rr[0],rr[1:])
    if not v.IsValid()or abs(v.GetArea()-g.GetArea())>.018:raise ValueError()
    for part in members(v):
     if part.GetArea()>=.003:vals.append((level,rings(part),part.Clone()))
  if len(vals)>10 or sum(len(r)for _,rr,_ in vals for r in rr)>190:rej['complexity']+=1;continue
  total=merge([a[2]for a in vals]);err=p.SymmetricDifference(total).GetArea();over=sum(a[2].GetArea()for a in vals)-total.GetArea()
  if err>max(.07,area*.00004)or over>.025:rej['serialized gap']+=1;continue
 except Exception:rej['invalid geometry']+=1;continue
 core=j<len(D['b'])
 out[id]={'group':fr,'parts':[[level,rr[0]if core else rr]for level,rr,_ in vals],'tone':'original','areaGroup':fr,'edgeBatch':259,'edgeMethod':'partial-upper-evidence','profile':'house'}
 if core:out[id]['holes']={str(i):rr[1:]for i,(_,rr,_)in enumerate(vals)if len(rr)>1}
 audit.append({'id':id,'source':'sector'if core else'expansion','zone':fr,'area':round(area,3),'upperArea':round(up,3),'coverageOriginalUpper':round(evidence,6),'parentCoverage':round(match[0],6),'parentReverseCoverage':round(match[1],6),'lowerEvidence':round(low.Intersection(p).GetArea()/area,6),'difference':round(err,5),'parts':len(vals),'oldHeight':h})
print('parent matches',len(qualified),'accepted candidates',len(out),rej,flush=True)
Path(sys.argv[3]).write_text(json.dumps({'records':out,'audit':audit},separators=(',',':')))
