import json,sys
from pathlib import Path
from osgeo import ogr
R=Path(sys.argv[1]);D=json.load(open(R/'inventario/COMERCIOS-HOTEL-v287.json'));r=next(r for r in D['records']if r['id']=='583370564');s=r['solar']
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for rr in [q,*holes]:
  b=ogr.Geometry(ogr.wkbLinearRing)
  for x,z in rr:b.AddPoint_2D(x,z)
  b.CloseRings();p.AddGeometry(b)
 return p
p=poly(r['q']);mods=[]
for a in s['arrays']:
 Q,n,m,group=a['q'],a['rows'],a['cols'],a['groupRows'];at=lambda u,v:[(Q[0][i]*(1-u)+Q[1][i]*u)*(1-v)+(Q[3][i]*(1-u)+Q[2][i]*u)*v for i in [0,1]]
 for j in range(n):
  for i in range(m):
   g0=.12 if j%group==0 else .045;g1=.12 if (j+1)%group==0 else .045;mods.append(poly([at((i+.065)/m,(j+g0)/n),at((i+.935)/m,(j+g0)/n),at((i+.935)/m,(j+1-g1)/n),at((i+.065)/m,(j+1-g1)/n)]))
u=None;maxout=0
for m in mods:
 maxout=max(maxout,m.Difference(p).GetArea());u=m if u is None else u.Union(m)
area=sum(m.GetArea()for m in mods);assert maxout<.0001 and abs(area-u.GetArea())<.0001
r=next(r for r in D['records']if r['id']=='416810061');q=poly(r['q']);parts=[poly(rr[0],rr[1:])for _,rr in r['hotelEvidence']['parts']];full=None
for g in parts:assert g.IsValid();full=g if full is None else full.Union(g)
union=full.GetArea();over=sum(g.GetArea()for g in parts)-union;outside=full.Difference(q).GetArea();assert abs(over)<.001 and outside<.01 and .998<union/q.GetArea()<1.002
print(json.dumps({'solar':dict(modules=len(mods),area=area,union=u.GetArea(),overlap=area-u.GetArea(),maxOutside=maxout),'hotel':dict(parts=len(parts),originalArea=q.GetArea(),unionArea=union,overlap=over,outside=outside,ratio=union/q.GetArea())}))
