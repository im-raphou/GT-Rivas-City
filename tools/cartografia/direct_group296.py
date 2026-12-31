"""Direct public cadastral exterior contour candidates for five uniquely
matched residential blocks. No owner/address data, no raw source output.
Conservative geometry and collision change gates. Levels only (historical MDSn
zero in this neighborhood); metric heights are representative.
"""
import json,sys,zipfile,collections,math,itertools
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr
R,F=map(Path,sys.argv[1:]);sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
D,E=inv.d,inv.e;rows=D['b']+E['b'];old=json.load(open(F/'multi296.json'));ids={r['id']for r in old if 2<=len(r['levels']) and all(1<=int(l)<=3 for l in r['levels'])};target={r[3]:r for r in rows if r[3]in ids}
def poly(q,holes=(),repair=True):
 p=ogr.Geometry(ogr.wkbPolygon)
 for r in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for x,z,*_ in r:t.AddPoint_2D(x,z)
  t.CloseRings();p.AddGeometry(t)
 return p if not repair or p.IsValid()else p.Buffer(0)
def geom(o):
 u=None
 for p in o.findall('.//{*}PolygonPatch'):
  def read(n):a=list(map(float,n.text.split()));return [inv.local(x,y)for x,y in zip(a[::2],a[1::2])]
  q=p.find('./{*}exterior/{*}LinearRing/{*}posList')
  if q is not None and q.text:
   t=poly(read(q),[read(h)for h in p.findall('./{*}interior/{*}LinearRing/{*}posList')]);u=t if u is None else u.Union(t)
 return u
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 else:
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def rings(g):
 out=[]
 for i in range(g.GetGeometryCount()):
  q=[]
  for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]:
   t=[round(x,4),round(z,4)]
   if not q or q[-1]!=t:q.append(t)
  if len(q)>1 and q[0]==q[-1]:q.pop()
  if len(q)>=3:out.append(q)
 return out
def union(gs):
 u=None
 for g in gs:
  if not g.IsEmpty():u=g.Clone()if u is None else u.Union(g)
 return u
def line(q):
 p=ogr.Geometry(ogr.wkbLineString)
 for x,z in q:p.AddPoint_2D(x,z)
 return p
grid=collections.defaultdict(list);oldpolys={}
def cells(g):
 l,r,t,b=g.GetEnvelope();return[(x,z)for x in range(math.floor(l/48),math.floor(r/48)+1)for z in range(math.floor(t/48),math.floor(b/48)+1)]
for j,r in enumerate(rows):
 if len(r[0])<3 or r[4]=='canopy':continue
 g=poly(r[0]);
 if g.IsEmpty()or not g.IsValid():continue
 oldpolys[j]=g
 for c in cells(g):grid[c].append(j)
ps={id:poly(r[0])for id,r in target.items()};matches=collections.defaultdict(list);hits=collections.Counter();parents={}
with zipfile.ZipFile(F.parent/'ref292/BU28123.zip')as z:
 with z.open(next(n for n in z.namelist()if n.endswith('building.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    g=geom(o)
    if g and g.IsValid()and not g.IsEmpty():
     for id,p in ps.items():
      if not g.Intersects(p):continue
      ar=g.Intersection(p).GetArea();cov,rev=ar/p.GetArea(),ar/g.GetArea()
      if cov<.04:continue
      hits[id]+=1
      if cov>=.93 and rev>=.93 and o.findtext('./{*}currentUse','')=='1_residential':matches[id].append((o.findtext('./{*}inspireId/{*}Identifier/{*}localId',''),g.Clone(),cov,rev))
    o.clear()
   elif k=='featureMember':o.clear()
 for id,v in matches.items():
  if hits[id]==1 and len(v)==1:parents[v[0][0]]=(id,*v[0][1:])
 parts=collections.defaultdict(list)
 with z.open(next(n for n in z.namelist()if 'buildingpart.gml'in n.lower()))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','').split('_part')[0];l=o.findtext('./{*}numberOfFloorsAboveGround','0')
    if ref in parents and l.isdigit()and 1<=int(l)<=12:
     p=geom(o)
     if p and p.IsValid()and not p.IsEmpty():parts[ref].append((int(l),p))
    o.clear()
   elif k=='featureMember':o.clear()
road=[]
for q,w,k,*_ in D['r']+E['r']:
 if k in ('motorway','trunk','primary','secondary','tertiary','unclassified','residential','service','living_street','cycleway')or k.endswith('_link'):
  road.append(line(q).Buffer(max(.4,w*.5-.25),4))
out=[]
for ref,(id,g,cov,rev)in parents.items():
 if g.GetGeometryName()!='POLYGON':print('REJECT parent multipart',id);continue
 if g.GetGeometryCount()>1:print('REJECT parent rings',id,g.GetGeometryCount());continue
 area=g.GetArea();parts0=parts[ref];by={}
 for l,p in parts0:
  if not p.Intersects(g):continue
  q=p.Intersection(g)
  if q.GetArea()<.003:continue
  by[l]=q if l not in by else by[l].Union(q)
 if not by:continue
 u=union(by.values());coverage=u.GetArea()/area;over=(sum(x.GetArea()for x in by.values())-u.GetArea())/area
 if coverage<.998 or over>.001:print('REJECT part coverage',id,coverage,over);continue
 rr=rings(g);pnew=poly(rr[0],rr[1:],False)
 if not pnew.IsValid()or abs(pnew.GetArea()-area)>.03:print('REJECT parent serialization',id);continue
 newonly=pnew.Difference(ps[id]);others=[]
 for j in {j for c in cells(pnew)for j in grid[c]}:
  if rows[j][3]==id:continue
  p=oldpolys[j]
  if p.Intersects(pnew)and p.Intersection(pnew).GetArea()>.75:others.append((rows[j][3],round(p.Intersection(pnew).GetArea(),3)))
 roadConflict=sum(q.Intersection(newonly).GetArea()for q in road if q.Intersects(newonly))
 if roadConflict>.1:print('REJECT road conflict',id,others,roadConflict);continue
 vals=[];invalid=False
 for l,p in by.items():
  for q in members(p):
   if q.GetArea()<.003:continue
   rr2=rings(q);v=poly(rr2[0],rr2[1:],False)
   if not v.IsValid()or abs(v.GetArea()-q.GetArea())>.018:
    invalid=True;break
   vals.append((l,rr2,v))
 if invalid:print('REJECT invalid part',id);continue
 v=union(z[2]for z in vals);gap=v.SymmetricDifference(pnew).GetArea();shared=sum(z[2].GetArea()for z in vals)-v.GetArea()
 if gap>.08 or shared>.03 or len(vals)>45:print('REJECT part roundtrip',id,gap,shared,len(vals));continue
 o={'id':id,'source':'sector'if id in {r[3]for r in D['b']}else'expansion','old':target[id][0],'q':rr[0],'parts':[[l,r]for l,r,_ in vals],'oldHeight':target[id][1],'oldLevels':target[id][5],'profile':target[id][4],'sourceCoverage':coverage,'parentMatch':cov,'reverse':rev,'area':pnew.GetArea(),'oldArea':ps[id].GetArea(),'changedArea':pnew.SymmetricDifference(ps[id]).GetArea(),'newRoadOverlap':roadConflict,'otherFootprints':others,'partGap':gap,'partOverlap':shared,'levels':sorted(by),'sourceNote':'Catastro INSPIRE residential parent and parts, original source level counts; approximate meter heights, no raw catastral identifiers.'};out.append(o);print('ACCEPT',id,len(vals),o['changedArea'],o['levels'],flush=True)
# A coordinated replacement may cover an overlapping old approximation only
# when every conflicting old contour is also independently replaced, and new
# cadastral contours are mutually disjoint. Never relax conflicts with untouched geometry.
start=len(out);alive={o['id']:o for o in out};changed=True
while changed:
 changed=False
 for id,o in list(alive.items()):
  if any(k not in alive for k,v in o['otherFootprints']):
   print('REJECT untouched neighbor',id,o['otherFootprints']);alive.pop(id);changed=True
for id,o in list(alive.items()):
 p=poly(o['q'])
 for jd,v in list(alive.items()):
  if jd<=id:continue
  q=poly(v['q'])
  if p.Intersects(q) and p.Intersection(q).GetArea()>.025:
   print('REJECT new-new overlap',id,jd,p.Intersection(q).GetArea());alive.pop(id,None);alive.pop(jd,None)
changed=True
while changed:
 changed=False
 for id,o in list(alive.items()):
  if any(k not in alive for k,v in o['otherFootprints']):alive.pop(id);changed=True
out=list(alive.values());print('structurally eligible',start,'coordinated nonconflicting',len(out))
(F/'direct296_group_candidates.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')));print('selected',len(out))
