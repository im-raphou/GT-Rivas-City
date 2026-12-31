"""Representative roof ridges along visibly coherent Pueblo rows.
The orientation and row masks are manually confirmed from IGN PNOA.
Photometric contrast must persist along each row's two roof halves.
No exact slope, access, occupants, private fixtures or aerial pixels exported."""
import json,re,math,sys,collections,statistics
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
R=Path(sys.argv[1]).resolve();sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.d,inv.e; rows=E['b'];cnt=collections.Counter(r[3]for r in D['b']+rows)
existing=set(sys.argv[4:])
for p in (R/'src/places').glob('*.js'):
 if p.name=='tonos_cubiertas_221_data.js':continue
 existing.update(re.findall(r'["\']([0-9]{6,})["\']',p.read_text()))
existing.update(D.get('roofTiers',{}));existing.update(D.get('coreFacade',{}))
e,n,ex,nx,ez,nz=inv.relief['georef'];det=ex*nz-ez*nx
regions={
 '456000-4464000':[
 ('oeste-I',[[65,592],[122,571],[270,1000],[211,1021]],(.32,.95)),
 ('oeste-II',[[143,570],[195,549],[274,768],[224,788]],(.32,.95)),
 ('plaza-norte',[[410,451],[529,407],[551,467],[431,511]],(.95,-.32)),
 ('plaza-oeste',[[438,489],[479,477],[527,618],[483,636]],(.32,.95)),
 ('plaza-este',[[518,454],[554,445],[602,583],[562,597]],(.32,.95)),
 ('plaza-sur',[[482,616],[611,569],[638,618],[506,667]],(.95,-.32)),
 ('plaza-sur-este',[[635,551],[725,517],[746,572],[655,607]],(.95,-.32)),
 ('centro-I',[[308,538],[344,524],[410,709],[372,722]],(.32,.95)),
 ('centro-II',[[359,519],[397,505],[459,686],[420,702]],(.32,.95)),
 ('centro-III',[[419,809],[457,800],[523,1014],[484,1029]],(.32,.95)),
 ('centro-IV',[[474,794],[509,779],[575,976],[539,991]],(.32,.95)),
 ('centro-V',[[392,891],[427,879],[485,1044],[449,1059]],(.32,.95)),
 ('este-I',[[947,857],[991,840],[1138,1267],[1096,1287]],(.32,.95)),
 ('este-II',[[1146,756],[1187,741],[1265,970],[1224,985]],(.32,.95)),
 ('este-III',[[1160,1048],[1203,1032],[1295,1289],[1250,1304]],(.32,.95)),
 ],
 '456000-4464600':[
 ('levante-I',[[791,659],[838,642],[981,1045],[935,1063]],(.32,.95)),
 ('levante-II',[[882,628],[929,611],[1072,1012],[1025,1031]],(.32,.95)),
 ('levante-III',[[951,615],[998,597],[1138,995],[1091,1013]],(.32,.95)),
 ('levante-IV',[[1037,582],[1088,564],[1224,953],[1178,972]],(.32,.95)),
 ('levante-V',[[1105,1024],[1154,1006],[1234,1236],[1186,1253]],(.32,.95)),
 ('levante-VI',[[1220,982],[1256,969],[1316,1166],[1290,1182]],(.32,.95)),
 ]}
def inside(p,r):
 x,y=p;return sum((a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0] for a,b in zip(r,r[1:]+r[:1]))%2
def fitbox(p,axis):
 L=math.hypot(*axis);U,V=axis[0]/L,axis[1]/L
 o=[]
 for a,b in zip(p,p[1:]+p[:1]):
  u,v=b[0]-a[0],b[1]-a[1];m=math.hypot(u,v)
  if m<5:continue
  u,v=u/m,v/m
  if abs(u*U+v*V)<abs(v*U-u*V):u,v=-v,u
  if u*U+v*V<0:u,v=-u,-v
  if u*U+v*V<.987:continue
  S=[x*u+y*v for x,y in p];C=[x*v-y*u for x,y in p]
  a,b=min(S),max(S);l,r=min(C),max(C)
  o.append(((b-a)*(r-l),u,v,a,b,l,r))
 return min(o)if o else None
out={};audit=[];reasons=collections.Counter()
for frame,regs in regions.items():
 E0,N0=map(int,frame.split('-'));L,T=E0-30,N0+630
 def pix(p):
  x,z=p;return ((e+x*ex+z*ez-L)*2,(T-n-x*nx-z*nz)*2)
 def local(p):
  u,v=p;dx=L+u/2-e;dn=T-v/2-n;return [(dx*nz-ez*dn)/det,(ex*dn-dx*nx)/det]
 im=Image.open(Path(sys.argv[2])/(frame+'.jpg')).convert('RGB');preview=im.copy();d=ImageDraw.Draw(preview)
 for family,region,axis in regs:
  d.line([tuple(p)for p in region+[region[0]]],fill='#ffaa00',width=2)
  added=0
  for q,h,k,id,profile,floors,*_ in rows:
   if id in existing or id in out or cnt[id]!=1 or profile!='house' or k or len(q)<4 or len(q)>16 or not 38<=inv.area(q)<=240 or (floors or max(1,round(h/2.95)))>3:continue
   p=[pix(v)for v in q];cx,cy=sum(x for x,y in p)/len(p),sum(y for x,y in p)/len(p)
   if not inside((cx,cy),region) or sum(inside(v,region)for v in p)<max(3,len(p)-1):continue
   f=fitbox(p,axis)
   if not f:reasons['axis']+=1;continue
   area,u,v,A,B,l,r=f;w=r-l;dep=B-A
   if inv.area(q)*4/area<.86 or not 13<=w<=46 or not 10<=dep<=57:reasons['rectangle']+=1;continue
   xl=max(0,math.floor(min(x for x,y in p)));xr=min(1319,math.ceil(max(x for x,y in p)));yt=max(0,math.floor(min(y for x,y in p)));yb=min(1319,math.ceil(max(y for x,y in p)))
   if xr<=xl or yb<=yt:continue
   mask=Image.new('L',(xr-xl+1,yb-yt+1));ImageDraw.Draw(mask).polygon([(x-xl,y-yt)for x,y in p],fill=255);mask=mask.filter(ImageFilter.MinFilter(3))
   M=np.asarray(mask)>0; yy,xx=np.mgrid[yt:yb+1,xl:xr+1];S=xx*u+yy*v;C=xx*v-yy*u;rgb=np.asarray(im.crop((xl,yt,xr+1,yb+1))).astype(float)
   lum=rgb.mean(axis=2);warm=(rgb[:,:,0]-rgb[:,:,1]>=4)&(rgb[:,:,0]-rgb[:,:,2]>=11)&(lum>=55)&(lum<=230)&(rgb[:,:,1]-rgb[:,:,2]>=1)
   ok=M&(S>A+dep*.13)&(S<B-dep*.13)&(C>l+w*.12)&(C<r-w*.12)
   if ok.sum()<40:reasons['few pixels']+=1;continue
   best=None
   for frac in (.40,.45,.50,.55,.60):
    ridge=l+w*frac
    if max(ridge-l,r-ridge)>22 or min(ridge-l,r-ridge)<2.4:continue
    sides=[ok&(C<ridge-w*.055),ok&(C>ridge+w*.055)]
    if min(s.sum()for s in sides)<18 or any((s&warm).sum()<max(16,.70*s.sum())for s in sides):continue
    med=[float(np.median(lum[s&warm]))for s in sides];contrast=med[1]-med[0]
    if not 10<=abs(contrast)<=95:continue
    # The same two tone planes must continue over both thirds of the ridge.
    stable=[]
    for a,b in [(A+dep*.13,A+dep*.50),(A+dep*.50,B-dep*.13)]:
     good=[s&warm&(S>=a)&(S<b)for s in sides]
     if min(g.sum()for g in good)<6:break
     diff=float(np.median(lum[good[1]])-np.median(lum[good[0]]));stable.append(diff)
    if len(stable)!=2 or min(x*math.copysign(1,contrast)for x in stable)<6:continue
    score=abs(contrast)-abs(frac-.5)*35
    if best is None or score>best[0]:best=(score,ridge,contrast,frac,[int(s.sum())for s in sides],stable)
   if best is None:reasons['no continuous planes']+=1;continue
   _,ridge,contrast,frac,counts,stable=best
   p0=[A*u+ridge*v,A*v-ridge*u];p1=[B*u+ridge*v,B*v-ridge*u]
   tone='teja' if np.median((rgb[:,:,0]-rgb[:,:,2])[ok&warm])>=30 and np.median((rgb[:,:,0]-rgb[:,:,1])[ok&warm])>=12 else 'arena'
   label='pueblo229-ridge-'+frame+'-'+family
   out[id]=[label,*[round(x,4)for x in [*local(p0),*local(p1)]],tone]
   audit.append({'id':id,'source':'expansion','zone':frame,'family':family,'widthPixels':round(w,3),'lengthPixels':round(dep,3),'contrast':round(contrast,2),'continuity':[round(x,2)for x in stable],'ridgeFraction':frac,'samples':counts,'tone':tone})
   d.line(p+[p[0]],fill='#00ffce',width=2);d.line((tuple(p0),tuple(p1)),fill='#ffb500',width=2);added+=1
  print(frame,family,added)
 preview.save(sys.argv[3]+'-'+frame+'.jpg',quality=94)
print('accepted',len(out),collections.Counter(x['tone']for x in audit),reasons)
Path(sys.argv[3]+'.json').write_text(json.dumps({'ridges':out,'audit':audit,'rejected':dict(reasons)},indent=2))
