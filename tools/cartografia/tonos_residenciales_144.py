"""Conservative roof tone samples from IGN PNOA. No image pixels distributed."""
import sys,json,statistics,math
from collections import Counter
from pathlib import Path
from PIL import Image,ImageDraw
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
E,N,ex,nx,ez,nz=inv.relief['georef']
boxes={'04':(453590,4469490,455050,4470660),'05':(454350,4468790,455310,4469390),'07':(455860,4466390,456490,4467520)}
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
s=(ROOT/'src/places/alturas_residenciales_data.js').read_text();data=json.loads(s.split('const residentialTierData=')[1].split(';')[0]);duplicates=json.loads(s.split('const residentialDuplicateData=')[1].strip().rstrip(';'))
a=json.loads((ROOT/'inventario/ALTURAS-RESIDENCIALES-v144.json').read_text())
by={r['id']:r for r in a};stats=Counter()
# Visual review of the full footprint contact sheets. The orthophoto shows
# the pale/sandy flat terraces of these complexes even where roof equipment,
# balconies and cast shadows defeat the statistical color threshold.
manual={
 'grafito':{'1384965057','1384965058','1384965059','1093246916','1093246917'},
 'claro':{'1036123244','1262977260','1385628201','1385628202','502200807','512791704','668411087','669559328','669562990','669562998','672182342','672182343','941060466','1035217156','1081621077','1093189925','1093246894','1093246907','1093246912','1491307864','1491307865','456141204','456148392'},
 'arena':{'1035284676','1035284677','1035456603','1035456605','1035456606','1105872650','1105916335','1105916357','1105916394','1324392757','1413018509','1493954575','1493954576','1493954577','1493954578','1493954579','1493954580','1493954581','1493954582','1493955619'},
}
manual={i:k for k,ids in manual.items() for i in ids}

for zone,B in boxes.items():
 im=Image.open(Path(sys.argv[1])/(zone+'.jpg')).convert('RGB');assert im.size==(2*(B[2]-B[0]),2*(B[3]-B[1]))
 overlay=im.copy();d=ImageDraw.Draw(overlay)
 for i,v in data.items():
  if v['group']!=zone:continue
  q=rows[i][0];tone,total,valid,conf=sample(im,q,[],B,3.8)
  v['tone']=manual.get(i,tone or 'original');stats[(zone,v['tone'])]+=1
  by[i]['tone']=v['tone'];by[i]['toneSamples']=[total,valid,conf];by[i]['toneMethod']='visual' if i in manual else 'statistical' if tone else 'prior'
  # Retain exact parent roof color for uncertain pieces. Only override
  # individual broad, clear segments when independent sample is strong.
  accepted=0
  for j,(n,rr,*_) in enumerate(v['parts']):
   pt,tot,val,c=sample(im,rr[0],rr[1:],B,3.0)
   if pt and val>=35 and c>=.80 and pt!=v['tone'] and not (v['tone']=='arena' and pt=='teja'):
    v['parts'][j]=[n,rr,pt];accepted+=1
  by[i]['partToneOverrides']=accepted
  P=[px(p,B) for p in q];col={'grafito':'cyan','claro':'yellow','teja':'orange','arena':'#d7ad69','original':'magenta'}[v['tone']]
  d.line(P+[P[0]],fill=col,width=3)
  c=px(inv.center(q),B);d.text(c,f"{i[-5:]}:{len(v['parts'])}",fill='white',stroke_width=1,stroke_fill='black')
 overlay.thumbnail((1450,1300));overlay.save(Path(sys.argv[1])/(zone+'-review.jpg'))
 print(zone,Counter(v['tone'] for v in data.values() if v['group']==zone),flush=True)
(ROOT/'src/places/alturas_residenciales_data.js').write_text('/* DGC fitted anonymous volumes and PNOA sampled tonal groups. */\nconst residentialTierData='+json.dumps(data,separators=(',',':'),sort_keys=True)+';\nconst residentialDuplicateData='+json.dumps(duplicates,separators=(',',':'),sort_keys=True)+';\n')
(ROOT/'inventario/ALTURAS-RESIDENCIALES-v144.json').write_text(json.dumps(a,indent=2)+'\n')
print('piece overrides:',sum(r['partToneOverrides'] for r in a))
