"""Representative parcel ground palettes, not textures, using verified
IGN PNOA frames and published thresholds from .223."""
import json,sys,collections
from pathlib import Path
from PIL import Image,ImageDraw
R=Path(sys.argv[1]);g=json.load(open(sys.argv[2]));root=Path(sys.argv[3])
E,N,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef']
images={p.stem:Image.open(p).convert('RGB') for p in root.glob('*.jpg')}
result=[];coverage=[]
for rings in g['plots']:
 best=None;source=None
 for name,im in images.items():
  ec,nc=map(int,name.split('-'));L,T=ec-30,nc+630
  r=[[(2*(E+x*ex+z*ez-L),2*(T-N-x*nx-z*nz)) for x,z in ring]for ring in rings]
  if all(p[0]<0 or p[0]>1320 or p[1]<0 or p[1]>1320 for p in r[0]):continue
  l=max(0,int(min(x for x,z in r[0]))-1);top=max(0,int(min(z for x,z in r[0]))-1)
  right=min(im.width,int(max(x for x,z in r[0]))+2);bottom=min(im.height,int(max(z for x,z in r[0]))+2)
  if l>=right or top>=bottom:continue
  mask=Image.new('1',(right-l,bottom-top));d=ImageDraw.Draw(mask)
  for i,ring in enumerate(r):d.polygon([(x-l,z-top)for x,z in ring],fill=1 if i==0 else 0)
  pixels=[p for p,good in zip(im.crop((l,top,right,bottom)).getdata(),mask.getdata())if good]
  if best is None or len(pixels)>len(best):best=pixels;source=name
 pixels=best or [];valid=[(r,g,b)for r,g,b in pixels if 55<(r+g+b)/3<237 and not(b>r*1.14 and g>r*1.08)]
 if len(valid)<20 or len(valid)<.4*len(pixels):result.append(0);coverage.append(source);continue
 green=sum(g-r>=2 and g-b>=5 and g>=65 for r,g,b in valid)/len(valid)
 neutral=sum(max(r,g,b)-min(r,g,b)<=18 and (r+g+b)/3>100 for r,g,b in valid)/len(valid)
 result.append(1 if green>=.52 else 2 if green>=.24 else 3 if neutral>=.50 else 4);coverage.append(source)
assert all(x is not None for x in coverage)
print('colors',collections.Counter(result),'frames',collections.Counter(coverage))
json.dump(result,open(sys.argv[4],'w'),separators=(',',':'))
