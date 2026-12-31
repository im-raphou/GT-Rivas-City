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
  # Strong dominant warm or neutral on the actual eroded roof footprint.
  # At least 80% of original masked pixels, not just filtered valid pixels.
  tests={
   'teja':lambda l,r,g,b:75<=l<=220 and r-b>=31 and r-g>=13 and g>=b+4,
   'arena':lambda l,r,g,b:115<=l<=215 and 13<=r-b<=30 and 2<=r-g<=13 and g>=b+4,
   'claro':lambda l,r,g,b:152<=l<=235 and max(r,g,b)-min(r,g,b)<=17,
   'grafito':lambda l,r,g,b:42<=l<=110 and max(r,g,b)-min(r,g,b)<=30 and g-max(r,b)<=5 and abs(r-b)<=28}
  matches={k:[v for v in pixels if f(*v)]for k,f in tests.items()}
  tone=max(matches,key=lambda k:len(matches[k]));good=matches[tone]
  if len(good)<max(35,.80*total):return None
  med=statistics.median(v[0]for v in good)
  return tone,len(good),round(len(good)/total,3),round(med,2)

 for id,v in data.items():
  if v.get('tone')!='original' or id not in rows or (v.get('profile') or rows[id][4]) not in ('house','apartments'):continue
  if not v.get('parts') or v.get('preservePalette265'):continue
  for j,part in enumerate(v['parts']):
   if len(part)!=2 or str(j) in v.get('partTones',{}):continue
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
    c={'teja':'#ff623f','arena':'#ffff80','claro':'#a2f5ff','grafito':'#fa70fa'}[tone];d.line(p+[p[0]],fill=c,width=2);d.text((min(x for x,y in p),min(y for x,y in p)),str(len(audit)),fill='#ffffff',stroke_width=1,stroke_fill='#000000')
 if any(a['frame']==frame for a in audit):preview.save(dst/(frame+'-candidate.jpg'),quality=92)
print(reasons);print('candidate buildings',len(out),'parts',len(audit),collections.Counter(x['tone']for x in audit),collections.Counter(x['frame']for x in audit))
(dst/'tones268.json').write_text(json.dumps({'tones':out,'audit':audit},separators=(',',':')))
