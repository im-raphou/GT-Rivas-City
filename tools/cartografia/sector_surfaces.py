"""Generate surface tint classes and candidate crowns from the IGN ortho.
Use explicit map surfaces for buildings, roads, plazas and mapped trees.
The classification is deliberately approximate; dark vegetation near
a roof or road is not used to invent new building details.
"""
import base64,math,json
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as ndi

x0,z0,x1,z1=-440,-450,470,490
res=1
width,height=(x1-x0)*res,(z1-z0)*res
d=json.loads(Path('sector.json').read_text())
g=json.loads(Path('relief.json').read_text())['georef']
A=np.asarray(Image.open('core_aerial.jpg').convert('RGB')).astype('int16')
left,bottom,right,top=453052,4466843,453981,4467799
x=(np.arange(width)[None,:]+.5)/res+x0;z=(np.arange(height)[:,None]+.5)/res+z0
E=g[0]+x*g[2]+z*g[4]; N=g[1]+x*g[3]+z*g[5]
u=np.clip(((E-left)/(right-left)*A.shape[1]).astype(int),0,A.shape[1]-1)
v=np.clip(((top-N)/(top-bottom)*A.shape[0]).astype(int),0,A.shape[0]-1)
R,G,B=A[v,u].transpose(2,0,1);mean=(R+G+B)/3;vary=np.maximum(R,np.maximum(G,B))-np.minimum(R,np.minimum(G,B))
def raster():return Image.new('L',(width,height))
def pix(q):return [((x-x0)*res,(z-z0)*res) for x,z in q]
def poly(Image,q):
 if len(q)<3:return
 xs,zs=zip(*q)
 if max(xs)<x0 or min(xs)>x1 or max(zs)<z0 or min(zs)>z1:return
 ImageDraw.Draw(Image).polygon(pix(q),fill=255)
built=raster(); lane=raster();path=raster(); water=raster(); known=raster()
for row in d['b']:poly(built,row[0])
walk={'footway','path','pedestrian','steps','cycleway'}
for q,w,k,*_ in d['r']:
 if len(q)<2:continue
 a=path if k in walk else lane
 ImageDraw.Draw(a).line(pix(q),fill=255,width=max(1,int((w+1.65)*res)),joint='curve')
for q in [d['coreDetails']['fountain']]:poly(water,q)
sports=raster(); pitchRows=[]; pools=[]
import xml.etree.ElementTree as ET
import sys
doc=ET.parse(sys.argv[1] if len(sys.argv)>1 else '../rivas11/plaza.osm')
lon0,lat0=-3.547585,40.35533355
pts={}
for node in doc.findall('node'):
 lo,la=map(float,(node.get('lon'),node.get('lat')))
 pts[node.get('id')]=[round((lo-lon0)*111320*math.cos(math.radians(lat0)),2),round((lat0-la)*111132,2)]
for way in doc.findall('way'):
 tags={t.get('k'):t.get('v') for t in way.findall('tag')}
 if tags.get('leisure') not in ('pitch','track','swimming_pool'):continue
 q=[pts[n.get('ref')] for n in way.findall('nd') if n.get('ref') in pts]
 if len(q)<4 or q[0]!=q[-1] or not any(x0+3<x<x1-3 and z0+3<z<z1-3 for x,z in q):continue
 if tags.get('leisure')=='swimming_pool':
  poly(water,q)
  if min(a for a,b in q)<-110 and max(b for a,b in q)<-43 and min(b for a,b in q)>-107 and min(a for a,b in q)>-160:pools.append(q[:-1])
  continue
 if tags.get('building','no')!='no':continue
 poly(sports,q)
 tag=(tags.get('sport') or '').split(';')[0]
 if tag in ('tennis','basketball','soccer','multi','american_football'):pitchRows.append([q[:-1],tag,tags.get('surface','')])
 
tmap=ImageDraw.Draw(known)
for row in d['t']:
 xx,zz=pix([row[:2]])[0];r=4.2*res
 tmap.ellipse((xx-r,zz-r,xx+r,zz+r),fill=255)
garden=(G>=R-2)&(G>=B+12)&(mean>24)&(mean<122)
darkcrown=garden&(mean<91)&(G<B+75)
bmask=ndi.binary_dilation(np.array(built)>0,iterations=1)
rmask=np.array(lane)>0;pmask=np.array(path)>0
pool=np.array(water)>0; playing=np.array(sports)>0;k=np.array(known)>0
vegetation=ndi.gaussian_filter(garden.astype('float32'),1.34)
shade=ndi.gaussian_filter(darkcrown.astype('float32'),1.24)
pale=ndi.gaussian_filter(((mean>127)&(vary<36)).astype('float32'),1.07)
blue=ndi.gaussian_filter(((B>=G+2)&(G>R+20)&(mean>63)).astype('float32'),1.1)
sand=ndi.gaussian_filter(((mean>=104)&(R>=G+4)&(G>=B+8)).astype('float32'),1.0)
neutral=ndi.gaussian_filter(((mean>71)&(mean<154)&(vary<24)).astype('float32'),1.3)
c=np.zeros((height,width),np.uint8)
c[neutral>.53]=5;c[sand>.58]=6;c[pale>.58]=4;c[vegetation>.43]=1;c[shade>.59]=2;c[blue>.60]=7
grassdry=ndi.gaussian_filter(((mean>75)&(R>=G-5)&(R<=G+12)&(G>=B+10)).astype('float32'),1.7)
c[(grassdry>.63)&(c==0)]=3
# Keep the atlas from inheriting dark roof shadows or house outlines.
cd=ndi.distance_transform_edt(bmask|rmask,return_distances=False,return_indices=True)
c[bmask|rmask]=c[tuple(cd[:,bmask|rmask])]
border=np.minimum(np.minimum(np.arange(width),np.arange(width)[::-1])[None,:],np.minimum(np.arange(height),np.arange(height)[::-1])[:,None])
c[border<6]=0
c[pool]=7
micro=ndi.uniform_filter(mean*mean,size=7)-ndi.uniform_filter(mean,size=7)**2
eligible=(darkcrown|(shade>.60))&(~bmask)&(~rmask)&(~pool)&(~playing)&(micro>22.)
eligible=ndi.binary_closing(eligible,iterations=1)&(~bmask)&(~rmask)&(~pool)
dist=ndi.distance_transform_edt(eligible)
maxi=ndi.maximum_filter(dist,size=7)
score=ndi.gaussian_filter(darkcrown.astype('float32'),1.5)
rlen=np.argwhere((dist>=2)&(dist==maxi)&(~k)&(~pmask)&(score>.51)&(border>7))
selected=[];grid={}
LIMIT=360
for yy,xx in sorted(rlen,key=lambda p:(-dist[tuple(p)],-score[tuple(p)],p[0],p[1])):
 if len(selected)>=LIMIT:break
 r=float(np.clip(dist[yy,xx]*.86,1.42,3.55))
 gx,gz=int(xx//7),int(yy//7)
 if any(math.hypot(xx-a,yy-b)<max(6,r+v) for xx0 in range(gx-1,gx+2) for yy0 in range(gz-1,gz+2) for a,b,v in grid.get((xx0,yy0),[])):continue
 # Mapped plaza trees are retained, and so are open pedestrian squares.
 if -61<x0+xx/res<39 and -42<z0+yy/res<17:continue
 grid.setdefault((gx,gz),[]).append((xx,yy,r))
 a,b=x0+(xx+.5)/res,z0+(yy+.5)/res
 selected.append([round(a,2),round(b,2),round(r,2)])
# Simple runs as base64 byte classes are compressed with the sector in HTML.
d['coreSurvey']={'rect':[x0,z0,x1,z1],'size':[width,height],
 'ground':base64.b64encode(c.tobytes()).decode('ascii'),'treeCandidates':selected,'pitches':pitchRows,'pools':pools,
 'credit':'IGN España · PNOA, clasificación de superficie y copas aproximadas'}
Path('sector.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
print('Surface histogram:',list(np.bincount(c.ravel())),'candidate crowns:',len(selected))
