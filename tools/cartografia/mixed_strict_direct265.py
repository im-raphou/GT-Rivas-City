"""Public DGC above-ground levels on currently unadjusted exterior building
footprints. Require single layer, near-complete coverage, no neighbors.
Use only residential parent/building part geometry; no owner/address data."""
import json,re,math,sys,collections,zipfile
from pathlib import Path
from osgeo import ogr
from xml.etree import ElementTree as ET
R=Path(sys.argv[1]);sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.d,inv.e;rows=D['b']+E['b'];cnt=collections.Counter(r[3]for r in rows);existing=set()
for f in (R/'src/places').glob('*.js'):
 if f.name=='tonos_cubiertas_221_data.js':continue
 existing.update(re.findall(r'["\']([0-9]{6,})["\']',f.read_text()))
existing.update(D.get('roofTiers',{}));existing.update(D.get('coreFacade',{}))
orE,orN,ex,nx,ez,nz=inv.relief['georef']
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
  def read(n):
   a=list(map(float,n.text.split()));return [inv.local(x,y)for x,y in zip(a[::2],a[1::2])]
  q=z.find('./{*}exterior/{*}LinearRing/{*}posList')
  if q is not None and q.text:
   a=poly(read(q),[read(h)for h in z.findall('./{*}interior/{*}LinearRing/{*}posList')]);out=a if out is None else out.Union(a)
 return out
def cells(g):
 l,r,t,b=g.GetEnvelope();return[(x,z)for x in range(math.floor(l/45),math.floor(r/45)+1)for z in range(math.floor(t/45),math.floor(b/45)+1)]
lon0,lat0=D['origin'];scale=111320*math.cos(math.radians(lat0));local=lambda a,b:((a-lon0)*scale,(lat0-b)*111132)
bd=json.loads((R/'data/municipal_boundary_209.geojson').read_text())['features'][0]['geometry']['coordinates'];municipal=poly([local(a,b)for a,b,*_ in bd[0]],[[local(a,b)for a,b,*_ in rr]for rr in bd[1:]])
allgeom={};grid=collections.defaultdict(list);target={};tg=collections.defaultdict(list)
for j,(q,h,k,id,profile,floors,*_)in enumerate(rows):
 if len(q)<3 or profile=='canopy':continue
 g=poly(q)
 if g.IsEmpty()or not g.IsValid()or g.GetGeometryName()!='POLYGON'or abs(g.GetArea()-inv.area(q))>.1:continue
 allgeom[j]=g
 for c in cells(g):grid[c].append(j)
 if id in existing or cnt[id]!=1 or k or profile not in ('house','apartments') or not 38<=g.GetArea()<=1600 or len(q)>160 or not municipal.Contains(g.Centroid()):continue
 target[j]=(id,g,h,floors,profile,q)
 for c in cells(g):tg[c].append(j)
print('target',len(target),flush=True)
# Use the parent only as a type verification; a shared wall/parent across adosados is possible.
resParents=set();otherParents=set()
with zipfile.ZipFile(sys.argv[2])as z:
 with z.open(next(n for n in z.namelist()if n.endswith('building.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    g=geom(o)
    if g and not g.IsEmpty()and g.IsValid():
     ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','')
     if ref:
      if o.findtext('./{*}currentUse','')=='1_residential':resParents.add(ref)
      else:otherParents.add(ref)
    o.clear()
   elif k=='featureMember':o.clear()
# intersect all source parts, including ambiguous non-residential/unknown-level.
parts=collections.defaultdict(list);rs=collections.Counter()
with zipfile.ZipFile(sys.argv[2])as z:
 with z.open(next(n for n in z.namelist()if 'buildingpart.gml'in n.lower()))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','').split('_part')[0];nf=o.findtext('./{*}numberOfFloorsAboveGround','0');nf=int(nf)if nf.isdigit()else 0
    g=geom(o)
    if g and not g.IsEmpty()and g.IsValid()and g.GetArea()>.20:
     for j in {j for c in cells(g)for j in tg.get(c,[])}:
      p=target[j][1]
      if g.Intersects(p):
       sec=g.Intersection(p);area=sec.GetArea()
       if area>.12:parts[j].append((nf if ref in resParents else 0,sec,ref,area/g.GetArea()))
    o.clear()
   elif k=='featureMember':o.clear()

def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryCount():
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def merge(gs):
 out=None
 for g in gs:out=g.Clone()if out is None else out.Union(g)
 return out
def rings(g):return [[[round(x,5),round(z,5)]for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]]for i in range(g.GetGeometryCount())]
def linelen(g):
 if g.GetGeometryName()in('LINESTRING','LINEARRING','MULTILINESTRING'):return g.Length()
 if g.GetGeometryCount():return sum(linelen(g.GetGeometryRef(i))for i in range(g.GetGeometryCount()))
 return 0
out={};audit=[]
for j,(id,p,h,floors,profile,q)in target.items():
 arr=parts[j]
 if not arr:rs['no source']+=1;continue
 if any(n<1 or n>14 for n,g,ref,reverse in arr):rs['unknown/nonresidential part']+=1;continue
 by={};refs=set()
 for n,g,ref,reverse in arr:by[n]=g if n not in by else by[n].Union(g);refs.add(ref)
 if len(by)<2:rs['uniform levels']+=1;continue
 area=p.GetArea()
 if any(g.GetArea()>max(4,area*.02)and reverse<.90 for n,g,ref,reverse in arr):rs['reverse coverage']+=1;continue
 if any(s.GetArea()<max(2,area*.008)for s in by.values()):rs['tiny independent level']+=1;continue
 if len(by)>5 or max(by)>8:rs['complex levels']+=1;continue
 u=merge(by.values());cov=u.GetArea()/area;over=sum(v.GetArea()for v in by.values())-u.GetArea()
 if cov<.98 or over>max(.04,area*.001)or p.Difference(u.Buffer(.35,4)).GetArea()>max(.12,area*.0015):rs['coverage/overlap']+=1;continue
 if any(p.Intersects(allgeom[ii])and p.Intersection(allgeom[ii]).GetArea()>1 for ii in {k for c in cells(p)for k in grid[c]if k!=j}):rs['neighbor overlap']+=1;continue
 try:
  used=None;clean={}
  for n,g in sorted(by.items(),reverse=True):
   if used is not None:g=g.Difference(used)
   keep=[v for v in members(g)if v.GetArea()>=.35]
   if not keep:continue
   g=merge(keep);clean[n]=g;used=g if used is None else used.Union(g)
  if used is None or used.GetArea()/area<.98:rs['tiny gaps']+=1;continue
  # Only tiny perimeter slivers within 0.35m of confirmed source; never
  # extrapolate an internal missing body. Assign to adjoining source boundary.
  for gap in members(p.Difference(used)):
   if gap.GetArea()<1e-8:continue
   _,_,n=max((linelen(gap.Boundary().Intersection(a.Boundary())),-gap.Distance(a),n)for n,a in clean.items())
   clean[n]=clean[n].Union(gap)
  vals=[]
  for n,g in sorted(clean.items()):
   for f in members(g):
    if f.GetArea()<.003:continue
    rr=rings(f);v=poly(rr[0],rr[1:])
    if not v.IsValid()or abs(v.GetArea()-f.GetArea())>.018:raise ValueError()
    for part in members(v):
     if part.GetArea()>=.003:vals.append((n,rings(part),part.Clone()))
  if len(vals)>10 or sum(len(r)for _,rr,_ in vals for r in rr)>190:rs['complexity']+=1;continue
  u=merge([a[2]for a in vals]);err=p.SymmetricDifference(u).GetArea();shared=sum(a[2].GetArea()for a in vals)-u.GetArea()
  if err>max(.065,area*.00004)or shared>.025:rs['serialized gap']+=1;continue
 except Exception:rs['invalid geometry']+=1;continue
 if len(set(n for n,rr,g in vals))<2:rs['lost level']+=1;continue
 x,z=inv.center(q);a=orE+x*ex+z*ez;b=orN+x*nx+z*nz
 zone=f'{math.floor(a/600)*600}-{math.floor(b/600)*600}'
 core=j<len(D['b'])
 out[id]={'group':zone,'areaGroup':zone,'parts':[[n,rr[0]if core else rr]for n,rr,_ in vals],'tone':'original','edgeBatch':265,'edgeMethod':'strict-direct-parts','profile':profile}
 if core:out[id]['holes']={str(i):rr[1:]for i,(_,rr,_)in enumerate(vals)if len(rr)>1}
 audit.append({'id':id,'source':'sector'if core else'expansion','zone':zone,'levels':sorted(by),'profile':profile,'oldHeight':h,'coverage':round(cov,6),'area':round(area,3),'difference':round(err,5),'parts':len(vals)})
print('candidates',len(out),collections.Counter(x['zone']for x in audit),rs,flush=True)
Path(sys.argv[3]).write_text(json.dumps({'records':out,'audit':audit},separators=(',',':')))
