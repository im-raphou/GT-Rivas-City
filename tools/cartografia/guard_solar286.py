import json,sys
from pathlib import Path
from osgeo import ogr
R=Path(sys.argv[1]);r=next(r for r in json.load(open(R/'inventario/USOS-PARTES-v286.json'))['records']if r['id']=='960679385');s=r['solar']
def poly(q):
 p=ogr.Geometry(ogr.wkbPolygon);b=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in q:b.AddPoint_2D(x,z)
 b.CloseRings();p.AddGeometry(b);return p
p=poly(r['q']);mods=[]
for Q,n,m in [(s['main'],s['rows'],s['columns']),(s['cap'],1,s['capColumns'])]:
 at=lambda u,v:[(Q[0][i]*(1-u)+Q[1][i]*u)*(1-v)+(Q[3][i]*(1-u)+Q[2][i]*u)*v for i in [0,1]]
 for j in range(n):
  for i in range(m):mods.append(poly([at((i+.065)/m,(j+.08)/n),at((i+.935)/m,(j+.08)/n),at((i+.935)/m,(j+.92)/n),at((i+.065)/m,(j+.92)/n)]))
u=None;maxOutside=0
for m in mods:
 outside=m.Difference(p).GetArea();assert m.GetArea()>0 and outside<.0001;maxOutside=max(maxOutside,outside);u=m if u is None else u.Union(m)
area=sum(m.GetArea()for m in mods);overlap=area-u.GetArea();assert abs(overlap)<.0001
print(json.dumps(dict(modules=len(mods),area=area,union=u.GetArea(),overlap=overlap,maxOutside=maxOutside)))
