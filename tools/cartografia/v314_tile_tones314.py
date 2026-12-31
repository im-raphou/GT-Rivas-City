"""Representative red-clay roof palette from strongly dominated warm roof masks.
No imagery stored or exact reflectance claimed. The previously accepted strict
v221 classifier is the eligibility gate, and masked RGB medians are blended
with a neutral clay reference color before rendering. No geometry changes."""
from pathlib import Path
import sys,json,math,statistics
from PIL import Image,ImageDraw,ImageFilter
R,F=map(Path,sys.argv[1:]);d=json.load(open(F/'tones314-selected.json'));e,n,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef'];images={}
for r in d['records']:
 fr=r['zone'];E,N=map(int,fr.split('-'));im=images.setdefault(fr,Image.open(F/'ortos'/f'{fr}.jpg').convert('RGB'));p=[((e+x*ex+z*ez-E+30)*2,(N+630-n-x*nx-z*nz)*2)for x,z in r['q']];x0=math.floor(min(x for x,y in p));y0=math.floor(min(y for x,y in p));x1=math.ceil(max(x for x,y in p));y1=math.ceil(max(y for x,y in p));m=Image.new('L',(x1-x0+1,y1-y0+1));ImageDraw.Draw(m).polygon([(x-x0,y-y0)for x,y in p],fill=255);m=m.filter(ImageFilter.MinFilter(5));vals=[]
 for y in range(y0,y1+1,2):
  for x in range(x0,x1+1,2):
   if not m.getpixel((x-x0,y-y0)):continue
   Rr,G,B=im.getpixel((x,y));lum=(Rr+G+B)/3
   if 55<=lum<=239 and Rr-B>25 and Rr-G>10:vals.append((Rr,G,B))
 assert len(vals)>=max(14,r['samples']*.74-.1),(r['id'],len(vals),r['samples'])
 med=[round(statistics.median(i[j]for i in vals))for j in range(3)];rgb=[round(.55*x+.45*y)for x,y in zip(med,[161,110,84])];r.update(warmSamples=len(vals),medianRGB=med,representativeRGB=rgb,proposedColor=rgb[0]*65536+rgb[1]*256+rgb[2]);
(F/'tones314-ready.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
print(len(d['records']),[(r['id'],r['representativeRGB'])for r in d['records'][:4]])
