"""Conservative representative yard tones, from PNOA frames v173, not texture extraction."""
import json,sys
from pathlib import Path
from PIL import Image,ImageDraw
from collections import Counter
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
E,N,ex,nx,ez,nz=inv.relief['georef']
old=json.loads(Path(sys.argv[1]).read_text())['plots']
plots=json.loads(Path(sys.argv[2]).read_text())['plots']
assert plots[:len(old)]==old
frames=json.loads((ROOT/'inventario/PNOA-PARCELAS-v173.json').read_text())
images={name:Image.open(Path(sys.argv[3])/(name+'.jpg')).convert('RGB') for name in frames}
result=[]
for rings in plots[len(old):]:
 best=None
 for name,frame in frames.items():
  L,b,R,t=frame['bounds'];im=images[name];assert im.size==(2*(R-L),2*(t-b))
  r=[[(2*(E+x*ex+z*ez-L),2*(t-N-x*nx-z*nz)) for x,z in ring] for ring in rings]
  l=max(0,int(min(x for x,z in r[0]))-1);top=max(0,int(min(z for x,z in r[0]))-1)
  right=min(im.width,int(max(x for x,z in r[0]))+2);bottom=min(im.height,int(max(z for x,z in r[0]))+2)
  if l>=right or top>=bottom:continue
  mask=Image.new('1',(right-l,bottom-top));d=ImageDraw.Draw(mask)
  for i,ring in enumerate(r):d.polygon([(x-l,z-top) for x,z in ring],fill=1 if i==0 else 0)
  pixels=[p for p,good in zip(im.crop((l,top,right,bottom)).getdata(),mask.getdata()) if good]
  if best is None or len(pixels)>len(best):best=pixels
 pixels=best or []
 valid=[(r,g,b) for r,g,b in pixels if 55<(r+g+b)/3<237 and not (b>r*1.14 and g>r*1.08)]
 if len(valid)<20 or len(valid)<.4*len(pixels):result.append(0);continue
 green=sum(g-r>=2 and g-b>=5 and g>=65 for r,g,b in valid)/len(valid)
 neutral=sum(max(r,g,b)-min(r,g,b)<=18 and (r+g+b)/3>100 for r,g,b in valid)/len(valid)
 result.append(1 if green>=.52 else 2 if green>=.24 else 3 if neutral>=.50 else 4)
print(json.dumps({'startingIndex':len(old),'counts':dict(Counter(result)),'codes':result},separators=(',',':')))
