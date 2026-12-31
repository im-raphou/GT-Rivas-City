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
frame='456000-4464600';l,t=455970,4465230
def pix(p):
 x,z=p;return ((e+x*ex+z*ez-l)*2,(t-n-x*nx-z*nz)*2)
def local(p):
 u,v=p;dx=l+u/2-e;dn=t-v/2-n;return [(dx*nz-ez*dn)/det,(ex*dn-dx*nx)/det]
# Ridges manually traced on 0.5 m/px source, not a fully measured roof model.
lines=[
 ((795,708),(941,1051),'arena'),
 ((888,675),(1026,1016),'arena'),
 ((954,641),(1094,988),'arena'),
 ((1037,603),(1184,955),'arena'),
 ((1098,720),(1190,939),'arena'),
 ((896,1111),(958,1274),'arena'),
 ((967,1092),(1043,1284),'arena'),
 ((1047,1049),(1142,1265),'arena'),
 ((1128,1015),(1201,1217),'arena'),
 ((1206,991),(1283,1180),'arena'),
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
  out[i]=['levante-norte-ridge-'+str(j+1),*map(lambda a:round(a,4),xy),tone]
  ids.append(i);d.line(p+[p[0]],fill='#00ffcb',width=2)
 d.line((a,b),fill='#ffb500',width=2);d.text(a,str(j+1),fill='#ffffff',stroke_width=1,stroke_fill='#000000')
 audit.append({'row':j+1,'tone':tone,'pixels':[a,b],'count':len(ids),'ids':ids})
print('candidates',len(out),[(x['row'],x['count'])for x in audit])
im.save(sys.argv[3]+'.jpg',quality=96)
Path(sys.argv[3]+'.json').write_text(json.dumps({'frame':frame,'ridges':out,'audit':audit},indent=2))
