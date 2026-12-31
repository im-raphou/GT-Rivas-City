"""Conservative representative gabled roof families, visually identified
on the PNOA orthophoto. A ridge must align with the observed north–south
orientation and have two warm material planes with a brightness contrast.
No imagery, private building information or roof access is emitted."""
import json,re,math,sys,collections,statistics
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
R=Path(sys.argv[1]).resolve();sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.d,inv.e;allrows=D['b']+E['b'];cnt=collections.Counter(r[3]for r in allrows)
existing=set()
for p in (R/'src/places').glob('*.js'):existing.update(re.findall(r'["\']([0-9]{6,})["\']',p.read_text()))
existing.update(D.get('roofTiers',{}));existing.update(D.get('coreFacade',{}))
e,n,ex,nx,ez,nz=inv.relief['georef'];det=ex*nz-ez*nx
frame=Path(sys.argv[2]).stem;E0,N0=map(int,frame.split('-'));L,T=E0-30,N0+630
def pix(p):
 x,z=p;return ((e+x*ex+z*ez-L)*2,(T-n-x*nx-z*nz)*2)
def local(p):
 u,v=p;dx=L+u/2-e;dn=T-v/2-n;return [(dx*nz-ez*dn)/det,(ex*dn-dx*nx)/det]
# Two visually confirmed low-rise complexes, west of the tree belt.
regions={'456000-4467600':[(28,35,575,557),(48,584,608,1310)],'456000-4467000':[(88,0,410,285)]}[frame]
def box(p):
 options=[]
 for a,b in zip(p,p[1:]+p[:1]):
  u,v=b[0]-a[0],b[1]-a[1];m=math.hypot(u,v)
  if m<2:continue
  u,v=u/m,v/m
  # The observed ridge direction is approximately north/south.
  if abs(u)>abs(v):u,v=-v,u
  if v<0:u,v=-u,-v
  if v<.97:continue
  S=[x*u+y*v for x,y in p];C=[x*v-y*u for x,y in p]
  a,b=min(S),max(S);l,r=min(C),max(C)
  options.append(((b-a)*(r-l),u,v,a,b,l,r))
 return min(options)if options else None
im=Image.open(sys.argv[2]).convert('RGB');preview=im.copy();d=ImageDraw.Draw(preview);out={};audit=[];reasons=collections.Counter()
for j,(q,h,k,id,profile,floors,*_) in enumerate(allrows):
 if id in set(sys.argv[4:]) or id in existing or cnt[id]!=1 or profile!='house' or k or len(q)<4 or len(q)>16 or not 38<=inv.area(q)<=350 or (floors or max(1,round(h/2.95)))>3:continue
 p=[pix(v)for v in q];cx,cy=sum(x for x,y in p)/len(p),sum(y for x,y in p)/len(p)
 if not any(l<cx<r and t<cy<b and sum(l<x<r and t<y<b for x,y in p)>=len(p)-1 for l,t,r,b in regions):continue
 f=box(p)
 if not f:reasons['axis']+=1;continue
 area,u,v,A,B,l,r=f;w=r-l;dep=B-A
 if inv.area(q)*4/area<.85 or not 13<=w<=44 or not 9<=dep<=65:reasons['rectangle']+=1;continue
 xl=max(0,math.floor(min(x for x,y in p)));xr=min(im.width-1,math.ceil(max(x for x,y in p)));yt=max(0,math.floor(min(y for x,y in p)));yb=min(im.height-1,math.ceil(max(y for x,y in p)))
 if xr<=xl or yb<=yt:continue
 mask=Image.new('L',(xr-xl+1,yb-yt+1));ImageDraw.Draw(mask).polygon([(x-xl,y-yt)for x,y in p],fill=255);mask=mask.filter(ImageFilter.MinFilter(5))
 # Photometric confirmation of two roof planes: warm material must
 # dominate both halves, with the brighter plane to the east.
 vals=[]
 for y in range(yt,yb+1):
  for x in range(xl,xr+1):
   if not mask.getpixel((x-xl,y-yt)):continue
   S=x*u+y*v;C=x*v-y*u
   if S<A+dep*.13 or S>B-dep*.13 or C<l+w*.12 or C>r-w*.12:continue
   R0,G,B0=im.getpixel((x,y));lum=(R0+G+B0)/3
   warm=R0-G>=4 and R0-B0>=11 and 55<=lum<=230 and G-B0>=1
   vals.append((C,lum,warm,R0-G,R0-B0))
 if len(vals)<40:reasons['few pixels']+=1;continue
 best=None
 for frac in (.40,.45,.50,.55,.60):
  ridge=l+w*frac
  if max(ridge-l,r-ridge)>21.5 or min(ridge-l,r-ridge)<2.2:continue
  sides=[[v for v in vals if (v[0]<ridge-w*.055 if side==0 else v[0]>ridge+w*.055)]for side in (0,1)]
  if min(map(len,sides))<18:continue
  warm=[[v for v in side if v[2]]for side in sides]
  if any(len(good)<max(16,len(side)*.67)for good,side in zip(warm,sides)):continue
  ml,mr=[statistics.median(v[1]for v in good)for good in warm]
  contrast=mr-ml
  if not 10<=contrast<=95:continue
  # Prefer centre if source contrast doesn't significantly improve.
  score=contrast-abs(frac-.5)*35
  if best is None or score>best[0]:best=(score,ridge,contrast,frac,[len(sides[0]),len(sides[1])])
 if best is None:reasons['no clear planes']+=1;continue
 _,ridge,contrast,frac,counts=best
 # Convert ridge endpoints back to the exact local game basis.
 a=[A*u+ridge*v,A*v-ridge*u];b=[B*u+ridge*v,B*v-ridge*u]
 tone='arena'
 warm=[v for v in vals if v[2]]
 if statistics.median(v[4]for v in warm)>=30 and statistics.median(v[3]for v in warm)>=12:tone='teja'
 out[id]=['norte220-ridge-'+frame,*[round(x,4)for x in [*local(a),*local(b)]],tone]
 audit.append({'id':id,'source':'sector'if j<len(D['b'])else'expansion','zone':frame,'widthPixels':round(w,3),'lengthPixels':round(dep,3),'contrast':round(contrast,2),'ridgeFraction':frac,'samples':counts,'tone':tone})
 d.line(p+[p[0]],fill='#00ffce',width=2);d.line((a,b),fill='#ffb500',width=2)
print('accepted',len(out),collections.Counter(x['source']for x in audit),collections.Counter(x['tone']for x in audit),reasons)
preview.save(sys.argv[3]+'.jpg',quality=93)
Path(sys.argv[3]+'.json').write_text(json.dumps({'ridges':out,'audit':audit},separators=(',',':')))
