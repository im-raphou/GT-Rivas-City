"""Remaining v160 candidates, crosschecked against PNOA, and 20 visibly industrial footprints. No image pixels distributed."""
import sys,json,statistics,math
from collections import Counter
from pathlib import Path
from PIL import Image,ImageDraw
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
E,N,ex,nx,ez,nz=inv.relief['georef']
frames=json.loads((Path(sys.argv[1])/'frames.json').read_text())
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
from collections import defaultdict
allRows=inv.load('sector')['b']+inv.load('expansion')['b'];grid=defaultdict(list)
def cells(q):
 return [(x,z) for x in range(math.floor(min(p[0] for p in q)/45),math.floor(max(p[0] for p in q)/45)+1) for z in range(math.floor(min(p[1] for p in q)/45),math.floor(max(p[1] for p in q)/45)+1)]
for j,r in enumerate(allRows):
 if len(r[0])>=3 and r[4]!='canopy':
  for c in cells(r[0]):grid[c].append(j)
def conflicts(id,q):
 P=polygon(q);out=[]
 for j in sorted({i for c in cells(q) for i in grid[c]}):
  other=allRows[j]
  if other[3]==id:continue
  Q=polygon(other[0])
  if P.Intersects(Q):
   ar=sum(g.GetArea() for g in members(P.Intersection(Q)))
   if ar>1.:out.append([other[3],round(ar,3)])
 return out
# Three frames show continuous sheet-metal workshop/warehouse blocks,
# not residential houses. Preserve mass and collision; use visual shed
# profile only, without assumptions about business names or entrances.
industrialFrames={'vi-453600-4465800','vi-453600-4466400','vi-454200-4465800'}
def shedTone(im,q,B):
 g=polygon([px(p,B) for p in q]).Buffer(-4,4)
 if g.IsEmpty():return 'neutral'
 l,r,t,b=g.GetEnvelope();l=max(0,math.floor(l));r=min(im.width-1,math.ceil(r));t=max(0,math.floor(t));b=min(im.height-1,math.ceil(b))
 mask=Image.new('L',(r-l+1,b-t+1));d=ImageDraw.Draw(mask)
 for v in members(g):
  for j in range(v.GetGeometryCount()):
   d.polygon([(x-l,y-t) for x,y,*_ in v.GetGeometryRef(j).GetPoints()],fill=0 if j else 255)
 a=[im.getpixel((x,y)) for y in range(t,b+1,2) for x in range(l,r+1,2) if mask.getpixel((x-l,y-t))]
 a=[(r,g,b) for r,g,b in a if 65<(r+g+b)/3<240]
 if len(a)<20:return 'neutral'
 cool=sum(b-r>8 and g-r>3 for r,g,b in a)/len(a);warm=sum(r-g>14 and r-b>21 for r,g,b in a)/len(a)
 light=statistics.median((r+g+b)/3 for r,g,b in a)
 return 'terracotta' if warm>.65 else 'bluegrey' if cool>.65 else 'light' if light>168 else 'neutral'
# Visible industrial strips only, not retail/mall/sports/residential blocks.
areas={
 'vi-453600-4465800': [[(755,0),(1118,0),(1165,42),(1319,200),(1319,674),(1252,614),(1110,459),(983,313),(861,171)]],
 'vi-453600-4466400': [[(0,0),(275,0),(299,72),(278,110),(301,158),(317,221),(250,292),(118,204),(0,92)],
 [(302,0),(1017,0),(1170,120),(1230,164),(1319,192),(1319,1319),(789,1319),(698,1234),(619,1146),(625,1018),(661,940),(630,823),(660,766),(690,693),(736,612),(677,537),(609,478),(565,430),(527,400),(402,545),(386,502),(264,337),(321,306),(385,306),(429,344),(479,304),(449,257),(386,219),(333,138)],
 [(446,652),(611,648),(642,697),(597,809),(592,965),(551,990),(478,969),(429,805),(422,744)]],
 'vi-454200-4465800': [[(0,130),(51,143),(161,231),(187,299),(257,381),(308,471),(439,590),(530,670),(621,733),(609,775),(501,1013),(291,891),(123,753),(32,598),(0,473)],
 [(140,0),(525,0),(599,43),(580,102),(533,170),(377,257),(311,339),(233,270),(184,197),(138,114)],
 [(352,281),(592,200),(650,170),(760,119),(846,81),(894,132),(942,214),(902,255),(821,278),(698,323),(621,362),(573,408),(481,445),(413,444)],
 [(911,0),(1319,0),(1319,288),(1262,308),(1198,263),(1137,222),(1087,187),(996,181),(939,153),(894,64)],
 [(665,333),(844,291),(924,266),(1051,242),(1161,300),(1197,368),(1319,375),(1319,576),(1212,620),(1162,696),(1246,855),(1319,867),(1319,985),(1235,949),(1132,883),(1075,837),(952,770),(873,776),(825,737),(722,674),(619,610),(525,556),(508,493),(551,438)],
 [(617,777),(724,781),(841,854),(964,916),(1107,979),(1185,1040),(1147,1166),(1077,1211),(975,1186),(868,1132),(779,1094),(695,1049),(560,1066),(541,996)],
 [(348,1106),(477,1095),(659,1153),(777,1220),(882,1319),(350,1319)],
 [(1230,1206),(1319,1140),(1319,1319),(1193,1319)]],
 'vi-454200-4466400': [[(0,209),(120,287),(200,368),(317,480),(414,601),(560,716),(704,851),(854,986),(1030,1100),(1152,1176),(1319,1200),(1319,1319),(0,1319)]]
}
base=json.loads(Path(sys.argv[2]).read_text().split('const westIndustrialFit=')[1].strip().rstrip(';'))
prior=json.loads(Path(sys.argv[3]).read_text())
d=inv.load('sector')
special=set(str(x) for x in d.get('coreFacade',{}))|set(str(x) for x in d.get('roofTiers',{}))
for f in (ROOT/'src/places').glob('*_data.js'):
 if f.name in ['plantas_altas_data.js','plantas_bajas_data.js','industrias_oeste_data.js']:continue
 import re
 special.update(re.findall(r'"(\d{6,})"\s*:',f.read_text()))
from collections import Counter
added={};audit=[];rejected=Counter();candidates=[]
counts=Counter(str(v[3]) for v in allRows)
for key,traces in areas.items():
 B=frames[key]['bounds'];im=Image.open(Path(sys.argv[1])/(key+'.jpg')).convert('RGB')
 mask=ogr.Geometry(ogr.wkbMultiPolygon)
 for q in traces:
  for p in members(polygon(q)):mask.AddGeometry(p)
 mask=mask.UnionCascaded()
 for r in d['b']:
  q,h,k,i,prof,levels,*_=r
  i=str(i)
  if i in base or i in added:continue
  if i=='670991176':rejected['runtime roof conflict']+=1;continue
  if len(q)<3 or prof not in ('house','apartments','shed','shops'):continue
  g=polygon([px(p,B) for p in q])
  if g.IsEmpty() or g.GetArea()<180:continue
  if not mask.Intersects(g):continue
  ratio=g.Intersection(mask).GetArea()/g.GetArea()
  if ratio<.985:
   rejected['partial']+=1;continue
  l,r0,t,b=g.GetEnvelope()
  if l<4 or t<4 or r0>1316 or b>1316:rejected['frame edge']+=1;continue
  if i in special:rejected['prior detailed registry']+=1;continue
  if counts[i]!=1:rejected['duplicate id']+=1;continue
  if conflicts(i,q):
   rejected['overlap']+=1;continue
  if h>14 or levels>3:rejected['high mass']+=1;continue
  tone=shedTone(im,q,B)
  item={'tone':tone,'areaGroup':key}
  added[i]=item
  audit.append({'id':i,'areaGroup':key,'tone':tone,'priorProfile':prof,'area':round(g.GetArea()/4,3),'coverage':round(ratio,5),'source':'PNOA industrial estate contour and roof colour; old mass retained'})
  candidates.append((key,i,tone,q))
merged={**base,**added};print('prior',len(base),'new',len(added),'profiles',Counter(x['priorProfile'] for x in audit),'tones',Counter(x['tone'] for x in audit),'frames',Counter(x['areaGroup'] for x in audit),'excluded',rejected)
(ROOT/'src/places/industrias_oeste_data.js').write_text('/* PNOA warehouse profile correction; original mass and collision retained. */\nconst westIndustrialFit='+json.dumps(merged,separators=(',',':'),sort_keys=True)+';\n')
(ROOT/'inventario/INDUSTRIAS-OESTE-v165.json').write_text(json.dumps(prior+audit,indent=2)+'\n')
(ROOT/'inventario/RESUMEN-INDUSTRIAS-v165.json').write_text(json.dumps({'prior':len(base),'new':len(added),'rejected':dict(rejected),'profiles':dict(Counter(x['priorProfile'] for x in audit)),'tone':dict(Counter(x['tone'] for x in audit)),'frames':dict(Counter(x['areaGroup'] for x in audit))},indent=2)+'\n')
if len(sys.argv)>4:
 out=Path(sys.argv[4])
 for key in areas:
  im=Image.open(Path(sys.argv[1])/(key+'.jpg')).convert('RGB')
  dr=ImageDraw.Draw(im);B=frames[key]['bounds']
  for frame,i,tone,q in candidates:
   if frame!=key:continue
   pts=[px(p,B) for p in q];dr.line(pts+[pts[0]],width=2,fill={'light':'yellow','bluegrey':'cyan','terracotta':'orange','neutral':'white'}[tone])
  im.save(out/(key+'-candidates.jpg'))
