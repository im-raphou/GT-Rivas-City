"""Conservative roof terrace and visible dark rooftop/upper roof elements.
Only manually reviewed modern flat-roof families in source orthophotos.
Rim, cap/equipment height illustrative, no precise measurements or access inference.
Retain existing OSM footprint and gameplay collisions."""
import json,sys,math,re,collections
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
from scipy import ndimage
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2];BASE=Path(sys.argv[1]).resolve();ORTHO=Path(sys.argv[2]);OUT=Path(sys.argv[3])
# This tool must run on a copy of the previous data, not a dirty target.
data=json.loads((BASE/'data/sector.json').read_text());exdata=json.loads((BASE/'data/expansion.json').read_text())
e,n,ex,nx,ez,nz=json.loads((BASE/'data/relief.json').read_text())['georef'];det=ex*nz-ez*nx
allrows=data['b']+exdata['b'];cnt=collections.Counter(q[3] for q in allrows)
existing=set()
for path in (BASE/'src/places').glob('*.js'):
 if path.name=='tonos_cubiertas_221_data.js':continue
 existing.update(re.findall(r'["\']([0-9]{6,})["\']',path.read_text()))
existing.update(data.get('roofTiers',{}));existing.update(data.get('coreFacade',{}))
excluded=set(sys.argv[4:]);existing.update(excluded)
regions={'454800-4468800': [('cantabria-ad-azotea', [[214, 312], [675, 221], [742, 596], [337, 630], [182, 505]], 'pale')], '453600-4468800': [('partija-norte-azotea', [[195, 40], [419, 5], [536, 20], [348, 177], [249, 195]], 'pale'), ('partija-norte-azotea2', [[521, 0], [1206, 20], [1185, 158], [1023, 147], [873, 102], [554, 79]], 'pale'), ('partija-sur-oscuro', [[850, 1163], [1104, 1117], [1300, 1076], [1312, 1190], [1063, 1285], [950, 1292]], 'dark')], '454800-4466400': [('residencial-occidente-azotea', [[28, 505], [262, 551], [508, 700], [388, 983], [53, 822]], 'pale'), ('residencial-levante-azotea', [[896, 754], [1097, 838], [1233, 924], [1125, 977], [866, 860]], 'pale'), ('residencial-occidente-azotea-sur', [[104, 950], [261, 997], [391, 1081], [305, 1214], [79, 1101]], 'pale'), ('noreste-terrazas', [[1188, 8], [1312, 12], [1304, 150], [1099, 269], [1069, 200]], 'pale')], '456000-4463400': [('pueblo-noroeste-azotea', [[360, 0], [632, 0], [602, 162], [464, 168]], 'pale'), ('pueblo-norte-azotea', [[607, 58], [799, 0], [987, 0], [1031, 231], [719, 342], [648, 307]], 'pale'), ('pueblo-oeste-azotea', [[424, 185], [597, 139], [673, 353], [495, 408]], 'pale'), ('pueblo-noreste-terraza', [[998, 3], [1091, 15], [1148, 203], [1048, 236]], 'pale'), ('pueblo-este-terraza', [[866, 262], [1081, 198], [1172, 287], [917, 375]], 'pale')], '454800-4469400': [('norte-azoteas-oscuras-a', [[252, 454], [742, 442], [761, 799], [272, 837]], 'dark'), ('norte-azoteas-oscuras-b', [[771, 403], [1150, 403], [1153, 676], [774, 719]], 'dark'), ('norte-azoteas-oscuras-c', [[771, 721], [1269, 681], [1294, 762], [774, 804]], 'dark')], '456000-4467000': [('levante-azoteas-neutras-a', [[264, 355], [470, 404], [492, 861], [248, 830]], 'pale'), ('levante-azoteas-oscuras-a', [[264, 355], [470, 404], [492, 861], [248, 830]], 'dark'), ('levante-azoteas-neutras-b', [[1008, 578], [1117, 589], [1160, 993], [1044, 1013]], 'pale')], '453000-4469400': [('luna-oeste-azoteas-oscuras-a', [[774, 1071], [1074, 889], [1292, 1153], [1031, 1310], [922, 1310]], 'dark'), ('luna-oeste-azoteas-oscuras-b', [[1109, 883], [1310, 739], [1310, 1056], [1233, 1106]], 'dark')]}
def poly(q,holes=[]):
 g=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  r=ogr.Geometry(ogr.wkbLinearRing)
  for a,b in xy:r.AddPoint_2D(float(a),float(b))
  r.CloseRings();g.AddGeometry(r)
 return g
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryCount():
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def serialize(g):
 result=[]
 for p in members(g):
  if p.GetArea()<.009:continue
  result.append([[[round(x,4),round(z,4)] for x,z,*_ in p.GetGeometryRef(i).GetPoints()[:-1]] for i in range(p.GetGeometryCount())])
 return result
def area(q):return abs(sum(x*v-u*z for (x,z),(u,v) in zip(q,q[1:]+q[:1])))*.5
def box(q):
 opt=[]
 for p,r in zip(q,q[1:]+q[:1]):
  a,b=r[0]-p[0],r[1]-p[1];L=math.hypot(a,b)
  if L<.1:continue
  u,v=a/L,b/L;X=[x*u+z*v for x,z in q];Z=[-x*v+z*u for x,z in q]
  A=(max(X)-min(X))*(max(Z)-min(Z));opt.append((A,u,v,min(X),max(X),min(Z),max(Z)))
 vals=min(opt)
 return vals
def inside(p,r):
 x,y=p;return sum((a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0] for a,b in zip(r,r[1:]+r[:1]))%2
out={};audit=[];rejected=collections.Counter()
for frame,rz in regions.items():
 E0,N0=map(int,frame.split('-'));L,T=E0-30,N0+630
 def pix(p):
  x,z=p;return [(e+x*ex+z*ez-L)*2,(T-n-x*nx-z*nz)*2]
 def local(p):
  u,v=p;dx=L+u/2-e;dn=T-v/2-n;return [(dx*nz-ez*dn)/det,(ex*dn-dx*nx)/det]
 im=Image.open(ORTHO/(frame+'.jpg')).convert('RGB');assert im.size==(1320,1320)
 preview=im.copy();draw=ImageDraw.Draw(preview)
 for family,region,mode in rz:
  draw.line([tuple(p)for p in region+[region[0]]],fill='#ffaa00',width=2)
  ids=[]
  for j,(q,h,k,id,profile,f,*_) in enumerate(allrows):
   if id in existing or id in out or cnt[id]!=1 or profile!='house' or k or len(q)<4 or len(q)>14 or not 45 <= area(q) <= 250:continue
   if (f or max(1,round(h/2.95)))>3:continue
   p=[pix(p) for p in q];c=[sum(q[k] for q in p)/len(p) for k in (0,1)]
   if not inside(c,region) or sum(inside(q,region)for q in p)<max(3,len(p)-2):continue
   if not all(4<x<1316 and 4<y<1316 for x,y in p):continue
   g=poly(q)
   if not g.IsValid():rejected['invalid q']+=1;continue
   A,u,v,l,r,t,b=box(q)
   if area(q)/A<.76 or min(r-l,b-t)<4.0:rejected['shape']+=1;continue
   # Narrow raised rim following only the original roof perimeter.
   inner=g.Buffer(-.22,3)
   if inner.IsEmpty() or inner.GetGeometryName()!='POLYGON' or inner.GetArea()/g.GetArea()<.78:rejected['rim']+=1;continue
   rim=g.Difference(inner)
   if not rim.IsValid():rejected['rim invalid']+=1;continue
   # Extract high-confidence dark roof patches only within the eroded q.
   xl=max(0,int(min(x for x,y in p)));xr=min(1319,math.ceil(max(x for x,y in p)))
   yl=max(0,int(min(y for x,y in p)));yr=min(1319,math.ceil(max(y for x,y in p)))
   mask=Image.new('L',(xr-xl+1,yr-yl+1));ImageDraw.Draw(mask).polygon([(x-xl,y-yl)for x,y in p],fill=255)
   mask=mask.filter(ImageFilter.MinFilter(3));M=np.asarray(mask)>0
   arr=np.asarray(im.crop((xl,yl,xr+1,yr+1))).astype(float)
   lum=arr.mean(axis=2);sat=arr.max(axis=2)-arr.min(axis=2)
   # Neutral/dark regions, exclude green/blue vegetation/water.
   valid=M&(lum>40)&(lum<235)&(arr[:,:,1]<arr[:,:,0]+12)&(arr[:,:,2]<arr[:,:,0]+20)
   dark=valid&(lum<115)&(sat<37);pale=valid&(lum>=127)&(sat<43)
   N=int(M.sum());validN=int(valid.sum())
   if N<90 or validN<.70*N:rejected['image validity']+=1;continue
   dr=float(dark.sum()/max(1,validN));br=float(pale.sum()/max(1,validN))
   if mode=='dark' and dr<.38:rejected['dark not dominant']+=1;continue
   if mode=='pale' and (br<.34 or dr>.55):rejected['pale not dominant']+=1;continue
   lab,num=ndimage.label(dark,structure=np.ones((3,3),int))
   patches=[];occupied=None;candidates=[]
   for idx in range(1,num+1):
    y,x=np.nonzero(lab==idx);size=len(x)
    if size<(9 if mode=='pale' else 35):continue
    pts=[local((float(x0+xl)+.5,float(y0+yl)+.5))for x0,y0 in zip(x,y)]
    X=[px*u+pz*v for px,pz in pts];Z=[-px*v+pz*u for px,pz in pts]
    a,A0,b,B0=min(X)-.16,max(X)+.16,min(Z)-.16,max(Z)+.16
    w,d=A0-a,B0-b;pa=w*d
    if mode=='dark':
     if not(8<pa<g.GetArea()*.88 and min(w,d)>1.8 and max(w,d)/min(w,d)<4.5):continue
    else:
     if not(1.3<pa<22 and .5<min(w,d)<3.8 and max(w,d)<8 and max(w,d)/min(w,d)>1.15):continue
    if (size*.25)/pa<.58:continue
    r0=[[a*u-b*v,a*v+b*u],[A0*u-b*v,A0*v+b*u],[A0*u-B0*v,A0*v+B0*u],[a*u-B0*v,a*v+B0*u]]
    rect=poly(r0);safe=inner.Buffer(-.20,3).Intersection(rect)
    if safe.GetArea()/pa<.88 or safe.GetGeometryName()!='POLYGON':continue
    candidates.append((size,safe))
   for size,safe in sorted(candidates,key=lambda x:-x[0]):
    if occupied is not None and occupied.Intersection(safe).GetArea()>.025:continue
    patches.extend(serialize(safe))
    occupied=safe if occupied is None else occupied.Union(safe)
    if len(patches)>=(2 if mode=='dark' else 5):break
   # Do not fake panel count. For dark roof bodies require one recognizable
   # dominant patch or a clearly dark roof plane with visible pale rim.
   if mode=='dark' and not patches and dr<.70:rejected['dark patch ambiguous']+=1;continue
   base='pale' if mode=='pale' or patches else 'dark'
   rec={'family':family,'roof':base,'rim':serialize(rim),'patches':patches,'patchHeight':.11 if mode=='pale' else .23,'rimHeight':.28,'source':'sector' if j<len(data['b']) else 'expansion'}
   out[id]=rec;ids.append(id)
   audit.append({'id':id,'frame':frame,'family':family,'base':base,'dark':round(dr,3),'pale':round(br,3),'patches':len(patches),'patchArea':round(occupied.GetArea(),3) if occupied else 0,'rimArea':round(rim.GetArea(),3),'source':rec['source']})
   draw.line([tuple(x)for x in p+[p[0]]],fill='#00ffcb',width=2)
   for patch in patches:draw.line([tuple(pix(x))for x in patch[0]+[patch[0][0]]],fill='#ff55ff',width=2)
  print(frame,family,len(ids),flush=True)
 preview.save(str(OUT)+'-'+frame+'.jpg',quality=94)
# Preserve a continuous outer roof rim over genuinely touching same-height
# footprint parts. Do not invent a raised barrier on a shared party edge.
by={q[3]:q for q in allrows if q[3] in out};parent={i:i for i in out}
def root(i):
 while parent[i]!=i:parent[i]=parent[parent[i]];i=parent[i]
 return i
ids=list(out);joins=0
for j,i in enumerate(ids):
 a=by[i];g=poly(a[0])
 for k in ids[j+1:]:
  b=by[k]
  if out[i]['family']!=out[k]['family'] or a[1]!=b[1] or a[5]!=b[5]:continue
  t=poly(b[0])
  if not g.Intersects(t):continue
  if g.Intersection(t).GetArea()>.025:continue
  shared=g.Boundary().Intersection(t.Boundary()).Length()
  if shared<1.6:continue
  parent[root(k)]=root(i);joins+=1
groups=collections.defaultdict(list)
for i in ids:groups[root(i)].append(i)
for g in groups.values():
 if len(g)<2:continue
 merged=poly(by[g[0]][0])
 for i in g[1:]:merged=merged.Union(poly(by[i][0]))
 if not merged.IsValid() or merged.GetGeometryName()!='POLYGON':continue
 outerRim=merged.Difference(merged.Buffer(-.22,3))
 for i in g:
  candidate=outerRim.Intersection(poly(by[i][0]))
  if not candidate.IsEmpty() and candidate.IsValid() and candidate.GetArea()>.01:
   out[i]['rim']=serialize(candidate)
   out[i]['sharedGroup']=len(g)
   next(a for a in audit if a['id']==i)['rimArea']=round(candidate.GetArea(),3)
print('shared edges',joins,'shared houses',sum('sharedGroup'in v for v in out.values()))
print('accepted',len(out),'rejected',dict(rejected),'patches',sum(len(v['patches'])for v in out.values()))
OUT.with_suffix('.json').write_text(json.dumps({'roofs':out,'audit':audit,'rejected':dict(rejected),'runtimeExcluded':sorted(excluded)},indent=2))
