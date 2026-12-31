"""Upper-floor coverage of the proposed courtyard surrounds. No addresses."""
import json,sys,zipfile,math
from pathlib import Path
from collections import defaultdict
from xml.etree import ElementTree as ET
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for ring in [q,*holes]:
  g=ogr.Geometry(ogr.wkbLinearRing)
  for a,b in ring:g.AddPoint_2D(a,b)
  g.CloseRings();p.AddGeometry(g)
 return p if p.IsValid() else p.Buffer(0)
a=json.load(open(sys.argv[2]));ids=set(a)
p={i:poly(v['outline'],v['holes']) for i,v in a.items()}
def cells(g):
 l,r,t,b=g.GetEnvelope();return [(x,z) for x in range(math.floor(l/45),math.floor(r/45)+1) for z in range(math.floor(t/45),math.floor(b/45)+1)]
grid=defaultdict(set)
for i,g in p.items():
 for c in cells(g):grid[c].add(i)
by=defaultdict(dict)
with zipfile.ZipFile(sys.argv[1]) as z:
 with z.open(next(n for n in z.namelist() if 'buildingpart.gml' in n.lower())) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    nf=o.findtext('.//{*}numberOfFloorsAboveGround','0');pl=o.find('.//{*}exterior/{*}LinearRing/{*}posList')
    if nf.isdigit() and 0<int(nf)<=16 and pl is not None and pl.text:
     vv=list(map(float,pl.text.split()));ps=list(zip(vv[::2],vv[1::2]))
     if len(ps)>=4:
      q=[inv.local(e,n) for e,n in ps];lo=min(x for x,z in q);hi=max(x for x,z in q);bo=min(z for x,z in q);to=max(z for x,z in q)
      ii={i for x in range(math.floor(lo/45),math.floor(hi/45)+1) for z in range(math.floor(bo/45),math.floor(to/45)+1) for i in grid.get((x,z),())}
      if ii:
       holes=[]
       for hh in o.findall('.//{*}interior/{*}LinearRing/{*}posList'):
        v=list(map(float,hh.text.split()));holes.append([inv.local(e,n) for e,n in zip(v[::2],v[1::2])])
       g=poly(q,holes)
       for i in ii:
        if not p[i].Intersects(g):continue
        sec=p[i].Intersection(g)
        if sec.GetArea()>.12:
         n=int(nf);by[i][n]=sec if n not in by[i] else by[i][n].Union(sec)
    o.clear()
   elif k=='featureMember':o.clear()
out={}
for i,v in a.items():
 ranks=sorted([(round(g.GetArea()/p[i].GetArea(),5),n) for n,g in by[i].items()],reverse=True)
 out[i]=ranks
 print(i,v['floors'],ranks)
Path(sys.argv[3]).write_text(json.dumps(out,indent=2))
