"""Cross-check OSM footprints against published DGC BuildingParts in Rivas.
No cadastral parcel identifiers in outputs. Run with GDAL-enabled Python.
"""
from pathlib import Path
from collections import Counter, defaultdict
from xml.etree import ElementTree as ET
from osgeo import ogr
import math,sys,zipfile,json,csv,re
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
stats=defaultdict(Counter);output={};entries=[];fitted={};fits=[]
# Exclude all IDs already used by detailed exterior modules; preserve existing
# specialized outlines and their measured or manually selected roofs.
existing=set()
for js in (ROOT/'src/places').glob('*.js'):
 if js.name=='volumenes_escalonados_data.js': continue
 source_text=js.read_text()
 if js.name=='expanded_buildings.js':
  source_text=re.sub(r'const covibar(?:Sand|Slate)136=new Set\(\[.*?\]\);','',source_text)
 existing.update(re.findall(r"['\"]([0-9]{6,})['\"]",source_text))
old=json.loads((ROOT/'src/places/volumenes_escalonados_data.js').read_text().split('const lowTierFit=')[1].strip().rstrip(';'))
old_ids={r[0] for r in list(csv.reader((ROOT/'inventario/Ajustes_escalonados_082.csv').open(encoding='utf-8-sig'),delimiter=';'))[1:]}
old={k:v for k,v in old.items() if k in old_ids}
existing.update(old)
group=defaultdict(list)
for file in ('sector','expansion'):
 for row in inv.load(file)['b']:group[row[3]].append((file,row))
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
 if (file=='expansion' and len(records)==1 and profile in ('house','apartments') and not k and osm not in existing and
     35<=area<=680 and len(q)<=23 and len(byArea)>=2 and .38<=score<=.83):
  first,second=byArea[:2]
  f,g=first[1],second[1]
  if max(f,g)<=3 and min(f,g)<=2 and (not source or int(source)==max(f,g)) and second[0]>=.16 and (len(byArea)==2 or byArea[2][0]<.018):
   srcA,srcB=by[f],by[g]; union=srcA.Union(srcB)
   coverage=union.GetArea()/area;overlap=srcA.Intersection(srcB).GetArea()/area
   if coverage>=.95 and overlap<.015:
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
        if fit<max(.93,score+.095) or u/P.GetArea()<.88 or v/Q.GetArea()<.88 or (best and fit<=best[0]):continue
        sq=lambda W:[[round(x,4),round(z,4)] for x,z,*_ in W.GetGeometryRef(0).GetPoints()[:-1]]
        best=(fit,[[lev,sq(P)],[rev,sq(Q)]])
    if best:
     fit,partsFit=best
     fitted[osm]=partsFit
     fits.append((osm,zone,partsFit[0][0],partsFit[1][0],round(area,2),round(coverage,4),round(fit,4)))
 if score>=.93 and not any(w>.055 for w,_ in byArea[1:]):
  stats[zone]['plantas_dominantes']+=1
  if n in (1,2):stats[zone]['planta_baja_o_dos']+=1
  if len(records)==1 and file=='expansion' and n in (1,2) and profile in ('house','apartments') and not k and osm not in existing and not source and float(h)>n*2.85+.80:
   output[osm]=n
   stats[zone]['geometria_corregida']+=1
   entries.append((osm,zone,n,round(h,2),round(n*2.85+.31,2),round(score,4),profile))
result=ROOT/'inventario'
stats={i:dict(t) for i,t in sorted(stats.items())}
(ROOT/'src/places/volumenes_escalonados_data.js').write_text('/* DGC BU 28123: conservative two-level outline fit. */\nconst lowTierFit='+json.dumps({**old,**fitted},separators=(',',':'),sort_keys=True)+';\n')
with (result/'Ajustes_escalonados_136.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f,delimiter=';');w.writerow(['OSM','Sector','Plantas A','Plantas B','Huella m2','Solape Catastro total','Ajuste por plantas']);w.writerows(sorted(fits,key=lambda r:(r[1],int(r[0]))))
print(json.dumps({'new':len(fitted),'sectors':Counter(t[1] for t in fits),'fit':min((t[-1] for t in fits),default=None)}))
