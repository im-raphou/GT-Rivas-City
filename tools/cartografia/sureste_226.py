"""Public Polideportivo Parque del Sureste exterior: mapped footprints/courts,
IGN PNOA visual roof and pavement families, first-coverage normalized building
height raster. No interior, access restriction, timetable or exact fence/gate
geometry inferred. Raw imagery/raster not distributed."""
import json,math,sys,statistics
from pathlib import Path
from osgeo import ogr,gdal
import numpy as np
ROOT=Path(__file__).resolve().parents[2]
D=json.load(open(ROOT/'data/sector.json'));E=json.load(open(ROOT/'data/expansion.json'))
e,n,ex,nx,ez,nz=json.load(open(ROOT/'data/relief.json'))['georef'];det=ex*nz-ez*nx
def local(E,N):
 x=E-e;z=N-n;return [(x*nz-ez*z)/det,(ex*z-x*nx)/det]
def uv(p):return local(455970+p[0]/2,4464030-p[1]/2)
def utm(p):x,z=p;return (e+x*ex+z*ez,n+x*nx+z*nz)
def poly(q,holes=()):
 g=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  r=ogr.Geometry(ogr.wkbLinearRing)
  for x,y in xy:r.AddPoint_2D(x,y)
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid() else g.Buffer(0)
def line(q):
 g=ogr.Geometry(ogr.wkbLineString)
 for x,y in q:g.AddPoint_2D(x,y)
 return g
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryCount():
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def union(gs):
 g=ogr.Geometry(ogr.wkbMultiPolygon)
 for a in gs:
  for p in members(a):g.AddGeometry(p)
 return g.UnionCascaded() if g.GetGeometryCount() else g
def ser(g,amin=.012):
 return [[[[round(x,4),round(y,4)] for x,y,*_ in p.GetGeometryRef(j).GetPoints()[:-1]] for j in range(p.GetGeometryCount())] for p in members(g)if p.GetArea()>=amin]
def dec(path,var):
 return json.JSONDecoder().raw_decode(path.read_text().split('const '+var+'=',1)[1])[0]
def stroke(a,b,width):
 dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy);u,v=-dy/L*width/2,dx/L*width/2
 return poly([(a[0]+u,a[1]+v),(b[0]+u,b[1]+v),(b[0]-u,b[1]-v),(a[0]-u,a[1]-v)])
def mix(a,b,t):return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
gdal.UseExceptions();raster=gdal.Open(sys.argv[1]);arr=raster.ReadAsArray();gt=raster.GetGeoTransform();assert gt[1]==2.5 and gt[5]==-2.5
# Eight distinct pieces from the mapped public facility. PNOA shows a red
# hall, white roof, low beige connectors and two dark panel banks.
spec={142:('beige',0xb7af9c,2),143:('hall',0xa2564b,3),144:('annex',0xa25a4f,2),145:('low',0xbcb8aa,1),146:('white',0xd1d4d0,2),147:('north',0xb7b09d,3),148:('strip',0xbdb6a6,1),5810:('connector',0xb8b1a2,2)}
buildings=[];roofPolys=[];survey=[];solar=[]
for idx,(family,tone,levels) in spec.items():
 row=E['b'][idx];q=row[0];id=row[3];assert id in ('10103967','730321803')
 p=poly([utm(x)for x in q]);inner=p.Buffer(-1.3);vals=[]
 for j in range(arr.shape[0]):
  for k in range(arr.shape[1]):
   pt=ogr.Geometry(ogr.wkbPoint);pt.AddPoint_2D(gt[0]+(k+.5)*gt[1],gt[3]+(j+.5)*gt[5])
   if inner.Contains(pt):vals.append(int(arr[j,k]))
 med=float(np.median(vals));iqr=float(np.percentile(vals,75)-np.percentile(vals,25));valid=sum(x>1 for x in vals)/len(vals)
 confident=len(vals)>=8 and valid>=.9 and iqr<=2.5 and 3<=med<=20
 H=med if confident else row[1]
 # Main PV array divided into visible aligned banks, not individual panel count.
 panels=[]
 if family=='hall':
  quad=[[1047,450],[1093,432.8],[1107.5,477.2],[1062.5,495.3]]
  def at(u,v):return uv(mix(mix(quad[0],quad[1],u),mix(quad[3],quad[2],u),v))
  for j in range(5):
   a= j/5+.018; b=(j+1)/5-.018
   g=poly([at(a,.02),at(b,.02),at(b,.98),at(a,.98)]).Intersection(poly(q).Buffer(-.18))
   panels+=ser(g,.2)
 if family=='north':
  # Dark parallel rooftop strip visible on PNOA, simplified, no asserted hardware count.
  quad=[[1009,447],[1069,422],[1081,437],[1018,462]]
  def at(u,v):return uv(mix(mix(quad[0],quad[1],u),mix(quad[3],quad[2],u),v))
  for j in range(3):
   a=j/3+.03;b=(j+1)/3-.03
   panels+=ser(poly([at(.02,a),at(.98,a),at(.98,b),at(.02,b)]).Intersection(poly(q).Buffer(-.18)),.2)
 key=id+'|'+','.join(f'{v:.2f}' for v in q[0])+'|'+','.join(f'{v:.2f}' for v in q[1])
 buildings.append({'key':key,'id':id,'family':family,'height':H,'tone':tone,'levels':levels,'panels':panels})
 survey.append({'id':id,'family':family,'row':idx,'area':round(p.GetArea(),2),'samples':len(vals),'median':med,'iqr':iqr,'validFraction':round(valid,3),'height':H,'measured':confident,'panels':len(panels)})
 roofPolys.append(poly(q))
# Court outlines from mapped polygon indices aligned to PNOA. Six full tennis
# pads and six padel courts. Lines are representative regulation layout.
features={k:[] for k in ('paving','compact','plant','parking','courtBorder','courtBlue','courtGreen','courtMark')}
courts=[];marks=[];courtSurfaces=[]
def quad_axes(q):
 if math.dist(q[0],q[1])<math.dist(q[1],q[2]):q=q[1:]+q[:1]
 L=(math.dist(q[0],q[1])+math.dist(q[2],q[3]))/2;W=(math.dist(q[1],q[2])+math.dist(q[3],q[0]))/2
 return q,L,W
def addrect(q,L,W,x0,y0,x1,y1):
 def at(x,y):return mix(mix(q[0],q[1],x/L),mix(q[3],q[2],x/L),y/W)
 return [at(x0,y0),at(x1,y0),at(x1,y1),at(x0,y1)]
def markrect(q,L,W,x0,y0,x1,y1,w=.09):
 a=addrect(q,L,W,x0,y0,x1,y1)
 for p,r in zip(a,a[1:]+a[:1]):marks.append(stroke(p,r,w))
def markline(q,L,W,a,b,w=.09):
 def at(p):return mix(mix(q[0],q[1],p[0]/L),mix(q[3],q[2],p[0]/L),p[1]/W)
 marks.append(stroke(at(a),at(b),w))
for idx in (389,390,391,392,393,394,395,396,397,398,400,401):
 q,L,W=quad_axes(E['p'][idx]);g=poly(q);tennis=idx<395
 if tennis:
  assert 34<L<37 and 16<W<19
  inner=poly(addrect(q,L,W,(L-28)/2,(W-13.6)/2,(L+28)/2,(W+13.6)/2))
  features['courtBlue']+=ser(inner);features['courtBorder']+=ser(g.Difference(inner));courtSurfaces.append(inner)
  x0,x1=(L-23.77)/2,(L+23.77)/2;y0,y1=(W-10.97)/2,(W+10.97)/2
  markrect(q,L,W,x0,y0,x1,y1)
  s0,s1=(W-8.23)/2,(W+8.23)/2
  markline(q,L,W,(x0,s0),(x1,s0));markline(q,L,W,(x0,s1),(x1,s1))
  for x in (L/2-6.4,L/2+6.4):markline(q,L,W,(x,s0),(x,s1))
  markline(q,L,W,(L/2-6.4,W/2),(L/2+6.4,W/2))
  net=addrect(q,L,W,L/2,y0,L/2,y1)[::2]
 else:
  assert 19<L<22 and 9<W<12
  inner=poly(addrect(q,L,W,.18,.18,L-.18,W-.18))
  features['courtGreen']+=ser(inner);features['courtBorder']+=ser(g.Difference(inner));courtSurfaces.append(inner)
  for x in (L/2-6.95,L/2+6.95):markline(q,L,W,(x,.3),(x,W-.3))
  markline(q,L,W,(L/2-6.95,W/2),(L/2+6.95,W/2))
  net=addrect(q,L,W,L/2,.25,L/2,W-.25)[::2]
 courts.append({'kind':'tennis'if tennis else 'padel','sourceIndex':idx,'q':q,'net':net,'length':round(L,3),'width':round(W,3)})
# Outdoor blue multi-purpose court and visually pale neighboring apron.
# 2026 municipal update includes pickleball but exact current lines uncertain:
# use visible surface only, no invented pickleball court allocation.
features['courtBlue']+=ser(poly(E['p'][399]));courtSurfaces.append(poly(E['p'][399]))
features['courtBorder']+=ser(poly(E['p'][406]))
features['courtBorder']+=ser(poly(E['p'][407]))
# Public parking areas traced on PNOA; source image shows pavement, not gate access.
parkingPx=[
 [[783,486],[822,466],[862,478],[896,550],[905,563],[881,587],[835,604],[815,584],[798,538]],
 [[883,445],[924,430],[950,470],[976,528],[974,567],[956,583],[935,584],[915,567],[906,538]],
 [[1366,239],[1398,223],[1414,240],[1437,297],[1446,329],[1434,347],[1415,352],[1403,339],[1390,309]]
]
parking=[poly([uv(p)for p in q])for q in parkingPx]
# Existing previous ground/crowns, residential parcels, buildings, and road mask.
roi=poly([uv(p)for p in [[740,190],[1490,190],[1490,650],[740,650]]])
old=dec(ROOT/'src/game/oeste_verde_data.js','westGreenData')
prior=[poly(r[0],r[1:]) for g in old.values()for rs in g['features'].values()for r in rs]
for f,var in [('covibar_entorno_data.js','covibarEntornoData'),('covibar_north_street_data.js','covibarNorthStreetData'),('partija_entorno_data.js','partijaGroundData'),('clarin_entorno_data.js','clarinGroundData'),('santa_marta_data.js','santaMartaData'),('chopera_courts_data.js','choperaCourtData')]:
 a=ROOT/'src/game'/f
 if a.exists():
  try:j=dec(a,var);prior.extend(poly(r[0],r[1:])for rs in j.get('features',{}).values()for r in rs)
  except (IndexError,ValueError):pass
c=dec(ROOT/'src/game/ciclo_este_data.js','cycleNet198Data')
prior.extend(poly(r[0],r[1:])for a in c.values()for rs in a['features'].values()for r in rs)
plots=json.load(open(ROOT/'data/urban_plots.json'))
yard=[poly(r[0],r[1:])for r in plots['plots']]
bld=[poly(r[0])for r in D['b']+E['b'] if len(r[0])>=3]
allRoads=D['r']+E['r'];motor=[];walk=[]
for q,w,k,*_ in allRoads:
 g=line(q)
 if not roi.Intersects(g):continue
 if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway')or k.endswith('_link'):motor.append(g.Buffer(w/2+.24,3))
 else:walk.append(g.Buffer(w/2+.15,3))
near=lambda gs:union([g for g in gs if roi.Intersects(g)])
mask=near(bld).Buffer(.10).Union(near(yard).Buffer(.08)).Union(near(prior).Buffer(.08)).Union(near(motor)).Union(near(walk))
parkingSafe=near(parking).Difference(mask)
features['parking']=ser(parkingSafe,.12)
# Visible regular west parking stripes, approximate grouping only; clipped to paving.
p0=uv([832,478]);p1=uv([873,568]);q0=uv([849,471]);q1=uv([890,561])
for j in range(16):
 t=j/16
 a=mix(p0,p1,t);b=mix(q0,q1,t)
 marks.append(stroke(a,b,.12).Intersection(parkingSafe.Buffer(-.16)))
# Narrow public paving around outer facility, no new access or interior path.
pavingPx=[[[987,535],[1000,550],[1034,557],[1094,542],[1135,522],[1194,506],[1205,482],[1199,451],[1190,454],[1191,494],[1158,515],[1099,533],[1037,545],[1012,542]]]
features['paving']=ser(near([poly([uv(p)for p in q])for q in pavingPx]).Difference(mask.Union(parkingSafe)),.10)
features['courtMark']=ser(near(marks).Intersection(near(courtSurfaces).Union(parkingSafe)),.0008)
# Ground meshes and markings get an additional exact runtime terrain/road check.
data={'buildings':buildings,'features':features,'axes':[],'curbs':[],'crowns':[],'courts':courts,'marker':E['r'][3340][0][1]}
(ROOT/'src/places/sureste226_data.js').write_text('/* Public sports facility: IGN PNOA, WCS MDSn, OSM. Exterior approximation. */\nconst sureste226Data='+json.dumps(data,separators=(',',':'))+';\n')
audit={'buildings':survey,'courts':[{k:v for k,v in c.items()if k not in ('q','net')}for c in courts],'groundAreas':{k:round(sum(poly(r[0],r[1:]).GetArea()for r in rs),3)for k,rs in features.items()},'sources':['https://www.rivasciudad.es/equipamiento/polideportivo-parque-del-sureste/','https://www.rivasciudad.es/noticias/deporte/2022/05/25/20-anos-tonificando-el-cuerpo-en-el-polideportivo-parque-del-sureste/862600182462/','https://sede-electronica.rivasciudad.es/wp-content/uploads/sites/6/2018/06/POLIDEPORTIVO-PARQUE-DEL-SURESTE.jpg','https://www.ign.es/wms-inspire/pnoa-ma','https://wcs-mds.idee.es/mds']}
(ROOT/'inventario/SURESTE-v226.json').write_text(json.dumps(audit,indent=2))
print(json.dumps(audit,indent=2))
