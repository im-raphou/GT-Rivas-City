"""Roof bands from PNOA, constrained to mapped 1–3-storey houses."""
import math,json
from pathlib import Path
root=Path(__file__).resolve().parents[2]
E,N,ex,nx,ez,nz=json.loads((root/'data/citywide.json').read_text())['georef']
frame={'gavilanes':([[727,1235],[925,1137],[962,1194],[755,1311]],[.46,.89],'sand'),
 'bohemios-oeste':([[968,1108],[1005,1087],[1120,1302],[1080,1331]],[-.88,.47],'warm'),
 'bohemios-este':([[1054,1064],[1099,1034],[1224,1229],[1184,1254]],[.87,-.49],'sand')}
def inside(p,r):
 x,y=p;return sum((a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0] for a,b in zip(r,r[1:]+r[:1]))%2
def pix(p):
 x,z=p;return [(E+x*ex+z*ez-453825)*3,(4468590-N-x*nx-z*nz)*3]
d=json.loads((root/'data/sector.json').read_text())
out={}
for q,h,kind,id,profile,floors,*_ in d['b']:
 if profile!='house' or kind or not floors or not 1<=floors<=3:continue
 if id in d.get('roofTiers',{}):continue # preserve separately surveyed heights
 for key,(r,(u,v),tone) in frame.items():
  p=list(map(pix,q));c=[sum(q[i] for q in p)/len(p) for i in [0,1]]
  if not inside(c,r) or sum(inside(q,r) for q in p)<max(3,len(q)-3):continue
  n=[(x*u+y*v)/3 for x,y in p];t=[(y*u-x*v)/3 for x,y in p]
  w,l=max(t)-min(t),max(n)-min(n)
  area=abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(q,q[1:]+q[:1])))/2
  if not (4.5<=w<=11.7 and 5.3<=l<=18.7 and area>.6*w*l):continue
  out[id]=[key,[round(u*ex-v*nx,5),round(u*ez-v*nz,5)],tone,floors]
(root/'src/places/gavilanes_cubiertas_data.js').write_text('/* IGN PNOA reference, no pixels or ancillary house data. */\nconst gavilanesRoofFamilies='+json.dumps(out,separators=(',',':'),sort_keys=True)+';\n')
from collections import Counter
print(len(out),Counter(r[0] for r in out.values()),Counter(r[3] for r in out.values()))
