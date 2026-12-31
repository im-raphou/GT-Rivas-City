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
# Merge a new separately generated registry into the original 0.159 fit.
raw=Path(sys.argv[1])/'raw'
candidates=json.loads((raw/'candidatas.json').read_text())
audit=json.loads((raw/'candidatas-audit.json').read_text());by={r['id']:r for r in audit}
base=json.loads(Path(sys.argv[2]).read_text().split('const westCoreFit=')[1].strip().rstrip(';'))
prior=json.loads(Path(sys.argv[3]).read_text())
src=ROOT/'src/places/alturas_oeste_data.js'
exclude=set(sys.argv[4:])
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
stats=Counter();selected={};rejected={};industrial={};indAudit=[]
for key,v in frames.items():
 B=v['bounds'];im=Image.open(Path(sys.argv[1])/(key+'.jpg')).convert('RGB');assert im.size==(2*(B[2]-B[0]),2*(B[3]-B[1]))
 for i in v['ids']:
  if i not in candidates or i in exclude or i in base:continue
  t=candidates[i];q=rows[i][0]
  overlap=conflicts(i,q)
  if overlap:rejected[i]=overlap;continue
  if key in industrialFrames:
   tone=shedTone(im,q,B);industrial[i]={'tone':tone,'areaGroup':key}
   indAudit.append({'id':i,'areaGroup':key,'tone':tone,'source':'PNOA visual classification','area':by[i]['area']})
   continue
  tone,total,valid,conf=sample(im,q,[],B,3.8)
  t['tone']=tone or 'original';t['areaGroup']=key
  selected[i]=t;stats[t['tone']]+=1
  by[i]['tone']=t['tone'];by[i]['toneSamples']=[total,valid,conf];by[i]['areaGroup']=key
assert not set(base)&set(selected)
merged={**base,**selected};summary=[*prior,*[by[i] for i in selected]]
assert len(merged)==len(summary)
src.write_text('/* DGC fitted anonymous volumes and conservative PNOA tones. */\nconst westCoreFit='+json.dumps(merged,separators=(',',':'),sort_keys=True)+';\n')
(ROOT/'inventario/ALTURAS-RESIDENCIALES-v162.json').write_text(json.dumps(summary,indent=2)+'\n')
(ROOT/'inventario/RESUMEN-OESTE-v162.json').write_text(json.dumps({'prior':len(base),'added':len(selected),'parts':sum(len(v['parts']) for v in selected.values()),'tones':dict(stats),'frames':dict(Counter(v['areaGroup'] for v in selected.values())),'excludedOverlap':rejected,'runtimeExcluded':sorted(exclude),'industrial':len(industrial)},indent=2)+'\n')
print('selected',len(selected),'old',len(base),stats,'rejected overlap',rejected,'runtime',sorted(exclude))

(ROOT/'src/places/industrias_oeste_data.js').write_text('/* PNOA warehouse profile correction; original mass and collision retained. */\nconst westIndustrialFit='+json.dumps(industrial,separators=(',',':'),sort_keys=True)+';\n')
(ROOT/'inventario/INDUSTRIAS-OESTE-v162.json').write_text(json.dumps(indAudit,indent=2)+'\n')
print('industrial',len(industrial),Counter(a['tone'] for a in indAudit))
