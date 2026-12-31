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
for path in (BASE/'src/places').glob('*.js'):existing.update(re.findall(r'["\']([0-9]{6,})["\']',path.read_text()))
existing.update(data.get('roofTiers',{}));existing.update(data.get('coreFacade',{}))
excluded=set(sys.argv[4:]);existing.update(excluded)
regions={
 '456000-4464600':[
 ('este-terraza-arena',[[145,98],[263,87],[367,339],[249,396],[151,241]],'pale'),
 ],
 '455400-4465200':[
 ('futura-terrazas-pale-1',[[278,328],[319,299],[397,477],[410,588],[369,601]],'pale'),
 ('futura-terrazas-pale-2',[[318,309],[354,286],[461,553],[425,574]],'pale'),
 ('futura-terrazas-pale-3',[[355,252],[392,246],[505,522],[469,553]],'pale'),
 ('futura-terrazas-pale-4',[[397,242],[421,230],[555,505],[518,533]],'pale'),
 ],
 '455400-4465800':[
 ('pale-jardines',[[246,139],[295,133],[453,362],[407,404]],'pale'),
 ('oscuro-futura',[[281,878],[447,804],[505,828],[320,917]],'dark'),
 ],
}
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
