"""Read-only anonymous CP match for already verified missing residential footprints.
Require a unique cadastral plot containing >95% house area, no ownership or IDs.
Further guard against existing plot footprints, roads and prior scene before adding.
"""
import json,sys,zipfile,collections
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr
R=Path(sys.argv[1]);sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
def poly(q,holes=[]):
 g=ogr.Geometry(ogr.wkbPolygon)
 for ring in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for xy in ring:t.AddPoint_2D(*xy)
  t.CloseRings();g.AddGeometry(t)
 return g if g.IsValid() else g.Buffer(0)
rows=[a for a in json.loads(Path(sys.argv[2]).read_text()) if a['category']=='1_residential']
houses=[(a,poly(a['q'])) for a in rows]
matches=collections.defaultdict(list)
with zipfile.ZipFile(sys.argv[3]) as z:
 with z.open(next(n for n in z.namelist()if n.endswith('cadastralparcel.gml'))) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='CadastralParcel':
    gg=o.find('./{*}geometry')
    if gg is not None:
     for pp in gg.findall('.//{*}PolygonPatch'):
      def read(node):
       v=list(map(float,node.text.split()));return [inv.local(x,y) for x,y in zip(v[::2],v[1::2])]
      out=pp.find('./{*}exterior/{*}LinearRing/{*}posList')
      if out is None or not out.text:continue
      p=poly(read(out),[read(h)for h in pp.findall('./{*}interior/{*}LinearRing/{*}posList')])
      if p.GetArea()<60 or p.GetArea()>1000 or p.GetGeometryName()!='POLYGON':continue
      l,r,t,b=p.GetEnvelope()
      for a,g in houses:
       x,y=a['center']
       if not(l-5<=x<=r+5 and t-5<=y<=b+5):continue
       coverage=p.Intersection(g).GetArea()/g.GetArea()
       if coverage>=.95:
        matches[a['i']].append({'i':a['i'],'coverage':round(coverage,6),'area':round(p.GetArea(),2),'q':[[[round(x,3),round(z,3)] for x,z,*_ in p.GetGeometryRef(j).GetPoints()[:-1]] for j in range(p.GetGeometryCount())]})
    o.clear()
   elif k=='featureMember':o.clear()
out=[v[0]for k,v in matches.items()if len(v)==1]
print('unique',len(out),'of',len(houses), [(a['i'],a['coverage'],a['area'])for a in out])
Path(sys.argv[4]).write_text(json.dumps(out,separators=(',',':')))
