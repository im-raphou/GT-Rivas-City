"""Representative roof material tone from orthophoto, not a copied texture.
Conservative strong dominant material masks, only currently generic roofs."""
import sys,json,collections,statistics,math
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
R=Path(sys.argv[1]).resolve();sys.path.insert(0,str(R/'tools/cartografia'))
import inventario_fachadas as inv
e,n,ex,nx,ez,nz=inv.relief['georef'];by=json.load(open(sys.argv[2]));root=Path(sys.argv[3]);out={};audit=[];frames={}
for frame,rows in by.items():
 path=root/(frame+'.jpg')
 if not path.exists():continue
 E0,N0=map(int,frame.split('-'));L,T=E0-30,N0+630
 im=Image.open(path).convert('RGB');preview=im.copy();d=ImageDraw.Draw(preview)
 def pix(p):
  x,z=p;return ((e+x*ex+z*ez-L)*2,(T-n-x*nx-z*nz)*2)
 for core,id,q,h,profile,floors,area in rows:
  p=[pix(v)for v in q]
  if not all(3<=x<1317 and 3<=y<1317 for x,y in p):continue
  if area<40:continue
  minx=max(0,math.floor(min(x for x,y in p)));miny=max(0,math.floor(min(y for x,y in p)));maxx=min(1319,math.ceil(max(x for x,y in p)));maxy=min(1319,math.ceil(max(y for x,y in p)))
  M=Image.new('L',(maxx-minx+1,maxy-miny+1));ImageDraw.Draw(M).polygon([(x-minx,y-miny)for x,y in p],fill=255);M=M.filter(ImageFilter.MinFilter(5))
  v=[];tot=0
  for y in range(miny,maxy+1,2):
   for x in range(minx,maxx+1,2):
    if not M.getpixel((x-minx,y-miny)):continue
    tot+=1;r,g,b=im.getpixel((x,y));lum=(r+g+b)/3
    if lum<55 or lum>239 or g>r+6 or b>r+12 or g-r>3 and g-b>5:continue
    v.append((lum,r-b,r-g,max(r,g,b)-min(r,g,b)))
  if tot<22 or len(v)<max(18,tot*.67):continue
  lum,rb,rg,spread=[statistics.median(vv[k]for vv in v)for k in range(4)]
  # color category assignment only for strong dominant warm or light neutral roofs.
  ratios={'teja':sum(a[1]>25 and a[2]>10 for a in v)/len(v),
          'arena':sum(12<=a[1]<=30 and 1<=a[2]<=13 and 105<=a[0]<=214 for a in v)/len(v),
          'claro':sum(a[0]>=145 and a[3]<=19 for a in v)/len(v),
          'grafito':sum(60<=a[0]<=125 and a[3]<=18 for a in v)/len(v)}
  tone=max(ratios,key=ratios.get);conf=ratios[tone]
  if conf<.74:continue
  if tone=='grafito' and (spread>15 or lum>112 or len(v)<.83*tot):continue
  if tone=='teja' and (rb<27 or rg<11):continue
  if tone=='claro' and lum<153:continue
  if tone=='arena' and (rb<13 or rg>13):continue
  out[id]=tone
  audit.append({'id':id,'source':'sector'if core else'expansion','zone':frame,'tone':tone,'samples':len(v),'coverage':round(len(v)/tot,3),'confidence':round(conf,3)})
  c={'teja':'#ff623f','arena':'#ffff80','claro':'#a2f5ff','grafito':'#fa70fa'}[tone];d.line(p+[p[0]],fill=c,width=2)
 if any(a['zone']==frame for a in audit):
  preview.thumbnail((660,660));preview.save(Path(sys.argv[4])/(frame+'.jpg'),quality=85)
  frames[frame]={'bounds':[E0-30,N0-30,E0+630,N0+630]}
print('selected',len(out),collections.Counter(out.values()),collections.Counter(a['zone']for a in audit).most_common(10))
Path(sys.argv[5]).write_text(json.dumps({'tones':out,'audit':audit,'frames':frames},separators=(',',':')))
