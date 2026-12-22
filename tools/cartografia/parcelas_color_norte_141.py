"""Estimate dominant visible yard finish (not a texture or material survey).
Input: IGN PNOA, EPSG25830 453380,4468630,453860,4469570, 3 pixels/metre.
Only output per-polygon artistic palette code; preserve older plots.
"""
import json,sys,statistics
from pathlib import Path
from PIL import Image,ImageDraw
from collections import Counter
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
E,N,ex,nx,ez,nz=inv.relief['georef']
def pix(p):
 x,z=p;return ((E+x*ex+z*ez-453380)*3,(4469570-N-x*nx-z*nz)*3)
old=json.loads(Path(sys.argv[1]).read_text())['plots']
plots=json.loads(Path(sys.argv[2]).read_text())['plots']
assert plots[:len(old)]==old
im=Image.open(sys.argv[3]).convert('RGB');assert im.size==(1440,2820)
result=[]
for rings in plots[len(old):]:
 r=[[pix(p) for p in ring] for ring in rings]
 l=max(0,int(min(x for x,z in r[0]))-1);t=max(0,int(min(z for x,z in r[0]))-1)
 R=min(im.width,int(max(x for x,z in r[0]))+2);B=min(im.height,int(max(z for x,z in r[0]))+2)
 if l>=R or t>=B:result.append(0);continue
 mask=Image.new('1',(R-l,B-t));d=ImageDraw.Draw(mask)
 for i,ring in enumerate(r):d.polygon([(x-l,z-t) for x,z in ring],fill=1 if i==0 else 0)
 pixels=[p for p,good in zip(im.crop((l,t,R,B)).getdata(),mask.getdata()) if good]
 valid=[(r,g,b) for r,g,b in pixels if 55<(r+g+b)/3<237 and not (b>r*1.14 and g>r*1.08)]
 if len(valid)<20 or len(valid)<.4*len(pixels):result.append(0);continue
 green=sum(g-r>=2 and g-b>=5 and g>=65 for r,g,b in valid)/len(valid)
 neutral=sum(max(r,g,b)-min(r,g,b)<=18 and (r+g+b)/3>100 for r,g,b in valid)/len(valid)
 # 0 = existing palette; 1/2 = green/mixed; 3 = neutral pale paving;
 # 4 = warm paved/dry finish. Mixed surfaces intentionally remain approximate.
 c=1 if green>=.52 else 2 if green>=.24 else 3 if neutral>=.50 else 4
 result.append(c)
print(json.dumps({'startingIndex':len(old),'counts':dict(Counter(result)),'codes':result},separators=(',',':')))
