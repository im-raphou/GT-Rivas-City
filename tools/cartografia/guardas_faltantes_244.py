import json,sys,math
from pathlib import Path
from osgeo import ogr
R=Path(sys.argv[1])
def poly(q,holes=[]):
 g=ogr.Geometry(ogr.wkbPolygon)
 for ring in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for xy in ring:t.AddPoint_2D(*xy)
  t.CloseRings();g.AddGeometry(t)
 return g
def line(q):
 g=ogr.Geometry(ogr.wkbLineString)
 for a in q:g.AddPoint_2D(*a)
 return g
def js(n):
 t=(R/n).read_text();return json.loads(t[t.index('=')+1:].rstrip(';\n'))
P=json.loads((R/'data/urban_plots.json').read_text())
metro=js('src/places/metro_surface_data.js')
pueblo=js('src/places/pueblo_metro_data.js')
rails=[line(a['openNorth']+a['cover'][1:]+a['openSouth'][1:]+pueblo['extension'][j]).Buffer(5) for j,a in enumerate(metro)]
ids={1,26,27,29,30,31,32,33,34,36,37,38,39,10,16,18,19,20,21,24,25}
rows=json.loads(Path(sys.argv[2]).read_text())['records']
selected=[]
for a in rows:
 if a['i'] not in ids:continue
 g=poly(a['q'])
 x,z=a['center'];b=g.GetEnvelope()
 edges=[line([[e[1],e[2]],[e[3],e[4]]]) for e in P['edges'] if min(e[1],e[3])<=b[1]+.3 and max(e[1],e[3])>=b[0]-.3 and min(e[2],e[4])<=b[3]+.3 and max(e[2],e[4])>=b[2]-.3]
 cross=sum(e.Intersects(g.Buffer(.15)) for e in edges)
 plots=[]
 for p in P['plots']:
  q=p[0]
  if min(a[0] for a in q)>b[1] or max(a[0] for a in q)<b[0] or min(a[1] for a in q)>b[3] or max(a[1] for a in q)<b[2]:continue
  t=poly(q,p[1:])
  if not t.IsValid():t=t.Buffer(0)
  plots.append(t.Intersection(g).GetArea())
 rail=min(r.Distance(g) for r in rails)
 print(a['i'], 'parcel edge conflicts',cross,'existing plot overlap fraction',round(sum(plots)/g.GetArea(),3),'rail clearance',round(rail,2))
 if cross==0 and rail>1: selected.append(a)
print('selected',len(selected))
Path(sys.argv[3]).write_text(json.dumps(selected,separators=(',',':')))
