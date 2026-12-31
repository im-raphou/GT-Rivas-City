import json,math,sys,re,collections,statistics
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
r=Path(sys.argv[1]).resolve();sys.path.insert(0,str(r/'tools/cartografia'))
import inventario_fachadas as inv
e,n,ex,nx,ez,nz=inv.relief['georef']
det=ex*nz-ez*nx
allrows=inv.d['b']+inv.e['b'];existing=set()
for path in (r/'src/places').glob('*.js'):existing.update(re.findall(r'["\']([0-9]{6,})["\']',path.read_text()))
existing.update(inv.d.get('roofTiers',{}));existing.update(inv.d.get('coreFacade',{}))
counts=collections.Counter(q[3] for q in allrows)
zones={
 '454200-4468800':[
 [[695,139],[866,79],[944,219],[782,292]],
 [[945,49],[1132,38],[1171,176],[979,201]],
 [[85,478],[338,435],[443,570],[354,674],[208,681],[132,588]],
 [[21,582],[173,568],[209,703],[80,785],[25,750]],
 [[130,852],[310,822],[389,961],[253,1043],[111,980]],
 [[362,770],[510,711],[624,945],[434,1045]],
 [[575,571],[768,552],[876,687],[683,771]],
 [[798,435],[835,427],[903,582],[863,593]],
 ],
 '454800-4469400':[
 [[70,1165],[270,1162],[342,1292],[79,1292]],
 [[1068,1062],[1243,1050],[1250,1245],[1083,1255]]
 ]}
def inside(p,r):
 x,y=p;return sum((a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0] for a,b in zip(r,r[1:]+r[:1]))%2
def minbox(q):
 opt=[]
 for p,r in zip(q,q[1:]+q[:1]):
  a,b=r[0]-p[0],r[1]-p[1];L=math.hypot(a,b)
  if L<.1:continue
  u,v=a/L,b/L;X=[x*u+z*v for x,z in q];Z=[-x*v+z*u for x,z in q]
  A=(max(X)-min(X))*(max(Z)-min(Z));opt.append((A,u,v,min(X),max(X),min(Z),max(Z)))
 A,u,v,l,r,t,b=min(opt)
 if r-l<b-t:u,v,l,r,t,b=-v,u,t,b,-r,-l
 return A,u,v,l,r,t,b
out={};audit=[]
for frame,regions in zones.items():
 E,N=map(int,frame.split('-'));L,T=E-30,N+630
 def pix(q):
  x,z=q;return ((e+x*ex+z*ez-L)*2,(T-n-x*nx-z*nz)*2)
 im=Image.open(Path(sys.argv[2])/(frame+'.jpg')).convert('RGB');preview=im.copy();d=ImageDraw.Draw(preview)
 for j,reg in enumerate(regions):
  d.line(list(map(tuple,reg+[reg[0]])),width=2,fill='#ffb500');label=f'hip-{frame}-{j+1}';ids=[]
  for q,h,k,i,p,f,*_ in inv.e['b']:
   if i in existing or i in out or counts[i]!=1 or p!='house' or k or len(q)<4 or len(q)>14 or not 45 <= inv.area(q) <= 180 or (f or max(1,round(h/2.95)))>3:continue
   raw=[pix(p) for p in q];center=[sum(p[i] for p in raw)/len(raw) for i in range(2)]
   if not inside(center,reg) or sum(inside(p,reg) for p in raw)<max(3,len(q)-2):continue
   A,u,v,l,r,t,b=minbox(q);w=b-t;length=r-l
   if inv.area(q)/A<.78 or not 5<=w<=15 or not 7<=length<=20 or length/w>2.25:continue
   xl=max(0,int(min(x for x,y in raw)));xr=min(im.width-1,math.ceil(max(x for x,y in raw)));yl=max(0,int(min(y for x,y in raw)));yr=min(im.height-1,math.ceil(max(y for x,y in raw)))
   if xr<=xl or yr<=yl:continue
   mask=Image.new('L',(xr-xl+1,yr-yl+1));ImageDraw.Draw(mask).polygon([(x-xl,y-yl) for x,y in raw],fill=255);mask=mask.filter(ImageFilter.MinFilter(3))
   px=[p for p,good in zip(im.crop((xl,yl,xr+1,yr+1)).getdata(),mask.getdata()) if good]
   good=[(r,g,b)for r,g,b in px if 65<sum((r,g,b))/3<225 and r-g>8 and r-b>18]
   if len(good)<50 or len(good)<.60*len(px):continue
   rise=min(2.4,max(1.3,w*.21))
   row=[label,u,v,l,r,t,b,rise];out[i]=[row[0],*map(lambda a:round(a,4),row[1:])]
   ids.append(i);d.line(raw+[raw[0]],fill='#00ffcb',width=2)
  audit.append({'frame':frame,'region':j+1,'pixels':reg,'count':len(ids),'ids':ids})
 preview.save(sys.argv[3]+'-'+frame+'.jpg',quality=96)
print('hip candidates',len(out),[(x['frame'],x['region'],x['count'])for x in audit])
Path(sys.argv[3]+'.json').write_text(json.dumps({'hips':out,'audit':audit},indent=2))
