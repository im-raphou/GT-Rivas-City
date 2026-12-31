"""Public sports-centre exterior parts from Catastro BU. No private interior/access."""
import json,sys,zipfile,collections
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr
R=Path(sys.argv[1]);sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
D,E=inv.d,inv.e;rows=D['b']+E['b'];ids={'412013101','416810061','583370564','189184502','189184503','1074630680'}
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
targets={r[3]:(poly(r[0]),r)for r in rows if r[3]in ids}
print([(k,v[0].GetArea(),v[1][1])for k,v in targets.items()],flush=True)
parents={}
with zipfile.ZipFile(sys.argv[2])as z:
 with z.open(next(n for n in z.namelist()if n.endswith('building.gml')))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='Building':
    g=geom(o)
    if g and g.IsValid() and not g.IsEmpty():
     for id,(q,r)in targets.items():
      if g.Intersects(q):
       a=g.Intersection(q).GetArea();cov=a/q.GetArea();rev=a/g.GetArea()
       if cov>.05 and rev>.05:
        ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','')
        print(id,'cover',round(cov,3),'reverse',round(rev,3),'area',round(g.GetArea()),'use',o.findtext('./{*}currentUse',''),flush=True)
        if cov>.94 and (rev>.94 or (id=='416810061' and rev>.50)):parents[ref]=(id,g,q,cov,rev,o.findtext('./{*}currentUse',''))
    o.clear()
   elif k=='featureMember':o.clear()
parts=collections.defaultdict(list)
with zipfile.ZipFile(sys.argv[2])as z:
 with z.open(next(n for n in z.namelist()if 'buildingpart.gml'in n.lower()))as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    ref=o.findtext('./{*}inspireId/{*}Identifier/{*}localId','').split('_part')[0]
    if ref in parents:
     nf=o.findtext('./{*}numberOfFloorsAboveGround','0');nf=int(nf)if nf.isdigit()else 0
     g=geom(o)
     if g and g.IsValid() and g.GetArea()>.20:parts[ref].append((nf,g))
    o.clear()
   elif k=='featureMember':o.clear()
def rings(g):return [[[round(x,4),round(z,4)] for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]]for i in range(g.GetGeometryCount())]
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryCount():
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
out=[]
for ref,(id,g,q,cov,rev,use)in parents.items():
 ps=parts[ref];print('match',id,'use',use,[(l,round(a.GetArea()))for l,a in ps],flush=True)
 vals=[(l,rings(x))for l,a in ps for x in members(a.Intersection(q))if x.GetArea()>.10]
 out.append(dict(id=id,coverage=cov,reverse=rev,sourceUse=use,old=targets[id][1],parts=vals,parent=[rings(x)for x in members(g)],fullParts=[(l,rings(x))for l,a in ps for x in members(a)if x.GetArea()>.10]))
Path(sys.argv[3]).write_text(json.dumps(out,separators=(',',':'),ensure_ascii=False))
