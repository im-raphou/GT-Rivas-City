"""Catastro BuildingPart floor evidence matched to selected PNOA/OSM shapes.
Run with GDAL Python: almendros_cuerpos.py path/to/municipal-building-zip
Only OSM building keys, derived levels and simplified cuts are exported.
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

GROUPS={'bohemios-oeste': ['1339903315', '1339903317', '1339903319', '1339903321', '1339903323', '1340735416', '1340735430', '1340735432', '1340735433', '1340735435', '1340735436', '1340735438', '1340735439', '1340735441', '1340735442'], 'bohemios-este': ['1340742168', '1340742176', '1340742179', '1340742184', '1340742187', '1340742192', '1341092322', '1341092336', '1341092337', '1341092338', '1341092339', '1341092340'], 'almendros-bajo': ['1343746235', '1346137115', '1346137118', '1346137119', '1346137122', '1346137123', '1346137126', '1346137127', '1346137131'], 'almendros-principal': ['1343746236', '1346137114', '1346137116', '1346137117', '1346137120', '1346137121', '1346137124', '1346137125']}
GROUPS.update({'almendros-higuera-principal': ['1346137128', '1346137129', '1346137132', '1346216413', '1353381067', '1353381069', '1353381070', '1353381072', '1353381073', '1353381076', '1353381077', '1353381080', '1353381081', '1353381085', '1353381105', '1353381108', '1354367616', '1354367617', '1354367620', '1354367621', '1354367624', '1354367625', '1354367628', '1354367629', '1354367632', '1354367633'], 'almendros-higuera-bajo': ['1346137130', '1346137133', '1346216412', '1353381066', '1353381068', '1353381071', '1353381074', '1353381075', '1353381078', '1353381079', '1353381082', '1353381083', '1353381084', '1353381106', '1353381107', '1354367614', '1354367615', '1354367618', '1354367619', '1354367622', '1354367623', '1354367626', '1354367627', '1354367630', '1354367631']})
BUILDINGS=inv.load('sector')['b']
# OSM footprints checked against the IGN PNOA view south-east of Los Almendros.
# Use the nearest segment of the specifically identified frontage, not the
# closest street of any type (which misorients ends of terraced rows).
FAMILIES={'sureste-alamos-principal':(5229,5248,'Calle de los Álamos'),
          'sureste-azahar-principal':(5259,5277,'Calle del Azahar'),
          'sureste-fresno-principal':(5281,5294,'Calle del Fresno')}
for family,(a,b,_) in FAMILIES.items():
 GROUPS[family]=[r[3] for r in BUILDINGS[a:b+1]]
roads=defaultdict(list)
for pts,w,k,name,*_ in inv.load('sector')['r']:
 if name in {f[2] for f in FAMILIES.values()} and k=='residential':
  roads[name].extend(zip(pts,pts[1:]))
def street_normal(q,name):
 x=sum(p[0] for p in q)/len(q);z=sum(p[1] for p in q)/len(q)
 closest=None
 for (a,b),(c,d) in roads[name]:
  u,v=c-a,d-b
  if not (l:=math.hypot(u,v)):continue
  t=max(0,min(1,((x-a)*u+(z-b)*v)/l**2))
  m=math.hypot(a+t*u-x,b+t*v-z)
  nx,nz=v/l,-u/l
  if nx*(a+t*u-x)+nz*(b+t*v-z)<0:nx,nz=-nx,-nz
  if closest is None or m<closest[0]: closest=(m,[round(nx,4),round(nz,4)])
 return closest[1] if closest and closest[0]<27 else None
group={i:g for g,ids in GROUPS.items() for i in ids}
def shells(g):
 if g.GetGeometryName()=='POLYGON':return [] if g.IsEmpty() else [g]
 return [p for child in g for p in shells(child)]
def cadastral_partition(p,by,ranking):
 """Preserve irregular plans instead of forcing the tier boundaries to a line.
    Clip upper outlines and assign outer survey tolerances to the lower body.
    Reject excess overlaps, unsupported areas, courtyard holes and tiny debris.
 """
 area=p.GetArea()
 accepted=[n for frac,n in ranking if frac>=.105 and 1<=n<=3]
 if len(accepted)<2:return None
 total=None
 for n in accepted:total=by[n].Clone() if total is None else total.Union(by[n])
 if total.GetArea()/area<.942 or sum(by[n].GetArea() for n in accepted)-total.GetArea()>area*.023:return None
 remaining=p.Clone(); pieces=[]
 for n in sorted(accepted,reverse=True)[:-1]:
  raw=by[n].SimplifyPreserveTopology(.06)
  candidate=raw.Buffer(.115, 2).Intersection(remaining)
  geoms=[e.Clone() for e in shells(candidate) if e.GetArea()>3.5]
  if not geoms:return None
  for e in geoms: pieces.append((n,e));remaining=remaining.Difference(e)
 for e in shells(remaining):pieces.append((min(accepted),e.Clone()))
 if len(pieces)>6 or any(q.GetGeometryCount()!=1 or q.GetArea()<1.25 for _,q in pieces):return None
 valid=sum(q.Intersection(by[n]).GetArea() for n,q in pieces)/area
 if valid<.924 or any(q.Intersection(by[n]).GetArea()<q.GetArea()*.76 for n,q in pieces):return None
 data=[]
 for n,q in pieces:
  # Keep double precision at shared vertices. Remove only adjacent numeric
  # duplicates; re-validate serialized shells without silently repairing them.
  coords=[]
  for x,z,*_ in q.GetGeometryRef(0).GetPoints()[:-1]:
   r=[round(x,8),round(z,8)]
   if not coords or math.dist(r,coords[-1])>1e-8:coords.append(r)
  if len(coords)>2 and math.dist(coords[0],coords[-1])<=1e-8:coords.pop()
  g=polygon(coords)
  if len(coords)<3 or g.GetGeometryName()!='POLYGON' or abs(g.GetArea()-q.GetArea())>.015:return None
  fixed=[[round(x,8),round(z,8)] for x,z,*_ in g.GetGeometryRef(0).GetPoints()[:-1]]
  if len(fixed)<3 or g.GetGeometryCount()!=1:return None
  data.append([n,fixed])
 return valid,data
out={}; notes=[]
for q,h,cls,osm,profile,*_ in BUILDINGS:
 if osm not in group:continue
 if profile!='house' or len(q)<3:continue
 p=polygon(q);area=p.GetArea()
 if area<12:continue
 by={}
 for j in {j for cell in cells(p) for j in grid.get(cell,())}:
  part,n=parts[j]
  if not p.Intersects(part):continue
  sec=p.Intersection(part)
  if sec is not None and sec.GetArea()>.12:by[n]=sec if n not in by else by[n].Union(sec)
 ranking=sorted(((g.GetArea()/area,n) for n,g in by.items()),reverse=True)
 if not ranking:continue
 score,n=ranking[0];other=ranking[1][0] if len(ranking)>1 else 0
 tiers=[];fit=score
 if score>=.947 and other<=.047 and 1<=n<=3:
  tiers=[[n,None]]
 elif .40<=score<=.88 and .19<=other and max(ranking[1][1],n)<=3 and (len(ranking)<3 or ranking[2][0]<.025):
  j=ranking[1][1];A1,B1=by[n],by[j]
  if A1.Union(B1).GetArea()/area>=.943 and A1.Intersection(B1).GetArea()/area<.026:
   best=None
   for A,B in sorted(zip(q,q[1:]+q[:1]),key=lambda k:-math.dist(*k))[:4]:
    length=math.dist(A,B)
    if length<1.6:continue
    u,v=(B[0]-A[0])/length,(B[1]-A[1])/length
    for dx,dz in ((u,v),(-v,u)):
     aa=[(x-A[0])*dx+(z-A[1])*dz for x,z in q];bb=[-(x-A[0])*dz+(z-A[1])*dx for x,z in q]
     lo,hi,b0,b1=min(aa),max(aa),min(bb)-.25,max(bb)+.25
     for m in range(10,91):
      c=lo+(hi-lo)*m/100
      half=polygon([[A[0]+x*dx-z*dz,A[1]+x*dz+z*dx] for x,z in ((lo-.25,b0),(c,b0),(c,b1),(lo-.25,b1))])
      P,Q=p.Intersection(half),p.Difference(half)
      if any(W.GetGeometryName()!='POLYGON' or W.GetGeometryCount()!=1 or W.GetArea()<max(5,area*.13) for W in (P,Q)):continue
      for lev,rev,a1,b1g in ((n,j,A1,B1),(j,n,B1,A1)):
       u0,v0=P.Intersection(a1).GetArea(),Q.Intersection(b1g).GetArea()
       f=(u0+v0)/area
       if f<max(.902,score+.10) or u0/P.GetArea()<.85 or v0/Q.GetArea()<.85 or (best and f<=best[0]):continue
       coords=lambda W:[[round(x,4),round(z,4)] for x,z,*_ in W.GetGeometryRef(0).GetPoints()[:-1]]
       best=(f,[[lev,coords(P)],[rev,coords(Q)]])
   if best:fit,tiers=best
 if group[osm] in FAMILIES and not tiers and (partition:=cadastral_partition(p,by,ranking)):
  fit,tiers=partition
 if tiers:
  g=group[osm]
  if g in FAMILIES:
   axis=street_normal(q,FAMILIES[g][2])
   if axis is not None:out[osm]=[g,tiers,axis]
  else:out[osm]=[g,tiers]
 notes.append([osm,group[osm],round(area,3),[[n,round(r,4)] for r,n in ranking],round(fit,4),[n for n,_ in tiers]])
(ROOT/'src/places/almendros_cuerpos_data.js').write_text('/* DGC floor counts clipped to OSM; PNOA family grouping. */\nconst almendrosBodies='+json.dumps(out,separators=(',',':'),sort_keys=True)+';\n')
(ROOT/'inventario/VIVIENDAS-ALAMOS-AZAHAR-FRESNO-v104.json').write_text(json.dumps({'floorsAndFit':notes},indent=2)+'\n')
print('Accepted:',len(out),'splits:',sum(len(t[1])==2 for t in out.values()))
