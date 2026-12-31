"""Conservative representative exterior flat-roof heights from paired IGN 2024
MDS50cm / MDT50cm Cob3 V1. Only geometry and height; no personal identifiers
beyond existing model OSM IDs, no access/occupancy inference or raw imagery.
Input rasters acquired from official CNIG catalog at public sheets."""
import json,re,sys,collections,math
from pathlib import Path
from osgeo import ogr,gdal
import numpy as np
from scipy.ndimage import distance_transform_edt
from PIL import Image,ImageDraw
R=Path(sys.argv[1]).resolve(); ref=Path(sys.argv[2]).resolve();out=Path(sys.argv[3])
sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
D,E=inv.d,inv.e; rows=D['b']+E['b'];cnt=collections.Counter(r[3]for r in rows)
existing=set()
for p in (R/'src/places').glob('*.js'):
 if p.name=='tonos_cubiertas_221_data.js':continue
 existing.update(re.findall(r'["\']([0-9]{6,})["\']',p.read_text()))
existing.update(D.get('roofTiers',{}));existing.update(D.get('coreFacade',{}))
e,n,ex,nx,ez,nz=inv.relief['georef']
def en(pt):
 x,z=pt;return e+x*ex+z*ez,n+x*nx+z*nz
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  r=ogr.Geometry(ogr.wkbLinearRing)
  for v in xy:r.AddPoint_2D(*v)
  r.CloseRings();p.AddGeometry(r)
 return p if p.IsValid() else p.Buffer(0)
def cells(g):
 l,r,b,t=g.GetEnvelope()
 return [(i,j)for i in range(math.floor(l/50),math.floor(r/50)+1)for j in range(math.floor(b/50),math.floor(t/50)+1)]
lon0,lat0=D['origin'];scale=111320*math.cos(math.radians(lat0));local=lambda a,b:((a-lon0)*scale,(lat0-b)*111132)
bd=json.loads((R/'data/municipal_boundary_209.geojson').read_text())['features'][0]['geometry']['coordinates']
municipal=poly([en(local(a,b))for a,b,*_ in bd[0]],[[en(local(a,b))for a,b,*_ in r]for r in bd[1:]])
gdal.UseExceptions()
grid=collections.defaultdict(list);geoms={};allp=[]
for j,(q,h,k,id,profile,floors,*_) in enumerate(rows):
 if len(q)<3 or profile=='canopy':continue
 p=poly([en(v)for v in q])
 if p.IsEmpty()or not p.IsValid()or p.GetGeometryName()!='POLYGON':continue
 allp.append((j,p));geoms[j]=p
 for c in cells(p):grid[c].append((j,p))
targets=[];rej=collections.Counter()
for j,p in allp:
 q,h,k,id,profile,floors,*_=rows[j]
 if id in existing or cnt[id]!=1 or k or profile not in ('house','apartments') or not 34<=p.GetArea()<=3000 or len(q)>150:continue
 if not municipal.Contains(p.Centroid()):continue
 if any(oid!=j and a.Intersects(p) and a.Intersection(p).GetArea()>1.0 for c in cells(p)for oid,a in grid[c]):
  rej['overlap']+=1;continue
 targets.append(j)
print('target parents',len(targets),'overlap rejects',rej['overlap'],flush=True)
planes=[];result={};aud=[];covered=set();allmeasured=[]
for f in sorted((ref/'mds50').glob('*.tif')):
 tf=ref/'mdt50'/f.name.replace('MDS50CM','MDT50CM')
 ds=gdal.Open(str(f));dt=gdal.Open(str(tf));g=ds.GetGeoTransform()
 assert g==dt.GetGeoTransform() and ds.RasterXSize==dt.RasterXSize and ds.RasterYSize==dt.RasterYSize and g[1]==.5 and g[5]==-.5
 M=ds.ReadAsArray().astype(np.float32);T=dt.ReadAsArray().astype(np.float32)
 print('tile',f.stem, M.shape,flush=True)
 x0,dx,_,y0,_,dy=g
 bx=x0+M.shape[1]*dx;by=y0+M.shape[0]*dy
 for j in targets:
  if j in covered:continue
  p=geoms[j];l,r,b,t=p.GetEnvelope()
  if not(x0+3<l<r<bx-3 and by+3<b<t<y0-3):continue
  covered.add(j);q,h,k,id,prof,floors,*_=rows[j]
  c0=int(math.floor((l-x0)/dx))-4;c1=int(math.ceil((r-x0)/dx))+5
  r0=int(math.floor((y0-t)/-dy))-4;r1=int(math.ceil((y0-b)/-dy))+5
  if c1-c0<8 or r1-r0<8:rej['small raster']+=1;continue
  coords=[((x-x0)/dx-c0-.5,(y0-z)/-dy-r0-.5)for x,z in map(en,q)]
  shape=(r1-r0,c1-c0); mask=Image.new('1',(shape[1],shape[0]));ImageDraw.Draw(mask).polygon(coords,fill=1)
  mask=np.array(mask,dtype=bool);inner=distance_transform_edt(mask)>=2.5 # >=1.25m from mask boundary
  if inner.sum()<64 or inner.sum()<mask.sum()*.35:rej['small interior']+=1;continue
  a=M[r0:r1,c0:c1];b0=T[r0:r1,c0:c1];valid=(a>-30000)&(b0>-30000)&np.isfinite(a)&np.isfinite(b0);mask2=inner&valid
  if mask2.sum()<.99*inner.sum():rej['nodata']+=1;continue
  v=a[mask2];gnd=b0[mask2];he=v-gnd
  lo,med,hi=np.percentile(v,[10,50,90]);p05,p95=np.percentile(v,[5,95])
  g10,g50,g90=np.percentile(gnd,[10,50,90])
  # Edge and centre terrain from same vintage; model datum is bounding-box midpoint.
  cx,cz=(min(p[0]for p in q)+max(p[0]for p in q))*.5,(min(p[1]for p in q)+max(p[1]for p in q))*.5
  X,N=en((cx,cz));cc=int((X-x0)/dx);rr=int((y0-N)/-dy);ground=float(T[rr,cc])
  measured=float(med-ground)
  if not(ground>-30000 and abs(ground-g50)<.75 and g90-g10<2.1):rej['terrain uncertain']+=1;continue
  if not(2.55<=measured<=37 and (he>2.05).mean()>=.975):rej['no elevated coherent roof']+=1;continue
  # Representative envelope, not flat-roof classification. Permit small
  # terraces/slopes, but require all large parts to lie in a tight height band.
  if hi-lo>2.2 or p95-p05>3.1:rej['heterogeneous roof']+=1;continue
  yy,xx=np.nonzero(mask2);mx,my=np.median(xx),np.median(yy);meds=[]
  for sideX,sideY in [(-1,-1),(-1,1),(1,-1),(1,1)]:
   select=((xx-mx)*sideX>=0)&((yy-my)*sideY>=0)
   if select.sum()>=12:meds.append(float(np.median(v[select])))
  if len(meds)<3 or max(meds)-min(meds)>1.65:rej['spatial heterogeneous']+=1;continue
  # Exclude tiny partial extrapolations: roof support across all four halves.
  dominant=(np.abs(v-med)<=1.25).mean()
  if dominant<.90:rej['low dominant coverage']+=1;continue
  hnew=round(measured,1); proposed=max(1,int(math.floor((float(np.percentile(v,20))-ground+.65)/2.85)))
  record={'id':id,'source':'sector'if j<len(D['b'])else'expansion','tile':f.stem,'sector':inv.sector(cx,cz),'profile':prof,'oldHeight':h,'oldLevels':floors,'roofP20Relative':round(float(np.percentile(v,20))-ground,3),'height':hnew,'roofMedian':round(float(med),3),'groundDatum':round(ground,3),'roofSpan90':round(float(hi-lo),3),'roofSpan95':round(float(p95-p05),3),'groundSpan90':round(float(g90-g10),3),'quadrantSpread':round(max(meds)-min(meds),3),'samples':int(mask2.sum()),'innerFraction':round(float(inner.sum()/mask.sum()),3)}
  allmeasured.append(record)
  if abs(hnew-h)<1.6:rej['already close']+=1;continue
  if floors and (abs(hnew-(floors*2.95+.31))>2.1 or abs(proposed-floors)>1):rej['explicit levels discordant']+=1;continue
  if prof=='house' and proposed>3:rej['house ambiguous tall']+=1;continue
  if prof=='apartments' and proposed<2:rej['apartment ambiguous low']+=1;continue
  # Choose original levels if explicit, otherwise clearly labelled representative.
  levels=int(floors or proposed)
  if not 1<=levels<=12:rej['levels']+=1;continue
  # Avoid large changes with unknown profile/possible changed structure.
  if abs(hnew-h)>6.0 and (hi-lo>.64 or not floors):rej['large delta']+=1;continue
  record['levels']=levels;record['delta']=round(hnew-h,2);record['dominantCoverage']=round(float(dominant),4);record['measure']='representative exterior roof median; shape unresolved'
  result[id]=[hnew,levels];aud.append(record)
 print('cumulative covered',len(covered),'accepted',len(result), 'flat measured',len(allmeasured),flush=True)
 del M,T,ds,dt
print('covered',len(covered),'accepted',len(result),'by source',collections.Counter(x['source']for x in aud),'profiles',collections.Counter(x['profile']for x in aud),'sectors',collections.Counter(x['sector']for x in aud),'rejects',rej,flush=True)
out.write_text(json.dumps({'records':result,'audit':aud,'allMeasured':allmeasured,'covered':len(covered),'targets':len(targets),'rejected':dict(rej),'source':'Obra derivada de MDS50cm-cob3 y MDT50cm-cob3 2022-2025 CC-BY 4.0 scne.es; hojas 2024 NPC01 provisional'},indent=2))
