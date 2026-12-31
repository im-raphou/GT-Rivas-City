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
# Ridges selected only where the two roof planes can be read in the photograph.
frame=sys.argv[4];E0,N0=map(int,frame.split('-'));l,t=E0-30,N0+630
def pix(p):
 x,z=p;return ((e+x*ex+z*ez-l)*2,(t-n-x*nx-z*nz)*2)
def local(p):
 u,v=p;dx=l+u/2-e;dn=t-v/2-n;return [(dx*nz-ez*dn)/det,(ex*dn-dx*nx)/det]
traces={
 '454200-4467000':[
 ((78,313),(114,385),'teja'),
 ((279,204),(298,244),'teja'),
 ((420,417),(592,315),'teja'),
 ((825,310),(859,381),'teja'),
 ((948,231),(989,295),'teja'),
 ((884,383),(974,341),'teja'),
 ((1019,198),(1082,291),'teja'),
 ((1119,139),(1175,227),'teja'),
 ((1102,286),(1181,250),'teja'),
 ((968,516),(1020,602),'teja'),
 ((1065,454),(1118,541),'teja'),
 ((1143,435),(1185,494),'teja'),
 ],
 '455400-4466400':[
 ((795,908),(886,1038),'grafito'),
 ((733,974),(818,1095),'grafito'),
 ((689,1004),(775,1125),'grafito'),
 ((617,1069),(696,1179),'grafito'),
 ]
}
lines=traces[frame]
out={}; audit=[]; im=Image.open(sys.argv[2]).convert('RGB');d=ImageDraw.Draw(im)
for j,(a,b,tone) in enumerate(lines):
 dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy);u,v=dx/L,dy/L
 ids=[]
 for fr,core,i,q,h,f in targets:
  if fr!=frame or not core or i in out or not 1<=(f or max(1,round(h/2.95)))<=3:continue
  p=[pix(p) for p in q];cs=[(x-a[0])*u+(y-a[1])*v for x,y in p];ss=[(x-a[0])*v-(y-a[1])*u for x,y in p]
  left=-min(ss);right=max(ss);dep=max(cs)-min(cs);c=sum(cs)/len(cs)
  if min(left,right)<3 or max(left,right)>21.5 or min(left,right)/max(left,right)<.32 or not 7<=dep<=55 or min(cs)<-4 or max(cs)>L+4:continue
  if abs(sum(ss)/len(ss))>8:continue
  # Candidate outline crosses the traced ridge; dimensions match the row.
  xy=[*local(a),*local(b)]
  out[i]=['core-ridge-'+frame+'-'+str(j+1),*map(lambda a:round(a,4),xy),tone]
  ids.append(i);d.line(p+[p[0]],fill='#00ffcb',width=2)
 d.line((a,b),fill='#ffb500',width=2);d.text(a,str(j+1),fill='#ffffff',stroke_width=1,stroke_fill='#000000')
 audit.append({'row':j+1,'tone':tone,'pixels':[a,b],'count':len(ids),'ids':ids})
print('candidates',len(out),[(x['row'],x['count'])for x in audit])
im.save(sys.argv[3]+'.jpg',quality=96)
Path(sys.argv[3]+'.json').write_text(json.dumps({'frame':frame,'ridges':out,'audit':audit},indent=2))
