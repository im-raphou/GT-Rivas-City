"""Audit and correct unsupported 3+ storey residential massing from DGC BuildingParts.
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
stats=defaultdict(Counter);output={};entries=[]
existing=set(json.loads((ROOT/'src/places/volumenes_escalonados_data.js').read_text().split('const lowTierFit=')[1].strip().rstrip(';')))|set(json.loads((ROOT/'src/places/enebro_roofs_data.js').read_text().split('const enebroRidgeFit=')[1].strip().rstrip(';')))|{'454589732','454589733','368076271','411059367','1082730039','101623432','221795999','445288558','221796000','221796001','221796002','221796003','221796004','221796005','221796006','1375201377'}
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
 if score>=.93 and not any(w>.055 for w,_ in byArea[1:]):
  stats[zone]['plantas_dominantes']+=1
  stats[zone]['baja' if n<3 else 'tres_o_mas']+=1
  stats[zone]['coincide_con_base_sin_ajustes']+=int((source or round(h/2.95))==n)
  if len(records)==1 and file=='expansion' and 3<=n<=14 and profile in ('house','apartments') and not k and osm not in existing and not source and abs(float(h)-(n*2.95+.31))>=1.15 and area>=35:
   output[osm]=n
   stats[zone]['geometria_corregida']+=1
   entries.append((osm,zone,n,round(h,2),round(n*2.95+.31,2),round(score,4),profile))
result=ROOT/'inventario'
stats={i:dict(t) for i,t in sorted(stats.items())}
(result/'PLANTAS-COBERTURA-v088.json').write_text(json.dumps({'fuente':'DGC INSPIRE BU 28123, BuildingPart','partesValidas':len(parts),'umbralCobertura':.93,'maximoOtraPlanta':.055,'sectores':stats},indent=2)+'\n')
with (result/'Ajustes_alturas_088.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f,delimiter=';');w.writerow(['OSM','Sector','Plantas dominantes','Altura visual anterior','Altura visual nueva','Solape con parte de esas plantas','Perfil previo']);w.writerows(sorted(entries,key=lambda r:(r[1],int(r[0]))))
(ROOT/'src/places/plantas_altas_data.js').write_text('/* DGC BU 28123 Coverage floor match: exterior bands, not official heights. */\nconst surveyedHighFloors='+json.dumps(output,separators=(',',':'),sort_keys=True)+';\n')
print(json.dumps({'render':len(output),'sectors':stats}))
