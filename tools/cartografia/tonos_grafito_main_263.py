"""Roof material color on already verified exterior bodies, only previously
unclassified ('original') surfaces, no imagery copied. Conservative masks:
same thresholds as prior generic .221 roof palette; preserve any existing
explicit tone. No geometric or structural-count claim."""
import json,re,math,sys,collections,statistics
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
R=Path(sys.argv[1]);sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.d,inv.e; e,n,ex,nx,ez,nz=inv.relief['georef']
rows={r[3]:r for r in D['b']+E['b']}
def read(f,v):return json.JSONDecoder().raw_decode((R/'src/places'/f).read_text().split('const '+v+'=',1)[1])[0]
data=read('alturas_este_norte_data.js','residentialEastData')
out={};audit=[];reasons=collections.Counter();orth=Path(sys.argv[2]);dst=Path(sys.argv[3])
for imf in orth.glob('*.jpg'):
 frame=imf.stem;E0,N0=map(int,frame.split('-'));L,T=E0-30,N0+630
 im=Image.open(imf).convert('RGB');preview=im.copy();d=ImageDraw.Draw(preview)
 def pix(p):
  x,z=p;return ((e+x*ex+z*ez-L)*2,(T-n-x*nx-z*nz)*2)
 def sample(rings):
  p=[pix(v)for v in rings[0]]
  if not all(3<=x<1317 and 3<=y<1317 for x,y in p):return None
  minx=max(0,math.floor(min(x for x,y in p)));miny=max(0,math.floor(min(y for x,y in p)));maxx=min(1319,math.ceil(max(x for x,y in p)));maxy=min(1319,math.ceil(max(y for x,y in p)))
  M=Image.new('L',(maxx-minx+1,maxy-miny+1));dd=ImageDraw.Draw(M);dd.polygon([(x-minx,y-miny)for x,y in p],fill=255)
  for rr in rings[1:]:dd.polygon([(x-minx,y-miny)for x,y in map(pix,rr)],fill=0)
  M=M.filter(ImageFilter.MinFilter(5));pixels=[]
  for y in range(miny,maxy+1):
   for x in range(minx,maxx+1):
    if not M.getpixel((x-minx,y-miny)):continue
    r,g,b=im.getpixel((x,y));lum=(r+g+b)/3
    pixels.append((lum,r,g,b))
  total=len(pixels)
  if total<35:return None
  # Slate/charcoal can be blue-grey and darker than the old warm-palette
  # detector. Candidate only, requiring 80% dark-neutral roof-interior
  # pixels across the eroded polygon and manual imagery confirmation.
  good=[v for v in pixels if 35<=v[0]<=125 and max(v[1:])-min(v[1:])<=35 and v[2]-max(v[1],v[3])<=5 and abs(v[1]-v[3])<=34]
  if len(good)<max(35,.80*total):return None
  med=statistics.median(v[0]for v in good)
  if not 42<=med<=110:return None
  return 'grafito',len(good),round(len(good)/total,3),round(med,2)

 for id,v in data.items():
  if v.get('tone')!='original' or id not in rows or (v.get('profile') or rows[id][4]) not in ('house','apartments'):continue
  if not v.get('parts'):continue
  for j,part in enumerate(v['parts']):
   if len(part)!=2:continue
   f,rings=part
   if f!=max(a[0]for a in v['parts']):continue
   if inv.area(rings[0])<15:reasons['under area']+=1;continue
   p=[pix(x)for x in rings[0]]
   if not all(3<=x<1317 and 3<=y<1317 for x,y in p):continue
   # Only one frame per sample; no duplicate.
   if str(j) in out.get(id,{}):continue
   reasons['actually sampled']+=1;result=sample(rings)
   if result:
    tone,ns,cov,conf=result;out.setdefault(id,{})[str(j)]=tone
    audit.append({'id':id,'part':j,'frame':frame,'tone':tone,'samples':ns,'coverage':cov,'medianLum':conf,'levels':f})
    c={'claro':'#a2f5ff','grafito':'#fa70fa'}[tone];d.line(p+[p[0]],fill=c,width=2);d.text((min(x for x,y in p),min(y for x,y in p)),str(len(audit)),fill='#ffffff',stroke_width=1,stroke_fill='#000000')
 if any(a['frame']==frame for a in audit):preview.save(dst/(frame+'-candidate.jpg'),quality=92)
print(reasons);print('candidate buildings',len(out),'parts',len(audit),collections.Counter(x['tone']for x in audit),collections.Counter(x['frame']for x in audit))
(dst/'tones263.json').write_text(json.dumps({'tones':out,'audit':audit},separators=(',',':')))
