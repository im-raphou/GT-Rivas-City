"""Conservative roof tone samples from IGN PNOA. No image pixels distributed."""
import sys,json,statistics,math
from collections import Counter
from pathlib import Path
from PIL import Image,ImageDraw
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
E,N,ex,nx,ez,nz=inv.relief['georef']
frames={}
rows={r[3]:r for r in inv.load('sector')['b']}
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
# Single-layer height matches are rendered in the original OSM polygon.
raw=json.loads(Path(sys.argv[1]).read_text())
root=Path(sys.argv[2])
skip=set(sys.argv[3:])|{'1103281375','1103281376'}
out={}; audit=[]; opened={}
for r in raw:
 i=r['id']
 if r['source']!='sector' or i in skip:continue
 key=r['frame'];E0,N0=map(int,key.split('-'));B=[E0-30,N0-30,E0+630,N0+630]
 if key not in opened:opened[key]=Image.open(root/(key+'.jpg')).convert('RGB');assert opened[key].size==(1320,1320)
 q=rows[i][0];tone,total,valid,conf=sample(opened[key],q,[],B,3.8)
 out[i]={'levels':r['level'],'height':r['newH'],'tone':tone or 'original','group':key}
 r.update(tone=tone or 'original',toneSamples=[total,valid,conf]);audit.append(r)
(ROOT/'src/places/altura_un_nivel_data.js').write_text('/* Anonymous single-level DGC matches; original outline and collider. */\nconst coreSingleFit='+json.dumps(out,separators=(',',':'),sort_keys=True)+';\n')
(ROOT/'inventario/ALTURAS-UN-NIVEL-v177.json').write_text(json.dumps(audit,indent=2)+'\n')
(ROOT/'inventario/RESUMEN-UN-NIVEL-v177.json').write_text(json.dumps({'added':len(out),'levels':dict(Counter(v['levels'] for v in out.values())),'tones':dict(Counter(v['tone'] for v in out.values())),'frames':dict(Counter(v['group'] for v in out.values())),'visualExcluded':['1103281375','1103281376'],'runtimeExcluded':sorted(skip-{'1103281375','1103281376'})},indent=2)+'\n')
frames={key:{'bounds':[int(key.split('-')[0])-30,int(key.split('-')[1])-30,int(key.split('-')[0])+630,int(key.split('-')[1])+630]} for key in opened}
(ROOT/'inventario/PNOA-MARCOS-v177.json').write_text(json.dumps(frames,indent=2)+'\n')
print('selected',len(out),Counter(v['levels'] for v in out.values()),Counter(v['tone'] for v in out.values()))
