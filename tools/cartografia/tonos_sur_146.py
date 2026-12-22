"""Conservative roof tone samples from IGN PNOA. No image pixels distributed."""
import sys,json,statistics,math
from collections import Counter
from pathlib import Path
from PIL import Image,ImageDraw
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
E,N,ex,nx,ez,nz=inv.relief['georef']
frames=json.loads((Path(sys.argv[1])/'frames.json').read_text())
rows={r[3]:r for r in inv.load('expansion')['b']}
def px(p,B):
 x,z=p;l,b,r,t=B;return ((E+x*ex+z*ez-l)*2,(t-N-x*nx-z*nz)*2)
def polygon(q,holes=[]):
 g=ogr.Geometry(ogr.wkbPolygon)
 for xy in [q,*holes]:
  r=ogr.Geometry(ogr.wkbLinearRing)
  for x,y in xy:r.AddPoint_2D(x,y)
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid() else g.Buffer(0)
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryName() in ('MULTIPOLYGON','GEOMETRYCOLLECTION'):
  for j in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(j))
def sample(im,q,holes,B,margin=3.0):
 g=polygon([px(p,B) for p in q],[[px(p,B) for p in h] for h in holes]).Buffer(-margin,4)
 if g.IsEmpty():return (None,0,0,0)
 l,r,t,b=g.GetEnvelope();l=max(0,math.floor(l));r=min(im.width-1,math.ceil(r));t=max(0,math.floor(t));b=min(im.height-1,math.ceil(b))
 mask=Image.new('L',(r-l+1,b-t+1));d=ImageDraw.Draw(mask)
 for v in members(g):
  for j in range(v.GetGeometryCount()):
   p=[(x-l,y-t) for x,y,*_ in v.GetGeometryRef(j).GetPoints()]
   d.polygon(p,fill=0 if j else 255)
 total=0;valid=[]
 for y in range(t,b+1,2):
  for x in range(l,r+1,2):
   if not mask.getpixel((x-l,y-t)):continue
   total+=1;a,g,b0=im.getpixel((x,y));lum=(a+g+b0)/3
   if lum<42 or lum>235 or g>a+12 or b0>a+23 or (g-a>4 and b0-a>14):continue
   valid.append((lum,a-b0,a-g))
 if total<25 or len(valid)<max(18,total*.57):return (None,total,len(valid),0)
 lum,rb,rg=(statistics.median(v[k] for v in valid) for k in range(3))
 ratios={'teja':sum(v[1]>25 and v[2]>10 for v in valid)/len(valid),'grafito':sum(v[0]<122 and abs(v[1])<26 and abs(v[2])<19 for v in valid)/len(valid),'claro':sum(v[0]>=127 and abs(v[1])<35 and abs(v[2])<20 for v in valid)/len(valid)}
 mode=max(ratios,key=ratios.get);confidence=ratios[mode]
 # Intentionally keep the prior palette unless a strong dominant material
 # family exists. Roof pixels may still contain shading or roof equipment.
 if confidence<.71 or mode=='teja' and (rb<26 or rg<11) or mode=='grafito' and lum>115 or mode=='claro' and lum<133:mode=None
 return mode,total,len(valid),round(confidence,3)
s=(ROOT/'src/places/alturas_sur_data.js').read_text();data=json.loads(s.split('const residentialSouthData=')[1].strip().rstrip(';'))
a=json.loads((ROOT/'inventario/ALTURAS-RESIDENCIALES-v146.json').read_text());by={r['id']:r for r in a};stats=Counter()
manual={
 'teja':{'101623435','101623436','101623444','101623446','661853763','663988200','9226636','743562729','411125526'},
 'claro':{'720163239','451483428','450032791','450032793','450032795','450032796','1215806198','1215806218','1215806222','1215806231','1082730045'},
 'arena':{'450031310','450031307','450031308','410942674'},
 'grafito':{'1120352850','450031303'},
}
manual={i:k for k,ids in manual.items() for i in ids}
for key,v in frames.items():
 B=v['bounds'];im=Image.open(Path(sys.argv[1])/(key+'.jpg')).convert('RGB');assert im.size==(2*(B[2]-B[0]),2*(B[3]-B[1]))
 for i in v['ids']:
  if i not in data:continue
  t=data[i];q=rows[i][0];tone,total,valid,conf=sample(im,q,[],B,3.8)
  t['tone']=manual.get(i,tone or 'original')
  stats[t['tone']]+=1
  by[i]['tone']=t['tone'];by[i]['toneSamples']=[total,valid,conf];by[i]['toneMethod']='visual' if i in manual else 'statistical' if tone else 'prior'
  accepted=0
  for j,(n,rr,*_) in enumerate(t['parts']):
   pt,tot,val,c=sample(im,rr[0],rr[1:],B,3.0)
   if pt and val>=35 and c>=.80 and pt!=t['tone'] and not (t['tone']=='arena' and pt=='teja'):
    t['parts'][j]=[n,rr,pt];accepted+=1
  by[i]['partToneOverrides']=accepted
(ROOT/'src/places/alturas_sur_data.js').write_text('/* DGC fitted anonymous volumes and PNOA tonal groups. */\nconst residentialSouthData='+json.dumps(data,separators=(',',':'),sort_keys=True)+';\n')
(ROOT/'inventario/ALTURAS-RESIDENCIALES-v146.json').write_text(json.dumps(a,indent=2)+'\n')
print(stats,'piece overrides:',sum(r['partToneOverrides'] for r in a))
