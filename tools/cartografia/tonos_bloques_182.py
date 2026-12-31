"""Conservative roof tone samples from IGN PNOA. No image pixels distributed."""
import sys,json,statistics,math
from collections import Counter
from pathlib import Path
from PIL import Image,ImageDraw
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
E,N,ex,nx,ez,nz=inv.relief['georef']
frameRoot=Path(sys.argv[1])
frames=json.loads((frameRoot/'frames.json').read_text())
rows={r[3]:r for r in inv.load('sector')['b']+inv.load('expansion')['b']}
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
raw=Path(sys.argv[2])
candidates=json.loads((raw/'candidatas.json').read_text())
audit=json.loads((raw/'candidatas-audit.json').read_text());by={r['id']:r for r in audit}
expSrc=ROOT/'src/places/alturas_este_norte_data.js'
coreSrc=ROOT/'src/places/alturas_bordes_data.js'
base=json.loads(Path(sys.argv[3]).read_text().split('const residentialEastData=')[1].strip().rstrip(';'))
oldcore=json.loads(Path(sys.argv[4]).read_text().split('const coreEdgeFit=')[1].strip().rstrip(';'))
# Visual classification of the 20 IGN frames. Most 'apartments' rows
# were actually detached/terraced housing; retain the atlas class only for
# identifiable multi-unit blocks and defer three ambiguous four-level rows.
multiUnit=set('666201941 666204376 669298566 1338068595 1338068596 1338068597 1338068598 1338068600 456139414 456139416 583583570 451483429 451483431 451483432 719001463 719416767 1429576392 450031305 1121022266 1121032132 688120179 688120180 798879522'.split())
exclude=set(sys.argv[5:])|{'1153743702','1104064809','1104064834'}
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
stats=Counter();selected={};rejected={}
for key,v in frames.items():
 B=v['bounds'];im=Image.open(Path(sys.argv[1])/(key+'.jpg')).convert('RGB');assert im.size==(2*(B[2]-B[0]),2*(B[3]-B[1]))
 for i in sorted(i for i,t in candidates.items() if t['group']==key):
  if i not in candidates or i in exclude:continue
  t=candidates[i];q=rows[i][0]
  overlap=conflicts(i,q)
  if overlap:rejected[i]=overlap;continue
  tone,total,valid,conf=sample(im,q,[],B,3.8)
  t['profile']='apartments' if i in multiUnit else 'house';by[i]['visualProfile']=t['profile'];t['tone']=tone or 'original';t['areaGroup']=key;t['edgeBatch']=182;t['edgeMethod']='narrow' if by[i]['edgeFit'] else 'strict'
  # Core walls use the existing core fitted roof tint, while expansion
  # rendering supports individual body tones.
  if by[i]['source']=='expansion':
   parts=[]
   for n,rr in t['parts']:
    pt,tot,val,c=sample(im,rr[0],rr[1:],B,3.0)
    parts.append([n,rr,pt] if pt and val>=35 and c>=.80 and pt!=t['tone'] else [n,rr])
   t['parts']=parts
  selected[i]=t;stats[t['tone']]+=1
  by[i]['tone']=t['tone'];by[i]['toneSamples']=[total,valid,conf];by[i]['areaGroup']=key
summary=[by[i] for i in selected]
core={i:v for i,v in selected.items() if by[i]['source']=='sector'}
exp={i:v for i,v in selected.items() if by[i]['source']=='expansion'}
assert not set(base)&set(exp)
assert not set(oldcore)&set(core)
coreSrc.write_text('/* DGC fitted anonymous volumes; narrow boundary fit. */\nconst coreEdgeFit='+json.dumps({**oldcore,**core},separators=(',',':'),sort_keys=True)+';\n')
expSrc.write_text('/* DGC fitted anonymous volumes and PNOA tones; original outlines retained. */\nconst residentialEastData='+json.dumps({**base,**exp},separators=(',',':'),sort_keys=True)+';\n')
(ROOT/'inventario/ALTURAS-BLOQUES-v182.json').write_text(json.dumps(summary,indent=2)+'\n')
(ROOT/'inventario/RESUMEN-BLOQUES-v182.json').write_text(json.dumps({'added':len(selected),'sector':len(core),'expansion':len(exp),'edgeFit':sum(r['edgeFit'] for r in summary),'parts':sum(len(v['parts']) for v in selected.values()),'tones':dict(stats),'frames':dict(Counter(v['areaGroup'] for v in selected.values())),'excludedOverlap':rejected,'runtimeExcluded':sorted(exclude)},indent=2)+'\n')
print('selected',len(selected),'sector',len(core),'expansion',len(exp),stats,'rejected overlap',len(rejected),'runtime',sorted(exclude))
