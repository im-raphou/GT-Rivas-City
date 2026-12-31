"""Ridge traces for a visible family of terracotta rows. Run on the 0.199 base, with source PNOA frame and output stem. No raster or private references are part of the release. Slope is estimated; building footprint and collision are unchanged."""
import json, math, sys, re, collections
from pathlib import Path
from PIL import Image,ImageDraw
r=Path(sys.argv[1]).resolve(); sys.path.insert(0,str(r/'tools/cartografia'))
import inventario_fachadas as inv
e,n,ex,nx,ez,nz=json.loads((r/'data/relief.json').read_text())['georef']
det=ex*nz-ez*nx
allrows=inv.d['b']+inv.e['b'];existing=set()
for path in (r/'src/places').glob('*.js'):existing.update(re.findall(r'["\']([0-9]{6,})["\']',path.read_text()))
existing.update(inv.d.get('roofTiers',{}));existing.update(inv.d.get('coreFacade',{}))
counts=collections.Counter(r[3] for r in allrows)
targets=[]
for j,(q,h,k,i,p,f,*_) in enumerate(allrows):
 if i in existing or counts[i]!=1 or p!='house' or k or len(q)<4 or len(q)>14 or not 45 <= inv.area(q) <= 200:continue
 x,z=inv.center(q);E,N=e+x*ex+z*ez,n+x*nx+z*nz
 frame=f'{int(E//600)*600}-{int(N//600)*600}'
 targets.append([frame,j<len(inv.d['b']),i,q,h,f])
frame='456600-4464000';l,t=456570,4464630
def pix(p):
 x,z=p;return ((e+x*ex+z*ez-l)*2,(t-n-x*nx-z*nz)*2)
def local(p):
 u,v=p;dx=l+u/2-e;dn=t-v/2-n;return [(dx*nz-ez*dn)/det,(ex*dn-dx*nx)/det]
# Ridges manually traced on 0.5 m/px source, not a fully measured roof model.
lines=[
 ((68,109),(146,82),'arena'),
 ((101,150),(158,294),'arena'),((148,125),(207,272),'arena'),((65,254),(91,325),'arena'),
 ((310,65),(365,198),'arena'),((399,65),(438,168),'arena'),((474,63),(501,141),'arena'),((564,64),(584,118),'arena'),
 ((416,305),(484,488),'arena'),((490,272),(573,461),'arena'),
 ((576,301),(632,436),'grafito'),((658,264),(717,403),'grafito'),
 ((500,546),(611,510),'arena'),((550,670),(658,622),'arena'),
 ((65,754),(143,949),'teja'),((126,709),(209,917),'arena'),((211,670),(299,886),'arena'),((278,641),(355,849),'arena'),((371,609),(451,813),'arena'),
 ((80,1015),(177,1263),'teja'),((166,980),(282,1293),'teja'),((228,951),(350,1262),'arena'),((317,922),(458,1263),'arena'),((394,895),(526,1234),'arena'),((478,859),(620,1201),'arena')
 ]
out={}; audit=[]; im=Image.open(sys.argv[2]).convert('RGB');d=ImageDraw.Draw(im)
for j,(a,b,tone) in enumerate(lines):
 dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy);u,v=dx/L,dy/L
 ids=[]
 for fr,core,i,q,h,f in targets:
  if fr!=frame or core or i in out or not 1<=(f or max(1,round(h/2.95)))<=3:continue
  p=[pix(p) for p in q];cs=[(x-a[0])*u+(y-a[1])*v for x,y in p];ss=[(x-a[0])*v-(y-a[1])*u for x,y in p]
  left=-min(ss);right=max(ss);dep=max(cs)-min(cs);c=sum(cs)/len(cs)
  if min(left,right)<3 or max(left,right)>21.5 or min(left,right)/max(left,right)<.32 or not 7<=dep<=55 or min(cs)<-4 or max(cs)>L+4:continue
  if abs(sum(ss)/len(ss))>8:continue
  # Candidate outline crosses the traced ridge; dimensions match the row.
  xy=[*local(a),*local(b)]
  out[i]=['lagos-ridge-'+str(j+1),*map(lambda a:round(a,4),xy),tone]
  ids.append(i);d.line(p+[p[0]],fill='#00ffcb',width=2)
 d.line((a,b),fill='#ffb500',width=2);d.text(a,str(j+1),fill='#ffffff',stroke_width=1,stroke_fill='#000000')
 audit.append({'row':j+1,'tone':tone,'pixels':[a,b],'count':len(ids),'ids':ids})
print('candidates',len(out),[(x['row'],x['count'])for x in audit])
im.save(sys.argv[3]+'.jpg',quality=96)
Path(sys.argv[3]+'.json').write_text(json.dumps({'frame':frame,'ridges':out,'audit':audit},indent=2))
