"""Conservative representative garden foliage from PNOA orthophotos on
already modeled anonymous residential garden ground. No species, occupants,
access, parcel references or exact tree census inferred; no imagery shipped."""
import json,math,sys,collections
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
ROOT=Path(sys.argv[1]);ORTOS=Path(sys.argv[2]);OUT=Path(sys.argv[3])
D=json.loads((ROOT/'data/sector.json').read_text());E=json.loads((ROOT/'data/expansion.json').read_text())
e,n,ex,nx,ez,nz=json.loads((ROOT/'data/relief.json').read_text())['georef'];det=ex*nz-ez*nx
data=json.loads((ROOT/'data/urban_plots.json').read_text())
def pixworld(p):x,z=p;return (e+x*ex+z*ez,n+x*nx+z*nz)
def local(E,N):x=E-e;z=N-n;return [(x*nz-ez*z)/det,(ex*z-x*nx)/det]
def dec(path,var):return json.JSONDecoder().raw_decode(path.read_text().split('const '+var+'=',1)[1])[0]
plots=[]
for rings in data['plots'][8453:]:
 r=[np.array([pixworld(p)for p in q])for q in rings];v=r[0];plots.append((r,[v[:,0].min(),v[:,1].min(),v[:,0].max(),v[:,1].max()]))
old=[t[:2]for t in D['t']+E['t']]+[r[0]for r in D['coreDetails']['treeInfo']]
G=dec(ROOT/'src/game/oeste_verde_data.js','westGreenData');old.extend(t[:2]for g in G.values()for t in g['crowns'])
G=dec(ROOT/'src/game/olivar_partija_data.js','olivarPartijaData');old.extend(t[:2]for p in G.values()for t in p)
G=dec(ROOT/'src/game/jardines227_data.js','jardines227Data');old.extend(t[:2]for rows in G.values()for t in rows)
G=dec(ROOT/'src/game/jardines250_data.js','jardines250Data');old.extend(t[:2]for rows in G.values()for t in rows)
G=dec(ROOT/'src/game/jardines251_data.js','jardines251Data');old.extend(t[:2]for rows in G.values()for t in rows)
G=dec(ROOT/'src/game/jardines253_data.js','jardines253Data');old.extend(t[:2]for rows in G.values()for t in rows)
oldTree=cKDTree(old)
names=sorted(p.stem for p in ORTOS.glob('*.jpg') if p.stem!='455400-4467600')
frames={};results={};reasons=collections.Counter();prior=[]
for frame in names:
 f=ORTOS/(frame+'.jpg')
 if not f.exists():continue
 E0,N0=map(int,frame.split('-'));L,T=E0-30,N0+630
 im=Image.open(f).convert('RGB');assert im.size==(1320,1320)
 pix=np.asarray(im,dtype=np.int16);R,G,B=pix.transpose(2,0,1)
 # Draw only actual outdoor parcel ground pieces; holes represent previously
 # masked volumes. Keep core tile limits nonoverlapping across frames.
 m=Image.new('L',im.size);d=ImageDraw.Draw(m);near=0
 for rings,box in plots:
  if box[2]<L or box[0]>L+660 or box[3]<T-660 or box[1]>T:continue
  pp=[[(float((x-L)*2),float((T-y)*2))for x,y in a]for a in rings]
  d.polygon(pp[0],fill=255)
  for ring in pp[1:]:d.polygon(ring,fill=0)
  near+=1
 mask=np.asarray(m)>0;dist=nd.distance_transform_edt(mask)/2
 # Visible dark-green, not bright lawn, blue pools, asphalt or red roof.
 dark=(R<121)&(G<145)&(B<113)&(G>=R*1.025)&(G>=B*1.09)&(R+G+B>68)&(R+G+B<390)
 dark=nd.binary_opening(dark,structure=np.ones((2,2),dtype=bool))
 lab,num=nd.label(dark);slices=nd.find_objects(lab);points=[];audit=[]
 for i,sl in enumerate(slices,1):
  if sl is None:continue
  block=lab[sl]==i;area=int(block.sum())
  if not 12<=area<=250:continue
  yy,xx=np.nonzero(block);xx+=sl[1].start;yy+=sl[0].start
  if len(xx)<12:continue
  # Require source green component largely inside modeled outdoor ground.
  if float(mask[yy,xx].mean())<.78:continue
  w=np.maximum(1,G[yy,xx]-B[yy,xx]+2)
  u=float(np.average(xx,weights=w));v=float(np.average(yy,weights=w));ui,vi=round(u),round(v)
  if not(60<=u<1260 and 60<=v<1260):continue
  if not mask[vi,ui]:continue
  boxW=max(xx)-min(xx)+1;boxH=max(yy)-min(yy)+1;aspect=max(boxW,boxH)/max(1,min(boxW,boxH));fill=area/(boxW*boxH)
  if aspect>3.1 or fill<.32:reasons['linear or sparse']+=1;continue
  rawR=math.sqrt(area/math.pi)*.57
  r=min(3.1,rawR,dist[vi,ui]-.26)
  shrub=area<42 or r<1.45
  if r<(.58 if shrub else 1.15):reasons['edge or small']+=1;continue
  x,z=local(L+u/2,T-v/2)
  if oldTree.query((x,z))[0]<2.7:reasons['mapped tree']+=1;continue
  # Keep the more compact, strong canopy if two components are too close.
  if any(math.hypot(x-a,z-b)<max(1.35,(r+rr)*.72)for a,b,rr,*_ in prior+points):reasons['close']+=1;continue
  if shrub:
   kind=0;r=min(1.35,r)
  else:
   kind=1
   # Narrow, compact and darker foliage is a representative upright form;
   # not an asserted species or measured height.
   if aspect>=1.45 and np.median(G[yy,xx])<84:kind=2;r=min(r,2.1)
  row=[round(x,3),round(z,3),round(r,2),kind]
  points.append(row);audit.append((u,v,r,kind))
 prior.extend(points);results[frame]=points
 frames[frame]={'groundPieces':near,'candidates':len(points),'forms':dict(collections.Counter(p[3]for p in points))}
 overlay=im.copy();dd=ImageDraw.Draw(overlay)
 for u,v,r,k in audit:
  c=['#ffd05b','#00e9ff','#a5ff78'][k];dd.ellipse((u-2*r,v-2*r,u+2*r,v+2*r),outline=c,width=2)
 overlay.thumbnail((660,660));overlay.save(OUT/(frame+'-candidate.jpg'),quality=88)
print('totals',sum(len(p)for p in results.values()),collections.Counter(p[3]for a in results.values()for p in a),'rejected',reasons)
print(frames)
(OUT/'candidate.json').write_text(json.dumps({'points':results,'frames':frames,'rejected':dict(reasons)},separators=(',',':')))
