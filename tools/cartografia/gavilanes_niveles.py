"""Cross-check OSM footprints against published DGC BuildingParts in Rivas.
No cadastral parcel identifiers in outputs. Run with GDAL-enabled Python.
"""
from pathlib import Path
from collections import Counter, defaultdict
from xml.etree import ElementTree as ET
from osgeo import ogr
import math,sys,zipfile,json,csv
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
def polygon(q):
 r=ogr.Geometry(ogr.wkbLinearRing)
 for x,y in q:r.AddPoint_2D(x,y)
 r.CloseRings()
 p=ogr.Geometry(ogr.wkbPolygon);p.AddGeometry(r)
 return p if p.IsValid() else p.Buffer(0)
def cells(g):
 lo,hi,b,t=g.GetEnvelope()
 return [(x,z) for x in range(math.floor(lo/45),math.floor(hi/45)+1) for z in range(math.floor(b/45),math.floor(t/45)+1)]
grid=defaultdict(list);parts=[];rootzip=Path(sys.argv[1])
with zipfile.ZipFile(rootzip) as z:
 with z.open(next(n for n in z.namelist() if 'buildingpart.gml' in n.lower())) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    nf=o.findtext('.//{*}numberOfFloorsAboveGround','0')
    pl=o.find('.//{*}exterior/{*}LinearRing/{*}posList')
    if nf.isdigit() and 0<int(nf)<=24 and pl is not None and pl.text:
     vv=list(map(float,pl.text.split())); pts=list(zip(vv[::2],vv[1::2]))
     if len(pts)>=4 and all(446000<E<462000 and 4459000<N<4475000 for E,N in pts):
      p=polygon([inv.local(e,n) for e,n in pts])
      if p.GetArea()>.20:
       j=len(parts);parts.append((p,int(nf)))
       for cell in cells(p):grid[cell].append(j)
    o.clear()
   elif k=='featureMember':o.clear()
stats=defaultdict(Counter);fitted={};fits=[]
targets=json.loads((ROOT/'src/places/gavilanes_cubiertas_data.js').read_text().split('=',1)[1].strip().rstrip(';'))
group={row[3]:[('sector',row)] for row in inv.load('sector')['b'] if row[3] in targets}
for osm,records in group.items():
 file,row=max(records,key=lambda q:inv.area(q[1][0]))
 q,h,k,i,profile,source,*_=row;x,z=inv.center(q);zone=inv.sector(x,z)
 if profile=='canopy':continue
 stats[zone]['mapa']+=1
 if len(q)<3 or len(q)>180:continue
 p=polygon(q);area=p.GetArea()
 if area<8:continue
 by={}
 for j in {j for cell in cells(p) for j in grid.get(cell,())}:
  part,n=parts[j]
  if not p.Intersects(part):continue
  sec=p.Intersection(part)
  if sec is not None and sec.GetArea()>.12:by[n]=sec if n not in by else by[n].Union(sec)
 if not by:continue
 byArea=sorted(((g.GetArea()/area,n) for n,g in by.items()),reverse=True)
 score,n=byArea[0]
 if 35<=area<=680 and len(q)<=23 and len(byArea)>=2 and .38<=score<=.88:
  first,second=byArea[:2]
  f,g=first[1],second[1]
  if max(f,g)<=3 and min(f,g)<=2 and second[0]>=.17 and (len(byArea)==2 or byArea[2][0]<.025):
   srcA,srcB=by[f],by[g]; union=srcA.Union(srcB)
   coverage=union.GetArea()/area;overlap=srcA.Intersection(srcB).GetArea()/area
   if coverage>=.932 and overlap<.027:
    best=None
    for A,B in sorted(zip(q,q[1:]+q[:1]),key=lambda k:-math.dist(*k))[:4]:
     length=math.dist(A,B)
     if length<2:continue
     dx,dz=(B[0]-A[0])/length,(B[1]-A[1])/length
     for dx,dz in [(dx,dz),(-dz,dx)]:
      aa=[(x-A[0])*dx+(z-A[1])*dz for x,z in q];bb=[-(x-A[0])*dz+(z-A[1])*dx for x,z in q]
      lo,hi,b0,b1=min(aa),max(aa),min(bb)-.2,max(bb)+.2
      for j in range(3,30):
       cut=lo+(hi-lo)*j/32
       half=polygon([[A[0]+x*dx-z*dz,A[1]+x*dz+z*dx] for x,z in [(lo-.2,b0),(cut,b0),(cut,b1),(lo-.2,b1)]])
       P,Q=p.Intersection(half),p.Difference(half)
       if any(W.GetGeometryName()!='POLYGON' or W.GetGeometryCount()!=1 or W.GetArea()<max(8,area*.13) for W in (P,Q)):continue
       for lev,rev,a1,b1g in [(f,g,srcA,srcB),(g,f,srcB,srcA)]:
        u,v=P.Intersection(a1).GetArea(),Q.Intersection(b1g).GetArea()
        fit=(u+v)/area
        if fit<max(.90,score+.095) or u/P.GetArea()<.82 or v/Q.GetArea()<.82 or (best and fit<=best[0]):continue
        sq=lambda W:[[round(x,4),round(z,4)] for x,z,*_ in W.GetGeometryRef(0).GetPoints()[:-1]]
        best=(fit,[[lev,sq(P)],[rev,sq(Q)]])
    if best:
     fit,partsFit=best
     fitted[osm]=partsFit
     fits.append((osm,zone,partsFit[0][0],partsFit[1][0],round(area,2),round(coverage,4),round(fit,4)))
(ROOT/'src/places/gavilanes_niveles_data.js').write_text('/* DGC BU 28123, conservative clip to mapped shell. */\nconst gavilanesTierFit='+json.dumps(fitted,separators=(',',':'),sort_keys=True)+';\n')
(ROOT/'inventario/GAVILANES-NIVELES-v098.json').write_text(json.dumps({'coverageAndFit':fits},indent=2)+'\n')
print(fits)
