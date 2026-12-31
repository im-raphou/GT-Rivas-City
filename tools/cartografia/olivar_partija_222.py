"""Public Olivar de la Partija, PNOA crown centers as an exterior visual
reference; no exact tree census or post-renaturalisation paths inferred."""
import json,sys,math,collections
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
R=Path(sys.argv[1]).resolve();sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
D,E=inv.d,inv.e
frame='453600-4468800';L,T=453570,4469430
im=Image.open(sys.argv[2]).convert('RGB');assert im.size==(1320,1320)
p=np.asarray(im,dtype=np.int16);red,green,blue=p.transpose(2,0,1)
zones={
 'norte':[(1,598),(50,574),(99,540),(142,531),(208,482),(221,410),(246,380),(284,384),(322,409),(371,444),(423,492),(502,541),(565,577),(567,596),(511,635),(420,688),(320,748),(220,806),(176,857),(121,855),(65,804),(1,739)],
 'sur':[(157,930),(260,870),(430,776),(592,678),(675,642),(720,639),(756,672),(831,660),(879,707),(928,1017),(918,1044),(846,1071),(766,1107),(671,1140),(555,1153),(480,1150),(405,1130),(329,1107),(255,1068),(156,988)]
}
# Pond, built elements, recent bare-work areas and access edges omitted
# from the tree-detection polygons; actual paths protected separately.
preview=im.copy();draw=ImageDraw.Draw(preview);results={};stats={}
oldcrowns=[t[:2]for t in D['t']+E['t']]+[r[0]for r in D['coreDetails']['treeInfo']]+[r[:2]for r in D.get('coreSurvey',{}).get('treeCandidates',[])]
g=json.loads((R/'src/game/oeste_verde_data.js').read_text().split('const westGreenData=',1)[1].strip().rstrip(';'));oldcrowns.extend(t[:2]for data in g.values()for t in data['crowns'])
def inside(p,q):
 x,z=p;return sum((a[1]>z)!=(b[1]>z)and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]for a,b in zip(q,q[1:]+q[:1]))%2
for key,zone in zones.items():
 mask=Image.new('1',im.size);ImageDraw.Draw(mask).polygon(zone,fill=1)
 mask=np.asarray(mask,dtype=bool)
 dark=(red<124)&(green<140)&(blue<118)&(green>=red*.94)&(green>blue*1.045)&(red+green+blue<375)&mask
 dark=nd.binary_opening(dark,structure=np.ones((2,2),dtype=bool))
 labels,k=nd.label(dark);slices=nd.find_objects(labels);cand=[]
 for i,sl in enumerate(slices,1):
  if sl is None:continue
  block=labels[sl]==i;area=int(block.sum())
  if not 14<=area<=420:continue
  yy,xx=np.nonzero(block);xx=xx+sl[1].start;yy=yy+sl[0].start
  if max(xx)-min(xx)>26 or max(yy)-min(yy)>28:continue
  # The robust centre uses dark-green pixels, not inferred rows.
  w=np.maximum(1,green[yy,xx]-blue[yy,xx]+2)
  u=float(np.average(xx,weights=w));v=float(np.average(yy,weights=w))
  if not inside((u,v),zone):continue
  radius=max(1.45,min(3.9,math.sqrt(area/math.pi)*.57))
  cand.append((u,v,radius,area))
 # In case a single canopy was split by a shadow, retain the stronger
 # greenness component when detected centres are unrealistically close.
 selected=[]
 for u,v,r,a in sorted(cand,key=lambda q:-q[3]):
  if any(math.hypot(u-x,v-y)<8 for x,y,*_ in selected):continue
  selected.append((u,v,r,a))
 draw.line(zone+[zone[0]],fill='#f0d448',width=3)
 points=[];skips=0
 for u,v,r,a in sorted(selected,key=lambda p:(p[1],p[0])):
  x,z=inv.local(L+u/2,T-v/2)
  if any((x-a0)**2+(z-b0)**2<3.0**2 for a0,b0,*_ in oldcrowns):skips+=1;draw.ellipse((u-3,v-3,u+3,v+3),outline='#ff4040',width=2);continue
  points.append([round(x,3),round(z,3),round(r,2)])
  draw.ellipse((u-2*r,v-2*r,u+2*r,v+2*r),outline='#00e9ff',width=2)
 results[key]=points;stats[key]={'detected':len(selected),'alreadyMapped':skips,'candidate':len(points)}
print(stats, 'total',sum(len(p)for p in results.values()))
preview.save(sys.argv[3]+'.jpg',quality=93)
Path(sys.argv[3]+'.json').write_text(json.dumps({'frame':frame,'zones':zones,'points':results,'stats':stats},separators=(',',':')))
